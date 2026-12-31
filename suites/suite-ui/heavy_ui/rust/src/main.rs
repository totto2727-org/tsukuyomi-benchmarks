use similar::{ChangeTag, TextDiff};
use std::hint::black_box;
use vte::{Params, Parser, Perform};

const MOD: i64 = 1_000_000_000_039;

// ---- Phase 1: Stateful VT100/ANSI parser via vte crate ----

#[derive(Debug)]
enum VtAction {
    Print(u8),
    Execute(u8),
    Csi { params: Vec<i64>, final_byte: i64 },
    Osc { code: i64, body_len: i64 },
    Esc { byte: i64 },
}

struct ActionCollector {
    actions: Vec<VtAction>,
}

impl Perform for ActionCollector {
    fn print(&mut self, c: char) {
        self.actions.push(VtAction::Print(c as u8));
    }

    fn execute(&mut self, byte: u8) {
        self.actions.push(VtAction::Execute(byte));
    }

    fn csi_dispatch(&mut self, params: &Params, _intermediates: &[u8], _ignore: bool, action: char) {
        let mut flat = Vec::new();
        for sub in params.iter() {
            if let Some(&v) = sub.first() {
                flat.push(i64::from(v));
            }
        }
        self.actions.push(VtAction::Csi {
            params: flat,
            final_byte: i64::from(action as u8),
        });
    }

    fn osc_dispatch(&mut self, params: &[&[u8]], _bell_terminated: bool) {
        let code = params
            .first()
            .and_then(|p| std::str::from_utf8(p).ok())
            .and_then(|s| s.parse::<i64>().ok())
            .unwrap_or(0);
        let body_len: i64 = if params.len() > 1 {
            let mut total = (params.len() - 2) as i64;
            for p in &params[1..] {
                total += p.len() as i64;
            }
            total
        } else {
            0
        };
        self.actions.push(VtAction::Osc { code, body_len });
    }

    fn esc_dispatch(&mut self, _intermediates: &[u8], _ignore: bool, byte: u8) {
        self.actions.push(VtAction::Esc {
            byte: i64::from(byte),
        });
    }
}

fn hash_vt_actions(actions: &[VtAction]) -> i64 {
    let mut acc = 0_i64;
    for act in actions {
        let code = match act {
            VtAction::Print(b) => 1 * 10_007 + i64::from(*b),
            VtAction::Execute(b) => 2 * 10_007 + i64::from(*b),
            VtAction::Csi { params, final_byte } => {
                let psum: i64 = params.iter().sum();
                3 * 10_007 + final_byte * 257 + psum + (params.len() as i64) * 13
            }
            VtAction::Osc { code, body_len } => 4 * 10_007 + code * 257 + body_len,
            VtAction::Esc { byte } => 5 * 10_007 + byte,
        };
        acc = (acc * 131 + code) % MOD;
    }
    acc
}

fn bench_phase1() -> i64 {
    let ansi = black_box(b"\x1b]0;build-ok\x07\x1b[1;38;5;208mPASS\x1b[0m\x1b[4;12H benchmark line 0123456789\r\n");
    let mut parser = Parser::new();
    let mut acc = 0_i64;
    for _ in 0..4_000_usize {
        let mut collector = ActionCollector {
            actions: Vec::with_capacity(ansi.len()),
        };
        parser.advance(&mut collector, ansi);
        let d = hash_vt_actions(&collector.actions);
        acc = (acc * 131 + d + (collector.actions.len() as i64)) % MOD;
    }
    acc
}

// ---- Phase 2: Inline diff, multi-line DiffView (similar crate), search/replace/wrap ----

struct InlineSeg {
    text: String,
    changed: bool,
}

fn push_seg(segs: &mut Vec<InlineSeg>, text: &str, changed: bool) {
    if text.is_empty() {
        return;
    }
    if let Some(last) = segs.last_mut()
        && last.changed == changed
    {
        last.text.push_str(text);
        return;
    }
    segs.push(InlineSeg {
        text: text.to_owned(),
        changed,
    });
}

