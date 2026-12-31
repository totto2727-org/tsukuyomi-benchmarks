// Practical stdlib/crate parity benchmark matching suites/suite-parallel/http_router_event_loop/tky/main.tky.
// Uses idiomatic Rust crates: matchit, http, sha2, subtle, cookie, httpdate, time, hmac,
// base64, eventsource-stream, futures, tungstenite, bytes, and std::collections::BinaryHeap.

use base64::Engine as _;
use base64::engine::general_purpose::{STANDARD as B64_STD, URL_SAFE_NO_PAD as B64_URL};
use bytes::Bytes;
use cookie::{Cookie, SameSite};
use eventsource_stream::Eventsource as _;
use futures::StreamExt as _;
use hmac::{Hmac, Mac as _};
use http::header::{
    ACCESS_CONTROL_ALLOW_CREDENTIALS, ACCESS_CONTROL_ALLOW_HEADERS, ACCESS_CONTROL_ALLOW_METHODS,
    ACCESS_CONTROL_ALLOW_ORIGIN, ACCESS_CONTROL_EXPOSE_HEADERS, ACCESS_CONTROL_MAX_AGE, ALLOW,
    AUTHORIZATION, CONTENT_LENGTH, CONTENT_TYPE, ETAG, HOST, IF_NONE_MATCH, ORIGIN, VARY,
};
use http::{HeaderMap, HeaderName, HeaderValue, Method, Request, Response, StatusCode};
use matchit::Router as MatchitRouter;
use sha2::{Digest as _, Sha256};
use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap, HashSet};
use std::io::Cursor;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use subtle::ConstantTimeEq as _;
use tungstenite::handshake::derive_accept_key;
use tungstenite::protocol::frame::coding::{Control as WsControl, Data as WsData, OpCode as WsOp};
use tungstenite::protocol::frame::{Frame, FrameHeader};

const MOD: i64 = 1_000_000_000_039;

type HmacSha256 = Hmac<Sha256>;

#[inline]
fn norm_mod(x: i64) -> i64 {
    let m = x % MOD;
    if m < 0 { m + MOD } else { m }
}

#[inline]
fn mix(acc: i64, v: i64) -> i64 {
    ((acc as i128 * 131 + norm_mod(v) as i128) % MOD as i128) as i64
}

#[inline]
fn mix_str(mut acc: i64, s: &str) -> i64 {
    let bs = s.as_bytes();
    for &b in bs {
        acc = mix(acc, b as i64);
    }
    mix(acc, bs.len() as i64)
}

#[inline]
fn mix_bytes(mut acc: i64, bs: &[u8]) -> i64 {
    for &b in bs {
        acc = mix(acc, b as i64);
    }
    mix(acc, bs.len() as i64)
}

fn canonicalize_set_cookie(line: &str) -> String {
    let parts: Vec<&str> = line.split("; ").collect();
    if parts.len() <= 1 {
        return line.to_string();
    }
    let head = parts[0];
    let mut attrs: Vec<&str> = parts[1..].iter().map(|s| s.trim()).collect();
    attrs.sort();
    let mut out = String::with_capacity(line.len());
    out.push_str(head);
    for a in attrs {
        out.push_str("; ");
        out.push_str(a);
    }
    out
}

fn hdr_str(headers: &HeaderMap, name: &str) -> String {
    headers
        .get(name)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("")
        .to_string()
}

fn set_hdr(headers: &mut HeaderMap, name: HeaderName, val: &str) {
    if let Ok(hv) = HeaderValue::from_str(val) {
        headers.insert(name, hv);
    }
}

fn merge_vary(headers: &mut HeaderMap, val: &str) {
    let mut seen = HashSet::<String>::new();
    let mut out = Vec::<String>::new();
    if let Some(existing) = headers.get(VARY).and_then(|v| v.to_str().ok()) {
        for tok in existing.split(',') {
            let t = tok.trim();
            if t == "*" {
                set_hdr(headers, VARY, "*");
                return;
            }
            if !t.is_empty() && seen.insert(t.to_ascii_lowercase()) {
                out.push(t.to_string());
            }
        }
    }
    for tok in val.split(',') {
        let t = tok.trim();
        if t == "*" {
            set_hdr(headers, VARY, "*");
            return;
        }
        if !t.is_empty() && seen.insert(t.to_ascii_lowercase()) {
            out.push(t.to_string());
        }
    }
    if !out.is_empty() {
        set_hdr(headers, VARY, &out.join(", "));
    }
}

// ---- Phase 1: Parametric Path Routing & Middleware Dispatch ----

#[derive(Clone, Copy)]
enum RouteId {
    ItemGet,
    ItemPost,
    ItemDelete,
    UserProfile,
    StaticFile,
    Healthz,
}

#[derive(Clone, Copy)]
struct RouteEntry {
    id: RouteId,
    in_sub: bool,
}

struct BenchHttpRouter {
    get: MatchitRouter<RouteEntry>,
    post: MatchitRouter<RouteEntry>,
    delete: MatchitRouter<RouteEntry>,
    allowed_origins: Vec<&'static str>,
    allowed_hosts: Vec<&'static str>,
    tokens: Vec<&'static str>,
    spans: Vec<String>,
    req_metrics: HashMap<(String, u16), i64>,
    trace_seq: u64,
}

struct AppError {
    kind: &'static str,
    status: u16,
    message: String,
}

fn compute_etag(body: &str, weak: bool) -> String {
    let mut hasher = Sha256::new();
    hasher.update(body.as_bytes());
    let digest = hasher.finalize();
    let mut hex = String::with_capacity(32);
    for b in &digest[..16] {
        use std::fmt::Write as _;
        let _ = write!(&mut hex, "{b:02x}");
    }
    if weak {
        format!("W/\"{hex}\"")
    } else {
        format!("\"{hex}\"")
    }
}

fn parse_entity_tag(raw: &str) -> Option<&str> {
    let t = raw.trim();
    let q = t.strip_prefix("W/").unwrap_or(t);
    if q.len() < 2 || !q.starts_with('"') || !q.ends_with('"') {
        return None;
    }
    let inner = &q[1..q.len() - 1];
    if inner.bytes().any(|b| b == b'"' || b == 0 || b == b'\n' || b == b'\r') {
        return None;
    }
    Some(inner)
}

fn if_none_match_matches(header: &str, etag: &str) -> bool {
    let th = header.trim();
    if th.is_empty() || etag.trim().is_empty() {
        return false;
    }
    if th == "*" {
        return true;
    }
    let Some(target) = parse_entity_tag(etag) else {
        return false;
    };
    let mut start = 0usize;
    let mut in_q = false;
    let bs = th.as_bytes();
    for (i, &b) in bs.iter().enumerate() {
        if b == b'"' {
            in_q = !in_q;
        } else if !in_q && b == b',' {
            if parse_entity_tag(&th[start..i]) == Some(target) {
                return true;
            }
            start = i + 1;
        }
    }
    parse_entity_tag(&th[start..]) == Some(target)
}

fn host_allowed(patterns: &[&str], raw_host: &str) -> bool {
    let host = raw_host.trim().to_ascii_lowercase();
    if host.is_empty() {
        return false;
    }
    for p in patterns {
        let pl = p.trim().to_ascii_lowercase();
        if let Some(rest) = pl.strip_prefix("*.") {
            let suffix = format!(".{rest}");
            if host.len() > suffix.len() && host.ends_with(&suffix) && !host.starts_with('.') {
                let before = host.as_bytes()[host.len() - suffix.len() - 1];
                if before != b'.' {
                    return true;
                }
            }
        } else if host == pl {
            return true;
        }
    }
    false
}

fn query_get(uri_query: Option<&str>, key: &str) -> Option<String> {
    let qs = uri_query?;
    for pair in qs.split('&') {
        if let Some((k, v)) = pair.split_once('=')
            && k == key
        {
            return Some(v.to_string());
        }
    }
    None
}

fn text_resp(status: StatusCode, body: String) -> Response<String> {
    Response::builder()
        .status(status)
        .header(CONTENT_TYPE, "text/plain; charset=utf-8")
        .body(body)
        .unwrap()
}

