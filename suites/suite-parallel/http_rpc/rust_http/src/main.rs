use std::convert::Infallible;
use std::fs;
use std::io::BufReader;
use std::net::SocketAddr;
use std::sync::Arc;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, Instant};

use bytes::Bytes;
use http::{HeaderValue, Request, Response, StatusCode, Version};
use http_body_util::Full;
use hyper::body::Incoming;
use hyper::server::conn::{http1, http2};
use hyper::service::service_fn;
use hyper_util::rt::{TokioExecutor, TokioIo};
use serde::{Deserialize, Serialize};
use tokio::net::TcpListener;
use tokio_rustls::TlsAcceptor;

#[derive(Debug, Serialize, Deserialize)]
struct ItemPayload {
    id: u64,
    tag: String,
    checksum: u64,
}

#[derive(Debug, Serialize)]
struct ServerStats {
    accepted_connections: u64,
    total_requests: u64,
    h1_requests: u64,
    h2_requests: u64,
}

struct SharedStats {
    accepted_connections: AtomicU64,
    total_requests: AtomicU64,
    h1_requests: AtomicU64,
    h2_requests: AtomicU64,
}

fn parse_arg(args: &[String], flag: &str, default: &str) -> String {
    args.windows(2)
        .find(|w| w[0] == flag)
        .map(|w| w[1].clone())
        .unwrap_or_else(|| default.to_owned())
}

fn handle_request(req: Request<Incoming>, stats: Arc<SharedStats>) -> Response<Full<Bytes>> {
    let path = req.uri().path();
    if path == "/__stats" {
        let body = serde_json::to_string(&ServerStats {
            accepted_connections: stats.accepted_connections.load(Ordering::Relaxed),
            total_requests: stats.total_requests.load(Ordering::Relaxed),
            h1_requests: stats.h1_requests.load(Ordering::Relaxed),
            h2_requests: stats.h2_requests.load(Ordering::Relaxed),
        })
        .unwrap_or_default();
        return Response::builder()
            .status(StatusCode::OK)
            .header("content-type", "application/json")
            .body(Full::new(Bytes::from(body)))
            .expect("stats response");
    }

    stats.total_requests.fetch_add(1, Ordering::Relaxed);
    if req.version() == Version::HTTP_2 {
        stats.h2_requests.fetch_add(1, Ordering::Relaxed);
    } else {
        stats.h1_requests.fetch_add(1, Ordering::Relaxed);
    }

    // Path routing + middleware equivalent
    if let Some(id_str) = path.strip_prefix("/api/item/")
        && let Ok(id) = id_str.parse::<u64>()
    {
        let payload = ItemPayload {
            id,
            tag: format!("item_{id}"),
            checksum: id * 131 + 17,
        };
        let body = serde_json::to_string(&payload).unwrap_or_default();
        let mut resp = Response::builder()
            .status(StatusCode::OK)
            .header("content-type", "application/json")
            .body(Full::new(Bytes::from(body)))
            .expect("item response");
        resp.headers_mut()
            .insert("x-bench-mw", HeaderValue::from_static("ok"));
        return resp;
    }

    Response::builder()
        .status(StatusCode::NOT_FOUND)
        .header("x-bench-mw", "ok")
        .body(Full::new(Bytes::from_static(b"{\"error\":\"not_found\"}")))
        .expect("404 response")
}

fn load_tls_acceptor(cert_path: &str, key_path: &str) -> TlsAcceptor {
    let cert_file = fs::File::open(cert_path).expect("open cert");
    let mut cert_reader = BufReader::new(cert_file);
    let certs: Vec<_> = rustls_pemfile::certs(&mut cert_reader)
        .collect::<Result<Vec<_>, _>>()
        .expect("parse certs");
    let key_file = fs::File::open(key_path).expect("open key");
    let mut key_reader = BufReader::new(key_file);
    let key = rustls_pemfile::private_key(&mut key_reader)
        .expect("read key")
        .expect("missing private key");
    let mut cfg = rustls::ServerConfig::builder()
        .with_no_client_auth()
        .with_single_cert(certs, key)
        .expect("build tls server config");
    cfg.alpn_protocols = vec![b"h2".to_vec(), b"http/1.1".to_vec()];
    TlsAcceptor::from(Arc::new(cfg))
}

