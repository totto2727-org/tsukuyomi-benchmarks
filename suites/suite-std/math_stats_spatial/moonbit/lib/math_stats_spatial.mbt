///|
const ModVal : Int64 = 1_000_000_000_039L

///|
const Sqrt2 : Double = 1.4142135623730951

///|
fn next_lcg(s : Int64) -> Int64 {
  s * 48_271L % 2_147_483_647L
}

///|
fn mix_mod(acc : Int64, v : Int64) -> Int64 {
  let vm = v % ModVal
  let vp = if vm < 0L { vm + ModVal } else { vm }
  (acc * 131L + vp) % ModVal
}

///|
fn q_scale(x : Double, scale : Double) -> Int64 {
  let scaled = x * scale
  let adjusted = if scaled >= 0.0 { scaled + 0.5 } else { scaled - 0.5 }
  adjusted.to_int64()
}

///|
fn bench_spatial() -> Int64 {
  let mut s = 1_122_334L
  let mut acc = 0L
  for _i = 0; _i < 4000; _i = _i + 1 {
    s = next_lcg(s)
    let max_mag = 1L + s % 63L
    s = next_lcg(s)
    let may_mag = 1L + s % 63L
    s = next_lcg(s)
    let maz_mag = 1L + s % 63L
    s = next_lcg(s)
    let maw_mag = 1L + s % 63L
    s = next_lcg(s)
    let mbx_mag = 1L + s % 63L
    s = next_lcg(s)
    let mby_mag = 1L + s % 63L
    s = next_lcg(s)
    let mbz_mag = 1L + s % 63L
    s = next_lcg(s)
    let mbw_mag = 1L + s % 63L

    let i2sx = max_mag - mbx_mag
    let i2sy = may_mag - mby_mag
    let i2dx = max_mag + mbx_mag
    let i2dy = may_mag + mby_mag
    let i2mx = max_mag * -mbx_mag
    let i2my = may_mag * -mby_mag
    let i2_score = (i2mx * (i2sx * 3L) + i2my * (i2sy * 3L)) +
      (i2dx * i2dx + i2dy * i2dy) +
      (i2dx * i2dx + i2dy * i2dy) +
      (2L * i2sx + 2L * i2sy)

    let ax = max_mag.to_double() * 0.25
    let ay = may_mag.to_double() * 0.25
    let az = maz_mag.to_double() * 0.25
    let aw = maw_mag.to_double() * 0.25
    let bx = (-mbx_mag).to_double() * 0.25
    let by = (-mby_mag).to_double() * 0.25
    let bz = (-mbz_mag).to_double() * 0.25
    let bw = (-mbw_mag).to_double() * 0.25

    let d2x = ax - bx
    let d2y = ay - by
    let dot2 = ax * bx + ay * by
    let lsq2 = d2x * d2x + d2y * d2y
    let len2 = lsq2.sqrt()
    let inv_u2 = 1.0 / (ax * ax + ay * ay).sqrt()
    let sc2x = (ax + bx) * 0.5
    let sc2y = (ay + by) * 0.5
    let n2x = -(ax * bx) + 1.25
    let n2y = -(ay * by) + 1.25
    let lrp2x = ax + (bx - ax) * 0.25
    let lrp2y = ay + (by - ay) * 0.25
    let f2_score = q_scale(
      dot2 + lsq2 + lsq2 + len2 + ax * inv_u2 + ay * inv_u2 + len2 + lrp2x + lrp2y + (sc2x * n2x + sc2y * n2y),
      10_000.0,
    )

    let d3x = ax - bx
    let d3y = ay - by
    let d3z = az - bz
    let dot3 = (ax * bx + ay * by) + az * bz
    let cr3x = ay * bz - az * by
    let cr3y = az * bx - ax * bz
    let cr3z = ax * by - ay * bx
    let lsq3 = (d3x * d3x + d3y * d3y) + d3z * d3z
    let len3 = lsq3.sqrt()
    let inv_v3 = 1.0 / ((bx * bx + by * by) + bz * bz).sqrt()
    let sc3x = (ax + bx) * 0.5
    let sc3y = (ay + by) * 0.5
    let sc3z = (az + bz) * 0.5
    let n3x = -(ax * bx) + 1.25
    let n3y = -(ay * by) + 1.25
    let n3z = -(az * bz) + 1.25
    let lrp3x = ax + (bx - ax) * 0.25
    let lrp3y = ay + (by - ay) * 0.25
    let lrp3z = az + (bz - az) * 0.25
    let f3_score = q_scale(
      dot3 + cr3x + cr3y + cr3z + lsq3 + lsq3 + len3 + bx * inv_v3 + by * inv_v3 + bz * inv_v3 + len3 + lrp3x + lrp3y + lrp3z + ((sc3x * n3x + sc3y * n3y) + sc3z * n3z),
      10_000.0,
    )

    let d4x = ax - bx
    let d4y = ay - by
    let d4z = az - bz
    let d4w = aw - bw
    let dot4 = (ax * bx + ay * by) + (az * bz + aw * bw)
    let lsq4 = (d4x * d4x + d4y * d4y) + (d4z * d4z + d4w * d4w)
    let len4 = lsq4.sqrt()
    let inv_d4 = 1.0 / len4
    let sc4x = (ax + bx) * 0.5
    let sc4y = (ay + by) * 0.5
    let sc4z = (az + bz) * 0.5
    let sc4w = (aw + bw) * 0.5
    let n4x = -(ax * bx) + 1.25
    let n4y = -(ay * by) + 1.25
    let n4z = -(az * bz) + 1.25
    let n4w = -(aw * bw) + 1.25
    let lrp4x = ax + (bx - ax) * 0.25
    let lrp4y = ay + (by - ay) * 0.25
    let lrp4z = az + (bz - az) * 0.25
    let lrp4w = aw + (bw - aw) * 0.25
    let f4_score = q_scale(
      dot4 + lsq4 + lsq4 + len4 + d4x * inv_d4 + d4y * inv_d4 + d4z * inv_d4 + d4w * inv_d4 + len4 + lrp4x + lrp4y + lrp4z + lrp4w + ((sc4x * n4x + sc4y * n4y) + (sc4z * n4z + sc4w * n4w)),
      10_000.0,
    )

    acc = mix_mod(acc, i2_score)
    acc = mix_mod(acc, f2_score)
    acc = mix_mod(acc, f3_score)
    acc = mix_mod(acc, f4_score)
  }
  acc
}

