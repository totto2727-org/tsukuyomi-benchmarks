// oxlint-disable-next-line rules/no-node-imports -- Standalone JS benchmark CLI reads argv and writes stdout directly.
import nodeProcess from 'node:process'

const MOD = 1_000_000_000_039
const MOD_SMALL = 1_000_000_007
const MUL_131 = 131
const MUL_37 = 37
const MUL_31 = 31
const MUL_29 = 29
const MUL_17 = 17
const MUL_13 = 13
const MUL_11 = 11
const MUL_7 = 7
const MUL_5 = 5
const MUL_3 = 3
const TWO = 2
const MOD_97 = 97
const MOD_251 = 251
const MOD_997 = 997
const REJECT_MUL = 1009
const REJECT_EVERY = 5
const TRACKER_ACQ_MUL = 1_000_003
const LCG_A = 2_654_435_761
const LCG_C = 1_013_904_223

const FIB_N = 38
const PRIME_LIMIT = 500_000
const W1_ITERS = 1_000_000
const W2_NODES = 200_000
const W2_SEED = 42
const W3_LEN = 1_000_000
const W4_TASKS = 64
const W4_INNER_ITERS = 500
const W5_ITERS = 200_000
const W5_SCALE = 256
const W5_RESET_MOD = 4
const W5_RESET_REM = 3
const W5_LANES = 4
const LANE_0 = 0
const LANE_1 = 1
const LANE_2 = 2
const LANE_3 = 3
const MODE_ARG_INDEX = 2

/**
 * @typedef {{ val: number; left: TreeNode | undefined; right: TreeNode | undefined }} TreeNode
 * @typedef {{ bias: () => number; multiplier: () => number }} ComputeConfig
 * @typedef {{ alpha: number; bias0: Float32Array; bias1: Float32Array; vx: Float32Array; vy: Float32Array; vz: Float32Array; y0: Float32Array }} W5State
 */

/**
 * Recursive Fibonacci kernel.
 *
 * @param {number} num - Fibonacci index.
 * @returns {number} Fibonacci value.
 */
const fib = (num) => {
  if (num <= 1) {
    return num
  }
  return fib(num - 1) + fib(num - TWO)
}

/**
 * Trial-division primality check.
 *
 * @param {number} num - Candidate integer.
 * @returns {boolean} True when prime.
 */
const isPrime = (num) => {
  if (num < TWO) {
    return false
  }
  if (num === TWO) {
    return true
  }
  if (num % TWO === 0) {
    return false
  }
  // oxlint-disable-next-line rules/no-let -- Hot prime trial-division loop avoids allocation.
  let div = MUL_3
  while (div * div <= num) {
    if (num % div === 0) {
      return false
    }
    div += TWO
  }
  return true
}

/**
 * Counts primes up to limit.
 *
 * @param {number} limit - Upper inclusive bound.
 * @returns {number} Prime count.
 */
const countPrimes = (limit) => {
  // oxlint-disable-next-line rules/no-let -- Hot counter accumulator in benchmark loop.
  let count = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot prime counting loop avoids array allocation.
  for (let prime = TWO; prime <= limit; prime += 1) {
    if (isPrime(prime)) {
      count += 1
    }
  }
  return count
}

/**
 * Runs w1 pure CPU benchmark.
 *
 * @returns {number} Checksum.
 */
const w1PureCpu = () => {
  const f38 = fib(FIB_N)
  const pCount = countPrimes(PRIME_LIMIT)
  // oxlint-disable-next-line rules/no-let -- Hot rolling checksum accumulator.
  let acc = (f38 * MUL_131 + pCount) % MOD
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot numeric loop avoids array allocation.
  for (let idx = 0; idx < W1_ITERS; idx += 1) {
    acc = (acc * MUL_131 + idx * MUL_31 + MUL_17) % MOD
  }
  return acc
}

/**
 * Builds a balanced binary tree.
 *
 * @param {number} num - Node count.
 * @param {number} seed - Hash seed.
 * @returns {TreeNode | undefined} Root node or empty leaf.
 */
const buildTree = (num, seed) => {
  if (num <= 0) {
    // oxlint-disable-next-line unicorn/no-useless-undefined -- Explicit undefined matches TreeNode | undefined return type.
    return undefined
  }
  const leftN = Math.trunc((num - 1) / TWO)
  const rightN = num - 1 - leftN
  const val = (seed * MUL_131 + num * MUL_17 + MUL_29) % MOD
  const left = buildTree(leftN, (seed * MUL_31 + MUL_7) % MOD)
  const right = buildTree(rightN, (seed * MUL_37 + MUL_13) % MOD)
  return { val, left, right }
}

