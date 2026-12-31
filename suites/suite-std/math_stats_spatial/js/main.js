const MOD = 1_000_000_000_039
const HASH_MUL = 131
const SQRT2 = Math.SQRT2
const TEN_K = 10_000
const ONE_K = 1_000

const nextLcg = (s) => (s * 48_271) % 2_147_483_647

const mixMod = (acc, v) => {
  const vm = v % MOD
  const vp = vm < 0 ? vm + MOD : vm
  return (acc * HASH_MUL + vp) % MOD
}

const qScale = (x, scale) => {
  const scaled = x * scale
  return Math.trunc(scaled >= 0 ? scaled + 0.5 : scaled - 0.5)
}

const benchSpatial = () => {
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 1_122_334
  // oxlint-disable-next-line rules/no-let -- Rolling checksum.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Spatial vector loop.
  for (let i = 0; i < 4000; i += 1) {
    s = nextLcg(s)
    const maxMag = 1 + (s % 63)
    s = nextLcg(s)
    const mayMag = 1 + (s % 63)
    s = nextLcg(s)
    const mazMag = 1 + (s % 63)
    s = nextLcg(s)
    const mawMag = 1 + (s % 63)
    s = nextLcg(s)
    const mbxMag = 1 + (s % 63)
    s = nextLcg(s)
    const mbyMag = 1 + (s % 63)
    s = nextLcg(s)
    const mbzMag = 1 + (s % 63)
    s = nextLcg(s)
    const mbwMag = 1 + (s % 63)

    const i2sx = maxMag - mbxMag
    const i2sy = mayMag - mbyMag
    const i2dx = maxMag + mbxMag
    const i2dy = mayMag + mbyMag
    const i2mx = maxMag * -mbxMag
    const i2my = mayMag * -mbyMag
    const i2Score =
      i2mx * (i2sx * 3) +
      i2my * (i2sy * 3) +
      (i2dx * i2dx + i2dy * i2dy) +
      (i2dx * i2dx + i2dy * i2dy) +
      (2 * i2sx + 2 * i2sy)

    const ax = maxMag * 0.25
    const ay = mayMag * 0.25
    const az = mazMag * 0.25
    const aw = mawMag * 0.25
    const bx = -mbxMag * 0.25
    const by = -mbyMag * 0.25
    const bz = -mbzMag * 0.25
    const bw = -mbwMag * 0.25

    const d2x = ax - bx
    const d2y = ay - by
    const dot2 = ax * bx + ay * by
    const lsq2 = d2x * d2x + d2y * d2y
    const len2 = Math.sqrt(lsq2)
    const invU2 = 1 / Math.sqrt(ax * ax + ay * ay)
    const sc2x = (ax + bx) * 0.5
    const sc2y = (ay + by) * 0.5
    const n2x = -(ax * bx) + 1.25
    const n2y = -(ay * by) + 1.25
    const lrp2x = ax + (bx - ax) * 0.25
    const lrp2y = ay + (by - ay) * 0.25
    const f2Score = qScale(
      dot2 + lsq2 + lsq2 + len2 + ax * invU2 + ay * invU2 + len2 + lrp2x + lrp2y + (sc2x * n2x + sc2y * n2y),
      TEN_K,
    )

    const d3x = ax - bx
    const d3y = ay - by
    const d3z = az - bz
    const dot3 = ax * bx + ay * by + az * bz
    const cr3x = ay * bz - az * by
    const cr3y = az * bx - ax * bz
    const cr3z = ax * by - ay * bx
    const lsq3 = d3x * d3x + d3y * d3y + d3z * d3z
    const len3 = Math.sqrt(lsq3)
    const invV3 = 1 / Math.sqrt(bx * bx + by * by + bz * bz)
    const sc3x = (ax + bx) * 0.5
    const sc3y = (ay + by) * 0.5
    const sc3z = (az + bz) * 0.5
    const n3x = -(ax * bx) + 1.25
    const n3y = -(ay * by) + 1.25
    const n3z = -(az * bz) + 1.25
    const lrp3x = ax + (bx - ax) * 0.25
    const lrp3y = ay + (by - ay) * 0.25
    const lrp3z = az + (bz - az) * 0.25
    const f3Score = qScale(
      dot3 +
        cr3x +
        cr3y +
        cr3z +
        lsq3 +
        lsq3 +
        len3 +
        bx * invV3 +
        by * invV3 +
        bz * invV3 +
        len3 +
        lrp3x +
        lrp3y +
        lrp3z +
        (sc3x * n3x + sc3y * n3y + sc3z * n3z),
      TEN_K,
    )

    const d4x = ax - bx
    const d4y = ay - by
    const d4z = az - bz
    const d4w = aw - bw
    const dot4 = ax * bx + ay * by + (az * bz + aw * bw)
    const lsq4 = d4x * d4x + d4y * d4y + (d4z * d4z + d4w * d4w)
    const len4 = Math.sqrt(lsq4)
    const invD4 = 1 / len4
    const sc4x = (ax + bx) * 0.5
    const sc4y = (ay + by) * 0.5
    const sc4z = (az + bz) * 0.5
    const sc4w = (aw + bw) * 0.5
    const n4x = -(ax * bx) + 1.25
    const n4y = -(ay * by) + 1.25
    const n4z = -(az * bz) + 1.25
    const n4w = -(aw * bw) + 1.25
    const lrp4x = ax + (bx - ax) * 0.25
    const lrp4y = ay + (by - ay) * 0.25
    const lrp4z = az + (bz - az) * 0.25
    const lrp4w = aw + (bw - aw) * 0.25
    const f4Score = qScale(
      dot4 +
        lsq4 +
        lsq4 +
        len4 +
        d4x * invD4 +
        d4y * invD4 +
        d4z * invD4 +
        d4w * invD4 +
        len4 +
        lrp4x +
        lrp4y +
        lrp4z +
        lrp4w +
        (sc4x * n4x + sc4y * n4y + (sc4z * n4z + sc4w * n4w)),
      TEN_K,
    )

    acc = mixMod(acc, i2Score)
    acc = mixMod(acc, f2Score)
    acc = mixMod(acc, f3Score)
    acc = mixMod(acc, f4Score)
  }
  return acc
}

