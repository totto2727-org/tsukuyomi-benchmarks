use palette::{Hsl, Hsv, IntoColor, Oklch, Srgb};
use pulldown_cmark::{Event as MdEvent, HeadingLevel, Options, Parser as MdParser, Tag, TagEnd, html};
use quick_xml::escape::unescape;
use quick_xml::events::Event as XmlEvent;
use quick_xml::reader::Reader;
use std::collections::HashMap;
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

// ---- Phase 1: HTML sanitize/render (quick-xml) & Markdown TOC/HTML (pulldown-cmark) ----

fn sanitize_url(raw: &str) -> &str {
    let t = raw.trim();
    let lower = t.to_ascii_lowercase();
    if lower.starts_with("javascript:")
        || lower.starts_with("vbscript:")
        || lower.starts_with("data:")
        || lower.starts_with("file:")
        || lower.starts_with("blob:")
    {
        ""
    } else {
        t
    }
}

fn slugify(src: &str) -> String {
    let mut out = String::with_capacity(src.len());
    let mut prev_dash = true;
    for b in src.bytes() {
        if b.is_ascii_alphanumeric() {
            out.push((b.to_ascii_lowercase()) as char);
            prev_dash = false;
        } else if !prev_dash {
            out.push('-');
            prev_dash = true;
        }
    }
    while out.ends_with('-') {
        out.pop();
    }
    if out.is_empty() {
        "section".to_owned()
    } else {
        out
    }
}

fn process_html(src: &str) -> (String, String) {
    let mut reader = Reader::from_str(src);
    let mut safe = String::with_capacity(src.len());
    let mut plain = String::with_capacity(src.len());
    let mut skip_depth = 0_usize;
    loop {
        match reader.read_event() {
            Ok(XmlEvent::Start(e)) => {
                let name = String::from_utf8_lossy(e.name().as_ref()).to_ascii_lowercase();
                if skip_depth > 0 || name == "script" || name == "style" {
                    skip_depth += 1;
                    continue;
                }
                if name == "table" {
                    plain.push('\n');
                }
                safe.push('<');
                safe.push_str(&name);
                for attr in e.attributes().flatten() {
                    let k = String::from_utf8_lossy(attr.key.as_ref()).to_ascii_lowercase();
                    let v = attr
                        .decode_and_unescape_value(reader.decoder())
                        .map(|c| c.into_owned())
                        .unwrap_or_default();
                    if k == "href" && name == "a" {
                        let clean = sanitize_url(&v);
                        if !clean.is_empty() {
                            safe.push_str(" href=\"");
                            safe.push_str(clean);
                            safe.push('"');
                        }
                    }
                }
                safe.push('>');
            }
            Ok(XmlEvent::End(e)) => {
                if skip_depth > 0 {
                    skip_depth -= 1;
                    continue;
                }
                let name = String::from_utf8_lossy(e.name().as_ref()).to_ascii_lowercase();
                if name == "tr" {
                    plain.push('\n');
                }
                safe.push_str("</");
                safe.push_str(&name);
                safe.push('>');
            }
            Ok(XmlEvent::Text(t)) => {
                if skip_depth == 0 {
                    let raw = std::str::from_utf8(t.as_ref()).unwrap_or("");
                    let dec = unescape(raw).map(|c| c.into_owned()).unwrap_or_default();
                    safe.push_str(raw);
                    plain.push_str(&dec);
                }
            }
            Ok(XmlEvent::Eof) => break,
            Ok(_) => {}
            Err(_) => break,
        }
    }
    (safe, plain)
}

