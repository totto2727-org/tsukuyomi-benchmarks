// Practical Go stdlib parity benchmark matching suites/suite-parallel/http_router_event_loop/tky/main.tky.
// Uses net/http.ServeMux, net/http/httptest, net/http.Cookie, crypto/sha256, crypto/hmac,
// crypto/sha1, crypto/subtle, encoding/base64, encoding/binary, and container/heap.
package main

import (
	"bytes"
	"container/heap"
	"crypto/hmac"
	"crypto/sha1"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/binary"
	"encoding/hex"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sort"
	"strconv"
	"strings"
	"time"
)

const mod int64 = 1000000000039

func normMod(x int64) int64 {
	m := x % mod
	if m < 0 {
		return m + mod
	}
	return m
}

func mix(acc, v int64) int64 {
	return (acc*131 + normMod(v)) % mod
}

func mixStr(acc int64, s string) int64 {
	for i := 0; i < len(s); i++ {
		acc = mix(acc, int64(s[i]))
	}
	return mix(acc, int64(len(s)))
}

func mixBytes(acc int64, bs []byte) int64 {
	for _, b := range bs {
		acc = mix(acc, int64(b))
	}
	return mix(acc, int64(len(bs)))
}

func canonicalizeSetCookie(line string) string {
	parts := strings.Split(line, "; ")
	if len(parts) <= 1 {
		return line
	}
	attrs := make([]string, len(parts)-1)
	for i := 1; i < len(parts); i++ {
		attrs[i-1] = strings.TrimSpace(parts[i])
	}
	sort.Strings(attrs)
	var b strings.Builder
	b.WriteString(parts[0])
	for _, a := range attrs {
		b.WriteString("; ")
		b.WriteString(a)
	}
	return b.String()
}

// ---- Phase 1: Parametric Path Routing & Middleware Dispatch ----

func computeEtag(body string, weak bool) string {
	sum := sha256.Sum256([]byte(body))
	shortHex := hex.EncodeToString(sum[:16])
	if weak {
		return `W/"` + shortHex + `"`
	}
	return `"` + shortHex + `"`
}

func parseEntityTag(raw string) (string, bool) {
	t := strings.TrimSpace(raw)
	q := strings.TrimPrefix(t, "W/")
	if len(q) < 2 || q[0] != '"' || q[len(q)-1] != '"' {
		return "", false
	}
	inner := q[1 : len(q)-1]
	for i := 0; i < len(inner); i++ {
		c := inner[i]
		if c == '"' || c == 0 || c == '\n' || c == '\r' {
			return "", false
		}
	}
	return inner, true
}

func ifNoneMatchMatches(header, etag string) bool {
	th := strings.TrimSpace(header)
	if th == "" || strings.TrimSpace(etag) == "" {
		return false
	}
	if th == "*" {
		return true
	}
	target, ok := parseEntityTag(etag)
	if !ok {
		return false
	}
	start := 0
	inQ := false
	for i := 0; i < len(th); i++ {
		if th[i] == '"' {
			inQ = !inQ
		} else if !inQ && th[i] == ',' {
			if cand, cok := parseEntityTag(th[start:i]); cok && cand == target {
				return true
			}
			start = i + 1
		}
	}
	cand, cok := parseEntityTag(th[start:])
	return cok && cand == target
}

func hostAllowed(patterns []string, rawHost string) bool {
	host := strings.ToLower(strings.TrimSpace(rawHost))
	if host == "" {
		return false
	}
	for _, p := range patterns {
		pl := strings.ToLower(strings.TrimSpace(p))
		if strings.HasPrefix(pl, "*.") {
			suffix := pl[1:]
			if len(host) > len(suffix) && strings.HasSuffix(host, suffix) && host[0] != '.' {
				if host[len(host)-len(suffix)-1] != '.' {
					return true
				}
			}
		} else if host == pl {
			return true
		}
	}
	return false
}

func mergeVary(h http.Header, val string) {
	seen := map[string]bool{}
	var out []string
	add := func(src string) bool {
		for _, tok := range strings.Split(src, ",") {
			t := strings.TrimSpace(tok)
			if t == "*" {
				h.Set("Vary", "*")
				return true
			}
			low := strings.ToLower(t)
			if t != "" && !seen[low] {
				seen[low] = true
				out = append(out, t)
			}
		}
		return false
	}
	if ex := h.Get("Vary"); ex != "" && add(ex) {
		return
	}
	if add(val) {
		return
	}
	if len(out) > 0 {
		h.Set("Vary", strings.Join(out, ", "))
	}
}

type appError struct {
	kind    string
	status  int
	message string
}

type benchRouter struct {
	mux            *http.ServeMux
	allowedOrigins map[string]bool
	allowedHosts   []string
	tokens         []string
	spans          []string
	reqMetrics     map[string]int64
	traceSeq       uint64
}

func wrapSub(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// bodyLimit(256)
		if cl := strings.TrimSpace(r.Header.Get("Content-Length")); cl != "" {
			n, err := strconv.Atoi(cl)
			if err != nil || n < 0 {
				w.Header().Set("Content-Type", "text/plain; charset=utf-8")
				w.WriteHeader(400)
				_, _ = w.Write([]byte("invalid Content-Length header"))
				return
			}
			if n > 256 {
				setSecureHeaders(w.Header())
				w.Header().Set("Content-Type", "text/plain; charset=utf-8")
				w.WriteHeader(413)
				_, _ = w.Write([]byte("payload too large"))
				return
			}
		}
		rec := httptest.NewRecorder()
		next(rec, r)
		setSecureHeaders(rec.Header())
		status := rec.Code
		body := rec.Body.String()
		if (r.Method == http.MethodGet || r.Method == http.MethodHead) && status == 200 {
			etagVal := computeEtag(body, false)
			rec.Header().Set("Etag", etagVal)
			if inm := r.Header.Get("If-None-Match"); inm != "" && ifNoneMatchMatches(inm, etagVal) {
				for _, k := range []string{"Etag", "Cache-Control", "Content-Location", "Date", "Expires", "Vary"} {
					if v := rec.Header().Get(k); v != "" {
						w.Header().Set(k, v)
					}
				}
				w.WriteHeader(304)
				return
			}
		}
		for k, vs := range rec.Header() {
			for _, v := range vs {
				w.Header().Add(k, v)
			}
		}
		w.WriteHeader(status)
		_, _ = w.Write([]byte(body))
	}
}