///|
fn gen_sample(
  n : Int,
  s0 : Int64,
  mod_base : Int64,
  offset : Int64,
  scale : Double,
) -> (Array[Double], Int64) {
  let out : Array[Double] = Array(capacity=n)
  let mut s = s0
  for _i = 0; _i < n; _i = _i + 1 {
    s = next_lcg(s)
    out.push((s % mod_base + offset).to_double() * scale)
  }
  (out, s)
}

///|
fn sorted_copy(xs : Array[Double]) -> Array[Double] {
  let v = xs.copy()
  v.sort()
  v
}

///|
fn quantile_sorted(sorted : Array[Double], q : Double) -> Double {
  let n = sorted.length()
  if n == 1 {
    return sorted[0]
  }
  let pos = q * (n - 1).to_double()
  let lo = pos.floor().to_int()
  let hi = if lo + 1 < n { lo + 1 } else { n - 1 }
  sorted[lo] + (pos - lo.to_double()) * (sorted[hi] - sorted[lo])
}

///|
fn median(xs : Array[Double]) -> Double {
  quantile_sorted(sorted_copy(xs), 0.5)
}

///|
fn mad(xs : Array[Double]) -> Double {
  let m = median(xs)
  let devs : Array[Double] = Array(capacity=xs.length())
  for i = 0; i < xs.length(); i = i + 1 {
    devs.push((xs[i] - m).abs())
  }
  median(devs)
}

///|
fn pooled_mad(xs : Array[Double], ys : Array[Double]) -> Double {
  let n1 = xs.length().to_double()
  let n2 = ys.length().to_double()
  (n1 * mad(xs) + n2 * mad(ys)) / (n1 + n2)
}

