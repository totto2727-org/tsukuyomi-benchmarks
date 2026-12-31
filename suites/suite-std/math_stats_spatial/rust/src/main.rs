use glam::{DVec2, DVec3, DVec4, I64Vec2};
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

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

#[inline]
fn q_scale(x: f64, scale: f64) -> i64 {
    let scaled = x * scale;
    let adjusted = if scaled >= 0.0 {
        scaled + 0.5
    } else {
        scaled - 0.5
    };
    adjusted as i64
}

fn bench_spatial() -> i64 {
    let mut s = 1_122_334_i64;
    let mut acc = 0_i64;
    for _ in 0..4000 {
        s = next_lcg(s);
        let max_mag = 1 + (s % 63);
        s = next_lcg(s);
        let may_mag = 1 + (s % 63);
        s = next_lcg(s);
        let maz_mag = 1 + (s % 63);
        s = next_lcg(s);
        let maw_mag = 1 + (s % 63);
        s = next_lcg(s);
        let mbx_mag = 1 + (s % 63);
        s = next_lcg(s);
        let mby_mag = 1 + (s % 63);
        s = next_lcg(s);
        let mbz_mag = 1 + (s % 63);
        s = next_lcg(s);
        let mbw_mag = 1 + (s % 63);

        let i2a = I64Vec2::new(max_mag, may_mag);
        let i2b = I64Vec2::new(-mbx_mag, -mby_mag);
        let i2s = i2a + i2b;
        let i2d = i2a - i2b;
        let i2m = i2a * i2b;
        let i2sc = i2s * 3;
        let i2n = -i2d;
        let i2_score = i2m.dot(i2sc)
            + i2n.length_squared()
            + i2a.distance_squared(i2b)
            + I64Vec2::splat(2).dot(i2s);

        let ax = (max_mag as f64) * 0.25;
        let ay = (may_mag as f64) * 0.25;
        let az = (maz_mag as f64) * 0.25;
        let aw = (maw_mag as f64) * 0.25;
        let bx = (-mbx_mag as f64) * 0.25;
        let by = (-mby_mag as f64) * 0.25;
        let bz = (-mbz_mag as f64) * 0.25;
        let bw = (-mbw_mag as f64) * 0.25;

        let u2 = DVec2::new(ax, ay);
        let v2 = DVec2::new(bx, by);
        let a2 = u2 + v2;
        let d2 = u2 - v2;
        let m2 = u2 * v2;
        let sc2 = a2 * 0.5;
        let n2 = -m2;
        let sp2 = DVec2::splat(1.25);
        let norm2 = u2.normalize();
        let lrp2 = u2.lerp(v2, 0.25);
        let f2_score = q_scale(
            u2.dot(v2)
                + d2.length_squared()
                + u2.distance_squared(v2)
                + d2.length()
                + norm2.x
                + norm2.y
                + u2.distance(v2)
                + lrp2.x
                + lrp2.y
                + sc2.dot(n2 + sp2),
            10_000.0,
        );

        let u3 = DVec3::new(ax, ay, az);
        let v3 = DVec3::new(bx, by, bz);
        let a3 = u3 + v3;
        let d3 = u3 - v3;
        let m3 = u3 * v3;
        let sc3 = a3 * 0.5;
        let n3 = -m3;
        let sp3 = DVec3::splat(1.25);
        let cr3 = u3.cross(v3);
        let norm3 = v3.normalize();
        let lrp3 = u3.lerp(v3, 0.25);
        let f3_score = q_scale(
            u3.dot(v3)
                + cr3.x
                + cr3.y
                + cr3.z
                + d3.length_squared()
                + u3.distance_squared(v3)
                + d3.length()
                + norm3.x
                + norm3.y
                + norm3.z
                + u3.distance(v3)
                + lrp3.x
                + lrp3.y
                + lrp3.z
                + sc3.dot(n3 + sp3),
            10_000.0,
        );

        let u4 = DVec4::new(ax, ay, az, aw);
        let v4 = DVec4::new(bx, by, bz, bw);
        let a4 = u4 + v4;
        let d4 = u4 - v4;
        let m4 = u4 * v4;
        let sc4 = a4 * 0.5;
        let n4 = -m4;
        let sp4 = DVec4::splat(1.25);
        let norm4 = d4.normalize();
        let lrp4 = u4.lerp(v4, 0.25);
        let f4_score = q_scale(
            u4.dot(v4)
                + d4.length_squared()
                + u4.distance_squared(v4)
                + d4.length()
                + norm4.x
                + norm4.y
                + norm4.z
                + norm4.w
                + u4.distance(v4)
                + lrp4.x
                + lrp4.y
                + lrp4.z
                + lrp4.w
                + sc4.dot(n4 + sp4),
            10_000.0,
        );

        acc = mix_mod(acc, i2_score);
        acc = mix_mod(acc, f2_score);
        acc = mix_mod(acc, f3_score);
        acc = mix_mod(acc, f4_score);
    }
    acc
}