fn inline_pair_digest(a: &str, b: &str) -> i64 {
    let diff = TextDiff::from_chars(a, b);
    let mut left_segs = Vec::new();
    let mut right_segs = Vec::new();
    for ch in diff.iter_all_changes() {
        match ch.tag() {
            ChangeTag::Equal => {
                push_seg(&mut left_segs, ch.value(), false);
                push_seg(&mut right_segs, ch.value(), false);
            }
            ChangeTag::Delete => push_seg(&mut left_segs, ch.value(), true),
            ChangeTag::Insert => push_seg(&mut right_segs, ch.value(), true),
        }
    }
    let lc: i64 = left_segs
        .iter()
        .filter(|s| s.changed)
        .map(|s| s.text.len() as i64)
        .sum();
    let rc: i64 = right_segs
        .iter()
        .filter(|s| s.changed)
        .map(|s| s.text.len() as i64)
        .sum();
    ((left_segs.len() as i64) * 1009 + (right_segs.len() as i64) * 131 + lc * 17 + rc) % MOD
}

fn build_old_doc() -> String {
    (0..60)
        .map(|i| format!("line_{i} value={} state=stable", i * 17 + 3))
        .collect::<Vec<_>>()
        .join("\n")
}

fn build_new_doc() -> String {
    let mut out = Vec::with_capacity(64);
    for i in 0..60 {
        if i == 15 || i == 44 {
            continue;
        } else if i == 8 || i == 22 || i == 37 || i == 51 {
            out.push(format!("line_{i} value={} state=updated", i * 19 + 9001));
        } else {
            out.push(format!("line_{i} value={} state=stable", i * 17 + 3));
            if i == 29 || i == 55 {
                out.push(format!("inserted_after_{i} payload=ok"));
            }
        }
    }
    out.join("\n")
}

fn is_word_byte(b: u8) -> bool {
    b.is_ascii_alphanumeric() || b == b'_'
}

fn find_word_matches_ci(line: &str, needle_lower: &[u8]) -> Vec<usize> {
    let hay = line.to_ascii_lowercase();
    let hb = hay.as_bytes();
    let nl = needle_lower.len();
    let mut out = Vec::new();
    let mut pos = 0;
    while pos + nl <= hb.len() {
        if &hb[pos..pos + nl] == needle_lower {
            let left_ok = pos == 0 || !is_word_byte(hb[pos - 1]);
            let right_ok = pos + nl == hb.len() || !is_word_byte(hb[pos + nl]);
            if left_ok && right_ok {
                out.push(pos);
                pos += nl;
                continue;
            }
        }
        pos += 1;
    }
    out
}

fn wrap_doc_line(text: &str, max_cols: usize) -> Vec<&str> {
    let n = text.len();
    let cols = max_cols.max(1);
    if n <= cols {
        return vec![text];
    }
    let bytes = text.as_bytes();
    let mut out = Vec::with_capacity(n / cols + 2);
    let mut start = 0;
    while start < n {
        let hard_end = n.min(start + cols);
        let split_end = if hard_end == n {
            n
        } else if let Some(sp) = (start..hard_end).rev().find(|&idx| bytes[idx] == b' ') {
            if sp > start { sp } else { hard_end }
        } else {
            hard_end
        };
        out.push(&text[start..split_end]);
        let next_start = if split_end < n && bytes[split_end] == b' ' {
            split_end + 1
        } else {
            split_end
        };
        start = if next_start <= start {
            hard_end
        } else {
            next_start
        };
    }
    out
}