///|
fn hodges_lehmann(xs : Array[Double], ys : Array[Double]) -> Double {
  if xs.length() * ys.length() > 400 {
    return median(ys) - median(xs)
  }
  let diffs : Array[Double] = Array(capacity=xs.length() * ys.length())
  for i = 0; i < xs.length(); i = i + 1 {
    for j = 0; j < ys.length(); j = j + 1 {
      diffs.push(ys[j] - xs[i])
    }
  }
  quantile_sorted(sorted_copy(diffs), 0.5)
}

///|
// Abramowitz & Stegun 7.1.26 (MoonBit core/math has no erfc).
fn erfc_as(x : Double) -> Double {
  let ax = x.abs()
  let pos = if ax >= 27.0 {
    0.0
  } else {
    let t = 1.0 / (1.0 + 0.3275911 * ax)
    let poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
    let raw = poly * @math.exp(-(ax * ax))
    if raw < 0.0 { 0.0 } else if raw > 1.0 { 1.0 } else { raw }
  }
  if x < 0.0 { 2.0 - pos } else { pos }
}

///|
fn normal_cdf(x : Double) -> Double {
  let raw = 0.5 * erfc_as(-x / Sqrt2)
  if raw < 0.0 { 0.0 } else if raw > 1.0 { 1.0 } else { raw }
}

///|
fn exact_mwu_p(
  two_ranks : Array[Int],
  k_target : Int,
  r_obs_twice : Int,
) -> Double {
  let n_total = two_ranks.length()
  let max_s = k_target * (2 * n_total)
  let stride = max_s + 1
  let dp = Array::make((k_target + 1) * stride, 0L)
  dp[0] = 1L
  for i = 0; i < n_total; i = i + 1 {
    let v = two_ranks[i]
    let k_top = if i + 1 < k_target { i + 1 } else { k_target }
    for k = k_top; k >= 1; k = k - 1 {
      for s = max_s; s >= v; s = s - 1 {
        let prev = dp[(k - 1) * stride + (s - v)]
        if prev > 0L {
          dp[k * stride + s] = dp[k * stride + s] + prev
        }
      }
    }
  }
  let center = k_target * (n_total + 1)
  let dist = if r_obs_twice >= center {
    r_obs_twice - center
  } else {
    center - r_obs_twice
  }
  let offset = k_target * stride
  let mut tot = 0L
  let mut ext = 0L
  for s = 0; s <= max_s; s = s + 1 {
    let cnt = dp[offset + s]
    tot = tot + cnt
    let d = if s >= center { s - center } else { center - s }
    if d >= dist {
      ext = ext + cnt
    }
  }
  if tot <= 0L {
    1.0
  } else {
    let p = ext.to_double() / tot.to_double()
    if p > 1.0 { 1.0 } else { p }
  }
}

///|
fn mann_whitney_u(
  xs : Array[Double],
  ys : Array[Double],
  allow_exact : Bool,
) -> (Double, Double, Double, Double, Double, Int64, Int64) {
  let n1 = xs.length()
  let n2 = ys.length()
  let target_group = if n1 <= n2 { 1 } else { 2 }
  let k_target = if n1 <= n2 { n1 } else { n2 }
  let combined : Array[(Double, Int)] = Array(capacity=n1 + n2)
  for i = 0; i < n1; i = i + 1 {
    combined.push((xs[i], 1))
  }
  for i = 0; i < n2; i = i + 1 {
    combined.push((ys[i], 2))
  }
  combined.sort_by(fn(a, b) { a.0.compare(b.0) })
  let two_ranks : Array[Int] = Array(capacity=n1 + n2)
  let mut r_target_twice = 0
  let mut tie_sum = 0L
  let mut has_ties = 0L
  let mut i = 0
  while i < combined.length() {
    let val = combined[i].0
    let mut j = i + 1
    while j < combined.length() && combined[j].0 == val {
      j = j + 1
    }
    let t = j - i
    let rank_twice = 2 * i + t + 1
    if t > 1 {
      has_ties = 1L
      let tf = t.to_int64()
      tie_sum = tie_sum + tf * (tf * tf - 1L)
    }
    for k = i; k < j; k = k + 1 {
      two_ranks.push(rank_twice)
      if combined[k].1 == target_group {
        r_target_twice = r_target_twice + rank_twice
      }
    }
    i = j
  }
  let prod = n1.to_double() * n2.to_double()
  let u_target = (r_target_twice - k_target * (k_target + 1)).to_double() * 0.5
  let u1 = if target_group == 1 { u_target } else { prod - u_target }
  let u2 = prod - u1
  let u_min = if u1 < u2 { u1 } else { u2 }
  let n_total = n1 + n2
  let nf = n_total.to_double()
  let denom_tie = nf * (nf - 1.0)
  let var_val = if denom_tie <= 0.0 {
    0.0
  } else {
    prod / 12.0 * (nf + 1.0 - tie_sum.to_double() / denom_tie)
  }
  let z = if var_val <= 0.0 {
    0.0
  } else {
    let diff = (u1 - prod * 0.5).abs()
    let adj = if diff > 0.5 { diff - 0.5 } else { 0.0 }
    adj / var_val.sqrt()
  }
  let use_exact = allow_exact && n_total <= 20
  let p_val = if use_exact {
    exact_mwu_p(two_ranks, k_target, r_target_twice)
  } else if var_val <= 0.0 {
    1.0
  } else {
    let p = erfc_as(z / Sqrt2)
    if p > 1.0 { 1.0 } else { p }
  }
  (u1, u2, u_min, z, p_val, if use_exact { 1L } else { 0L }, has_ties)
}