fn gen_f64_sample(n: usize, mut s: i64, mod_base: i64, offset: i64, scale: f64) -> (Vec<f64>, i64) {
    let mut out = Vec::with_capacity(n);
    for _ in 0..n {
        s = next_lcg(s);
        let raw = (s % mod_base) + offset;
        out.push((raw as f64) * scale);
    }
    (out, s)
}

fn sort_f64(xs: &[f64]) -> Vec<f64> {
    let mut v = xs.to_vec();
    v.sort_by(|a, b| a.total_cmp(b));
    v
}

fn quantile_sorted(sorted: &[f64], q: f64) -> f64 {
    let n = sorted.len();
    if n == 1 {
        return sorted[0];
    }
    let pos = q * ((n - 1) as f64);
    let lo = pos.floor() as usize;
    let hi = (lo + 1).min(n - 1);
    let frac = pos - (lo as f64);
    sorted[lo] + frac * (sorted[hi] - sorted[lo])
}

fn median(xs: &[f64]) -> f64 {
    quantile_sorted(&sort_f64(xs), 0.5)
}

fn mad(xs: &[f64]) -> f64 {
    let m = median(xs);
    let devs: Vec<f64> = xs.iter().map(|&x| (x - m).abs()).collect();
    median(&devs)
}

fn pooled_mad(xs: &[f64], ys: &[f64]) -> f64 {
    let n1 = xs.len() as f64;
    let n2 = ys.len() as f64;
    (n1 * mad(xs) + n2 * mad(ys)) / (n1 + n2)
}

fn hodges_lehmann(xs: &[f64], ys: &[f64]) -> f64 {
    if xs.len() * ys.len() > 400 {
        median(ys) - median(xs)
    } else {
        let mut diffs = Vec::with_capacity(xs.len() * ys.len());
        for &x in xs {
            for &y in ys {
                diffs.push(y - x);
            }
        }
        quantile_sorted(&sort_f64(&diffs), 0.5)
    }
}

fn normal_cdf(x: f64) -> f64 {
    let raw = 0.5 * libm::erfc((-x) / std::f64::consts::SQRT_2);
    raw.clamp(0.0, 1.0)
}

struct MwuResult {
    u1: f64,
    u2: f64,
    u_min: f64,
    p_value: f64,
    z_score: f64,
    used_exact: bool,
    has_ties: bool,
}

fn exact_mwu_p(two_ranks: &[usize], k_target: usize, r_obs_twice: usize) -> f64 {
    let n_total = two_ranks.len();
    let max_s = k_target * (2 * n_total);
    let stride = max_s + 1;
    let mut dp = vec![0_i64; (k_target + 1) * stride];
    dp[0] = 1;
    for (i, &v) in two_ranks.iter().enumerate() {
        let k_top = (i + 1).min(k_target);
        for k in (1..=k_top).rev() {
            for s in (v..=max_s).rev() {
                let prev = dp[(k - 1) * stride + (s - v)];
                if prev > 0 {
                    dp[k * stride + s] += prev;
                }
            }
        }
    }
    let center = k_target * (n_total + 1);
    let dist = r_obs_twice.abs_diff(center);
    let offset = k_target * stride;
    let mut tot = 0_i64;
    let mut ext = 0_i64;
    for s in 0..=max_s {
        let cnt = dp[offset + s];
        tot += cnt;
        if s.abs_diff(center) >= dist {
            ext += cnt;
        }
    }
    if tot <= 0 {
        1.0
    } else {
        ((ext as f64) / (tot as f64)).min(1.0)
    }
}

