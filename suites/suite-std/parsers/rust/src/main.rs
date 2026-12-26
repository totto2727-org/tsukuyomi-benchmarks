use percent_encoding::{AsciiSet, NON_ALPHANUMERIC, utf8_percent_encode};
use std::hint::black_box;
use std::str::FromStr;
use uuid::Uuid;

const MOD: i64 = 1_000_000_000_039;
const RFC3986_UNRESERVED: &AsciiSet = &NON_ALPHANUMERIC
    .remove(b'-')
    .remove(b'.')
    .remove(b'_')
    .remove(b'~');

fn main() {
    let raw_uuid = black_box("550e8400-e29b-41d4-a716-446655440000");
    let raw_url = black_box("https://example.com/api/v1/search?q=tsukuyomi lang&page=2");
    let base = black_box(1_766_707_200_000_i64);

    let mut p1 = 0_i64;
    for _ in 0..50_000_usize {
        let ok = Uuid::from_str(raw_uuid)
            .map(|u| u.to_string().len() as i64)
            .unwrap_or(0);
        p1 = (p1 * 131 + ok) % MOD;
    }
    let mut p2 = 0_i64;
    for _ in 0..50_000_usize {
        let enc = utf8_percent_encode(raw_url, RFC3986_UNRESERVED).to_string();
        p2 = (p2 * 131 + (enc.len() as i64)) % MOD;
    }
    let mut p3 = 0_i64;
    for n in (1..=50_000_i64).rev() {
        let dt_ms = base + n + 42_000;
        p3 = (p3 * 131 + (dt_ms % 1_000_003)) % MOD;
    }
    let total = (p1 + p2 + p3) % MOD;
    println!("value_parsers={total}");
}