fn bench_phase1() -> i64 {
    let html_src = black_box(
        r#"<article><h1>Guide &amp; Notes</h1><p>Read <a href="https://tsukuyomi.dev/docs">docs</a> or <a href="javascript:alert(1)">blocked</a> &lt;ok&gt;.</p><script>evil()</script><table><tr><td>A</td><td>B</td></tr><tr><td>C</td><td>D</td></tr></table></article>"#,
    );
    let md_src = black_box(
        "# Intro Guide\n\nParagraph with **bold** and *italic* text.\n\n## Data Table\n\n| Name | Score | Status |\n| --- | --- | --- |\n| Alpha | 95 | ok |\n| Beta | 88 | ok |\n| Gamma | 72 | warn |\n\n### Code Sample\n\n```text\nlet x = 42\n```\n\n> Quoted note.\n\n#### Closing\n\n- one\n- two\n",
    );

    let mut acc = 0_i64;
    for _ in 0..400_usize {
        let (safe_html, plain) = process_html(html_src);
        let dec = unescape("alpha &amp; beta &lt;gamma&gt; &quot;ok&quot;").unwrap_or_default();
        let ok_url = i64::from(!sanitize_url("https://tsukuyomi.dev/docs").is_empty());
        let bad_url = i64::from(sanitize_url("javascript:alert(1)").is_empty());
        let no_script = i64::from(!safe_html.contains("<script"));
        let has_safe_href = i64::from(safe_html.contains("https://tsukuyomi.dev/docs"));

        let mut opts = Options::empty();
        opts.insert(Options::ENABLE_TABLES);
        let parser = MdParser::new_ext(md_src, opts);
        let mut events = Vec::new();
        let mut toc: Vec<(i64, String)> = Vec::new();
        let mut cur_heading: Option<(i64, String)> = None;
        for ev in parser {
            match &ev {
                MdEvent::Start(Tag::Heading { level, .. }) => {
                    let lvl = match level {
                        HeadingLevel::H1 => 1,
                        HeadingLevel::H2 => 2,
                        HeadingLevel::H3 => 3,
                        HeadingLevel::H4 => 4,
                        HeadingLevel::H5 => 5,
                        HeadingLevel::H6 => 6,
                    };
                    cur_heading = Some((lvl, String::new()));
                }
                MdEvent::Text(t) => {
                    if let Some((_, ref mut buf)) = cur_heading {
                        buf.push_str(t.as_ref());
                    }
                }
                MdEvent::End(TagEnd::Heading(_)) => {
                    if let Some((lvl, title)) = cur_heading.take() {
                        if lvl == 2 || lvl == 3 {
                            toc.push((lvl, slugify(&title)));
                        }
                    }
                }
                _ => {}
            }
            events.push(ev);
        }
        let mut md_html = String::new();
        html::push_html(&mut md_html, events.into_iter());
        let slug_sum: i64 = toc
            .iter()
            .map(|(lvl, slug)| (slug.len() as i64) + lvl * 13)
            .sum();
        let cells: Vec<&str> = "| foo | bar | baz |"
            .trim()
            .trim_matches('|')
            .split('|')
            .map(str::trim)
            .collect();
        let md_slug = slugify("Hello World Benchmark 2026");
        let has_table = i64::from(md_html.contains("<table"));
        let has_code = i64::from(md_html.contains("<code"));
        let tr_cnt = md_html.matches("<tr>").count() as i64;

        let p1 = ((plain.len() as i64) * 131
            + (dec.len() as i64) * 17
            + ok_url * 7
            + bad_url * 5
            + no_script * 3
            + has_safe_href)
            % MOD;
        let p2 = ((toc.len() as i64) * 1009
            + slug_sum * 37
            + (cells.len() as i64) * 17
            + (md_slug.len() as i64) * 13
            + has_table * 5
            + has_code * 3
            + tr_cnt)
            % MOD;
        acc = (acc * 131 + (p1 * 131 + p2) % MOD) % MOD;
    }
    acc
}

// ---- Phase 2: Calendar, Color (palette crate), Collection Nav, DataGrid ----

fn is_leap(y: i64) -> bool {
    (y % 4 == 0 && y % 100 != 0) || y % 400 == 0
}

fn days_in_month(y: i64, m: i64) -> i64 {
    match m {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 => {
            if is_leap(y) {
                29
            } else {
                28
            }
        }
        _ => 30,
    }
}

fn days_from_civil(y: i64, m: i64, d: i64) -> i64 {
    let yr = y - i64::from(m <= 2);
    let era = yr.div_euclid(400);
    let yoe = yr - era * 400;
    let mp = m + if m > 2 { -3 } else { 9 };
    let doy = (153 * mp + 2) / 5 + d - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146_097 + doe - 719_468
}

fn civil_from_days(z: i64) -> (i64, i64, i64) {
    let z = z + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = mp + if mp < 10 { 3 } else { -9 };
    (y + i64::from(m <= 2), m, d)
}

