use globset::GlobBuilder;
use memchr::{memchr, memchr_iter, memmem};
use regex::{Regex, RegexBuilder};
use std::hint::black_box;
use unicode_normalization::UnicodeNormalization;
use unicode_segmentation::UnicodeSegmentation;
use unicode_width::UnicodeWidthChar;

const MOD: i64 = 1_000_000_000_039;

fn mod_norm(x: i64) -> i64 {
    let r = x % MOD;
    if r < 0 { r + MOD } else { r }
}

fn hash_bytes(bs: &[u8], mut acc: i64) -> i64 {
    for &b in bs {
        acc = mod_norm(acc * 131 + i64::from(b));
    }
    acc
}

fn is_unicode_ws(c: char) -> bool {
    c.is_whitespace()
}

fn is_cjk(cp: u32) -> bool {
    (11904..=12031).contains(&cp)
        || (12288..=12351).contains(&cp)
        || (12352..=12447).contains(&cp)
        || (12448..=12543).contains(&cp)
        || (12544..=12591).contains(&cp)
        || (12592..=12687).contains(&cp)
        || (12688..=12799).contains(&cp)
        || (12800..=13311).contains(&cp)
        || (13312..=19903).contains(&cp)
        || (19968..=40959).contains(&cp)
        || (44032..=55203).contains(&cp)
        || (63744..=64255).contains(&cp)
        || (65072..=65103).contains(&cp)
        || (131072..=196607).contains(&cp)
        || (196608..=262143).contains(&cp)
}

fn is_ucd_letter(cp: u32) -> bool {
    char::from_u32(cp).is_some_and(char::is_alphabetic)
}

fn is_ucd_digit(cp: u32) -> bool {
    char::from_u32(cp).is_some_and(|c| c.is_ascii_digit())
}

fn str_loop(raw: &str, n: usize) -> i64 {
    let mut acc = 0_i64;
    for i in (1..=n).rev() {
        let trimmed = raw.trim_matches(is_unicode_ws);
        let lower = trimmed.to_ascii_lowercase();
        let upper = trimmed.to_ascii_uppercase();
        let idx = lower.find("api").map(|v| v as i64).unwrap_or(-1);
        let has = if upper.contains("READY") { 1_i64 } else { 0_i64 };
        let rep1 = lower.replacen("alpha", "omega", 1);
        let rep_all = rep1.replace(':', "-");
        let parts: Vec<&str> = rep_all.split(',').collect();
        let joined = parts.join("|");
        let delta = idx * 31 + has * 7 + (parts.len() as i64) * 13 + (joined.len() as i64);
        acc = mod_norm(acc * 131 + delta);
        if i == 1 {
            acc = hash_bytes(joined.as_bytes(), acc);
        }
    }
    acc
}

fn unicode_display_width(s: &str) -> i64 {
    let mut total = 0_i64;
    for g in s.graphemes(true) {
        let mut w = 0_i64;
        for c in g.chars() {
            let cw = c.width().unwrap_or(0) as i64;
            if cw > w {
                w = cw;
            }
        }
        total += w;
    }
    total
}

fn unicode_loop(sample: &str, n: usize) -> i64 {
    let mut acc = 0_i64;
    for i in (1..=n).rev() {
        let trimmed = sample.trim_matches(is_unicode_ws);
        let cps: Vec<char> = trimmed.chars().collect();
        let reencoded: String = cps.iter().collect();
        let nfd: String = reencoded.nfd().collect();
        let nfc: String = nfd.nfc().collect();
        let gcnt = nfc.graphemes(true).count() as i64;
        let dw = unicode_display_width(&nfc);
        let mut letters = 0_i64;
        let mut digits = 0_i64;
        let mut cjk = 0_i64;
        for &ch in &cps {
            let cp = ch as u32;
            if is_ucd_letter(cp) {
                letters += 1;
            }
            if is_ucd_digit(cp) {
                digits += 1;
            }
            if is_cjk(cp) {
                cjk += 1;
            }
        }
        let ucd = letters * 10007 + digits * 131 + cjk;
        acc = mod_norm(
            acc * 131 + (nfd.len() as i64) * 1009 + (nfc.len() as i64) * 131 + gcnt * 17 + dw * 7 + ucd,
        );
        if i == 1 {
            acc = hash_bytes(nfc.as_bytes(), acc);
        }
    }
    acc
}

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

