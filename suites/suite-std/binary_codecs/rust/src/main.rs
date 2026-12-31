use base64::Engine;
use base64::engine::general_purpose::{STANDARD, URL_SAFE};
use prost::bytes::{Buf, BufMut};
use prost::encoding::{
    WireType, decode_key, decode_varint, encode_key, encode_varint,
};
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

fn zigzag_encode_64(n: i64) -> u64 {
    ((n << 1) ^ (n >> 63)) as u64
}

fn zigzag_decode_64(u: u64) -> i64 {
    ((u >> 1) as i64) ^ -((u & 1) as i64)
}

fn encoding_loop(raw_bytes: &[u8], raw_str: &str, n: usize) -> i64 {
    let mut acc = 0_i64;
    for _ in 0..n {
        let b64 = STANDARD.encode(raw_bytes);
        let dec_b64 = STANDARD.decode(&b64).unwrap();
        let b64u = URL_SAFE.encode(raw_str.as_bytes());
        let dec_b64u = URL_SAFE.decode(&b64u).unwrap();
        let hx = hex::encode(raw_bytes);
        let dec_hx = hex::decode(&hx).unwrap();
        let delta = mod_norm(
            (b64.len() as i64) * 1009
                + (b64u.len() as i64) * 131
                + (hx.len() as i64) * 17
                + hash_bytes(&dec_b64, 0)
                + hash_bytes(&dec_b64u, 0)
                + hash_bytes(&dec_hx, 0),
        );
        acc = mod_norm(acc * 131 + delta);
    }
    acc
}

fn encode_proto_once(seed: u64) -> Vec<u8> {
    let mut sub = Vec::with_capacity(32);
    encode_key(1, WireType::Varint, &mut sub);
    encode_varint(seed + 7, &mut sub);
    encode_key(2, WireType::LengthDelimited, &mut sub);
    encode_varint(8, &mut sub);
    sub.put_slice(b"inner-ok");

    let mut out = Vec::with_capacity(128);
    encode_key(1, WireType::Varint, &mut out);
    encode_varint(42 + seed, &mut out);
    encode_key(2, WireType::Varint, &mut out);
    encode_varint(zigzag_encode_64(-1_234_567 - (seed as i64)), &mut out);
    encode_key(3, WireType::Varint, &mut out);
    encode_varint(1, &mut out);
    encode_key(4, WireType::ThirtyTwoBit, &mut out);
    out.put_u32_le((305_419_896 + seed) as u32);
    encode_key(5, WireType::SixtyFourBit, &mut out);
    out.put_u64_le(123_456_789_012_345 + seed);
    let msg = b"tsukuyomi-proto-payload";
    encode_key(6, WireType::LengthDelimited, &mut out);
    encode_varint(msg.len() as u64, &mut out);
    out.put_slice(msg);
    let raw = [0_u8, 1, 127, 128, 255];
    encode_key(7, WireType::LengthDelimited, &mut out);
    encode_varint(raw.len() as u64, &mut out);
    out.put_slice(&raw);
    let mut packed = Vec::with_capacity(16);
    for v in [1_u64, 128, 16_384, 2_097_152] {
        encode_varint(v, &mut packed);
    }
    encode_key(8, WireType::LengthDelimited, &mut out);
    encode_varint(packed.len() as u64, &mut out);
    out.put_slice(&packed);
    encode_key(9, WireType::LengthDelimited, &mut out);
    encode_varint(sub.len() as u64, &mut out);
    out.put_slice(&sub);
    out
}