/**
 * Transforms tree node values recursively.
 *
 * @param {TreeNode | undefined} node - Input subtree.
 * @param {number} depth - Current depth.
 * @returns {TreeNode | undefined} Transformed subtree.
 */
const transformTree = (node, depth) => {
  // oxlint-disable-next-line rules/force-predicate -- Standalone JS benchmark avoids importing Effect.
  if (node === undefined) {
    // oxlint-disable-next-line unicorn/no-useless-undefined -- Explicit undefined matches TreeNode | undefined return type.
    return undefined
  }
  const nv =
    depth % TWO === 0
      ? (node.val * MUL_3 + depth * MUL_11 + MUL_5) % MOD
      : (node.val * MUL_5 + depth * MUL_7 + MUL_13) % MOD
  return {
    val: nv,
    left: transformTree(node.left, depth + 1),
    right: transformTree(node.right, depth + 1),
  }
}

/**
 * Folds tree values into checksum.
 *
 * @param {TreeNode | undefined} node - Input subtree.
 * @param {number} acc - Accumulator.
 * @returns {number} Updated accumulator.
 */
const foldTree = (node, acc) => {
  // oxlint-disable-next-line rules/force-predicate -- Standalone JS benchmark avoids importing Effect.
  if (node === undefined) {
    return (acc * MUL_131 + 1) % MOD
  }
  const a1 = (acc * MUL_131 + node.val + MUL_17) % MOD
  return foldTree(node.right, foldTree(node.left, a1))
}

/**
 * Runs w2 ADT memory benchmark.
 *
 * @returns {number} Checksum.
 */
const w2AdtMemory = () => {
  const t0 = buildTree(W2_NODES, W2_SEED)
  const t1 = transformTree(t0, 0)
  return foldTree(t1, 0)
}

/**
 * Runs w3 buffer scan benchmark.
 *
 * @returns {number} Checksum.
 */
