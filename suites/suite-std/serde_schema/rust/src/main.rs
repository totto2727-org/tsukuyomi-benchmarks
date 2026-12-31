use quick_xml::Reader;
use quick_xml::Writer;
use quick_xml::events::{BytesEnd, BytesStart, BytesText, Event};
use regex::Regex;
use serde::{Deserialize, Serialize};
use std::hint::black_box;
use std::io::Cursor;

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

#[derive(Debug, Serialize, Deserialize)]
struct ServiceConfig {
    name: String,
    contact: String,
    port: i64,
    replicas: i64,
}

fn is_valid_email(s: &str) -> bool {
    if s.len() > 254 {
        return false;
    }
    let parts: Vec<&str> = s.split('@').collect();
    if parts.len() != 2 {
        return false;
    }
    let user = parts[0];
    let domain = parts[1];
    if user.is_empty() || user.len() > 64 || user.starts_with('.') || user.ends_with('.') || user.contains("..") {
        return false;
    }
    if !user.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'+' | b'.' | b'-')) {
        return false;
    }
    let labels: Vec<&str> = domain.split('.').collect();
    if labels.len() < 2 {
        return false;
    }
    labels.iter().all(|lbl| {
        !lbl.is_empty()
            && lbl.len() <= 63
            && lbl.as_bytes()[0].is_ascii_alphanumeric()
            && lbl.as_bytes()[lbl.len() - 1].is_ascii_alphanumeric()
            && lbl.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
    })
}

fn is_trimmed(s: &str) -> bool {
    s.trim() == s
}

fn validate_cfg(cfg: &ServiceConfig) -> bool {
    !cfg.name.is_empty()
        && is_trimmed(&cfg.name)
        && is_valid_email(&cfg.contact)
        && (0..=65535).contains(&cfg.port)
        && cfg.replicas > 0
}

fn json_extract(v: &serde_json::Value) -> i64 {
    let id = v.get("id").and_then(|x| x.as_i64()).unwrap_or(0);
    let name_h = v
        .get("name")
        .and_then(|x| x.as_str())
        .map(|s| hash_bytes(s.as_bytes(), 0))
        .unwrap_or(0);
    let tags_len = v
        .get("tags")
        .and_then(|x| x.as_array())
        .map(|a| a.len() as i64)
        .unwrap_or(0);
    let spd = v
        .get("stats")
        .and_then(|s| s.get("spd"))
        .and_then(|x| x.as_i64())
        .unwrap_or(0);
    mod_norm(id * 1009 + name_h * 31 + tags_len * 13 + spd)
}

fn yaml_extract(v: &serde_yaml_ng::Value) -> i64 {
    let name_h = v
        .get("service")
        .and_then(|x| x.as_str())
        .map(|s| hash_bytes(s.as_bytes(), 0))
        .unwrap_or(0);
    let enabled = i64::from(v.get("enabled").and_then(|x| x.as_bool()).unwrap_or(false));
    let port = v.get("port").and_then(|x| x.as_i64()).unwrap_or(0);
    let items_len = v
        .get("regions")
        .and_then(|x| x.as_sequence())
        .map(|a| a.len() as i64)
        .unwrap_or(0);
    let note_h = v
        .get("meta")
        .and_then(|m| m.get("note"))
        .and_then(|x| x.as_str())
        .map(|s| hash_bytes(s.as_bytes(), 0))
        .unwrap_or(0);
    mod_norm(name_h * 31 + enabled * 10_007 + port * 17 + items_len * 13 + note_h)
}

fn toml_extract(v: &toml::Value) -> i64 {
    let pkg_name_h = v
        .get("package")
        .and_then(|p| p.get("name"))
        .and_then(|x| x.as_str())
        .map(|s| hash_bytes(s.as_bytes(), 0))
        .unwrap_or(0);
    let edition = v
        .get("package")
        .and_then(|p| p.get("edition"))
        .and_then(|x| x.as_integer())
        .unwrap_or(0);
    let feat_len = v
        .get("features")
        .and_then(|x| x.as_array())
        .map(|a| a.len() as i64)
        .unwrap_or(0);
    let bin_count = v
        .get("bin")
        .and_then(|x| x.as_array())
        .map(|a| a.len() as i64)
        .unwrap_or(0);
    let opt = i64::from(
        v.get("profile")
            .and_then(|p| p.get("lto"))
            .and_then(|x| x.as_bool())
            .unwrap_or(false),
    );
    mod_norm(pkg_name_h * 31 + edition * 13 + feat_len * 7 + bin_count * 1009 + opt)
}

#[derive(Clone)]
struct XmlElem {
    name: String,
    attrs: Vec<(String, String)>,
    children: Vec<XmlNode>,
}

#[derive(Clone)]
enum XmlNode {
    Elem(XmlElem),
    Text(String),
}

