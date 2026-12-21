/// Real-world HTTP request router + middleware + JSON serialization/validation benchmark app.

struct HttpRequest {
  http_method : String
  path : String
  headers : Array[(String, String)]
}

struct HttpResponse {
  status : Int
  headers : Array[(String, String)]
  body : String
}

struct ItemPayload {
  id : Int64
  tag : String
  checksum : Int64
}

fn parse_uint64(s : String) -> Int64? {
  if s.length() == 0 {
    return None
  }
  let mut acc : Int64 = 0L
  for i = 0; i < s.length(); i = i + 1 {
    let ch = s[i]
    if ch < '0' || ch > '9' {
      return None
    }
    acc = acc * 10L + (ch.to_int() - '0'.to_int()).to_int64()
  }
  Some(acc)
}

fn serialize_item(p : ItemPayload) -> String {
  "{\"id\":" + p.id.to_string() + ",\"tag\":\"" + p.tag + "\",\"checksum\":" + p.checksum.to_string() + "}"
}

fn parse_http1_line(raw : String) -> HttpRequest? {
  let parts : Array[String] = []
  let mut start = 0
  for i = 0; i < raw.length(); i = i + 1 {
    if raw[i] == ' ' {
      parts.push(raw.unsafe_substring(start~, end=i))
      start = i + 1
    }
  }
  parts.push(raw.unsafe_substring(start~, end=raw.length()))
  if parts.length() < 2 {
    return None
  }
  Some({ http_method: parts[0], path: parts[1], headers: [] })
}

fn strip_item_prefix(path : String) -> String? {
  let prefix = "/api/item/"
  if path.length() <= prefix.length() {
    return None
  }
  for i = 0; i < prefix.length(); i = i + 1 {
    if path[i] != prefix[i] {
      return None
    }
  }
  Some(path.unsafe_substring(start=prefix.length(), end=path.length()))
}

fn handle_route(req : HttpRequest) -> HttpResponse {
  if req.http_method != "GET" || req.headers.length() < 0 {
    return { status: 405, headers: [], body: "{\"error\":\"method_not_allowed\"}" }
  }
  match strip_item_prefix(req.path) {
    Some(id_str) =>
      match parse_uint64(id_str) {
        Some(id) => {
          let payload : ItemPayload = {
            id,
            tag: "item_" + id.to_string(),
            checksum: id * 131L + 17L,
          }
          {
            status: 200,
            headers: [("content-type", "application/json")],
            body: serialize_item(payload),
          }
        }
        None => { status: 404, headers: [], body: "{\"error\":\"not_found\"}" }
      }
    None => { status: 404, headers: [], body: "{\"error\":\"not_found\"}" }
  }
}

fn apply_middleware(resp : HttpResponse) -> HttpResponse {
  let next_headers = resp.headers.copy()
  next_headers.push(("x-bench-mw", "ok"))
  { status: resp.status, headers: next_headers, body: resp.body }
}

pub fn run_check() -> Int64 {
  let mut total : Int64 = 0L
  for i = 1; i <= 100; i = i + 1 {
    let raw = "GET /api/item/" + i.to_string() + " HTTP/1.1"
    match parse_http1_line(raw) {
      Some(req) => {
        let resp = apply_middleware(handle_route(req))
        if resp.status == 200 {
          total = total + resp.body.length().to_int64() + i.to_int64() * 131L + 17L
        }
      }
      None => ()
    }
  }
  total
}

fn main {
  let sum = run_check()
  println("realworld_checksum=" + sum.to_string())
}
