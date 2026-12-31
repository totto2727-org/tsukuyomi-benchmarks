package main

import (
	"crypto/ed25519"
	"crypto/hmac"
	"crypto/sha256"
	"crypto/sha512"
	"crypto/x509"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"slices"
	"strconv"
	"strings"
)

const (
	modVal int64 = 1_000_000_000_039
	nowSec int64 = 1_700_000_000
)

const cert1Pem = "-----BEGIN CERTIFICATE-----\n" +
	"MIH4MIGroAMCAQICAwEjRTAFBgMrZXAwJTEjMCEGA1UEAwwaYmVuY2gtbGVhZi50\n" +
	"c3VrdXlvbWkubG9jYWwwHhcNMjMwMTAxMDAwMDAwWhcNMjYwMTAxMDAwMDAwWjAl\n" +
	"MSMwIQYDVQQDDBpiZW5jaC1sZWFmLnRzdWt1eW9taS5sb2NhbDAqMAUGAytlcAMh\n" +
	"AHm1Vi6P5lT5QHixEuipi6eQH4U65pW+1+DjkQutBJZkMAUGAytlcANBACJDbMgv\n" +
	"FISII82OzBsqyB+D1ijEOXxGMmZKolByTbmRolTjeSIedVueOj3510xvj2j60iu9\n" +
	"VkTNbtdFIqBIRw0=\n" +
	"-----END CERTIFICATE-----\n"

const cert2Pem = "-----BEGIN CERTIFICATE-----\n" +
	"MIH+MIGxoAMCAQICAwEjRTAFBgMrZXAwKDEmMCQGA1UEAwwdYmVuY2gtZXhwaXJl\n" +
	"ZC50c3VrdXlvbWkubG9jYWwwHhcNMjAwMTAxMDAwMDAwWhcNMjIwMTAxMDAwMDAw\n" +
	"WjAoMSYwJAYDVQQDDB1iZW5jaC1leHBpcmVkLnRzdWt1eW9taS5sb2NhbDAqMAUG\n" +
	"AytlcAMhAHm1Vi6P5lT5QHixEuipi6eQH4U65pW+1+DjkQutBJZkMAUGAytlcANB\n" +
	"ALr+qSv3Qeaxn+q2ho4zCrBEumuOUgX1euD7iRbzHb17h8pec0Jwrl+dXA7mAhZj\n" +
	"gc3cFpfa+8W38dsZrqOc+w0=\n" +
	"-----END CERTIFICATE-----\n"

func nextLcg(s int64) int64 { return (s * 48_271) % 2_147_483_647 }

func mixMod(acc, v int64) int64 {
	vm := v % modVal
	if vm < 0 {
		vm += modVal
	}
	return (acc*131 + vm) % modVal
}

func strHash(s string) int64 {
	var acc int64
	for i := 0; i < len(s); i++ {
		acc = (acc*131 + int64(s[i])) % modVal
	}
	return acc
}

func bytesHash(bs []byte) int64 {
	var acc int64
	for _, b := range bs {
		acc = (acc*131 + int64(b)) % modVal
	}
	return acc
}

var b64u = base64.RawURLEncoding

type jwtClaims struct {
	Iss string   `json:"iss"`
	Sub string   `json:"sub"`
	Aud []string `json:"aud"`
	Exp int64    `json:"exp"`
	Nbf int64    `json:"nbf"`
	Iat int64    `json:"iat"`
	Jti string   `json:"jti"`
}

type jwtHeader struct {
	Alg string `json:"alg"`
	Typ string `json:"typ"`
	Kid string `json:"kid"`
}

func signJwt(alg, kid string, claims jwtClaims, sec256, sec512 []byte, priv ed25519.PrivateKey) string {
	hb, _ := json.Marshal(jwtHeader{Alg: alg, Typ: "JWT", Kid: kid})
	pb, _ := json.Marshal(claims)
	input := b64u.EncodeToString(hb) + "." + b64u.EncodeToString(pb)
	var sig []byte
	switch alg {
	case "HS256":
		m := hmac.New(sha256.New, sec256)
		m.Write([]byte(input))
		sig = m.Sum(nil)
	case "HS512":
		m := hmac.New(sha512.New, sec512)
		m.Write([]byte(input))
		sig = m.Sum(nil)
	case "EdDSA":
		sig = ed25519.Sign(priv, []byte(input))
	}
	return input + "." + b64u.EncodeToString(sig)
}

func parseUnverified(tok string) (string, jwtHeader, jwtClaims, []byte, bool) {
	parts := strings.Split(tok, ".")
	if len(parts) != 3 {
		return "", jwtHeader{}, jwtClaims{}, nil, false
	}
	hb, err1 := b64u.DecodeString(parts[0])
	pb, err2 := b64u.DecodeString(parts[1])
	sig, err3 := b64u.DecodeString(parts[2])
	if err1 != nil || err2 != nil || err3 != nil {
		return "", jwtHeader{}, jwtClaims{}, nil, false
	}
	var h jwtHeader
	var c jwtClaims
	if json.Unmarshal(hb, &h) != nil || json.Unmarshal(pb, &c) != nil {
		return "", jwtHeader{}, jwtClaims{}, nil, false
	}
	return parts[0] + "." + parts[1], h, c, sig, true
}

