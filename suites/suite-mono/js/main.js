// oxlint-disable-next-line rules/no-node-imports -- Standalone JS benchmark CLI reads argv directly.
import nodeProcess from 'node:process'

const MOD = 1_000_000_000_039
const MOD_BIG = BigInt('1000000000039')
const COMBINE_MUL_BIG = BigInt('1000003')
const MOD_SMALL = 1_000_000_007
const MOD_HOF = 1_000_003
const LCG_A = 2_654_435_761
const LCG_A2 = 1_664_525
const LCG_C = 1_013_904_223

const MUL_131 = 131
const MUL_73 = 73
const MUL_53 = 53
const MUL_31 = 31
const MUL_29 = 29
const MUL_19 = 19
const MUL_17 = 17
const MUL_13 = 13
const MUL_11 = 11
const MUL_7 = 7
const MUL_5 = 5
const MUL_4 = 4
const MUL_3 = 3
const TWO = 2

const AOS_N = 250_000
const AOS_PASSES = 12
const AOS_XY_MOD = 1024
const AOS_VEL_MOD = 63
const AOS_VEL_DIV = 64
const AOS_VEL_BIAS = 31
const AOS_POS_MAX = 256
const AOS_POS_REFLECT = 512
const AOS_VEL_OFFSET = 32
const AOS_SCALE = 16
const AOS_QUARTER = 0.25
const AOS_HALF = 0.5
const AOS_EIGHTH = 0.125
const AOS_GRAVITY_WRAP = 15.875
const AOS_MIN_VY = -16

const NARROW_N = 1_000_000
const NARROW_DIV_17 = 17
const NARROW_MOD_251 = 251
const NARROW_F32_MOD = 64
const NARROW_F32_BIAS = 32
const NARROW_F32_OFFSET = 16
const NARROW_F32_SCALE = 1024

const HOF_N = 200_000
const HOF_ID_MOD = 997
const HOF_W_MOD = 17
const HOF_W_ID_MOD = 5

const SORT_N = 100_000
const SORT_KEY_MOD = 500_000
const SORT_W_MOD = 1024
const SORT_Q_PRIME_1 = 7919
const SORT_Q_PRIME_2 = 104_729
const SORT_MISS_TAG = 999_999

const CMP_LESS = -1
const NOT_FOUND = -1
const MODE_ARG_INDEX = 2

/**
 * @typedef {{ px: number; py: number; vx: number; vy: number }} Particle
 * @typedef {{ id: number; score: number; weight: number }} Sample
 * @typedef {{ key: number; tag: number; weight: number }} SortItem
 * @typedef {{ arr: SortItem[]; buf: SortItem[]; cmp: (left: SortItem, right: SortItem) => number }} SortState
 */

/**
 * Combines two rolling checksums using BigInt to avoid 2^53 overflow.
 *
 * @param {number} left - First checksum.
 * @param {number} right - Second checksum.
 * @returns {number} Combined checksum modulo MOD.
 */
const combineMod = (left, right) => Number((BigInt(left) * COMBINE_MUL_BIG + BigInt(right)) % MOD_BIG)

/**
 * Advances one particle with boundary reflection and gravity wrap.
 *
 * @param {Particle} part - Current particle state.
 * @returns {Particle} Next particle state.
 */
const stepParticle = (part) => {
  const nx0 = part.px + part.vx * AOS_HALF
  const ny0 = part.py + part.vy * AOS_HALF
  // oxlint-disable-next-line rules/no-let -- Particle reflection state updates in hot step.
  let nx = nx0
  // oxlint-disable-next-line rules/no-let -- Particle reflection velocity updates in hot step.
  let nvx = part.vx
  if (nx0 < 0) {
    nx = 0 - nx0
    nvx = 0 - part.vx
  } else if (nx0 >= AOS_POS_MAX) {
    nx = AOS_POS_REFLECT - nx0
    nvx = 0 - part.vx
  }
  // oxlint-disable-next-line rules/no-let -- Particle reflection state updates in hot step.
  let ny = ny0
  // oxlint-disable-next-line rules/no-let -- Particle reflection velocity updates in hot step.
  let nvy0 = part.vy
  if (ny0 < 0) {
    ny = 0 - ny0
    nvy0 = 0 - part.vy
  } else if (ny0 >= AOS_POS_MAX) {
    ny = AOS_POS_REFLECT - ny0
    nvy0 = 0 - part.vy
  }
  const nvy = nvy0 - AOS_EIGHTH < AOS_MIN_VY ? nvy0 + AOS_GRAVITY_WRAP : nvy0 - AOS_EIGHTH
  return { px: nx, py: ny, vx: nvx, vy: nvy }
}

