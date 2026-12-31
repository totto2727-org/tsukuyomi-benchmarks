package main

import (
	"bytes"
	"encoding/base64"
	"encoding/binary"
	"encoding/hex"
	"fmt"
	"hash/adler32"
	"hash/crc32"

	"google.golang.org/protobuf/encoding/protowire"
	"howett.net/plist"
)

const modVal int64 = 1_000_000_000_039

func modNorm(x int64) int64 {
	r := x % modVal
	if r < 0 {
		return r + modVal
	}
	return r
}

func hashStr(s string, acc int64) int64 {
	for i := 0; i < len(s); i++ {
		acc = modNorm(acc*131 + int64(s[i]))
	}
	return acc
}

func hashBytes(bs []byte, acc int64) int64 {
	for _, b := range bs {
		acc = modNorm(acc*131 + int64(b))
	}
	return acc
}

func encodingLoop(rawBytes []byte, rawStr string, n int) int64 {
	var acc int64
	for i := 0; i < n; i++ {
		b64 := base64.StdEncoding.EncodeToString(rawBytes)
		decB64, _ := base64.StdEncoding.DecodeString(b64)
		b64u := base64.URLEncoding.EncodeToString([]byte(rawStr))
		decB64u, _ := base64.URLEncoding.DecodeString(b64u)
		hx := hex.EncodeToString(rawBytes)
		decHx, _ := hex.DecodeString(hx)
		delta := modNorm(
			int64(len(b64))*1009 +
				int64(len(b64u))*131 +
				int64(len(hx))*17 +
				hashBytes(decB64, 0) +
				hashBytes(decB64u, 0) +
				hashBytes(decHx, 0),
		)
		acc = modNorm(acc*131 + delta)
	}
	return acc
}

func encodeProtoOnce(seed uint64) []byte {
	var sub []byte
	sub = protowire.AppendTag(sub, 1, protowire.VarintType)
	sub = protowire.AppendVarint(sub, seed+7)
	sub = protowire.AppendTag(sub, 2, protowire.BytesType)
	sub = protowire.AppendString(sub, "inner-ok")

	var out []byte
	out = protowire.AppendTag(out, 1, protowire.VarintType)
	out = protowire.AppendVarint(out, 42+seed)
	out = protowire.AppendTag(out, 2, protowire.VarintType)
	out = protowire.AppendVarint(out, protowire.EncodeZigZag(-1234567-int64(seed)))
	out = protowire.AppendTag(out, 3, protowire.VarintType)
	out = protowire.AppendVarint(out, 1)
	out = protowire.AppendTag(out, 4, protowire.Fixed32Type)
	out = protowire.AppendFixed32(out, uint32(305419896+seed))
	out = protowire.AppendTag(out, 5, protowire.Fixed64Type)
	out = protowire.AppendFixed64(out, 123456789012345+seed)
	out = protowire.AppendTag(out, 6, protowire.BytesType)
	out = protowire.AppendString(out, "tsukuyomi-proto-payload")
	out = protowire.AppendTag(out, 7, protowire.BytesType)
	out = protowire.AppendBytes(out, []byte{0, 1, 127, 128, 255})
	var packed []byte
	for _, v := range []uint64{1, 128, 16384, 2097152} {
		packed = protowire.AppendVarint(packed, v)
	}
	out = protowire.AppendTag(out, 8, protowire.BytesType)
	out = protowire.AppendBytes(out, packed)
	out = protowire.AppendTag(out, 9, protowire.BytesType)
	out = protowire.AppendBytes(out, sub)
	return out
}