func verifyJwt(tok, expectedAlg string, sec256, sec512 []byte, pub ed25519.PublicKey) (jwtHeader, jwtClaims, bool) {
	input, h, c, sig, ok := parseUnverified(tok)
	if !ok || h.Alg != expectedAlg {
		return h, c, false
	}
	var sigOk bool
	switch expectedAlg {
	case "HS256":
		m := hmac.New(sha256.New, sec256)
		m.Write([]byte(input))
		sigOk = hmac.Equal(m.Sum(nil), sig)
	case "HS512":
		m := hmac.New(sha512.New, sec512)
		m.Write([]byte(input))
		sigOk = hmac.Equal(m.Sum(nil), sig)
	case "EdDSA":
		sigOk = ed25519.Verify(pub, []byte(input), sig)
	}
	if !sigOk || nowSec >= c.Exp || nowSec < c.Nbf || c.Iat > nowSec || c.Iss != "https://auth.tsukuyomi.bench" || len(c.Aud) == 0 || c.Aud[0] != "api.bench" {
		return h, c, false
	}
	return h, c, true
}

func hashVerified(acc int64, h jwtHeader, c jwtClaims) int64 {
	aud0 := ""
	if len(c.Aud) > 0 {
		aud0 = c.Aud[0]
	}
	acc = mixMod(acc, strHash(c.Iss))
	acc = mixMod(acc, strHash(c.Sub))
	acc = mixMod(acc, strHash(aud0))
	acc = mixMod(acc, c.Exp)
	acc = mixMod(acc, c.Iat)
	acc = mixMod(acc, strHash(c.Jti))
	return mixMod(acc, strHash(h.Kid))
}

func jwkThumbprint(jwk map[string]string) string {
	var canon string
	if jwk["kty"] == "oct" {
		kb, _ := json.Marshal(jwk["k"])
		canon = fmt.Sprintf(`{"k":%s,"kty":"oct"}`, kb)
	} else {
		cb, _ := json.Marshal(jwk["crv"])
		xb, _ := json.Marshal(jwk["x"])
		canon = fmt.Sprintf(`{"crv":%s,"kty":"OKP","x":%s}`, cb, xb)
	}
	sum := sha256.Sum256([]byte(canon))
	return b64u.EncodeToString(sum[:])
}

func hashX509Der(acc int64, der []byte, expectedCn string) int64 {
	cert, err := x509.ParseCertificate(der)
	if err != nil {
		return mixMod(acc, -1)
	}
	nb := cert.NotBefore.Unix()
	na := cert.NotAfter.Unix()
	var valid, siOk int64
	if nowSec >= nb && nowSec <= na {
		valid = 1
	}
	if cert.Subject.CommonName == expectedCn && cert.Issuer.CommonName == expectedCn {
		siOk = 1
	}
	pub, _ := cert.PublicKey.(ed25519.PublicKey)
	fpSum := sha256.Sum256(der)
	fp := hex.EncodeToString(fpSum[:])
	acc = mixMod(acc, int64(cert.Version))
	acc = mixMod(acc, strHash(cert.Subject.CommonName))
	acc = mixMod(acc, strHash(cert.Issuer.CommonName))
	acc = mixMod(acc, nb)
	acc = mixMod(acc, na)
	acc = mixMod(acc, bytesHash(pub))
	acc = mixMod(acc, strHash(fp))
	acc = mixMod(acc, valid)
	return mixMod(acc, siOk)
}

