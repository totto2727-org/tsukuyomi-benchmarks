use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::HashMap;

const MOD: i64 = 1_000_000_000_039;
const CODE_METHOD_NOT_FOUND: i64 = -32601;
const CODE_INVALID_PARAMS: i64 = -32602;
const CODE_UNAUTHORIZED: i64 = -32002;

fn norm_mod(x: i64) -> i64 {
    x.rem_euclid(MOD)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct JsonRpcErrorObj {
    code: i64,
    message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    data: Option<Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct JsonRpcMessage {
    jsonrpc: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    id: Option<Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    method: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    params: Option<Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    result: Option<Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    error: Option<JsonRpcErrorObj>,
}

struct FrameDecoder {
    buf: Vec<u8>,
    content_len: Option<usize>,
}

impl FrameDecoder {
    fn new() -> Self {
        Self {
            buf: Vec::new(),
            content_len: None,
        }
    }

    fn feed_messages(&mut self, chunk: &[u8]) -> Vec<JsonRpcMessage> {
        self.buf.extend_from_slice(chunk);
        let mut out = Vec::new();
        loop {
            if self.content_len.is_none() {
                if let Some(pos) = self.buf.windows(4).position(|w| w == b"\r\n\r\n") {
                    let header = std::str::from_utf8(&self.buf[..pos]).unwrap_or("");
                    let mut len_opt = None;
                    for line in header.split("\r\n") {
                        if let Some(rest) = line.strip_prefix("Content-Length:") {
                            len_opt = rest.trim().parse::<usize>().ok();
                        }
                    }
                    self.buf.drain(..pos + 4);
                    self.content_len = Some(len_opt.expect("Content-Length header"));
                } else {
                    break;
                }
            }
            if let Some(clen) = self.content_len {
                if self.buf.len() >= clen {
                    let body: Vec<u8> = self.buf.drain(..clen).collect();
                    self.content_len = None;
                    let msg: JsonRpcMessage = serde_json::from_slice(&body).expect("jsonrpc parse");
                    out.push(msg);
                } else {
                    break;
                }
            }
        }
        out
    }

    fn finish(&self) {
        assert!(self.buf.is_empty() && self.content_len.is_none());
    }
}

fn encode_frame(msg: &JsonRpcMessage) -> String {
    let body = serde_json::to_string(msg).unwrap();
    format!("Content-Length: {}\r\n\r\n{body}", body.len())
}

fn dispatch_jsonrpc(msg: &JsonRpcMessage) -> Option<JsonRpcMessage> {
    let method = msg.method.as_deref()?;
    let id = msg.id.clone()?;
    match method {
        "math.score" => {
            if let Some(p) = &msg.params {
                let a = p.get("a").and_then(Value::as_i64).unwrap_or(0);
                let b = p.get("b").and_then(Value::as_i64).unwrap_or(0);
                Some(JsonRpcMessage {
                    jsonrpc: "2.0".into(),
                    id: Some(id),
                    method: None,
                    params: None,
                    result: Some(json!((a * 131 + b * 17 + 7) % 1_000_003)),
                    error: None,
                })
            } else {
                Some(JsonRpcMessage {
                    jsonrpc: "2.0".into(),
                    id: Some(id),
                    method: None,
                    params: None,
                    result: None,
                    error: Some(JsonRpcErrorObj {
                        code: CODE_INVALID_PARAMS,
                        message: "missing params".into(),
                        data: None,
                    }),
                })
            }
        }
        "text.digest" => {
            if let Some(p) = &msg.params {
                let tag = p.get("tag").and_then(Value::as_str).unwrap_or("");
                let seed = p.get("seed").and_then(Value::as_i64).unwrap_or(0);
                Some(JsonRpcMessage {
                    jsonrpc: "2.0".into(),
                    id: Some(id),
                    method: None,
                    params: None,
                    result: Some(json!(((tag.len() as i64) * 97 + seed * 31 + 13) % 1_000_003)),
                    error: None,
                })
            } else {
                Some(JsonRpcMessage {
                    jsonrpc: "2.0".into(),
                    id: Some(id),
                    method: None,
                    params: None,
                    result: None,
                    error: Some(JsonRpcErrorObj {
                        code: CODE_INVALID_PARAMS,
                        message: "missing params".into(),
                        data: None,
                    }),
                })
            }
        }
        _ => Some(JsonRpcMessage {
            jsonrpc: "2.0".into(),
            id: Some(id),
            method: None,
            params: None,
            result: None,
            error: Some(JsonRpcErrorObj {
                code: CODE_METHOD_NOT_FOUND,
                message: format!("method not found: {method}"),
                data: None,
            }),
        }),
    }
}

fn bench_phase1() -> i64 {
    let mut wire = String::with_capacity(131_072);
    for i in 0..1000_i64 {
        let msg = if i % 25 == 24 {
            JsonRpcMessage {
                jsonrpc: "2.0".into(),
                id: Some(json!(i + 1)),
                method: Some("unknown.op".into()),
                params: None,
                result: None,
                error: None,
            }
        } else if i % 2 == 0 {
            let a = (i * 37 + 13) % 10_007;
            let b = (i * 19 + 5) % 10_007;
            JsonRpcMessage {
                jsonrpc: "2.0".into(),
                id: Some(json!(i + 1)),
                method: Some("math.score".into()),
                params: Some(json!({ "a": a, "b": b })),
                result: None,
                error: None,
            }
        } else {
            let tag = format!("item_{}", i % 97);
            let seed = (i * 23 + 11) % 10_007;
            JsonRpcMessage {
                jsonrpc: "2.0".into(),
                id: Some(json!(i + 1)),
                method: Some("text.digest".into()),
                params: Some(json!({ "tag": tag, "seed": seed })),
                result: None,
                error: None,
            }
        };
        wire.push_str(&encode_frame(&msg));
    }
    for j in 0..200_i64 {
        let delta = (j * 7 + 3) % 100;
        let msg = JsonRpcMessage {
            jsonrpc: "2.0".into(),
            id: None,
            method: Some("metrics.tick".into()),
            params: Some(json!({ "delta": delta })),
            result: None,
            error: None,
        };
        wire.push_str(&encode_frame(&msg));
    }

    let mut dec = FrameDecoder::new();
    let mut pending: HashMap<String, String> = HashMap::new();
    let mut acc = 0_i64;
    let mut count = 0_usize;
    for chunk in wire.as_bytes().chunks(53) {
        let msgs = dec.feed_messages(chunk);
        for msg in msgs {
            if let Some(id_val) = &msg.id {
                let id_int = id_val.as_i64().unwrap_or(0);
                let key = format!("i:{id_int}");
                let method = msg.method.clone().unwrap_or_default();
                pending.insert(key.clone(), method);
                if let Some(resp) = dispatch_jsonrpc(&msg) {
                    let method_name = pending.remove(&key).unwrap_or_default();
                    let resp_wire = serde_json::to_string(&resp).unwrap();
                    let round: JsonRpcMessage = serde_json::from_str(&resp_wire).unwrap();
                    let val_or_code = if let Some(r) = round.result {
                        r.as_i64().unwrap_or(0)
                    } else if let Some(e) = round.error {
                        e.code
                    } else {
                        0
                    };
                    let step1 = (acc * 131 + id_int) % MOD;
                    acc = (step1 * 131 + norm_mod(val_or_code) + (method_name.len() as i64)) % MOD;
                }
            } else if let Some(m) = &msg.method {
                acc = (acc * 131 + (m.len() as i64) + 1) % MOD;
            }
            count += 1;
        }
    }
    dec.finish();
    let ok_flag = i64::from(pending.is_empty() && count == 1200);
    (acc * 131 + ok_flag) % MOD
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct RpcRequest {
    id: String,
    tag: String,
    payload: Value,
    headers: HashMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct RpcErrorInfo {
    kind: String,
    code: i64,
    message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
enum RpcOutcome {
    RpcSuccess(Value),
    RpcFailure(RpcErrorInfo),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct RpcResponse {
    id: String,
    outcome: RpcOutcome,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct RpcBatchRequest {
    requests: Vec<RpcRequest>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct RpcBatchResponse {
    responses: Vec<RpcResponse>,
}

struct Telemetry {
    spans: Vec<(String, String)>,
    counters: HashMap<String, i64>,
}

impl Telemetry {
    fn new() -> Self {
        Self {
            spans: Vec::new(),
            counters: HashMap::new(),
        }
    }

    fn dispatch_one(&mut self, req: &RpcRequest) -> RpcResponse {
        let auth_ok = req
            .headers
            .get("Authorization")
            .and_then(|v| v.strip_prefix("Bearer "))
            == Some("bench-tok-42");
        let resp = if !auth_ok {
            RpcResponse {
                id: req.id.clone(),
                outcome: RpcOutcome::RpcFailure(RpcErrorInfo {
                    kind: "Unauthorized".into(),
                    code: CODE_UNAUTHORIZED,
                    message: "unauthorized".into(),
                }),
            }
        } else {
            match req.tag.as_str() {
                "order.price" => {
                    let nums = req.payload.as_array().unwrap();
                    let v = (nums[0].as_i64().unwrap() * nums[1].as_i64().unwrap()
                        + nums[2].as_i64().unwrap())
                        % 1_000_003;
                    RpcResponse {
                        id: req.id.clone(),
                        outcome: RpcOutcome::RpcSuccess(json!(v)),
                    }
                }
                "order.check" => {
                    let s = req.payload.as_str().unwrap();
                    let v = ((s.len() as i64) * 131 + 17) % 1_000_003;
                    RpcResponse {
                        id: req.id.clone(),
                        outcome: RpcOutcome::RpcSuccess(json!(v)),
                    }
                }
                _ => RpcResponse {
                    id: req.id.clone(),
                    outcome: RpcOutcome::RpcFailure(RpcErrorInfo {
                        kind: "MethodNotFound".into(),
                        code: CODE_METHOD_NOT_FOUND,
                        message: format!("unknown RPC method: {}", req.tag),
                    }),
                },
            }
        };
        let status = match &resp.outcome {
            RpcOutcome::RpcSuccess(_) => "ok",
            RpcOutcome::RpcFailure(_) => "error",
        };
        self.spans.push((format!("svc/{}", req.tag), status.into()));
        *self
            .counters
            .entry(format!("rpc_calls_total:{status}"))
            .or_insert(0) += 1;
        resp
    }

    fn dispatch_batch(&mut self, batch: &RpcBatchRequest) -> RpcBatchResponse {
        let mut responses = Vec::with_capacity(batch.requests.len());
        for req in &batch.requests {
            responses.push(self.dispatch_one(req));
        }
        RpcBatchResponse { responses }
    }
}

fn extract_rpc_val(resp: &RpcResponse) -> i64 {
    match &resp.outcome {
        RpcOutcome::RpcSuccess(v) => v.as_i64().unwrap_or(0),
        RpcOutcome::RpcFailure(info) => info.code,
    }
}

fn make_rpc_req(idx: i64, auth_hdr: &HashMap<String, String>) -> RpcRequest {
    let headers = if idx % 10 == 9 {
        HashMap::new()
    } else {
        auth_hdr.clone()
    };
    if idx % 2 == 0 {
        RpcRequest {
            id: format!("u-{idx}"),
            tag: "order.price".into(),
            payload: json!([(idx * 13 + 7) % 997, (idx * 17 + 3) % 997, idx % 97]),
            headers,
        }
    } else {
        RpcRequest {
            id: format!("u-{idx}"),
            tag: "order.check".into(),
            payload: json!(format!("ord_{}", idx % 199)),
            headers,
        }
    }
}

fn bench_phase2() -> (i64, i64) {
    let mut tel = Telemetry::new();
    let mut auth_hdr = HashMap::new();
    auth_hdr.insert("Authorization".into(), "Bearer bench-tok-42".into());

    let mut c2a = 0_i64;
    for i in 0..500_i64 {
        let req = make_rpc_req(i, &auth_hdr);
        let wire_req = serde_json::to_string(&req).unwrap();
        let dec_req: RpcRequest = serde_json::from_str(&wire_req).unwrap();
        let resp = tel.dispatch_one(&dec_req);
        let wire_resp = serde_json::to_string(&resp).unwrap();
        let dec_resp: RpcResponse = serde_json::from_str(&wire_resp).unwrap();
        let v = extract_rpc_val(&dec_resp);
        c2a = (c2a * 131 + norm_mod(v) + (i + 1)) % MOD;
    }

    let mut c2b_raw = 0_i64;
    for b in 0..50_i64 {
        let mut reqs = Vec::with_capacity(10);
        for k in 0..10_i64 {
            let idx = b * 10 + k;
            let req = if k == 9 {
                RpcRequest {
                    id: format!("b-{idx}"),
                    tag: "missing.op".into(),
                    payload: Value::Null,
                    headers: auth_hdr.clone(),
                }
            } else if idx % 2 == 0 {
                RpcRequest {
                    id: format!("b-{idx}"),
                    tag: "order.price".into(),
                    payload: json!([(idx * 13 + 7) % 997, (idx * 17 + 3) % 997, idx % 97]),
                    headers: auth_hdr.clone(),
                }
            } else {
                RpcRequest {
                    id: format!("b-{idx}"),
                    tag: "order.check".into(),
                    payload: json!(format!("ord_{}", idx % 199)),
                    headers: auth_hdr.clone(),
                }
            };
            reqs.push(req);
        }
        let batch_req = RpcBatchRequest { requests: reqs };
        let wire_req = serde_json::to_string(&batch_req).unwrap();
        let dec_req: RpcBatchRequest = serde_json::from_str(&wire_req).unwrap();
        let batch_resp = tel.dispatch_batch(&dec_req);
        let wire_resp = serde_json::to_string(&batch_resp).unwrap();
        let dec_resp: RpcBatchResponse = serde_json::from_str(&wire_resp).unwrap();
        for resp in &dec_resp.responses {
            c2b_raw = (c2b_raw * 131 + norm_mod(extract_rpc_val(resp))) % MOD;
        }
    }

    let span_count = tel.spans.len() as i64;
    let c2b = (c2b_raw * 131 + span_count) % MOD;
    (c2a, c2b)
}

fn main() {
    let c1 = bench_phase1();
    let (c2a, c2b) = bench_phase2();
    let total = ((c1 * 131 + c2a) % MOD * 131 + c2b) % MOD;
    println!("jsonrpc_rpc_dispatch={total}");
}