func setSecureHeaders(h http.Header) {
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("X-Frame-Options", "DENY")
	h.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
	h.Set("Content-Security-Policy", "default-src 'self'")
	h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
	h.Set("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
	h.Set("Cross-Origin-Opener-Policy", "same-origin")
	h.Set("Cross-Origin-Resource-Policy", "same-origin")
}

func newBenchRouter() *benchRouter {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/v1/orgs/{org}/projects/{project}/items/{id}", wrapSub(func(w http.ResponseWriter, r *http.Request) {
		tab := r.URL.Query().Get("tab")
		if tab == "" {
			tab = "main"
		}
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.WriteHeader(200)
		_, _ = fmt.Fprintf(w, "org=%s;proj=%s;id=%s;q=%s", r.PathValue("org"), r.PathValue("project"), r.PathValue("id"), tab)
	}))
	mux.HandleFunc("POST /api/v1/orgs/{org}/projects/{project}/items/{id}", wrapSub(func(w http.ResponseWriter, r *http.Request) {
		buf := new(bytes.Buffer)
		_, _ = buf.ReadFrom(r.Body)
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.WriteHeader(201)
		_, _ = fmt.Fprintf(w, "created:%s:%s:%d", r.PathValue("org"), r.PathValue("id"), buf.Len())
	}))
	mux.HandleFunc("DELETE /api/v1/orgs/{org}/projects/{project}/items/{id}", wrapSub(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.WriteHeader(200)
		_, _ = fmt.Fprintf(w, "deleted:%s:%s:%s", r.PathValue("org"), r.PathValue("project"), r.PathValue("id"))
	}))
	mux.HandleFunc("GET /api/v1/users/{uid}/profile", wrapSub(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.WriteHeader(200)
		_, _ = fmt.Fprintf(w, "user=%s", r.PathValue("uid"))
	}))
	mux.HandleFunc("GET /static/{path...}", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.WriteHeader(200)
		_, _ = fmt.Fprintf(w, "static:%s", r.PathValue("path"))
	})
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.WriteHeader(200)
		_, _ = w.Write([]byte("ok"))
	})
	return &benchRouter{
		mux:            mux,
		allowedOrigins: map[string]bool{"https://app.example.com": true, "https://admin.example.com": true},
		allowedHosts:   []string{"api.example.com", "*.internal.example.com"},
		tokens:         []string{"tok-alpha-001", "tok-beta-002"},
		spans:          make([]string, 0, 600),
		reqMetrics:     map[string]int64{},
		traceSeq:       1,
	}
}

func (br *benchRouter) verifyToken(cand string) bool {
	matched := 0
	for _, tok := range br.tokens {
		if subtle.ConstantTimeCompare([]byte(tok), []byte(cand)) == 1 {
			matched = 1
		}
	}
	return matched == 1
}

func (br *benchRouter) dispatch(r *http.Request) *httptest.ResponseRecorder {
	seq := br.traceSeq
	br.traceSeq++
	br.spans = append(br.spans, "bench "+r.Method+" "+r.URL.Path)

	rec := httptest.NewRecorder()
	var raised *appError
	isOpt := r.Method == http.MethodOptions
	if isOpt {
		rec.WriteHeader(204)
	} else {
		host := r.Host
		if host == "" {
			host = r.Header.Get("Host")
		}
		if host == "" {
			rec.Header().Set("Content-Type", "text/plain; charset=utf-8")
			rec.WriteHeader(400)
			_, _ = rec.Write([]byte("missing Host header"))
		} else if !hostAllowed(br.allowedHosts, host) {
			rec.Header().Set("Content-Type", "text/plain; charset=utf-8")
			rec.WriteHeader(403)
			_, _ = rec.Write([]byte("untrusted Host header"))
		} else {
			auth := r.Header.Get("Authorization")
			if auth == "" {
				raised = &appError{"Unauthorized", 401, "missing Authorization header"}
			} else if !strings.HasPrefix(auth, "Bearer ") {
				raised = &appError{"Unauthorized", 401, "expected Bearer authorization scheme"}
			} else {
				tok := strings.TrimSpace(auth[7:])
				if tok == "" {
					raised = &appError{"Unauthorized", 401, "empty bearer token"}
				} else if !br.verifyToken(tok) {
					raised = &appError{"Forbidden", 403, "invalid or unauthorized bearer token"}
				} else {
					_, pat := br.mux.Handler(r)
					if pat != "" {
						br.mux.ServeHTTP(rec, r)
					} else {
						// Check 405 vs 404
						probeRec := httptest.NewRecorder()
						br.mux.ServeHTTP(probeRec, r)
						if probeRec.Code == http.StatusMethodNotAllowed {
							var allowed []string
							for _, m := range strings.Split(probeRec.Header().Get("Allow"), ",") {
								mt := strings.TrimSpace(m)
								if mt != "" && mt != http.MethodHead {
									allowed = append(allowed, mt)
								}
							}
							allow := strings.Join(allowed, ", ")
							rec.Header().Set("Allow", allow)
							rec.Header().Set("Content-Type", "application/json; charset=utf-8")
							rec.WriteHeader(405)
							_, _ = fmt.Fprintf(rec, `{"kind":"MethodNotAllowed","status":405,"message":"method %s not allowed on %s (allow: %s)"}`, r.Method, r.URL.Path, allow)
						} else {
							raised = &appError{"NotFound", 404, fmt.Sprintf("route not found: %s %s", r.Method, r.URL.Path)}
						}
					}
				}
			}
		}
	}

	if raised != nil {
		key := fmt.Sprintf("%s:%d", r.Method, raised.status)
		br.reqMetrics[key]++
		out := httptest.NewRecorder()
		out.Header().Set("Content-Type", "application/json; charset=utf-8")
		out.WriteHeader(raised.status)
		_, _ = fmt.Fprintf(out, `{"kind":"%s","status":%d,"message":"%s"}`, raised.kind, raised.status, raised.message)
		return out
	}

	mergeVary(rec.Header(), "Origin")
	if o := r.Header.Get("Origin"); br.allowedOrigins[o] {
		rec.Header().Set("Access-Control-Allow-Origin", o)
		rec.Header().Set("Access-Control-Allow-Credentials", "true")
	}
	rec.Header().Set("Access-Control-Expose-Headers", "etag")
	if isOpt {
		mergeVary(rec.Header(), "Access-Control-Request-Method, Access-Control-Request-Headers")
		rec.Header().Set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
		rec.Header().Set("Access-Control-Allow-Headers", "authorization, content-type")
		rec.Header().Set("Access-Control-Max-Age", "600")
	}
	rec.Header().Set("Traceparent", fmt.Sprintf("00-%032x-%016x-01", seq, seq))
	key := fmt.Sprintf("%s:%d", r.Method, rec.Code)
	br.reqMetrics[key]++
	return rec
}

