use aws_lc_rs::{constant_time, digest, hkdf, hmac, signature};
use flate2::Compression;
use flate2::read::GzDecoder;
use flate2::write::GzEncoder;
use std::hint::black_box;
use std::io::{Cursor, Read, Write};
use zip::write::SimpleFileOptions;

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

struct Len48;
impl hkdf::KeyType for Len48 {
    fn len(&self) -> usize {
        48
    }
}

fn crypto_loop(
    msg_bytes: &[u8],
    key_bytes: &[u8],
    salt: &[u8],
    info: &[u8],
    wrong_key: &[u8],
    part1: &[u8],
    part2: &[u8],
    kp: &signature::Ed25519KeyPair,
    n: usize,
) -> i64 {
    let hmac256_key = hmac::Key::new(hmac::HMAC_SHA256, key_bytes);
    let hmac512_key = hmac::Key::new(hmac::HMAC_SHA512, key_bytes);
    let pk_bytes = signature::KeyPair::public_key(kp).as_ref();
    let verifier = signature::UnparsedPublicKey::new(&signature::ED25519, pk_bytes);
    let mut acc = 0_i64;
    for _ in 0..n {
        let d256 = digest::digest(&digest::SHA256, msg_bytes);
        let d512 = digest::digest(&digest::SHA512, msg_bytes);
        let mut ctx256 = digest::Context::new(&digest::SHA256);
        ctx256.update(part1);
        ctx256.update(part2);
        let s256 = ctx256.finish();
        let mut ctx512 = digest::Context::new(&digest::SHA512);
        ctx512.update(part1);
        ctx512.update(part2);
        let s512 = ctx512.finish();
        let mac256 = hmac::sign(&hmac256_key, msg_bytes);
        let mac512 = hmac::sign(&hmac512_key, msg_bytes);
        let ok_m256 = i64::from(hmac::verify(&hmac256_key, msg_bytes, mac256.as_ref()).is_ok());
        let ok_m512 = i64::from(hmac::verify(&hmac512_key, msg_bytes, mac512.as_ref()).is_ok());
        let ok_eq1 = i64::from(constant_time::verify_slices_are_equal(key_bytes, key_bytes).is_ok());
        let ok_eq2 = i64::from(constant_time::verify_slices_are_equal(key_bytes, wrong_key).is_err());
        let hkdf_salt = hkdf::Salt::new(hkdf::HKDF_SHA256, salt);
        let prk = hkdf_salt.extract(msg_bytes);
        let info_slices = [info];
        let mut okm = [0_u8; 48];
        prk.expand(&info_slices, Len48).unwrap().fill(&mut okm).unwrap();
        let sig = kp.sign(msg_bytes);
        let ok_sig = i64::from(verifier.verify(msg_bytes, sig.as_ref()).is_ok());

        let mut h = hash_bytes(d256.as_ref(), 0);
        h = hash_bytes(d512.as_ref(), h);
        h = hash_bytes(s256.as_ref(), h);
        h = hash_bytes(s512.as_ref(), h);
        h = hash_bytes(mac256.as_ref(), h);
        h = hash_bytes(mac512.as_ref(), h);
        h = hash_bytes(&okm, h);
        h = hash_bytes(pk_bytes, h);
        h = hash_bytes(sig.as_ref(), h);
        let checks = ok_m256 + ok_m512 * 2 + ok_eq1 * 4 + ok_eq2 * 8 + ok_sig * 16;
        acc = mod_norm(acc * 131 + h + checks);
    }
    acc
}

fn roundtrip_score(orig_len: usize, compressed_len: usize, restored: &[u8]) -> i64 {
    let ratio_ok = i64::from(compressed_len > 0 && compressed_len * 2 < orig_len);
    let len_ok = i64::from(restored.len() == orig_len);
    mod_norm(ratio_ok * 1009 + len_ok * 131 + hash_bytes(restored, 0))
}

