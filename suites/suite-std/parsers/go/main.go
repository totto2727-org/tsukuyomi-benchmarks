package main

import (
	"bytes"
	"fmt"
	"io"
	"math"
	"math/big"
	"mime"
	"mime/multipart"
	"net/netip"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/Masterminds/semver/v3"
	"github.com/google/uuid"
	"github.com/robfig/cron/v3"
	"github.com/shopspring/decimal"
)

const modVal int64 = 1_000_000_000_039
const upperHexDigits = "0123456789ABCDEF"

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

func b2i(b bool) int64 {
	if b {
		return 1
	}
	return 0
}

func isUnreserved(b byte) bool {
	return (b >= 'A' && b <= 'Z') || (b >= 'a' && b <= 'z') || (b >= '0' && b <= '9') ||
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

func normDecimalStr(s string) string {
	dot := strings.IndexByte(s, '.')
	if dot < 0 {
		return s
	}
	trimmed := strings.TrimRight(s, "0")
	if len(trimmed) == dot+1 {
		return trimmed[:dot]
	}
	return trimmed
}

func gcdI64(a, b int64) int64 {
	if a < 0 {
		a = -a
	}
	if b < 0 {
		b = -b
	}
	for b != 0 {
		a, b = b, a%b
	}
	return a
}

func isqrtI64(n int64) int64 {
	x := int64(math.Sqrt(float64(n)))
	for (x+1)*(x+1) <= n {
		x++
	}
	for x*x > n {
		x--
	}
	return x
}

func quantize1e6(x float64) int64 {
	return int64(math.Floor(x*1_000_000.0 + 0.5))
}

func cronMatches(sched cron.Schedule, t time.Time) int64 {
	return b2i(sched.Next(t.Add(-time.Second)).Equal(t))
}

type chunkedReader struct {
	data      []byte
	pos       int
	chunkSize int
}

func (r *chunkedReader) Read(p []byte) (int, error) {
	if r.pos >= len(r.data) {
		return 0, io.EOF
	}
	n := len(p)
	if n > r.chunkSize {
		n = r.chunkSize
	}
	rem := len(r.data) - r.pos
	if n > rem {
		n = rem
	}
	copy(p[:n], r.data[r.pos:r.pos+n])
	r.pos += n
	return n, nil
}

func ipv4Broadcast(p netip.Prefix) netip.Addr {
	m := p.Masked()
	b := m.Addr().As4()
	bits := 32 - m.Bits()
	for i := 0; i < bits; i++ {
		byteIdx := 3 - (i / 8)
		bitIdx := uint(i % 8)
		b[byteIdx] |= 1 << bitIdx
	}
	return netip.AddrFrom4(b)
}

func parsePrefixedV4(raw string) bool {
	if !strings.HasPrefix(raw, "usr_") {
		return false
	}
	rest := raw[4:]
	for i := 0; i < len(rest); i++ {
		if rest[i] >= 'A' && rest[i] <= 'Z' {
			return false
		}
	}
	u, err := uuid.Parse(rest)
	return err == nil && u.Version() == 4
}

func main() {
	isoRaw := "2026-12-22T09:30:45.123Z"
	jst := time.FixedZone("+09:00", 9*3600)
	var s1 int64
	for n := int64(1000); n >= 1; n-- {
		baseDt, _ := time.Parse(time.RFC3339Nano, isoRaw)
		dur := 2*time.Hour + 15*time.Minute + 42*time.Second + time.Duration(500+(n%50))*time.Millisecond
		dt2 := baseDt.Add(dur)
		diffMs := dt2.Sub(baseDt).Milliseconds()
		ms := dt2.UnixMilli()
		civ := dt2.In(jst)
		iso2 := dt2.UTC().Format("2006-01-02T15:04:05.000Z")
		delta := modNorm(
			(ms % 1_000_003) +
				diffMs*7 +
				int64(civ.Year())*1_000_003 +
				int64(civ.Month())*10_007 +
				int64(civ.Day())*131 +
				int64(civ.Hour())*17 +
				int64(civ.Minute())*3 +
				int64(civ.Second()) +
				int64(len(iso2)),
		)
		s1 = modNorm(s1*131 + delta)
	}

	rawUuid := "550e8400-e29b-41d4-a716-446655440000"
	prefRaw := "usr_550e8400-e29b-41d4-a716-446655440000"
	badPrefRaw := "usr_550E8400-E29B-41D4-A716-446655440000"
	var s2 int64
	for i := 0; i < 1000; i++ {
		u1, _ := uuid.Parse(rawUuid)
		bs := u1[:]
		u2, _ := uuid.FromBytes(bs)
		ver := int64(u2.Version())
		uOther, _ := uuid.Parse("6ba7b810-9dad-11d1-80b4-00c04fd430c8")
		cmp := int64(bytes.Compare(u2[:], uOther[:]))
		nilOk := b2i(uuid.Nil == uuid.Nil)
		pidStr := ""
		if parsePrefixedV4(prefRaw) {
			pidStr = prefRaw
		}
		badRej := b2i(!parsePrefixedV4(badPrefRaw))
		delta := modNorm(
			ver*1009 +
				hashBytes(bs, 0) +
				hashStr(u2.String(), 0) +
				hashStr(uOther.String(), 0) +
				(cmp+2)*31 +
				nilOk*7 +
				hashStr(pidStr, 0) +
				badRej*13,
		)
		s2 = modNorm(s2*131 + delta)
	}

	baseRaw := "https://example.com:80/api/v1/search?q=tsukuyomi+lang&page=2"
	relRaw := "../v2/items?sort=asc"
	encRaw := "https://example.com/api/v1/search?q=tsukuyomi lang&page=2"
	var s3 int64
	for i := 0; i < 1000; i++ {
		u, _ := url.Parse(baseRaw)
		rel, _ := url.Parse(relRaw)
		resU := u.ResolveReference(rel)
		sortVal := resU.Query().Get("sort")
		enc := percentEncodeRFC3986(encRaw)
		dec, _ := url.PathUnescape(enc)
		delta := modNorm(
			hashStr(resU.String(), 0) +
				hashStr(sortVal, 0) +
				int64(len(enc))*31 +
				hashStr(dec, 0),
		)
		s3 = modNorm(s3*131 + delta)
	}

	verStrs := []string{"1.0.0", "1.5.2", "1.9.0", "2.4.7", "2.5.0", "3.0.0-alpha.1"}
	vers := make([]*semver.Version, len(verStrs))
	for i, s := range verStrs {
		vers[i], _ = semver.NewVersion(s)
	}
	r1, _ := semver.NewConstraint("^1.2.3")
	r2, _ := semver.NewConstraint("~2.4.0")
	var s4 int64
	for i := 0; i < 1000; i++ {
		va := vers[1]
		vb := vers[3]
		cmp := int64(va.Compare(vb))
		sat1 := b2i(r1.Check(va))
		sat2 := b2i(r2.Check(vb))
		var max1, max2 *semver.Version
		for _, v := range vers {
			if r1.Check(v) && (max1 == nil || v.GreaterThan(max1)) {
				max1 = v
			}
			if r2.Check(v) && (max2 == nil || v.GreaterThan(max2)) {
				max2 = v
			}
		}
		var m1, m2 int64
		if max1 != nil {
			m1 = hashStr(max1.String(), 0)
		}
		if max2 != nil {
			m2 = hashStr(max2.String(), 0)
		}
		delta := modNorm((cmp+2)*1009 + sat1*13 + sat2*17 + m1 + m2*7)
		s4 = modNorm(s4*131 + delta)
	}

	v4Raw := "10.20.30.40"
	v6Raw := "2001:0db8:0000:0000:0000:0000:0000:0001"
	c4Raw := "10.20.0.0/16"
	c6Raw := "2001:db8::/32"
	var s5 int64
	for i := 0; i < 1000; i++ {
		ip4, _ := netip.ParseAddr(v4Raw)
		ip6, _ := netip.ParseAddr(v6Raw)
		c4, _ := netip.ParsePrefix(c4Raw)
		c6, _ := netip.ParsePrefix(c6Raw)
		in4 := b2i(c4.Contains(ip4))
		in6 := b2i(c6.Contains(ip6))
		priv4 := b2i(ip4.IsPrivate())
		lp, _ := netip.ParseAddr("127.0.0.1")
		loop4 := b2i(lp.IsLoopback())
		net4 := c4.Masked().Addr().String()
		bcast4 := ipv4Broadcast(c4).String()
		canon6 := ip6.String()
		net6 := c6.Masked().Addr().String()
		delta := modNorm(
			in4 + in6*2 + priv4*4 + loop4*8 +
				hashStr(net4, 0) +
				hashStr(bcast4, 0) +
				hashStr(canon6, 0) +
				hashStr(net6, 0),
		)
		s5 = modNorm(s5*131 + delta)
	}

	mimeRaw := "application/vnd.api+json; charset=utf-8; profile=v2"
	var s6 int64
	for i := 0; i < 1000; i++ {
		ess, params, _ := mime.ParseMediaType(mimeRaw)
		cs := params["charset"]
		fmtStr := mime.FormatMediaType(ess, params)
		delta := modNorm(hashStr(ess, 0) + hashStr(cs, 0)*31 + int64(len(fmtStr)))
		s6 = modNorm(s6*131 + delta)
	}

	biARaw := "1234567890123456789012345678901234567890"
	biBRaw := "987654321098765432109876543210987654"
	decARaw := "123456.789012"
	decBRaw := "9876.54321"
	var s7 int64
	for i := 0; i < 500; i++ {
		a, _ := new(big.Int).SetString(biARaw, 10)
		b, _ := new(big.Int).SetString(biBRaw, 10)
		sumBi := new(big.Int).Add(a, b)
		prodBi := new(big.Int).Mul(a, b)
		qBi, rBi := new(big.Int).QuoRem(prodBi, b, new(big.Int))
		pBi := new(big.Int).Exp(big.NewInt(17), big.NewInt(12), nil)
		gBi := new(big.Int).GCD(nil, nil, a, b)

		da, _ := decimal.NewFromString(decARaw)
		db, _ := decimal.NewFromString(decBRaw)
		dSum := da.Add(db)
		dMul := da.Mul(db).RoundBank(4)
		dDiv := da.DivRound(db, 6) // note: verify bank rounding vs half-away

		h := hashStr(sumBi.String(), 0)
		h = hashStr(qBi.String(), h)
		h = hashStr(rBi.String(), h)
		h = hashStr(pBi.String(), h)
		h = hashStr(gBi.String(), h)
		h = hashStr(normDecimalStr(dSum.String()), h)
		h = hashStr(normDecimalStr(dMul.String()), h)
		h = hashStr(normDecimalStr(dDiv.String()), h)
		s7 = modNorm(s7*131 + h)
	}

	var s8 int64
	for n := int64(1000); n >= 1; n-- {
		k := (n % 97) + 1
		xStr := "1." + strconv.FormatInt(10+k, 10)
		x, _ := strconv.ParseFloat(xStr, 64)
		y := math.Sqrt(x) + 0.37
		qSin := quantize1e6(math.Sin(x))
		qCos := quantize1e6(math.Cos(x))
		qExp := quantize1e6(math.Exp(x * 0.5))
		qLn := quantize1e6(math.Log(x))
		qAtan2 := quantize1e6(math.Atan2(y, x))
		qHypot := quantize1e6(math.Hypot(x, y))
		ig := gcdI64(k*42+18, 105)
		isq := isqrtI64(k*1000 + 25)
		fmtLen := int64(len(strconv.FormatFloat(x, 'g', -1, 64)))
		delta := modNorm(qSin + qCos*3 + qExp*7 + qLn*11 + qAtan2*13 + qHypot*17 + ig*31 + isq*37 + fmtLen)
		s8 = modNorm(s8*131 + delta)
	}

	expr1 := "*/15 9-17 * * 1-5"
	expr2 := "30 4 1,15 * *"
	cronParser := cron.NewParser(cron.Minute | cron.Hour | cron.Dom | cron.Month | cron.Dow)
	cronBaseDt, _ := time.Parse(time.RFC3339Nano, "2026-12-22T09:30:45.123Z")
	cronHitDt, _ := time.Parse(time.RFC3339, "2026-12-22T09:30:00Z")
	cronMissDt, _ := time.Parse(time.RFC3339, "2026-12-26T09:30:00Z")
	cronHit2Dt, _ := time.Parse(time.RFC3339, "2027-01-01T04:30:00Z")
	cronHitJstDt, _ := time.Parse(time.RFC3339, "2026-12-22T00:30:00Z")
	cronHitJstOff := cronHitJstDt.In(jst)
	var s9 int64
	for n := int64(300); n >= 1; n-- {
		sched1, err := cronParser.Parse(expr1)
		if err != nil {
			panic(err)
		}
		sched2, err := cronParser.Parse(expr2)
		if err != nil {
			panic(err)
		}
		m1 := cronMatches(sched1, cronHitDt)
		m2 := cronMatches(sched1, cronMissDt)
		m3 := cronMatches(sched2, cronHit2Dt)
		m4 := cronMatches(sched1, cronHitJstOff)
		curDt := cronBaseDt.Add(time.Duration(n%30) * 24 * time.Hour)
		var h1 int64
		c1 := curDt
		for i := 0; i < 5; i++ {
			c1 = sched1.Next(c1)
			h1 = modNorm(h1*131 + modNorm(c1.UnixMilli()))
		}
		var h2 int64
		c2 := curDt
		for i := 0; i < 4; i++ {
			c2 = sched2.Next(c2)
			h2 = modNorm(h2*131 + modNorm(c2.UnixMilli()))
		}
		nextOff := sched1.Next(curDt.In(jst))
		offMs := modNorm(nextOff.UnixMilli())
		delta := modNorm(m1 + m2*2 + m3*4 + m4*8 + h1 + h2*7 + offMs*13)
		s9 = modNorm(s9*131 + delta)
	}

	mpContentType := "multipart/form-data; boundary=----TkyBenchBoundary7MA4YWxkTrZu0gW"
	mpPayload := "------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n" +
		"Content-Disposition: form-data; name=\"title\"\r\n" +
		"\r\n" +
		"Tsukuyomi Streaming Multipart Benchmark\r\n" +
		"------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n" +
		"Content-Disposition: form-data; name=\"notes\"\r\n" +
		"\r\n" +
		"line1: --not-a-boundary\r\n" +
		"line2: ----TkyBenchAlmost\r\n" +
		"line3: done\r\n" +
		"------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n" +
		"Content-Disposition: form-data; name=\"payload\"; filename=\"report-2026.csv\"\r\n" +
		"Content-Type: text/csv; charset=utf-8\r\n" +
		"\r\n" +
		"id,name,score\r\n" +
		"1,alpha,98.5\r\n" +
		"2,beta,87.25\r\n" +
		"3,gamma,91.0\r\n" +
		"\r\n" +
		"------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n" +
		"Content-Disposition: form-data; name=\"meta\"; filename=\"meta.json\"\r\n" +
		"Content-Type: application/json\r\n" +
		"\r\n" +
		"{\"bench\":\"value_parsers\",\"parts\":4,\"ok\":true}\r\n" +
		"------TkyBenchBoundary7MA4YWxkTrZu0gW--\r\n"
	mpBytes := []byte(mpPayload)
	var s10 int64
	for n := int64(300); n >= 1; n-- {
		chunkSize := int(19 + (n % 7))
		_, params, err := mime.ParseMediaType(mpContentType)
		if err != nil {
			panic(err)
		}
		boundary := params["boundary"]
		mr := multipart.NewReader(&chunkedReader{data: mpBytes, chunkSize: chunkSize}, boundary)
		var partIdx, partsAcc, complete int64
		buf := make([]byte, chunkSize)
		for {
			part, err := mr.NextPart()
			if err == io.EOF {
				complete = 1
				break
			}
			if err != nil {
				panic(err)
			}
			name := part.FormName()
			filename := part.FileName()
			partCt := part.Header.Get("Content-Type")
			var bodyLen, bodyHash int64
			for {
				nr, rerr := part.Read(buf)
				if nr > 0 {
					bodyLen += int64(nr)
					bodyHash = hashBytes(buf[:nr], bodyHash)
				}
				if rerr == io.EOF {
					break
				}
				if rerr != nil {
					panic(rerr)
				}
			}
			_ = part.Close()
			partDelta := modNorm(
				(partIdx+1)*1_000_003 +
					hashStr(name, 0)*31 +
					hashStr(filename, 0)*131 +
					hashStr(partCt, 0)*17 +
					bodyLen*7 +
					bodyHash,
			)
			partsAcc = modNorm(partsAcc*131 + partDelta)
			partIdx++
		}
		delta := modNorm(partsAcc + partIdx*1009 + complete*13 + hashStr(boundary, 0)*7)
		s10 = modNorm(s10*131 + delta)
	}

	total := modNorm(s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + s10)
	fmt.Printf("value_parsers=%d\n", total)
}