func benchCred() int64 {
	sec256 := []byte("tsukuyomi-bench-hs256-secret-032")
	sec512 := []byte("tsukuyomi-bench-hs512-secret-key-064-bytes-deterministic-padding")
	seed := make([]byte, 32)
	for i := range seed {
		seed[i] = byte(i + 1)
	}
	priv := ed25519.NewKeyFromSeed(seed)
	pub := priv.Public().(ed25519.PublicKey)
	acc := mixMod(0, bytesHash(pub))

	for i := int64(0); i < 60; i++ {
		c := jwtClaims{
			Iss: "https://auth.tsukuyomi.bench",
			Sub: fmt.Sprintf("user-%d", i),
			Aud: []string{"api.bench"},
			Exp: nowSec + 300 + i,
			Nbf: nowSec - 60,
			Iat: nowSec - 10,
			Jti: fmt.Sprintf("jti-%d", i),
		}
		ec := jwtClaims{
			Iss: "https://auth.tsukuyomi.bench",
			Sub: fmt.Sprintf("user-%d", i),
			Aud: []string{"api.bench"},
			Exp: nowSec - 5,
			Nbf: nowSec - 100,
			Iat: nowSec - 90,
			Jti: fmt.Sprintf("exp-%d", i),
		}
		t256 := signJwt("HS256", "hs256-k1", c, sec256, sec512, priv)
		t512 := signJwt("HS512", "hs512-k1", c, sec256, sec512, priv)
		tEd := signJwt("EdDSA", "ed-k1", c, sec256, sec512, priv)
		h1, c1, _ := verifyJwt(t256, "HS256", sec256, sec512, pub)
		h2, c2, _ := verifyJwt(t512, "HS512", sec256, sec512, pub)
		h3, c3, _ := verifyJwt(tEd, "EdDSA", sec256, sec512, pub)
		acc = hashVerified(acc, h1, c1)
		acc = hashVerified(acc, h2, c2)
		acc = hashVerified(acc, h3, c3)
		_, uh, uc, _, _ := parseUnverified(tEd)
		acc = hashVerified(acc, uh, uc)
		_, _, tokBad := verifyJwt(t256+"A", "HS256", sec256, sec512, pub)
		var tampRej int64
		if !tokBad {
			tampRej = 1
		}
		tExp := signJwt("HS256", "hs256-k1", ec, sec256, sec512, priv)
		_, _, expBad := verifyJwt(tExp, "HS256", sec256, sec512, pub)
		var expRej int64
		if !expBad {
			expRej = 1
		}
		acc = mixMod(mixMod(acc, tampRej), expRej)
	}

	jwksJson := fmt.Sprintf(`{"keys":[{"kty":"oct","kid":"hs256-k1","alg":"HS256","k":"%s"},{"kty":"oct","kid":"hs512-k1","alg":"HS512","k":"%s"},{"kty":"OKP","crv":"Ed25519","kid":"ed-k1","alg":"EdDSA","x":"%s"}]}`,
		b64u.EncodeToString(sec256), b64u.EncodeToString(sec512), b64u.EncodeToString(pub))
	sc := jwtClaims{
		Iss: "https://auth.tsukuyomi.bench",
		Sub: "jwks-user",
		Aud: []string{"api.bench"},
		Exp: 1700000600,
		Nbf: 1699999940,
		Iat: 1699999990,
		Jti: "jwks-jti",
	}
	tok256 := signJwt("HS256", "hs256-k1", sc, sec256, sec512, priv)
	tokEd := signJwt("EdDSA", "ed-k1", sc, sec256, sec512, priv)
	for i := 0; i < 40; i++ {
		var doc struct {
			Keys []map[string]string `json:"keys"`
		}
		_ = json.Unmarshal([]byte(jwksJson), &doc)
		findKid := func(kid string) map[string]string {
			for _, k := range doc.Keys {
				if k["kid"] == kid {
					return k
				}
			}
			return nil
		}
		tp1 := jwkThumbprint(findKid("hs256-k1"))
		tp2 := jwkThumbprint(findKid("hs512-k1"))
		tp3 := jwkThumbprint(findKid("ed-k1"))
		var f1, f3 int64
		for _, k := range doc.Keys {
			tp := jwkThumbprint(k)
			if tp == tp1 {
				f1 = 1
			}
			if tp == tp3 {
				f3 = 1
			}
		}
		h1, c1, _ := verifyJwt(tok256, "HS256", sec256, sec512, pub)
		h3, c3, _ := verifyJwt(tokEd, "EdDSA", sec256, sec512, pub)
		acc = mixMod(acc, strHash(tp1))
		acc = mixMod(acc, strHash(tp2))
		acc = mixMod(acc, strHash(tp3))
		acc = mixMod(acc, f1)
		acc = mixMod(acc, f3)
		acc = hashVerified(acc, h1, c1)
		acc = hashVerified(acc, h3, c3)
	}
	for i := 0; i < 80; i++ {
		b1, _ := pem.Decode([]byte(cert1Pem))
		b2, _ := pem.Decode([]byte(cert2Pem))
		acc = hashX509Der(acc, b1.Bytes, "bench-leaf.tsukuyomi.local")
		acc = hashX509Der(acc, b1.Bytes, "bench-leaf.tsukuyomi.local")
		acc = hashX509Der(acc, b2.Bytes, "bench-expired.tsukuyomi.local")
		acc = hashX509Der(acc, b2.Bytes, "bench-expired.tsukuyomi.local")
	}
	return acc
}

func isAlpha(b byte) bool { return (b >= 'A' && b <= 'Z') || (b >= 'a' && b <= 'z') }
func isDigit(b byte) bool { return b >= '0' && b <= '9' }
func allPred(s string, f func(byte) bool) bool {
	for i := 0; i < len(s); i++ {
		if !f(s[i]) {
			return false
		}
	}
	return len(s) > 0
}

type localeTag struct {
	lang, script, region string
}