fn mann_whitney_u(xs: &[f64], ys: &[f64], allow_exact: bool) -> MwuResult {
    let n1 = xs.len();
    let n2 = ys.len();
    let target_group = if n1 <= n2 { 1 } else { 2 };
    let k_target = n1.min(n2);
    let mut combined = Vec::with_capacity(n1 + n2);
    for &x in xs {
        combined.push((x, 1_i32));
    }
    for &y in ys {
        combined.push((y, 2_i32));
    }
    combined.sort_by(|a, b| a.0.total_cmp(&b.0));
    let mut two_ranks = Vec::with_capacity(combined.len());
    let mut r_target_twice = 0_usize;
    let mut tie_sum = 0_i64;
    let mut has_ties = false;
    let mut i = 0_usize;
    while i < combined.len() {
        let val = combined[i].0;
        let mut j = i + 1;
        while j < combined.len() && combined[j].0 == val {
            j += 1;
        }
        let t = j - i;
        let rank_twice = 2 * i + t + 1;
        if t > 1 {
            has_ties = true;
            let tf = t as i64;
            tie_sum += tf * (tf * tf - 1);
        }
        for item in &combined[i..j] {
            two_ranks.push(rank_twice);
            if item.1 == target_group {
                r_target_twice += rank_twice;
            }
        }
        i = j;
    }
    let f1 = n1 as f64;
    let f2 = n2 as f64;
    let prod = f1 * f2;
    let u_target = ((r_target_twice - k_target * (k_target + 1)) as f64) * 0.5;
    let u1 = if target_group == 1 {
        u_target
    } else {
        prod - u_target
    };
    let u2 = prod - u1;
    let u_min = u1.min(u2);
    let n_total = n1 + n2;
    let nf = n_total as f64;
    let denom_tie = nf * (nf - 1.0);
    let var_val = if denom_tie <= 0.0 {
        0.0
    } else {
        (prod / 12.0) * ((nf + 1.0) - (tie_sum as f64) / denom_tie)
    };
    let z = if var_val <= 0.0 {
        0.0
    } else {
        let diff = (u1 - prod * 0.5).abs();
        let adj = if diff > 0.5 { diff - 0.5 } else { 0.0 };
        adj / var_val.sqrt()
    };
    let use_exact = allow_exact && n_total <= 20;
    let p_val = if use_exact {
        exact_mwu_p(&two_ranks, k_target, r_target_twice)
    } else if var_val <= 0.0 {
        1.0
    } else {
        libm::erfc(z / std::f64::consts::SQRT_2).min(1.0)
    };
    MwuResult {
        u1,
        u2,
        u_min,
        p_value: p_val,
        z_score: z,
        used_exact: use_exact,
        has_ties,
    }
}

fn mix_mwu(mut acc: i64, r: &MwuResult) -> i64 {
    acc = mix_mod(acc, q_scale(r.u1, 10_000.0));
    acc = mix_mod(acc, q_scale(r.u2, 10_000.0));
    acc = mix_mod(acc, q_scale(r.u_min, 10_000.0));
    acc = mix_mod(acc, q_scale(r.z_score, 10_000.0));
    acc = mix_mod(acc, q_scale(r.p_value, 1_000.0));
    acc = mix_mod(acc, if r.used_exact { 1 } else { 0 });
    mix_mod(acc, if r.has_ties { 1 } else { 0 })
}

fn bench_stats_infer() -> i64 {
    let mut acc = 0_i64;
    let mut s = 2_233_445_i64;
    for _ in 0..20 {
        let (xs, s1) = gen_f64_sample(128, s, 200, -50, 0.25);
        let (ys, s2) = gen_f64_sample(128, s1, 200, -30, 0.25);
        s = s2;
        let sorted = sort_f64(&xs);
        acc = mix_mod(acc, q_scale(sorted[0], 10_000.0));
        acc = mix_mod(acc, q_scale(sorted[64], 10_000.0));
        acc = mix_mod(acc, q_scale(sorted[127], 10_000.0));
        for q in [0.1, 0.25, 0.5, 0.75, 0.9, 0.95] {
            acc = mix_mod(acc, q_scale(quantile_sorted(&sorted, q), 10_000.0));
        }
        acc = mix_mod(acc, q_scale(quantile_sorted(&sorted, 0.5), 10_000.0));
        let iqr = quantile_sorted(&sorted, 0.75) - quantile_sorted(&sorted, 0.25);
        acc = mix_mod(acc, q_scale(iqr, 10_000.0));
        acc = mix_mod(acc, q_scale(mad(&xs), 10_000.0));
        acc = mix_mod(acc, q_scale(pooled_mad(&xs, &ys), 10_000.0));
    }
    let mut s_hl = 3_344_556_i64;
    for _ in 0..20 {
        let (xs, s1) = gen_f64_sample(20, s_hl, 100, -20, 0.25);
        let (ys, s2) = gen_f64_sample(20, s1, 100, -10, 0.25);
        s_hl = s2;
        acc = mix_mod(acc, q_scale(hodges_lehmann(&xs, &ys), 10_000.0));
    }
    let mut s_big = 4_455_667_i64;
    for _ in 0..10 {
        let (xs, s1) = gen_f64_sample(256, s_big, 200, -40, 0.25);
        let (ys, s2) = gen_f64_sample(256, s1, 200, -25, 0.25);
        s_big = s2;
        acc = mix_mod(acc, q_scale(hodges_lehmann(&xs, &ys), 10_000.0));
    }
    for i in 0..200_i64 {
        let z = -3.0 + (i as f64) * 0.031;
        acc = mix_mod(acc, q_scale(libm::erfc(z), 1_000.0));
        acc = mix_mod(acc, q_scale(normal_cdf(z), 1_000.0));
    }
    let mut s_me = 5_566_778_i64;
    for r in 0..20_i64 {
        let (xs, s1) = gen_f64_sample(10, s_me, 8, 0, 1.0);
        let (ys, s2) = gen_f64_sample(10, s1, 8, r % 4, 1.0);
        s_me = s2;
        acc = mix_mwu(acc, &mann_whitney_u(&xs, &ys, true));
    }
    let mut s_mn = 6_677_889_i64;
    for r in 0..20_i64 {
        let (xs, s1) = gen_f64_sample(160, s_mn, 25, 0, 1.0);
        let (ys, s2) = gen_f64_sample(160, s1, 25, (r % 5) - 2, 1.0);
        s_mn = s2;
        acc = mix_mwu(acc, &mann_whitney_u(&xs, &ys, false));
    }
    acc
}