/**
 * Runs AoS particle scan benchmark.
 *
 * @returns {number} Checksum.
 */
const monoAosStructScan = () => {
  /** @type {Particle[]} */
  const arr = Array.from({ length: AOS_N }, (_unused, idx) => {
    const s1 = (idx * LCG_A + LCG_C) % MOD_SMALL
    const s2 = (s1 * LCG_A2 + LCG_C) % MOD_SMALL
    return {
      px: (s1 % AOS_XY_MOD) * AOS_QUARTER,
      py: (Math.trunc(s1 / AOS_XY_MOD) % AOS_XY_MOD) * AOS_QUARTER,
      vx: ((s2 % AOS_VEL_MOD) - AOS_VEL_BIAS) * AOS_EIGHTH,
      vy: ((Math.trunc(s2 / AOS_VEL_DIV) % AOS_VEL_MOD) - AOS_VEL_BIAS) * AOS_EIGHTH,
    }
  })
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot AoS simulation pass loop.
  for (let pass = 0; pass < AOS_PASSES; pass += 1) {
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot AoS particle update loop.
    for (let idx = 0; idx < AOS_N; idx += 1) {
      const cur = arr[idx]
      const next = stepParticle(cur)
      arr[idx] = { px: next.px, py: next.py, vx: next.vx, vy: next.vy }
    }
  }
  // oxlint-disable-next-line rules/no-let -- Hot checksum accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot AoS reduction loop.
  for (let idx = 0; idx < AOS_N; idx += 1) {
    const part = arr[idx]
    const ix = Math.trunc(part.px * AOS_SCALE)
    const iy = Math.trunc(part.py * AOS_SCALE)
    const ivx = Math.trunc((part.vx + AOS_VEL_OFFSET) * AOS_SCALE)
    const ivy = Math.trunc((part.vy + AOS_VEL_OFFSET) * AOS_SCALE)
    acc = (acc * MUL_131 + ix * MUL_7 + iy * MUL_13 + ivx * MUL_19 + ivy * MUL_29 + MUL_17) % MOD
  }
  return acc
}

/**
 * Runs one u8 stencil pass.
 *
 * @param {Uint8Array} inp - Source buffer.
 * @param {Uint8Array} out - Destination buffer.
 * @returns {void}
 */
const narrowU8Pass = (inp, out) => {
  const len = inp.length
  const [first] = inp
  out[0] = first
  out[len - 1] = inp[len - 1] ?? 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot Uint8Array stencil loop.
  for (let idx = 1; idx < len - 1; idx += 1) {
    out[idx] = Math.trunc(((inp[idx - 1] ?? 0) + TWO * (inp[idx] ?? 0) + (inp[idx + 1] ?? 0)) / MUL_4)
  }
}

/**
 * Runs one f32 stencil pass.
 *
 * @param {Float32Array} inp - Source buffer.
 * @param {Float32Array} out - Destination buffer.
 * @returns {void}
 */
const narrowF32Pass = (inp, out) => {
  const len = inp.length
  const [first] = inp
  out[0] = first
  out[len - 1] = inp[len - 1] ?? 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot Float32Array stencil loop.
  for (let idx = 1; idx < len - 1; idx += 1) {
    out[idx] = Math.fround(
      Math.fround(Math.fround((inp[idx - 1] ?? 0) * AOS_QUARTER) + Math.fround((inp[idx] ?? 0) * AOS_HALF)) +
        Math.fround((inp[idx + 1] ?? 0) * AOS_QUARTER),
    )
  }
}

/**
 * Runs narrow Uint8Array phase.
 *
 * @returns {number} Phase checksum.
 */
