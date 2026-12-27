package main

import (
	"fmt"
	"strings"
	"time"
)

const modVal int64 = 1_000_000_000_039
const hexDigits = "0123456789abcdef"
const upperHexDigits = "0123456789ABCDEF"

func hexNibble(b byte) (byte, bool) {
	switch {
	case b >= '0' && b <= '9':
		return b - '0', true
	case b >= 'a' && b <= 'f':
		return b - 'a' + 10, true
	case b >= 'A' && b <= 'F':
		return b - 'A' + 10, true
	default:
		return 0, false
	}
}

func parseUUID(raw string) ([16]byte, bool) {
	var out [16]byte
	if len(raw) != 36 {
		return out, false
	}
	if raw[8] != '-' || raw[13] != '-' || raw[18] != '-' || raw[23] != '-' {
		return out, false
	}
	bi := 0
	for i := 0; i < 36; i++ {
		if i == 8 || i == 13 || i == 18 || i == 23 {
			continue
		}
		hi, ok1 := hexNibble(raw[i])
		lo, ok2 := hexNibble(raw[i+1])
		if !ok1 || !ok2 {
			return out, false
		}
		out[bi] = (hi << 4) | lo
		bi++
		i++
	}
	return out, true
}

func formatUUID(u [16]byte) string {
	var dst [36]byte
	di := 0
	for i := 0; i < 16; i++ {
		if i == 4 || i == 6 || i == 8 || i == 10 {
			dst[di] = '-'
			di++
		}
		b := u[i]
		dst[di] = hexDigits[b>>4]
		dst[di+1] = hexDigits[b&0x0f]
		di += 2
	}
	return string(dst[:])
}

func isUnreserved(b byte) bool {
	return (b >= 'A' && b <= 'Z') ||
		(b >= 'a' && b <= 'z') ||
		(b >= '0' && b <= '9') ||
		b == '-' || b == '.' || b == '_' || b == '~'
}

func percentEncodeRFC3986(raw string) string {
	var buf strings.Builder
	buf.Grow(len(raw) * 2)
	for i := 0; i < len(raw); i++ {
		b := raw[i]
		if isUnreserved(b) {
			buf.WriteByte(b)
		} else {
			buf.WriteByte('%')
			buf.WriteByte(upperHexDigits[b>>4])
			buf.WriteByte(upperHexDigits[b&0x0f])
		}
	}
	return buf.String()
}

func main() {
	rawUUID := "550e8400-e29b-41d4-a716-446655440000"
	rawURL := "https://example.com/api/v1/search?q=tsukuyomi lang&page=2"
	var base int64 = 1_766_707_200_000

	var p1 int64
	for i := 0; i < 50_000; i++ {
		var ok int64
		if u, valid := parseUUID(rawUUID); valid {
			ok = int64(len(formatUUID(u)))
		}
		p1 = (p1*131 + ok) % modVal
	}
	var p2 int64
	for i := 0; i < 50_000; i++ {
		enc := percentEncodeRFC3986(rawURL)
		p2 = (p2*131 + int64(len(enc))) % modVal
	}
	var p3 int64
	for n := int64(50_000); n >= 1; n-- {
		dt := time.UnixMilli(base + n).Add(42 * time.Second).UnixMilli()
		p3 = (p3*131 + (dt % 1_000_003)) % modVal
	}
	total := (p1 + p2 + p3) % modVal
	fmt.Printf("value_parsers=%d\n", total)
}