func makeBenchReq(i int64, etag0 string) *http.Request {
	kind := i % 12
	org := fmt.Sprintf("org%d", i%7)
	proj := fmt.Sprintf("p%d", i%5)
	id := strconv.FormatInt(i, 10)
	var req *http.Request
	switch kind {
	case 0:
		req = httptest.NewRequest(http.MethodGet, "/api/v1/orgs/"+org+"/projects/"+proj+"/items/"+id+"?tab=details", nil)
	case 1:
		req = httptest.NewRequest(http.MethodGet, "/api/v1/users/u0/profile", nil)
		req.Header.Set("If-None-Match", etag0)
	case 2:
		req = httptest.NewRequest(http.MethodPost, "/api/v1/orgs/"+org+"/projects/"+proj+"/items/"+id, strings.NewReader(strings.Repeat("x", 40)))
	case 3:
		req = httptest.NewRequest(http.MethodPost, "/api/v1/orgs/"+org+"/projects/"+proj+"/items/"+id, strings.NewReader(strings.Repeat("y", 300)))
		req.Header.Set("Content-Length", "300")
	case 4:
		req = httptest.NewRequest(http.MethodDelete, "/api/v1/orgs/"+org+"/projects/"+proj+"/items/"+id, nil)
	case 5:
		req = httptest.NewRequest(http.MethodGet, fmt.Sprintf("/static/assets/v%d/chunk_%d.js", i%3, i%19), nil)
	case 6:
		req = httptest.NewRequest(http.MethodGet, "/healthz", nil)
		req.Host = "sub.internal.example.com"
		req.Header.Set("Host", "sub.internal.example.com")
		req.Header.Set("Authorization", "Bearer tok-alpha-001")
		req.Header.Set("Origin", "https://app.example.com")
		return req
	case 7:
		req = httptest.NewRequest(http.MethodPut, fmt.Sprintf("/api/v1/users/u%d/profile", i%11), nil)
	case 8:
		req = httptest.NewRequest(http.MethodOptions, "/api/v1/orgs/org1/projects/p1/items/9", nil)
		req.Host = "api.example.com"
		req.Header.Set("Host", "api.example.com")
		req.Header.Set("Origin", "https://app.example.com")
		return req
	case 9:
		req = httptest.NewRequest(http.MethodGet, "/api/v1/missing/"+id, nil)
	case 10:
		req = httptest.NewRequest(http.MethodGet, "/healthz", nil)
		req.Host = "api.example.com"
		req.Header.Set("Host", "api.example.com")
		req.Header.Set("Authorization", "Bearer wrong-token")
		req.Header.Set("Origin", "https://app.example.com")
		return req
	default:
		req = httptest.NewRequest(http.MethodGet, "/healthz", nil)
		req.Host = "evil-example.com"
		req.Header.Set("Host", "evil-example.com")
		req.Header.Set("Authorization", "Bearer tok-alpha-001")
		req.Header.Set("Origin", "https://app.example.com")
		return req
	}
	req.Host = "api.example.com"
	req.Header.Set("Host", "api.example.com")
	req.Header.Set("Authorization", "Bearer tok-alpha-001")
	req.Header.Set("Origin", "https://app.example.com")
	return req
}

func benchPhase1() int64 {
	br := newBenchRouter()
	etag0 := computeEtag("user=u0", false)
	var acc int64
	for i := int64(0); i < 600; i++ {
		rec := br.dispatch(makeBenchReq(i, etag0))
		st := rec.Code
		acc = mix(acc, int64(st))
		body := rec.Body.String()
		if st == 200 || st == 201 || st == 204 || st == 304 {
			acc = mixStr(acc, body)
		} else if len(body) > 0 {
			acc = mix(acc, 1)
		} else {
			acc = mix(acc, 0)
		}
		acc = mixStr(acc, rec.Header().Get("Etag"))
		acc = mixStr(acc, rec.Header().Get("Access-Control-Allow-Origin"))
		acc = mixStr(acc, rec.Header().Get("Access-Control-Max-Age"))
		acc = mixStr(acc, rec.Header().Get("X-Frame-Options"))
		acc = mixStr(acc, rec.Header().Get("Allow"))
		tp := rec.Header().Get("Traceparent")
		if strings.HasPrefix(tp, "00-") && len(tp) == 55 {
			acc = mix(acc, 1)
		} else {
			acc = mix(acc, 0)
		}
	}
	var reqCount int64
	for _, v := range br.reqMetrics {
		reqCount += v
	}
	return mix(mix(acc, int64(len(br.spans))), reqCount)
}

// ---- Phase 2: RFC 6265 Cookies, IMF-fixdate, Signed Cookies & RFC 9110 Accepts ----

func signCookieVal(name, value, secret string, issued, expires int64) string {
	env := fmt.Sprintf("%s.%d.%d", value, issued, expires)
	payload := fmt.Sprintf("%d:%s:%s", len(name), name, env)
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(payload))
	sig := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	return env + "." + sig
}

func verifySignedCookie(name, signed string, secrets []string, now, validFrom int64) (string, bool) {
	dot := strings.LastIndexByte(signed, '.')
	if dot <= 0 {
		return "", false
	}
	env := signed[:dot]
	sig := signed[dot+1:]
	expDot := strings.LastIndexByte(env, '.')
	if expDot <= 0 {
		return "", false
	}
	issDot := strings.LastIndexByte(env[:expDot], '.')
	if issDot < 0 {
		return "", false
	}
	payload := fmt.Sprintf("%d:%s:%s", len(name), name, env)
	matched := 0
	for _, s := range secrets {
		if s == "" {
			continue
		}
		mac := hmac.New(sha256.New, []byte(s))
		mac.Write([]byte(payload))
		calc := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
		if subtle.ConstantTimeCompare([]byte(calc), []byte(sig)) == 1 {
			matched = 1
		}
	}
	if matched != 1 {
		return "", false
	}
	iss, err1 := strconv.ParseInt(env[issDot+1:expDot], 10, 64)
	exp, err2 := strconv.ParseInt(env[expDot+1:], 10, 64)
	if err1 != nil || err2 != nil {
		return "", false
	}
	if iss >= validFrom && iss <= now && now < exp {
		return env[:issDot], true
	}
	return "", false
}

func cookieLoop() int64 {
	var acc int64
	secret := "bench-hmac-secret-key-v2"
	rotated := []string{"old-secret-v1", secret}
	for i := int64(0); i < 500; i++ {
		ts := int64(1767225600) + i*37
		t := time.Unix(ts, 0).UTC()
		d1 := t.Format(http.TimeFormat)
		d2 := time.Unix(0, 0).UTC().Format(http.TimeFormat)
		acc = mixStr(mixStr(acc, d1), d2)
		val := fmt.Sprintf("v_%d", i)
		ck := &http.Cookie{
			Name:        "session",
			Value:       val,
			Path:        "/app",
			Domain:      "example.com",
			MaxAge:      int(3600 + i),
			Expires:     t,
			HttpOnly:    true,
			Secure:      true,
			SameSite:    http.SameSiteLaxMode,
			Partitioned: i%2 == 0,
		}
		acc = mixStr(acc, canonicalizeSetCookie(ck.String()))

		now := int64(1767225600) + i
		deadline := now + 7200
		signed := signCookieVal("sid", val, secret, now, deadline)
		vOk := int64(0)
		if got, ok := verifySignedCookie("sid", signed, rotated, now+100, now-10); ok && got == val {
			vOk = 1
		}
		vExp := int64(0)
		if _, ok := verifySignedCookie("sid", signed, rotated, now+9000, now-10); !ok {
			vExp = 1
		}
		vTamper := int64(0)
		if _, ok := verifySignedCookie("sid", signed+"x", rotated, now+100, now-10); !ok {
			vTamper = 1
		}
		badCk := &http.Cookie{Name: "bad;name", Value: "x"}
		badName := int64(0)
		if badCk.Valid() != nil {
			badName = 1
		}
		delCk := &http.Cookie{
			Name:    "session",
			Value:   "",
			Path:    "/",
			MaxAge:  -1,
			Expires: time.Unix(0, 0).UTC(),
		}
		delLine := canonicalizeSetCookie(delCk.String())

		rawCookie := "theme=dark; sid=" + signed + "; lang=ja-JP; dup=first; dup=second; empty=; prefs=compact"
		req := &http.Request{Header: http.Header{"Cookie": {rawCookie}}}
		parsed := map[string]string{}
		for _, c := range req.Cookies() {
			if _, exists := parsed[c.Name]; !exists {
				parsed[c.Name] = c.Value
			}
		}
		acc = mixStr(acc, signed)
		acc = mix(mix(mix(mix(acc, vOk), vExp), vTamper), badName)
		acc = mixStr(acc, delLine)
		acc = mix(acc, int64(len(parsed)))
		acc = mixStr(acc, parsed["theme"])
		acc = mixStr(acc, parsed["sid"])
		acc = mixStr(acc, parsed["dup"])
		acc = mixStr(acc, parsed["empty"])
		acc = mixStr(acc, parsed["prefs"])
	}
	return acc
}