fn json_resp(status: StatusCode, body: String) -> Response<String> {
    Response::builder()
        .status(status)
        .header(CONTENT_TYPE, "application/json; charset=utf-8")
        .body(body)
        .unwrap()
}

fn empty_resp(status: StatusCode) -> Response<String> {
    Response::builder()
        .status(status)
        .body(String::new())
        .unwrap()
}

impl BenchHttpRouter {
    fn new() -> Self {
        let mut get = MatchitRouter::new();
        get.insert(
            "/api/v1/orgs/{org}/projects/{project}/items/{id}",
            RouteEntry {
                id: RouteId::ItemGet,
                in_sub: true,
            },
        )
        .unwrap();
        get.insert(
            "/api/v1/users/{uid}/profile",
            RouteEntry {
                id: RouteId::UserProfile,
                in_sub: true,
            },
        )
        .unwrap();
        get.insert(
            "/static/{*path}",
            RouteEntry {
                id: RouteId::StaticFile,
                in_sub: false,
            },
        )
        .unwrap();
        get.insert(
            "/healthz",
            RouteEntry {
                id: RouteId::Healthz,
                in_sub: false,
            },
        )
        .unwrap();

        let mut post = MatchitRouter::new();
        post.insert(
            "/api/v1/orgs/{org}/projects/{project}/items/{id}",
            RouteEntry {
                id: RouteId::ItemPost,
                in_sub: true,
            },
        )
        .unwrap();

        let mut delete = MatchitRouter::new();
        delete
            .insert(
                "/api/v1/orgs/{org}/projects/{project}/items/{id}",
                RouteEntry {
                    id: RouteId::ItemDelete,
                    in_sub: true,
                },
            )
            .unwrap();

        Self {
            get,
            post,
            delete,
            allowed_origins: vec!["https://app.example.com", "https://admin.example.com"],
            allowed_hosts: vec!["api.example.com", "*.internal.example.com"],
            tokens: vec!["tok-alpha-001", "tok-beta-002"],
            spans: Vec::with_capacity(600),
            req_metrics: HashMap::new(),
            trace_seq: 1,
        }
    }

    fn verify_token(&self, candidate: &str) -> bool {
        let mut matched = 0u8;
        for tok in &self.tokens {
            let a = tok.as_bytes();
            let b = candidate.as_bytes();
            if a.len() == b.len() {
                matched |= a.ct_eq(b).unwrap_u8();
            }
        }
        matched == 1
    }

    fn run_route(&self, req: &Request<String>) -> Result<Response<String>, AppError> {
        let path = req.uri().path();
        let router_opt = match *req.method() {
            Method::GET => Some(&self.get),
            Method::POST => Some(&self.post),
            Method::DELETE => Some(&self.delete),
            _ => None,
        };
        if let Some(router) = router_opt
            && let Ok(matched) = router.at(path)
        {
            let entry = *matched.value;
            let params = matched.params;
            let exec_core = || -> Response<String> {
                match entry.id {
                    RouteId::ItemGet => {
                        let org = params.get("org").unwrap_or("");
                        let proj = params.get("project").unwrap_or("");
                        let id = params.get("id").unwrap_or("");
                        let tab = query_get(req.uri().query(), "tab").unwrap_or_else(|| "main".to_string());
                        text_resp(StatusCode::OK, format!("org={org};proj={proj};id={id};q={tab}"))
                    }
                    RouteId::ItemPost => {
                        let org = params.get("org").unwrap_or("");
                        let id = params.get("id").unwrap_or("");
                        text_resp(StatusCode::CREATED, format!("created:{org}:{id}:{}", req.body().len()))
                    }
                    RouteId::ItemDelete => {
                        let org = params.get("org").unwrap_or("");
                        let proj = params.get("project").unwrap_or("");
                        let id = params.get("id").unwrap_or("");
                        text_resp(StatusCode::OK, format!("deleted:{org}:{proj}:{id}"))
                    }
                    RouteId::UserProfile => {
                        let uid = params.get("uid").unwrap_or("");
                        text_resp(StatusCode::OK, format!("user={uid}"))
                    }
                    RouteId::StaticFile => {
                        let p = params.get("path").unwrap_or("");
                        text_resp(StatusCode::OK, format!("static:{p}"))
                    }
                    RouteId::Healthz => text_resp(StatusCode::OK, "ok".to_string()),
                }
            };
            if !entry.in_sub {
                return Ok(exec_core());
            }
            // Sub-middlewares: etag (outermost) -> secureHeaders -> bodyLimit(256)
            let mut resp = if let Some(cl) = req.headers().get(CONTENT_LENGTH).and_then(|v| v.to_str().ok()) {
                match cl.trim().parse::<usize>() {
                    Err(_) => text_resp(StatusCode::BAD_REQUEST, "invalid Content-Length header".to_string()),
                    Ok(n) if n > 256 => text_resp(StatusCode::PAYLOAD_TOO_LARGE, "payload too large".to_string()),
                    Ok(_) if req.body().len() > 256 => text_resp(StatusCode::PAYLOAD_TOO_LARGE, "payload too large".to_string()),
                    Ok(_) => exec_core(),
                }
            } else if req.body().len() > 256 {
                text_resp(StatusCode::PAYLOAD_TOO_LARGE, "payload too large".to_string())
            } else {
                exec_core()
            };
            // secureHeadersMiddleware defaults
            let sh = resp.headers_mut();
            set_hdr(sh, HeaderName::from_static("x-content-type-options"), "nosniff");
            set_hdr(sh, HeaderName::from_static("x-frame-options"), "DENY");
            set_hdr(sh, HeaderName::from_static("strict-transport-security"), "max-age=31536000; includeSubDomains");
            set_hdr(sh, HeaderName::from_static("content-security-policy"), "default-src 'self'");
            set_hdr(sh, HeaderName::from_static("referrer-policy"), "strict-origin-when-cross-origin");
            set_hdr(sh, HeaderName::from_static("permissions-policy"), "geolocation=(), microphone=(), camera=()");
            set_hdr(sh, HeaderName::from_static("cross-origin-opener-policy"), "same-origin");
            set_hdr(sh, HeaderName::from_static("cross-origin-resource-policy"), "same-origin");
            // etagMiddleware (GET/HEAD && 200)
            if (*req.method() == Method::GET || *req.method() == Method::HEAD)
                && resp.status() == StatusCode::OK
            {
                let etag_val = compute_etag(resp.body(), false);
                set_hdr(resp.headers_mut(), ETAG, &etag_val);
                if let Some(inm) = req.headers().get(IF_NONE_MATCH).and_then(|v| v.to_str().ok())
                    && if_none_match_matches(inm, &etag_val)
                {
                    let mut out = empty_resp(StatusCode::NOT_MODIFIED);
                    for name in ["etag", "cache-control", "content-location", "date", "expires", "vary"] {
                        if let Some(v) = resp.headers().get(name).cloned() {
                            out.headers_mut().insert(HeaderName::from_static(name), v);
                        }
                    }
                    resp = out;
                }
            }
            return Ok(resp);
        }

        // Check 405 across allowed methods
        let mut allowed = Vec::<&str>::new();
        if self.get.at(path).is_ok() {
            allowed.push("GET");
        }
        if self.post.at(path).is_ok() {
            allowed.push("POST");
        }
        if self.delete.at(path).is_ok() {
            allowed.push("DELETE");
        }
        if !allowed.is_empty() {
            let allow_str = allowed.join(", ");
            let mut resp = if *req.method() == Method::OPTIONS {
                empty_resp(StatusCode::NO_CONTENT)
            } else {
                let msg = format!("method {} not allowed on {path} (allow: {allow_str})", req.method());
                json_resp(
                    StatusCode::METHOD_NOT_ALLOWED,
                    format!("{{\"kind\":\"MethodNotAllowed\",\"status\":405,\"message\":\"{msg}\"}}"),
                )
            };
            set_hdr(resp.headers_mut(), ALLOW, &allow_str);
            return Ok(resp);
        }
        Err(AppError {
            kind: "NotFound",
            status: 404,
            message: format!("route not found: {} {path}", req.method()),
        })
    }