const genSample = (n, s0, modBase, offset, scale) => {
  const out = new Float64Array(n)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = s0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Sample generation loop.
  for (let i = 0; i < n; i += 1) {
    s = nextLcg(s)
    out[i] = ((s % modBase) + offset) * scale
  }
  return { arr: out, s }
}

const sortedCopy = (xs) => Float64Array.from(xs).sort()

const quantileSorted = (sorted, q) => {
  const n = sorted.length
  if (n === 1) {
    return sorted[0]
  }
  const pos = q * (n - 1)
  const lo = Math.floor(pos)
  const hi = Math.min(lo + 1, n - 1)
  return sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo])
}

const median = (xs) => quantileSorted(sortedCopy(xs), 0.5)

const mad = (xs) => {
  const m = median(xs)
  const devs = new Float64Array(xs.length)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Deviations loop.
  for (let i = 0; i < xs.length; i += 1) {
    devs[i] = Math.abs(xs[i] - m)
  }
  return median(devs)
}

const pooledMad = (xs, ys) => (xs.length * mad(xs) + ys.length * mad(ys)) / (xs.length + ys.length)

const hodgesLehmann = (xs, ys) => {
  if (xs.length * ys.length > 400) {
    return median(ys) - median(xs)
  }
  const diffs = new Float64Array(xs.length * ys.length)
  // oxlint-disable-next-line rules/no-let -- Write cursor.
  let idx = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Outer pairwise loop.
  for (let i = 0; i < xs.length; i += 1) {
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Inner pairwise loop.
    for (let j = 0; j < ys.length; j += 1) {
      diffs[idx] = ys[j] - xs[i]
      idx += 1
    }
  }
  return quantileSorted(diffs.sort(), 0.5)
}

