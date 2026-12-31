use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine;
use ed25519_dalek::{Signature, Signer, SigningKey, Verifier, VerifyingKey};
use hmac::{Hmac, Mac};
use icu_locale_core::Locale;
use icu_plurals::{PluralCategory, PluralRules};
use serde_json::{json, Value};
use sha2::{Digest, Sha256, Sha512};
use std::collections::{BTreeMap, HashMap, HashSet};
use std::hint::black_box;
use x509_parser::prelude::*;

type HmacSha256 = Hmac<Sha256>;
type HmacSha512 = Hmac<Sha512>;

const MOD: i64 = 1_000_000_000_039;
const NOW: i64 = 1_700_000_000;

const CERT1_PEM: &str = "-----BEGIN CERTIFICATE-----\n\
MIH4MIGroAMCAQICAwEjRTAFBgMrZXAwJTEjMCEGA1UEAwwaYmVuY2gtbGVhZi50\n\
c3VrdXlvbWkubG9jYWwwHhcNMjMwMTAxMDAwMDAwWhcNMjYwMTAxMDAwMDAwWjAl\n\
MSMwIQYDVQQDDBpiZW5jaC1sZWFmLnRzdWt1eW9taS5sb2NhbDAqMAUGAytlcAMh\n\
AHm1Vi6P5lT5QHixEuipi6eQH4U65pW+1+DjkQutBJZkMAUGAytlcANBACJDbMgv\n\
FISII82OzBsqyB+D1ijEOXxGMmZKolByTbmRolTjeSIedVueOj3510xvj2j60iu9\n\
VkTNbtdFIqBIRw0=\n\
-----END CERTIFICATE-----\n";

const CERT2_PEM: &str = "-----BEGIN CERTIFICATE-----\n\
MIH+MIGxoAMCAQICAwEjRTAFBgMrZXAwKDEmMCQGA1UEAwwdYmVuY2gtZXhwaXJl\n\
ZC50c3VrdXlvbWkubG9jYWwwHhcNMjAwMTAxMDAwMDAwWhcNMjIwMTAxMDAwMDAw\n\
WjAoMSYwJAYDVQQDDB1iZW5jaC1leHBpcmVkLnRzdWt1eW9taS5sb2NhbDAqMAUG\n\
AytlcAMhAHm1Vi6P5lT5QHixEuipi6eQH4U65pW+1+DjkQutBJZkMAUGAytlcANB\n\
ALr+qSv3Qeaxn+q2ho4zCrBEumuOUgX1euD7iRbzHb17h8pec0Jwrl+dXA7mAhZj\n\
gc3cFpfa+8W38dsZrqOc+w0=\n\
-----END CERTIFICATE-----\n";

#[inline]
fn next_lcg(s: i64) -> i64 {
    (s * 48_271) % 2_147_483_647
}

#[inline]
fn mix_mod(acc: i64, v: i64) -> i64 {
    let vm = v % MOD;
    let vp = if vm < 0 { vm + MOD } else { vm };
    (acc * 131 + vp) % MOD
}

fn str_hash(s: &str) -> i64 {
    let mut acc = 0_i64;
    for b in s.bytes() {
        acc = (acc * 131 + (b as i64)) % MOD;
    }
    acc
}

fn bytes_hash(bs: &[u8]) -> i64 {
    let mut acc = 0_i64;
    for &b in bs {
        acc = (acc * 131 + (b as i64)) % MOD;
    }
    acc
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum JwtAlg {
    Hs256,
    Hs512,
    EdDsa,
}

impl JwtAlg {
    fn as_str(self) -> &'static str {
        match self {
            JwtAlg::Hs256 => "HS256",
            JwtAlg::Hs512 => "HS512",
            JwtAlg::EdDsa => "EdDSA",
        }
    }
}

struct VerifiedJwt {
    kid: String,
    iss: String,
    sub: String,
    aud0: String,
    exp: i64,
    iat: i64,
    jti: String,
}

fn sign_jwt(alg: JwtAlg, kid: &str, claims: &Value, sec256: &[u8], sec512: &[u8], sk: &SigningKey) -> String {
    let header = json!({ "alg": alg.as_str(), "typ": "JWT", "kid": kid });
    let h_b64 = URL_SAFE_NO_PAD.encode(serde_json::to_vec(&header).unwrap());
    let p_b64 = URL_SAFE_NO_PAD.encode(serde_json::to_vec(claims).unwrap());
    let input = format!("{h_b64}.{p_b64}");
    let sig: Vec<u8> = match alg {
        JwtAlg::Hs256 => {
            let mut mac = HmacSha256::new_from_slice(sec256).unwrap();
            mac.update(input.as_bytes());
            mac.finalize().into_bytes().to_vec()
        }
        JwtAlg::Hs512 => {
            let mut mac = HmacSha512::new_from_slice(sec512).unwrap();
            mac.update(input.as_bytes());
            mac.finalize().into_bytes().to_vec()
        }
        JwtAlg::EdDsa => sk.sign(input.as_bytes()).to_bytes().to_vec(),
    };
    format!("{input}.{}", URL_SAFE_NO_PAD.encode(sig))
}

fn parse_jwt_unverified(tok: &str) -> Result<(String, Value, Value, String, Vec<u8>), ()> {
    let mut parts = tok.split('.');
    let h_b64 = parts.next().ok_or(())?;
    let p_b64 = parts.next().ok_or(())?;
    let s_b64 = parts.next().ok_or(())?;
    if parts.next().is_some() {
        return Err(());
    }
    let h_bytes = URL_SAFE_NO_PAD.decode(h_b64).map_err(|_| ())?;
    let p_bytes = URL_SAFE_NO_PAD.decode(p_b64).map_err(|_| ())?;
    let sig = URL_SAFE_NO_PAD.decode(s_b64).map_err(|_| ())?;
    let header: Value = serde_json::from_slice(&h_bytes).map_err(|_| ())?;
    let claims: Value = serde_json::from_slice(&p_bytes).map_err(|_| ())?;
    Ok((format!("{h_b64}.{p_b64}"), header, claims, h_b64.to_string(), sig))
}