func parseLocale(raw string) localeTag {
	norm := strings.ReplaceAll(strings.TrimSpace(raw), "_", "-")
	parts := strings.Split(norm, "-")
	tag := localeTag{lang: strings.ToLower(parts[0])}
	phase := 1
	for _, tok := range parts[1:] {
		if phase <= 1 && len(tok) == 4 && allPred(tok, isAlpha) {
			tag.script = strings.ToUpper(tok[:1]) + strings.ToLower(tok[1:])
			phase = 2
		} else if phase <= 2 && ((len(tok) == 2 && allPred(tok, isAlpha)) || (len(tok) == 3 && allPred(tok, isDigit))) {
			tag.region = strings.ToUpper(tok)
			phase = 3
		}
	}
	return tag
}

func formatLocale(t localeTag) string {
	s := t.lang
	if t.script != "" {
		s += "-" + t.script
	}
	if t.region != "" {
		s += "-" + t.region
	}
	return s
}

func fallbackChain(t localeTag) []string {
	out := []string{formatLocale(t)}
	seen := map[string]bool{out[0]: true}
	push := func(s string) {
		if !seen[s] {
			seen[s] = true
			out = append(out, s)
		}
	}
	if t.script != "" && t.region != "" {
		push(t.lang + "-" + t.script)
	}
	push(t.lang)
	return out
}

func parseMilliWeight(raw string) int {
	s := strings.TrimSpace(raw)
	if s == "1" || s == "1.0" || s == "1.00" || s == "1.000" {
		return 1000
	}
	if s == "0" {
		return 0
	}
	if strings.HasPrefix(s, "0.") {
		w, mul := 0, 100
		for i := 2; i < len(s) && i < 5; i++ {
			if isDigit(s[i]) {
				w += int(s[i]-'0') * mul
				mul /= 10
			}
		}
		return w
	}
	return 1000
}

func parseAcceptLanguage(header string) []string {
	type item struct {
		tag string
		w   int
	}
	var items []item
	for _, part := range strings.Split(header, ",") {
		entry := strings.TrimSpace(part)
		if entry == "" {
			continue
		}
		segs := strings.Split(entry, ";")
		tag := strings.TrimSpace(segs[0])
		w := 1000
		for _, seg := range segs[1:] {
			st := strings.TrimSpace(seg)
			if strings.HasPrefix(st, "q=") || strings.HasPrefix(st, "Q=") {
				w = parseMilliWeight(st[2:])
				break
			}
		}
		if w > 0 && tag != "*" && tag != "" {
			items = append(items, item{tag, w})
		}
	}
	slices.SortStableFunc(items, func(a, b item) int { return b.w - a.w })
	out := make([]string, len(items))
	for i, it := range items {
		out[i] = it.tag
	}
	return out
}

func negotiate(requested []string, avail map[string]bool, def string) string {
	for _, req := range requested {
		for _, cand := range fallbackChain(parseLocale(req)) {
			if avail[cand] {
				return cand
			}
		}
	}
	return def
}

func selectPlural(lang string, n int) string {
	switch lang {
	case "ja":
		return "other"
	case "en", "de":
		if n == 1 {
			return "one"
		}
		return "other"
	case "fr":
		if n == 0 || n == 1 {
			return "one"
		}
		return "other"
	case "ar":
		m100 := n % 100
		switch {
		case n == 0:
			return "zero"
		case n == 1:
			return "one"
		case n == 2:
			return "two"
		case m100 >= 3 && m100 <= 10:
			return "few"
		case m100 >= 11 && m100 <= 99:
			return "many"
		default:
			return "other"
		}
	case "ru":
		m10, m100 := n%10, n%100
		if m10 == 1 && m100 != 11 {
			return "one"
		}
		if m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) {
			return "few"
		}
		if m10 == 0 || (m10 >= 5 && m10 <= 9) || (m100 >= 11 && m100 <= 14) {
			return "many"
		}
		return "other"
	case "pl":
		m10, m100 := n%10, n%100
		if n == 1 {
			return "one"
		}
		if m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) {
			return "few"
		}
		return "many"
	default:
		return "other"
	}
}

func selectOrdinalEn(n int) string {
	m10, m100 := n%10, n%100
	if m10 == 1 && m100 != 11 {
		return "one"
	}
	if m10 == 2 && m100 != 12 {
		return "two"
	}
	if m10 == 3 && m100 != 13 {
		return "few"
	}
	return "other"
}

func interpolate(tmpl string, params map[string]string) string {
	var b strings.Builder
	b.Grow(len(tmpl))
	for i := 0; i < len(tmpl); {
		ch := tmpl[i]
		if ch == '{' {
			if i+1 < len(tmpl) && tmpl[i+1] == '{' {
				b.WriteByte('{')
				i += 2
			} else if rel := strings.IndexByte(tmpl[i+1:], '}'); rel >= 0 {
				key := strings.TrimSpace(tmpl[i+1 : i+1+rel])
				b.WriteString(params[key])
				i += rel + 2
			} else {
				break
			}
		} else if ch == '}' && i+1 < len(tmpl) && tmpl[i+1] == '}' {
			b.WriteByte('}')
			i += 2
		} else {
			b.WriteByte(ch)
			i++
		}
	}
	return b.String()
}

