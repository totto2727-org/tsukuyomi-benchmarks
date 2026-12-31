use png::{BitDepth, ColorType, Decoder, Encoder};
use quick_xml::Writer;
use quick_xml::escape::escape;
use quick_xml::events::{BytesEnd, BytesStart, BytesText, Event};
use quick_xml::reader::Reader;
use std::collections::{HashMap, HashSet};
use std::hint::black_box;
use std::io::Cursor;

const MOD: i64 = 1_000_000_000_039;
const HASH_MOD: i64 = 100_000_000_000_031;
const PI: f64 = 3.14159265358979323846;
const TWO_PI: f64 = 6.28318530717958647692;
const HALF_PI: f64 = 1.57079632679489661923;

// ---- Phase 1: SVG escape/sanitize (quick-xml) + pure tree layout SVG render ----

fn is_safe_svg_local_ref(raw: &str) -> bool {
    let bs = raw.as_bytes();
    if bs.len() < 2 || bs[0] != b'#' {
        return false;
    }
    if !(bs[1].is_ascii_alphabetic() || bs[1] == b'_') {
        return false;
    }
    bs[2..]
        .iter()
        .all(|&b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-' || b == b'.' || b == b':')
}

fn is_allowed_svg_tag(tag: &str) -> bool {
    matches!(
        tag,
        "svg"
            | "path"
            | "circle"
            | "ellipse"
            | "rect"
            | "line"
            | "polyline"
            | "polygon"
            | "g"
            | "defs"
            | "linearGradient"
            | "radialGradient"
            | "stop"
            | "tspan"
            | "clipPath"
            | "use"
            | "text"
    )
}

fn is_safe_svg_attr(key: &str, val: &str) -> bool {
    let lower = key.to_ascii_lowercase();
    if lower.starts_with("on") || lower == "style" {
        return false;
    }
    let allowed = matches!(
        key,
        "viewBox"
            | "width"
            | "height"
            | "preserveAspectRatio"
            | "xmlns"
            | "d"
            | "cx"
            | "cy"
            | "r"
            | "rx"
            | "ry"
            | "x"
            | "y"
            | "x1"
            | "y1"
            | "x2"
            | "y2"
            | "dx"
            | "dy"
            | "points"
            | "fill"
            | "fill-opacity"
            | "fill-rule"
            | "stroke"
            | "stroke-width"
            | "stroke-opacity"
            | "stroke-linecap"
            | "stroke-linejoin"
            | "stroke-miterlimit"
            | "stroke-dasharray"
            | "stroke-dashoffset"
            | "opacity"
            | "transform"
            | "id"
            | "class"
            | "offset"
            | "stop-color"
            | "stop-opacity"
    ) || key.starts_with("data-");
    if !allowed {
        return false;
    }
    let vl = val.to_ascii_lowercase();
    !vl.contains("javascript:") && !vl.contains("vbscript:")
}

fn sanitize_svg_quick_xml(raw: &str) -> Result<String, &'static str> {
    let mut reader = Reader::from_str(raw);
    let mut writer = Writer::new(Cursor::new(Vec::new()));
    loop {
        match reader.read_event() {
            Ok(Event::Start(e)) => {
                let name = String::from_utf8_lossy(e.name().as_ref()).into_owned();
                if !is_allowed_svg_tag(&name) {
                    return Err("disallowed tag");
                }
                let mut clean = BytesStart::new(name.as_str());
                let mut has_xmlns = false;
                for attr in e.attributes().flatten() {
                    let k = String::from_utf8_lossy(attr.key.as_ref()).into_owned();
                    let v = attr
                        .decode_and_unescape_value(reader.decoder())
                        .map(|c| c.into_owned())
                        .unwrap_or_default();
                    if k == "xmlns" {
                        has_xmlns = true;
                    }
                    if !is_safe_svg_attr(&k, &v) {
                        return Err("disallowed attribute");
                    }
                    clean.push_attribute((k.as_str(), v.as_str()));
                }
                if name == "svg" && !has_xmlns {
                    clean.push_attribute(("xmlns", "http://www.w3.org/2000/svg"));
                }
                writer.write_event(Event::Start(clean)).unwrap();
            }
            Ok(Event::Empty(e)) => {
                let name = String::from_utf8_lossy(e.name().as_ref()).into_owned();
                if !is_allowed_svg_tag(&name) {
                    return Err("disallowed tag");
                }
                let mut clean = BytesStart::new(name.as_str());
                for attr in e.attributes().flatten() {
                    let k = String::from_utf8_lossy(attr.key.as_ref()).into_owned();
                    let v = attr
                        .decode_and_unescape_value(reader.decoder())
                        .map(|c| c.into_owned())
                        .unwrap_or_default();
                    if !is_safe_svg_attr(&k, &v) {
                        return Err("disallowed attribute");
                    }
                    clean.push_attribute((k.as_str(), v.as_str()));
                }
                writer.write_event(Event::Empty(clean)).unwrap();
            }
            Ok(Event::End(e)) => {
                let name = String::from_utf8_lossy(e.name().as_ref()).into_owned();
                writer
                    .write_event(Event::End(BytesEnd::new(name.as_str())))
                    .unwrap();
            }
            Ok(Event::Text(t)) => {
                writer.write_event(Event::Text(t)).unwrap();
            }
            Ok(Event::Eof) => break,
            Ok(_) => {}
            Err(_) => return Err("xml error"),
        }
    }
    String::from_utf8(writer.into_inner().into_inner()).map_err(|_| "utf8 error")
}

fn count_substr(hay: &str, needle: &str) -> i64 {
    hay.matches(needle).count() as i64
}

#[derive(Clone)]
struct UiStyle {
    is_row: bool,
    width_px: Option<i32>,
    height_px: Option<i32>,
    pad: i32,
    gap_x: i32,
    gap_y: i32,
    has_bg: bool,
    has_border: bool,
    bg_hex: &'static str,
    border_hex: &'static str,
    border_w: i32,
    radius: i32,
}

#[derive(Clone)]
struct UiNode {
    text: &'static str,
    style: UiStyle,
    children: Vec<UiNode>,
}