fn bench_phase2() -> i64 {
    let mut c2a = 0_i64;
    for _ in 0..1_000_usize {
        let d0 = inline_pair_digest(
            "let result = computeValue(alpha, 1024, mode_a)",
            "let result = computeValue(alpha, 5987, mode_a)",
        );
        let d1 = inline_pair_digest(
            "fn renderPlot(width: 640, theme: dark) -> Unit",
            "fn renderPlot(width: 985, theme: dark) -> Unit",
        );
        let d2 = inline_pair_digest(
            "export const MAX_RETRY = 120; // stable",
            "export const MAX_RETRY = 345; // stable",
        );
        let d3 = inline_pair_digest(
            "status=ready worker=012 latency=45ms",
            "status=ready worker=789 latency=45ms",
        );
        let round = (((d0 * 131 + d1) % MOD * 131 + d2) % MOD * 131 + d3) % MOD;
        c2a = (c2a * 131 + round) % MOD;
    }

    let old_doc = build_old_doc();
    let new_doc = build_new_doc();
    let mut c2b = 0_i64;
    for _ in 0..200_usize {
        let diff = TextDiff::from_lines(old_doc.as_str(), new_doc.as_str());
        let groups = diff.grouped_ops(3);
        let hunk_count = groups.len() as i64;
        let mut adds = 0_i64;
        let mut dels = 0_i64;
        let mut ctxs = 0_i64;
        let mut row_count = hunk_count;
        for group in &groups {
            for op in group {
                for change in diff.iter_changes(op) {
                    row_count += 1;
                    match change.tag() {
                        ChangeTag::Insert => adds += 1,
                        ChangeTag::Delete => dels += 1,
                        ChangeTag::Equal => ctxs += 1,
                    }
                }
            }
        }
        let d = (hunk_count * 1009 + adds * 131 + dels * 37 + ctxs * 17 + row_count) % MOD;
        c2b = (c2b * 131 + d) % MOD;
    }

    let search_doc: String = (0..120)
        .map(|i| {
            let tok = match i % 3 {
                0 => "alpha",
                1 => "ALPHA",
                _ => "beta",
            };
            format!(
                "record item_{i} token {tok} module tsukuyomi bench segment_{} end_marker_xyz",
                i % 19
            )
        })
        .collect::<Vec<_>>()
        .join("\n");

    let mut c2c = 0_i64;
    let needle = b"alpha";
    for _ in 0..50_usize {
        let lines: Vec<&str> = search_doc.split('\n').collect();
        let mut match_count = 0_i64;
        let mut replaced_count = 0_i64;
        let mut updated_lines = Vec::with_capacity(lines.len());
        for line in &lines {
            let hits = find_word_matches_ci(line, needle);
            match_count += hits.len() as i64;
            if hits.is_empty() {
                updated_lines.push((*line).to_owned());
            } else {
                replaced_count += hits.len() as i64;
                let mut buf = String::with_capacity(line.len());
                let mut cur = 0;
                for pos in hits {
                    buf.push_str(&line[cur..pos]);
                    buf.push_str("omega");
                    cur = pos + needle.len();
                }
                buf.push_str(&line[cur..]);
                updated_lines.push(buf);
            }
        }
        let mut v_lines = 0_i64;
        let mut chars = 0_i64;
        for line in &updated_lines {
            let wrapped = wrap_doc_line(line, 40);
            v_lines += wrapped.len() as i64;
            for wl in wrapped {
                chars += wl.len() as i64;
            }
        }
        let d = (match_count * 1009 + replaced_count * 131 + v_lines * 17 + chars) % MOD;
        c2c = (c2c * 131 + d) % MOD;
    }

    ((c2a * 131 + c2b) % MOD * 131 + c2c) % MOD
}

// ---- Phase 3: Plot scales/ticks, treemap layout, display-list render, hit test ----

fn nice_step(raw_step: f64) -> f64 {
    if raw_step <= 0.0 || !raw_step.is_finite() {
        return 1.0;
    }
    let exp = raw_step.log10().floor();
    let base = 10.0_f64.powf(exp);
    let frac = if base > 0.0 { raw_step / base } else { 1.0 };
    let nice_frac = if frac <= 1.0 {
        1.0
    } else if frac <= 2.0 {
        2.0
    } else if frac <= 5.0 {
        5.0
    } else {
        10.0
    };
    nice_frac * base
}

fn linear_ticks(d_min: f64, d_max: f64, count: i32) -> Vec<f64> {
    let n = count.clamp(1, 100) as usize;
    let lo = d_min.min(d_max);
    let hi = d_min.max(d_max);
    let span = hi - lo;
    if span <= 0.0 {
        return vec![lo];
    }
    let step = nice_step(span / (n as f64));
    let mut cur = (lo / step).ceil() * step;
    let mut out = Vec::with_capacity(n + 4);
    for _ in 0..(n + 16) {
        if cur > hi + step * 0.0001 {
            break;
        }
        let clean = if cur.abs() <= step * 0.000_001 {
            0.0
        } else {
            cur
        };
        out.push(clean);
        cur += step;
    }
    out
}