async fn run_server(proto: &str, cert_path: &str, key_path: &str) {
    let addr: SocketAddr = "127.0.0.1:0".parse().expect("addr");
    let listener = TcpListener::bind(addr).await.expect("bind");
    let bound = listener.local_addr().expect("local_addr");
    let is_h2 = proto == "h2";
    let acceptor = if is_h2 {
        Some(load_tls_acceptor(cert_path, key_path))
    } else {
        None
    };
    let scheme = if is_h2 { "https" } else { "http" };
    println!("READY url={scheme}://127.0.0.1:{}", bound.port());

    let stats = Arc::new(SharedStats {
        accepted_connections: AtomicU64::new(0),
        total_requests: AtomicU64::new(0),
        h1_requests: AtomicU64::new(0),
        h2_requests: AtomicU64::new(0),
    });

    loop {
        let Ok((stream, _)) = listener.accept().await else {
            continue;
        };
        let _ = stream.set_nodelay(true);
        stats.accepted_connections.fetch_add(1, Ordering::Relaxed);
        let stats_c = Arc::clone(&stats);
        let acceptor_c = acceptor.clone();
        tokio::spawn(async move {
            if let Some(acc) = acceptor_c {
                let Ok(tls) = acc.accept(stream).await else {
                    return;
                };
                let alpn_h2 = tls.get_ref().1.alpn_protocol().is_some_and(|p| p == b"h2");
                let io = TokioIo::new(tls);
                let svc = service_fn(move |req| {
                    let s = Arc::clone(&stats_c);
                    async move { Ok::<_, Infallible>(handle_request(req, s)) }
                });
                if alpn_h2 {
                    let _ = http2::Builder::new(TokioExecutor::new())
                        .max_concurrent_streams(256)
                        .serve_connection(io, svc)
                        .await;
                } else {
                    let _ = http1::Builder::new()
                        .keep_alive(true)
                        .serve_connection(io, svc)
                        .await;
                }
            } else {
                let io = TokioIo::new(stream);
                let svc = service_fn(move |req| {
                    let s = Arc::clone(&stats_c);
                    async move { Ok::<_, Infallible>(handle_request(req, s)) }
                });
                let _ = http1::Builder::new()
                    .keep_alive(true)
                    .serve_connection(io, svc)
                    .await;
            }
        });
    }
}

fn percentile(sorted: &[f64], p: f64) -> f64 {
    if sorted.is_empty() {
        return 0.0;
    }
    let idx = ((sorted.len() as f64) * p).ceil() as usize;
    let clamped = idx.saturating_sub(1).min(sorted.len() - 1);
    sorted[clamped]
}