    fn dispatch(&mut self, req: &Request<String>) -> Response<String> {
        let seq = self.trace_seq;
        self.trace_seq += 1;
        let span_name = format!("bench {} {}", req.method(), req.uri().path());
        let res = (|| -> Result<Response<String>, AppError> {
            // corsConfigMiddleware (index 3)
            let is_options = *req.method() == Method::OPTIONS;
            let mut resp = if is_options {
                empty_resp(StatusCode::NO_CONTENT)
            } else {
                // trustedHostsMiddleware (index 4)
                let Some(raw_host) = req.headers().get(HOST).and_then(|v| v.to_str().ok()) else {
                    return Ok(text_resp(StatusCode::BAD_REQUEST, "missing Host header".to_string()));
                };
                if !host_allowed(&self.allowed_hosts, raw_host) {
                    text_resp(StatusCode::FORBIDDEN, "untrusted Host header".to_string())
                } else {
                    // bearerTokenSetAuthMiddleware (index 5)
                    let Some(auth) = req.headers().get(AUTHORIZATION).and_then(|v| v.to_str().ok()) else {
                        return Err(AppError {
                            kind: "Unauthorized",
                            status: 401,
                            message: "missing Authorization header".to_string(),
                        });
                    };
                    let Some(tok) = auth.strip_prefix("Bearer ").map(|s| s.trim()) else {
                        return Err(AppError {
                            kind: "Unauthorized",
                            status: 401,
                            message: "expected Bearer authorization scheme".to_string(),
                        });
                    };
                    if tok.is_empty() {
                        return Err(AppError {
                            kind: "Unauthorized",
                            status: 401,
                            message: "empty bearer token".to_string(),
                        });
                    }
                    if !self.verify_token(tok) {
                        return Err(AppError {
                            kind: "Forbidden",
                            status: 403,
                            message: "invalid or unauthorized bearer token".to_string(),
                        });
                    }
                    self.run_route(req)?
                }
            };
            // Attach CORS headers on normal returned response
            let origin_opt = req.headers().get(ORIGIN).and_then(|v| v.to_str().ok());
            merge_vary(resp.headers_mut(), "Origin");
            if let Some(o) = origin_opt
                && self.allowed_origins.contains(&o)
            {
                set_hdr(resp.headers_mut(), ACCESS_CONTROL_ALLOW_ORIGIN, o);
                set_hdr(resp.headers_mut(), ACCESS_CONTROL_ALLOW_CREDENTIALS, "true");
            }
            set_hdr(resp.headers_mut(), ACCESS_CONTROL_EXPOSE_HEADERS, "etag");
            if is_options {
                merge_vary(resp.headers_mut(), "Access-Control-Request-Method, Access-Control-Request-Headers");
                set_hdr(resp.headers_mut(), ACCESS_CONTROL_ALLOW_METHODS, "GET, POST, DELETE, OPTIONS");
                set_hdr(resp.headers_mut(), ACCESS_CONTROL_ALLOW_HEADERS, "authorization, content-type");
                set_hdr(resp.headers_mut(), ACCESS_CONTROL_MAX_AGE, "600");
            }
            Ok(resp)
        })();

        // tracing + metrics + errorMapping
        self.spans.push(span_name);
        match res {
            Ok(mut resp) => {
                let tp = format!("00-{seq:032x}-{seq:016x}-01");
                set_hdr(resp.headers_mut(), HeaderName::from_static("traceparent"), &tp);
                *self.req_metrics.entry((req.method().to_string(), resp.status().as_u16())).or_insert(0) += 1;
                resp
            }
            Err(err) => {
                *self.req_metrics.entry((req.method().to_string(), err.status)).or_insert(0) += 1;
                let status = StatusCode::from_u16(err.status).unwrap_or(StatusCode::INTERNAL_SERVER_ERROR);
                json_resp(
                    status,
                    format!("{{\"kind\":\"{}\",\"status\":{},\"message\":\"{}\"}}", err.kind, err.status, err.message),
                )
            }
        }
    }
}

fn make_bench_request(i: i64, etag0: &str) -> Request<String> {
    let kind = i % 12;
    let org = format!("org{}", i % 7);
    let proj = format!("p{}", i % 5);
    let mut b = Request::builder()
        .header(HOST, "api.example.com")
        .header(AUTHORIZATION, "Bearer tok-alpha-001")
        .header(ORIGIN, "https://app.example.com");
    let (method, uri, body) = match kind {
        0 => (Method::GET, format!("/api/v1/orgs/{org}/projects/{proj}/items/{i}?tab=details"), String::new()),
        1 => {
            b = b.header(IF_NONE_MATCH, etag0);
            (Method::GET, "/api/v1/users/u0/profile".to_string(), String::new())
        }
        2 => (Method::POST, format!("/api/v1/orgs/{org}/projects/{proj}/items/{i}"), "x".repeat(40)),
        3 => {
            b = b.header(CONTENT_LENGTH, "300");
            (Method::POST, format!("/api/v1/orgs/{org}/projects/{proj}/items/{i}"), "y".repeat(300))
        }
        4 => (Method::DELETE, format!("/api/v1/orgs/{org}/projects/{proj}/items/{i}"), String::new()),
        5 => (Method::GET, format!("/static/assets/v{}/chunk_{}.js", i % 3, i % 19), String::new()),
        6 => {
            b = Request::builder()
                .header(HOST, "sub.internal.example.com")
                .header(AUTHORIZATION, "Bearer tok-alpha-001")
                .header(ORIGIN, "https://app.example.com");
            (Method::GET, "/healthz".to_string(), String::new())
        }
        7 => (Method::PUT, format!("/api/v1/users/u{}/profile", i % 11), String::new()),
        8 => {
            b = Request::builder()
                .header(HOST, "api.example.com")
                .header(ORIGIN, "https://app.example.com");
            (Method::OPTIONS, "/api/v1/orgs/org1/projects/p1/items/9".to_string(), String::new())
        }
        9 => (Method::GET, format!("/api/v1/missing/{i}"), String::new()),
        10 => {
            b = Request::builder()
                .header(HOST, "api.example.com")
                .header(AUTHORIZATION, "Bearer wrong-token")
                .header(ORIGIN, "https://app.example.com");
            (Method::GET, "/healthz".to_string(), String::new())
        }
        _ => {
            b = Request::builder()
                .header(HOST, "evil-example.com")
                .header(AUTHORIZATION, "Bearer tok-alpha-001")
                .header(ORIGIN, "https://app.example.com");
            (Method::GET, "/healthz".to_string(), String::new())
        }
    };
    b.method(method).uri(uri).body(body).unwrap()
}

fn bench_phase1() -> i64 {
    let mut router = BenchHttpRouter::new();
    let etag0 = compute_etag("user=u0", false);
    let mut acc = 0i64;
    for i in 0..600i64 {
        let req = make_bench_request(i, &etag0);
        let resp = router.dispatch(&req);
        let st = resp.status().as_u16() as i64;
        acc = mix(acc, st);
        if matches!(st, 200 | 201 | 204 | 304) {
            acc = mix_str(acc, resp.body());
        } else {
            acc = mix(acc, if !resp.body().is_empty() { 1 } else { 0 });
        }
        acc = mix_str(acc, &hdr_str(resp.headers(), "etag"));
        acc = mix_str(acc, &hdr_str(resp.headers(), "access-control-allow-origin"));
        acc = mix_str(acc, &hdr_str(resp.headers(), "access-control-max-age"));
        acc = mix_str(acc, &hdr_str(resp.headers(), "x-frame-options"));
        acc = mix_str(acc, &hdr_str(resp.headers(), "allow"));
        let tp = hdr_str(resp.headers(), "traceparent");
        acc = mix(acc, if tp.starts_with("00-") && tp.len() == 55 { 1 } else { 0 });
    }
    let span_count = router.spans.len() as i64;
    let req_count: i64 = router.req_metrics.values().sum();
    mix(mix(acc, span_count), req_count)
}

// ---- Phase 2: RFC 6265 Cookies, IMF-fixdate, Signed Cookies & RFC 9110 Accepts ----

fn sign_cookie_val(name: &str, value: &str, secret: &str, issued: i64, expires: i64) -> String {
    let envelope = format!("{value}.{issued}.{expires}");
    let payload = format!("{}:{name}:{envelope}", name.len());
    let mut mac = HmacSha256::new_from_slice(secret.as_bytes()).unwrap();
    mac.update(payload.as_bytes());
    let sig = B64_URL.encode(mac.finalize().into_bytes());
    format!("{envelope}.{sig}")
}