fn verify_jwt(
    tok: &str,
    expected_alg: JwtAlg,
    sec256: &[u8],
    sec512: &[u8],
    vk: &VerifyingKey,
) -> Result<VerifiedJwt, ()> {
    let (input, header, claims, _, sig) = parse_jwt_unverified(tok)?;
    if header.get("alg").and_then(Value::as_str) != Some(expected_alg.as_str()) {
        return Err(());
    }
    let sig_ok = match expected_alg {
        JwtAlg::Hs256 => {
            let mut mac = HmacSha256::new_from_slice(sec256).map_err(|_| ())?;
            mac.update(input.as_bytes());
            mac.verify_slice(&sig).is_ok()
        }
        JwtAlg::Hs512 => {
            let mut mac = HmacSha512::new_from_slice(sec512).map_err(|_| ())?;
            mac.update(input.as_bytes());
            mac.verify_slice(&sig).is_ok()
        }
        JwtAlg::EdDsa => {
            let arr: [u8; 64] = sig.try_into().map_err(|_| ())?;
            vk.verify(input.as_bytes(), &Signature::from_bytes(&arr)).is_ok()
        }
    };
    if !sig_ok {
        return Err(());
    }
    let exp = claims.get("exp").and_then(Value::as_i64).ok_or(())?;
    if NOW >= exp {
        return Err(());
    }
    if let Some(nbf) = claims.get("nbf").and_then(Value::as_i64) {
        if NOW < nbf {
            return Err(());
        }
    }
    let iat = claims.get("iat").and_then(Value::as_i64).unwrap_or(0);
    if iat > NOW {
        return Err(());
    }
    let iss = claims.get("iss").and_then(Value::as_str).unwrap_or("");
    if iss != "https://auth.tsukuyomi.bench" {
        return Err(());
    }
    let aud0 = claims
        .get("aud")
        .and_then(Value::as_array)
        .and_then(|a| a.first())
        .and_then(Value::as_str)
        .unwrap_or("");
    if aud0 != "api.bench" {
        return Err(());
    }
    Ok(VerifiedJwt {
        kid: header.get("kid").and_then(Value::as_str).unwrap_or("").to_string(),
        iss: iss.to_string(),
        sub: claims.get("sub").and_then(Value::as_str).unwrap_or("").to_string(),
        aud0: aud0.to_string(),
        exp,
        iat,
        jti: claims.get("jti").and_then(Value::as_str).unwrap_or("").to_string(),
    })
}

fn hash_verified(mut acc: i64, v: &VerifiedJwt) -> i64 {
    acc = mix_mod(acc, str_hash(&v.iss));
    acc = mix_mod(acc, str_hash(&v.sub));
    acc = mix_mod(acc, str_hash(&v.aud0));
    acc = mix_mod(acc, v.exp);
    acc = mix_mod(acc, v.iat);
    acc = mix_mod(acc, str_hash(&v.jti));
    mix_mod(acc, str_hash(&v.kid))
}

fn jwk_thumbprint(jwk: &Value) -> String {
    let kty = jwk.get("kty").and_then(Value::as_str).unwrap_or("");
    let canonical = if kty == "oct" {
        let k = jwk.get("k").and_then(Value::as_str).unwrap_or("");
        format!(
            "{{\"k\":{},\"kty\":\"oct\"}}",
            serde_json::to_string(k).unwrap()
        )
    } else {
        let crv = jwk.get("crv").and_then(Value::as_str).unwrap_or("");
        let x = jwk.get("x").and_then(Value::as_str).unwrap_or("");
        format!(
            "{{\"crv\":{},\"kty\":\"OKP\",\"x\":{}}}",
            serde_json::to_string(crv).unwrap(),
            serde_json::to_string(x).unwrap()
        )
    };
    let digest = Sha256::digest(canonical.as_bytes());
    URL_SAFE_NO_PAD.encode(digest)
}

fn hash_x509_der(mut acc: i64, der: &[u8], expected_cn: &str) -> i64 {
    let (_, cert) = X509Certificate::from_der(der).unwrap();
    let version = (cert.version().0 as i64) + 1;
    let s_cn = cert
        .subject()
        .iter_common_name()
        .next()
        .and_then(|a| a.as_str().ok())
        .unwrap_or("");
    let i_cn = cert
        .issuer()
        .iter_common_name()
        .next()
        .and_then(|a| a.as_str().ok())
        .unwrap_or("");
    let nb = cert.validity().not_before.timestamp();
    let na = cert.validity().not_after.timestamp();
    let valid = if NOW >= nb && NOW <= na { 1_i64 } else { 0_i64 };
    let si_ok = if s_cn == expected_cn && i_cn == expected_cn {
        1_i64
    } else {
        0_i64
    };
    let pk_bytes = cert.public_key().subject_public_key.data.as_ref();
    let fp = hex::encode(Sha256::digest(der));
    acc = mix_mod(acc, version);
    acc = mix_mod(acc, str_hash(s_cn));
    acc = mix_mod(acc, str_hash(i_cn));
    acc = mix_mod(acc, nb);
    acc = mix_mod(acc, na);
    acc = mix_mod(acc, bytes_hash(pk_bytes));
    acc = mix_mod(acc, str_hash(&fp));
    acc = mix_mod(acc, valid);
    mix_mod(acc, si_ok)
}

