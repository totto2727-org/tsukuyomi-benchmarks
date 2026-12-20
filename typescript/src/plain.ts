const MOD = BigInt('1000000000039')
const MOD32 = BigInt('1000000007')
const BIG_ZERO = BigInt(0)
const BIG_ONE = BigInt(1)
const BIG_THREE = BigInt('3')
const BIG_FIVE = BigInt('5')
const BIG_SEVEN = BigInt('7')
const BIG_ELEVEN = BigInt('11')
const BIG_THIRTEEN = BigInt('13')
const BIG_SEVENTEEN = BigInt('17')
const BIG_TWENTY_NINE = BigInt('29')
const BIG_THIRTY_ONE = BigInt('31')
const BIG_THIRTY_SEVEN = BigInt('37')
const BIG_FORTY_TWO = BigInt('42')
const BIG_NINETY_SEVEN = BigInt('97')
const BIG_ONE_THIRTY_ONE = BigInt('131')
const BIG_ONE_THOUSAND_NINE = BigInt('1009')
const BIG_FIVE_HUNDRED = BigInt('500')
const BIG_NINE_NINETY_SEVEN = BigInt('997')
const BIG_MILLION = BigInt('1000000')
const BIG_MILLION_THREE = BigInt('1000003')
const BIG_LCG_MUL = BigInt('2654435761')
const BIG_LCG_ADD = BigInt('1013904223')
const BIG_TASK_COUNT = BigInt('64')

const FIB_INPUT = 38
const PRIME_LIMIT = 500_000
const TREE_NODES = 200_000
const BUFFER_LEN = 1_000_000
const TASK_COUNT = 64
const REJECT_INTERVAL = 5
const WEIGHT_MOD = 251
const FIRST_ODD_DIVISOR = 3
const EVEN_DIVISOR = 2
const MODE_ARG_INDEX = 2

const fib = (num: number): number => {
  if (num <= 1) {
    return num
  }
  return fib(num - 1) + fib(num - EVEN_DIVISOR)
}

const isPrime = (num: number): boolean => {
  if (num < EVEN_DIVISOR) {
    return false
  }
  if (num % EVEN_DIVISOR === 0) {
    return num === EVEN_DIVISOR
  }
  // oxlint-disable-next-line rules/no-let -- Trial-division loop avoids allocation in the w1 CPU benchmark.
  let divisor = FIRST_ODD_DIVISOR
  while (divisor * divisor <= num) {
    if (num % divisor === 0) {
      return false
    }
    divisor += EVEN_DIVISOR
  }
  return true
}

const w1PureCpu = (): bigint => {
  const fib38 = BigInt(fib(FIB_INPUT))
  // oxlint-disable-next-line rules/no-let -- Counter avoids intermediate array allocation in the w1 CPU benchmark.
  let primeCount = BIG_ZERO
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop preserves plain TypeScript baseline performance in w1.
  for (let num = EVEN_DIVISOR; num <= PRIME_LIMIT; num += 1) {
    if (isPrime(num)) {
      primeCount += BIG_ONE
    }
  }
  // oxlint-disable-next-line rules/no-let -- Accumulator avoids heap allocation across 1M iterations in w1.
  let acc = (fib38 * BIG_ONE_THIRTY_ONE + primeCount) % MOD
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop preserves plain TypeScript baseline performance in w1.
  for (let idx = BIG_ZERO; idx < BIG_MILLION; idx += BIG_ONE) {
    acc = (acc * BIG_ONE_THIRTY_ONE + idx * BIG_THIRTY_ONE + BIG_SEVENTEEN) % MOD
  }
  return acc
}

type Tree = { tag: 'Leaf' } | { tag: 'Node'; val: bigint; left: Tree; right: Tree }

const buildTree = (nodeCount: number, seed: bigint): Tree => {
  if (nodeCount <= 0) {
    return { tag: 'Leaf' }
  }
  const leftCount = Math.floor((nodeCount - 1) / EVEN_DIVISOR)
  const rightCount = nodeCount - 1 - leftCount
  const val = (seed * BIG_ONE_THIRTY_ONE + BigInt(nodeCount) * BIG_SEVENTEEN + BIG_TWENTY_NINE) % MOD
  const leftSeed = (seed * BIG_THIRTY_ONE + BIG_SEVEN) % MOD
  const rightSeed = (seed * BIG_THIRTY_SEVEN + BIG_THIRTEEN) % MOD
  return {
    tag: 'Node',
    val,
    left: buildTree(leftCount, leftSeed),
    right: buildTree(rightCount, rightSeed),
  }
}