func benchI18n() int64 {
	tags := []string{"en_us", "zh_hant_tw", "sr-latn-rs", "fr-CA", "ar-EG", "pl-PL", "ru-RU", "ja-JP", "de-DE", "cs-CZ", "pt-BR", "es-419"}
	avail := map[string]bool{"en": true, "fr": true, "zh-Hant": true, "ru": true, "pl": true, "ar": true, "ja": true}
	headers := []string{
		"fr-CA,fr;q=0.9,en-US;q=0.8,en;q=0.7",
		"zh-Hant-TW;q=0.9,zh;q=0.5,*;q=0.1",
		"de-DE,de;q=0.8,ar-EG;q=0.95",
		"pl-PL;q=0.6,ru-RU;q=0.85,ja-JP;q=0.4",
		"zz-ZZ;q=0,en-GB;q=0.7",
		"es-419,pt-BR;q=0.8,fr;q=0.3",
	}
	var acc int64
	for r := 0; r < 120; r++ {
		for _, raw := range tags {
			t := parseLocale(raw)
			acc = mixMod(acc, strHash(formatLocale(t)))
			for _, c := range fallbackChain(t) {
				acc = mixMod(acc, strHash(c))
			}
			acc = mixMod(acc, strHash(negotiate([]string{raw}, avail, "en")))
		}
		for _, h := range headers {
			p := parseAcceptLanguage(h)
			for _, t := range p {
				acc = mixMod(acc, strHash(t))
			}
			acc = mixMod(acc, strHash(negotiate(p, avail, "en")))
		}
	}
	for _, l := range []string{"en", "fr", "ru", "pl", "ar", "ja"} {
		for n := 0; n < 200; n++ {
			acc = mixMod(acc, strHash(selectPlural(l, n)))
		}
	}
	for n := 0; n < 100; n++ {
		acc = mixMod(acc, strHash(selectOrdinalEn(n)))
	}
	texts := map[string]string{
		"en":      "Hello {name} from {region} {{v1}}",
		"fr":      "Bonjour {name} de {region} {{v1}}",
		"ru":      "Privet {name} iz {region} {{v1}}",
		"pl":      "Czesc {name} z {region} {{v1}}",
		"ar":      "Marhaba {name} min {region} {{v1}}",
		"zh-Hant": "NiHao {name} {region} {{v1}}",
		"ja":      "Konnichiwa {name} {region} {{v1}}",
	}
	plurals := map[string]map[string]string{
		"en":      {"one": "{count} item for {name}", "other": "{count} items for {name}"},
		"fr":      {"one": "{count} element pour {name}", "other": "{count} elements pour {name}"},
		"ru":      {"one": "{count} shtuka", "few": "{count} shtuki", "many": "{count} shtuk", "other": "{count} sht"},
		"pl":      {"one": "{count} plik", "few": "{count} pliki", "many": "{count} plikow", "other": "{count} plk"},
		"ar":      {"zero": "0", "one": "1", "two": "2", "few": "{count} few", "many": "{count} many", "other": "{count} other"},
		"zh-Hant": {"other": "{count} xiang"},
		"ja":      {"other": "{count} ko"},
	}
	reqs := []string{"en-US", "fr-CA", "ru-RU", "pl-PL", "ar-EG", "zh-Hant-TW", "ja-JP", "de-DE"}
	for i := 0; i < 200; i++ {
		t := parseLocale(reqs[i%8])
		cnt := i % 25
		params := map[string]string{"name": "u" + strconv.Itoa(i), "region": "r" + strconv.Itoa(i%5), "count": strconv.Itoa(cnt)}
		locKey := "en"
		for _, c := range fallbackChain(t) {
			if _, ok := texts[c]; ok {
				locKey = c
				break
			}
		}
		s1 := interpolate(texts[locKey], params)
		forms := plurals[locKey]
		cat := selectPlural(t.lang, cnt)
		tmpl, ok := forms[cat]
		if !ok {
			tmpl = forms["other"]
		}
		s2 := interpolate(tmpl, params)
		s3 := interpolate("req={{id}} user={name} n={count}", params)
		acc = mixMod(mixMod(mixMod(acc, strHash(s1)), strHash(s2)), strHash(s3))
	}
	return acc
}

func formatMillis(m int64) string {
	if m == 0 {
		return "0"
	}
	neg := m < 0
	if neg {
		m = -m
	}
	whole, frac := m/1000, m%1000
	sign := ""
	if neg {
		sign = "-"
	}
	if frac == 0 {
		return sign + strconv.FormatInt(whole, 10)
	}
	f := strings.TrimRight(fmt.Sprintf("%03d", frac), "0")
	return sign + strconv.FormatInt(whole, 10) + "." + f
}

func formatQuantile(p int64) string {
	if p <= 0 {
		return "0"
	}
	if p >= 1000 {
		return "1"
	}
	return "0." + strings.TrimRight(fmt.Sprintf("%03d", p), "0")
}