///|
fn mix_mwu(
  acc0 : Int64,
  r : (Double, Double, Double, Double, Double, Int64, Int64),
) -> Int64 {
  let mut acc = mix_mod(acc0, q_scale(r.0, 10_000.0))
  acc = mix_mod(acc, q_scale(r.1, 10_000.0))
  acc = mix_mod(acc, q_scale(r.2, 10_000.0))
  acc = mix_mod(acc, q_scale(r.3, 10_000.0))
  acc = mix_mod(acc, q_scale(r.4, 1_000.0))
  acc = mix_mod(acc, r.5)
  mix_mod(acc, r.6)
}

///|
fn bench_stats_infer() -> Int64 {
  let mut acc = 0L
  let mut s = 2_233_445L
  for _r = 0; _r < 20; _r = _r + 1 {
    let (xs, s1) = gen_sample(128, s, 200L, -50L, 0.25)
    let (ys, s2) = gen_sample(128, s1, 200L, -30L, 0.25)
    s = s2
    let sorted = sorted_copy(xs)
    acc = mix_mod(acc, q_scale(sorted[0], 10_000.0))
    acc = mix_mod(acc, q_scale(sorted[64], 10_000.0))
    acc = mix_mod(acc, q_scale(sorted[127], 10_000.0))
    let qs = [0.1, 0.25, 0.5, 0.75, 0.9, 0.95]
    for i = 0; i < qs.length(); i = i + 1 {
      acc = mix_mod(acc, q_scale(quantile_sorted(sorted, qs[i]), 10_000.0))
    }
    acc = mix_mod(acc, q_scale(quantile_sorted(sorted, 0.5), 10_000.0))
    acc = mix_mod(
      acc,
      q_scale(quantile_sorted(sorted, 0.75) - quantile_sorted(sorted, 0.25), 10_000.0),
    )
    acc = mix_mod(acc, q_scale(mad(xs), 10_000.0))
    acc = mix_mod(acc, q_scale(pooled_mad(xs, ys), 10_000.0))
  }
  let mut s_hl = 3_344_556L
  for _r = 0; _r < 20; _r = _r + 1 {
    let (xs, s1) = gen_sample(20, s_hl, 100L, -20L, 0.25)
    let (ys, s2) = gen_sample(20, s1, 100L, -10L, 0.25)
    s_hl = s2
    acc = mix_mod(acc, q_scale(hodges_lehmann(xs, ys), 10_000.0))
  }
  let mut s_big = 4_455_667L
  for _r = 0; _r < 10; _r = _r + 1 {
    let (xs, s1) = gen_sample(256, s_big, 200L, -40L, 0.25)
    let (ys, s2) = gen_sample(256, s1, 200L, -25L, 0.25)
    s_big = s2
    acc = mix_mod(acc, q_scale(hodges_lehmann(xs, ys), 10_000.0))
  }
  for i = 0; i < 200; i = i + 1 {
    let z = -3.0 + i.to_double() * 0.031
    acc = mix_mod(acc, q_scale(erfc_as(z), 1_000.0))
    acc = mix_mod(acc, q_scale(normal_cdf(z), 1_000.0))
  }
  let mut s_me = 5_566_778L
  for r = 0L; r < 20L; r = r + 1L {
    let (xs, s1) = gen_sample(10, s_me, 8L, 0L, 1.0)
    let (ys, s2) = gen_sample(10, s1, 8L, r % 4L, 1.0)
    s_me = s2
    acc = mix_mwu(acc, mann_whitney_u(xs, ys, true))
  }
  let mut s_mn = 6_677_889L
  for r = 0L; r < 20L; r = r + 1L {
    let (xs, s1) = gen_sample(160, s_mn, 25L, 0L, 1.0)
    let (ys, s2) = gen_sample(160, s1, 25L, r % 5L - 2L, 1.0)
    s_mn = s2
    acc = mix_mwu(acc, mann_whitney_u(xs, ys, false))
  }
  acc
}