func decodeProto(wire []byte) int64 {
	acc := int64(len(wire))
	b := wire
	for len(b) > 0 {
		num, typ, n := protowire.ConsumeTag(b)
		b = b[n:]
		var delta int64
		switch num {
		case 1:
			v, m := protowire.ConsumeVarint(b)
			b = b[m:]
			delta = int64(v)
		case 2:
			v, m := protowire.ConsumeVarint(b)
			b = b[m:]
			delta = modNorm(protowire.DecodeZigZag(v))
		case 3:
			v, m := protowire.ConsumeVarint(b)
			b = b[m:]
			if v != 0 {
				delta = 1
			}
		case 4:
			v, m := protowire.ConsumeFixed32(b)
			b = b[m:]
			delta = modNorm(int64(v))
		case 5:
			v, m := protowire.ConsumeFixed64(b)
			b = b[m:]
			delta = modNorm(int64(v))
		case 6:
			s, m := protowire.ConsumeString(b)
			b = b[m:]
			delta = hashStr(s, 0)
		case 7:
			bs, m := protowire.ConsumeBytes(b)
			b = b[m:]
			delta = hashBytes(bs, 0)
		case 8:
			bs, m := protowire.ConsumeBytes(b)
			b = b[m:]
			var vs []int64
			for len(bs) > 0 {
				v, k := protowire.ConsumeVarint(bs)
				bs = bs[k:]
				vs = append(vs, int64(v))
			}
			h := int64(len(vs))
			for _, v := range vs {
				h = modNorm(h*131 + (v % 256))
			}
			delta = h
		case 9:
			sub, m := protowire.ConsumeBytes(b)
			b = b[m:]
			_, _, k1 := protowire.ConsumeTag(sub)
			sub = sub[k1:]
			sv, k2 := protowire.ConsumeVarint(sub)
			sub = sub[k2:]
			_, _, k3 := protowire.ConsumeTag(sub)
			sub = sub[k3:]
			ss, _ := protowire.ConsumeString(sub)
			delta = modNorm(int64(sv)*31 + hashStr(ss, 0))
		default:
			m := protowire.ConsumeFieldValue(num, typ, b)
			b = b[m:]
		}
		acc = modNorm(acc*131 + int64(num)*7 + delta)
	}
	return acc
}

func protoLoop(n int) int64 {
	var acc int64
	for i := n; i >= 1; i-- {
		wire := encodeProtoOnce(uint64(i % 17))
		acc = modNorm(acc*131 + decodeProto(wire))
	}
	return acc
}

func varintLoop(uvals []uint64, svals []int64, n int) int64 {
	var tmp [binary.MaxVarintLen64]byte
	var acc int64
	for i := 0; i < n; i++ {
		var hu int64
		for _, v := range uvals {
			sz := binary.PutUvarint(tmp[:], v)
			dec, next := binary.Uvarint(tmp[:sz])
			delta := modNorm(int64(sz)*1009 + modNorm(int64(dec)) + int64(next)*7)
			hu = modNorm(hu*131 + delta)
		}
		var hs int64
		for _, v := range svals {
			sz := binary.PutVarint(tmp[:], v)
			dec, next := binary.Varint(tmp[:sz])
			delta := modNorm(int64(sz)*1009 + modNorm(dec) + int64(next)*7)
			hs = modNorm(hs*131 + delta)
		}
		acc = modNorm(acc*131 + hu + hs*31)
	}
	return acc
}

func binaryLoop(n int) int64 {
	hdr := "frame-header-ok"
	var uvarBuf [binary.MaxVarintLen64]byte
	var acc int64
	for i := n; i >= 1; i-- {
		k := uint64(i % 1000)
		var buf bytes.Buffer
		_ = binary.Write(&buf, binary.BigEndian, uint16(4660+k))
		_ = binary.Write(&buf, binary.LittleEndian, uint16(22136+k))
		_ = binary.Write(&buf, binary.BigEndian, uint32(305419896+k))
		_ = binary.Write(&buf, binary.LittleEndian, uint32(2271560481+k))
		_ = binary.Write(&buf, binary.BigEndian, uint64(123456789012345+k))
		_ = binary.Write(&buf, binary.LittleEndian, uint64(98765432109876+k))
		uvLen := binary.PutUvarint(uvarBuf[:], uint64(len(hdr)))
		buf.Write(uvarBuf[:uvLen])
		buf.WriteString(hdr)
		bs := buf.Bytes()
		c32 := int64(crc32.ChecksumIEEE(bs))
		a32 := int64(adler32.Checksum(bs))

		u16b := int64(binary.BigEndian.Uint16(bs[0:2]))
		u16l := int64(binary.LittleEndian.Uint16(bs[2:4]))
		u32b := int64(binary.BigEndian.Uint32(bs[4:8]))
		u32l := int64(binary.LittleEndian.Uint32(bs[8:12]))
		u64b := int64(binary.BigEndian.Uint64(bs[12:20]))
		u64l := int64(binary.LittleEndian.Uint64(bs[20:28]))
		sLen, sOff := binary.Uvarint(bs[28:])
		s := string(bs[28+sOff : 28+sOff+int(sLen)])
		delta := modNorm(
			modNorm(c32) +
				modNorm(a32)*7 +
				u16b +
				u16l*3 +
				modNorm(u32b) +
				modNorm(u32l) +
				modNorm(u64b) +
				modNorm(u64l) +
				hashStr(s, 0),
		)
		acc = modNorm(acc*131 + delta)
	}
	return acc
}