func benchMetrics() int64 {
	counters := map[string]map[string]int64{"http_requests_total": {}, "jobs_processed_total": {}}
	gauges := map[string]map[string]int64{"queue_depth": {}, "active_workers": {}}
	type hState struct {
		buckets    []int64
		sum, count int64
	}
	type sState struct {
		obs        []int64
		sum, count int64
	}
	hBounds := map[string][]int64{"req_duration_seconds": {10, 25, 50, 100, 250, 500, 1000}, "db_query_seconds": {5, 20, 50, 200}}
	hists := map[string]map[string]*hState{"req_duration_seconds": {}, "db_query_seconds": {}}
	sQs := []int64{500, 900, 950, 990}
	sums := map[string]*sState{}

	methods := []string{"GET", "POST"}
	routes := []string{"/api/items", "/api/search", "/health"}
	statuses := []string{"200", "404", "500"}
	s := int64(4_455_667)
	for i := int64(0); i < 1200; i++ {
		s = nextLcg(s)
		m := methods[s%2]
		s = nextLcg(s)
		r := routes[s%3]
		s = nextLcg(s)
		st := statuses[s%3]
		s = nextLcg(s)
		lat := 1 + (s % 1500)
		s = nextLcg(s)
		q := (s % 50) - 10
		l1 := fmt.Sprintf(`method="%s",route="%s",status="%s"`, m, r, st)
		rk := fmt.Sprintf(`route="%s"`, r)
		counters["http_requests_total"][l1] += 1000
		if i%3 == 0 {
			counters["jobs_processed_total"][rk] += 2000
		}
		gauges["queue_depth"][rk] = q * 1000
		gauges["active_workers"][""] = ((i % 16) + 1) * 1000
		for _, pair := range []struct {
			n string
			v int64
		}{{"req_duration_seconds", lat}, {"db_query_seconds", (lat % 300) + 1}} {
			bs := hBounds[pair.n]
			hs := hists[pair.n][rk]
			if hs == nil {
				hs = &hState{buckets: make([]int64, len(bs))}
				hists[pair.n][rk] = hs
			}
			for bi, b := range bs {
				if pair.v <= b {
					hs.buckets[bi]++
				}
			}
			hs.sum += pair.v
			hs.count++
		}
		ss := sums[rk]
		if ss == nil {
			ss = &sState{}
			sums[rk] = ss
		}
		if len(ss.obs) < 256 {
			ss.obs = append(ss.obs, lat)
		} else {
			ss.obs[ss.count%256] = lat
		}
		ss.sum += lat
		ss.count++
	}
	order := []struct{ name, help, kind string }{
		{"active_workers", "Active worker count", "gauge"},
		{"db_query_seconds", "DB query duration", "histogram"},
		{"http_requests_total", "Total HTTP requests", "counter"},
		{"jobs_processed_total", "Total jobs processed", "counter"},
		{"queue_depth", "Current queue depth", "gauge"},
		{"req_duration_seconds", "Request duration", "histogram"},
		{"rpc_latency_seconds", "RPC latency", "summary"},
	}
	sortedKeys := func(m map[string]int64) []string {
		ks := make([]string, 0, len(m))
		for k := range m {
			ks = append(ks, k)
		}
		slices.Sort(ks)
		return ks
	}
	render := func() string {
		var b strings.Builder
		for _, meta := range order {
			b.WriteString("# HELP " + meta.name + " " + meta.help + "\n# TYPE " + meta.name + " " + meta.kind + "\n")
			switch meta.kind {
			case "counter":
				for _, lbl := range sortedKeys(counters[meta.name]) {
					b.WriteString(fmt.Sprintf("%s{%s} %s\n", meta.name, lbl, formatMillis(counters[meta.name][lbl])))
				}
			case "gauge":
				for _, lbl := range sortedKeys(gauges[meta.name]) {
					if lbl == "" {
						b.WriteString(fmt.Sprintf("%s %s\n", meta.name, formatMillis(gauges[meta.name][lbl])))
					} else {
						b.WriteString(fmt.Sprintf("%s{%s} %s\n", meta.name, lbl, formatMillis(gauges[meta.name][lbl])))
					}
				}
			case "histogram":
				ks := make([]string, 0, len(hists[meta.name]))
				for k := range hists[meta.name] {
					ks = append(ks, k)
				}
				slices.Sort(ks)
				bs := hBounds[meta.name]
				for _, lbl := range ks {
					hs := hists[meta.name][lbl]
					for bi, bv := range bs {
						b.WriteString(fmt.Sprintf("%s_bucket{%s,le=\"%s\"} %d\n", meta.name, lbl, formatMillis(bv), hs.buckets[bi]))
					}
					b.WriteString(fmt.Sprintf("%s_bucket{%s,le=\"+Inf\"} %d\n%s_sum{%s} %s\n%s_count{%s} %d\n", meta.name, lbl, hs.count, meta.name, lbl, formatMillis(hs.sum), meta.name, lbl, hs.count))
				}
			case "summary":
				ks := make([]string, 0, len(sums))
				for k := range sums {
					ks = append(ks, k)
				}
				slices.Sort(ks)
				for _, lbl := range ks {
					ss := sums[lbl]
					sorted := slices.Clone(ss.obs)
					slices.Sort(sorted)
					for _, q := range sQs {
						n := int64(len(sorted))
						idx := (q*n+999)/1000 - 1
						if idx < 0 {
							idx = 0
						} else if idx >= n {
							idx = n - 1
						}
						b.WriteString(fmt.Sprintf("%s{%s,quantile=\"%s\"} %s\n", meta.name, lbl, formatQuantile(q), formatMillis(sorted[idx])))
					}
					b.WriteString(fmt.Sprintf("%s_sum{%s} %s\n%s_count{%s} %d\n", meta.name, lbl, formatMillis(ss.sum), meta.name, lbl, ss.count))
				}
			}
		}
		return b.String()
	}
	var acc int64
	for i := 0; i < 20; i++ {
		acc = mixMod(acc, strHash(render()))
	}
	snap := render()
	var helps, types, nonEmpty int64
	for _, ln := range strings.Split(snap, "\n") {
		if strings.HasPrefix(ln, "# HELP ") {
			helps++
		}
		if strings.HasPrefix(ln, "# TYPE ") {
			types++
		}
		if len(ln) > 0 {
			nonEmpty++
		}
	}
	acc = mixMod(acc, strHash(snap))
	acc = mixMod(acc, helps)
	acc = mixMod(acc, types)
	return mixMod(acc, nonEmpty)
}