fn build_ui_tree() -> UiNode {
    let base_card = UiStyle {
        is_row: false,
        width_px: None,
        height_px: None,
        pad: 8,
        gap_x: 0,
        gap_y: 0,
        has_bg: true,
        has_border: true,
        bg_hex: "#f1f5f9",
        border_hex: "#94a3b8",
        border_w: 1,
        radius: 4,
    };
    let badge_st = UiStyle {
        is_row: false,
        width_px: Some(80),
        height_px: Some(24),
        pad: 0,
        gap_x: 0,
        gap_y: 0,
        has_bg: true,
        has_border: false,
        bg_hex: "#2563eb",
        border_hex: "#000000",
        border_w: 0,
        radius: 0,
    };
    let row_st = UiStyle {
        is_row: true,
        width_px: None,
        height_px: None,
        pad: 0,
        gap_x: 0,
        gap_y: 0,
        has_bg: false,
        has_border: false,
        bg_hex: "",
        border_hex: "",
        border_w: 0,
        radius: 0,
    };
    let text_st = UiStyle {
        is_row: false,
        width_px: None,
        height_px: None,
        pad: 0,
        gap_x: 0,
        gap_y: 0,
        has_bg: false,
        has_border: false,
        bg_hex: "",
        border_hex: "",
        border_w: 0,
        radius: 0,
    };
    let leaf = |txt: &'static str| UiNode {
        text: txt,
        style: text_st.clone(),
        children: vec![],
    };
    let card = |txt: &'static str| UiNode {
        text: "",
        style: base_card.clone(),
        children: vec![UiNode {
            text: "",
            style: text_st.clone(),
            children: vec![leaf(txt)],
        }],
    };
    let badge = |txt: &'static str| UiNode {
        text: txt,
        style: badge_st.clone(),
        children: vec![],
    };
    let row = |kids: Vec<UiNode>| UiNode {
        text: "",
        style: row_st.clone(),
        children: kids,
    };
    UiNode {
        text: "",
        style: UiStyle {
            is_row: false,
            width_px: None,
            height_px: None,
            pad: 12,
            gap_x: 8,
            gap_y: 8,
            has_bg: true,
            has_border: false,
            bg_hex: "#ffffff",
            border_hex: "",
            border_w: 0,
            radius: 0,
        },
        children: vec![
            row(vec![card("Alpha & Beta"), card("Gamma <Delta>"), badge("OK")]),
            row(vec![card("Metric 01"), card("Metric 02"), card("Metric 03")]),
            row(vec![card("Slot A"), card("Slot B"), badge("RUN")]),
        ],
    }
}

fn emit_node_svg(node: &UiNode, x: i32, y: i32, avail_w: i32, avail_h: i32, writer: &mut Writer<Cursor<Vec<u8>>>) {
    let w = node.style.width_px.unwrap_or(avail_w).max(0);
    let h = node.style.height_px.unwrap_or(avail_h).max(0);
    writer
        .write_event(Event::Start(BytesStart::new("g")))
        .unwrap();
    if node.style.has_bg || node.style.has_border {
        let mut r = BytesStart::new("rect");
        r.push_attribute(("x", x.to_string().as_str()));
        r.push_attribute(("y", y.to_string().as_str()));
        r.push_attribute(("width", w.to_string().as_str()));
        r.push_attribute(("height", h.to_string().as_str()));
        if node.style.radius > 0 {
            let rs = node.style.radius.to_string();
            r.push_attribute(("rx", rs.as_str()));
            r.push_attribute(("ry", rs.as_str()));
        }
        r.push_attribute(("fill", if node.style.has_bg { node.style.bg_hex } else { "none" }));
        if node.style.has_border {
            r.push_attribute(("stroke", node.style.border_hex));
            r.push_attribute(("stroke-width", node.style.border_w.to_string().as_str()));
        }
        writer.write_event(Event::Empty(r)).unwrap();
    }
    if !node.text.is_empty() {
        let mut t = BytesStart::new("text");
        t.push_attribute(("x", (x + node.style.pad).to_string().as_str()));
        t.push_attribute(("y", (y + node.style.pad + 14).to_string().as_str()));
        writer.write_event(Event::Start(t)).unwrap();
        writer
            .write_event(Event::Text(BytesText::new(node.text)))
            .unwrap();
        writer
            .write_event(Event::End(BytesEnd::new("text")))
            .unwrap();
    }
    let n = node.children.len() as i32;
    if n > 0 {
        let ix = x + node.style.pad;
        let iy = y + node.style.pad;
        let iw = (w - 2 * node.style.pad).max(0);
        let ih = (h - 2 * node.style.pad).max(0);
        if node.style.is_row {
            let eq_w = ((iw - node.style.gap_x * (n - 1)) / n).max(0);
            let mut cx = ix;
            for ch in &node.children {
                let cw = ch.style.width_px.unwrap_or(eq_w).max(0);
                let ch_h = ch.style.height_px.unwrap_or(ih).max(0);
                emit_node_svg(ch, cx, iy, cw, ch_h, writer);
                cx += cw + node.style.gap_x;
            }
        } else {
            let eq_h = ((ih - node.style.gap_y * (n - 1)) / n).max(0);
            let mut cy = iy;
            for ch in &node.children {
                let cw = ch.style.width_px.unwrap_or(iw).max(0);
                let ch_h = ch.style.height_px.unwrap_or(eq_h).max(0);
                emit_node_svg(ch, ix, cy, cw, ch_h, writer);
                cy += ch_h + node.style.gap_y;
            }
        }
    }
    writer.write_event(Event::End(BytesEnd::new("g"))).unwrap();
}

fn render_tree_to_svg(root: &UiNode, w: i32, h: i32) -> String {
    let mut writer = Writer::new(Cursor::new(Vec::new()));
    let mut svg = BytesStart::new("svg");
    svg.push_attribute(("xmlns", "http://www.w3.org/2000/svg"));
    svg.push_attribute(("width", w.to_string().as_str()));
    svg.push_attribute(("height", h.to_string().as_str()));
    svg.push_attribute(("viewBox", format!("0 0 {w} {h}").as_str()));
    writer.write_event(Event::Start(svg)).unwrap();
    emit_node_svg(root, 0, 0, w, h, &mut writer);
    writer
        .write_event(Event::End(BytesEnd::new("svg")))
        .unwrap();
    String::from_utf8(writer.into_inner().into_inner()).unwrap_or_default()
}