const runNarrowU8 = () => {
  const src = new Uint8Array(NARROW_N)
  const dst = new Uint8Array(NARROW_N)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot Uint8Array fill loop.
  for (let idx = 0; idx < NARROW_N; idx += 1) {
    src[idx] = (idx * MUL_73 + Math.trunc(idx / NARROW_DIV_17) * MUL_31 + MUL_19) % NARROW_MOD_251
  }
  narrowU8Pass(src, dst)
  narrowU8Pass(dst, src)
  narrowU8Pass(src, dst)
  narrowU8Pass(dst, src)
  // oxlint-disable-next-line rules/no-let -- Hot checksum accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot Uint8Array reduction loop.
  for (let idx = 0; idx < NARROW_N; idx += 1) {
    const wt = (idx % NARROW_MOD_251) + 1
    acc = (acc * MUL_131 + (src[idx] ?? 0) * wt + MUL_17) % MOD
  }
  return acc
}

/**
 * Runs narrow Float32Array phase.
 *
 * @returns {number} Phase checksum.
 */
const runNarrowF32 = () => {
  const fsrc = new Float32Array(NARROW_N)
  const fdst = new Float32Array(NARROW_N)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot Float32Array fill loop.
  for (let idx = 0; idx < NARROW_N; idx += 1) {
    fsrc[idx] = Math.fround(((idx * MUL_53 + MUL_11) % NARROW_F32_MOD) - NARROW_F32_BIAS) * AOS_QUARTER
  }
  narrowF32Pass(fsrc, fdst)
  narrowF32Pass(fdst, fsrc)
  narrowF32Pass(fsrc, fdst)
  narrowF32Pass(fdst, fsrc)
  // oxlint-disable-next-line rules/no-let -- Hot checksum accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot Float32Array reduction loop.
  for (let idx = 0; idx < NARROW_N; idx += 1) {
    const iv = Math.trunc(((fsrc[idx] ?? 0) + NARROW_F32_OFFSET) * NARROW_F32_SCALE)
    const wt = (idx % NARROW_MOD_251) + 1
    acc = (acc * MUL_131 + iv * wt + MUL_17) % MOD
  }
  return acc
}

/**
 * Runs narrow array benchmark.
 *
 * @returns {number} Checksum.
 */
const monoNarrowArrayI8F32 = () => combineMod(runNarrowU8(), runNarrowF32())

/**
 * Maps an array using a callback.
 *
 * @template T - Input element type.
 * @template U - Output element type.
 * @param {T[]} arr - Input array.
 * @param {(item: T) => U} fn - Transform function.
 * @returns {U[]} Mapped array.
 */
const myMap = (arr, fn) => {
  /** @type {U[]} */
  const out = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Generic HOF benchmark loop.
  for (let idx = 0; idx < arr.length; idx += 1) {
    out.push(fn(arr[idx]))
  }
  return out
}

/**
 * Filters an array using a predicate.
 *
 * @template T - Element type.
 * @param {T[]} arr - Input array.
 * @param {(item: T) => boolean} pred - Predicate function.
 * @returns {T[]} Filtered array.
 */
const myFilter = (arr, pred) => {
  /** @type {T[]} */
  const out = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Generic HOF benchmark loop.
  for (let idx = 0; idx < arr.length; idx += 1) {
    const item = arr[idx]
    if (pred(item)) {
      out.push(item)
    }
  }
  return out
}

/**
 * Folds an array into a single value.
 *
 * @template T - Element type.
 * @template U - Accumulator type.
 * @param {T[]} arr - Input array.
 * @param {U} init - Initial accumulator.
 * @param {(acc: U, item: T) => U} fn - Fold step function.
 * @returns {U} Final accumulator.
 */
const myFold = (arr, init, fn) => {
  // oxlint-disable-next-line rules/no-let -- Generic HOF fold accumulator.
  let acc = init
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Generic HOF benchmark loop.
  for (let idx = 0; idx < arr.length; idx += 1) {
    acc = fn(acc, arr[idx])
  }
  return acc
}

/**
 * Runs generic HOF pipeline benchmark.
 *
 * @returns {number} Checksum.
 */