fn decode_proto(wire: &[u8]) -> i64 {
    let mut acc = wire.len() as i64;
    let mut cur = wire;
    while cur.has_remaining() {
        let (fnum, _wt) = decode_key(&mut cur).unwrap();
        let delta = match fnum {
            1 => decode_varint(&mut cur).unwrap() as i64,
            2 => mod_norm(zigzag_decode_64(decode_varint(&mut cur).unwrap())),
            3 => i64::from(decode_varint(&mut cur).unwrap() != 0),
            4 => mod_norm(i64::from(cur.get_u32_le())),
            5 => mod_norm(cur.get_u64_le() as i64),
            6 => {
                let len = decode_varint(&mut cur).unwrap() as usize;
                let s = &cur[..len];
                cur.advance(len);
                hash_bytes(s, 0)
            }
            7 => {
                let len = decode_varint(&mut cur).unwrap() as usize;
                let bs = &cur[..len];
                cur.advance(len);
                hash_bytes(bs, 0)
            }
            8 => {
                let len = decode_varint(&mut cur).unwrap() as usize;
                let mut packed = &cur[..len];
                cur.advance(len);
                let mut vs = Vec::new();
                while packed.has_remaining() {
                    vs.push(decode_varint(&mut packed).unwrap() as i64);
                }
                let mut h = vs.len() as i64;
                for v in vs {
                    h = mod_norm(h * 131 + (v % 256));
                }
                h
            }
            9 => {
                let len = decode_varint(&mut cur).unwrap() as usize;
                let mut sub = &cur[..len];
                cur.advance(len);
                let _ = decode_key(&mut sub).unwrap();
                let sv = decode_varint(&mut sub).unwrap() as i64;
                let _ = decode_key(&mut sub).unwrap();
                let slen = decode_varint(&mut sub).unwrap() as usize;
                let ss = &sub[..slen];
                mod_norm(sv * 31 + hash_bytes(ss, 0))
            }
            _ => 0,
        };
        acc = mod_norm(acc * 131 + i64::from(fnum) * 7 + delta);
    }
    acc
}

fn varint_loop(uvals: &[u64], svals: &[i64], n: usize) -> i64 {
    let mut tmp = [0_u8; 16];
    let mut acc = 0_i64;
    for _ in 0..n {
        let mut hu = 0_i64;
        for &v in uvals {
            let mut wpos = 0_usize;
            let sz = leb128fmt::encode_uint_slice::<u64, 64>(v, &mut tmp, &mut wpos).unwrap();
            let mut rpos = 0_usize;
            let dec = leb128fmt::decode_uint_slice::<u64, 64>(&tmp[..sz], &mut rpos).unwrap();
            let delta = mod_norm((sz as i64) * 1009 + mod_norm(dec as i64) + (rpos as i64) * 7);
            hu = mod_norm(hu * 131 + delta);
        }
        let mut hs = 0_i64;
        for &v in svals {
            let zz = zigzag_encode_64(v);
            let mut wpos = 0_usize;
            let sz = leb128fmt::encode_uint_slice::<u64, 64>(zz, &mut tmp, &mut wpos).unwrap();
            let mut rpos = 0_usize;
            let raw = leb128fmt::decode_uint_slice::<u64, 64>(&tmp[..sz], &mut rpos).unwrap();
            let dec = zigzag_decode_64(raw);
            let delta = mod_norm((sz as i64) * 1009 + mod_norm(dec) + (rpos as i64) * 7);
            hs = mod_norm(hs * 131 + delta);
        }
        acc = mod_norm(acc * 131 + hu + hs * 31);
    }
    acc
}

fn binary_loop(n: usize) -> i64 {
    let hdr = b"frame-header-ok";
    let mut acc = 0_i64;
    for i in (1..=n).rev() {
        let k = (i % 1000) as u64;
        let mut buf = Vec::with_capacity(64);
        buf.put_u16((4660 + k) as u16);
        buf.put_u16_le((22136 + k) as u16);
        buf.put_u32((305_419_896 + k) as u32);
        buf.put_u32_le((2_271_560_481 + k) as u32);
        buf.put_u64(123_456_789_012_345 + k);
        buf.put_u64_le(98_765_432_109_876 + k);
        encode_varint(hdr.len() as u64, &mut buf);
        buf.put_slice(hdr);
        let c32 = i64::from(crc32fast::hash(&buf));
        let a32 = i64::from(adler2::adler32_slice(&buf));

        let mut cur = buf.as_slice();
        let u16b = i64::from(cur.get_u16());
        let u16l = i64::from(cur.get_u16_le());
        let u32b = i64::from(cur.get_u32());
        let u32l = i64::from(cur.get_u32_le());
        let u64b = cur.get_u64() as i64;
        let u64l = cur.get_u64_le() as i64;
        let slen = decode_varint(&mut cur).unwrap() as usize;
        let s = &cur[..slen];
        let delta = mod_norm(
            mod_norm(c32)
                + mod_norm(a32) * 7
                + u16b
                + u16l * 3
                + mod_norm(u32b)
                + mod_norm(u32l)
                + mod_norm(u64b)
                + mod_norm(u64l)
                + hash_bytes(s, 0),
        );
        acc = mod_norm(acc * 131 + delta);
    }
    acc
}