type qItem struct {
	value  string
	qMilli int64
	params [][2]string
}

func splitOutsideQuotes(s string, sep byte) []string {
	if s == "" {
		return nil
	}
	var out []string
	start := 0
	inQ := false
	esc := false
	for i := 0; i < len(s); i++ {
		b := s[i]
		if esc {
			esc = false
		} else if inQ {
			if b == '\\' {
				esc = true
			} else if b == '"' {
				inQ = false
			}
		} else if b == '"' {
			inQ = true
		} else if b == sep {
			out = append(out, s[start:i])
			start = i + 1
		}
	}
	return append(out, s[start:])
}

func unquoteStr(s string) string {
	if len(s) >= 2 && s[0] == '"' && s[len(s)-1] == '"' {
		var b strings.Builder
		esc := false
		for i := 1; i < len(s)-1; i++ {
			c := s[i]
			if esc {
				b.WriteByte(c)
				esc = false
			} else if c == '\\' {
				esc = true
			} else {
				b.WriteByte(c)
			}
		}
		return b.String()
	}
	return s
}

func parseQualityMilli(raw string) int64 {
	s := strings.TrimSpace(raw)
	n := len(s)
	parsed := int64(-1)
	if n == 1 {
		if s[0] == '0' {
			parsed = 0
		} else if s[0] == '1' {
			parsed = 1000
		}
	} else if n >= 2 && n <= 5 && s[1] == '.' {
		if s[0] == '0' {
			w := int64(100)
			a := int64(0)
			ok := true
			for i := 2; i < n; i++ {
				if s[i] >= '0' && s[i] <= '9' {
					a += int64(s[i]-'0') * w
					w /= 10
				} else {
					ok = false
					break
				}
			}
			if ok {
				parsed = a
			}
		} else if s[0] == '1' {
			ok := true
			for i := 2; i < n; i++ {
				if s[i] != '0' {
					ok = false
					break
				}
			}
			if ok {
				parsed = 1000
			}
		}
	}
	if parsed < 0 || parsed > 1000 {
		return -1
	}
	return parsed
}

func parseParams(parts []string) (int64, [][2]string) {
	seenQ := false
	q := int64(1000)
	var params [][2]string
	for _, p := range parts {
		pt := strings.TrimSpace(p)
		eq := strings.IndexByte(pt, '=')
		if eq <= 0 {
			continue
		}
		pk := strings.ToLower(strings.TrimSpace(pt[:eq]))
		pv := strings.TrimSpace(pt[eq+1:])
		if pk == "q" {
			if seenQ {
				return -1, nil
			}
			qv := parseQualityMilli(pv)
			if qv < 0 {
				return -1, nil
			}
			seenQ = true
			q = qv
		} else if !seenQ && pk != "" {
			params = append(params, [2]string{pk, unquoteStr(pv)})
		}
	}
	return q, params
}

func parseAcceptHeader(header string) []qItem {
	entries := splitOutsideQuotes(header, ',')
	capped := len(entries)
	if capped > 256 {
		capped = 256
	}
	var buckets [1001][]qItem
	for i := 0; i < capped; i++ {
		rt := strings.TrimSpace(entries[i])
		if rt == "" {
			continue
		}
		parts := splitOutsideQuotes(rt, ';')
		if len(parts) == 0 {
			continue
		}
		val := strings.ToLower(strings.TrimSpace(parts[0]))
		if val == "" {
			continue
		}
		qv, params := parseParams(parts[1:])
		if qv >= 0 {
			buckets[qv] = append(buckets[qv], qItem{value: val, qMilli: qv, params: params})
		}
	}
	var out []qItem
	for q := 1000; q >= 0; q-- {
		out = append(out, buckets[q]...)
	}
	return out
}

func parseMediaType(s string) (string, string, bool) {
	t := strings.TrimSpace(s)
	sl := strings.IndexByte(t, '/')
	if sl <= 0 || sl >= len(t)-1 || strings.IndexByte(t[sl+1:], '/') >= 0 {
		return "", "", false
	}
	typ := strings.ToLower(strings.TrimSpace(t[:sl]))
	sub := strings.ToLower(strings.TrimSpace(t[sl+1:]))
	if typ == "" || sub == "" || (typ == "*" && sub != "*") {
		return "", "", false
	}
	return typ, sub, true
}

func paramsMatch(rng, off [][2]string) bool {
	for _, r := range rng {
		found := false
		for _, o := range off {
			if o[0] == r[0] && strings.ToLower(o[1]) == strings.ToLower(r[1]) {
				found = true
				break
			}
		}
		if !found {
			return false
		}
	}
	return true
}

func negotiateAccept(header string, offered []string) string {
	items := parseAcceptHeader(header)
	bestQ := int64(0)
	bestSpec := int64(-1)
	bestVal := ""
	for _, off := range offered {
		parts := splitOutsideQuotes(off, ';')
		if len(parts) == 0 {
			continue
		}
		ot, os, ok := parseMediaType(parts[0])
		if !ok {
			continue
		}
		_, op := parseParams(parts[1:])
		sBest, qBest := int64(-1), int64(-1)
		for _, it := range items {
			rt, rs, rok := parseMediaType(it.value)
			spec := int64(-1)
			if rok {
				pc := int64(len(it.params))
				if rt == "*" && rs == "*" && paramsMatch(it.params, op) {
					spec = 1 + pc
				} else if rs == "*" && rt == ot && paramsMatch(it.params, op) {
					spec = 100 + pc
				} else if rt == ot && rs == os {
					if pc == 0 {
						spec = 200
					} else if paramsMatch(it.params, op) {
						spec = 300 + pc
					}
				}
			}
			if spec > sBest || (spec == sBest && spec >= 0 && it.qMilli > qBest) {
				sBest = spec
				qBest = it.qMilli
			}
		}
		if qBest > 0 && (qBest > bestQ || (qBest == bestQ && sBest > bestSpec)) {
			bestQ = qBest
			bestSpec = sBest
			bestVal = off
		}
	}
	return bestVal
}