func extractPlist(m map[string]any) int64 {
	var nameH, ver, okVal, tagsLen, blobH int64
	if s, ok := m["name"].(string); ok {
		nameH = hashStr(s, 0)
	}
	switch v := m["ver"].(type) {
	case uint64:
		ver = int64(v)
	case int64:
		ver = v
	case int:
		ver = int64(v)
	}
	if b, ok := m["ok"].(bool); ok && b {
		okVal = 1
	}
	if xs, ok := m["tags"].([]any); ok {
		tagsLen = int64(len(xs))
	}
	if bs, ok := m["blob"].([]byte); ok {
		blobH = hashBytes(bs, 0)
	}
	return modNorm(nameH*31 + ver*1009 + okVal*17 + tagsLen*13 + blobH)
}

func plistLoop(xmlBytes, binBytes []byte, n int) int64 {
	var acc int64
	for i := 0; i < n; i++ {
		var m1 map[string]any
		_, _ = plist.Unmarshal(xmlBytes, &m1)
		enc, _ := plist.Marshal(&m1, plist.XMLFormat)
		var m2 map[string]any
		_, _ = plist.Unmarshal(enc, &m2)
		xmlScore := extractPlist(m2)

		var bm map[string]any
		_, _ = plist.Unmarshal(binBytes, &bm)
		binScore := extractPlist(bm)
		acc = modNorm(acc*131 + xmlScore + binScore*7)
	}
	return acc
}

func main() {
	rawBytes := []byte{0, 1, 2, 3, 127, 128, 254, 255, 17, 34, 51, 68, 85, 102, 119, 136, 153, 170, 187, 204, 221, 238}
	rawStr := "tsukuyomi-binary-codecs-payload?a=1&b=2"
	s1 := encodingLoop(rawBytes, rawStr, 2000)
	s2 := protoLoop(2000)
	uvals := []uint64{0, 1, 127, 128, 16384, 1000000000, 1000000000000}
	svals := []int64{0, 1, -1, 127, 128, -64, 16384, -1000000, 1000000000, 1000000000000}
	s3 := varintLoop(uvals, svals, 2000)
	s4 := binaryLoop(2000)
	xmlPlist := []byte("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
		"<plist version=\"1.0\">\n" +
		"<dict>\n" +
		"  <key>name</key><string>tky</string>\n" +
		"  <key>ver</key><integer>3</integer>\n" +
		"  <key>ok</key><true/>\n" +
		"  <key>tags</key><array><string>alpha</string><string>beta</string></array>\n" +
		"  <key>blob</key><data>AQIDBA==</data>\n" +
		"</dict>\n" +
		"</plist>\n")
	binPlist := []byte{
		98, 112, 108, 105, 115, 116, 48, 48,
		211, 1, 2, 3, 4, 5, 6,
		84, 110, 97, 109, 101,
		82, 111, 107,
		83, 118, 101, 114,
		83, 116, 107, 121,
		9,
		16, 3,
		8, 15, 20, 23, 27, 31, 32,
		0, 0, 0, 0, 0, 0, 1, 1,
		0, 0, 0, 0, 0, 0, 0, 7,
		0, 0, 0, 0, 0, 0, 0, 0,
		0, 0, 0, 0, 0, 0, 0, 34,
	}
	s5 := plistLoop(xmlPlist, binPlist, 1000)
	total := modNorm(s1 + s2 + s3 + s4 + s5)
	fmt.Printf("binary_codecs=%d\n", total)
}