fn bench_cred() -> i64 {
    let sec256 = b"tsukuyomi-bench-hs256-secret-032";
    let sec512 = b"tsukuyomi-bench-hs512-secret-key-064-bytes-deterministic-padding";
    let mut seed = [0_u8; 32];
    for (i, slot) in seed.iter_mut().enumerate() {
        *slot = (i + 1) as u8;
    }
    let sk = SigningKey::from_bytes(&seed);
    let vk = sk.verifying_key();
    let mut acc = mix_mod(0, bytes_hash(vk.as_bytes()));

    for i in 0..60_i64 {
        let claims = json!({
            "iss": "https://auth.tsukuyomi.bench",
            "sub": format!("user-{i}"),
            "aud": ["api.bench"],
            "exp": NOW + 300 + i,
            "nbf": NOW - 60,
            "iat": NOW - 10,
            "jti": format!("jti-{i}")
        });
        let exp_claims = json!({
            "iss": "https://auth.tsukuyomi.bench",
            "sub": format!("user-{i}"),
            "aud": ["api.bench"],
            "exp": NOW - 5,
            "nbf": NOW - 100,
            "iat": NOW - 90,
            "jti": format!("exp-{i}")
        });
        let t256 = sign_jwt(JwtAlg::Hs256, "hs256-k1", &claims, sec256, sec512, &sk);
        let t512 = sign_jwt(JwtAlg::Hs512, "hs512-k1", &claims, sec256, sec512, &sk);
        let t_ed = sign_jwt(JwtAlg::EdDsa, "ed-k1", &claims, sec256, sec512, &sk);
        let v256 = verify_jwt(&t256, JwtAlg::Hs256, sec256, sec512, &vk).unwrap();
        let v512 = verify_jwt(&t512, JwtAlg::Hs512, sec256, sec512, &vk).unwrap();
        let v_ed = verify_jwt(&t_ed, JwtAlg::EdDsa, sec256, sec512, &vk).unwrap();
        acc = hash_verified(acc, &v256);
        acc = hash_verified(acc, &v512);
        acc = hash_verified(acc, &v_ed);
        let (_, uh, uc, _, _) = parse_jwt_unverified(&t_ed).unwrap();
        let unv = VerifiedJwt {
            kid: uh.get("kid").and_then(Value::as_str).unwrap_or("").to_string(),
            iss: uc.get("iss").and_then(Value::as_str).unwrap_or("").to_string(),
            sub: uc.get("sub").and_then(Value::as_str).unwrap_or("").to_string(),
            aud0: uc
                .get("aud")
                .and_then(Value::as_array)
                .and_then(|a| a.first())
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string(),
            exp: uc.get("exp").and_then(Value::as_i64).unwrap_or(0),
            iat: uc.get("iat").and_then(Value::as_i64).unwrap_or(0),
            jti: uc.get("jti").and_then(Value::as_str).unwrap_or("").to_string(),
        };
        acc = hash_verified(acc, &unv);
        let tamp_rej = if verify_jwt(&format!("{t256}A"), JwtAlg::Hs256, sec256, sec512, &vk).is_err()
        {
            1
        } else {
            0
        };
        let t_exp = sign_jwt(JwtAlg::Hs256, "hs256-k1", &exp_claims, sec256, sec512, &sk);
        let exp_rej = if verify_jwt(&t_exp, JwtAlg::Hs256, sec256, sec512, &vk).is_err() {
            1
        } else {
            0
        };
        acc = mix_mod(mix_mod(acc, tamp_rej), exp_rej);
    }

    let jwks_json = format!(
        "{{\"keys\":[\
        {{\"kty\":\"oct\",\"kid\":\"hs256-k1\",\"alg\":\"HS256\",\"k\":\"{}\"}},\
        {{\"kty\":\"oct\",\"kid\":\"hs512-k1\",\"alg\":\"HS512\",\"k\":\"{}\"}},\
        {{\"kty\":\"OKP\",\"crv\":\"Ed25519\",\"kid\":\"ed-k1\",\"alg\":\"EdDSA\",\"x\":\"{}\"}}\
        ]}}",
        URL_SAFE_NO_PAD.encode(sec256),
        URL_SAFE_NO_PAD.encode(sec512),
        URL_SAFE_NO_PAD.encode(vk.as_bytes())
    );
    let sample_claims = json!({
        "iss": "https://auth.tsukuyomi.bench",
        "sub": "jwks-user",
        "aud": ["api.bench"],
        "exp": 1700000600_i64,
        "nbf": 1699999940_i64,
        "iat": 1699999990_i64,
        "jti": "jwks-jti"
    });
    let tok256 = sign_jwt(JwtAlg::Hs256, "hs256-k1", &sample_claims, sec256, sec512, &sk);
    let tok_ed = sign_jwt(JwtAlg::EdDsa, "ed-k1", &sample_claims, sec256, sec512, &sk);
    for _ in 0..40 {
        let doc: Value = serde_json::from_str(&jwks_json).unwrap();
        let keys = doc.get("keys").and_then(Value::as_array).unwrap();
        let find_kid = |kid: &str| {
            keys.iter()
                .find(|k| k.get("kid").and_then(Value::as_str) == Some(kid))
                .unwrap()
        };
        let j1 = find_kid("hs256-k1");
        let j2 = find_kid("hs512-k1");
        let j3 = find_kid("ed-k1");
        let tp1 = jwk_thumbprint(j1);
        let tp2 = jwk_thumbprint(j2);
        let tp3 = jwk_thumbprint(j3);
        let found1 = if keys.iter().any(|k| jwk_thumbprint(k) == tp1) {
            1
        } else {
            0
        };
        let found3 = if keys.iter().any(|k| jwk_thumbprint(k) == tp3) {
            1
        } else {
            0
        };
        let v1 = verify_jwt(&tok256, JwtAlg::Hs256, sec256, sec512, &vk).unwrap();
        let v3 = verify_jwt(&tok_ed, JwtAlg::EdDsa, sec256, sec512, &vk).unwrap();
        acc = mix_mod(acc, str_hash(&tp1));
        acc = mix_mod(acc, str_hash(&tp2));
        acc = mix_mod(acc, str_hash(&tp3));
        acc = mix_mod(acc, found1);
        acc = mix_mod(acc, found3);
        acc = hash_verified(acc, &v1);
        acc = hash_verified(acc, &v3);
    }

    for _ in 0..80 {
        let p1 = ::pem::parse(CERT1_PEM).unwrap();
        let p2 = ::pem::parse(CERT2_PEM).unwrap();
        acc = hash_x509_der(acc, p1.contents(), "bench-leaf.tsukuyomi.local");
        acc = hash_x509_der(acc, p1.contents(), "bench-leaf.tsukuyomi.local");
        acc = hash_x509_der(acc, p2.contents(), "bench-expired.tsukuyomi.local");
        acc = hash_x509_der(acc, p2.contents(), "bench-expired.tsukuyomi.local");
    }
    acc
}