func negotiateEncoding(header string, offered []string) string {
	items := parseAcceptHeader(header)
	bestQ, bestSpec, bestVal := int64(0), int64(-1), ""
	for _, off := range offered {
		low := strings.ToLower(strings.TrimSpace(off))
		sBest, qBest := int64(-1), int64(-1)
		for _, it := range items {
			spec := int64(-1)
			if it.value == low {
				spec = 100
			} else if it.value == "*" {
				spec = 1
			}
			if spec > sBest || (spec == sBest && spec >= 0 && it.qMilli > qBest) {
				sBest = spec
				qBest = it.qMilli
			}
		}
		if qBest > 0 && (qBest > bestQ || (qBest == bestQ && sBest > bestSpec)) {
			bestQ = qBest
			bestSpec = sBest
			bestVal = off
		}
	}
	return bestVal
}

func negotiateLanguage(header string, offered []string) string {
	items := parseAcceptHeader(header)
	bestQ, bestSpec, bestVal := int64(0), int64(-1), ""
	for _, off := range offered {
		low := strings.ToLower(strings.TrimSpace(off))
		sBest, qBest := int64(-1), int64(-1)
		for _, it := range items {
			rng := it.value
			spec := int64(-1)
			if rng == low {
				spec = 2000 + int64(len(low))
			} else if rng == "*" {
				spec = 1
			} else if strings.HasPrefix(low, rng+"-") {
				spec = 1000 + int64(len(rng))*2
			} else if it.qMilli > 0 && strings.HasPrefix(rng, low+"-") {
				spec = 1000 + int64(len(low))*2 - 1
			}
			if spec > sBest || (spec == sBest && spec >= 0 && it.qMilli > qBest) {
				sBest = spec
				qBest = it.qMilli
			}
		}
		if qBest > 0 && (qBest > bestQ || (qBest == bestQ && sBest > bestSpec)) {
			bestQ = qBest
			bestSpec = sBest
			bestVal = off
		}
	}
	return bestVal
}

func acceptsLoop() int64 {
	var acc int64
	offeredMime := []string{"text/html", "text/plain", "application/json", `application/json;profile="a,b;c"`, "image/png"}
	offeredEnc := []string{"gzip", "br", "zstd", "deflate"}
	offeredLang := []string{"en-US", "en", "ja-JP", "ja", "zh-Hant", "zh", "fr"}
	for i := int64(0); i < 1000; i++ {
		var hdrAccept string
		switch i % 3 {
		case 0:
			hdrAccept = `text/html;q=0, text/*;q=0.9, application/json;profile="a,b;c";q=0.95, */*;q=0.5`
		case 1:
			hdrAccept = "application/xml;q=0.8, text/plain;q=0.9, application/json;q=0.9, text/html;q=0.7"
		default:
			hdrAccept = "image/webp;q=0.85, image/*;q=0.6, text/html;q=0.0, */*;q=0.4"
		}
		items := parseAcceptHeader(hdrAccept)
		for _, it := range items {
			acc = mix(mixStr(acc, it.value), it.qMilli)
			acc = mix(acc, int64(len(it.params)))
		}
		acc = mix(acc, int64(len(items)))
		acc = mixStr(acc, negotiateAccept(hdrAccept, offeredMime))
		hdrEnc := "*;q=0.5, gzip;q=0, br;q=0.9"
		if i%2 == 1 {
			hdrEnc = "zstd;q=0.95, gzip;q=0.8, deflate;q=0.5"
		}
		acc = mixStr(acc, negotiateEncoding(hdrEnc, offeredEnc))
		hdrLang := "en-US;q=0, en;q=0.8, ja-JP;q=0.9, fr;q=0.7"
		if i%2 == 1 {
			hdrLang = "zh-Hant-TW;q=0.9, zh;q=0.6, en-GB;q=0.8"
		}
		acc = mixStr(acc, negotiateLanguage(hdrLang, offeredLang))
		acc = mix(mix(mix(acc, parseQualityMilli("0.875")), parseQualityMilli("1.001")), parseQualityMilli("0.1234"))
	}
	return acc
}

func benchPhase2() int64 {
	return mix(cookieLoop(), acceptsLoop())
}

// ---- Phase 3: SSE Framing & Incremental Chunk Decode ----

type sseEvent struct {
	id      string
	event   string
	retryMs int64
	data    string
}

func makeSseEvent(i int64) sseEvent {
	ev := "update"
	if i%3 == 0 {
		ev = "metric"
	} else if i%3 == 1 {
		ev = "alert"
	}
	retry := int64(-1)
	if i%10 == 0 {
		retry = 1500 + (i%7)*250
	}
	var data string
	if i%2 == 0 {
		data = fmt.Sprintf("line1=v%d\nline2=m%d", i, i%13)
	} else {
		data = fmt.Sprintf("row=%d\nstatus=ok\ntag=t%d", i, i%5)
	}
	return sseEvent{id: fmt.Sprintf("ev-%d", i), event: ev, retryMs: retry, data: data}
}

func formatSseEvent(ev sseEvent) string {
	var b strings.Builder
	b.WriteString("id: " + ev.id + "\n")
	b.WriteString("event: " + ev.event + "\n")
	if ev.retryMs >= 0 {
		fmt.Fprintf(&b, "retry: %d\n", ev.retryMs)
	}
	for _, ln := range strings.Split(ev.data, "\n") {
		b.WriteString("data: " + ln + "\n")
	}
	b.WriteByte('\n')
	return b.String()
}

func parseSseBlock(block string) (sseEvent, bool) {
	lines := strings.Split(block, "\n")
	ev := sseEvent{retryMs: -1}
	var dataLines []string
	hasId, hasEv := false, false
	for _, raw := range lines {
		ln := strings.TrimSuffix(raw, "\r")
		if ln == "" || ln[0] == ':' {
			continue
		}
		if strings.HasPrefix(ln, "id:") {
			ev.id = strings.TrimPrefix(ln[3:], " ")
			hasId = true
		} else if strings.HasPrefix(ln, "event:") {
			ev.event = strings.TrimPrefix(ln[6:], " ")
			hasEv = true
		} else if strings.HasPrefix(ln, "retry:") {
			v := strings.TrimPrefix(ln[6:], " ")
			if p, err := strconv.ParseInt(v, 10, 64); err == nil && p >= 0 {
				ev.retryMs = p
			}
		} else if strings.HasPrefix(ln, "data:") {
			dataLines = append(dataLines, strings.TrimPrefix(ln[5:], " "))
		}
	}
	if len(dataLines) == 0 && !hasEv && !hasId {
		return sseEvent{}, false
	}
	ev.data = strings.Join(dataLines, "\n")
	return ev, true
}