fn compress_loop(payload: &[u8], n: usize) -> i64 {
    let orig_len = payload.len();
    let mut br_params = brotli::enc::BrotliEncoderInitParams();
    br_params.quality = 6;
    let mut acc = 0_i64;
    for _ in 0..n {
        // Gzip
        let mut gz_enc = GzEncoder::new(Vec::with_capacity(orig_len / 4), Compression::new(6));
        gz_enc.write_all(payload).unwrap();
        let gz_bytes = gz_enc.finish().unwrap();
        let mut gz_dec = GzDecoder::new(gz_bytes.as_slice());
        let mut gz_out = Vec::with_capacity(orig_len);
        gz_dec.read_to_end(&mut gz_out).unwrap();
        let g = roundtrip_score(orig_len, gz_bytes.len(), &gz_out);

        // Zstd
        let z_bytes = zstd::bulk::compress(payload, 3).unwrap();
        let z_out = zstd::bulk::decompress(&z_bytes, orig_len + 16).unwrap();
        let z = roundtrip_score(orig_len, z_bytes.len(), &z_out);

        // Brotli
        let mut br_bytes = Vec::with_capacity(orig_len / 4);
        let mut br_in = Cursor::new(payload);
        brotli::BrotliCompress(&mut br_in, &mut br_bytes, &br_params).unwrap();
        let mut br_out = Vec::with_capacity(orig_len);
        let mut br_reader = Cursor::new(&br_bytes);
        brotli::BrotliDecompress(&mut br_reader, &mut br_out).unwrap();
        let b = roundtrip_score(orig_len, br_bytes.len(), &br_out);

        acc = mod_norm(acc * 131 + g + z * 7 + b * 13);
    }
    acc
}

fn archive_loop(entries: &[(String, Vec<u8>)], raw_total_len: usize, n: usize) -> i64 {
    let mut acc = 0_i64;
    for _ in 0..n {
        // TAR
        let mut tar_buf = Vec::with_capacity(raw_total_len + 8192);
        {
            let mut builder = tar::Builder::new(&mut tar_buf);
            for (path, data) in entries {
                let mut hdr = tar::Header::new_ustar();
                hdr.set_size(data.len() as u64);
                hdr.set_mode(0o644);
                hdr.set_cksum();
                builder.append_data(&mut hdr, path, data.as_slice()).unwrap();
            }
            builder.finish().unwrap();
        }
        let tar_extra = i64::from(tar_buf.len() > raw_total_len);
        let mut tar_cnt = 0_i64;
        let mut tar_h = 0_i64;
        {
            let mut ar = tar::Archive::new(tar_buf.as_slice());
            let mut tmp = Vec::new();
            for entry in ar.entries().unwrap() {
                let mut e = entry.unwrap();
                let p = e.path().unwrap().to_string_lossy().into_owned();
                tmp.clear();
                e.read_to_end(&mut tmp).unwrap();
                tar_h = hash_bytes(p.as_bytes(), tar_h);
                tar_h = hash_bytes(&tmp, tar_h);
                tar_cnt += 1;
            }
        }
        let h_tar = mod_norm(tar_extra * 1009 + tar_cnt * 131 + tar_h);

        // TAR.GZ
        let mut tgz_buf = Vec::with_capacity(raw_total_len);
        {
            let gz = GzEncoder::new(&mut tgz_buf, Compression::new(6));
            let mut builder = tar::Builder::new(gz);
            for (path, data) in entries {
                let mut hdr = tar::Header::new_ustar();
                hdr.set_size(data.len() as u64);
                hdr.set_mode(0o644);
                hdr.set_cksum();
                builder.append_data(&mut hdr, path, data.as_slice()).unwrap();
            }
            let gz = builder.into_inner().unwrap();
            gz.finish().unwrap();
        }
        let tgz_extra = i64::from(!tgz_buf.is_empty() && tgz_buf.len() < raw_total_len);
        let mut tgz_cnt = 0_i64;
        let mut tgz_h = 0_i64;
        {
            let gz = GzDecoder::new(tgz_buf.as_slice());
            let mut ar = tar::Archive::new(gz);
            let mut tmp = Vec::new();
            for entry in ar.entries().unwrap() {
                let mut e = entry.unwrap();
                let p = e.path().unwrap().to_string_lossy().into_owned();
                tmp.clear();
                e.read_to_end(&mut tmp).unwrap();
                tgz_h = hash_bytes(p.as_bytes(), tgz_h);
                tgz_h = hash_bytes(&tmp, tgz_h);
                tgz_cnt += 1;
            }
        }
        let h_tgz = mod_norm(tgz_extra * 1009 + tgz_cnt * 131 + tgz_h);

        // ZIP (Deflate)
        let mut zip_buf = Vec::with_capacity(raw_total_len);
        {
            let mut zw = zip::ZipWriter::new(Cursor::new(&mut zip_buf));
            let opts = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
            for (path, data) in entries {
                zw.start_file(path, opts).unwrap();
                zw.write_all(data).unwrap();
            }
            zw.finish().unwrap();
        }
        let zip_extra = i64::from(!zip_buf.is_empty() && zip_buf.len() < raw_total_len);
        let mut zip_cnt = 0_i64;
        let mut zip_h = 0_i64;
        {
            let mut zr = zip::ZipArchive::new(Cursor::new(&zip_buf)).unwrap();
            let mut tmp = Vec::new();
            for i in 0..zr.len() {
                let mut f = zr.by_index(i).unwrap();
                let p = f.name().unwrap().into_owned();
                tmp.clear();
                f.read_to_end(&mut tmp).unwrap();
                zip_h = hash_bytes(p.as_bytes(), zip_h);
                zip_h = hash_bytes(&tmp, zip_h);
                zip_cnt += 1;
            }
        }
        let h_zip = mod_norm(zip_extra * 1009 + zip_cnt * 131 + zip_h);

        acc = mod_norm(acc * 131 + h_tar + h_tgz * 7 + h_zip * 13);
    }
    acc
}