const monoGenericHofPipeline = () => {
  const base = Array.from({ length: HOF_N }, (_unused, idx) => (idx * LCG_A + LCG_C) % MOD_HOF)
  const a1 = myMap(base, (val) => (val * MUL_7 + MUL_13) % MOD_HOF)
  const a2 = myFilter(a1, (val) => val % MUL_3 !== 0)
  /** @type {Sample[]} */
  const a3 = myMap(a2, (val) => ({
    id: val % HOF_ID_MOD,
    score: (val * MUL_11 + MUL_5) % MOD_HOF,
    weight: (val % HOF_W_MOD) + 1,
  }))
  const a4 = myMap(a3, (sample) => ({
    id: sample.id,
    score: (sample.score * MUL_3 + sample.weight * MUL_19) % MOD_HOF,
    weight: sample.weight + (sample.id % HOF_W_ID_MOD),
  }))
  const a5 = myFilter(a4, (sample) => sample.score % TWO === 0)
  const c1 = myFold(a5, 0, (acc, sample) => (acc * MUL_131 + sample.score * sample.weight + sample.id + MUL_17) % MOD)
  const c2 = myFold(a2, 0, (acc, val) => (acc * MUL_131 + val + MUL_7) % MOD)
  return combineMod(c1, c2)
}

/**
 * Compares two SortItem values by key then tag.
 *
 * @param {SortItem} left - First item.
 * @param {SortItem} right - Second item.
 * @returns {number} Ordering (-1, 0, or 1).
 */
const cmpItem = (left, right) => {
  if (left.key < right.key) {
    return CMP_LESS
  }
  if (left.key > right.key) {
    return 1
  }
  if (left.tag < right.tag) {
    return CMP_LESS
  }
  if (left.tag > right.tag) {
    return 1
  }
  return 0
}

/**
 * Merges two sorted subranges into buf and copies back.
 *
 * @param {SortState} state - Sort buffers and comparator.
 * @param {number} lo - Inclusive start.
 * @param {number} hi - Exclusive end.
 * @returns {void}
 */