async fn run_client(
    proto: &str,
    base_url: &str,
    ca_path: &str,
    concurrency: usize,
    total_requests: usize,
) {
    let mut builder = reqwest::Client::builder()
        .pool_max_idle_per_host(concurrency.max(32))
        .timeout(Duration::from_secs(15))
        .no_proxy();
    if proto == "h2" {
        let ca_pem = fs::read(ca_path).expect("read ca pem");
        let cert = reqwest::Certificate::from_pem(&ca_pem).expect("parse ca pem");
        builder = builder
            .add_root_certificate(cert)
            .http2_adaptive_window(true);
    } else {
        builder = builder.http1_only();
    }
    let client = builder.build().expect("build reqwest client");

    let base = Arc::new(base_url.trim_end_matches('/').to_owned());
    let counter = Arc::new(AtomicU64::new(0));
    let errors = Arc::new(AtomicU64::new(0));
    let h2_seen = Arc::new(AtomicU64::new(0));

    let t0 = Instant::now();
    let mut handles = Vec::with_capacity(concurrency);
    for _ in 0..concurrency {
        let c = client.clone();
        let b = Arc::clone(&base);
        let ctr = Arc::clone(&counter);
        let errs = Arc::clone(&errors);
        let h2c = Arc::clone(&h2_seen);
        handles.push(tokio::spawn(async move {
            let mut lats = Vec::new();
            loop {
                let idx = ctr.fetch_add(1, Ordering::Relaxed);
                if (idx as usize) >= total_requests {
                    break;
                }
                let id = (idx % 1000) + 1;
                let url = format!("{b}/api/item/{id}");
                let req_t0 = Instant::now();
                let resp = c.get(&url).send().await;
                let elapsed_ms = req_t0.elapsed().as_secs_f64() * 1000.0;
                match resp {
                    Ok(r) => {
                        let ok_status = r.status() == StatusCode::OK;
                        let ok_mw = r.headers().get("x-bench-mw").and_then(|v| v.to_str().ok())
                            == Some("ok");
                        if r.version() == Version::HTTP_2 {
                            h2c.fetch_add(1, Ordering::Relaxed);
                        }
                        match r.json::<ItemPayload>().await {
                            Ok(p)
                                if ok_status
                                    && ok_mw
                                    && p.id == id
                                    && p.checksum == id * 131 + 17 =>
                            {
                                lats.push(elapsed_ms);
                            }
                            _ => {
                                errs.fetch_add(1, Ordering::Relaxed);
                            }
                        }
                    }
                    Err(_) => {
                        errs.fetch_add(1, Ordering::Relaxed);
                    }
                }
            }
            lats
        }));
    }

    let mut all_lats = Vec::with_capacity(total_requests);
    for h in handles {
        if let Ok(mut part) = h.await {
            all_lats.append(&mut part);
        }
    }
    let total_secs = t0.elapsed().as_secs_f64();
    all_lats.sort_by(|a, b| a.total_cmp(b));

    let err_count = errors.load(Ordering::Relaxed);
    let ok_count = all_lats.len();
    let req_per_sec = if total_secs > 0.0 {
        (ok_count as f64) / total_secs
    } else {
        0.0
    };
    let err_pct = if total_requests > 0 {
        (err_count as f64) * 100.0 / (total_requests as f64)
    } else {
        0.0
    };
    let neg_proto = if h2_seen.load(Ordering::Relaxed) > 0 {
        "HTTP/2"
    } else {
        "HTTP/1.1"
    };

    println!("req_per_sec={req_per_sec:.2}");
    println!("p50_ms={:.3}", percentile(&all_lats, 0.50));
    println!("p95_ms={:.3}", percentile(&all_lats, 0.95));
    println!("p99_ms={:.3}", percentile(&all_lats, 0.99));
    println!("error_rate_pct={err_pct:.2}");
    println!("total_requests={ok_count}");
    println!("negotiated_protocol={neg_proto}");
    println!(
        "checksum_verified={}",
        err_count == 0 && ok_count == total_requests
    );
}

#[tokio::main]
async fn main() {
    let _ = rustls::crypto::ring::default_provider().install_default();
    let args: Vec<String> = std::env::args().collect();
    let mode = parse_arg(&args, "--mode", "server");
    let proto = parse_arg(&args, "--proto", "h1");
    if mode == "server" {
        let cert = parse_arg(&args, "--cert", "");
        let key = parse_arg(&args, "--key", "");
        run_server(&proto, &cert, &key).await;
    } else {
        let url = parse_arg(&args, "--url", "http://127.0.0.1:8080");
        let ca = parse_arg(&args, "--ca", "");
        let concurrency: usize = parse_arg(&args, "--concurrency", "1").parse().unwrap_or(1);
        let requests: usize = parse_arg(&args, "--requests", "400").parse().unwrap_or(400);
        run_client(&proto, &url, &ca, concurrency, requests).await;
    }
}