fn fallback_chain(loc: &Locale) -> Vec<String> {
    let mut out = Vec::new();
    let mut seen = HashSet::new();
    let push_u = |s: String, out: &mut Vec<String>, seen: &mut HashSet<String>| {
        if seen.insert(s.clone()) {
            out.push(s);
        }
    };
    push_u(loc.to_string(), &mut out, &mut seen);
    if !loc.extensions.is_empty() || !loc.id.variants.is_empty() {
        let mut no_ext = loc.clone();
        no_ext.extensions = Default::default();
        push_u(no_ext.to_string(), &mut out, &mut seen);
        no_ext.id.variants.clear();
        push_u(no_ext.to_string(), &mut out, &mut seen);
    }
    if let (Some(sc), Some(_)) = (loc.id.script, loc.id.region) {
        push_u(format!("{}-{}", loc.id.language, sc), &mut out, &mut seen);
    }
    push_u(loc.id.language.to_string(), &mut out, &mut seen);
    out
}

fn parse_milli_weight(raw: &str) -> i64 {
    let s = raw.trim();
    if s == "1" || s == "1.0" || s == "1.00" || s == "1.000" {
        return 1000;
    }
    if s == "0" {
        return 0;
    }
    if let Some(rest) = s.strip_prefix("0.") {
        let mut w = 0_i64;
        let mut mul = 100_i64;
        for b in rest.bytes().take(3) {
            if b.is_ascii_digit() {
                w += ((b - b'0') as i64) * mul;
                mul /= 10;
            }
        }
        return w;
    }
    1000
}

fn parse_accept_language(header: &str) -> Vec<String> {
    let mut items: Vec<(String, i64)> = Vec::new();
    for part in header.split(',') {
        let entry = part.trim();
        if entry.is_empty() {
            continue;
        }
        let mut segs = entry.split(';');
        let tag = segs.next().unwrap_or("").trim();
        let mut w = 1000_i64;
        for seg in segs {
            let st = seg.trim();
            if let Some(q) = st.strip_prefix("q=").or_else(|| st.strip_prefix("Q=")) {
                w = parse_milli_weight(q);
                break;
            }
        }
        if w > 0 && tag != "*" && !tag.is_empty() {
            items.push((tag.to_string(), w));
        }
    }
    items.sort_by(|a, b| b.1.cmp(&a.1));
    items.into_iter().map(|(t, _)| t).collect()
}

fn negotiate(requested: &[String], avail_set: &HashSet<String>, default_tag: &str) -> String {
    for req in requested {
        let norm = req.trim().replace('_', "-");
        if let Ok(loc) = Locale::try_from_str(&norm) {
            for cand in fallback_chain(&loc) {
                if avail_set.contains(&cand) {
                    return cand;
                }
            }
        }
    }
    default_tag.to_string()
}

fn plural_cat_name(cat: PluralCategory) -> &'static str {
    match cat {
        PluralCategory::Zero => "zero",
        PluralCategory::One => "one",
        PluralCategory::Two => "two",
        PluralCategory::Few => "few",
        PluralCategory::Many => "many",
        PluralCategory::Other => "other",
    }
}

fn interpolate(tmpl: &str, params: &HashMap<&str, String>) -> String {
    let bytes = tmpl.as_bytes();
    let mut out = String::with_capacity(tmpl.len());
    let mut i = 0;
    while i < bytes.len() {
        let b = bytes[i];
        if b == b'{' {
            if i + 1 < bytes.len() && bytes[i + 1] == b'{' {
                out.push('{');
                i += 2;
            } else if let Some(rel) = tmpl[i + 1..].find('}') {
                let key = tmpl[i + 1..i + 1 + rel].trim();
                if let Some(v) = params.get(key) {
                    out.push_str(v);
                }
                i += rel + 2;
            } else {
                break;
            }
        } else if b == b'}' && i + 1 < bytes.len() && bytes[i + 1] == b'}' {
            out.push('}');
            i += 2;
        } else {
            out.push(b as char);
            i += 1;
        }
    }
    out
}