fn regex_ops_loop(
    re_ci: &Regex,
    re_find: &Regex,
    re_cap: &Regex,
    re_num: &Regex,
    line1: &str,
    line2: &str,
    n: usize,
) -> i64 {
    let mut acc = 0_i64;
    for i in (1..=n).rev() {
        let ci_hit = if re_ci.is_match(line1) { 1_i64 } else { 0_i64 };
        let matches: Vec<_> = re_find.find_iter(line1).collect();
        let mut f_hash = matches.len() as i64;
        for m in &matches {
            f_hash = mod_norm(
                f_hash * 31 + (m.start() as i64) * 7 + (m.end() as i64) + (m.as_str().len() as i64),
            );
        }
        let cap_score = match re_cap.captures(line2) {
            None => 0_i64,
            Some(caps) => {
                let g1 = caps.get(1).map(|m| m.as_str().len() as i64).unwrap_or(0);
                let g2 = caps.get(2).map(|m| m.as_str().len() as i64).unwrap_or(0);
                let g3 = caps.get(3).map(|m| m.as_str().len() as i64).unwrap_or(0);
                g1 * 1009 + g2 * 31 + g3
            }
        };
        let rep = re_num.replace_all(line1, "#");
        acc = mod_norm(acc * 131 + ci_hit + f_hash + cap_score + (rep.len() as i64));
        if i == 1 {
            acc = hash_bytes(rep.as_bytes(), acc);
        }
    }
    acc
}

fn is_ignored_rules(
    r_lock: &globset::GlobMatcher,
    r_target: &globset::GlobMatcher,
    r_keep: &globset::GlobMatcher,
    path: &str,
) -> bool {
    let base = path.rsplit('/').next().unwrap_or(path);
    let mut ignored = false;
    if r_lock.is_match(base) {
        ignored = true;
    }
    if r_target.is_match(path) {
        ignored = true;
    }
    if r_keep.is_match(base) {
        ignored = false;
    }
    ignored
}

fn bytes_loop(buf: &[u8], n: usize) -> i64 {
    let finder = memmem::Finder::new(b"status=ready");
    let mut acc = 0_i64;
    for _ in 0..n {
        let nl_count = memchr_iter(b'\n', buf).count() as i64;
        let first_pipe = memchr(b'|', buf).map(|v| v as i64).unwrap_or(-1);
        let ready_off = finder.find(buf).map(|v| v as i64).unwrap_or(-1);
        let mut line_hash = 0_i64;
        let mut pos = 0_usize;
        while pos < buf.len() {
            let nl = memchr(b'\n', &buf[pos..]).map(|o| pos + o).unwrap_or(buf.len());
            let mut end = nl;
            if end > pos && buf[end - 1] == b'\r' {
                end -= 1;
            }
            let line = &buf[pos..end];
            let mut fcnt = 0_i64;
            let mut f3_len = 0_i64;
            for field in line.split(|&b| b == b'|') {
                if fcnt == 3 {
                    f3_len = field.len() as i64;
                }
                fcnt += 1;
            }
            line_hash = mod_norm(line_hash * 31 + fcnt * 7 + f3_len + (line.len() as i64));
            pos = if nl < buf.len() { nl + 1 } else { buf.len() };
        }
        let hdr = if buf.len() >= 10 { 10_i64 } else { 0_i64 };
        let delta = mod_norm(nl_count * 1009 + first_pipe * 31 + ready_off * 7 + hdr + line_hash);
        acc = mod_norm(acc * 131 + delta);
    }
    acc
}