// Abramowitz & Stegun 7.1.26 (JS Math has no erfc).
const erfcAs = (x) => {
  const ax = Math.abs(x)
  // oxlint-disable-next-line rules/no-let -- Complementary error magnitude.
  let pos = 0
  if (ax < 27) {
    const t = 1 / (1 + 0.3275911 * ax)
    const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
    const raw = poly * Math.exp(-(ax * ax))
    pos = raw < 0 ? 0 : raw > 1 ? 1 : raw
  }
  return x < 0 ? 2 - pos : pos
}

const normalCdf = (x) => {
  const raw = 0.5 * erfcAs(-x / SQRT2)
  return raw < 0 ? 0 : raw > 1 ? 1 : raw
}

const exactMwuP = (twoRanks, kTarget, rObsTwice) => {
  const nTotal = twoRanks.length
  const maxS = kTarget * (2 * nTotal)
  const stride = maxS + 1
  const dp = new Float64Array((kTarget + 1) * stride)
  dp[0] = 1
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- DP item loop.
  for (let i = 0; i < nTotal; i += 1) {
    const v = twoRanks[i]
    const kTop = Math.min(i + 1, kTarget)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- DP subset-size loop.
    for (let k = kTop; k >= 1; k -= 1) {
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- DP rank-sum loop.
      for (let s = maxS; s >= v; s -= 1) {
        const prev = dp[(k - 1) * stride + (s - v)]
        if (prev > 0) {
          dp[k * stride + s] += prev
        }
      }
    }
  }
  const center = kTarget * (nTotal + 1)
  const dist = Math.abs(rObsTwice - center)
  const offset = kTarget * stride
  // oxlint-disable-next-line rules/no-let -- Total combinations.
  let tot = 0
  // oxlint-disable-next-line rules/no-let -- Extreme combinations.
  let ext = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Tail sum loop.
  for (let s = 0; s <= maxS; s += 1) {
    const cnt = dp[offset + s]
    tot += cnt
    if (Math.abs(s - center) >= dist) {
      ext += cnt
    }
  }
  return tot <= 0 ? 1 : Math.min(ext / tot, 1)
}