fn day_of_week(y: i64, m: i64, d: i64) -> i64 {
    (days_from_civil(y, m, d) + 4).rem_euclid(7)
}

fn date_add_days(y: i64, m: i64, d: i64, delta: i64) -> (i64, i64, i64) {
    civil_from_days(days_from_civil(y, m, d) + delta)
}

fn date_add_months(y: i64, m: i64, d: i64, delta: i64) -> (i64, i64, i64) {
    let total = y * 12 + (m - 1) + delta;
    let ny = total.div_euclid(12);
    let nm = total.rem_euclid(12) + 1;
    let nd = d.min(days_in_month(ny, nm));
    (ny, nm, nd)
}

fn bench_calendar() -> i64 {
    let mut acc = 0_i64;
    for _ in 0..200_usize {
        let mut inner = 0_i64;
        for idx in 0..24_i64 {
            let y = 2024 + idx / 12;
            let m = (idx % 12) + 1;
            let lead = day_of_week(y, m, 1);
            let start_z = days_from_civil(y, m, 1) - lead;
            let mut g_sum = 0_i64;
            for cell in 0..42_i64 {
                let (cy, cm, cd) = civil_from_days(start_z + cell);
                let outside = i64::from(cy != y || cm != m);
                g_sum += cm * 100 + cd + outside;
            }
            let (ny, nm, nd) = date_add_days(y, m, 15, 45);
            let (my, mm, md) = date_add_months(y, m, 15, 5);
            let fmt = format!("{ny:04}-{nm:02}-{nd:02}");
            let mut parts = fmt.split('-');
            let py = parts.next().and_then(|s| s.parse::<i64>().ok()).unwrap_or(0);
            let pm = parts.next().and_then(|s| s.parse::<i64>().ok()).unwrap_or(0);
            let pd = parts.next().and_then(|s| s.parse::<i64>().ok()).unwrap_or(0);
            let parsed_ok = i64::from(py == ny && pm == nm && pd == nd);
            let step = (42 * 1009 + g_sum + my + mm * 31 + md + parsed_ok) % MOD;
            inner = (inner * 131 + step) % MOD;
        }
        acc = (acc * 131 + inner) % MOD;
    }
    acc
}

fn to_u8(x: f64) -> i64 {
    (x.clamp(0.0, 1.0) * 255.0).round() as i64
}

fn bench_colors() -> i64 {
    let mut acc = 0_i64;
    for i in 0..2_000_i64 {
        let r = 24 + (i * 37) % 208;
        let g = 24 + (i * 53) % 208;
        let b = 24 + (i * 71) % 208;
        let rgb = Srgb::new(r as f64 / 255.0, g as f64 / 255.0, b as f64 / 255.0);
        let hsl: Hsl<_, f64> = rgb.into_color();
        let back1: Srgb<f64> = hsl.into_color();
        let hsv: Hsv<_, f64> = rgb.into_color();
        let back2: Srgb<f64> = hsv.into_color();
        let oklch: Oklch<f64> = rgb.into_color();
        let back3: Srgb<f64> = oklch.into_color();
        let step = (to_u8(back1.red)
            + to_u8(back1.green)
            + to_u8(back1.blue)
            + to_u8(back2.red)
            + to_u8(back2.green)
            + to_u8(back2.blue)
            + to_u8(back3.red)
            + to_u8(back3.green)
            + to_u8(back3.blue))
            % MOD;
        acc = (acc * 131 + step) % MOD;
    }
    acc
}

fn is_boundary(s: &[u8], i: usize) -> bool {
    i == 0 || matches!(s[i - 1], b' ' | b'_' | b'-' | b'/' | b'.')
}