fn kahan_sum(xs: &[f64]) -> f64 {
    let mut total = 0.0_f64;
    let mut comp = 0.0_f64;
    for &x in xs {
        let y = x - comp;
        let t = total + y;
        comp = (t - total) - y;
        total = t;
    }
    total
}

fn kahan_sq_diff(xs: &[f64], mean: f64) -> f64 {
    let mut total = 0.0_f64;
    let mut comp = 0.0_f64;
    for &x in xs {
        let d = x - mean;
        let sq = d * d;
        let y = sq - comp;
        let t = total + y;
        comp = (t - total) - y;
        total = t;
    }
    total
}

fn bench_stats_desc() -> i64 {
    let mut s = 7_788_990_i64;
    let mut acc = 0_i64;
    let mut ints = vec![0_i64; 256];
    let mut fs = vec![0.0_f64; 256];
    let mut ifs = vec![0.0_f64; 256];
    for _ in 0..64 {
        for k in 0..256_usize {
            s = next_lcg(s);
            let iv = (s % 401) - 200;
            ints[k] = iv;
            fs[k] = (iv as f64) * 0.25;
            ifs[k] = iv as f64;
        }
        let n = fs.len() as f64;
        let fsum = kahan_sum(&fs);
        let fmean = fsum / n;
        let fsq = kahan_sq_diff(&fs, fmean);
        let fvar = fsq / n;
        let fsvar = fsq / (n - 1.0);
        let fstd = fvar.sqrt();
        let fmin = fs.iter().copied().fold(f64::INFINITY, f64::min);
        let fmax = fs.iter().copied().fold(f64::NEG_INFINITY, f64::max);

        let isum: i64 = ints.iter().sum();
        let imean = kahan_sum(&ifs) / n;
        let isq = kahan_sq_diff(&ifs, imean);
        let ivar = isq / n;
        let isvar = isq / (n - 1.0);

        acc = mix_mod(acc, q_scale(fsum, 10_000.0));
        acc = mix_mod(acc, q_scale(fmean, 10_000.0));
        acc = mix_mod(acc, q_scale(fvar, 10_000.0));
        acc = mix_mod(acc, q_scale(fsvar, 10_000.0));
        acc = mix_mod(acc, q_scale(fstd, 10_000.0));
        acc = mix_mod(acc, q_scale(fmin, 10_000.0));
        acc = mix_mod(acc, q_scale(fmax, 10_000.0));
        acc = mix_mod(acc, isum);
        acc = mix_mod(acc, q_scale(imean, 10_000.0));
        acc = mix_mod(acc, q_scale(ivar, 10_000.0));
        acc = mix_mod(acc, q_scale(isvar, 10_000.0));
    }
    acc
}

fn main() {
    let c1 = black_box(bench_spatial());
    let c2 = black_box(bench_stats_infer());
    let c3 = black_box(bench_stats_desc());
    let total = (c1 + c2 + c3) % MOD;
    println!("math_stats_spatial={total}");
}