fn main() {
    let s1 = str_loop(
        black_box("  alpha:ready,beta:/api/v1,gamma:ok,alpha:42  "),
        5_000,
    );
    let s2 = unicode_loop(black_box("  café e\u{0301} 東京 ガ 한글 2026  "), 3_000);

    let re1 = Regex::new("status=ready").unwrap();
    let re2 = Regex::new("^[0-9]{4}-[0-9]{2}-[0-9]{2}$").unwrap();
    let re3 = Regex::new("(GET|POST) /api/[a-z]+").unwrap();
    let re4 = Regex::new("東京.駅").unwrap();
    let c1 = regex_loop(&re1, "worker=5 status=ready", "worker=5 status=queued", 20_000);
    let c2 = regex_loop(&re2, "2026-12-22", "2026/12/22", 20_000);
    let c3 = regex_loop(&re3, "09:30 GET /api/orders", "09:30 GET /assets/icon", 20_000);
    let c4 = regex_loop(&re4, "路線 東京東駅 到着", "路線 東京駅 到着", 20_000);
    let re_ci = RegexBuilder::new("status=ready")
        .case_insensitive(true)
        .build()
        .unwrap();
    let re_find = Regex::new("[a-z]+=[0-9]+").unwrap();
    let re_cap = Regex::new("([A-Z]+) (/api/[a-z0-9/]+) ([0-9]{3})").unwrap();
    let re_num = Regex::new("[0-9]+").unwrap();
    let s3a = mod_norm(c1 * 1_000_003 + c2 * 1009 + c3 * 131 + c4 * 31);
    let s3b = regex_ops_loop(
        &re_ci,
        &re_find,
        &re_cap,
        &re_num,
        black_box("worker=5 STATUS=READY code=200 retry=3"),
        black_box("POST /api/v1/orders 201"),
        3_000,
    );

    let g1 = GlobBuilder::new("src/**/*.tky")
        .literal_separator(true)
        .build()
        .unwrap()
        .compile_matcher();
    let g2 = GlobBuilder::new("suites/*/rust/Cargo.toml")
        .literal_separator(true)
        .build()
        .unwrap()
        .compile_matcher();
    let g3 = GlobBuilder::new("docs/?/README.md")
        .literal_separator(true)
        .build()
        .unwrap()
        .compile_matcher();
    let r_lock = GlobBuilder::new("*.lock")
        .literal_separator(true)
        .build()
        .unwrap()
        .compile_matcher();
    let r_target = GlobBuilder::new("target/**")
        .literal_separator(true)
        .build()
        .unwrap()
        .compile_matcher();
    let r_keep = GlobBuilder::new("keep.lock")
        .literal_separator(true)
        .build()
        .unwrap()
        .compile_matcher();
    let mut s4 = 0_i64;
    for _ in 0..5_000_usize {
        let m1 = i64::from(g1.is_match(black_box("src/compiler/mir/lower.tky")));
        let m2 = i64::from(g1.is_match(black_box("src/compiler/mir/lower.rs")));
        let m3 = i64::from(g2.is_match(black_box("suites/suite-std/rust/Cargo.toml")));
        let m4 = i64::from(g2.is_match(black_box("suites/a/b/rust/Cargo.toml")));
        let m5 = i64::from(g3.is_match(black_box("docs/a/README.md")));
        let m6 = i64::from(g3.is_match(black_box("docs/ab/README.md")));
        let i1 = i64::from(is_ignored_rules(&r_lock, &r_target, &r_keep, black_box("build.lock")));
        let i2 = i64::from(is_ignored_rules(&r_lock, &r_target, &r_keep, black_box("keep.lock")));
        let i3 = i64::from(is_ignored_rules(&r_lock, &r_target, &r_keep, black_box("target/release/app")));
        let i4 = i64::from(is_ignored_rules(&r_lock, &r_target, &r_keep, black_box("src/main.tky")));
        let score = m1 + m2 * 2 + m3 * 4 + m4 * 8 + m5 * 16 + m6 * 32 + i1 * 64 + i2 * 128 + i3 * 256 + i4 * 512;
        s4 = mod_norm(s4 + score);
    }

    let mut buf = Vec::with_capacity(4096);
    for i in 0..120_usize {
        let st = if i % 3 == 0 { "ready" } else { "queued" };
        let v = (i * 37 + 13) % 1000;
        buf.extend_from_slice(format!("row|{i}|status={st}|{v}\n").as_bytes());
    }
    let s5 = bytes_loop(black_box(&buf), 300);

    let u32_bytes = 305_419_896_u32.to_be_bytes();
    let s6 = i64::from(u32_bytes[0]) * 16_777_216
        + i64::from(u32_bytes[1]) * 65_536
        + i64::from(u32_bytes[2]) * 256
        + i64::from(u32_bytes[3]);

    let total = mod_norm(s1 + s2 + s3a + s3b + s4 + s5 + s6);
    println!("text_unicode_glob_regex={total}");
}
