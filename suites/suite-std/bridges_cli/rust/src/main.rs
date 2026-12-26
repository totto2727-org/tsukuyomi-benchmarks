use aws_lc_rs::digest;
use flate2::Compression;
use flate2::write::GzEncoder;
use std::hint::black_box;
use std::io::Write;

const MOD: i64 = 1_000_000_000_039;

fn main() {
    let payload = black_box(
        b"tsukuyomi-crypto-compress-benchmark-payload-0123456789abcdefghijklmnopqrstuvwxyz",
    );
    let mut c1 = 0_i64;
    for _ in 0..2_000_usize {
        let d = digest::digest(&digest::SHA256, payload);
        c1 = (c1 * 131 + ((d.as_ref().len() * 2) as i64)) % MOD;
    }
    let mut buf = Vec::with_capacity(4096);
    for i in 0..4096_usize {
        buf.push(((i * 37 + 13) % 256) as u8);
    }
    let buf = black_box(buf);
    let mut c2 = 0_i64;
    for _ in 0..100_usize {
        let mut enc = GzEncoder::new(Vec::with_capacity(buf.len()), Compression::default());
        enc.write_all(&buf).unwrap();
        let out = enc.finish().unwrap();
        c2 = (c2 * 131 + (out.len() as i64)) % MOD;
    }
    let total = (c1 + c2) % MOD;
    println!("crypto_compress={total}");
}