///|
fn kahan_sum(xs : Array[Double]) -> Double {
  let mut total = 0.0
  let mut comp = 0.0
  for i = 0; i < xs.length(); i = i + 1 {
    let y = xs[i] - comp
    let t = total + y
    comp = t - total - y
    total = t
  }
  total
}

///|
fn kahan_sq_diff(xs : Array[Double], mean : Double) -> Double {
  let mut total = 0.0
  let mut comp = 0.0
  for i = 0; i < xs.length(); i = i + 1 {
    let d = xs[i] - mean
    let y = d * d - comp
    let t = total + y
    comp = t - total - y
    total = t
  }
  total
}

///|
fn bench_stats_desc() -> Int64 {
  let mut s = 7_788_990L
  let mut acc = 0L
  let ints = Array::make(256, 0L)
  let fs = Array::make(256, 0.0)
  let ifs = Array::make(256, 0.0)
  for _w = 0; _w < 64; _w = _w + 1 {
    for k = 0; k < 256; k = k + 1 {
      s = next_lcg(s)
      let iv = s % 401L - 200L
      ints[k] = iv
      fs[k] = iv.to_double() * 0.25
      ifs[k] = iv.to_double()
    }
    let n = 256.0
    let fsum = kahan_sum(fs)
    let fmean = fsum / n
    let fsq = kahan_sq_diff(fs, fmean)
    let fvar = fsq / n
    let fsvar = fsq / (n - 1.0)
    let fstd = fvar.sqrt()
    let mut fmin = fs[0]
    let mut fmax = fs[0]
    for k = 1; k < 256; k = k + 1 {
      if fs[k] < fmin {
        fmin = fs[k]
      }
      if fs[k] > fmax {
        fmax = fs[k]
      }
    }
    let mut isum = 0L
    for k = 0; k < 256; k = k + 1 {
      isum = isum + ints[k]
    }
    let imean = kahan_sum(ifs) / n
    let isq = kahan_sq_diff(ifs, imean)
    let ivar = isq / n
    let isvar = isq / (n - 1.0)
    acc = mix_mod(acc, q_scale(fsum, 10_000.0))
    acc = mix_mod(acc, q_scale(fmean, 10_000.0))
    acc = mix_mod(acc, q_scale(fvar, 10_000.0))
    acc = mix_mod(acc, q_scale(fsvar, 10_000.0))
    acc = mix_mod(acc, q_scale(fstd, 10_000.0))
    acc = mix_mod(acc, q_scale(fmin, 10_000.0))
    acc = mix_mod(acc, q_scale(fmax, 10_000.0))
    acc = mix_mod(acc, isum)
    acc = mix_mod(acc, q_scale(imean, 10_000.0))
    acc = mix_mod(acc, q_scale(ivar, 10_000.0))
    acc = mix_mod(acc, q_scale(isvar, 10_000.0))
  }
  acc
}

///|
pub fn run_math_stats_spatial() -> Int64 {
  let c1 = bench_spatial()
  let c2 = bench_stats_infer()
  let c3 = bench_stats_desc()
  (c1 + c2 + c3) % ModVal
}