enum CatEntry {
    Text(&'static str),
    Plural(HashMap<&'static str, &'static str>),
}

fn bench_i18n() -> i64 {
    let tags = [
        "en_us", "zh_hant_tw", "sr-latn-rs", "fr-CA", "ar-EG", "pl-PL", "ru-RU", "ja-JP", "de-DE",
        "cs-CZ", "pt-BR", "es-419",
    ];
    let avail = ["en", "fr", "zh-Hant", "ru", "pl", "ar", "ja"];
    let avail_set: HashSet<String> = avail.iter().map(|s| s.to_string()).collect();
    let headers = [
        "fr-CA,fr;q=0.9,en-US;q=0.8,en;q=0.7",
        "zh-Hant-TW;q=0.9,zh;q=0.5,*;q=0.1",
        "de-DE,de;q=0.8,ar-EG;q=0.95",
        "pl-PL;q=0.6,ru-RU;q=0.85,ja-JP;q=0.4",
        "zz-ZZ;q=0,en-GB;q=0.7",
        "es-419,pt-BR;q=0.8,fr;q=0.3",
    ];
    let mut acc = 0_i64;
    for _ in 0..120 {
        for &raw in &tags {
            let norm = raw.trim().replace('_', "-");
            let loc = Locale::try_from_str(&norm).unwrap();
            acc = mix_mod(acc, str_hash(&loc.to_string()));
            for c in fallback_chain(&loc) {
                acc = mix_mod(acc, str_hash(&c));
            }
            let m = negotiate(&[raw.to_string()], &avail_set, "en");
            acc = mix_mod(acc, str_hash(&m));
        }
        for &h in &headers {
            let parsed = parse_accept_language(h);
            for t in &parsed {
                acc = mix_mod(acc, str_hash(t));
            }
            let m = negotiate(&parsed, &avail_set, "en");
            acc = mix_mod(acc, str_hash(&m));
        }
    }
    let p_locs = ["en", "fr", "ru", "pl", "ar", "ja"];
    let mut rules_map: HashMap<&str, PluralRules> = HashMap::new();
    for &l in &p_locs {
        let pr = PluralRules::try_new_cardinal(Locale::try_from_str(l).unwrap().into()).unwrap();
        for n in 0..200_u64 {
            acc = mix_mod(acc, str_hash(plural_cat_name(pr.category_for(n))));
        }
        rules_map.insert(l, pr);
    }
    let pr_de = PluralRules::try_new_cardinal(Locale::try_from_str("de").unwrap().into()).unwrap();
    rules_map.insert("de", pr_de);
    let pr_en_ord =
        PluralRules::try_new_ordinal(Locale::try_from_str("en").unwrap().into()).unwrap();
    for n in 0..100_u64 {
        acc = mix_mod(acc, str_hash(plural_cat_name(pr_en_ord.category_for(n))));
    }

    let mut bundles: HashMap<&str, HashMap<&str, CatEntry>> = HashMap::new();
    let add = |b: &mut HashMap<&'static str, HashMap<&'static str, CatEntry>>,
               loc: &'static str,
               txt: &'static str,
               forms: Vec<(&'static str, &'static str)>| {
        let mut m = HashMap::new();
        m.insert("welcome", CatEntry::Text(txt));
        m.insert("items", CatEntry::Plural(forms.into_iter().collect()));
        b.insert(loc, m);
    };
    add(
        &mut bundles,
        "en",
        "Hello {name} from {region} {{v1}}",
        vec![("one", "{count} item for {name}"), ("other", "{count} items for {name}")],
    );
    add(
        &mut bundles,
        "fr",
        "Bonjour {name} de {region} {{v1}}",
        vec![
            ("one", "{count} element pour {name}"),
            ("other", "{count} elements pour {name}"),
        ],
    );
    add(
        &mut bundles,
        "ru",
        "Privet {name} iz {region} {{v1}}",
        vec![
            ("one", "{count} shtuka"),
            ("few", "{count} shtuki"),
            ("many", "{count} shtuk"),
            ("other", "{count} sht"),
        ],
    );
    add(
        &mut bundles,
        "pl",
        "Czesc {name} z {region} {{v1}}",
        vec![
            ("one", "{count} plik"),
            ("few", "{count} pliki"),
            ("many", "{count} plikow"),
            ("other", "{count} plk"),
        ],
    );
    add(
        &mut bundles,
        "ar",
        "Marhaba {name} min {region} {{v1}}",
        vec![
            ("zero", "0"),
            ("one", "1"),
            ("two", "2"),
            ("few", "{count} few"),
            ("many", "{count} many"),
            ("other", "{count} other"),
        ],
    );
    add(
        &mut bundles,
        "zh-Hant",
        "NiHao {name} {region} {{v1}}",
        vec![("other", "{count} xiang")],
    );
    add(
        &mut bundles,
        "ja",
        "Konnichiwa {name} {region} {{v1}}",
        vec![("other", "{count} ko")],
    );

    let reqs = ["en-US", "fr-CA", "ru-RU", "pl-PL", "ar-EG", "zh-Hant-TW", "ja-JP", "de-DE"];
    for i in 0..200_i64 {
        let loc_str = reqs[(i % 8) as usize];
        let cnt = i % 25;
        let loc = Locale::try_from_str(loc_str).unwrap();
        let chain = fallback_chain(&loc);
        let lookup = |key: &str| -> &CatEntry {
            for c in &chain {
                if let Some(m) = bundles.get(c.as_str()) {
                    if let Some(e) = m.get(key) {
                        return e;
                    }
                }
            }
            bundles["en"].get(key).unwrap()
        };
        let mut params = HashMap::new();
        params.insert("name", format!("u{i}"));
        params.insert("region", format!("r{}", i % 5));
        params.insert("count", cnt.to_string());
        let s1 = match lookup("welcome") {
            CatEntry::Text(t) => interpolate(t, &params),
            _ => String::new(),
        };
        let lang_str = loc.id.language.to_string();
        let cat_name = if let Some(pr) = rules_map.get(lang_str.as_str()) {
            plural_cat_name(pr.category_for(cnt as u64))
        } else {
            "other"
        };
        let s2 = match lookup("items") {
            CatEntry::Plural(forms) => {
                let tmpl = forms.get(cat_name).or_else(|| forms.get("other")).unwrap();
                interpolate(tmpl, &params)
            }
            _ => String::new(),
        };
        let s3 = interpolate("req={{id}} user={name} n={count}", &params);
        acc = mix_mod(mix_mod(mix_mod(acc, str_hash(&s1)), str_hash(&s2)), str_hash(&s3));
    }
    acc
}

fn format_millis(millis: i64) -> String {
    if millis == 0 {
        return "0".to_string();
    }
    let neg = millis < 0;
    let abs = millis.unsigned_abs();
    let whole = abs / 1000;
    let frac = abs % 1000;
    let sign = if neg { "-" } else { "" };
    if frac == 0 {
        format!("{sign}{whole}")
    } else {
        let mut f = format!("{frac:03}");
        while f.ends_with('0') {
            f.pop();
        }
        format!("{sign}{whole}.{f}")
    }
}

fn format_quantile(permille: i64) -> String {
    if permille <= 0 {
        "0".to_string()
    } else if permille >= 1000 {
        "1".to_string()
    } else {
        let mut f = format!("{permille:03}");
        while f.ends_with('0') {
            f.pop();
        }
        format!("0.{f}")
    }
}

fn canonical_labels(labels: &BTreeMap<&'static str, &'static str>) -> String {
    if labels.is_empty() {
        return String::new();
    }
    labels
        .iter()
        .map(|(k, v)| format!("{k}=\"{v}\""))
        .collect::<Vec<_>>()
        .join(",")
}

struct HistState {
    buckets: Vec<i64>,
    sum: i64,
    count: i64,
}

struct SumState {
    obs: Vec<i64>,
    sum: i64,
    count: i64,
}

fn nearest_rank(sorted: &[i64], permille: i64) -> i64 {
    let n = sorted.len() as i64;
    if n == 0 {
        return 0;
    }
    let raw = (permille * n + 999) / 1000 - 1;
    let idx = raw.clamp(0, n - 1) as usize;
    sorted[idx]
}

fn bench_metrics() -> i64 {
    let mut counters: BTreeMap<&'static str, BTreeMap<String, i64>> = BTreeMap::new();
    let mut gauges: BTreeMap<&'static str, BTreeMap<String, i64>> = BTreeMap::new();
    let mut hists: BTreeMap<&'static str, (Vec<i64>, BTreeMap<String, HistState>)> =
        BTreeMap::new();
    let mut sums: BTreeMap<&'static str, (Vec<i64>, BTreeMap<String, SumState>)> = BTreeMap::new();
    hists.insert(
        "req_duration_seconds",
        (vec![10, 25, 50, 100, 250, 500, 1000], BTreeMap::new()),
    );
    hists.insert("db_query_seconds", (vec![5, 20, 50, 200], BTreeMap::new()));
    sums.insert("rpc_latency_seconds", (vec![500, 900, 950, 990], BTreeMap::new()));
    let helps: BTreeMap<&'static str, (&'static str, &'static str)> = [
        ("active_workers", ("Active worker count", "gauge")),
        ("db_query_seconds", ("DB query duration", "histogram")),
        ("http_requests_total", ("Total HTTP requests", "counter")),
        ("jobs_processed_total", ("Total jobs processed", "counter")),
        ("queue_depth", ("Current queue depth", "gauge")),
        ("req_duration_seconds", ("Request duration", "histogram")),
        ("rpc_latency_seconds", ("RPC latency", "summary")),
    ]
    .into_iter()
    .collect();