const mannWhitneyU = (xs, ys, allowExact) => {
  const n1 = xs.length
  const n2 = ys.length
  const targetGroup = n1 <= n2 ? 1 : 2
  const kTarget = Math.min(n1, n2)
  const combined = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Push xs loop.
  for (let i = 0; i < n1; i += 1) {
    combined.push({ g: 1, v: xs[i] })
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Push ys loop.
  for (let i = 0; i < n2; i += 1) {
    combined.push({ g: 2, v: ys[i] })
  }
  combined.sort((a, b) => a.v - b.v)
  const twoRanks = []
  // oxlint-disable-next-line rules/no-let -- Target group doubled rank sum.
  let rTargetTwice = 0
  // oxlint-disable-next-line rules/no-let -- Tie correction sum.
  let tieSum = 0
  // oxlint-disable-next-line rules/no-let -- Tie presence flag.
  let hasTies = 0
  // oxlint-disable-next-line rules/no-let -- Group cursor.
  let i = 0
  while (i < combined.length) {
    // oxlint-disable-next-line rules/no-let -- Tie run end.
    let j = i + 1
    while (j < combined.length && combined[j].v === combined[i].v) {
      j += 1
    }
    const t = j - i
    const rankTwice = 2 * i + t + 1
    if (t > 1) {
      hasTies = 1
      tieSum += t * (t * t - 1)
    }
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Assign midrank loop.
    for (let k = i; k < j; k += 1) {
      twoRanks.push(rankTwice)
      if (combined[k].g === targetGroup) {
        rTargetTwice += rankTwice
      }
    }
    i = j
  }
  const prod = n1 * n2
  const uTarget = (rTargetTwice - kTarget * (kTarget + 1)) * 0.5
  const u1 = targetGroup === 1 ? uTarget : prod - uTarget
  const u2 = prod - u1
  const uMin = Math.min(u1, u2)
  const nTotal = n1 + n2
  const denomTie = nTotal * (nTotal - 1)
  const varVal = denomTie <= 0 ? 0 : (prod / 12) * (nTotal + 1 - tieSum / denomTie)
  const z = varVal <= 0 ? 0 : Math.max(Math.abs(u1 - prod * 0.5) - 0.5, 0) / Math.sqrt(varVal)
  const useExact = allowExact && nTotal <= 20
  const pVal = useExact ? exactMwuP(twoRanks, kTarget, rTargetTwice) : varVal <= 0 ? 1 : Math.min(erfcAs(z / SQRT2), 1)
  return { hasTies, pVal, u1, u2, uMin, usedExact: useExact ? 1 : 0, z }
}

const mixMwu = (acc0, r) => {
  // oxlint-disable-next-line rules/no-let -- Accumulator.
  let acc = mixMod(acc0, qScale(r.u1, TEN_K))
  acc = mixMod(acc, qScale(r.u2, TEN_K))
  acc = mixMod(acc, qScale(r.uMin, TEN_K))
  acc = mixMod(acc, qScale(r.z, TEN_K))
  acc = mixMod(acc, qScale(r.pVal, ONE_K))
  acc = mixMod(acc, r.usedExact)
  return mixMod(acc, r.hasTies)
}

const benchStatsInfer = () => {
  // oxlint-disable-next-line rules/no-let -- Checksum accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 2_233_445
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Part A loop.
  for (let r = 0; r < 20; r += 1) {
    const g1 = genSample(128, s, 200, -50, 0.25)
    const g2 = genSample(128, g1.s, 200, -30, 0.25)
    s = g2.s
    const sorted = sortedCopy(g1.arr)
    acc = mixMod(acc, qScale(sorted[0], TEN_K))
    acc = mixMod(acc, qScale(sorted[64], TEN_K))
    acc = mixMod(acc, qScale(sorted[127], TEN_K))
    const qs = [0.1, 0.25, 0.5, 0.75, 0.9, 0.95]
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Quantile loop.
    for (let i = 0; i < qs.length; i += 1) {
      acc = mixMod(acc, qScale(quantileSorted(sorted, qs[i]), TEN_K))
    }
    acc = mixMod(acc, qScale(quantileSorted(sorted, 0.5), TEN_K))
    acc = mixMod(acc, qScale(quantileSorted(sorted, 0.75) - quantileSorted(sorted, 0.25), TEN_K))
    acc = mixMod(acc, qScale(mad(g1.arr), TEN_K))
    acc = mixMod(acc, qScale(pooledMad(g1.arr, g2.arr), TEN_K))
  }
  // oxlint-disable-next-line rules/no-let -- HL exact seed.
  let sHl = 3_344_556
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- HL exact loop.
  for (let r = 0; r < 20; r += 1) {
    const g1 = genSample(20, sHl, 100, -20, 0.25)
    const g2 = genSample(20, g1.s, 100, -10, 0.25)
    sHl = g2.s
    acc = mixMod(acc, qScale(hodgesLehmann(g1.arr, g2.arr), TEN_K))
  }
  // oxlint-disable-next-line rules/no-let -- HL big seed.
  let sBig = 4_455_667
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- HL fallback loop.
  for (let r = 0; r < 10; r += 1) {
    const g1 = genSample(256, sBig, 200, -40, 0.25)
    const g2 = genSample(256, g1.s, 200, -25, 0.25)
    sBig = g2.s
    acc = mixMod(acc, qScale(hodgesLehmann(g1.arr, g2.arr), TEN_K))
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- erfc/normalCdf loop.
  for (let i = 0; i < 200; i += 1) {
    const z = -3 + i * 0.031
    acc = mixMod(acc, qScale(erfcAs(z), ONE_K))
    acc = mixMod(acc, qScale(normalCdf(z), ONE_K))
  }
  // oxlint-disable-next-line rules/no-let -- MWU exact seed.
  let sMe = 5_566_778
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- MWU exact loop.
  for (let r = 0; r < 20; r += 1) {
    const g1 = genSample(10, sMe, 8, 0, 1)
    const g2 = genSample(10, g1.s, 8, r % 4, 1)
    sMe = g2.s
    acc = mixMwu(acc, mannWhitneyU(g1.arr, g2.arr, true))
  }
  // oxlint-disable-next-line rules/no-let -- MWU normal seed.
  let sMn = 6_677_889
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- MWU normal loop.
  for (let r = 0; r < 20; r += 1) {
    const g1 = genSample(160, sMn, 25, 0, 1)
    const g2 = genSample(160, g1.s, 25, (r % 5) - 2, 1)
    sMn = g2.s
    acc = mixMwu(acc, mannWhitneyU(g1.arr, g2.arr, false))
  }
  return acc
}

const kahanSum = (xs) => {
  // oxlint-disable-next-line rules/no-let -- Running sum.
  let total = 0
  // oxlint-disable-next-line rules/no-let -- Compensation term.
  let comp = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Kahan sum loop.
  for (let i = 0; i < xs.length; i += 1) {
    const y = xs[i] - comp
    const t = total + y
    comp = t - total - y
    total = t
  }
  return total
}

const kahanSqDiff = (xs, mean) => {
  // oxlint-disable-next-line rules/no-let -- Running sum.
  let total = 0
  // oxlint-disable-next-line rules/no-let -- Compensation term.
  let comp = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Kahan variance loop.
  for (let i = 0; i < xs.length; i += 1) {
    const d = xs[i] - mean
    const y = d * d - comp
    const t = total + y
    comp = t - total - y
    total = t
  }
  return total
}

const benchStatsDesc = () => {
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 7_788_990
  // oxlint-disable-next-line rules/no-let -- Checksum accumulator.
  let acc = 0
  const ints = new Int32Array(256)
  const fs = new Float64Array(256)
  const ifs = new Float64Array(256)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Window loop.
  for (let w = 0; w < 64; w += 1) {
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill window loop.
    for (let k = 0; k < 256; k += 1) {
      s = nextLcg(s)
      const iv = (s % 401) - 200
      ints[k] = iv
      fs[k] = iv * 0.25
      ifs[k] = iv
    }
    const n = 256
    const fsum = kahanSum(fs)
    const fmean = fsum / n
    const fsq = kahanSqDiff(fs, fmean)
    const fvar = fsq / n
    const fsvar = fsq / (n - 1)
    const fstd = Math.sqrt(fvar)
    // oxlint-disable-next-line rules/no-let -- Window min.
    let fmin = fs[0]
    // oxlint-disable-next-line rules/no-let -- Window max.
    let fmax = fs[0]
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Min/max scan.
    for (let k = 1; k < 256; k += 1) {
      if (fs[k] < fmin) {
        fmin = fs[k]
      }
      if (fs[k] > fmax) {
        fmax = fs[k]
      }
    }
    // oxlint-disable-next-line rules/no-let -- Integer sum.
    let isum = 0
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Sum scan.
    for (let k = 0; k < 256; k += 1) {
      isum += ints[k]
    }
    const imean = kahanSum(ifs) / n
    const isq = kahanSqDiff(ifs, imean)
    const ivar = isq / n
    const isvar = isq / (n - 1)
    acc = mixMod(acc, qScale(fsum, TEN_K))
    acc = mixMod(acc, qScale(fmean, TEN_K))
    acc = mixMod(acc, qScale(fvar, TEN_K))
    acc = mixMod(acc, qScale(fsvar, TEN_K))
    acc = mixMod(acc, qScale(fstd, TEN_K))
    acc = mixMod(acc, qScale(fmin, TEN_K))
    acc = mixMod(acc, qScale(fmax, TEN_K))
    acc = mixMod(acc, isum)
    acc = mixMod(acc, qScale(imean, TEN_K))
    acc = mixMod(acc, qScale(ivar, TEN_K))
    acc = mixMod(acc, qScale(isvar, TEN_K))
  }
  return acc
}

export const checksum = (benchSpatial() + benchStatsInfer() + benchStatsDesc()) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`math_stats_spatial=${checksum}`)