func decodeSseChunks(wire string, chunkSize, maxBytes int) (int64, int64, error) {
	var acc, count int64
	var buf bytes.Buffer
	rawBytes := 0
	prevNl := false
	for pos := 0; pos < len(wire); pos += chunkSize {
		end := pos + chunkSize
		if end > len(wire) {
			end = len(wire)
		}
		chunk := wire[pos:end]
		for i := 0; i < len(chunk); i++ {
			b := chunk[i]
			if b == '\r' {
				rawBytes++
				if rawBytes > maxBytes {
					return 0, 0, errors.New("frame too large")
				}
			} else if b == '\n' {
				if prevNl {
					if ev, ok := parseSseBlock(buf.String()); ok {
						acc = mixStr(mix(mixStr(mixStr(acc, ev.id), ev.event), ev.retryMs), ev.data)
						count++
					}
					buf.Reset()
					rawBytes = 0
					prevNl = false
				} else {
					rawBytes++
					if rawBytes > maxBytes {
						return 0, 0, errors.New("frame too large")
					}
					buf.WriteByte('\n')
					prevNl = true
				}
			} else {
				rawBytes++
				if rawBytes > maxBytes {
					return 0, 0, errors.New("frame too large")
				}
				buf.WriteByte(b)
				prevNl = false
			}
		}
	}
	if buf.Len() > 0 {
		if ev, ok := parseSseBlock(buf.String()); ok {
			acc = mixStr(mix(mixStr(mixStr(acc, ev.id), ev.event), ev.retryMs), ev.data)
			count++
		}
	}
	return acc, count, nil
}

func benchPhase3() int64 {
	var wire, rtWire strings.Builder
	for i := int64(0); i < 400; i++ {
		if i > 0 && i%20 == 0 {
			wire.WriteString(": keepalive\n")
		}
		framed := formatSseEvent(makeSseEvent(i))
		if i < 50 {
			rtWire.WriteString(framed)
		}
		if i%2 == 1 {
			wire.WriteString(strings.ReplaceAll(framed, "\n", "\r\n"))
		} else {
			wire.WriteString(framed)
		}
	}
	sAcc, sCnt, _ := decodeSseChunks(wire.String(), 37, 4096)
	bAcc, bCnt, _ := decodeSseChunks(wire.String(), wire.Len(), 4096)
	_, rtCnt, _ := decodeSseChunks(rtWire.String(), rtWire.Len(), 4096)
	overWire := "data: " + strings.Repeat("z", 600)
	overRej := int64(0)
	if _, _, err := decodeSseChunks(overWire, len(overWire), 256); err != nil {
		overRej = 1
	}
	return mix(mix(mix(mix(mix(sAcc, sCnt), bAcc), bCnt), rtCnt), overRej)
}

// ---- Phase 4: RFC 6455 WebSocket Handshake, Frame/Masking Codec & Lifecycle ----