    let methods = ["GET", "POST"];
    let routes = ["/api/items", "/api/search", "/health"];
    let statuses = ["200", "404", "500"];
    let mut s = 4_455_667_i64;
    for i in 0..1200_i64 {
        s = next_lcg(s);
        let m = methods[(s % 2) as usize];
        s = next_lcg(s);
        let r = routes[(s % 3) as usize];
        s = next_lcg(s);
        let st = statuses[(s % 3) as usize];
        s = next_lcg(s);
        let lat = 1 + (s % 1500);
        s = next_lcg(s);
        let q = (s % 50) - 10;

        let mut l1 = BTreeMap::new();
        l1.insert("method", m);
        l1.insert("route", r);
        l1.insert("status", st);
        *counters
            .entry("http_requests_total")
            .or_default()
            .entry(canonical_labels(&l1))
            .or_insert(0) += 1000;

        let mut lr = BTreeMap::new();
        lr.insert("route", r);
        let rk = canonical_labels(&lr);
        if i % 3 == 0 {
            *counters
                .entry("jobs_processed_total")
                .or_default()
                .entry(rk.clone())
                .or_insert(0) += 2000;
        }
        gauges
            .entry("queue_depth")
            .or_default()
            .insert(rk.clone(), q * 1000);
        gauges
            .entry("active_workers")
            .or_default()
            .insert(String::new(), ((i % 16) + 1) * 1000);

        for (hn, val) in [
            ("req_duration_seconds", lat),
            ("db_query_seconds", (lat % 300) + 1),
        ] {
            let (bounds, series) = hists.get_mut(hn).unwrap();
            let hs = series.entry(rk.clone()).or_insert_with(|| HistState {
                buckets: vec![0; bounds.len()],
                sum: 0,
                count: 0,
            });
            for (bi, &b) in bounds.iter().enumerate() {
                if val <= b {
                    hs.buckets[bi] += 1;
                }
            }
            hs.sum += val;
            hs.count += 1;
        }

        let (_, ss_map) = sums.get_mut("rpc_latency_seconds").unwrap();
        let ss = ss_map.entry(rk).or_insert_with(|| SumState {
            obs: Vec::new(),
            sum: 0,
            count: 0,
        });
        if ss.obs.len() < 256 {
            ss.obs.push(lat);
        } else {
            let slot = (ss.count % 256) as usize;
            ss.obs[slot] = lat;
        }
        ss.sum += lat;
        ss.count += 1;
    }

    let render = || -> String {
        let mut out = String::with_capacity(4096);
        for (&name, &(help, kind)) in &helps {
            out.push_str(&format!("# HELP {name} {help}\n# TYPE {name} {kind}\n"));
            match kind {
                "counter" => {
                    if let Some(series) = counters.get(name) {
                        for (lbl, &v) in series {
                            if lbl.is_empty() {
                                out.push_str(&format!("{name} {}\n", format_millis(v)));
                            } else {
                                out.push_str(&format!("{name}{{{lbl}}} {}\n", format_millis(v)));
                            }
                        }
                    }
                }
                "gauge" => {
                    if let Some(series) = gauges.get(name) {
                        for (lbl, &v) in series {
                            if lbl.is_empty() {
                                out.push_str(&format!("{name} {}\n", format_millis(v)));
                            } else {
                                out.push_str(&format!("{name}{{{lbl}}} {}\n", format_millis(v)));
                            }
                        }
                    }
                }
                "histogram" => {
                    let (bounds, series) = &hists[name];
                    for (lbl, hs) in series {
                        for (bi, &b) in bounds.iter().enumerate() {
                            let le = format_millis(b);
                            if lbl.is_empty() {
                                out.push_str(&format!("{name}_bucket{{le=\"{le}\"}} {}\n", hs.buckets[bi]));
                            } else {
                                out.push_str(&format!("{name}_bucket{{{lbl},le=\"{le}\"}} {}\n", hs.buckets[bi]));
                            }
                        }
                        if lbl.is_empty() {
                            out.push_str(&format!("{name}_bucket{{le=\"+Inf\"}} {}\n{name}_sum {}\n{name}_count {}\n", hs.count, format_millis(hs.sum), hs.count));
                        } else {
                            out.push_str(&format!("{name}_bucket{{{lbl},le=\"+Inf\"}} {}\n{name}_sum{{{lbl}}} {}\n{name}_count{{{lbl}}} {}\n", hs.count, format_millis(hs.sum), hs.count));
                        }
                    }
                }
                "summary" => {
                    let (qs, series) = &sums[name];
                    for (lbl, ss) in series {
                        let mut sorted = ss.obs.clone();
                        sorted.sort();
                        for &q in qs {
                            let qv = nearest_rank(&sorted, q);
                            let qs_s = format_quantile(q);
                            if lbl.is_empty() {
                                out.push_str(&format!("{name}{{quantile=\"{qs_s}\"}} {}\n", format_millis(qv)));
                            } else {
                                out.push_str(&format!("{name}{{{lbl},quantile=\"{qs_s}\"}} {}\n", format_millis(qv)));
                            }
                        }
                        if lbl.is_empty() {
                            out.push_str(&format!("{name}_sum {}\n{name}_count {}\n", format_millis(ss.sum), ss.count));
                        } else {
                            out.push_str(&format!("{name}_sum{{{lbl}}} {}\n{name}_count{{{lbl}}} {}\n", format_millis(ss.sum), ss.count));
                        }
                    }
                }
                _ => {}
            }
        }
        out
    };

