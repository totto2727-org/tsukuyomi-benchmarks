package main

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"compress/gzip"
	"crypto/ed25519"
	"crypto/hkdf"
	"crypto/hmac"
	"crypto/sha256"
	"crypto/sha512"
	"crypto/subtle"
	"fmt"
	"io"
	"strconv"

	"github.com/andybalholm/brotli"
	"github.com/klauspost/compress/zstd"
)

const modVal int64 = 1_000_000_000_039

func modNorm(x int64) int64 {
	r := x % modVal
	if r < 0 {
		return r + modVal
	}
	return r
}

func hashBytes(bs []byte, acc int64) int64 {
	for _, b := range bs {
		acc = modNorm(acc*131 + int64(b))
	}
	return acc
}

func b2i(b bool) int64 {
	if b {
		return 1
	}
	return 0
}

func cryptoLoop(msg, key, salt []byte, info string, wrongKey, part1, part2 []byte, priv ed25519.PrivateKey, pub ed25519.PublicKey, n int) int64 {
	var acc int64
	for i := 0; i < n; i++ {
		d256 := sha256.Sum256(msg)
		d512 := sha512.Sum512(msg)
		h256 := sha256.New()
		h256.Write(part1)
		h256.Write(part2)
		s256 := h256.Sum(nil)
		h512 := sha512.New()
		h512.Write(part1)
		h512.Write(part2)
		s512 := h512.Sum(nil)
		hm256 := hmac.New(sha256.New, key)
		hm256.Write(msg)
		mac256 := hm256.Sum(nil)
		hm512 := hmac.New(sha512.New, key)
		hm512.Write(msg)
		mac512 := hm512.Sum(nil)
		hm256v := hmac.New(sha256.New, key)
		hm256v.Write(msg)
		okM256 := b2i(hmac.Equal(hm256v.Sum(nil), mac256))
		hm512v := hmac.New(sha512.New, key)
		hm512v.Write(msg)
		okM512 := b2i(hmac.Equal(hm512v.Sum(nil), mac512))
		okEq1 := b2i(subtle.ConstantTimeCompare(key, key) == 1)
		okEq2 := b2i(subtle.ConstantTimeCompare(key, wrongKey) == 0)
		okm, _ := hkdf.Key(sha256.New, msg, salt, info, 48)
		sig := ed25519.Sign(priv, msg)
		okSig := b2i(ed25519.Verify(pub, msg, sig))

		h := hashBytes(d256[:], 0)
		h = hashBytes(d512[:], h)
		h = hashBytes(s256, h)
		h = hashBytes(s512, h)
		h = hashBytes(mac256, h)
		h = hashBytes(mac512, h)
		h = hashBytes(okm, h)
		h = hashBytes(pub, h)
		h = hashBytes(sig, h)
		checks := okM256 + okM512*2 + okEq1*4 + okEq2*8 + okSig*16
		acc = modNorm(acc*131 + h + checks)
	}
	return acc
}

func roundtripScore(origLen, compressedLen int, restored []byte) int64 {
	ratioOk := b2i(compressedLen > 0 && compressedLen*2 < origLen)
	lenOk := b2i(len(restored) == origLen)
	return modNorm(ratioOk*1009 + lenOk*131 + hashBytes(restored, 0))
}

func compressLoop(payload []byte, n int) int64 {
	origLen := len(payload)
	zEnc, _ := zstd.NewWriter(nil, zstd.WithEncoderLevel(zstd.SpeedDefault))
	zDec, _ := zstd.NewReader(nil)
	defer zEnc.Close()
	defer zDec.Close()
	var acc int64
	for i := 0; i < n; i++ {
		var gzBuf bytes.Buffer
		gw, _ := gzip.NewWriterLevel(&gzBuf, 6)
		_, _ = gw.Write(payload)
		_ = gw.Close()
		gzLen := gzBuf.Len()
		gr, _ := gzip.NewReader(&gzBuf)
		gzOut, _ := io.ReadAll(gr)
		_ = gr.Close()
		g := roundtripScore(origLen, gzLen, gzOut)

		zBytes := zEnc.EncodeAll(payload, nil)
		zOut, _ := zDec.DecodeAll(zBytes, nil)
		z := roundtripScore(origLen, len(zBytes), zOut)

		var brBuf bytes.Buffer
		bw := brotli.NewWriterLevel(&brBuf, 6)
		_, _ = bw.Write(payload)
		_ = bw.Close()
		brLen := brBuf.Len()
		br := brotli.NewReader(&brBuf)
		brOut, _ := io.ReadAll(br)
		b := roundtripScore(origLen, brLen, brOut)

		acc = modNorm(acc*131 + g + z*7 + b*13)
	}
	return acc
}

type archEntry struct {
	path string
	data []byte
}

