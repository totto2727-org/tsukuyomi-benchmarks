use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

fn escape_xml(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(ch),
        }
    }
    out
}

fn is_safe_local_ref(raw: &str) -> bool {
    raw.starts_with('#')
        && raw.len() > 1
        && raw[1..]
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
}

fn main() {
    let raw = black_box(r#"<svg viewBox="0 0 100 100"><text>alpha & beta <gamma></text></svg>"#);
    let mut acc = 0_i64;
    for _ in 0..50_000_usize {
        let esc = escape_xml(raw);
        let ok = i64::from(is_safe_local_ref("#grad1"));
        acc = (acc * 131 + (esc.len() as i64) + ok) % MOD;
    }
    println!("media_svg_canvas={acc}");
}