func genHex(n int, s int64) (string, int64) {
	buf := make([]byte, n)
	nz := false
	for i := 0; i < n; i++ {
		s = nextLcg(s)
		d := byte(s % 16)
		if d != 0 {
			nz = true
		}
		if d < 10 {
			buf[i] = '0' + d
		} else {
			buf[i] = 'a' + d - 10
		}
	}
	if !nz {
		buf[n-1] = '1'
	}
	return string(buf), s
}

func isValidHexNonZero(s string, want int) bool {
	if len(s) != want {
		return false
	}
	nz := false
	for i := 0; i < want; i++ {
		b := s[i]
		if !((b >= '0' && b <= '9') || (b >= 'a' && b <= 'f')) {
			return false
		}
		if b != '0' {
			nz = true
		}
	}
	return nz
}

func isValidTsKey(k string) bool {
	if len(k) == 0 || len(k) > 256 {
		return false
	}
	okS := func(b byte) bool { return (b >= 'a' && b <= 'z') || (b >= '0' && b <= '9') }
	okM := func(b byte) bool { return okS(b) || b == '_' || b == '-' || b == '*' || b == '/' }
	if !okS(k[0]) {
		return false
	}
	for i := 0; i < len(k); i++ {
		if !okM(k[i]) {
			return false
		}
	}
	return true
}

func parseTraceParent(raw string) (string, string, int, bool) {
	if len(raw) < 55 || raw[2] != '-' || raw[35] != '-' || raw[52] != '-' {
		return "", "", 0, false
	}
	ver, err := strconv.ParseInt(raw[0:2], 16, 64)
	if err != nil || ver == 255 || (ver == 0 && len(raw) != 55) {
		return "", "", 0, false
	}
	tid, sid := raw[3:35], raw[36:52]
	if !isValidHexNonZero(tid, 32) || !isValidHexNonZero(sid, 16) {
		return "", "", 0, false
	}
	fl, err := strconv.ParseInt(raw[53:55], 16, 64)
	if err != nil {
		return "", "", 0, false
	}
	return tid, sid, int(fl), true
}

type tsEntry struct{ k, v string }

func parseTraceState(raw string) ([]tsEntry, bool) {
	var out []tsEntry
	seen := map[string]bool{}
	for _, seg := range strings.Split(raw, ",") {
		t := strings.Trim(seg, " \t")
		if t == "" {
			continue
		}
		k, v, ok := strings.Cut(t, "=")
		if !ok || !isValidTsKey(k) || len(v) == 0 || len(v) > 256 || v[len(v)-1] == ' ' || seen[k] || len(out) >= 32 {
			return nil, false
		}
		seen[k] = true
		out = append(out, tsEntry{k, v})
	}
	return out, true
}

func formatTraceState(es []tsEntry) string {
	var b strings.Builder
	for i, e := range es {
		if i > 0 {
			b.WriteByte(',')
		}
		b.WriteString(e.k + "=" + e.v)
	}
	return b.String()
}

