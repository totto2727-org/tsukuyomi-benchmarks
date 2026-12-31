use bigdecimal::{BigDecimal, RoundingMode};
use bytes::Bytes;
use chrono::{DateTime, Datelike, Duration, FixedOffset, Timelike, Utc};
use croner::Cron;
use futures_util::stream;
use ipnet::{Ipv4Net, Ipv6Net};
use multer::Multipart;
use num_bigint::BigInt;
use percent_encoding::{AsciiSet, NON_ALPHANUMERIC, percent_decode_str, utf8_percent_encode};
use std::convert::Infallible;
use std::future::Future;
use std::hint::black_box;
use std::net::{Ipv4Addr, Ipv6Addr};
use std::str::FromStr;
use std::task::{Context, Poll, Waker};
use url::Url;
use uuid::Uuid;

const MOD: i64 = 1_000_000_000_039;
const RFC3986_UNRESERVED: &AsciiSet = &NON_ALPHANUMERIC
    .remove(b'-')
    .remove(b'.')
    .remove(b'_')
    .remove(b'~');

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

fn norm_decimal_str(s: &str) -> &str {
    if let Some(dot) = s.find('.') {
        let trimmed = s.trim_end_matches('0');
        if trimmed.len() == dot + 1 {
            &s[..dot]
        } else {
            trimmed
        }
    } else {
        s
    }
}