func wsComputeAccept(clientKey string) string {
	h := sha1.Sum([]byte(clientKey + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"))
	return base64.StdEncoding.EncodeToString(h[:])
}

func wsEncode(fin bool, op byte, masked bool, mask [4]byte, payload []byte) []byte {
	b0 := op
	if fin {
		b0 |= 0x80
	}
	out := make([]byte, 0, 14+len(payload))
	out = append(out, b0)
	mBit := byte(0)
	if masked {
		mBit = 0x80
	}
	n := len(payload)
	if n <= 125 {
		out = append(out, mBit|byte(n))
	} else if n <= 65535 {
		out = append(out, mBit|126, byte(n>>8), byte(n))
	} else {
		var tmp [8]byte
		binary.BigEndian.PutUint64(tmp[:], uint64(n))
		out = append(out, mBit|127)
		out = append(out, tmp[:]...)
	}
	if masked {
		out = append(out, mask[:]...)
		for i, b := range payload {
			out = append(out, b^mask[i%4])
		}
	} else {
		out = append(out, payload...)
	}
	return out
}

func wsDecode(raw []byte, requireMasked bool) (bool, byte, bool, []byte, int, bool) {
	if len(raw) < 2 {
		return false, 0, false, nil, 0, false
	}
	b0, b1 := raw[0], raw[1]
	if b0&0x70 != 0 {
		return false, 0, false, nil, 0, false
	}
	fin := b0&0x80 != 0
	op := b0 & 0x0f
	if op != 0 && op != 1 && op != 2 && op != 8 && op != 9 && op != 10 {
		return false, 0, false, nil, 0, false
	}
	isCtrl := op == 8 || op == 9 || op == 10
	masked := b1&0x80 != 0
	if (requireMasked && !masked) || (isCtrl && !fin) {
		return false, 0, false, nil, 0, false
	}
	len7 := int(b1 & 0x7f)
	plen, off := len7, 2
	if len7 == 126 {
		if len(raw) < 4 {
			return false, 0, false, nil, 0, false
		}
		plen = int(binary.BigEndian.Uint16(raw[2:4]))
		if plen < 126 {
			return false, 0, false, nil, 0, false
		}
		off = 4
	} else if len7 == 127 {
		if len(raw) < 10 || raw[2]&0x80 != 0 {
			return false, 0, false, nil, 0, false
		}
		plen = int(binary.BigEndian.Uint64(raw[2:10]))
		if plen < 65536 {
			return false, 0, false, nil, 0, false
		}
		off = 10
	}
	if isCtrl && plen > 125 {
		return false, 0, false, nil, 0, false
	}
	var mask [4]byte
	if masked {
		if len(raw)-off < 4 {
			return false, 0, false, nil, 0, false
		}
		copy(mask[:], raw[off:off+4])
		off += 4
	}
	if len(raw)-off < plen {
		return false, 0, false, nil, 0, false
	}
	payload := make([]byte, plen)
	if masked {
		for i := 0; i < plen; i++ {
			payload[i] = raw[off+i] ^ mask[i%4]
		}
	} else {
		copy(payload, raw[off:off+plen])
	}
	return fin, op, masked, payload, off + plen, true
}

func buildPayload(i int64, length int, seed int64) []byte {
	out := make([]byte, length)
	for k := 0; k < length; k++ {
		if seed == 0 {
			out[k] = byte(65 + ((i + int64(k)) % 26))
		} else {
			out[k] = byte((i*19 + int64(k)*23 + seed) % 256)
		}
	}
	return out
}

func wsRoundTrip(acc int64, fin bool, op byte, masked bool, mask [4]byte, payload []byte, reqMasked bool) int64 {
	wire := wsEncode(fin, op, masked, mask, payload)
	dFin, dOp, dMasked, dPay, consumed, ok := wsDecode(wire, reqMasked)
	if !ok {
		return mix(acc, 0)
	}
	fInt, mInt := int64(0), int64(0)
	if dFin {
		fInt = 1
	}
	if dMasked {
		mInt = 1
	}
	return mixBytes(mix(mix(mix(mix(acc, int64(consumed)), int64(dOp)), fInt), mInt), dPay)
}

func benchPhase4() int64 {
	var c4a int64
	for i := int64(0); i < 200; i++ {
		kb := make([]byte, 16)
		for k := int64(0); k < 16; k++ {
			kb[k] = byte((i*31 + k*17 + 5) % 256)
		}
		key := base64.StdEncoding.EncodeToString(kb)
		if i%5 == 4 {
			c4a = mixStr(mixStr(mix(c4a, 403), ""), "")
		} else {
			c4a = mixStr(mixStr(mix(c4a, 101), wsComputeAccept(key)), "json.v1")
		}
	}
	var c4b int64
	for i := int64(0); i < 600; i++ {
		mask := [4]byte{byte((i*13 + 7) % 256), byte((i*29 + 11) % 256), byte((i*41 + 3) % 256), byte((i*53 + 19) % 256)}
		var nomask [4]byte
		switch i % 6 {
		case 0:
			c4b = wsRoundTrip(c4b, true, 1, true, mask, buildPayload(i, int(32+(i%89)), 0), true)
		case 1:
			c4b = wsRoundTrip(c4b, true, 2, true, mask, buildPayload(i, int(256+(i%513)), 9), true)
		case 2:
			c4b = wsRoundTrip(c4b, true, 1, false, nomask, buildPayload(i, int(48+(i%70)), 0), false)
		case 3:
			c4b = wsRoundTrip(c4b, true, 2, false, nomask, buildPayload(i, int(300+(i%200)), 5), false)
		case 4:
			p1 := buildPayload(i, 40, 0)
			p2 := buildPayload(i, 40, 1)
			p3 := buildPayload(i, 40, 2)
			phase, inFrag, pingP, ff, fb := 0, false, false, 0, 0
			onData := func(fin bool, op byte, n int) bool {
				if phase != 1 || op >= 8 {
					return false
				}
				if inFrag {
					if op != 0 || ff >= 4 || n > 100-fb {
						return false
					}
					if fin {
						inFrag, ff, fb = false, 0, 0
					} else {
						ff++
						fb += n
					}
					return true
				}
				if op == 0 || n > 100 {
					return false
				}
				if !fin {
					inFrag, ff, fb = true, 1, n
				}
				return true
			}
			ok0 := phase == 0
			phase = 1
			ok1 := onData(false, 1, 40)
			ok2 := onData(false, 0, 40)
			okBad := onData(false, 0, 50)
			ok3 := onData(true, 0, 40)
			okPing := phase == 1
			pingP = true
			okPong := phase == 1 && pingP
			pingP = false
			okC1 := phase == 1
			phase = 2
			okC2 := phase == 2
			phase = 3
			c4b = wsRoundTrip(c4b, false, 1, false, nomask, p1, false)
			c4b = wsRoundTrip(c4b, false, 0, false, nomask, p2, false)
			c4b = wsRoundTrip(c4b, true, 0, false, nomask, p3, false)
			b2i := func(v bool) int64 {
				if v {
					return 1
				}
				return 0
			}
			flags := b2i(ok0)*256 + b2i(ok1)*128 + b2i(ok2)*64 + b2i(!okBad)*32 + b2i(ok3)*16 + b2i(okPing)*8 + b2i(okPong)*4 + b2i(okC1)*2 + b2i(okC2)
			c4b = mix(c4b, flags)
		default:
			pp := buildPayload(i, 12, 7)
			cp := make([]byte, 8)
			binary.BigEndian.PutUint16(cp[0:2], 1000)
			copy(cp[2:], "normal")
			c4b = wsRoundTrip(c4b, true, 9, false, nomask, pp, false)
			c4b = wsRoundTrip(c4b, true, 10, false, nomask, pp, false)
			c4b = wsRoundTrip(c4b, true, 8, false, nomask, cp, false)
			rej := func(bs []byte, rm bool) int64 {
				if _, _, _, _, _, ok := wsDecode(bs, rm); !ok {
					return 1
				}
				return 0
			}
			flags := rej([]byte{129, 2, 65, 66}, true)*8 + rej([]byte{9, 0}, false)*4 + rej([]byte{145, 0}, false)*2 + rej([]byte{137, 126, 0, 126}, false)
			c4b = mix(c4b, flags)
		}
	}
	return mix(c4a, c4b)
}

// ---- Phase 5: HTTP/2 Frame DoS Guard State Machine ----

type h2Cfg struct {
	maxStreams, maxResets, maxCont, maxHdrCount, maxHdrBytes, maxDynBytes int64
}

type h2State struct {
	phase, errCode string
	active, maxStreams, resets, maxResets, cont, maxCont int64
	hdrBytes, maxHdrBytes, hdrCount, maxHdrCount, dynBytes, maxDynBytes int64
}

func h2Init(c h2Cfg) h2State {
	return h2State{
		phase: "Open", errCode: "NoError",
		maxStreams: c.maxStreams, maxResets: c.maxResets, maxCont: c.maxCont,
		maxHdrBytes: c.maxHdrBytes, maxHdrCount: c.maxHdrCount, maxDynBytes: c.maxDynBytes,
	}
}

func foldH2(acc int64, st h2State, ok bool) int64 {
	okI := int64(0)
	if ok {
		okI = 1
	}
	a1 := mix(acc, okI)
	a2 := mixStr(a1, st.phase)
	a3 := mixStr(a2, st.errCode)
	a4 := mix(mix(mix(a3, st.active), st.resets), st.cont)
	return mix(mix(mix(a4, st.hdrBytes), st.hdrCount), st.dynBytes)
}

func (s *h2State) onOpen() bool {
	if s.phase != "Open" {
		s.phase, s.errCode = "ClosedGoAway", "ProtocolError"
		return false
	}
	if s.active >= s.maxStreams {
		s.phase, s.errCode = "ClosedGoAway", "EnhanceYourCalm"
		return false
	}
	s.active++
	return true
}

func (s *h2State) onClose() bool {
	if s.phase != "Open" || s.active <= 0 {
		return false
	}
	s.active--
	return true
}

func (s *h2State) onReset() bool {
	if s.phase != "Open" || s.active <= 0 {
		return false
	}
	s.active--
	if s.resets+1 > s.maxResets {
		s.phase, s.errCode = "ClosedGoAway", "EnhanceYourCalm"
		return false
	}
	s.resets++
	return true
}

func (s *h2State) advWin() bool {
	if s.phase == "ClosedGoAway" || s.resets <= 0 {
		return false
	}
	s.resets = 0
	return true
}

func (s *h2State) onHdrStart(hc, hb int64) bool {
	if s.phase != "Open" {
		s.phase, s.errCode = "ClosedGoAway", "ProtocolError"
		return false
	}
	if hc > s.maxHdrCount || hb > s.maxHdrBytes {
		s.phase, s.errCode = "ClosedGoAway", "EnhanceYourCalm"
		return false
	}
	s.phase, s.cont, s.hdrCount, s.hdrBytes = "ReadingHeaders", 0, hc, hb
	return true
}

func (s *h2State) onCont(eh, eb int64, end bool) bool {
	if s.phase != "ReadingHeaders" {
		s.phase, s.errCode = "ClosedGoAway", "ProtocolError"
		return false
	}
	if s.cont+1 > s.maxCont {
		s.phase, s.errCode = "ClosedGoAway", "EnhanceYourCalm"
		return false
	}
	nh, nb := s.hdrCount+eh, s.hdrBytes+eb
	if nh > s.maxHdrCount || nb > s.maxHdrBytes {
		s.phase, s.errCode = "ClosedGoAway", "FrameSizeError"
		return false
	}
	s.hdrCount, s.hdrBytes = nh, nb
	if end {
		s.phase, s.cont = "Open", 0
	} else {
		s.cont++
	}
	return true
}

func (s *h2State) accum(eh, eb int64) bool {
	if s.phase != "ReadingHeaders" {
		s.phase, s.errCode = "ClosedGoAway", "ProtocolError"
		return false
	}
	nh, nb := s.hdrCount+eh, s.hdrBytes+eb
	if nh > s.maxHdrCount || nb > s.maxHdrBytes {
		s.phase, s.errCode = "ClosedGoAway", "FrameSizeError"
		return false
	}
	s.hdrCount, s.hdrBytes = nh, nb
	return true
}

func (s *h2State) onDyn(b int64) bool {
	if s.phase == "ClosedGoAway" {
		return false
	}
	if b > s.maxDynBytes {
		s.phase, s.errCode = "ClosedGoAway", "CompressionError"
		return false
	}
	s.dynBytes = b
	return true
}

func (s *h2State) reset(c h2Cfg) bool {
	if s.phase != "ClosedGoAway" {
		return false
	}
	*s = h2Init(c)
	return true
}

func benchPhase5() int64 {
	tight := h2Cfg{maxStreams: 16, maxResets: 6, maxCont: 4, maxHdrCount: 24, maxHdrBytes: 4096, maxDynBytes: 2048}
	acc := mix(mix(0, 1), 1)
	for i := int64(0); i < 200; i++ {
		st := h2Init(tight)
		switch i % 5 {
		case 0:
			ok := st.onOpen(); acc = foldH2(acc, st, ok)
			ok = st.onHdrStart(6, 512); acc = foldH2(acc, st, ok)
			ok = st.onCont(4, 256, false); acc = foldH2(acc, st, ok)
			ok = st.accum(2, 128); acc = foldH2(acc, st, ok)
			ok = st.onCont(2, 128, true); acc = foldH2(acc, st, ok)
			ok = st.onDyn(1024); acc = foldH2(acc, st, ok)
			ok = st.onReset(); acc = foldH2(acc, st, ok)
			ok = st.advWin(); acc = foldH2(acc, st, ok)
			ok = st.onOpen(); acc = foldH2(acc, st, ok)
			ok = st.onClose(); acc = foldH2(acc, st, ok)
		case 1:
			for k := 0; k < 7; k++ {
				ok := st.onOpen(); acc = foldH2(acc, st, ok)
				ok = st.onReset(); acc = foldH2(acc, st, ok)
			}
			ok := st.reset(tight); acc = foldH2(acc, st, ok)
		case 2:
			ok := st.onHdrStart(4, 256); acc = foldH2(acc, st, ok)
			for k := 0; k < 5; k++ {
				ok = st.onCont(1, 64, false); acc = foldH2(acc, st, ok)
			}
			ok = st.reset(tight); acc = foldH2(acc, st, ok)
		case 3:
			ok := st.onHdrStart(10, 2048); acc = foldH2(acc, st, ok)
			ok = st.accum(8, 2500); acc = foldH2(acc, st, ok)
			ok = st.reset(tight); acc = foldH2(acc, st, ok)
		default:
			ok := st.onDyn(2048); acc = foldH2(acc, st, ok)
			ok = st.onDyn(2049); acc = foldH2(acc, st, ok)
			ok = st.reset(tight); acc = foldH2(acc, st, ok)
		}
	}
	return acc
}

// ---- Phase 6: Deterministic Zero-Delay Cooperative Event Loop ----

type timerItem struct {
	due   int64
	seq   uint64
	id    int64
	phase int64
}

type timerHeap []timerItem

func (h timerHeap) Len() int { return len(h) }
func (h timerHeap) Less(i, j int) bool {
	if h[i].due != h[j].due {
		return h[i].due < h[j].due
	}
	return h[i].seq < h[j].seq
}
func (h timerHeap) Swap(i, j int) { h[i], h[j] = h[j], h[i] }
func (h *timerHeap) Push(x any)   { *h = append(*h, x.(timerItem)) }
func (h *timerHeap) Pop() any {
	old := *h
	n := len(old)
	it := old[n-1]
	*h = old[:n-1]
	return it
}

type stepKind int

const (
	stepWait stepKind = iota
	stepDone
	stepFailed
)

type step struct {
	kind   stepKind
	waitMs int64
	reason string
}

func runEventLoop(count int64, resume func(id, phase int64) step) error {
	if count < 0 {
		return errors.New("negative task count")
	}
	epoch := time.Now()
	seq := uint64(0)
	h := &timerHeap{}
	heap.Init(h)
	for id := int64(0); id < count; id++ {
		heap.Push(h, timerItem{due: 0, seq: seq, id: id, phase: 0})
		seq++
	}
	for h.Len() > 0 {
		it := heap.Pop(h).(timerItem)
		now := time.Since(epoch).Milliseconds()
		if it.due > now {
			time.Sleep(time.Duration(it.due-now) * time.Millisecond)
		}
		st := resume(it.id, it.phase)
		switch st.kind {
		case stepDone:
		case stepFailed:
			return errors.New(st.reason)
		case stepWait:
			if st.waitMs < 0 || st.waitMs > 2147483647 {
				return errors.New("invalid timer duration")
			}
			wake := time.Since(epoch).Milliseconds() + st.waitMs
			heap.Push(h, timerItem{due: wake, seq: seq, id: it.id, phase: it.phase + 1})
			seq++
		}
	}
	return nil
}

func benchPhase6() int64 {
	var acc int64
	for r := int64(0); r < 40; r++ {
		err := runEventLoop(32, func(id, phase int64) step {
			acc = mix(mix(mix(acc, r), id), phase)
			target := int64(4) + (id % 5)
			if phase < target {
				return step{kind: stepWait, waitMs: 0}
			}
			return step{kind: stepDone}
		})
		if err == nil {
			acc = mix(acc, 1)
		} else {
			acc = mix(acc, 0)
		}
	}
	for r := int64(0); r < 40; r++ {
		stopID := (r % 19) + 3
		reason := fmt.Sprintf("halt_%d", r)
		err := runEventLoop(24, func(id, phase int64) step {
			acc = mix(mix(mix(acc, r), id), phase)
			if id == stopID && phase == 2 {
				return step{kind: stepFailed, reason: reason}
			}
			if phase < 4 {
				return step{kind: stepWait, waitMs: 0}
			}
			return step{kind: stepDone}
		})
		if err != nil {
			acc = mixStr(acc, err.Error())
		} else {
			acc = mixStr(acc, "")
		}
	}
	negErr := ""
	if err := runEventLoop(-1, func(_, _ int64) step { return step{kind: stepDone} }); err != nil {
		negErr = err.Error()
	}
	durErr := ""
	if err := runEventLoop(1, func(_, _ int64) step { return step{kind: stepWait, waitMs: -5} }); err != nil {
		durErr = err.Error()
	}
	return mixStr(mixStr(acc, negErr), durErr)
}

func main() {
	c1 := benchPhase1()
	c2 := benchPhase2()
	c3 := benchPhase3()
	c4 := benchPhase4()
	c5 := benchPhase5()
	c6 := benchPhase6()
	total := mix(mix(mix(mix(mix(mix(0, c1), c2), c3), c4), c5), c6)
	fmt.Printf("http_router_event_loop=%d\n", total)
}