fn verify_signed_cookie(name: &str, signed: &str, secrets: &[&str], now: i64, valid_from: i64) -> Option<String> {
    let dot = signed.rfind('.')?;
    if dot == 0 {
        return None;
    }
    let envelope = &signed[..dot];
    let sig = &signed[dot + 1..];
    let expiry_dot = envelope.rfind('.')?;
    let issued_dot = envelope[..expiry_dot].rfind('.')?;
    let payload = format!("{}:{name}:{envelope}", name.len());
    let mut matched = 0u8;
    for s in secrets {
        if s.is_empty() {
            continue;
        }
        let mut mac = HmacSha256::new_from_slice(s.as_bytes()).unwrap();
        mac.update(payload.as_bytes());
        let calc = B64_URL.encode(mac.finalize().into_bytes());
        if calc.len() == sig.len() {
            matched |= calc.as_bytes().ct_eq(sig.as_bytes()).unwrap_u8();
        }
    }
    if matched != 1 {
        return None;
    }
    let issued: i64 = envelope[issued_dot + 1..expiry_dot].parse().ok()?;
    let expires: i64 = envelope[expiry_dot + 1..].parse().ok()?;
    if issued >= valid_from && issued <= now && now < expires {
        Some(envelope[..issued_dot].to_string())
    } else {
        None
    }
}

fn cookie_loop() -> i64 {
    let mut acc = 0i64;
    let secret = "bench-hmac-secret-key-v2";
    let rotated = ["old-secret-v1", secret];
    for i in 0..500i64 {
        let ts = 1_767_225_600i64 + i * 37;
        let d1 = httpdate::fmt_http_date(SystemTime::from(UNIX_EPOCH + Duration::from_secs(ts as u64)));
        let d2 = httpdate::fmt_http_date(UNIX_EPOCH);
        acc = mix_str(mix_str(acc, &d1), &d2);
        let val = format!("v_{i}");
        let exp = time::OffsetDateTime::from_unix_timestamp(ts).unwrap();
        let c = Cookie::build(("session", val.as_str()))
            .path("/app")
            .domain("example.com")
            .max_age(time::Duration::seconds(3600 + i))
            .expires(exp)
            .http_only(true)
            .secure(true)
            .same_site(SameSite::Lax)
            .partitioned(i % 2 == 0)
            .build();
        let ser = canonicalize_set_cookie(&c.to_string());
        acc = mix_str(acc, &ser);

        let now = 1_767_225_600i64 + i;
        let deadline = now + 7200;
        let signed = sign_cookie_val("sid", &val, secret, now, deadline);
        let v_ok = if verify_signed_cookie("sid", &signed, &rotated, now + 100, now - 10).as_deref() == Some(val.as_str()) { 1 } else { 0 };
        let v_exp = if verify_signed_cookie("sid", &signed, &rotated, now + 9000, now - 10).is_none() { 1 } else { 0 };
        let tampered = format!("{signed}x");
        let v_tamper = if verify_signed_cookie("sid", &tampered, &rotated, now + 100, now - 10).is_none() { 1 } else { 0 };
        let bad_name = if Cookie::parse("bad;name=x").is_err() || "bad;name".bytes().any(|b| b == b';') { 1 } else { 0 };
        let del = Cookie::build(("session", ""))
            .path("/")
            .max_age(time::Duration::seconds(0))
            .expires(time::OffsetDateTime::UNIX_EPOCH)
            .build();
        let del_line = canonicalize_set_cookie(&del.to_string());

        let raw_cookie = format!("theme=dark; sid={signed}; lang=ja-JP; dup=first; dup=second; empty=; prefs=compact");
        let mut parsed = HashMap::<String, String>::new();
        for ck_res in Cookie::split_parse(&raw_cookie) {
            if let Ok(ck) = ck_res {
                parsed.entry(ck.name().to_string()).or_insert_with(|| ck.value().to_string());
            }
        }
        acc = mix_str(acc, &signed);
        acc = mix(mix(mix(mix(acc, v_ok), v_exp), v_tamper), bad_name);
        acc = mix_str(acc, &del_line);
        acc = mix(acc, parsed.len() as i64);
        acc = mix_str(acc, parsed.get("theme").map(|s| s.as_str()).unwrap_or(""));
        acc = mix_str(acc, parsed.get("sid").map(|s| s.as_str()).unwrap_or(""));
        acc = mix_str(acc, parsed.get("dup").map(|s| s.as_str()).unwrap_or(""));
        acc = mix_str(acc, parsed.get("empty").map(|s| s.as_str()).unwrap_or(""));
        acc = mix_str(acc, parsed.get("prefs").map(|s| s.as_str()).unwrap_or(""));
    }
    acc
}

struct QualityItem {
    value: String,
    quality_milli: i64,
    params: Vec<(String, String)>,
}

fn split_outside_quotes(s: &str, sep: u8) -> Vec<&str> {
    if s.is_empty() {
        return Vec::new();
    }
    let bs = s.as_bytes();
    let mut out = Vec::new();
    let mut start = 0usize;
    let mut in_q = false;
    let mut esc = false;
    for (i, &b) in bs.iter().enumerate() {
        if esc {
            esc = false;
        } else if in_q {
            if b == b'\\' {
                esc = true;
            } else if b == b'"' {
                in_q = false;
            }
        } else if b == b'"' {
            in_q = true;
        } else if b == sep {
            out.push(&s[start..i]);
            start = i + 1;
        }
    }
    out.push(&s[start..]);
    out
}

fn unquote_str(s: &str) -> String {
    let bs = s.as_bytes();
    if bs.len() >= 2 && bs[0] == b'"' && bs[bs.len() - 1] == b'"' {
        let mut out = String::with_capacity(bs.len() - 2);
        let mut esc = false;
        for &b in &bs[1..bs.len() - 1] {
            if esc {
                out.push(b as char);
                esc = false;
            } else if b == b'\\' {
                esc = true;
            } else {
                out.push(b as char);
            }
        }
        out
    } else {
        s.to_string()
    }
}

fn parse_quality_milli(raw: &str) -> i64 {
    let s = raw.trim();
    let bs = s.as_bytes();
    let parsed = match bs.len() {
        1 if bs[0] == b'0' => 0,
        1 if bs[0] == b'1' => 1000,
        2..=5 if bs[1] == b'.' && bs[0] == b'0' => {
            let mut weight = 100i64;
            let mut acc = 0i64;
            let mut ok = true;
            for &b in &bs[2..] {
                if b.is_ascii_digit() {
                    acc += (b - b'0') as i64 * weight;
                    weight /= 10;
                } else {
                    ok = false;
                    break;
                }
            }
            if ok { acc } else { -1 }
        }
        2..=5 if bs[1] == b'.' && bs[0] == b'1' => {
            if bs[2..].iter().all(|&b| b == b'0') { 1000 } else { -1 }
        }
        _ => -1,
    };
    if (0..=1000).contains(&parsed) { parsed } else { -1 }
}

fn parse_params(parts: &[&str]) -> (i64, Vec<(String, String)>) {
    let mut seen_q = false;
    let mut quality = 1000i64;
    let mut params = Vec::new();
    for p in parts {
        let pt = p.trim();
        let Some((k, v)) = pt.split_once('=') else {
            continue;
        };
        let pk = k.trim().to_ascii_lowercase();
        let pv = v.trim();
        if pk == "q" {
            if seen_q {
                return (-1, Vec::new());
            }
            let qv = parse_quality_milli(pv);
            if qv < 0 {
                return (-1, Vec::new());
            }
            seen_q = true;
            quality = qv;
        } else if !seen_q && !pk.is_empty() {
            params.push((pk, unquote_str(pv)));
        }
    }
    (quality, params)
}