fn gcd_i64(mut a: i64, mut b: i64) -> i64 {
    a = a.abs();
    b = b.abs();
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn isqrt_i64(n: i64) -> i64 {
    let mut x = (n as f64).sqrt() as i64;
    while (x + 1) * (x + 1) <= n {
        x += 1;
    }
    while x * x > n {
        x -= 1;
    }
    x
}

fn quantize_1e6(x: f64) -> i64 {
    (x * 1_000_000.0 + 0.5).floor() as i64
}

fn poll_ready<F: Future>(fut: F) -> F::Output {
    let mut fut = std::pin::pin!(fut);
    let mut cx = Context::from_waker(Waker::noop());
    match fut.as_mut().poll(&mut cx) {
        Poll::Ready(v) => v,
        Poll::Pending => panic!("in-memory multipart stream returned Pending"),
    }
}

fn main() {
    let iso_raw = black_box("2026-12-22T09:30:45.123Z");
    let mut s1 = 0_i64;
    for n in (1..=1_000_i64).rev() {
        let base_dt: DateTime<Utc> = DateTime::parse_from_rfc3339(iso_raw).unwrap().with_timezone(&Utc);
        let dur = Duration::hours(2)
            + Duration::minutes(15)
            + Duration::seconds(42)
            + Duration::milliseconds(500 + (n % 50));
        let dt2 = base_dt + dur;
        let diff_ms = (dt2 - base_dt).num_milliseconds();
        let ms = dt2.timestamp_millis();
        let off = FixedOffset::east_opt(9 * 3600).unwrap();
        let civ = dt2.with_timezone(&off);
        let iso2 = dt2.to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
        let delta = mod_norm(
            (ms % 1_000_003)
                + diff_ms * 7
                + i64::from(civ.year()) * 1_000_003
                + i64::from(civ.month()) * 10_007
                + i64::from(civ.day()) * 131
                + i64::from(civ.hour()) * 17
                + i64::from(civ.minute()) * 3
                + i64::from(civ.second())
                + (iso2.len() as i64),
        );
        s1 = mod_norm(s1 * 131 + delta);
    }

    let raw_uuid = black_box("550e8400-e29b-41d4-a716-446655440000");
    let pref_raw = black_box("usr_550e8400-e29b-41d4-a716-446655440000");
    let bad_pref_raw = black_box("usr_550E8400-E29B-41D4-A716-446655440000");
    let mut s2 = 0_i64;
    for _ in 0..1_000_usize {
        let u1 = Uuid::from_str(raw_uuid).unwrap();
        let bs = *u1.as_bytes();
        let u2 = Uuid::from_bytes(bs);
        let ver = i64::from(u2.get_version_num() as i32);
        let u_other = Uuid::from_str("6ba7b810-9dad-11d1-80b4-00c04fd430c8").unwrap();
        let cmp = match u2.cmp(&u_other) {
            std::cmp::Ordering::Less => -1_i64,
            std::cmp::Ordering::Equal => 0_i64,
            std::cmp::Ordering::Greater => 1_i64,
        };
        let nil_ok = i64::from(Uuid::nil().is_nil());
        let valid_pref = pref_raw
            .strip_prefix("usr_")
            .and_then(|rest| {
                if rest.bytes().any(|b| b.is_ascii_uppercase()) {
                    None
                } else {
                    Uuid::from_str(rest).ok().filter(|u| u.get_version_num() == 4)
                }
            })
            .is_some();
        let pid_str = if valid_pref { pref_raw } else { "" };
        let bad_rej = i64::from(
            bad_pref_raw
                .strip_prefix("usr_")
                .and_then(|rest| {
                    if rest.bytes().any(|b| b.is_ascii_uppercase()) {
                        None
                    } else {
                        Uuid::from_str(rest).ok().filter(|u| u.get_version_num() == 4)
                    }
                })
                .is_none(),
        );
        let delta = mod_norm(
            ver * 1009
                + hash_bytes(&bs, 0)
                + hash_bytes(u2.to_string().as_bytes(), 0)
                + hash_bytes(u_other.to_string().as_bytes(), 0)
                + (cmp + 2) * 31
                + nil_ok * 7
                + hash_bytes(pid_str.as_bytes(), 0)
                + bad_rej * 13,
        );
        s2 = mod_norm(s2 * 131 + delta);
    }

    let base_raw = black_box("https://example.com:80/api/v1/search?q=tsukuyomi+lang&page=2");
    let rel_raw = black_box("../v2/items?sort=asc");
    let enc_raw = black_box("https://example.com/api/v1/search?q=tsukuyomi lang&page=2");
    let mut s3 = 0_i64;
    for _ in 0..1_000_usize {
        let u = Url::parse(base_raw).unwrap();
        let res_u = u.join(rel_raw).unwrap();
        let sort_val = res_u
            .query_pairs()
            .find(|(k, _)| k == "sort")
            .map(|(_, v)| v.into_owned())
            .unwrap_or_default();
        let enc = utf8_percent_encode(enc_raw, RFC3986_UNRESERVED).to_string();
        let dec = percent_decode_str(&enc).decode_utf8().unwrap();
        let delta = mod_norm(
            hash_bytes(res_u.as_str().as_bytes(), 0)
                + hash_bytes(sort_val.as_bytes(), 0)
                + (enc.len() as i64) * 31
                + hash_bytes(dec.as_bytes(), 0),
        );
        s3 = mod_norm(s3 * 131 + delta);
    }

    let vers = [
        semver::Version::parse("1.0.0").unwrap(),
        semver::Version::parse("1.5.2").unwrap(),
        semver::Version::parse("1.9.0").unwrap(),
        semver::Version::parse("2.4.7").unwrap(),
        semver::Version::parse("2.5.0").unwrap(),
        semver::Version::parse("3.0.0-alpha.1").unwrap(),
    ];
    let r1 = semver::VersionReq::parse("^1.2.3").unwrap();
    let r2 = semver::VersionReq::parse("~2.4.0").unwrap();
    let mut s4 = 0_i64;
    for _ in 0..1_000_usize {
        let va = &vers[1];
        let vb = &vers[3];
        let cmp = match va.cmp(vb) {
            std::cmp::Ordering::Less => -1_i64,
            std::cmp::Ordering::Equal => 0_i64,
            std::cmp::Ordering::Greater => 1_i64,
        };
        let sat1 = i64::from(r1.matches(va));
        let sat2 = i64::from(r2.matches(vb));
        let m1 = vers
            .iter()
            .filter(|v| r1.matches(v))
            .max()
            .map(|v| hash_bytes(v.to_string().as_bytes(), 0))
            .unwrap_or(0);
        let m2 = vers
            .iter()
            .filter(|v| r2.matches(v))
            .max()
            .map(|v| hash_bytes(v.to_string().as_bytes(), 0))
            .unwrap_or(0);
        let delta = mod_norm((cmp + 2) * 1009 + sat1 * 13 + sat2 * 17 + m1 + m2 * 7);
        s4 = mod_norm(s4 * 131 + delta);
    }

    let v4_raw = black_box("10.20.30.40");
    let v6_raw = black_box("2001:0db8:0000:0000:0000:0000:0000:0001");
    let c4_raw = black_box("10.20.0.0/16");
    let c6_raw = black_box("2001:db8::/32");
    let mut s5 = 0_i64;
    for _ in 0..1_000_usize {
        let ip4: Ipv4Addr = v4_raw.parse().unwrap();
        let ip6: Ipv6Addr = v6_raw.parse().unwrap();
        let c4: Ipv4Net = c4_raw.parse().unwrap();
        let c6: Ipv6Net = c6_raw.parse().unwrap();
        let in4 = i64::from(c4.contains(&ip4));
        let in6 = i64::from(c6.contains(&ip6));
        let priv4 = i64::from(ip4.is_private());
        let loop4 = i64::from("127.0.0.1".parse::<Ipv4Addr>().unwrap().is_loopback());
        let net4 = c4.network().to_string();
        let bcast4 = c4.broadcast().to_string();
        let canon6 = ip6.to_string();
        let net6 = c6.network().to_string();
        let delta = mod_norm(
            in4 + in6 * 2
                + priv4 * 4
                + loop4 * 8
                + hash_bytes(net4.as_bytes(), 0)
                + hash_bytes(bcast4.as_bytes(), 0)
                + hash_bytes(canon6.as_bytes(), 0)
                + hash_bytes(net6.as_bytes(), 0),
        );
        s5 = mod_norm(s5 * 131 + delta);
    }

    let mime_raw = black_box("application/vnd.api+json; charset=utf-8; profile=v2");
    let mut s6 = 0_i64;
    for _ in 0..1_000_usize {
        let mt: mime::Mime = mime_raw.parse().unwrap();
        let ess = mt.essence_str();
        let cs = mt.get_param("charset").map(|v| v.as_str()).unwrap_or("");
        let fmt = mt.to_string();
        let delta = mod_norm(hash_bytes(ess.as_bytes(), 0) + hash_bytes(cs.as_bytes(), 0) * 31 + (fmt.len() as i64));
        s6 = mod_norm(s6 * 131 + delta);
    }

    let bi_a_raw = black_box("1234567890123456789012345678901234567890");
    let bi_b_raw = black_box("987654321098765432109876543210987654");
    let dec_a_raw = black_box("123456.789012");
    let dec_b_raw = black_box("9876.54321");
    let mut s7 = 0_i64;
    for _ in 0..500_usize {
        let a = BigInt::from_str(bi_a_raw).unwrap();
        let b = BigInt::from_str(bi_b_raw).unwrap();
        let sum_bi = &a + &b;
        let prod_bi = &a * &b;
        let q_bi = &prod_bi / &b;
        let r_bi = &prod_bi % &b;
        let p_bi = BigInt::from(17_u32).pow(12);
        let mut ga = a.clone();
        let mut gb = b.clone();
        let zero = BigInt::from(0);
        while gb != zero {
            let t = &ga % &gb;
            ga = gb;
            gb = t;
        }
        let da = BigDecimal::from_str(dec_a_raw).unwrap();
        let db = BigDecimal::from_str(dec_b_raw).unwrap();
        let d_sum = &da + &db;
        let d_mul = (&da * &db).with_scale_round(4, RoundingMode::HalfEven);
        let d_div = (&da / &db).with_scale_round(6, RoundingMode::HalfEven);

        let d_sum_s = d_sum.to_string();
        let d_mul_s = d_mul.to_string();
        let d_div_s = d_div.to_string();
        let mut h = hash_bytes(sum_bi.to_string().as_bytes(), 0);
        h = hash_bytes(q_bi.to_string().as_bytes(), h);
        h = hash_bytes(r_bi.to_string().as_bytes(), h);
        h = hash_bytes(p_bi.to_string().as_bytes(), h);
        h = hash_bytes(ga.to_string().as_bytes(), h);
        h = hash_bytes(norm_decimal_str(&d_sum_s).as_bytes(), h);
        h = hash_bytes(norm_decimal_str(&d_mul_s).as_bytes(), h);
        h = hash_bytes(norm_decimal_str(&d_div_s).as_bytes(), h);
        s7 = mod_norm(s7 * 131 + h);
    }

    let mut s8 = 0_i64;
    for n in (1..=1_000_i64).rev() {
        let k = (n % 97) + 1;
        let x_str = format!("1.{}", 10 + k);
        let x: f64 = x_str.parse().unwrap_or(1.0);
        let y = x.sqrt() + 0.37;
        let q_sin = quantize_1e6(x.sin());
        let q_cos = quantize_1e6(x.cos());
        let q_exp = quantize_1e6((x * 0.5).exp());
        let q_ln = quantize_1e6(x.ln());
        let q_atan2 = quantize_1e6(y.atan2(x));
        let q_hypot = quantize_1e6(x.hypot(y));
        let ig = gcd_i64(k * 42 + 18, 105);
        let isq = isqrt_i64(k * 1000 + 25);
        let fmt_len = x.to_string().len() as i64;
        let delta = mod_norm(
            q_sin + q_cos * 3 + q_exp * 7 + q_ln * 11 + q_atan2 * 13 + q_hypot * 17 + ig * 31 + isq * 37 + fmt_len,
        );
        s8 = mod_norm(s8 * 131 + delta);
    }

    let expr1 = black_box("*/15 9-17 * * 1-5");
    let expr2 = black_box("30 4 1,15 * *");
    let cron_base_dt: DateTime<Utc> = DateTime::parse_from_rfc3339("2026-12-22T09:30:45.123Z")
        .unwrap()
        .with_timezone(&Utc);
    let cron_hit_dt: DateTime<Utc> = DateTime::parse_from_rfc3339("2026-12-22T09:30:00Z")
        .unwrap()
        .with_timezone(&Utc);
    let cron_miss_dt: DateTime<Utc> = DateTime::parse_from_rfc3339("2026-12-26T09:30:00Z")
        .unwrap()
        .with_timezone(&Utc);
    let cron_hit2_dt: DateTime<Utc> = DateTime::parse_from_rfc3339("2027-01-01T04:30:00Z")
        .unwrap()
        .with_timezone(&Utc);
    let cron_hit_jst_dt: DateTime<Utc> = DateTime::parse_from_rfc3339("2026-12-22T00:30:00Z")
        .unwrap()
        .with_timezone(&Utc);
    let cron_off = FixedOffset::east_opt(9 * 3600).unwrap();
    let cron_hit_jst_off = cron_hit_jst_dt.with_timezone(&cron_off);
    let mut s9 = 0_i64;
    for n in (1..=300_i64).rev() {
        let sched1 = Cron::from_str(expr1).unwrap();
        let sched2 = Cron::from_str(expr2).unwrap();
        let m1 = i64::from(sched1.is_time_matching(&cron_hit_dt).unwrap());
        let m2 = i64::from(sched1.is_time_matching(&cron_miss_dt).unwrap());
        let m3 = i64::from(sched2.is_time_matching(&cron_hit2_dt).unwrap());
        let m4 = i64::from(sched1.is_time_matching(&cron_hit_jst_off).unwrap());
        let cur_dt = cron_base_dt + Duration::days(n % 30);
        let mut h1 = 0_i64;
        for dt in sched1.iter_after(cur_dt).take(5) {
            h1 = mod_norm(h1 * 131 + mod_norm(dt.timestamp_millis()));
        }
        let mut h2 = 0_i64;
        for dt in sched2.iter_after(cur_dt).take(4) {
            h2 = mod_norm(h2 * 131 + mod_norm(dt.timestamp_millis()));
        }
        let cur_off = cur_dt.with_timezone(&cron_off);
        let next_off = sched1.find_next_occurrence(&cur_off, false).unwrap();
        let off_ms = mod_norm(next_off.timestamp_millis());
        let delta = mod_norm(m1 + m2 * 2 + m3 * 4 + m4 * 8 + h1 + h2 * 7 + off_ms * 13);
        s9 = mod_norm(s9 * 131 + delta);
    }

    let mp_content_type = black_box("multipart/form-data; boundary=----TkyBenchBoundary7MA4YWxkTrZu0gW");
    let mp_payload = black_box(concat!(
        "------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n",
        "Content-Disposition: form-data; name=\"title\"\r\n",
        "\r\n",
        "Tsukuyomi Streaming Multipart Benchmark\r\n",
        "------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n",
        "Content-Disposition: form-data; name=\"notes\"\r\n",
        "\r\n",
        "line1: --not-a-boundary\r\n",
        "line2: ----TkyBenchAlmost\r\n",
        "line3: done\r\n",
        "------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n",
        "Content-Disposition: form-data; name=\"payload\"; filename=\"report-2026.csv\"\r\n",
        "Content-Type: text/csv; charset=utf-8\r\n",
        "\r\n",
        "id,name,score\r\n",
        "1,alpha,98.5\r\n",
        "2,beta,87.25\r\n",
        "3,gamma,91.0\r\n",
        "\r\n",
        "------TkyBenchBoundary7MA4YWxkTrZu0gW\r\n",
        "Content-Disposition: form-data; name=\"meta\"; filename=\"meta.json\"\r\n",
        "Content-Type: application/json\r\n",
        "\r\n",
        "{\"bench\":\"value_parsers\",\"parts\":4,\"ok\":true}\r\n",
        "------TkyBenchBoundary7MA4YWxkTrZu0gW--\r\n",
    ));
    let mp_bytes = mp_payload.as_bytes();
    let mut s10 = 0_i64;
    for n in (1..=300_i64).rev() {
        let chunk_size = (19 + (n % 7)) as usize;
        let boundary = multer::parse_boundary(mp_content_type).unwrap();
        let chunks: Vec<Result<Bytes, Infallible>> = mp_bytes
            .chunks(chunk_size)
            .map(|c| Ok(Bytes::copy_from_slice(c)))
            .collect();
        let mut mp = Multipart::new(stream::iter(chunks), &boundary);
        let mut part_idx = 0_i64;
        let mut parts_acc = 0_i64;
        while let Some(mut field) = poll_ready(mp.next_field()).unwrap() {
            let name = field.name().unwrap_or("").to_owned();
            let filename = field.file_name().unwrap_or("").to_owned();
            let part_ct = field
                .content_type()
                .map(|m| m.as_ref().to_owned())
                .unwrap_or_default();
            let mut body_len = 0_i64;
            let mut body_hash = 0_i64;
            while let Some(chunk) = poll_ready(field.chunk()).unwrap() {
                body_len += chunk.len() as i64;
                body_hash = hash_bytes(&chunk, body_hash);
            }
            let part_delta = mod_norm(
                (part_idx + 1) * 1_000_003
                    + hash_bytes(name.as_bytes(), 0) * 31
                    + hash_bytes(filename.as_bytes(), 0) * 131
                    + hash_bytes(part_ct.as_bytes(), 0) * 17
                    + body_len * 7
                    + body_hash,
            );
            parts_acc = mod_norm(parts_acc * 131 + part_delta);
            part_idx += 1;
        }
        let complete = 1_i64;
        let delta = mod_norm(
            parts_acc + part_idx * 1009 + complete * 13 + hash_bytes(boundary.as_bytes(), 0) * 7,
        );
        s10 = mod_norm(s10 * 131 + delta);
    }

    let total = mod_norm(s1 + s2 + s3 + s4 + s5 + s6 + s7 + s8 + s9 + s10);
    println!("value_parsers={total}");
}