const transformTree = (tree: Tree, depth: number): Tree => {
  if (tree.tag === 'Leaf') {
    return { tag: 'Leaf' }
  }
  const depthBig = BigInt(depth)
  const val =
    depth % EVEN_DIVISOR === 0
      ? (tree.val * BIG_THREE + depthBig * BIG_ELEVEN + BIG_FIVE) % MOD
      : (tree.val * BIG_FIVE + depthBig * BIG_SEVEN + BIG_THIRTEEN) % MOD
  return {
    tag: 'Node',
    val,
    left: transformTree(tree.left, depth + 1),
    right: transformTree(tree.right, depth + 1),
  }
}

const foldTree = (tree: Tree, acc: bigint): bigint => {
  if (tree.tag === 'Leaf') {
    return (acc * BIG_ONE_THIRTY_ONE + BIG_ONE) % MOD
  }
  const nextAcc = (acc * BIG_ONE_THIRTY_ONE + tree.val + BIG_SEVENTEEN) % MOD
  return foldTree(tree.right, foldTree(tree.left, nextAcc))
}

const w2AdtMemory = (): bigint => {
  const initialTree = buildTree(TREE_NODES, BIG_FORTY_TWO)
  const transformed = transformTree(initialTree, 0)
  return foldTree(transformed, BIG_ZERO)
}

