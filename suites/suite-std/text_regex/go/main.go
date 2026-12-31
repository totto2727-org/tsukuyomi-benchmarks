package main

import (
	"bytes"
	"encoding/binary"
	"fmt"
	"path"
	"regexp"
	"strconv"
	"strings"
	"unicode"

	"github.com/bmatcuk/doublestar/v4"
	"github.com/rivo/uniseg"
	"golang.org/x/text/unicode/norm"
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

func toAsciiLower(s string) string {
	var b strings.Builder
	b.Grow(len(s))
	for i := 0; i < len(s); i++ {
		c := s[i]
		if c >= 'A' && c <= 'Z' {
			c += 'a' - 'A'
		}
		b.WriteByte(c)
	}
	return b.String()
}

func toAsciiUpper(s string) string {
	var b strings.Builder
	b.Grow(len(s))
	for i := 0; i < len(s); i++ {
		c := s[i]
		if c >= 'a' && c <= 'z' {
			c -= 'a' - 'A'
		}
		b.WriteByte(c)
	}
	return b.String()
}

func isCjk(cp rune) bool {
	return (cp >= 11904 && cp <= 12031) ||
		(cp >= 12288 && cp <= 12351) ||
		(cp >= 12352 && cp <= 12447) ||
		(cp >= 12448 && cp <= 12543) ||
		(cp >= 12544 && cp <= 12591) ||
		(cp >= 12592 && cp <= 12687) ||
		(cp >= 12688 && cp <= 12799) ||
		(cp >= 12800 && cp <= 13311) ||
		(cp >= 13312 && cp <= 19903) ||
		(cp >= 19968 && cp <= 40959) ||
		(cp >= 44032 && cp <= 55203) ||
		(cp >= 63744 && cp <= 64255) ||
		(cp >= 65072 && cp <= 65103) ||
		(cp >= 131072 && cp <= 196607) ||
		(cp >= 196608 && cp <= 262143)
}

func strLoop(raw string, n int) int64 {
	var acc int64
	for i := n; i >= 1; i-- {
		trimmed := strings.TrimFunc(raw, unicode.IsSpace)
		lower := toAsciiLower(trimmed)
		upper := toAsciiUpper(trimmed)
		idx := int64(strings.Index(lower, "api"))
		var has int64
		if strings.Contains(upper, "READY") {
			has = 1
		}
		rep1 := strings.Replace(lower, "alpha", "omega", 1)
		repAll := strings.ReplaceAll(rep1, ":", "-")
		parts := strings.Split(repAll, ",")
		joined := strings.Join(parts, "|")
		delta := idx*31 + has*7 + int64(len(parts))*13 + int64(len(joined))
		acc = modNorm(acc*131 + delta)
		if i == 1 {
			acc = hashStr(joined, acc)
		}
	}
	return acc
}

func unicodeLoop(sample string, n int) int64 {
	var acc int64
	for i := n; i >= 1; i-- {
		trimmed := strings.TrimFunc(sample, unicode.IsSpace)
		runes := []rune(trimmed)
		reencoded := string(runes)
		nfd := norm.NFD.String(reencoded)
		nfc := norm.NFC.String(nfd)
		gcnt := int64(uniseg.GraphemeClusterCount(nfc))
		dw := int64(uniseg.StringWidth(nfc))
		var letters, digits, cjk int64
		for _, r := range runes {
			if unicode.IsLetter(r) {
				letters++
			}
			if r >= '0' && r <= '9' {
				digits++
			}
			if isCjk(r) {
				cjk++
			}
		}
		ucd := letters*10007 + digits*131 + cjk
		acc = modNorm(acc*131 + int64(len(nfd))*1009 + int64(len(nfc))*131 + gcnt*17 + dw*7 + ucd)
		if i == 1 {
			acc = hashStr(nfc, acc)
		}
	}
	return acc
}

func regexLoop(re *regexp.Regexp, hit, miss string, n int) int64 {
	var acc int64
	for i := 0; i < n; i++ {
		if re.MatchString(hit) {
			acc++
		}
		if re.MatchString(miss) {
			acc++
		}
	}
	return acc
}

func regexOpsLoop(reCi, reFind, reCap, reNum *regexp.Regexp, line1, line2 string, n int) int64 {
	var acc int64
	for i := n; i >= 1; i-- {
		var ciHit int64
		if reCi.MatchString(line1) {
			ciHit = 1
		}
		idxs := reFind.FindAllStringIndex(line1, -1)
		fHash := int64(len(idxs))
		for _, sp := range idxs {
			fHash = modNorm(fHash*31 + int64(sp[0])*7 + int64(sp[1]) + int64(sp[1]-sp[0]))
		}
		var capScore int64
		if subs := reCap.FindStringSubmatch(line2); subs != nil {
			capScore = int64(len(subs[1]))*1009 + int64(len(subs[2]))*31 + int64(len(subs[3]))
		}
		rep := reNum.ReplaceAllString(line1, "#")
		acc = modNorm(acc*131 + ciHit + fHash + capScore + int64(len(rep)))
		if i == 1 {
			acc = hashStr(rep, acc)
		}
	}
	return acc
}

func b2i(b bool) int64 {
	if b {
		return 1
	}
	return 0
}

func isIgnoredRules(p string) bool {
	base := path.Base(p)
	ignored := false
	if ok, _ := doublestar.Match("*.lock", base); ok {
		ignored = true
	}
	if ok, _ := doublestar.Match("target/**", p); ok {
		ignored = true
	}
	if ok, _ := doublestar.Match("keep.lock", base); ok {
		ignored = false
	}
	return ignored
}

func bytesLoop(buf []byte, n int) int64 {
	needle := []byte("status=ready")
	var acc int64
	for i := 0; i < n; i++ {
		nlCount := int64(bytes.Count(buf, []byte{'\n'}))
		firstPipe := int64(bytes.IndexByte(buf, '|'))
		readyOff := int64(bytes.Index(buf, needle))
		var lineHash int64
		pos := 0
		for pos < len(buf) {
			rel := bytes.IndexByte(buf[pos:], '\n')
			nl := len(buf)
			if rel >= 0 {
				nl = pos + rel
			}
			end := nl
			if end > pos && buf[end-1] == '\r' {
				end--
			}
			line := buf[pos:end]
			fields := bytes.Split(line, []byte{'|'})
			fcnt := int64(len(fields))
			var f3Len int64
			if len(fields) >= 4 {
				f3Len = int64(len(fields[3]))
			}
			lineHash = modNorm(lineHash*31 + fcnt*7 + f3Len + int64(len(line)))
			if nl < len(buf) {
				pos = nl + 1
			} else {
				pos = len(buf)
			}
		}
		var hdr int64
		if len(buf) >= 10 {
			hdr = 10
		}
		delta := modNorm(nlCount*1009 + firstPipe*31 + readyOff*7 + hdr + lineHash)
		acc = modNorm(acc*131 + delta)
	}
	return acc
}

func main() {
	s1 := strLoop("  alpha:ready,beta:/api/v1,gamma:ok,alpha:42  ", 5000)
	s2 := unicodeLoop("  café e\u0301 東京 ガ 한글 2026  ", 3000)

	re1 := regexp.MustCompile("status=ready")
	re2 := regexp.MustCompile("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
	re3 := regexp.MustCompile("(GET|POST) /api/[a-z]+")
	re4 := regexp.MustCompile("東京.駅")
	c1 := regexLoop(re1, "worker=5 status=ready", "worker=5 status=queued", 20000)
	c2 := regexLoop(re2, "2026-12-22", "2026/12/22", 20000)
	c3 := regexLoop(re3, "09:30 GET /api/orders", "09:30 GET /assets/icon", 20000)
	c4 := regexLoop(re4, "路線 東京東駅 到着", "路線 東京駅 到着", 20000)
	reCi := regexp.MustCompile("(?i)status=ready")
	reFind := regexp.MustCompile("[a-z]+=[0-9]+")
	reCap := regexp.MustCompile("([A-Z]+) (/api/[a-z0-9/]+) ([0-9]{3})")
	reNum := regexp.MustCompile("[0-9]+")
	s3a := modNorm(c1*1_000_003 + c2*1009 + c3*131 + c4*31)
	s3b := regexOpsLoop(reCi, reFind, reCap, reNum, "worker=5 STATUS=READY code=200 retry=3", "POST /api/v1/orders 201", 3000)

	var s4 int64
	for i := 0; i < 5000; i++ {
		m1, _ := doublestar.Match("src/**/*.tky", "src/compiler/mir/lower.tky")
		m2, _ := doublestar.Match("src/**/*.tky", "src/compiler/mir/lower.rs")
		m3, _ := doublestar.Match("suites/*/rust/Cargo.toml", "suites/suite-std/rust/Cargo.toml")
		m4, _ := doublestar.Match("suites/*/rust/Cargo.toml", "suites/a/b/rust/Cargo.toml")
		m5, _ := doublestar.Match("docs/?/README.md", "docs/a/README.md")
		m6, _ := doublestar.Match("docs/?/README.md", "docs/ab/README.md")
		score := b2i(m1) + b2i(m2)*2 + b2i(m3)*4 + b2i(m4)*8 + b2i(m5)*16 + b2i(m6)*32 +
			b2i(isIgnoredRules("build.lock"))*64 +
			b2i(isIgnoredRules("keep.lock"))*128 +
			b2i(isIgnoredRules("target/release/app"))*256 +
			b2i(isIgnoredRules("src/main.tky"))*512
		s4 = modNorm(s4 + score)
	}

	var buf bytes.Buffer
	buf.Grow(4096)
	for i := 0; i < 120; i++ {
		buf.WriteString("row|")
		buf.WriteString(strconv.Itoa(i))
		buf.WriteString("|status=")
		if i%3 == 0 {
			buf.WriteString("ready")
		} else {
			buf.WriteString("queued")
		}
		buf.WriteByte('|')
		buf.WriteString(strconv.Itoa((i*37 + 13) % 1000))
		buf.WriteByte('\n')
	}
	s5 := bytesLoop(buf.Bytes(), 300)

	var b4 [4]byte
	binary.BigEndian.PutUint32(b4[:], 305419896)
	s6 := int64(b4[0])*16777216 + int64(b4[1])*65536 + int64(b4[2])*256 + int64(b4[3])

	total := modNorm(s1 + s2 + s3a + s3b + s4 + s5 + s6)
	fmt.Printf("text_unicode_glob_regex=%d\n", total)
}