const mergeRange = (state, lo, hi) => {
  const mid = lo + Math.trunc((hi - lo) / TWO)
  const { arr, buf, cmp } = state
  // oxlint-disable-next-line rules/no-let -- Merge-sort left cursor.
  let li = lo
  // oxlint-disable-next-line rules/no-let -- Merge-sort right cursor.
  let ri = mid
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot merge-sort merge loop.
  for (let ki = lo; ki < hi; ki += 1) {
    if (li >= mid) {
      buf[ki] = arr[ri]
      ri += 1
    } else if (ri >= hi || cmp(arr[li], arr[ri]) <= 0) {
      buf[ki] = arr[li]
      li += 1
    } else {
      buf[ki] = arr[ri]
      ri += 1
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot merge-sort copy-back loop.
  for (let ci = lo; ci < hi; ci += 1) {
    arr[ci] = buf[ci]
  }
}

/**
 * Recursively merge-sorts arr[lo..hi).
 *
 * @param {SortState} state - Sort buffers and comparator.
 * @param {number} lo - Inclusive start.
 * @param {number} hi - Exclusive end.
 * @returns {void}
 */
const genericMergeSort = (state, lo, hi) => {
  if (hi - lo <= 1) {
    return
  }
  const mid = lo + Math.trunc((hi - lo) / TWO)
  genericMergeSort(state, lo, mid)
  genericMergeSort(state, mid, hi)
  mergeRange(state, lo, hi)
}

/**
 * Binary-searches a sorted SortItem array.
 *
 * @param {SortItem[]} arr - Sorted array.
 * @param {SortItem} target - Target item.
 * @param {(left: SortItem, right: SortItem) => number} cmp - Comparator.
 * @returns {number} Matching index or -1.
 */
const genericBSearch = (arr, target, cmp) => {
  // oxlint-disable-next-line rules/no-let -- Binary search lower bound.
  let lo = 0
  // oxlint-disable-next-line rules/no-let -- Binary search upper bound.
  let hi = arr.length
  while (lo < hi) {
    const mid = lo + Math.trunc((hi - lo) / TWO)
    const ord = cmp(arr[mid], target)
    if (ord === 0) {
      return mid
    }
    if (ord < 0) {
      lo = mid + 1
    } else {
      hi = mid
    }
  }
  return NOT_FOUND
}

/**
 * Builds deterministic search target for query index.
 *
 * @param {number} qry - Query index.
 * @returns {SortItem} Query target.
 */
const makeQueryTarget = (qry) => {
  if (qry % TWO === 0) {
    const idx = (qry * SORT_Q_PRIME_1) % SORT_N
    const seed = (idx * LCG_A + LCG_C) % MOD_SMALL
    return { key: seed % SORT_KEY_MOD, tag: idx, weight: 0 }
  }
  return { key: (qry * SORT_Q_PRIME_2) % SORT_KEY_MOD, tag: SORT_MISS_TAG, weight: 0 }
}

/**
 * Runs generic container sort and binary-search benchmark.
 *
 * @returns {number} Checksum.
 */
const monoGenericContainerSort = () => {
  /** @type {SortItem[]} */
  const arr = Array.from({ length: SORT_N }, (_unused, idx) => {
    const seed = (idx * LCG_A + LCG_C) % MOD_SMALL
    return {
      key: seed % SORT_KEY_MOD,
      tag: idx,
      weight: (Math.trunc(seed / SORT_KEY_MOD) % SORT_W_MOD) * AOS_QUARTER,
    }
  })
  /** @type {SortItem[]} */
  const buf = Array.from({ length: SORT_N }, () => ({ key: 0, tag: 0, weight: 0 }))
  genericMergeSort({ arr, buf, cmp: cmpItem }, 0, SORT_N)
  // oxlint-disable-next-line rules/no-let -- Hot sorted checksum accumulator.
  let sAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot sorted array fold loop.
  for (let idx = 0; idx < SORT_N; idx += 1) {
    const it = arr[idx]
    const wi = Math.trunc(it.weight * MUL_4)
    sAcc = (sAcc * MUL_131 + it.key * MUL_7 + wi * MUL_13 + it.tag * MUL_19 + MUL_17) % MOD
  }
  // oxlint-disable-next-line rules/no-let -- Hot query checksum accumulator.
  let qAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot binary-search benchmark loop.
  for (let qry = 0; qry < SORT_N; qry += 1) {
    const pos = genericBSearch(arr, makeQueryTarget(qry), cmpItem)
    qAcc = (qAcc * MUL_131 + (pos + TWO) + MUL_17) % MOD
  }
  return combineMod(sAcc, qAcc)
}

export const runMono = {
  aos: monoAosStructScan,
  hof: monoGenericHofPipeline,
  narrow: monoNarrowArrayI8F32,
  sort: monoGenericContainerSort,
}

// oxlint-disable-next-line typescript/no-unsafe-assignment, typescript/no-unsafe-member-access -- Standalone JS CLI reads argv outside tsconfig.
const modeArg = nodeProcess.argv[MODE_ARG_INDEX]
// oxlint-disable-next-line rules/force-predicate -- Standalone JS benchmark avoids importing Effect.
const mode = typeof modeArg === 'string' ? modeArg : 'all'

/**
 * Emits one checksum line.
 *
 * @param {string} line - Formatted line.
 * @returns {void}
 */
const writeLine = (line) => {
  // oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
  console.log(line)
}

/** @type {Map<string, () => void>} */
const runners = new Map([
  [
    'aos',
    () => {
      writeLine(`mono_aos_struct_scan=${monoAosStructScan()}`)
    },
  ],
  [
    'narrow',
    () => {
      writeLine(`mono_narrow_array_i8_f32=${monoNarrowArrayI8F32()}`)
    },
  ],
  [
    'hof',
    () => {
      writeLine(`mono_generic_hof_pipeline=${monoGenericHofPipeline()}`)
    },
  ],
  [
    'sort',
    () => {
      writeLine(`mono_generic_container_sort=${monoGenericContainerSort()}`)
    },
  ],
])

const selected = runners.get(mode)
// oxlint-disable-next-line rules/force-predicate -- Standalone JS benchmark avoids importing Effect.
if (selected === undefined) {
  ;[...runners.values()].forEach((run) => {
    run()
  })
} else {
  selected()
}
