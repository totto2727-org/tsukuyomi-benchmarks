use globset::Glob;
use regex::Regex;
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

fn regex_loop(re: &Regex, hit: &str, miss: &str, n: usize) -> i64 {
    let mut acc = 0_i64;
    for _ in 0..n {
        if re.is_match(black_box(hit)) {
            acc += 1;
        }
        if re.is_match(black_box(miss)) {
            acc += 1;
        }
    }
    acc
}

fn main() {
    let re1 = Regex::new("status=ready").unwrap();
    let re2 = Regex::new("^[0-9]{4}-[0-9]{2}-[0-9]{2}$").unwrap();
    let re3 = Regex::new("(GET|POST) /api/[a-z]+").unwrap();
    let re4 = Regex::new("東京.駅").unwrap();
    let c1 = regex_loop(
        &re1,
        "worker=5 status=ready",
        "worker=5 status=queued",
        50_000,
    );
    let c2 = regex_loop(&re2, "2026-12-22", "2026/12/22", 50_000);
    let c3 = regex_loop(
        &re3,
        "09:30 GET /api/orders",
        "09:30 GET /assets/icon",
        50_000,
    );
    let c4 = regex_loop(&re4, "路線 東京東駅 到着", "路線 東京駅 到着", 50_000);

    let g = Glob::new("src/**/*.tky").unwrap().compile_matcher();
    let mut c5 = 0_i64;
    for _ in 0..20_000_usize {
        if g.is_match(black_box("src/compiler/mir/lower.tky")) {
            c5 += 1;
        }
        if g.is_match(black_box("src/compiler/mir/lower.rs")) {
            c5 += 1;
        }
    }
    let total = (c1 * 1_000_003 + c2 * 1009 + c3 * 131 + c4 * 31 + c5) % MOD;
    println!("text_unicode_glob_regex={total}");
}
