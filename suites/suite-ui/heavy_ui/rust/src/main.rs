use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

fn parse_ansi_actions(raw: &str) -> i64 {
    let bytes = raw.as_bytes();
    let mut i = 0;
    let mut actions = 0_i64;
    while i < bytes.len() {
        if bytes[i] == 0x1b && i + 1 < bytes.len() && bytes[i + 1] == b'[' {
            i += 2;
            while i < bytes.len() && !(0x40..=0x7e).contains(&bytes[i]) {
                i += 1;
            }
            if i < bytes.len() {
                i += 1;
            }
            actions += 1;
        } else {
            actions += 1;
            i += 1;
        }
    }
    actions
}

fn inline_diff_segments(a: &str, b: &str) -> i64 {
    let ab = a.as_bytes();
    let bb = b.as_bytes();
    let mut pref = 0;
    while pref < ab.len() && pref < bb.len() && ab[pref] == bb[pref] {
        pref += 1;
    }
    let mut suff = 0;
    while suff < ab.len() - pref
        && suff < bb.len() - pref
        && ab[ab.len() - 1 - suff] == bb[bb.len() - 1 - suff]
    {
        suff += 1;
    }
    let left_segs = (i64::from(pref > 0)) + i64::from(pref + suff < ab.len()) + i64::from(suff > 0);
    let right_segs =
        (i64::from(pref > 0)) + i64::from(pref + suff < bb.len()) + i64::from(suff > 0);
    left_segs + right_segs
}

fn main() {
    let ansi = black_box("\x1b[32mPASS\x1b[0m benchmark line output 0123456789\r\n");
    let a = black_box("let result = computeValue alpha beta gamma");
    let b = black_box("let result = computeValue alpha delta gamma");
    let mut c1 = 0_i64;
    for _ in 0..10_000_usize {
        c1 = (c1 * 131 + parse_ansi_actions(ansi)) % MOD;
    }
    let mut c2 = 0_i64;
    for _ in 0..5_000_usize {
        c2 = (c2 * 131 + inline_diff_segments(a, b)) % MOD;
    }
    let total = (c1 + c2) % MOD;
    println!("heavy_ui_plot_editor_term={total}");
}
