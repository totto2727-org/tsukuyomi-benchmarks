use base64::Engine;
use base64::engine::general_purpose::STANDARD;
use quick_xml::Reader;
use quick_xml::events::Event;
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

fn hex_encode(bytes: &[u8]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = String::with_capacity(bytes.len() * 2);
    for &b in bytes {
        out.push(HEX[(b >> 4) as usize] as char);
        out.push(HEX[(b & 0x0f) as usize] as char);
    }
    out
}

fn main() {
    let j = black_box(
        r#"{"id":25,"name":"pikachu","types":["electric"],"stats":{"hp":35,"atk":55,"def":40,"spd":90}}"#,
    );
    let x = black_box(
        r#"<root><item id="1"><name>alpha</name><val>42</val></item><item id="2"><name>beta</name><val>99</val></item></root>"#,
    );
    let t = black_box("[package]\nname = \"demo\"\nversion = \"1.0.0\"\nedition = 2026\n");
    let payload = black_box("tsukuyomi-benchmark-payload-0123456789abcdef");

    let mut s1 = 0_i64;
    for _ in 0..10_000_usize {
        let v: serde_json::Value = serde_json::from_str(j).unwrap();
        let s = serde_json::to_string(&v).unwrap();
        s1 = (s1 * 131 + (s.len() as i64)) % MOD;
    }
    let mut s2 = 0_i64;
    for _ in 0..20_000_usize {
        let b64 = STANDARD.encode(payload.as_bytes());
        let hex = hex_encode(payload.as_bytes());
        s2 = (s2 * 131 + (b64.len() as i64) + (hex.len() as i64)) % MOD;
    }
    let mut s3 = 0_i64;
    for _ in 0..5_000_usize {
        let mut r = Reader::from_str(x);
        let mut count = 0_i64;
        loop {
            match r.read_event() {
                Ok(Event::Eof) => break,
                Ok(_) => count += 1,
                Err(_) => break,
            }
        }
        s3 = (s3 * 131 + count) % MOD;
    }
    let mut s4 = 0_i64;
    for _ in 0..5_000_usize {
        let ok = if t.parse::<toml::Value>().is_ok() {
            1_i64
        } else {
            0_i64
        };
        s4 = (s4 * 131 + ok) % MOD;
    }
    let total = (s1 + s2 + s3 + s4) % MOD;
    println!("serde_schema_formats={total}");
}