fn fuzzy_score(query: &str, target: &str) -> i64 {
    let lq = query.trim().to_ascii_lowercase();
    let lt = target.to_ascii_lowercase();
    let qb = lq.as_bytes();
    let tb = lt.as_bytes();
    if qb.is_empty() {
        return 1;
    }
    if tb.is_empty() || qb.len() > tb.len() {
        return 0;
    }
    if qb == tb {
        return 500 + (qb.len() as i64) * 35;
    }
    let mut score = if lt.starts_with(&lq) { 200_i64 } else { 0_i64 };
    let mut qi = 0_usize;
    let mut prev_hit: i64 = -1;
    let mut prev_matched = false;
    for ti in 0..tb.len() {
        if qi >= qb.len() {
            break;
        }
        if qb[qi] == tb[ti] {
            let consec = if prev_matched && prev_hit + 1 == ti as i64 {
                25
            } else {
                0
            };
            let boundary = if is_boundary(tb, ti) { 30 } else { 0 };
            let gap = if prev_hit >= 0 && (ti as i64) > prev_hit + 1 {
                ti as i64 - prev_hit - 1
            } else {
                0
            };
            score += 10 + consec + boundary - gap;
            prev_hit = ti as i64;
            prev_matched = true;
            qi += 1;
        } else {
            prev_matched = false;
        }
    }
    if qi < qb.len() || score <= 0 {
        0
    } else {
        score.max(1)
    }
}

fn fuzzy_score_fields(q: &str, label: &str, kw: &str, grp: &str) -> i64 {
    if q.trim().is_empty() {
        return 1;
    }
    fuzzy_score(q, label)
        .max(fuzzy_score(q, kw) * 7 / 10)
        .max(fuzzy_score(q, grp) / 2)
}

fn bench_nav() -> i64 {
    let labels: Vec<String> = (0..64)
        .map(|i| {
            let pfx = match i % 4 {
                0 => "alpha",
                1 => "beta",
                2 => "gamma",
                _ => "delta",
            };
            format!("{pfx}_item_{i}")
        })
        .collect();
    let disabled = [3_usize, 7, 15];
    let mut acc = 0_i64;
    for _ in 0..400_usize {
        let s1: i64 = labels
            .iter()
            .map(|l| fuzzy_score_fields("alp", l, "ui widget bench", "core"))
            .sum();
        let s2: i64 = labels
            .iter()
            .map(|l| fuzzy_score_fields("gam", l, "ui widget bench", "core"))
            .sum();
        let ta = labels
            .iter()
            .enumerate()
            .find(|(i, l)| !disabled.contains(i) && l.to_ascii_lowercase().starts_with("beta"))
            .map_or(-1_i64, |(i, _)| i as i64);
        let mut next_idx = 6_usize;
        while disabled.contains(&next_idx) {
            next_idx = (next_idx + 1) % labels.len();
        }
        let emojis: &[(&str, &str, &str, &str, &str)] = &[
            ("😀", "grinning", "Grinning Face", "smileys", "smile happy joy"),
            ("😂", "joy", "Face with Tears of Joy", "smileys", "laugh happy funny"),
            ("😊", "blush", "Smiling Face with Smiling Eyes", "smileys", "warm kind happy"),
            ("😍", "heart_eyes", "Smiling Face with Heart Eyes", "smileys", "love adore"),
            ("🤔", "thinking", "Thinking Face", "smileys", "wonder hmm consider"),
            ("😎", "sunglasses", "Smiling Face with Sunglasses", "smileys", "cool shade"),
            ("👍", "thumbsup", "Thumbs Up", "people", "ok approve yes like"),
            ("👎", "thumbsdown", "Thumbs Down", "people", "no dislike reject"),
            ("👏", "clap", "Clapping Hands", "people", "applause bravo"),
            ("🙏", "pray", "Folded Hands", "people", "thanks please"),
            ("👋", "wave", "Waving Hand", "people", "hello bye hi"),
            ("🎉", "tada", "Party Popper", "people", "celebrate congrats party"),
            ("🌱", "seedling", "Seedling", "nature", "plant sprout grow"),
            ("🌿", "herb", "Herb", "nature", "leaf green nature"),
            ("🌸", "cherry_blossom", "Cherry Blossom", "nature", "flower sakura spring"),
            ("🔥", "fire", "Fire", "nature", "flame hot lit"),
            ("🌈", "rainbow", "Rainbow", "nature", "weather color sky"),
            ("⭐", "star", "Star", "nature", "favorite bright night"),
            ("🍎", "apple", "Red Apple", "food", "fruit snack healthy"),
            ("🍕", "pizza", "Pizza", "food", "cheese slice dinner"),
            ("🍣", "sushi", "Sushi", "food", "japanese fish rice"),
            ("🍜", "ramen", "Steaming Bowl", "food", "noodles soup hot"),
            ("☕", "coffee", "Hot Beverage", "food", "cafe espresso morning"),
            ("🍰", "cake", "Shortcake", "food", "dessert sweet birthday"),
        ];
        let em_cnt = emojis
            .iter()
            .filter(|(_, sc, nm, _, kw)| {
                sc.contains("smile") || nm.to_ascii_lowercase().contains("smile") || kw.contains("smile")
            })
            .count() as i64;
        let d = (s1 * 131 + s2 * 37 + ta * 17 + (next_idx as i64) * 7 + em_cnt) % MOD;
        acc = (acc * 131 + d) % MOD;
    }
    acc
}