    let mut acc = 0_i64;
    for _ in 0..20 {
        acc = mix_mod(acc, str_hash(&render()));
    }
    let snap = render();
    let mut help_cnt = 0_i64;
    let mut type_cnt = 0_i64;
    let mut non_empty = 0_i64;
    for ln in snap.split('\n') {
        if ln.starts_with("# HELP ") {
            help_cnt += 1;
        }
        if ln.starts_with("# TYPE ") {
            type_cnt += 1;
        }
        if !ln.is_empty() {
            non_empty += 1;
        }
    }
    acc = mix_mod(acc, str_hash(&snap));
    acc = mix_mod(acc, help_cnt);
    acc = mix_mod(acc, type_cnt);
    mix_mod(acc, non_empty)
}

fn gen_hex(len: usize, mut s: i64) -> (String, i64) {
    let mut out = String::with_capacity(len);
    let mut non_zero = false;
    for _ in 0..len {
        s = next_lcg(s);
        let d = (s % 16) as u8;
        if d != 0 {
            non_zero = true;
        }
        out.push(if d < 10 { (b'0' + d) as char } else { (b'a' + d - 10) as char });
    }
    if !non_zero {
        out.pop();
        out.push('1');
    }
    (out, s)
}

fn is_valid_hex_nonzero(s: &str, expected_len: usize) -> bool {
    s.len() == expected_len
        && s.bytes().all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
        && s.bytes().any(|b| b != b'0')
}

fn is_valid_ts_key(k: &str) -> bool {
    let bs = k.as_bytes();
    if bs.is_empty() || bs.len() > 256 {
        return false;
    }
    let ok_start = |b: u8| b.is_ascii_lowercase() || b.is_ascii_digit();
    let ok_mid = |b: u8| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_' || b == b'-' || b == b'*' || b == b'/';
    if let Some((t, v)) = k.split_once('@') {
        !t.is_empty() && t.len() <= 241 && !v.is_empty() && v.len() <= 14 && ok_start(t.as_bytes()[0]) && t.bytes().all(ok_mid) && v.bytes().all(ok_mid) && v.as_bytes()[0].is_ascii_lowercase()
    } else {
        ok_start(bs[0]) && bs.iter().copied().all(ok_mid)
    }
}

fn parse_trace_parent(raw: &str) -> Result<(String, String, u8), ()> {
    let bs = raw.as_bytes();
    if bs.len() < 55 || bs[2] != b'-' || bs[35] != b'-' || bs[52] != b'-' {
        return Err(());
    }
    let ver = u8::from_str_radix(&raw[0..2], 16).map_err(|_| ())?;
    if ver == 255 || (ver == 0 && bs.len() != 55) || (ver > 0 && bs.len() > 55 && bs[55] != b'-') {
        return Err(());
    }
    let tid = &raw[3..35];
    let sid = &raw[36..52];
    if !is_valid_hex_nonzero(tid, 32) || !is_valid_hex_nonzero(sid, 16) {
        return Err(());
    }
    let flags_s = &raw[53..55];
    if !flags_s.bytes().all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b)) {
        return Err(());
    }
    let flags = u8::from_str_radix(flags_s, 16).map_err(|_| ())?;
    Ok((tid.to_string(), sid.to_string(), flags))
}

fn parse_trace_state(raw: &str) -> Result<Vec<(String, String)>, ()> {
    let mut entries: Vec<(String, String)> = Vec::new();
    let mut seen = HashSet::new();
    for seg in raw.split(',') {
        let t = seg.trim_matches(|c| c == ' ' || c == '\t');
        if t.is_empty() {
            continue;
        }
        let (k, v) = t.split_once('=').ok_or(())?;
        if !is_valid_ts_key(k) || v.is_empty() || v.len() > 256 || v.ends_with(' ') || !seen.insert(k.to_string()) || entries.len() >= 32 {
            return Err(());
        }
        entries.push((k.to_string(), v.to_string()));
    }
    Ok(entries)
}

fn format_trace_state(entries: &[(String, String)]) -> String {
    entries
        .iter()
        .map(|(k, v)| format!("{k}={v}"))
        .collect::<Vec<_>>()
        .join(",")
}