fn bench_phase1() -> i64 {
    let esc_input = black_box(r#"<svg viewBox="0 0 100 100"><text>alpha & beta <gamma></text></svg>"#);
    let safe_svg = black_box(
        r##"<svg viewBox="0 0 200 120"><defs><linearGradient id="grad_1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient></defs><g><rect x="10" y="10" width="80" height="40" fill="url(#grad_1)"/><circle cx="140" cy="40" r="20" fill="#22c55e"/><path d="M10 80 L190 80" stroke="#0f172a"/><text x="20" y="35">alpha &amp; beta</text></g></svg>"##,
    );
    let bad_svg = black_box(
        r#"<svg viewBox="0 0 200 120" onclick="bad()"><g><rect x="10" y="10" width="80" height="40"/></g><script>bad()</script></svg>"#,
    );

    let mut c1a = 0_i64;
    for _ in 0..2_000_usize {
        let esc = escape(esc_input);
        let safe_ref = i64::from(is_safe_svg_local_ref("#grad_1"));
        let bad_ref = i64::from(is_safe_svg_local_ref("javascript:alert(1)"));
        let rejected_bad = i64::from(sanitize_svg_quick_xml(bad_svg).is_err());
        let san_digest = match sanitize_svg_quick_xml(safe_svg) {
            Ok(out) => {
                let no_script = i64::from(!out.contains("<script"));
                let no_click = i64::from(!out.contains("onclick"));
                let rect_cnt = count_substr(&out, "<rect");
                let stop_cnt = count_substr(&out, "<stop");
                let text_ok = i64::from(out.contains("alpha &amp; beta"));
                rejected_bad * 10_007
                    + no_script * 1009
                    + no_click * 131
                    + rect_cnt * 37
                    + stop_cnt * 17
                    + text_ok
            }
            Err(_) => 0,
        };
        c1a = (c1a * 131 + (esc.len() as i64) + safe_ref * 3 + bad_ref + san_digest) % MOD;
    }

    let tree = build_ui_tree();
    let mut c1b = 0_i64;
    for _ in 0..200_usize {
        let svg = render_tree_to_svg(&tree, 640, 480);
        let rects = count_substr(&svg, "<rect");
        let texts = count_substr(&svg, "<text");
        let has_amp = i64::from(svg.contains("Alpha &amp; Beta"));
        let has_lt = i64::from(svg.contains("Gamma &lt;Delta&gt;"));
        let d = rects * 1009 + texts * 131 + has_amp * 17 + has_lt;
        c1b = (c1b * 131 + d) % MOD;
    }

    (c1a * 131 + c1b) % MOD
}

// ---- Phase 2: TCNV v1 wire codec, damage, and geometry ----

#[derive(Clone)]
enum CanvasNum {
    Lit(f64),
    Slot(u32),
}

#[derive(Clone, Copy)]
struct Rgba {
    r: u8,
    g: u8,
    b: u8,
    a: u8,
}

#[derive(Clone)]
enum PaintStyle {
    Color(Rgba),
    LinearGrad(CanvasNum, CanvasNum, CanvasNum, CanvasNum, Vec<(CanvasNum, Rgba)>),
    RadialGrad(
        CanvasNum,
        CanvasNum,
        CanvasNum,
        CanvasNum,
        CanvasNum,
        CanvasNum,
        Vec<(CanvasNum, Rgba)>,
    ),
}

#[derive(Clone)]
enum CanvasOp {
    Save,
    Restore,
    Transform([CanvasNum; 6]),
    FillStyle(PaintStyle),
    StrokeStyle(PaintStyle),
    LineWidth(CanvasNum),
    ClearShadow,
    BeginPath,
    MoveTo(CanvasNum, CanvasNum),
    LineTo(CanvasNum, CanvasNum),
    QuadTo(CanvasNum, CanvasNum, CanvasNum, CanvasNum),
    BezierTo(CanvasNum, CanvasNum, CanvasNum, CanvasNum, CanvasNum, CanvasNum),
    Arc(CanvasNum, CanvasNum, CanvasNum, CanvasNum, CanvasNum, bool),
    RoundRect(CanvasNum, CanvasNum, CanvasNum, CanvasNum, CanvasNum),
    ClosePath,
    Fill(u8),
    Stroke,
    FillRect(CanvasNum, CanvasNum, CanvasNum, CanvasNum),
    StrokeRect(CanvasNum, CanvasNum, CanvasNum, CanvasNum),
    SetFont(String, CanvasNum, u16),
    FillText(String, CanvasNum, CanvasNum),
}

fn push_num(out: &mut Vec<u8>, n: &CanvasNum) {
    match *n {
        CanvasNum::Lit(v) => {
            out.push(0);
            out.extend_from_slice(&v.to_le_bytes());
        }
        CanvasNum::Slot(id) => {
            out.push(1);
            out.extend_from_slice(&id.to_le_bytes());
        }
    }
}

fn push_rgba(out: &mut Vec<u8>, c: Rgba) {
    out.extend_from_slice(&[c.r, c.g, c.b, c.a]);
}

fn push_str(out: &mut Vec<u8>, s: &str) {
    out.extend_from_slice(&(s.len() as u32).to_le_bytes());
    out.extend_from_slice(s.as_bytes());
}

fn push_paint(out: &mut Vec<u8>, p: &PaintStyle) {
    match p {
        PaintStyle::Color(c) => {
            out.push(0);
            push_rgba(out, *c);
        }
        PaintStyle::LinearGrad(x0, y0, x1, y1, stops) => {
            out.push(1);
            push_num(out, x0);
            push_num(out, y0);
            push_num(out, x1);
            push_num(out, y1);
            out.extend_from_slice(&(stops.len() as u16).to_le_bytes());
            for (off, c) in stops {
                push_num(out, off);
                push_rgba(out, *c);
            }
        }
        PaintStyle::RadialGrad(x0, y0, r0, x1, y1, r1, stops) => {
            out.push(2);
            push_num(out, x0);
            push_num(out, y0);
            push_num(out, r0);
            push_num(out, x1);
            push_num(out, y1);
            push_num(out, r1);
            out.extend_from_slice(&(stops.len() as u16).to_le_bytes());
            for (off, c) in stops {
                push_num(out, off);
                push_rgba(out, *c);
            }
        }
    }
}

fn encode_canvas_ops(ops: &[CanvasOp]) -> Vec<u8> {
    let mut out = Vec::with_capacity(12 + ops.len() * 16);
    out.extend_from_slice(b"TCNV");
    out.extend_from_slice(&1_u16.to_le_bytes());
    out.extend_from_slice(&0_u16.to_le_bytes());
    out.extend_from_slice(&(ops.len() as u32).to_le_bytes());
    for op in ops {
        match op {
            CanvasOp::Save => out.push(1),
            CanvasOp::Restore => out.push(2),
            CanvasOp::Transform(m) => {
                out.push(3);
                for n in m {
                    push_num(&mut out, n);
                }
            }
            CanvasOp::ClearShadow => out.push(8),
            CanvasOp::FillStyle(p) => {
                out.push(9);
                push_paint(&mut out, p);
            }
            CanvasOp::StrokeStyle(p) => {
                out.push(10);
                push_paint(&mut out, p);
            }
            CanvasOp::LineWidth(w) => {
                out.push(11);
                push_num(&mut out, w);
            }
            CanvasOp::BeginPath => out.push(16),
            CanvasOp::MoveTo(x, y) => {
                out.push(17);
                push_num(&mut out, x);
                push_num(&mut out, y);
            }
            CanvasOp::LineTo(x, y) => {
                out.push(18);
                push_num(&mut out, x);
                push_num(&mut out, y);
            }
            CanvasOp::QuadTo(a, b, c, d) => {
                out.push(19);
                for n in [a, b, c, d] {
                    push_num(&mut out, n);
                }
            }
            CanvasOp::BezierTo(a, b, c, d, e, f) => {
                out.push(20);
                for n in [a, b, c, d, e, f] {
                    push_num(&mut out, n);
                }
            }
            CanvasOp::Arc(x, y, r, sa, ea, ccw) => {
                out.push(21);
                for n in [x, y, r, sa, ea] {
                    push_num(&mut out, n);
                }
                out.push(u8::from(*ccw));
            }
            CanvasOp::RoundRect(x, y, w, h, r) => {
                out.push(23);
                for n in [x, y, w, h, r] {
                    push_num(&mut out, n);
                }
            }
            CanvasOp::ClosePath => out.push(24),
            CanvasOp::Fill(rule) => {
                out.push(25);
                out.push(*rule);
            }
            CanvasOp::Stroke => out.push(26),
            CanvasOp::FillRect(x, y, w, h) => {
                out.push(28);
                for n in [x, y, w, h] {
                    push_num(&mut out, n);
                }
            }
            CanvasOp::StrokeRect(x, y, w, h) => {
                out.push(29);
                for n in [x, y, w, h] {
                    push_num(&mut out, n);
                }
            }
            CanvasOp::SetFont(fam, sz, wt) => {
                out.push(31);
                push_str(&mut out, fam);
                push_num(&mut out, sz);
                out.extend_from_slice(&(*wt).clamp(100, 900).to_le_bytes());
            }
            CanvasOp::FillText(txt, x, y) => {
                out.push(34);
                push_str(&mut out, txt);
                push_num(&mut out, x);
                push_num(&mut out, y);
            }
        }
    }
    out
}

fn read_u8(bs: &[u8], pos: &mut usize) -> Option<u8> {
    let b = *bs.get(*pos)?;
    *pos += 1;
    Some(b)
}
fn read_u16(bs: &[u8], pos: &mut usize) -> Option<u16> {
    let arr: [u8; 2] = bs.get(*pos..*pos + 2)?.try_into().ok()?;
    *pos += 2;
    Some(u16::from_le_bytes(arr))
}
fn read_u32(bs: &[u8], pos: &mut usize) -> Option<u32> {
    let arr: [u8; 4] = bs.get(*pos..*pos + 4)?.try_into().ok()?;
    *pos += 4;
    Some(u32::from_le_bytes(arr))
}
fn read_num(bs: &[u8], pos: &mut usize) -> Option<CanvasNum> {
    match read_u8(bs, pos)? {
        0 => {
            let arr: [u8; 8] = bs.get(*pos..*pos + 8)?.try_into().ok()?;
            *pos += 8;
            Some(CanvasNum::Lit(f64::from_le_bytes(arr)))
        }
        1 => Some(CanvasNum::Slot(read_u32(bs, pos)?)),
        _ => None,
    }
}
fn read_rgba(bs: &[u8], pos: &mut usize) -> Option<Rgba> {
    Some(Rgba {
        r: read_u8(bs, pos)?,
        g: read_u8(bs, pos)?,
        b: read_u8(bs, pos)?,
        a: read_u8(bs, pos)?,
    })
}
fn read_str(bs: &[u8], pos: &mut usize) -> Option<String> {
    let len = read_u32(bs, pos)? as usize;
    let slice = bs.get(*pos..*pos + len)?;
    *pos += len;
    Some(String::from_utf8(slice.to_vec()).ok()?)
}
fn read_paint(bs: &[u8], pos: &mut usize) -> Option<PaintStyle> {
    match read_u8(bs, pos)? {
        0 => Some(PaintStyle::Color(read_rgba(bs, pos)?)),
        1 => {
            let (x0, y0, x1, y1) = (
                read_num(bs, pos)?,
                read_num(bs, pos)?,
                read_num(bs, pos)?,
                read_num(bs, pos)?,
            );
            let cnt = read_u16(bs, pos)? as usize;
            let mut stops = Vec::with_capacity(cnt);
            for _ in 0..cnt {
                stops.push((read_num(bs, pos)?, read_rgba(bs, pos)?));
            }
            Some(PaintStyle::LinearGrad(x0, y0, x1, y1, stops))
        }
        2 => {
            let (x0, y0, r0) = (read_num(bs, pos)?, read_num(bs, pos)?, read_num(bs, pos)?);
            let (x1, y1, r1) = (read_num(bs, pos)?, read_num(bs, pos)?, read_num(bs, pos)?);
            let cnt = read_u16(bs, pos)? as usize;
            let mut stops = Vec::with_capacity(cnt);
            for _ in 0..cnt {
                stops.push((read_num(bs, pos)?, read_rgba(bs, pos)?));
            }
            Some(PaintStyle::RadialGrad(x0, y0, r0, x1, y1, r1, stops))
        }
        _ => None,
    }
}

fn decode_canvas_ops(bs: &[u8]) -> Option<Vec<CanvasOp>> {
    if bs.len() < 12 || &bs[..4] != b"TCNV" {
        return None;
    }
    let mut pos = 4;
    if read_u16(bs, &mut pos)? != 1 || read_u16(bs, &mut pos)? != 0 {
        return None;
    }
    let count = read_u32(bs, &mut pos)? as usize;
    let mut out = Vec::with_capacity(count);
    for _ in 0..count {
        let op = match read_u8(bs, &mut pos)? {
            1 => CanvasOp::Save,
            2 => CanvasOp::Restore,
            3 => CanvasOp::Transform([
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
            ]),
            8 => CanvasOp::ClearShadow,
            9 => CanvasOp::FillStyle(read_paint(bs, &mut pos)?),
            10 => CanvasOp::StrokeStyle(read_paint(bs, &mut pos)?),
            11 => CanvasOp::LineWidth(read_num(bs, &mut pos)?),
            16 => CanvasOp::BeginPath,
            17 => CanvasOp::MoveTo(read_num(bs, &mut pos)?, read_num(bs, &mut pos)?),
            18 => CanvasOp::LineTo(read_num(bs, &mut pos)?, read_num(bs, &mut pos)?),
            19 => CanvasOp::QuadTo(
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
            ),
            20 => CanvasOp::BezierTo(
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
            ),
            21 => CanvasOp::Arc(
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_u8(bs, &mut pos)? != 0,
            ),
            23 => CanvasOp::RoundRect(
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
            ),
            24 => CanvasOp::ClosePath,
            25 => CanvasOp::Fill(read_u8(bs, &mut pos)?),
            26 => CanvasOp::Stroke,
            28 => CanvasOp::FillRect(
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
            ),
            29 => CanvasOp::StrokeRect(
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
            ),
            31 => CanvasOp::SetFont(
                read_str(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_u16(bs, &mut pos)?,
            ),
            34 => CanvasOp::FillText(
                read_str(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
                read_num(bs, &mut pos)?,
            ),
            _ => return None,
        };
        out.push(op);
    }
    if pos != bs.len() {
        return None;
    }
    Some(out)
}

fn build_ops(shift_x: f64) -> Vec<CanvasOp> {
    let stops = vec![
        (CanvasNum::Lit(0.0), Rgba { r: 37, g: 99, b: 235, a: 255 }),
        (CanvasNum::Lit(1.0), Rgba { r: 14, g: 165, b: 233, a: 255 }),
    ];
    vec![
        CanvasOp::Save,
        CanvasOp::Transform([
            CanvasNum::Lit(1.0),
            CanvasNum::Lit(0.0),
            CanvasNum::Lit(0.0),
            CanvasNum::Lit(1.0),
            CanvasNum::Lit(shift_x),
            CanvasNum::Lit(4.0),
        ]),
        CanvasOp::FillStyle(PaintStyle::Color(Rgba { r: 241, g: 245, b: 249, a: 255 })),
        CanvasOp::StrokeStyle(PaintStyle::Color(Rgba { r: 15, g: 23, b: 42, a: 255 })),
        CanvasOp::LineWidth(CanvasNum::Lit(2.0)),
        CanvasOp::BeginPath,
        CanvasOp::MoveTo(CanvasNum::Lit(10.0), CanvasNum::Lit(10.0)),
        CanvasOp::LineTo(CanvasNum::Lit(110.0), CanvasNum::Lit(10.0)),
        CanvasOp::QuadTo(
            CanvasNum::Lit(150.0),
            CanvasNum::Lit(50.0),
            CanvasNum::Lit(110.0),
            CanvasNum::Lit(90.0),
        ),
        CanvasOp::BezierTo(
            CanvasNum::Lit(80.0),
            CanvasNum::Lit(120.0),
            CanvasNum::Lit(40.0),
            CanvasNum::Lit(120.0),
            CanvasNum::Lit(10.0),
            CanvasNum::Lit(90.0),
        ),
        CanvasOp::ClosePath,
        CanvasOp::Fill(0),
        CanvasOp::Stroke,
        CanvasOp::FillStyle(PaintStyle::LinearGrad(
            CanvasNum::Lit(0.0),
            CanvasNum::Lit(0.0),
            CanvasNum::Lit(120.0),
            CanvasNum::Lit(120.0),
            stops,
        )),
        CanvasOp::BeginPath,
        CanvasOp::Arc(
            CanvasNum::Lit(200.0),
            CanvasNum::Lit(80.0),
            CanvasNum::Lit(35.0),
            CanvasNum::Lit(0.0),
            CanvasNum::Lit(6.28),
            false,
        ),
        CanvasOp::Fill(0),
        CanvasOp::BeginPath,
        CanvasOp::RoundRect(
            CanvasNum::Lit(20.0),
            CanvasNum::Lit(140.0),
            CanvasNum::Lit(180.0),
            CanvasNum::Lit(60.0),
            CanvasNum::Lit(8.0),
        ),
        CanvasOp::Fill(0),
        CanvasOp::Stroke,
        CanvasOp::FillRect(
            CanvasNum::Lit(240.0),
            CanvasNum::Lit(40.0),
            CanvasNum::Lit(80.0),
            CanvasNum::Lit(50.0),
        ),
        CanvasOp::StrokeRect(
            CanvasNum::Lit(240.0),
            CanvasNum::Lit(110.0),
            CanvasNum::Lit(80.0),
            CanvasNum::Lit(50.0),
        ),
        CanvasOp::SetFont("sans-serif".into(), CanvasNum::Lit(14.0), 600),
        CanvasOp::FillText("tsukuyomi canvas".into(), CanvasNum::Lit(24.0), CanvasNum::Lit(175.0)),
        CanvasOp::FillRect(
            CanvasNum::Lit(340.0),
            CanvasNum::Lit(20.0),
            CanvasNum::Lit(40.0),
            CanvasNum::Lit(40.0),
        ),
        CanvasOp::StrokeRect(
            CanvasNum::Lit(340.0),
            CanvasNum::Lit(70.0),
            CanvasNum::Lit(40.0),
            CanvasNum::Lit(40.0),
        ),
        CanvasOp::FillStyle(PaintStyle::Color(Rgba { r: 34, g: 197, b: 94, a: 255 })),
        CanvasOp::FillRect(
            CanvasNum::Lit(340.0),
            CanvasNum::Lit(120.0),
            CanvasNum::Lit(40.0),
            CanvasNum::Lit(40.0),
        ),
        CanvasOp::FillStyle(PaintStyle::Color(Rgba { r: 239, g: 68, b: 68, a: 255 })),
        CanvasOp::FillRect(
            CanvasNum::Lit(340.0),
            CanvasNum::Lit(170.0),
            CanvasNum::Lit(40.0),
            CanvasNum::Lit(40.0),
        ),
        CanvasOp::LineWidth(CanvasNum::Lit(1.5)),
        CanvasOp::StrokeRect(
            CanvasNum::Lit(10.0),
            CanvasNum::Lit(10.0),
            CanvasNum::Lit(380.0),
            CanvasNum::Lit(220.0),
        ),
        CanvasOp::FillText("ok".into(), CanvasNum::Lit(350.0), CanvasNum::Lit(195.0)),
        CanvasOp::ClearShadow,
        CanvasOp::Restore,
    ]
}

#[derive(Clone, Copy)]
struct Pt2 {
    x: f64,
    y: f64,
}

struct Subpath {
    pts: Vec<Pt2>,
}

fn flatten_cubic(x0: f64, y0: f64, c1x: f64, c1y: f64, c2x: f64, c2y: f64, x1: f64, y1: f64, total: usize, out: &mut Vec<Pt2>) {
    for step in 0..=total {
        let t = (step as f64) / (total as f64);
        let mt = 1.0 - t;
        let mt2 = mt * mt;
        let t2 = t * t;
        out.push(Pt2 {
            x: mt2 * mt * x0 + 3.0 * mt2 * t * c1x + 3.0 * mt * t2 * c2x + t2 * t * x1,
            y: mt2 * mt * y0 + 3.0 * mt2 * t * c1y + 3.0 * mt * t2 * c2y + t2 * t * y1,
        });
    }
}

fn flatten_quad(x0: f64, y0: f64, cpx: f64, cpy: f64, x1: f64, y1: f64, start: usize, total: usize, out: &mut Vec<Pt2>) {
    for step in start..=total {
        let t = (step as f64) / (total as f64);
        let mt = 1.0 - t;
        out.push(Pt2 {
            x: mt * mt * x0 + 2.0 * mt * t * cpx + t * t * x1,
            y: mt * mt * y0 + 2.0 * mt * t * cpy + t * t * y1,
        });
    }
}

fn flatten_arc(cx: f64, cy: f64, r: f64, sa: f64, delta: f64, total: usize, out: &mut Vec<Pt2>) {
    for step in 0..=total {
        let t = (step as f64) / (total as f64);
        let ang = sa + delta * t;
        out.push(Pt2 {
            x: cx + r * ang.cos(),
            y: cy + r * ang.sin(),
        });
    }
}

fn build_geometry_subpaths() -> Vec<Subpath> {
    let mut out = Vec::with_capacity(3);
    let mut p1 = Vec::new();
    flatten_cubic(10.0, 10.0, 80.0, 5.0, 120.0, 95.0, 180.0, 90.0, 16, &mut p1);
    flatten_quad(180.0, 90.0, 120.0, 150.0, 10.0, 100.0, 1, 12, &mut p1);
    out.push(Subpath { pts: p1 });
    let mut p2 = Vec::new();
    flatten_arc(90.0, 80.0, 30.0, 0.0, TWO_PI, 16, &mut p2);
    out.push(Subpath { pts: p2 });
    let mut p3 = Vec::new();
    let (x, y, w, h, r) = (40.0_f64, 40.0_f64, 100.0_f64, 80.0_f64, 12.0_f64);
    flatten_arc(x + w - r, y + r, r, -HALF_PI, HALF_PI, 8, &mut p3);
    flatten_arc(x + w - r, y + h - r, r, 0.0, HALF_PI, 8, &mut p3);
    flatten_arc(x + r, y + h - r, r, HALF_PI, HALF_PI, 8, &mut p3);
    flatten_arc(x + r, y + r, r, PI, HALF_PI, 8, &mut p3);
    out.push(Subpath { pts: p3 });
    out
}

fn subpaths_contain(sps: &[Subpath], even_odd: bool, px: f64, py: f64) -> bool {
    let mut acc = 0_i64;
    for sp in sps {
        let n = sp.pts.len();
        if n < 3 {
            continue;
        }
        for i in 0..n {
            let a = sp.pts[i];
            let b = sp.pts[(i + 1) % n];
            if even_odd {
                if (a.y > py) != (b.y > py) {
                    let t = (py - a.y) / (b.y - a.y);
                    if px < a.x + t * (b.x - a.x) {
                        acc += 1;
                    }
                }
            } else {
                let cross = (b.x - a.x) * (py - a.y) - (px - a.x) * (b.y - a.y);
                if a.y <= py {
                    if b.y > py && cross > 0.0 {
                        acc += 1;
                    }
                } else if b.y <= py && cross < 0.0 {
                    acc -= 1;
                }
            }
        }
    }
    if even_odd { acc % 2 != 0 } else { acc != 0 }
}

fn subpaths_stroke(sps: &[Subpath], line_w: f64, px: f64, py: f64) -> bool {
    let tol_sq = (line_w / 2.0) * (line_w / 2.0);
    for sp in sps {
        let n = sp.pts.len();
        for i in 0..n {
            let a = sp.pts[i];
            let b = sp.pts[(i + 1) % n];
            let dx = b.x - a.x;
            let dy = b.y - a.y;
            let len_sq = dx * dx + dy * dy;
            let d2 = if len_sq <= 0.0 {
                (px - a.x).powi(2) + (py - a.y).powi(2)
            } else {
                let t = (((px - a.x) * dx + (py - a.y) * dy) / len_sq).clamp(0.0, 1.0);
                (px - (a.x + t * dx)).powi(2) + (py - (a.y + t * dy)).powi(2)
            };
            if d2 <= tol_sq {
                return true;
            }
        }
    }
    false
}

fn bounds_of_subpaths(sps: &[Subpath]) -> Option<(f64, f64, f64, f64)> {
    let mut min_x = f64::INFINITY;
    let mut min_y = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_y = f64::NEG_INFINITY;
    for sp in sps {
        for p in &sp.pts {
            min_x = min_x.min(p.x);
            min_y = min_y.min(p.y);
            max_x = max_x.max(p.x);
            max_y = max_y.max(p.y);
        }
    }
    if min_x.is_finite() {
        Some((min_x, min_y, max_x - min_x, max_y - min_y))
    } else {
        None
    }
}

fn bench_phase2() -> i64 {
    let ops_a = build_ops(0.0);
    let ops_b = build_ops(12.0);
    let mut c2a = 0_i64;
    for _ in 0..1_000_usize {
        let bytes = encode_canvas_ops(&ops_a);
        let dec_len = decode_canvas_ops(&bytes).map_or(-1, |v| v.len() as i64);
        let bytes_b = encode_canvas_ops(&ops_b);
        let dmg_flag = i64::from(bytes != bytes_b);
        let d = ((bytes.len() as i64) * 1009 + dec_len * 131 + dmg_flag * 17) % MOD;
        c2a = (c2a * 131 + d) % MOD;
    }

    let mut c2b = 0_i64;
    for _ in 0..200_usize {
        let sps = build_geometry_subpaths();
        let (mut nz, mut eo, mut st) = (0_i64, 0_i64, 0_i64);
        for idx in 0..100 {
            let gx = ((idx % 10) as f64) * 20.0 + 5.0;
            let gy = ((idx / 10) as f64) * 16.0 + 5.0;
            nz += i64::from(subpaths_contain(&sps, false, gx, gy));
            eo += i64::from(subpaths_contain(&sps, true, gx, gy));
            st += i64::from(subpaths_stroke(&sps, 8.0, gx, gy));
        }
        let b_sum = bounds_of_subpaths(&sps).map_or(0, |(bx, by, bw, bh)| {
            bx.round() as i64 + by.round() as i64 + bw.round() as i64 + bh.round() as i64
        });
        let d = (nz * 1009 + eo * 131 + st * 17 + b_sum) % MOD;
        c2b = (c2b * 131 + d) % MOD;
    }

    (c2a * 131 + c2b) % MOD
}

// ---- Phase 3: PNG codec/resize (png crate) + dirty-rect VideoScene ----

fn resize_rgba_nearest(src: &[u8], sw: usize, sh: usize, dw: usize, dh: usize) -> Vec<u8> {
    let mut out = vec![0_u8; dw * dh * 4];
    for dy in 0..dh {
        let sy = dy * sh / dh;
        for dx in 0..dw {
            let sx = dx * sw / dw;
            let si = (sy * sw + sx) * 4;
            let di = (dy * dw + dx) * 4;
            out[di..di + 4].copy_from_slice(&src[si..si + 4]);
        }
    }
    out
}

fn pack_rgba(r: i64, g: i64, b: i64, a: i64) -> i64 {
    ((r & 255) << 24) | ((g & 255) << 16) | ((b & 255) << 8) | (a & 255)
}

fn blend_rgba_over(src: i64, dst: i64) -> i64 {
    let sa = src & 255;
    if sa <= 0 {
        return dst;
    }
    if sa >= 255 {
        return src;
    }
    let da = dst & 255;
    if da <= 0 {
        return src;
    }
    let sr = (src >> 24) & 255;
    let sg = (src >> 16) & 255;
    let sb = (src >> 8) & 255;
    let dr = (dst >> 24) & 255;
    let dg = (dst >> 16) & 255;
    let db = (dst >> 8) & 255;
    let inv_sa = 255 - sa;
    let out_a = (sa + (da * inv_sa + 127) / 255).min(255);
    if out_a <= 0 || out_a > 255 {
        return 0;
    }
    let denom = out_a * 255;
    let half = denom / 2;
    let r = ((sr * sa * 255 + dr * da * inv_sa + half) / denom).min(255);
    let g = ((sg * sa * 255 + dg * da * inv_sa + half) / denom).min(255);
    let b = ((sb * sa * 255 + db * da * inv_sa + half) / denom).min(255);
    pack_rgba(r, g, b, out_a)
}

#[derive(Clone, Copy, PartialEq, Eq)]
struct VideoRectSlot {
    id: i64,
    x: i64,
    y: i64,
    w: i64,
    h: i64,
    rgba: i64,
}

fn clip_slot(s: VideoRectSlot, w: i64, h: i64) -> (i64, i64, i64, i64) {
    if s.w <= 0 || s.h <= 0 {
        return (0, 0, 0, 0);
    }
    let x0 = s.x.clamp(0, w);
    let y0 = s.y.clamp(0, h);
    let x1 = (s.x + s.w).clamp(0, w);
    let y1 = (s.y + s.h).clamp(0, h);
    if x0 >= x1 || y0 >= y1 {
        (0, 0, 0, 0)
    } else {
        (x0, y0, x1, y1)
    }
}

fn slots_overlap(a: VideoRectSlot, b: VideoRectSlot, w: i64, h: i64) -> bool {
    let (ax0, ay0, ax1, ay1) = clip_slot(a, w, h);
    let (bx0, by0, bx1, by1) = clip_slot(b, w, h);
    ax0 < ax1 && bx0 < bx1 && ax1 > bx0 && bx1 > ax0 && ay1 > by0 && by1 > ay0
}

fn hash_pixels_range(pixels: &[i64], lo: usize, hi: usize) -> i64 {
    if lo >= hi {
        return 0;
    }
    if hi - lo == 1 {
        let px_part = ((pixels[lo] % HASH_MOD) * 257) % HASH_MOD;
        let idx_part = ((((lo as i64) + 1) % HASH_MOD) * 131) % HASH_MOD;
        return (px_part + idx_part + 1) % HASH_MOD;
    }
    let mid = lo + (hi - lo) / 2;
    let lh = hash_pixels_range(pixels, lo, mid);
    let rh = hash_pixels_range(pixels, mid, hi);
    (((lh * 65_537) % HASH_MOD) + ((rh * 257) % HASH_MOD) + 17) % HASH_MOD
}

fn bench_phase3() -> i64 {
    let mut c3a = 0_i64;
    for _ in 0..40_usize {
        let mut rgba = Vec::with_capacity(32 * 32 * 4);
        for _ in 0..(32 * 32) {
            rgba.extend_from_slice(&[64_u8, 128_u8, 192_u8, 255_u8]);
        }
        let resized = resize_rgba_nearest(&rgba, 32, 32, 48, 48);
        let mut png_bytes = Vec::new();
        {
            let mut enc = Encoder::new(&mut png_bytes, 48, 48);
            enc.set_color(ColorType::Rgba);
            enc.set_depth(BitDepth::Eight);
            let mut writer = enc.write_header().unwrap();
            writer.write_image_data(&resized).unwrap();
        }
        let valid = i64::from(png_bytes.starts_with(b"\x89PNG\r\n\x1a\n"));
        let dec = Decoder::new(Cursor::new(&png_bytes));
        let reader = dec.read_info().unwrap();
        let info = reader.info();
        let (dw, dh) = (info.width as i64, info.height as i64);
        let mut px_sum = 0_i64;
        for &b in &resized {
            px_sum = (px_sum + i64::from(b)) % MOD;
        }
        let d = (valid * 1009 + dw * 131 + dh * 17 + px_sum) % MOD;
        c3a = (c3a * 131 + d) % MOD;
    }

    let (w, h) = (64_i64, 48_i64);
    let total_px = (w * h) as usize;
    let bg = pack_rgba(15, 23, 42, 255);
    let mut pixels = vec![bg; total_px];
    let mut prev_slots: HashMap<i64, VideoRectSlot> = HashMap::new();
    let mut prev_order: Vec<i64> = Vec::new();
    let mut has_rendered = false;

    let mut c3b = 0_i64;
    for frame in 0..30_i64 {
        let mut next_slots = Vec::with_capacity(12);
        let mut next_map = HashMap::with_capacity(12);
        let mut next_order = Vec::with_capacity(12);
        for i in 0..12_i64 {
            let slot = VideoRectSlot {
                id: i,
                x: (i * 7 + frame * (i % 3 + 1)) % 52,
                y: (i * 5 + frame * (i % 2 + 1)) % 36,
                w: 10 + (i % 5) * 2,
                h: 8 + (i % 4) * 2,
                rgba: pack_rgba(
                    (i * 37 + 40) % 256,
                    (i * 53 + 80) % 256,
                    (i * 71 + 120) % 256,
                    if i % 2 == 0 { 255 } else { 160 },
                ),
            };
            next_slots.push(slot);
            next_map.insert(i, slot);
            next_order.push(i);
        }

        let (dirty_slots, dirty_pixels) = if !has_rendered {
            has_rendered = true;
            pixels.fill(bg);
            for &s in &next_slots {
                let (x0, y0, x1, y1) = clip_slot(s, w, h);
                for yy in y0..y1 {
                    for xx in x0..x1 {
                        let idx = (yy * w + xx) as usize;
                        pixels[idx] = blend_rgba_over(s.rgba, pixels[idx]);
                    }
                }
            }
            (next_order.len() as i64, total_px as i64)
        } else {
            let mut dirty_ids = HashSet::new();
            let mut erased = Vec::new();
            for &sid in &prev_order {
                let p = prev_slots[&sid];
                match next_map.get(&sid) {
                    None => {
                        dirty_ids.insert(sid);
                        erased.push(p);
                    }
                    Some(&n) if n != p => {
                        dirty_ids.insert(sid);
                        erased.push(p);
                    }
                    _ => {}
                }
            }
            for &sid in &next_order {
                if !prev_slots.contains_key(&sid) {
                    dirty_ids.insert(sid);
                }
            }
            let mut dirty_mask = vec![false; total_px];
            let mut dirty_count = 0_i64;
            for &es in &erased {
                let (x0, y0, x1, y1) = clip_slot(es, w, h);
                for yy in y0..y1 {
                    for xx in x0..x1 {
                        let idx = (yy * w + xx) as usize;
                        pixels[idx] = bg;
                        if !dirty_mask[idx] {
                            dirty_mask[idx] = true;
                            dirty_count += 1;
                        }
                    }
                }
            }
            for &s in &next_slots {
                let touches = !dirty_ids.contains(&s.id)
                    && erased.iter().any(|&es| slots_overlap(s, es, w, h));
                if dirty_ids.contains(&s.id) || touches {
                    let (x0, y0, x1, y1) = clip_slot(s, w, h);
                    for yy in y0..y1 {
                        for xx in x0..x1 {
                            let idx = (yy * w + xx) as usize;
                            pixels[idx] = blend_rgba_over(s.rgba, pixels[idx]);
                            if !dirty_mask[idx] {
                                dirty_mask[idx] = true;
                                dirty_count += 1;
                            }
                        }
                    }
                }
            }
            (dirty_ids.len() as i64, dirty_count)
        };

        prev_slots = next_map;
        prev_order = next_order;
        let body = hash_pixels_range(&pixels, 0, total_px);
        let dims = ((w % HASH_MOD) * 1009 + (h % HASH_MOD) * 17) % HASH_MOD;
        let checksum = (((body * 257) % HASH_MOD) + dims + 31) % HASH_MOD;
        let step = (dirty_slots * 1009 + dirty_pixels * 17 + checksum % MOD) % MOD;
        c3b = (c3b * 131 + step) % MOD;
    }

    (c3a * 131 + c3b) % MOD
}

fn main() {
    let c1 = bench_phase1();
    let c2 = bench_phase2();
    let c3 = bench_phase3();
    let total = ((c1 * 131 + c2) % MOD * 131 + c3) % MOD;
    println!("media_svg_canvas={total}");
}