func benchOtel() int64 {
	s := int64(8_899_001)
	var ctxAcc, rej int64
	for i := int64(0); i < 500; i++ {
		tid, s1 := genHex(32, s)
		sid, s2 := genHex(16, s1)
		s = s2
		flags := "00"
		if i%2 == 0 {
			flags = "01"
		}
		tp := "00-" + tid + "-" + sid + "-" + flags
		tsRaw := fmt.Sprintf("rojo=00f067aa0ba902b7,congo=t61rcWkgMzE,bench=v%d", i%17)
		ptid, psid, pflags, _ := parseTraceParent(tp)
		var vOk int64
		if isValidHexNonZero(ptid, 32) && isValidHexNonZero(psid, 16) {
			vOk = 1
		}
		samp := int64(pflags & 1)
		flipped := pflags ^ 1
		fmt1 := fmt.Sprintf("00-%s-%s-%02x", ptid, psid, pflags)
		fmt2 := fmt.Sprintf("00-%s-%s-%02x", ptid, psid, flipped)
		ctxAcc = mixMod(mixMod(mixMod(mixMod(ctxAcc, vOk), samp), strHash(fmt1)), strHash(fmt2))

		ts, _ := parseTraceState(tsRaw)
		var gv int64
		for _, e := range ts {
			if e.k == "congo" {
				gv = strHash(e.v)
				break
			}
		}
		ts1 := []tsEntry{{"rojo", fmt.Sprintf("updated-%d", i%7)}}
		for _, e := range ts {
			if e.k != "rojo" {
				ts1 = append(ts1, e)
			}
		}
		ts2 := []tsEntry{{"newk", "ok"}}
		for _, e := range ts1 {
			if e.k != "newk" {
				ts2 = append(ts2, e)
			}
		}
		ts3 := []tsEntry{}
		for _, e := range ts2 {
			if e.k != "congo" {
				ts3 = append(ts3, e)
			}
		}
		ctxAcc = mixMod(mixMod(ctxAcc, gv), strHash(formatTraceState(ts3)))
		ctxAcc = mixMod(mixMod(ctxAcc, strHash(fmt1)), strHash(formatTraceState(ts)))

		if _, _, _, ok := parseTraceParent("ff-00000000000000000000000000000000-0000000000000000-01"); !ok {
			rej++
		}
		if _, ok := parseTraceState("Bad=val"); !ok {
			rej++
		}
	}

	type recSpan struct {
		tid, sid, parent     string
		hasParent            bool
		attrs, events, stat  int64
		dur                  int64
	}
	tick := int64(1000)
	nextMs := func() int64 { tick++; return tick }
	exported := make([]recSpan, 0, 400)
	var idSeq uint64 = 1
	for i := 0; i < 100; i++ {
		tid := fmt.Sprintf("%032x", idSeq)
		rsid := fmt.Sprintf("%016x", idSeq)
		idSeq++
		rStart := nextMs()
		_ = nextMs()
		for c := 0; c < 3; c++ {
			csid := fmt.Sprintf("%016x", idSeq)
			idSeq++
			cStart := nextMs()
			_ = nextMs()
			cEnd := nextMs()
			stat := int64(1)
			if c == 2 {
				stat = 2
			}
			exported = append(exported, recSpan{tid: tid, sid: csid, parent: rsid, hasParent: true, attrs: 1, events: 1, stat: stat, dur: cEnd - cStart})
		}
		rEnd := nextMs()
		exported = append(exported, recSpan{tid: tid, sid: rsid, attrs: 1, events: 1, stat: 1, dur: rEnd - rStart})
	}
	s2t := make(map[string]string, len(exported))
	var validTid, validSid, matchPar, matchRoot, attrs, events, oks, errs, durSum int64
	for _, sp := range exported {
		s2t[sp.sid] = sp.tid
	}
	for _, sp := range exported {
		if isValidHexNonZero(sp.tid, 32) {
			validTid++
		}
		if isValidHexNonZero(sp.sid, 16) {
			validSid++
		}
		if sp.hasParent && s2t[sp.parent] == sp.tid {
			matchPar++
			matchRoot++
		}
		attrs += sp.attrs
		events += sp.events
		if sp.stat == 1 {
			oks++
		} else if sp.stat == 2 {
			errs++
		}
		durSum += sp.dur
	}
	spanAcc := mixMod(0, int64(len(exported)))
	spanAcc = mixMod(spanAcc, validTid)
	spanAcc = mixMod(spanAcc, validSid)
	spanAcc = mixMod(spanAcc, matchPar)
	spanAcc = mixMod(spanAcc, matchRoot)
	spanAcc = mixMod(spanAcc, attrs)
	spanAcc = mixMod(spanAcc, events)
	spanAcc = mixMod(spanAcc, oks)
	spanAcc = mixMod(spanAcc, errs)
	spanAcc = mixMod(spanAcc, durSum)
	return mixMod(mixMod(ctxAcc, rej), spanAcc)
}

func main() {
	c1 := benchCred()
	c2 := benchI18n()
	c3 := benchMetrics()
	c4 := benchOtel()
	fmt.Printf("cred_i18n_obs=%d\n", (c1+c2+c3+c4)%modVal)
}