fn bench_otel() -> i64 {
    let mut s = 8_899_001_i64;
    let mut ctx_acc = 0_i64;
    let mut rej = 0_i64;
    for i in 0..500_i64 {
        let (tid, s1) = gen_hex(32, s);
        let (sid, s2) = gen_hex(16, s1);
        s = s2;
        let flags = if i % 2 == 0 { "01" } else { "00" };
        let tp = format!("00-{tid}-{sid}-{flags}");
        let ts_raw = format!("rojo=00f067aa0ba902b7,congo=t61rcWkgMzE,bench=v{}", i % 17);
        let (ptid, psid, pflags) = parse_trace_parent(&tp).unwrap();
        let v_ok = if is_valid_hex_nonzero(&ptid, 32) && is_valid_hex_nonzero(&psid, 16) {
            1
        } else {
            0
        };
        let samp = (pflags & 1) as i64;
        let flipped = pflags ^ 1;
        let fmt1 = format!("00-{ptid}-{psid}-{pflags:02x}");
        let fmt2 = format!("00-{ptid}-{psid}-{flipped:02x}");
        ctx_acc = mix_mod(mix_mod(mix_mod(mix_mod(ctx_acc, v_ok), samp), str_hash(&fmt1)), str_hash(&fmt2));

        let ts = parse_trace_state(&ts_raw).unwrap();
        let gv = ts.iter().find(|(k, _)| k == "congo").map(|(_, v)| str_hash(v)).unwrap_or(0);
        let mut ts1 = vec![("rojo".to_string(), format!("updated-{}", i % 7))];
        ts1.extend(ts.into_iter().filter(|(k, _)| k != "rojo"));
        let mut ts2 = vec![("newk".to_string(), "ok".to_string())];
        ts2.extend(ts1.into_iter().filter(|(k, _)| k != "newk"));
        let ts3: Vec<_> = ts2.into_iter().filter(|(k, _)| k != "congo").collect();
        ctx_acc = mix_mod(mix_mod(ctx_acc, gv), str_hash(&format_trace_state(&ts3)));

        // Case-insensitive extract & inject
        let headers = [("TraceParent", tp.as_str()), ("TraceState", ts_raw.as_str())];
        let ext_tp = headers.iter().find(|(k, _)| k.eq_ignore_ascii_case("traceparent")).unwrap().1;
        let ext_ts = headers.iter().find(|(k, _)| k.eq_ignore_ascii_case("tracestate")).unwrap().1;
        let (et, es, ef) = parse_trace_parent(ext_tp).unwrap();
        let ets = parse_trace_state(ext_ts).unwrap();
        ctx_acc = mix_mod(mix_mod(ctx_acc, str_hash(&format!("00-{et}-{es}-{ef:02x}"))), str_hash(&format_trace_state(&ets)));

        if parse_trace_parent("ff-00000000000000000000000000000000-0000000000000000-01").is_err() {
            rej += 1;
        }
        if parse_trace_state("Bad=val").is_err() {
            rej += 1;
        }
    }

    // Deterministic 100 nested span trees (400 spans total) matching MemoryTracerLayer tick semantics.
    let routes = ["/api/items", "/api/search", "/health"];
    let mut tick = 1000_i64;
    let mut next_ms = || {
        tick += 1;
        tick
    };
    struct RecSpan {
        trace_id: String,
        span_id: String,
        parent: Option<String>,
        attrs: usize,
        events: usize,
        status: u8,
        dur: i64,
    }
    let mut exported = Vec::with_capacity(400);
    let mut id_seq = 1_u64;
    for i in 0..100_usize {
        let tid = format!("{:032x}", id_seq);
        let rsid = format!("{:016x}", id_seq);
        id_seq += 1;
        let r_start = next_ms();
        let _route = routes[i % 3];
        let _r_ev = next_ms();
        for c in 0..3_usize {
            let csid = format!("{:016x}", id_seq);
            id_seq += 1;
            let c_start = next_ms();
            let _c_ev = next_ms();
            let c_end = next_ms();
            exported.push(RecSpan {
                trace_id: tid.clone(),
                span_id: csid,
                parent: Some(rsid.clone()),
                attrs: 1,
                events: 1,
                status: if c == 2 { 2 } else { 1 },
                dur: c_end - c_start,
            });
        }
        let r_end = next_ms();
        exported.push(RecSpan {
            trace_id: tid,
            span_id: rsid,
            parent: None,
            attrs: 1,
            events: 1,
            status: 1,
            dur: r_end - r_start,
        });
    }
    let mut span_to_trace: HashMap<&str, &str> = HashMap::with_capacity(exported.len());
    let mut valid_tid = 0_i64;
    let mut valid_sid = 0_i64;
    let mut match_par = 0_i64;
    let mut match_root = 0_i64;
    let mut attrs = 0_i64;
    let mut events = 0_i64;
    let mut oks = 0_i64;
    let mut errs = 0_i64;
    let mut dur_sum = 0_i64;
    for sp in &exported {
        span_to_trace.insert(sp.span_id.as_str(), sp.trace_id.as_str());
    }
    for sp in &exported {
        if is_valid_hex_nonzero(&sp.trace_id, 32) {
            valid_tid += 1;
        }
        if is_valid_hex_nonzero(&sp.span_id, 16) {
            valid_sid += 1;
        }
        if let Some(pid) = sp.parent.as_deref() {
            if span_to_trace.get(pid) == Some(&sp.trace_id.as_str()) {
                match_par += 1;
                match_root += 1;
            }
        }
        attrs += sp.attrs as i64;
        events += sp.events as i64;
        if sp.status == 1 {
            oks += 1;
        } else if sp.status == 2 {
            errs += 1;
        }
        dur_sum += sp.dur;
    }
    let mut span_acc = mix_mod(0, exported.len() as i64);
    span_acc = mix_mod(span_acc, valid_tid);
    span_acc = mix_mod(span_acc, valid_sid);
    span_acc = mix_mod(span_acc, match_par);
    span_acc = mix_mod(span_acc, match_root);
    span_acc = mix_mod(span_acc, attrs);
    span_acc = mix_mod(span_acc, events);
    span_acc = mix_mod(span_acc, oks);
    span_acc = mix_mod(span_acc, errs);
    span_acc = mix_mod(span_acc, dur_sum);
    mix_mod(mix_mod(ctx_acc, rej), span_acc)
}

fn main() {
    let c1 = black_box(bench_cred());
    let c2 = black_box(bench_i18n());
    let c3 = black_box(bench_metrics());
    let c4 = black_box(bench_otel());
    let total = (c1 + c2 + c3 + c4) % MOD;
    println!("cred_i18n_obs={total}");
}