fn parse_accept_header(header: &str) -> Vec<QualityItem> {
    let entries = split_outside_quotes(header, b',');
    let capped = entries.len().min(256);
    let mut buckets: Vec<Vec<QualityItem>> = (0..=1000).map(|_| Vec::new()).collect();
    for raw in &entries[..capped] {
        let rt = raw.trim();
        if rt.is_empty() {
            continue;
        }
        let parts = split_outside_quotes(rt, b';');
        if parts.is_empty() {
            continue;
        }
        let val = parts[0].trim().to_ascii_lowercase();
        if val.is_empty() {
            continue;
        }
        let (qv, params) = parse_params(&parts[1..]);
        if qv >= 0 {
            buckets[qv as usize].push(QualityItem {
                value: val,
                quality_milli: qv,
                params,
            });
        }
    }
    let mut out = Vec::new();
    for q in (0..=1000).rev() {
        out.append(&mut buckets[q]);
    }
    out
}

fn parse_media_type(s: &str) -> Option<(String, String)> {
    let t = s.trim();
    let slash = t.find('/')?;
    if slash == 0 || slash >= t.len() - 1 || t[slash + 1..].contains('/') {
        return None;
    }
    let typ = t[..slash].trim().to_ascii_lowercase();
    let sub = t[slash + 1..].trim().to_ascii_lowercase();
    if typ.is_empty() || sub.is_empty() || (typ == "*" && sub != "*") {
        return None;
    }
    Some((typ, sub))
}

fn params_match(rng: &[(String, String)], off: &[(String, String)]) -> bool {
    rng.iter().all(|(rk, rv)| {
        off.iter()
            .any(|(pk, pv)| pk == rk && pv.to_ascii_lowercase() == rv.to_ascii_lowercase())
    })
}

fn negotiate_accept<'a>(header: &str, offered: &[&'a str]) -> Option<&'a str> {
    if offered.is_empty() || header.trim().is_empty() {
        return None;
    }
    let items = parse_accept_header(header);
    let mut best_q = 0i64;
    let mut best_spec = -1i64;
    let mut best_val = None;
    for &off in offered {
        let parts = split_outside_quotes(off, b';');
        let Some((off_t, off_s)) = parts.first().and_then(|p| parse_media_type(p)) else {
            continue;
        };
        let (_, off_p) = parse_params(&parts[1..]);
        let mut s_best = -1i64;
        let mut q_best = -1i64;
        for it in &items {
            let spec = if let Some((rt, rs)) = parse_media_type(&it.value) {
                let pc = it.params.len() as i64;
                if rt == "*" && rs == "*" && params_match(&it.params, &off_p) {
                    1 + pc
                } else if rs == "*" && rt == off_t && params_match(&it.params, &off_p) {
                    100 + pc
                } else if rt == off_t && rs == off_s {
                    if pc == 0 {
                        200
                    } else if params_match(&it.params, &off_p) {
                        300 + pc
                    } else {
                        -1
                    }
                } else {
                    -1
                }
            } else {
                -1
            };
            if spec > s_best || (spec == s_best && spec >= 0 && it.quality_milli > q_best) {
                s_best = spec;
                q_best = it.quality_milli;
            }
        }
        if q_best > 0 && (q_best > best_q || (q_best == best_q && s_best > best_spec)) {
            best_q = q_best;
            best_spec = s_best;
            best_val = Some(off);
        }
    }
    best_val
}

fn negotiate_encoding<'a>(header: &str, offered: &[&'a str]) -> Option<&'a str> {
    if offered.is_empty() || header.trim().is_empty() {
        return None;
    }
    let items = parse_accept_header(header);
    let mut best_q = 0i64;
    let mut best_spec = -1i64;
    let mut best_val = None;
    for &off in offered {
        let low = off.trim().to_ascii_lowercase();
        let mut s_best = -1i64;
        let mut q_best = -1i64;
        for it in &items {
            let spec = if it.value == low {
                100
            } else if it.value == "*" {
                1
            } else {
                -1
            };
            if spec > s_best || (spec == s_best && spec >= 0 && it.quality_milli > q_best) {
                s_best = spec;
                q_best = it.quality_milli;
            }
        }
        if q_best > 0 && (q_best > best_q || (q_best == best_q && s_best > best_spec)) {
            best_q = q_best;
            best_spec = s_best;
            best_val = Some(off);
        }
    }
    best_val
}

fn negotiate_language<'a>(header: &str, offered: &[&'a str]) -> Option<&'a str> {
    if offered.is_empty() || header.trim().is_empty() {
        return None;
    }
    let items = parse_accept_header(header);
    let mut best_q = 0i64;
    let mut best_spec = -1i64;
    let mut best_val = None;
    for &off in offered {
        let low = off.trim().to_ascii_lowercase();
        let mut s_best = -1i64;
        let mut q_best = -1i64;
        for it in &items {
            let rng = &it.value;
            let spec = if *rng == low {
                2000 + low.len() as i64
            } else if rng == "*" {
                1
            } else if low.starts_with(&format!("{rng}-")) {
                1000 + rng.len() as i64 * 2
            } else if it.quality_milli > 0 && rng.starts_with(&format!("{low}-")) {
                1000 + low.len() as i64 * 2 - 1
            } else {
                -1
            };
            if spec > s_best || (spec == s_best && spec >= 0 && it.quality_milli > q_best) {
                s_best = spec;
                q_best = it.quality_milli;
            }
        }
        if q_best > 0 && (q_best > best_q || (q_best == best_q && s_best > best_spec)) {
            best_q = q_best;
            best_spec = s_best;
            best_val = Some(off);
        }
    }
    best_val
}

fn accepts_loop() -> i64 {
    let mut acc = 0i64;
    let offered_mime = [
        "text/html",
        "text/plain",
        "application/json",
        "application/json;profile=\"a,b;c\"",
        "image/png",
    ];
    let offered_enc = ["gzip", "br", "zstd", "deflate"];
    let offered_lang = ["en-US", "en", "ja-JP", "ja", "zh-Hant", "zh", "fr"];
    for i in 0..1000i64 {
        let hdr_accept = match i % 3 {
            0 => "text/html;q=0, text/*;q=0.9, application/json;profile=\"a,b;c\";q=0.95, */*;q=0.5",
            1 => "application/xml;q=0.8, text/plain;q=0.9, application/json;q=0.9, text/html;q=0.7",
            _ => "image/webp;q=0.85, image/*;q=0.6, text/html;q=0.0, */*;q=0.4",
        };
        let items = parse_accept_header(hdr_accept);
        for it in &items {
            acc = mix(mix_str(acc, &it.value), it.quality_milli);
            acc = mix(acc, it.params.len() as i64);
        }
        acc = mix(acc, items.len() as i64);
        acc = mix_str(acc, negotiate_accept(hdr_accept, &offered_mime).unwrap_or(""));
        let hdr_enc = if i % 2 == 0 {
            "*;q=0.5, gzip;q=0, br;q=0.9"
        } else {
            "zstd;q=0.95, gzip;q=0.8, deflate;q=0.5"
        };
        acc = mix_str(acc, negotiate_encoding(hdr_enc, &offered_enc).unwrap_or(""));
        let hdr_lang = if i % 2 == 0 {
            "en-US;q=0, en;q=0.8, ja-JP;q=0.9, fr;q=0.7"
        } else {
            "zh-Hant-TW;q=0.9, zh;q=0.6, en-GB;q=0.8"
        };
        acc = mix_str(acc, negotiate_language(hdr_lang, &offered_lang).unwrap_or(""));
        acc = mix(mix(mix(acc, parse_quality_milli("0.875")), parse_quality_milli("1.001")), parse_quality_milli("0.1234"));
    }
    acc
}

fn bench_phase2() -> i64 {
    mix(cookie_loop(), accepts_loop())
}

// ---- Phase 3: SSE Framing & Incremental Chunk Decode (eventsource-stream) ----

struct BenchSseEvent {
    id: String,
    event: String,
    retry_ms: i64,
    data: String,
}

fn make_sse_event(i: i64) -> BenchSseEvent {
    let ev = match i % 3 {
        0 => "metric",
        1 => "alert",
        _ => "update",
    };
    let retry_ms = if i % 10 == 0 { 1500 + (i % 7) * 250 } else { -1 };
    let data = if i % 2 == 0 {
        format!("line1=v{i}\nline2=m{}", i % 13)
    } else {
        format!("row={i}\nstatus=ok\ntag=t{}", i % 5)
    };
    BenchSseEvent {
        id: format!("ev-{i}"),
        event: ev.to_string(),
        retry_ms,
        data,
    }
}