fn linear_map(d_min: f64, d_max: f64, r_min: f64, r_max: f64, x: f64) -> f64 {
    let t = ((x - d_min) / (d_max - d_min)).clamp(0.0, 1.0);
    r_min + (r_max - r_min) * t
}

struct TmRect {
    x: f64,
    y: f64,
    w: f64,
    h: f64,
}

fn layout_treemap_range(
    vals: &[f64],
    lo: usize,
    hi: usize,
    x: f64,
    y: f64,
    w: f64,
    h: f64,
    pad: f64,
    depth: usize,
    out: &mut Vec<TmRect>,
) {
    if lo >= hi {
        return;
    }
    if hi - lo == 1 {
        let p = (pad * 0.5).min((w.min(h) * 0.25).max(0.0));
        out.push(TmRect {
            x: x + p,
            y: y + p,
            w: (w - 2.0 * p).max(0.0),
            h: (h - 2.0 * p).max(0.0),
        });
        return;
    }
    if depth >= 64 {
        let count = hi - lo;
        let horiz = w >= h;
        let step = (if horiz { w } else { h }) / (count as f64);
        for k in 0..count {
            let rx = if horiz { x + step * (k as f64) } else { x };
            let ry = if horiz { y } else { y + step * (k as f64) };
            let rw = if horiz { step } else { w };
            let rh = if horiz { h } else { step };
            let p = (pad * 0.5).min((rw.min(rh) * 0.25).max(0.0));
            out.push(TmRect {
                x: rx + p,
                y: ry + p,
                w: (rw - 2.0 * p).max(0.0),
                h: (rh - 2.0 * p).max(0.0),
            });
        }
        return;
    }
    let total: f64 = vals[lo..hi].iter().sum();
    let split = if total <= 0.0 {
        lo + (hi - lo) / 2
    } else {
        let half = total * 0.5;
        let mut running = 0.0;
        let mut idx = hi - 1;
        for i in lo..(hi - 1) {
            let next = running + vals[i];
            if next >= half {
                idx = i + 1;
                break;
            }
            running = next;
        }
        idx
    }
    .clamp(lo + 1, hi - 1);
    let left_sum: f64 = vals[lo..split].iter().sum();
    let ratio = if total <= 0.0 {
        0.5
    } else {
        (left_sum / total).clamp(0.05, 0.95)
    };
    if w >= h {
        let w1 = w * ratio;
        layout_treemap_range(vals, lo, split, x, y, w1, h, pad, depth + 1, out);
        layout_treemap_range(vals, split, hi, x + w1, y, w - w1, h, pad, depth + 1, out);
    } else {
        let h1 = h * ratio;
        layout_treemap_range(vals, lo, split, x, y, w, h1, pad, depth + 1, out);
        layout_treemap_range(vals, split, hi, x, y + h1, w, h - h1, pad, depth + 1, out);
    }
}

enum HitRegion {
    Circle {
        idx: i64,
        cx: f64,
        cy: f64,
        r: f64,
    },
    Rect {
        idx: i64,
        x: f64,
        y: f64,
        w: f64,
        h: f64,
    },
    Segment {
        idx: i64,
        x1: f64,
        y1: f64,
        x2: f64,
        y2: f64,
        tol: f64,
    },
}

fn hit_test(regions: &[HitRegion], px: f64, py: f64) -> Option<(i64, f64)> {
    let mut best: Option<(i64, f64)> = None;
    for reg in regions {
        let cand = match *reg {
            HitRegion::Circle { idx, cx, cy, r } => {
                let d = ((px - cx).powi(2) + (py - cy).powi(2)).sqrt();
                if d <= r.max(0.0) {
                    Some((idx, d))
                } else {
                    None
                }
            }
            HitRegion::Rect { idx, x, y, w, h } => {
                if w > 0.0 && h > 0.0 && px >= x && px <= x + w && py >= y && py <= y + h {
                    let ax = x + w * 0.5;
                    let ay = y + h * 0.5;
                    let d = ((px - ax).powi(2) + (py - ay).powi(2)).sqrt();
                    Some((idx, d))
                } else {
                    None
                }
            }
            HitRegion::Segment {
                idx,
                x1,
                y1,
                x2,
                y2,
                tol,
            } => {
                let vx = x2 - x1;
                let vy = y2 - y1;
                let len2 = vx * vx + vy * vy;
                let t = if len2 <= 0.0 {
                    0.0
                } else {
                    (((px - x1) * vx + (py - y1) * vy) / len2).clamp(0.0, 1.0)
                };
                let cx = x1 + vx * t;
                let cy = y1 + vy * t;
                let d = ((px - cx).powi(2) + (py - cy).powi(2)).sqrt();
                if d <= tol.max(0.0) {
                    Some((idx, d))
                } else {
                    None
                }
            }
        };
        if let Some(c) = cand {
            best = match best {
                None => Some(c),
                Some(b) if c.1 <= b.1 => Some(c),
                Some(b) => Some(b),
            };
        }
    }
    best
}