const w3BufferScan = (): bigint => {
  const buf = new BigInt64Array(BUFFER_LEN)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- In-place buffer fill avoids allocation in the w3 benchmark.
  for (let idx = 0; idx < BUFFER_LEN; idx += 1) {
    buf[idx] = (BigInt(idx) * BIG_LCG_MUL + BIG_LCG_ADD) % MOD32
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- In-place buffer transform avoids allocation in the w3 benchmark.
  for (let idx = 0; idx < BUFFER_LEN; idx += 1) {
    const current = buf[idx] ?? BIG_ZERO
    buf[idx] = (current * BIG_SEVEN + BigInt(idx % Number(BIG_NINETY_SEVEN)) * BIG_THIRTEEN + BIG_THREE) % MOD32
  }
  // oxlint-disable-next-line rules/no-let -- Accumulator avoids allocation across 1M elements in w3.
  let acc = BIG_ZERO
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot reduction loop preserves plain TypeScript baseline performance in w3.
  for (let idx = 0; idx < BUFFER_LEN; idx += 1) {
    const weight = BigInt((idx % WEIGHT_MOD) + 1)
    const current = buf[idx] ?? BIG_ZERO
    acc = (acc * BIG_ONE_THIRTY_ONE + current * weight + BIG_SEVENTEEN) % MOD
  }
  return acc
}

interface ComputeConfig {
  multiplier: () => bigint
  bias: () => bigint
}

interface ResourceTracker {
  acquire: () => void
  release: () => void
  acquiredCount: () => bigint
  releasedCount: () => bigint
}

// oxlint-disable-next-line rules/require-tagged-error -- Plain TypeScript baseline models typed rejection without Effect.
class TaskRejectedError extends Error {
  public id: bigint
  public code: bigint

  public constructor(id: bigint, code: bigint) {
    super(`TaskRejected(${id.toString()}, ${code.toString()})`)
    this.name = 'TaskRejectedError'
    this.id = id
    this.code = code
  }
}

const acquireRelease = async <Res, Out>(
  acquire: () => Res,
  release: (resource: Res) => void,
  runBody: (resource: Res) => Promise<Out> | Out,
): Promise<Out> => {
  const resource = acquire()
  try {
    return await runBody(resource)
  } finally {
    release(resource)
  }
}

const makeComputeConfig = (): ComputeConfig => ({
  multiplier: () => BIG_THIRTY_SEVEN,
  bias: () => BIG_THIRTEEN,
})

const makeResourceTracker = (): ResourceTracker => {
  const state = { acquired: BIG_ZERO, released: BIG_ZERO }
  return {
    acquire: () => {
      state.acquired += BIG_ONE
    },
    release: () => {
      state.released += BIG_ONE
    },
    acquiredCount: () => state.acquired,
    releasedCount: () => state.released,
  }
}

const computeTaskHash = (bid: bigint, config: ComputeConfig): bigint => {
  // oxlint-disable-next-line rules/no-let -- Accumulator avoids allocation in the w4 per-task kernel.
  let acc = (bid + BIG_ONE) * config.multiplier() + config.bias()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop preserves plain TypeScript baseline performance in w4.
  for (let step = BIG_ZERO; step < BIG_FIVE_HUNDRED; step += BIG_ONE) {
    acc = (acc * BIG_ONE_THIRTY_ONE + step * BIG_SEVEN + bid + BIG_SEVENTEEN) % MOD
  }
  return acc
}

const runTask = async (id: number, config: ComputeConfig, tracker: ResourceTracker): Promise<bigint> => {
  const bid = BigInt(id)
  try {
    return await acquireRelease(
      () => {
        tracker.acquire()
        return bid
      },
      () => {
        tracker.release()
      },
      () => {
        const value = computeTaskHash(bid, config)
        if (id % REJECT_INTERVAL === 0) {
          throw new TaskRejectedError(bid, (value % BIG_NINE_NINETY_SEVEN) + BIG_ONE)
        }
        return value
      },
    )
  } catch (error) {
    // oxlint-disable-next-line rules/no-instanceof-error -- Plain TypeScript baseline intentionally models typed rejection without Effect.
    if (error instanceof TaskRejectedError) {
      // oxlint-disable-next-line rules/no-error-property-access -- Reading fields of TaskRejectedError after instanceof guard in plain baseline.
      const { code, id: rejectedId } = error
      return (code * BIG_ONE_THOUSAND_NINE + rejectedId * BIG_TWENTY_NINE + BIG_SEVEN) % MOD
    }
    throw error
  }
}

const w4EffectConcurrency = async (): Promise<bigint> => {
  const config = makeComputeConfig()
  const tracker = makeResourceTracker()
  const tasks = Array.from({ length: TASK_COUNT }, async (_item, id) => {
    const result = await runTask(id, config, tracker)
    return result
  })
  const results = await Promise.all(tasks)
  const acq = tracker.acquiredCount()
  const rel = tracker.releasedCount()
  if (acq !== BIG_TASK_COUNT || rel !== BIG_TASK_COUNT) {
    // oxlint-disable-next-line rules/require-tagged-error -- Plain TypeScript baseline throws standard Error without Effect.
    throw new Error(`Resource counter mismatch: acq=${acq}, rel=${rel}`)
  }
  const initialAcc = (acq * BIG_MILLION_THREE + rel * BIG_ONE_THIRTY_ONE) % MOD
  return results.reduce((acc, value) => (acc * BIG_ONE_THIRTY_ONE + value + BIG_SEVENTEEN) % MOD, initialAcc)
}

const printLine = (line: string): void => {
  // oxlint-disable-next-line no-console -- Benchmark CLI emits checksum lines to stdout.
  console.log(line)
}

const main = async (): Promise<void> => {
  const mode = process.argv[MODE_ARG_INDEX] ?? 'all'
  const runners: Record<string, () => Promise<void> | void> = {
    w1: () => {
      printLine(`w1_pure_cpu=${w1PureCpu()}`)
    },
    w2: () => {
      printLine(`w2_adt_memory=${w2AdtMemory()}`)
    },
    w3: () => {
      printLine(`w3_buffer_scan=${w3BufferScan()}`)
    },
    w4: async () => {
      printLine(`w4_effect_concurrency=${await w4EffectConcurrency()}`)
    },
    all: async () => {
      printLine(`w1_pure_cpu=${w1PureCpu()}`)
      printLine(`w2_adt_memory=${w2AdtMemory()}`)
      printLine(`w3_buffer_scan=${w3BufferScan()}`)
      printLine(`w4_effect_concurrency=${await w4EffectConcurrency()}`)
    },
  }
  const runSelected = Object.hasOwn(runners, mode) ? runners[mode] : undefined
  if (!runSelected) {
    // oxlint-disable-next-line rules/require-tagged-error -- Plain TypeScript baseline throws standard Error without Effect.
    throw new Error(`Unknown workload: ${mode}`)
  }
  await runSelected()
}

await main()