fn extract_plist(v: &plist::Value) -> i64 {
    let dict = v.as_dictionary().unwrap();
    let name_h = dict
        .get("name")
        .and_then(|x| x.as_string())
        .map(|s| hash_bytes(s.as_bytes(), 0))
        .unwrap_or(0);
    let ver = dict.get("ver").and_then(|x| x.as_signed_integer()).unwrap_or(0);
    let ok = i64::from(dict.get("ok").and_then(|x| x.as_boolean()).unwrap_or(false));
    let tags_len = dict
        .get("tags")
        .and_then(|x| x.as_array())
        .map(|a| a.len() as i64)
        .unwrap_or(0);
    let blob_h = dict
        .get("blob")
        .and_then(|x| x.as_data())
        .map(|bs| hash_bytes(bs, 0))
        .unwrap_or(0);
    mod_norm(name_h * 31 + ver * 1009 + ok * 17 + tags_len * 13 + blob_h)
}

fn main() {
    let raw_bytes = black_box([
        0_u8, 1, 2, 3, 127, 128, 254, 255, 17, 34, 51, 68, 85, 102, 119, 136, 153, 170, 187, 204,
        221, 238,
    ]);
    let raw_str = black_box("tsukuyomi-binary-codecs-payload?a=1&b=2");
    let s1 = encoding_loop(&raw_bytes, raw_str, 2_000);

    let mut s2 = 0_i64;
    for i in (1..=2_000_usize).rev() {
        let wire = encode_proto_once((i % 17) as u64);
        s2 = mod_norm(s2 * 131 + decode_proto(&wire));
    }

    let uvals = black_box([0_u64, 1, 127, 128, 16_384, 1_000_000_000, 1_000_000_000_000]);
    let svals = black_box([
        0_i64,
        1,
        -1,
        127,
        128,
        -64,
        16_384,
        -1_000_000,
        1_000_000_000,
        1_000_000_000_000,
    ]);
    let s3 = varint_loop(&uvals, &svals, 2_000);
    let s4 = binary_loop(2_000);

    let xml_plist = black_box(
        b"<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
          <plist version=\"1.0\">\n\
          <dict>\n\
            <key>name</key><string>tky</string>\n\
            <key>ver</key><integer>3</integer>\n\
            <key>ok</key><true/>\n\
            <key>tags</key><array><string>alpha</string><string>beta</string></array>\n\
            <key>blob</key><data>AQIDBA==</data>\n\
          </dict>\n\
          </plist>\n",
    );
    let bin_plist = black_box([
        98_u8, 112, 108, 105, 115, 116, 48, 48, 211, 1, 2, 3, 4, 5, 6, 84, 110, 97, 109, 101, 82,
        111, 107, 83, 118, 101, 114, 83, 116, 107, 121, 9, 16, 3, 8, 15, 20, 23, 27, 31, 32, 0,
        0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        34,
    ]);
    let mut s5 = 0_i64;
    for _ in 0..1_000_usize {
        let v1 = plist::Value::from_reader_xml(Cursor::new(xml_plist)).unwrap();
        let mut out = Vec::with_capacity(256);
        v1.to_writer_xml(&mut out).unwrap();
        let v2 = plist::Value::from_reader_xml(Cursor::new(&out)).unwrap();
        let bv = plist::Value::from_reader(Cursor::new(bin_plist)).unwrap();
        s5 = mod_norm(s5 * 131 + extract_plist(&v2) + extract_plist(&bv) * 7);
    }

    let total = mod_norm(s1 + s2 + s3 + s4 + s5);
    println!("binary_codecs={total}");
}