const w3BufferScan = () => {
  const buf = new Float64Array(W3_LEN)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot typed-array fill loop.
  for (let idx = 0; idx < W3_LEN; idx += 1) {
    buf[idx] = (idx * LCG_A + LCG_C) % MOD_SMALL
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot typed-array transform loop.
  for (let idx = 0; idx < W3_LEN; idx += 1) {
    buf[idx] = ((buf[idx] ?? 0) * MUL_7 + (idx % MOD_97) * MUL_13 + MUL_3) % MOD_SMALL
  }
  // oxlint-disable-next-line rules/no-let -- Hot rolling checksum accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot typed-array fold loop.
  for (let idx = 0; idx < W3_LEN; idx += 1) {
    const wt = (idx % MOD_251) + 1
    acc = (acc * MUL_131 + (buf[idx] ?? 0) * wt + MUL_17) % MOD
  }
  return acc
}

/** @type {ComputeConfig} */
const defaultConfig = {
  bias: () => MUL_13,
  multiplier: () => MUL_37,
}

class ResourceTracker {
  acq = 0
  rel = 0

  /**
   * Records acquisition.
   *
   * @returns {void}
   */
  acquire() {
    this.acq += 1
  }

  /**
   * Records release.
   *
   * @returns {void}
   */
  release() {
    this.rel += 1
  }

  /**
   * Returns acquire count.
   *
   * @returns {number} Total acquisitions.
   */
  acquired() {
    return this.acq
  }

  /**
   * Returns release count.
   *
   * @returns {number} Total releases.
   */
  released() {
    return this.rel
  }
}

/**
 * Executes one guarded task.
 *
 * @param {number} id - Task index.
 * @param {ComputeConfig} cfg - Multiplier and bias config.
 * @param {ResourceTracker} tracker - Resource guard tracker.
 * @returns {number} Task checksum.
 */
const w4RunTask = (id, cfg, tracker) => {
  tracker.acquire()
  try {
    // oxlint-disable-next-line rules/no-let -- Hot arithmetic loop accumulator.
    let val = (id + 1) * cfg.multiplier() + cfg.bias()
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot inner task loop.
    for (let iter = 0; iter < W4_INNER_ITERS; iter += 1) {
      val = (val * MUL_131 + iter * MUL_7 + id + MUL_17) % MOD
    }
    if (id % REJECT_EVERY === 0) {
      const code = (val % MOD_997) + 1
      return (code * REJECT_MUL + id * MUL_29 + MUL_7) % MOD
    }
    return val
  } finally {
    tracker.release()
  }
}

/**
 * Runs w4 effect handlers equivalent benchmark.
 *
 * @returns {number} Checksum.
 */
const w4EffectHandlers = () => {
  const tracker = new ResourceTracker()
  // oxlint-disable-next-line rules/no-let -- Hot task accumulation loop.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot task dispatch loop.
  for (let idx = 0; idx < W4_TASKS; idx += 1) {
    acc = (acc * MUL_131 + w4RunTask(idx, defaultConfig, tracker) + MUL_17) % MOD
  }
  const acq = tracker.acquired()
  const rel = tracker.released()
  if (acq !== W4_TASKS || rel !== W4_TASKS) {
    // oxlint-disable-next-line no-console -- Standalone JS benchmark reports resource guard mismatch to stderr.
    console.error(`resource mismatch: acq=${acq} rel=${rel}`)
    // oxlint-disable-next-line typescript/no-unsafe-member-access -- Standalone JS file outside tsconfig.
    nodeProcess.exitCode = 1
    return Number.NaN
  }
  return (acc + acq * TRACKER_ACQ_MUL + rel * MUL_131) % MOD
}

/**
 * Creates initial SIMD lane vectors.
 *
 * @returns {W5State} Initial lane buffers.
 */
const makeW5State = () => {
  // oxlint-disable-next-line no-magic-numbers -- Canonical SIMD lane constants from suite-core.
  const bias0 = new Float32Array([1, 2, 3, 4])
  // oxlint-disable-next-line no-magic-numbers -- Canonical SIMD lane constants from suite-core.
  const bias1 = new Float32Array([0.5, 0.75, 1.25, 1.5])
  // oxlint-disable-next-line no-magic-numbers -- Canonical SIMD lane constants from suite-core.
  const y0 = new Float32Array([0.5, 0.25, 0.125, 0.0625])
  // oxlint-disable-next-line no-magic-numbers -- Canonical SIMD alpha constant from suite-core.
  const alpha = Math.fround(0.5)
  return {
    alpha,
    bias0,
    bias1,
    vx: new Float32Array(bias0),
    vy: new Float32Array(y0),
    vz: new Float32Array(W5_LANES),
    y0,
  }
}

/**
 * Runs w5 4-lane f32 FMA benchmark.
 *
 * @returns {number} Checksum.
 */
const w5SimdMath = () => {
  const { alpha, bias0, bias1, vx, vy, vz, y0 } = makeW5State()
  // oxlint-disable-next-line rules/no-let -- Hot SIMD checksum accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot 4-lane f32 FMA benchmark loop.
  for (let idx = 0; idx < W5_ITERS; idx += 1) {
    const bias = (acc + idx) % TWO === 0 ? bias0 : bias1
    vz[LANE_0] = Math.fround(vx[LANE_0] * alpha + bias[LANE_0])
    vz[LANE_1] = Math.fround(vx[LANE_1] * alpha + bias[LANE_1])
    vz[LANE_2] = Math.fround(vx[LANE_2] * alpha + bias[LANE_2])
    vz[LANE_3] = Math.fround(vx[LANE_3] * alpha + bias[LANE_3])
    const dot = Math.fround(
      Math.fround(Math.fround(vz[LANE_0] * vy[LANE_0]) + Math.fround(vz[LANE_1] * vy[LANE_1])) +
        Math.fround(Math.fround(vz[LANE_2] * vy[LANE_2]) + Math.fround(vz[LANE_3] * vy[LANE_3])),
    )
    const di = Math.trunc(Math.fround(dot * W5_SCALE))
    acc = (acc * MUL_131 + di + MUL_17) % MOD
    if (idx % W5_RESET_MOD === W5_RESET_REM) {
      vx.set(bias0)
      vy.set(y0)
    } else {
      vy.set(vx)
      vx.set(vz)
    }
  }
  return acc
}

export const runCore = {
  w1: w1PureCpu,
  w2: w2AdtMemory,
  w3: w3BufferScan,
  w4: w4EffectHandlers,
  w5: w5SimdMath,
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
    'w1',
    () => {
      writeLine(`w1_pure_cpu=${w1PureCpu()}`)
    },
  ],
  [
    'w2',
    () => {
      writeLine(`w2_adt_memory=${w2AdtMemory()}`)
    },
  ],
  [
    'w3',
    () => {
      writeLine(`w3_buffer_scan=${w3BufferScan()}`)
    },
  ],
  [
    'w4',
    () => {
      writeLine(`w4_effect_handlers=${w4EffectHandlers()}`)
    },
  ],
  [
    'w5',
    () => {
      writeLine(`w5_simd_math=${w5SimdMath()}`)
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