fn format_sse_event(ev: &BenchSseEvent) -> String {
    let mut out = String::new();
    out.push_str(&format!("id: {}\n", ev.id));
    out.push_str(&format!("event: {}\n", ev.event));
    if ev.retry_ms >= 0 {
        out.push_str(&format!("retry: {}\n", ev.retry_ms));
    }
    for line in ev.data.split('\n') {
        out.push_str(&format!("data: {line}\n"));
    }
    out.push('\n');
    out
}

fn fold_sse_ev(acc: i64, id: &str, event: &str, retry_ms: i64, data: &str) -> i64 {
    let a1 = mix_str(acc, id);
    let a2 = mix_str(a1, event);
    let a3 = mix(a2, retry_ms);
    mix_str(a3, data)
}

fn decode_sse_chunks(wire: &str, chunk_size: usize, max_bytes: usize) -> Result<(i64, i64), ()> {
    let mut chunks = Vec::<Result<Bytes, std::io::Error>>::new();
    let bs = wire.as_bytes();
    let mut block_bytes = 0usize;
    let mut prev_nl = false;
    for &b in bs {
        if b == b'\r' {
            block_bytes += 1;
            if block_bytes > max_bytes {
                return Err(());
            }
        } else if b == b'\n' {
            if prev_nl {
                block_bytes = 0;
                prev_nl = false;
            } else {
                block_bytes += 1;
                if block_bytes > max_bytes {
                    return Err(());
                }
                prev_nl = true;
            }
        } else {
            block_bytes += 1;
            if block_bytes > max_bytes {
                return Err(());
            }
            prev_nl = false;
        }
    }
    let mut pos = 0usize;
    while pos < bs.len() {
        let end = (pos + chunk_size).min(bs.len());
        chunks.push(Ok(Bytes::copy_from_slice(&bs[pos..end])));
        pos = end;
    }
    let mut stream = futures::stream::iter(chunks).eventsource();
    let mut acc = 0i64;
    let mut count = 0i64;
    futures::executor::block_on(async {
        while let Some(item) = stream.next().await {
            if let Ok(ev) = item {
                let retry = ev.retry.map(|d| d.as_millis() as i64).unwrap_or(-1);
                acc = fold_sse_ev(acc, &ev.id, &ev.event, retry, &ev.data);
                count += 1;
            }
        }
    });
    Ok((acc, count))
}

fn bench_phase3() -> i64 {
    let mut wire = String::with_capacity(32768);
    let mut rt_wire = String::new();
    for i in 0..400i64 {
        if i > 0 && i % 20 == 0 {
            wire.push_str(": keepalive\n");
        }
        let framed = format_sse_event(&make_sse_event(i));
        if i < 50 {
            rt_wire.push_str(&framed);
        }
        if i % 2 == 1 {
            wire.push_str(&framed.replace('\n', "\r\n"));
        } else {
            wire.push_str(&framed);
        }
    }
    let (stream_acc, stream_count) = decode_sse_chunks(&wire, 37, 4096).unwrap();
    let (batch_acc, batch_count) = decode_sse_chunks(&wire, wire.len(), 4096).unwrap();
    let (_, rt_count) = decode_sse_chunks(&rt_wire, rt_wire.len(), 4096).unwrap();
    let over_wire = format!("data: {}", "z".repeat(600));
    let over_rejected = if decode_sse_chunks(&over_wire, over_wire.len(), 256).is_err() { 1 } else { 0 };
    mix(mix(mix(mix(mix(stream_acc, stream_count), batch_acc), batch_count), rt_count), over_rejected)
}

// ---- Phase 4: RFC 6455 WebSocket Handshake, Frame/Masking Codec & Lifecycle (tungstenite) ----

fn ws_opcode_code(op: WsOp) -> i64 {
    match op {
        WsOp::Data(WsData::Continue) => 0,
        WsOp::Data(WsData::Text) => 1,
        WsOp::Data(WsData::Binary) => 2,
        WsOp::Control(WsControl::Close) => 8,
        WsOp::Control(WsControl::Ping) => 9,
        WsOp::Control(WsControl::Pong) => 10,
        _ => -1,
    }
}

fn ws_is_control(op: WsOp) -> bool {
    matches!(op, WsOp::Control(_))
}

fn ws_encode(fin: bool, op: WsOp, mask: Option<[u8; 4]>, payload: &[u8]) -> Vec<u8> {
    let header = FrameHeader {
        is_final: fin,
        rsv1: false,
        rsv2: false,
        rsv3: false,
        opcode: op,
        mask,
    };
    let frame = Frame::from_payload(header, Bytes::copy_from_slice(payload));
    let mut out = Vec::with_capacity(14 + payload.len());
    frame.format(&mut out).unwrap();
    out
}