fn parse_xml_dom(raw: &str) -> XmlElem {
    let mut reader = Reader::from_str(raw);
    let mut stack: Vec<XmlElem> = Vec::new();
    let mut root: Option<XmlElem> = None;
    loop {
        match reader.read_event() {
            Ok(Event::Start(e)) => {
                let name = String::from_utf8_lossy(e.name().as_ref()).into_owned();
                let mut attrs = Vec::new();
                for a in e.attributes().flatten() {
                    let k = String::from_utf8_lossy(a.key.as_ref()).into_owned();
                    let v = a.unescape_value().unwrap().into_owned();
                    attrs.push((k, v));
                }
                stack.push(XmlElem {
                    name,
                    attrs,
                    children: Vec::new(),
                });
            }
            Ok(Event::End(_)) => {
                let el = stack.pop().unwrap();
                if let Some(parent) = stack.last_mut() {
                    parent.children.push(XmlNode::Elem(el));
                } else {
                    root = Some(el);
                }
            }
            Ok(Event::Text(t)) => {
                let s = t.unescape().unwrap().into_owned();
                if let Some(parent) = stack.last_mut() {
                    parent.children.push(XmlNode::Text(s));
                }
            }
            Ok(Event::Eof) => break,
            Ok(_) => {}
            Err(e) => panic!("xml parse error: {e}"),
        }
    }
    root.unwrap()
}

fn write_xml_elem(w: &mut Writer<Cursor<Vec<u8>>>, el: &XmlElem) {
    let mut start = BytesStart::new(&el.name);
    for (k, v) in &el.attrs {
        start.push_attribute((k.as_str(), v.as_str()));
    }
    w.write_event(Event::Start(start)).unwrap();
    for ch in &el.children {
        match ch {
            XmlNode::Elem(sub) => write_xml_elem(w, sub),
            XmlNode::Text(t) => w.write_event(Event::Text(BytesText::new(t))).unwrap(),
        }
    }
    w.write_event(Event::End(BytesEnd::new(&el.name))).unwrap();
}

fn stringify_xml_dom(root: &XmlElem) -> String {
    let mut w = Writer::new(Cursor::new(Vec::new()));
    write_xml_elem(&mut w, root);
    String::from_utf8(w.into_inner().into_inner()).unwrap()
}

fn xml_text_content(el: &XmlElem, out: &mut String) {
    for ch in &el.children {
        match ch {
            XmlNode::Text(t) => out.push_str(t),
            XmlNode::Elem(sub) => xml_text_content(sub, out),
        }
    }
}

fn xml_find_by_tag<'a>(el: &'a XmlElem, tag: &str, out: &mut Vec<&'a XmlElem>) {
    if el.name == tag {
        out.push(el);
    }
    for ch in &el.children {
        if let XmlNode::Elem(sub) = ch {
            xml_find_by_tag(sub, tag, out);
        }
    }
}

fn xml_loop(raw: &str, n: usize) -> i64 {
    let mut acc = 0_i64;
    for _ in 0..n {
        let doc1 = parse_xml_dom(raw);
        let encoded = stringify_xml_dom(&doc1);
        let doc2 = parse_xml_dom(&encoded);
        let mut items = Vec::new();
        xml_find_by_tag(&doc2, "item", &mut items);
        let mut sum = 0_i64;
        for el in &items {
            let id_h = el
                .attrs
                .iter()
                .find(|(k, _)| k == "id")
                .map(|(_, v)| hash_bytes(v.as_bytes(), 0))
                .unwrap_or(0);
            let mut txt = String::new();
            xml_text_content(el, &mut txt);
            let txt_h = hash_bytes(txt.as_bytes(), 0);
            sum = mod_norm(sum * 31 + id_h * 13 + txt_h);
        }
        let delta = mod_norm((items.len() as i64) * 1009 + sum);
        acc = mod_norm(acc * 131 + delta);
    }
    acc
}

fn parse_csv_rows(raw: &str) -> Vec<Vec<String>> {
    let mut rdr = csv::ReaderBuilder::new()
        .has_headers(false)
        .from_reader(raw.as_bytes());
    let mut rows = Vec::new();
    for rec in rdr.records() {
        let r = rec.unwrap();
        rows.push(r.iter().map(str::to_owned).collect());
    }
    rows
}

fn stringify_csv_rows(rows: &[Vec<String>]) -> String {
    let mut wtr = csv::WriterBuilder::new().from_writer(Vec::new());
    for row in rows {
        wtr.write_record(row).unwrap();
    }
    String::from_utf8(wtr.into_inner().unwrap()).unwrap()
}

fn csv_loop(raw: &str, n: usize) -> i64 {
    let mut acc = 0_i64;
    for _ in 0..n {
        let rows1 = parse_csv_rows(raw);
        let encoded = stringify_csv_rows(&rows1);
        let rows2 = parse_csv_rows(&encoded);
        let mut sum = 0_i64;
        for row in &rows2 {
            let mut row_h = 0_i64;
            for f in row {
                row_h = hash_bytes(f.as_bytes(), row_h);
            }
            sum = mod_norm(sum * 31 + (row.len() as i64) * 7 + row_h);
        }
        let delta = mod_norm((rows2.len() as i64) * 1009 + sum);
        acc = mod_norm(acc * 131 + delta);
    }
    acc
}