func archiveLoop(entries []archEntry, rawTotalLen int, n int) int64 {
	var acc int64
	for i := 0; i < n; i++ {
		// TAR
		var tarBuf bytes.Buffer
		tw := tar.NewWriter(&tarBuf)
		for _, e := range entries {
			_ = tw.WriteHeader(&tar.Header{Name: e.path, Mode: 0o644, Size: int64(len(e.data))})
			_, _ = tw.Write(e.data)
		}
		_ = tw.Close()
		tarExtra := b2i(tarBuf.Len() > rawTotalLen)
		var tarCnt, tarH int64
		tr := tar.NewReader(&tarBuf)
		for {
			hdr, err := tr.Next()
			if err == io.EOF {
				break
			}
			data, _ := io.ReadAll(tr)
			tarH = hashBytes([]byte(hdr.Name), tarH)
			tarH = hashBytes(data, tarH)
			tarCnt++
		}
		hTar := modNorm(tarExtra*1009 + tarCnt*131 + tarH)

		// TAR.GZ
		var tgzBuf bytes.Buffer
		gw, _ := gzip.NewWriterLevel(&tgzBuf, 6)
		tzw := tar.NewWriter(gw)
		for _, e := range entries {
			_ = tzw.WriteHeader(&tar.Header{Name: e.path, Mode: 0o644, Size: int64(len(e.data))})
			_, _ = tzw.Write(e.data)
		}
		_ = tzw.Close()
		_ = gw.Close()
		tgzExtra := b2i(tgzBuf.Len() > 0 && tgzBuf.Len() < rawTotalLen)
		var tgzCnt, tgzH int64
		gr, _ := gzip.NewReader(&tgzBuf)
		tzr := tar.NewReader(gr)
		for {
			hdr, err := tzr.Next()
			if err == io.EOF {
				break
			}
			data, _ := io.ReadAll(tzr)
			tgzH = hashBytes([]byte(hdr.Name), tgzH)
			tgzH = hashBytes(data, tgzH)
			tgzCnt++
		}
		_ = gr.Close()
		hTgz := modNorm(tgzExtra*1009 + tgzCnt*131 + tgzH)

		// ZIP (Deflate)
		var zipBuf bytes.Buffer
		zw := zip.NewWriter(&zipBuf)
		for _, e := range entries {
			fh := &zip.FileHeader{Name: e.path, Method: zip.Deflate}
			fw, _ := zw.CreateHeader(fh)
			_, _ = fw.Write(e.data)
		}
		_ = zw.Close()
		zipExtra := b2i(zipBuf.Len() > 0 && zipBuf.Len() < rawTotalLen)
		var zipCnt, zipH int64
		zr, _ := zip.NewReader(bytes.NewReader(zipBuf.Bytes()), int64(zipBuf.Len()))
		for _, f := range zr.File {
			rc, _ := f.Open()
			data, _ := io.ReadAll(rc)
			_ = rc.Close()
			zipH = hashBytes([]byte(f.Name), zipH)
			zipH = hashBytes(data, zipH)
			zipCnt++
		}
		hZip := modNorm(zipExtra*1009 + zipCnt*131 + zipH)

		acc = modNorm(acc*131 + hTar + hTgz*7 + hZip*13)
	}
	return acc
}

func main() {
	msg := []byte("tsukuyomi-crypto-compress-benchmark-payload-0123456789abcdefghijklmnopqrstuvwxyz")
	part1 := []byte("tsukuyomi-crypto-compress-benchmark-payl")
	part2 := []byte("oad-0123456789abcdefghijklmnopqrstuvwxyz")
	key := []byte("deterministic-hmac-key-012345678")
	wrongKey := []byte("deterministic-hmac-key-012345679")
	salt := []byte("tky-hkdf-salt-v1")
	info := "tky-bench-subkey"
	seed := make([]byte, ed25519.SeedSize)
	for i := 0; i < len(seed); i++ {
		seed[i] = byte((i*11 + 7) % 256)
	}
	priv := ed25519.NewKeyFromSeed(seed)
	pub := priv.Public().(ed25519.PublicKey)
	c1 := cryptoLoop(msg, key, salt, info, wrongKey, part1, part2, priv, pub, 200)

	var pBuf bytes.Buffer
	for i := 0; i < 150; i++ {
		pBuf.WriteString("ts=2026-12-22T09:30:45Z level=INFO svc=gateway region=ap-ne-1 status=200 msg=request_completed latency_ms=")
		pBuf.WriteString(strconv.Itoa((i * 17) % 97))
		pBuf.WriteByte('\n')
	}
	c2 := compressLoop(pBuf.Bytes(), 15)

	var entries []archEntry
	var rawTotal int
	for i := 0; i < 8; i++ {
		p := fmt.Sprintf("src/mod_%d.tky", i)
		if i == 6 {
			p = "docs/readme.md"
		} else if i == 7 {
			p = "config/app.toml"
		}
		line := fmt.Sprintf("module_%d repeated line alpha beta gamma delta 0123456789\n", i)
		data := bytes.Repeat([]byte(line), 4)
		rawTotal += len(data)
		entries = append(entries, archEntry{path: p, data: data})
	}
	c3 := archiveLoop(entries, rawTotal, 25)

	total := modNorm(c1 + c2 + c3)
	fmt.Printf("crypto_compress=%d\n", total)
}