fn bench_grid() -> i64 {
    let cols = [
        ("id", 60_i64, 1),
        ("name", 140, 1),
        ("group", 100, 0),
        ("score", 80, 0),
        ("tag", 90, 0),
        ("notes", 120, 2),
    ];
    let rows: Vec<HashMap<&'static str, String>> = (0..100_i64)
        .map(|i| {
            let mut m = HashMap::new();
            let grp = match i % 3 {
                0 => "core",
                1 => "ui",
                _ => "net",
            };
            m.insert("id", i.to_string());
            m.insert("name", format!("row_{}", (i * 19) % 100));
            m.insert("group", grp.to_owned());
            m.insert("score", ((i * 37 + 13) % 1000).to_string());
            m.insert(
                "tag",
                if i % 5 == 0 { "ready" } else { "idle" }.to_owned(),
            );
            m.insert("notes", format!("item_{}", i % 17));
            m
        })
        .collect();
    let col_ids = ["id", "name", "group", "score", "tag", "notes"];

    let mut acc = 0_i64;
    for _ in 0..200_usize {
        let mut offsets = HashMap::new();
        let mut lx = 0_i64;
        for &(id, w, pin) in &cols {
            if pin == 1 {
                offsets.insert(id, lx);
                lx += w;
            }
        }
        let mut rx = 0_i64;
        for &(id, w, pin) in cols.iter().rev() {
            if pin == 2 {
                offsets.insert(id, rx);
                rx += w;
            }
        }
        let off_sum = offsets.get("id").copied().unwrap_or(0)
            + offsets.get("name").copied().unwrap_or(0)
            + offsets.get("notes").copied().unwrap_or(0);
        let mut sorted = rows.clone();
        sorted.sort_by(|a, b| {
            let g_cmp = a["group"].to_ascii_lowercase().cmp(&b["group"].to_ascii_lowercase());
            if g_cmp != std::cmp::Ordering::Equal {
                return g_cmp;
            }
            let sa: f64 = a["score"].parse().unwrap_or(0.0);
            let sb: f64 = b["score"].parse().unwrap_or(0.0);
            sb.partial_cmp(&sa).unwrap_or(std::cmp::Ordering::Equal)
        });
        let first_score: i64 = sorted[0]["score"].parse().unwrap_or(0);
        let flt_cnt = sorted
            .iter()
            .filter(|r| col_ids.iter().any(|k| r[k].to_ascii_lowercase().contains("ready")))
            .count() as i64;
        let d = (off_sum * 1009 + first_score * 131 + flt_cnt * 17) % MOD;
        acc = (acc * 131 + d) % MOD;
    }
    acc
}

fn bench_phase2() -> i64 {
    let c2a = bench_calendar();
    let c2b = bench_colors();
    let c2c = bench_nav();
    let c2d = bench_grid();
    (((c2a * 131 + c2b) % MOD * 131 + c2c) % MOD * 131 + c2d) % MOD
}

// ---- Phase 3: Pure tree layout, reactive batching, headless focus/selection/anchor ----

struct LNode {
    is_row: bool,
    pad: i64,
    gap: i64,
    children: Vec<LNode>,
}