fn bench_phase3() -> i64 {
    let tm_vals: Vec<f64> = (0..24)
        .map(|i| (((i * 37 + 19) % 100) + 10) as f64)
        .collect();
    let line_pts: Vec<(f64, f64)> = (0..120)
        .map(|i| (48.0 + (i as f64) * 6.0, 40.0 + ((i * 29 + 17) % 380) as f64))
        .collect();
    let bars: Vec<(f64, f64, f64, f64)> = (0..20)
        .map(|i| {
            let x = 60.0 + (i as f64) * 34.0;
            let h = (((i * 41 + 23) % 280) + 40) as f64;
            (x, 440.0 - h, 24.0, h)
        })
        .collect();

    let mut acc = 0_i64;
    for _ in 0..200_usize {
        let ticks = linear_ticks(0.0, 1000.0, 10);
        let tick_sum: i64 = ticks.iter().map(|&t| (t * 10.0).round() as i64).sum();
        let map_sum: i64 = (0..120)
            .map(|i| linear_map(0.0, 1000.0, 48.0, 780.0, (i as f64) * 8.25).round() as i64)
            .sum();

        let mut tm_rects = Vec::with_capacity(24);
        layout_treemap_range(&tm_vals, 0, tm_vals.len(), 0.0, 0.0, 800.0, 500.0, 2.0, 0, &mut tm_rects);
        let tm_sum: i64 = tm_rects
            .iter()
            .map(|r| {
                r.x.round() as i64 + r.y.round() as i64 + r.w.round() as i64 + r.h.round() as i64
            })
            .sum();

        let mut ops_count = 0_usize;
        let mut hits = Vec::with_capacity(line_pts.len() * 2 + bars.len());
        ops_count += 1;
        for (i, &(x, y)) in line_pts.iter().enumerate() {
            if i > 0 {
                let (px, py) = line_pts[i - 1];
                hits.push(HitRegion::Segment {
                    idx: i as i64,
                    x1: px,
                    y1: py,
                    x2: x,
                    y2: y,
                    tol: 6.0,
                });
            }
            ops_count += 1;
            hits.push(HitRegion::Circle {
                idx: i as i64,
                cx: x,
                cy: y,
                r: 5.0,
            });
        }
        for (i, &(x, top, w, h)) in bars.iter().enumerate() {
            ops_count += 3;
            hits.push(HitRegion::Rect {
                idx: i as i64,
                x,
                y: top,
                w,
                h,
            });
        }
        let _ = black_box(ops_count);

        let mut hit_count = 0_i64;
        let mut hit_idx_sum = 0_i64;
        for i in 0..50_i64 {
            let px = 50.0 + ((i * 53 + 11) % 700) as f64;
            let py = 120.0 + ((i * 31 + 19) % 320) as f64;
            if let Some((idx, _)) = hit_test(&hits, px, py) {
                hit_count += 1;
                hit_idx_sum += idx;
            }
        }

        let part1 = ((ticks.len() as i64) * 1009 + tick_sum + map_sum) % MOD;
        let part2 = ((tm_rects.len() as i64) * 131 + tm_sum + (hits.len() as i64) * 17) % MOD;
        let d = ((part1 * 131 + part2) % MOD + hit_count * 37 + hit_idx_sum) % MOD;
        acc = (acc * 131 + d) % MOD;
    }
    acc
}

fn main() {
    let c1 = bench_phase1();
    let c2 = bench_phase2();
    let c3 = bench_phase3();
    let total = ((c1 * 131 + c2) % MOD * 131 + c3) % MOD;
    println!("heavy_ui_plot_editor_term={total}");
}