fn ws_decode(raw: &[u8], require_masked: bool) -> Result<(FrameHeader, Vec<u8>, usize), ()> {
    let mut cur = Cursor::new(raw);
    let (hdr, plen) = FrameHeader::parse(&mut cur).map_err(|_| ())?.ok_or(())?;
    if hdr.rsv1 || hdr.rsv2 || hdr.rsv3 {
        return Err(());
    }
    let code = ws_opcode_code(hdr.opcode);
    if code < 0 {
        return Err(());
    }
    if require_masked && hdr.mask.is_none() {
        return Err(());
    }
    if ws_is_control(hdr.opcode) && (!hdr.is_final || plen > 125) {
        return Err(());
    }
    let len_byte = raw[1] & 0x7f;
    if (len_byte == 126 && plen < 126) || (len_byte == 127 && plen < 65536) {
        return Err(());
    }
    let offset = cur.position() as usize;
    let plen_u = plen as usize;
    if raw.len() - offset < plen_u {
        return Err(());
    }
    let mut payload = raw[offset..offset + plen_u].to_vec();
    if let Some(mask) = hdr.mask {
        for (i, b) in payload.iter_mut().enumerate() {
            *b ^= mask[i & 3];
        }
    }
    Ok((hdr, payload, offset + plen_u))
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum WsPhase {
    Connecting,
    Open,
    Closing,
    Closed,
}

struct WsConn {
    phase: WsPhase,
    in_frag: bool,
    ping_pending: bool,
    frag_frames: usize,
    frag_bytes: usize,
}

impl WsConn {
    fn on_data(&mut self, fin: bool, op: WsOp, len: usize, max_frames: usize, max_bytes: usize) -> bool {
        if self.phase != WsPhase::Open || ws_is_control(op) {
            return false;
        }
        let is_cont = matches!(op, WsOp::Data(WsData::Continue));
        if self.in_frag {
            if !is_cont || self.frag_frames >= max_frames || len > max_bytes.saturating_sub(self.frag_bytes) {
                return false;
            }
            if fin {
                self.in_frag = false;
                self.frag_frames = 0;
                self.frag_bytes = 0;
            } else {
                self.frag_frames += 1;
                self.frag_bytes += len;
            }
            true
        } else if is_cont {
            false
        } else if fin {
            true
        } else if len > max_bytes {
            false
        } else {
            self.in_frag = true;
            self.frag_frames = 1;
            self.frag_bytes = len;
            true
        }
    }

    fn finish_close(&mut self) -> bool {
        if self.phase == WsPhase::Closing {
            self.phase = WsPhase::Closed;
            true
        } else {
            false
        }
    }
}

fn build_payload(i: i64, len: usize, seed: i64) -> Vec<u8> {
    (0..len)
        .map(|k| {
            if seed == 0 {
                (65 + ((i + k as i64) % 26)) as u8
            } else {
                ((i * 19 + k as i64 * 23 + seed) % 256) as u8
            }
        })
        .collect()
}

fn ws_round_trip(acc: i64, fin: bool, op: WsOp, mask: Option<[u8; 4]>, payload: &[u8], req_masked: bool) -> i64 {
    let wire = ws_encode(fin, op, mask, payload);
    let Ok((dec, dec_payload, consumed)) = ws_decode(&wire, req_masked) else {
        return mix(acc, 0);
    };
    let a1 = mix(acc, consumed as i64);
    let a2 = mix(a1, ws_opcode_code(dec.opcode));
    let a3 = mix(a2, if dec.is_final { 1 } else { 0 });
    let a4 = mix(a3, if dec.mask.is_some() { 1 } else { 0 });
    mix_bytes(a4, &dec_payload)
}

fn bench_phase4() -> i64 {
    let mut c4a = 0i64;
    for i in 0..200i64 {
        let key_bytes: Vec<u8> = (0..16).map(|k| ((i * 31 + k * 17 + 5) % 256) as u8).collect();
        let key = B64_STD.encode(&key_bytes);
        let origin = if i % 5 == 4 { "https://evil.example.com" } else { "https://app.example.com" };
        if origin == "https://app.example.com" {
            let accept = derive_accept_key(key.as_bytes());
            c4a = mix_str(mix_str(mix(c4a, 101), &accept), "json.v1");
        } else {
            c4a = mix_str(mix_str(mix(c4a, 403), ""), "");
        }
    }
    let mut c4b = 0i64;
    for i in 0..600i64 {
        let mask = [
            ((i * 13 + 7) % 256) as u8,
            ((i * 29 + 11) % 256) as u8,
            ((i * 41 + 3) % 256) as u8,
            ((i * 53 + 19) % 256) as u8,
        ];
        c4b = match i % 6 {
            0 => {
                let p = build_payload(i, (32 + (i % 89)) as usize, 0);
                ws_round_trip(c4b, true, WsOp::Data(WsData::Text), Some(mask), &p, true)
            }
            1 => {
                let p = build_payload(i, (256 + (i % 513)) as usize, 9);
                ws_round_trip(c4b, true, WsOp::Data(WsData::Binary), Some(mask), &p, true)
            }
            2 => {
                let p = build_payload(i, (48 + (i % 70)) as usize, 0);
                ws_round_trip(c4b, true, WsOp::Data(WsData::Text), None, &p, false)
            }
            3 => {
                let p = build_payload(i, (300 + (i % 200)) as usize, 5);
                ws_round_trip(c4b, true, WsOp::Data(WsData::Binary), None, &p, false)
            }
            4 => {
                let mut conn = WsConn {
                    phase: WsPhase::Connecting,
                    in_frag: false,
                    ping_pending: false,
                    frag_frames: 0,
                    frag_bytes: 0,
                };
                let ok0 = conn.phase == WsPhase::Connecting;
                conn.phase = WsPhase::Open;
                let p1 = build_payload(i, 40, 0);
                let p2 = build_payload(i, 40, 1);
                let p3 = build_payload(i, 40, 2);
                let ok1 = conn.on_data(false, WsOp::Data(WsData::Text), 40, 4, 100);
                let ok2 = conn.on_data(false, WsOp::Data(WsData::Continue), 40, 4, 100);
                let ok_bad = conn.on_data(false, WsOp::Data(WsData::Continue), 50, 4, 100);
                let ok3 = conn.on_data(true, WsOp::Data(WsData::Continue), 40, 4, 100);
                let ok_ping = conn.phase == WsPhase::Open;
                conn.ping_pending = true;
                let ok_pong = conn.phase == WsPhase::Open && conn.ping_pending;
                conn.ping_pending = false;
                let ok_c1 = conn.phase == WsPhase::Open;
                conn.phase = WsPhase::Closing;
                let ok_c2 = conn.finish_close();
                let a1 = ws_round_trip(c4b, false, WsOp::Data(WsData::Text), None, &p1, false);
                let a2 = ws_round_trip(a1, false, WsOp::Data(WsData::Continue), None, &p2, false);
                let a3 = ws_round_trip(a2, true, WsOp::Data(WsData::Continue), None, &p3, false);
                let flags = (ok0 as i64) * 256
                    + (ok1 as i64) * 128
                    + (ok2 as i64) * 64
                    + ((!ok_bad) as i64) * 32
                    + (ok3 as i64) * 16
                    + (ok_ping as i64) * 8
                    + (ok_pong as i64) * 4
                    + (ok_c1 as i64) * 2
                    + (ok_c2 as i64);
                mix(a3, flags)
            }
            _ => {
                let pp = build_payload(i, 12, 7);
                let mut cp = Vec::with_capacity(8);
                cp.extend_from_slice(&1000u16.to_be_bytes());
                cp.extend_from_slice(b"normal");
                let a1 = ws_round_trip(c4b, true, WsOp::Control(WsControl::Ping), None, &pp, false);
                let a2 = ws_round_trip(a1, true, WsOp::Control(WsControl::Pong), None, &pp, false);
                let a3 = ws_round_trip(a2, true, WsOp::Control(WsControl::Close), None, &cp, false);
                let r1 = ws_decode(&[129, 2, 65, 66], true).is_err() as i64;
                let r2 = ws_decode(&[9, 0], false).is_err() as i64;
                let r3 = ws_decode(&[145, 0], false).is_err() as i64;
                let r4 = ws_decode(&[137, 126, 0, 126], false).is_err() as i64;
                mix(a3, r1 * 8 + r2 * 4 + r3 * 2 + r4)
            }
        };
    }
    mix(c4a, c4b)
}

// ---- Phase 5: HTTP/2 Frame DoS Guard State Machine ----

#[derive(Clone, Copy, PartialEq, Eq)]
enum H2Phase {
    Open,
    ReadingHeaders,
    ClosedGoAway,
}

#[derive(Clone, Copy)]
enum H2Err {
    NoError,
    ProtocolError,
    EnhanceYourCalm,
    FrameSizeError,
    CompressionError,
}

#[derive(Clone, Copy)]
struct H2Cfg {
    max_streams: i64,
    max_resets: i64,
    max_cont: i64,
    max_hdr_count: i64,
    max_hdr_bytes: i64,
    max_dyn_bytes: i64,
}

#[derive(Clone, Copy)]
struct H2State {
    phase: H2Phase,
    active_streams: i64,
    max_streams: i64,
    resets: i64,
    max_resets: i64,
    cont: i64,
    max_cont: i64,
    hdr_bytes: i64,
    max_hdr_bytes: i64,
    hdr_count: i64,
    max_hdr_count: i64,
    dyn_bytes: i64,
    max_dyn_bytes: i64,
    err: H2Err,
}

impl H2State {
    fn init(cfg: H2Cfg) -> Self {
        Self {
            phase: H2Phase::Open,
            active_streams: 0,
            max_streams: cfg.max_streams,
            resets: 0,
            max_resets: cfg.max_resets,
            cont: 0,
            max_cont: cfg.max_cont,
            hdr_bytes: 0,
            max_hdr_bytes: cfg.max_hdr_bytes,
            hdr_count: 0,
            max_hdr_count: cfg.max_hdr_count,
            dyn_bytes: 0,
            max_dyn_bytes: cfg.max_dyn_bytes,
            err: H2Err::NoError,
        }
    }
    fn phase_name(&self) -> &'static str {
        match self.phase {
            H2Phase::Open => "Open",
            H2Phase::ReadingHeaders => "ReadingHeaders",
            H2Phase::ClosedGoAway => "ClosedGoAway",
        }
    }
    fn err_name(&self) -> &'static str {
        match self.err {
            H2Err::NoError => "NoError",
            H2Err::ProtocolError => "ProtocolError",
            H2Err::EnhanceYourCalm => "EnhanceYourCalm",
            H2Err::FrameSizeError => "FrameSizeError",
            H2Err::CompressionError => "CompressionError",
        }
    }
    fn on_stream_open(&mut self) -> bool {
        if self.phase != H2Phase::Open {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::ProtocolError;
            return false;
        }
        if self.active_streams >= self.max_streams {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::EnhanceYourCalm;
            return false;
        }
        self.active_streams += 1;
        true
    }
    fn on_stream_close(&mut self) -> bool {
        if self.phase != H2Phase::Open || self.active_streams <= 0 {
            return false;
        }
        self.active_streams -= 1;
        true
    }
    fn on_reset(&mut self) -> bool {
        if self.phase != H2Phase::Open || self.active_streams <= 0 {
            return false;
        }
        self.active_streams -= 1;
        if self.resets + 1 > self.max_resets {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::EnhanceYourCalm;
            return false;
        }
        self.resets += 1;
        true
    }
    fn advance_window(&mut self) -> bool {
        if self.phase == H2Phase::ClosedGoAway || self.resets <= 0 {
            return false;
        }
        self.resets = 0;
        true
    }
    fn on_headers_start(&mut self, hc: i64, hb: i64) -> bool {
        if self.phase != H2Phase::Open {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::ProtocolError;
            return false;
        }
        if hc > self.max_hdr_count || hb > self.max_hdr_bytes {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::EnhanceYourCalm;
            return false;
        }
        self.phase = H2Phase::ReadingHeaders;
        self.cont = 0;
        self.hdr_count = hc;
        self.hdr_bytes = hb;
        true
    }
    fn on_cont(&mut self, eh: i64, eb: i64, end_hdrs: bool) -> bool {
        if self.phase != H2Phase::ReadingHeaders {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::ProtocolError;
            return false;
        }
        if self.cont + 1 > self.max_cont {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::EnhanceYourCalm;
            return false;
        }
        let nh = self.hdr_count + eh;
        let nb = self.hdr_bytes + eb;
        if nh > self.max_hdr_count || nb > self.max_hdr_bytes {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::FrameSizeError;
            return false;
        }
        self.hdr_count = nh;
        self.hdr_bytes = nb;
        if end_hdrs {
            self.phase = H2Phase::Open;
            self.cont = 0;
        } else {
            self.cont += 1;
        }
        true
    }
    fn accum_hdrs(&mut self, eh: i64, eb: i64) -> bool {
        if self.phase != H2Phase::ReadingHeaders {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::ProtocolError;
            return false;
        }
        let nh = self.hdr_count + eh;
        let nb = self.hdr_bytes + eb;
        if nh > self.max_hdr_count || nb > self.max_hdr_bytes {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::FrameSizeError;
            return false;
        }
        self.hdr_count = nh;
        self.hdr_bytes = nb;
        true
    }
    fn on_dyn_table(&mut self, bytes: i64) -> bool {
        if self.phase == H2Phase::ClosedGoAway {
            return false;
        }
        if bytes > self.max_dyn_bytes {
            self.phase = H2Phase::ClosedGoAway;
            self.err = H2Err::CompressionError;
            return false;
        }
        self.dyn_bytes = bytes;
        true
    }
    fn reset(&mut self, cfg: H2Cfg) -> bool {
        if self.phase != H2Phase::ClosedGoAway {
            return false;
        }
        *self = Self::init(cfg);
        true
    }
}