fn layout_sum(node: &LNode, x: i64, y: i64, w: i64, h: i64) -> i64 {
    let mut sum = x + y + w + h;
    let n = node.children.len() as i64;
    if n == 0 {
        return sum;
    }
    let ix = x + node.pad;
    let iy = y + node.pad;
    let iw = (w - 2 * node.pad).max(0);
    let ih = (h - 2 * node.pad).max(0);
    if node.is_row {
        let ew = ((iw - node.gap * (n - 1)) / n).max(0);
        let mut cx = ix;
        for ch in &node.children {
            sum += layout_sum(ch, cx, iy, ew, ih);
            cx += ew + node.gap;
        }
    } else {
        let eh = ((ih - node.gap * (n - 1)) / n).max(0);
        let mut cy = iy;
        for ch in &node.children {
            sum += layout_sum(ch, ix, cy, iw, eh);
            cy += eh + node.gap;
        }
    }
    sum
}

fn build_layout_tree() -> LNode {
    let mk_row = || LNode {
        is_row: true,
        pad: 0,
        gap: 0,
        children: (0..3)
            .map(|_| LNode {
                is_row: false,
                pad: 4,
                gap: 0,
                children: vec![LNode {
                    is_row: false,
                    pad: 0,
                    gap: 0,
                    children: vec![],
                }],
            })
            .collect(),
    };
    LNode {
        is_row: false,
        pad: 10,
        gap: 6,
        children: (0..4).map(|_| mk_row()).collect(),
    }
}

fn bench_phase3() -> i64 {
    let tree = build_layout_tree();
    let order: Vec<String> = (0..16).map(|i| format!("item_{i}")).collect();
    let disabled: Vec<bool> = (0..16).map(|i| i % 7 == 0).collect();

    let mut acc = 0_i64;
    for _ in 0..150_usize {
        let rect_sum = layout_sum(&tree, 0, 0, 1200, 800);

        let mut cur_sig = 1_i64;
        let mut react_sum = 0_i64;
        let mut text_updates = 0_i64;
        for i in 0..50_i64 {
            let next_sig = i * 3 + 1;
            if next_sig != cur_sig {
                cur_sig = next_sig;
                text_updates += 1;
            }
            let comp = cur_sig * 2 + 5;
            react_sum = (react_sum + comp) % MOD;
        }
        let react_val = (react_sum * 131 + text_updates) % MOD;

        let mut rov_idx = 0_usize;
        while disabled[rov_idx] {
            rov_idx = (rov_idx + 1) % order.len();
        }
        let anchor_idx = 2_usize;
        let mut sel_count = 1_i64;
        let mut h_acc = 0_i64;
        for i in 0..50_usize {
            let mut next = (rov_idx + 1) % order.len();
            while disabled[next] {
                next = (next + 1) % order.len();
            }
            rov_idx = next;
            let target_idx = i % order.len();
            let lo = anchor_idx.min(target_idx);
            let hi = anchor_idx.max(target_idx);
            sel_count = (hi - lo + 1) as i64;
            // Anchor bottom y=740 h=28 sideOff=4 contentH=80 vpH=800 pad=8 -> overflows bottom (852 > 792), flips top -> y=656
            let (raw_x, raw_y) = (100_i64, 740 + 28 + 4);
            let prim_over = (raw_y + 80 - (800 - 8)).max(0);
            let opp_y = 740 - 80 - 4;
            let opp_over = (8 - opp_y).max(0);
            let (base_y, flipped) = if prim_over > 0 && opp_over < prim_over {
                (opp_y, 1_i64)
            } else {
                (raw_y, 0_i64)
            };
            let final_x = raw_x.clamp(8, 1200 - 8 - 160);
            let final_y = base_y.clamp(8, 800 - 8 - 80);
            let step = (final_x + final_y + flipped + (rov_idx as i64)) % MOD;
            h_acc = (h_acc * 131 + step) % MOD;
        }
        let h_val = (h_acc * 131 + (rov_idx as i64) * 17 + sel_count) % MOD;
        let d = ((rect_sum * 131 + react_val) % MOD * 131 + h_val) % MOD;
        acc = (acc * 131 + d) % MOD;
    }
    acc
}

fn main() {
    let c1 = bench_phase1();
    let c2 = bench_phase2();
    let c3 = bench_phase3();
    let total = ((c1 * 131 + c2) % MOD * 131 + c3) % MOD;
    println!("ui_markup_base_core={total}");
}