fn main() {
    let msg_bytes = black_box(
        b"tsukuyomi-crypto-compress-benchmark-payload-0123456789abcdefghijklmnopqrstuvwxyz",
    );
    let part1 = black_box(b"tsukuyomi-crypto-compress-benchmark-payl");
    let part2 = black_box(b"oad-0123456789abcdefghijklmnopqrstuvwxyz");
    let key_bytes = black_box(b"deterministic-hmac-key-012345678");
    let wrong_key = black_box(b"deterministic-hmac-key-012345679");
    let salt = black_box(b"tky-hkdf-salt-v1");
    let info = black_box(b"tky-bench-subkey");
    let mut seed = [0_u8; 32];
    for i in 0..32_usize {
        seed[i] = ((i * 11 + 7) % 256) as u8;
    }
    let kp = signature::Ed25519KeyPair::from_seed_unchecked(&seed).unwrap();
    let c1 = crypto_loop(
        msg_bytes,
        key_bytes,
        salt,
        info,
        wrong_key,
        part1,
        part2,
        &kp,
        200,
    );

    let mut payload = Vec::with_capacity(16_384);
    for i in 0..150_usize {
        payload.extend_from_slice(
            format!(
                "ts=2026-12-22T09:30:45Z level=INFO svc=gateway region=ap-ne-1 status=200 msg=request_completed latency_ms={}\n",
                (i * 17) % 97
            )
            .as_bytes(),
        );
    }
    let c2 = compress_loop(black_box(&payload), 15);

    let mut entries = Vec::with_capacity(8);
    let mut raw_total_len = 0_usize;
    for i in 0..8_usize {
        let path = if i == 6 {
            "docs/readme.md".to_owned()
        } else if i == 7 {
            "config/app.toml".to_owned()
        } else {
            format!("src/mod_{i}.tky")
        };
        let line = format!("module_{i} repeated line alpha beta gamma delta 0123456789\n");
        let data = line.repeat(4).into_bytes();
        raw_total_len += data.len();
        entries.push((path, data));
    }
    let c3 = archive_loop(black_box(&entries), raw_total_len, 25);

    let total = mod_norm(c1 + c2 + c3);
    println!("crypto_compress={total}");
}