fn fold_h2(acc: i64, st: &H2State, ok: bool) -> i64 {
    let a1 = mix(acc, if ok { 1 } else { 0 });
    let a2 = mix_str(a1, st.phase_name());
    let a3 = mix_str(a2, st.err_name());
    let a4 = mix(mix(mix(a3, st.active_streams), st.resets), st.cont);
    mix(mix(mix(a4, st.hdr_bytes), st.hdr_count), st.dyn_bytes)
}

fn bench_phase5() -> i64 {
    let tight = H2Cfg {
        max_streams: 16,
        max_resets: 6,
        max_cont: 4,
        max_hdr_count: 24,
        max_hdr_bytes: 4096,
        max_dyn_bytes: 2048,
    };
    let mut acc = mix(mix(0, 1), 1);
    for i in 0..200i64 {
        let mut st = H2State::init(tight);
        match i % 5 {
            0 => {
                let ok = st.on_stream_open(); acc = fold_h2(acc, &st, ok);
                let ok = st.on_headers_start(6, 512); acc = fold_h2(acc, &st, ok);
                let ok = st.on_cont(4, 256, false); acc = fold_h2(acc, &st, ok);
                let ok = st.accum_hdrs(2, 128); acc = fold_h2(acc, &st, ok);
                let ok = st.on_cont(2, 128, true); acc = fold_h2(acc, &st, ok);
                let ok = st.on_dyn_table(1024); acc = fold_h2(acc, &st, ok);
                let ok = st.on_reset(); acc = fold_h2(acc, &st, ok);
                let ok = st.advance_window(); acc = fold_h2(acc, &st, ok);
                let ok = st.on_stream_open(); acc = fold_h2(acc, &st, ok);
                let ok = st.on_stream_close(); acc = fold_h2(acc, &st, ok);
            }
            1 => {
                for _ in 0..7 {
                    let ok = st.on_stream_open(); acc = fold_h2(acc, &st, ok);
                    let ok = st.on_reset(); acc = fold_h2(acc, &st, ok);
                }
                let ok = st.reset(tight); acc = fold_h2(acc, &st, ok);
            }
            2 => {
                let ok = st.on_headers_start(4, 256); acc = fold_h2(acc, &st, ok);
                for _ in 0..5 {
                    let ok = st.on_cont(1, 64, false); acc = fold_h2(acc, &st, ok);
                }
                let ok = st.reset(tight); acc = fold_h2(acc, &st, ok);
            }
            3 => {
                let ok = st.on_headers_start(10, 2048); acc = fold_h2(acc, &st, ok);
                let ok = st.accum_hdrs(8, 2500); acc = fold_h2(acc, &st, ok);
                let ok = st.reset(tight); acc = fold_h2(acc, &st, ok);
            }
            _ => {
                let ok = st.on_dyn_table(2048); acc = fold_h2(acc, &st, ok);
                let ok = st.on_dyn_table(2049); acc = fold_h2(acc, &st, ok);
                let ok = st.reset(tight); acc = fold_h2(acc, &st, ok);
            }
        }
    }
    acc
}

// ---- Phase 6: Deterministic Zero-Delay Cooperative Event Loop ----

enum Step {
    Wait(i64),
    Done,
    Failed(String),
}

fn run_event_loop(count: i64, mut resume: impl FnMut(i64, i64) -> Step) -> Result<(), String> {
    if count < 0 {
        return Err("negative task count".to_string());
    }
    let epoch = Instant::now();
    let mut seq = 0u64;
    let mut pq: BinaryHeap<Reverse<(i64, u64, i64, i64)>> = BinaryHeap::new();
    for id in 0..count {
        pq.push(Reverse((0, seq, id, 0)));
        seq += 1;
    }
    while let Some(Reverse((due, _s, id, phase))) = pq.pop() {
        let now = epoch.elapsed().as_millis() as i64;
        if due > now {
            std::thread::sleep(Duration::from_millis((due - now) as u64));
        }
        match resume(id, phase) {
            Step::Done => {}
            Step::Failed(reason) => return Err(reason),
            Step::Wait(ms) => {
                if ms < 0 || ms > 2_147_483_647 {
                    return Err("invalid timer duration".to_string());
                }
                let wake = epoch.elapsed().as_millis() as i64 + ms;
                pq.push(Reverse((wake, seq, id, phase + 1)));
                seq += 1;
            }
        }
    }
    Ok(())
}

fn bench_phase6() -> i64 {
    let mut acc = 0i64;
    for r in 0..40i64 {
        let res = run_event_loop(32, |id, phase| {
            acc = mix(mix(mix(acc, r), id), phase);
            let target = 4 + (id % 5);
            if phase < target { Step::Wait(0) } else { Step::Done }
        });
        acc = mix(acc, if res.is_ok() { 1 } else { 0 });
    }
    for r in 0..40i64 {
        let stop_id = (r % 19) + 3;
        let reason = format!("halt_{r}");
        let res = run_event_loop(24, |id, phase| {
            acc = mix(mix(mix(acc, r), id), phase);
            if id == stop_id && phase == 2 {
                Step::Failed(reason.clone())
            } else if phase < 4 {
                Step::Wait(0)
            } else {
                Step::Done
            }
        });
        let err_str = res.err().unwrap_or_default();
        acc = mix_str(acc, &err_str);
    }
    let neg_err = run_event_loop(-1, |_, _| Step::Done).err().unwrap_or_default();
    let dur_err = run_event_loop(1, |_, _| Step::Wait(-5)).err().unwrap_or_default();
    mix_str(mix_str(acc, &neg_err), &dur_err)
}

fn main() {
    let c1 = bench_phase1();
    let c2 = bench_phase2();
    let c3 = bench_phase3();
    let c4 = bench_phase4();
    let c5 = bench_phase5();
    let c6 = bench_phase6();
    let total = mix(mix(mix(mix(mix(mix(0, c1), c2), c3), c4), c5), c6);
    println!("http_router_event_loop={total}");
}