fn main() {
    let j = black_box(
        r#"{"id":25,"name":"pikachu-東京","tags":["electric","fast"],"stats":{"hp":35,"atk":55,"def":40,"spd":90}}"#,
    );
    let y = black_box(
        "service: gateway\nenabled: true\nport: 8443\nregions:\n  - ap-northeast-1\n  - us-east-1\n  - eu-central-1\nmeta:\n  note: \"hello: world\"\n",
    );
    let t = black_box(
        "[package]\nname = \"demo\"\nversion = \"1.0.0\"\nedition = 2026\nfeatures = [\"serde\", \"xml\", \"csv\"]\n\n[profile]\nlto = true\n\n[[bin]]\nname = \"app\"\n\n[[bin]]\nname = \"tool\"\n",
    );
    let x = black_box(
        r#"<root><item id="1"><name>alpha &amp; one</name><val>42</val></item><item id="2"><name>beta</name><val>99</val></item></root>"#,
    );
    let c = black_box(
        "id,name,note\n1,alpha,\"hello, world\"\n2,beta,\"quoted \"\"text\"\"\"\n3,gamma,\"multi\nline\"\n",
    );
    let good_cfg = black_box(r#"{"name":"gateway","contact":"ops@example.org","port":8080,"replicas":3}"#);
    let bad_port = black_box(r#"{"name":"gateway","contact":"ops@example.org","port":70000,"replicas":3}"#);
    let bad_email = black_box(r#"{"name":"gateway","contact":"not..valid@bad","port":8080,"replicas":3}"#);

    let mut s1 = 0_i64;
    for _ in 0..3_000_usize {
        let v1: serde_json::Value = serde_json::from_str(j).unwrap();
        let enc = serde_json::to_string(&v1).unwrap();
        let v2: serde_json::Value = serde_json::from_str(&enc).unwrap();
        s1 = mod_norm(s1 * 131 + json_extract(&v2));
    }

    let mut s2 = 0_i64;
    for _ in 0..2_000_usize {
        let v1: serde_yaml_ng::Value = serde_yaml_ng::from_str(y).unwrap();
        let enc = serde_yaml_ng::to_string(&v1).unwrap();
        let v2: serde_yaml_ng::Value = serde_yaml_ng::from_str(&enc).unwrap();
        s2 = mod_norm(s2 * 131 + yaml_extract(&v2));
    }

    let mut s3 = 0_i64;
    for _ in 0..2_000_usize {
        let v1: toml::Value = toml::from_str(t).unwrap();
        let enc = toml::to_string(&v1).unwrap();
        let v2: toml::Value = toml::from_str(&enc).unwrap();
        s3 = mod_norm(s3 * 131 + toml_extract(&v2));
    }

    let s4 = xml_loop(x, 2_000);
    let s5 = csv_loop(c, 2_000);

    let pat_re = Regex::new("^[A-Z]+[0-9]+$").unwrap();
    let mut s6 = 0_i64;
    for _ in 0..1_500_usize {
        let cfg1: ServiceConfig = serde_json::from_str(good_cfg).unwrap();
        let ok_score = if validate_cfg(&cfg1) {
            let enc = serde_json::to_string(&cfg1).unwrap();
            let cfg2: ServiceConfig = serde_json::from_str(&enc).unwrap();
            if validate_cfg(&cfg2) {
                mod_norm(hash_bytes(cfg2.name.as_bytes(), 0) + cfg2.port * 13 + cfg2.replicas * 7)
            } else {
                0
            }
        } else {
            0
        };
        let rej1 = i64::from(
            serde_json::from_str::<ServiceConfig>(bad_port)
                .map(|c| !validate_cfg(&c))
                .unwrap_or(true),
        );
        let rej2 = i64::from(
            serde_json::from_str::<ServiceConfig>(bad_email)
                .map(|c| !validate_cfg(&c))
                .unwrap_or(true),
        );
        let v1 = i64::from(is_valid_email("ops+team@example.org"));
        let v2 = i64::from(is_valid_email("bad..user@example.org"));
        let v3 = i64::from("tky2026".bytes().all(|b| b.is_ascii_alphanumeric()));
        let v4 = i64::from(is_trimmed("clean text"));
        let v5 = i64::from(pat_re.is_match("SRV42"));
        let checks = rej1 + rej2 * 2 + v1 * 4 + v2 * 8 + v3 * 16 + v4 * 32 + v5 * 64;
        s6 = mod_norm(s6 * 131 + ok_score + checks);
    }

    let total = mod_norm(s1 + s2 + s3 + s4 + s5 + s6);
    println!("serde_schema_formats={total}");
}
