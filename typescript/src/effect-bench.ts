import { Array, Console, Effect, Layer, Match, Predicate } from 'effect'

import { BenchmarkInvariantError } from './benchmark-invariant-error.ts'
import { ComputeConfig, computeConfigLayer } from './compute-config.ts'
import { ResourceTracker, resourceTrackerLayer } from './resource-tracker.ts'
import { TaskRejected } from './task-rejected.ts'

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

const w1PureCpu: Effect.Effect<bigint> = Effect.sync(() => {
  const fib38 = BigInt(fib(FIB_INPUT))
  // oxlint-disable-next-line rules/no-let -- Counter avoids intermediate array allocation in the w1 CPU benchmark.
  let primeCount = BIG_ZERO
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop preserves parity with plain TypeScript in w1.
  for (let num = EVEN_DIVISOR; num <= PRIME_LIMIT; num += 1) {
    if (isPrime(num)) {
      primeCount += BIG_ONE
    }
  }
  // oxlint-disable-next-line rules/no-let -- Accumulator avoids heap allocation across 1M iterations in w1.
  let acc = (fib38 * BIG_ONE_THIRTY_ONE + primeCount) % MOD
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop preserves parity with plain TypeScript in w1.
  for (let idx = BIG_ZERO; idx < BIG_MILLION; idx += BIG_ONE) {
    acc = (acc * BIG_ONE_THIRTY_ONE + idx * BIG_THIRTY_ONE + BIG_SEVENTEEN) % MOD
  }
  return acc
})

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

const w2AdtMemory: Effect.Effect<bigint> = Effect.gen(function* () {
  const initialTree = yield* Effect.sync(() => buildTree(TREE_NODES, BIG_FORTY_TWO))
  const transformed = yield* Effect.sync(() => transformTree(initialTree, 0))
  return yield* Effect.sync(() => foldTree(transformed, BIG_ZERO))
})

const w3BufferScan: Effect.Effect<bigint> = Effect.sync(() => {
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
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot reduction loop preserves parity with plain TypeScript in w3.
  for (let idx = 0; idx < BUFFER_LEN; idx += 1) {
    const weight = BigInt((idx % WEIGHT_MOD) + 1)
    const current = buf[idx] ?? BIG_ZERO
    acc = (acc * BIG_ONE_THIRTY_ONE + current * weight + BIG_SEVENTEEN) % MOD
  }
  return acc
})

const appLayer: Layer.Layer<ResourceTracker | ComputeConfig> = resourceTrackerLayer.pipe(
  // oxlint-disable-next-line rules/no-effect-provide -- Benchmark composition root combines its own Effect layers.
  Layer.provideMerge(computeConfigLayer),
)

const computeTaskHash = (bid: bigint, mult: bigint, bias: bigint): bigint => {
  // oxlint-disable-next-line rules/no-let -- Accumulator avoids allocation in the w4 per-task kernel.
  let acc = (bid + BIG_ONE) * mult + bias
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop preserves parity with plain TypeScript in w4.
  for (let step = BIG_ZERO; step < BIG_FIVE_HUNDRED; step += BIG_ONE) {
    acc = (acc * BIG_ONE_THIRTY_ONE + step * BIG_SEVEN + bid + BIG_SEVENTEEN) % MOD
  }
  return acc
}

const runTask = Effect.fn('bench.runTask')(function* (id: number) {
  return yield* Effect.scoped(
    Effect.gen(function* () {
      const config = yield* ComputeConfig
      const tracker = yield* ResourceTracker
      yield* Effect.acquireRelease(tracker.acquire(), () => tracker.release())
      const bid = BigInt(id)
      const mult = yield* config.multiplier()
      const bias = yield* config.bias()
      const value = computeTaskHash(bid, mult, bias)
      if (id % REJECT_INTERVAL === 0) {
        return yield* new TaskRejected({ id: bid, code: (value % BIG_NINE_NINETY_SEVEN) + BIG_ONE })
      }
      return value
    }),
  ).pipe(
    Effect.catchTag('TaskRejected', (rejected) =>
      Effect.succeed((rejected.code * BIG_ONE_THOUSAND_NINE + rejected.id * BIG_TWENTY_NINE + BIG_SEVEN) % MOD),
    ),
  )
})

const w4EffectConcurrency: Effect.Effect<bigint, BenchmarkInvariantError> = Effect.gen(function* () {
  const tracker = yield* ResourceTracker
  const tasks = Array.makeBy(TASK_COUNT, (id) => runTask(id))
  const results = yield* Effect.all(tasks, { concurrency: 'unbounded' })
  const { acquired: acq, released: rel } = yield* tracker.counts()
  if (acq !== BIG_TASK_COUNT || rel !== BIG_TASK_COUNT) {
    return yield* new BenchmarkInvariantError({ message: `Resource counter mismatch: acq=${acq}, rel=${rel}` })
  }
  const initialAcc = (acq * BIG_MILLION_THREE + rel * BIG_ONE_THIRTY_ONE) % MOD
  return Array.reduce(results, initialAcc, (acc, value) => (acc * BIG_ONE_THIRTY_ONE + value + BIG_SEVENTEEN) % MOD)
}).pipe(
  // oxlint-disable-next-line rules/no-effect-provide -- Benchmark composition root wires its own Effect layers.
  Effect.provide(appLayer),
)

const main: Effect.Effect<void, BenchmarkInvariantError> = Effect.gen(function* () {
  const mode = process.argv[MODE_ARG_INDEX] ?? 'all'
  yield* Match.value(mode).pipe(
    Match.when('w1', () => Effect.flatMap(w1PureCpu, (res) => Console.log(`w1_pure_cpu=${res}`))),
    Match.when('w2', () => Effect.flatMap(w2AdtMemory, (res) => Console.log(`w2_adt_memory=${res}`))),
    Match.when('w3', () => Effect.flatMap(w3BufferScan, (res) => Console.log(`w3_buffer_scan=${res}`))),
    Match.when('w4', () => Effect.flatMap(w4EffectConcurrency, (res) => Console.log(`w4_effect_concurrency=${res}`))),
    Match.when('all', () =>
      Effect.gen(function* () {
        yield* Console.log(`w1_pure_cpu=${yield* w1PureCpu}`)
        yield* Console.log(`w2_adt_memory=${yield* w2AdtMemory}`)
        yield* Console.log(`w3_buffer_scan=${yield* w3BufferScan}`)
        yield* Console.log(`w4_effect_concurrency=${yield* w4EffectConcurrency}`)
      }),
    ),
    Match.orElse((unknownMode) =>
      Effect.fail(new BenchmarkInvariantError({ message: `Unknown workload: ${unknownMode}` })),
    ),
  )
})

// oxlint-disable-next-line rules/no-effect-runtime-run -- Top-level CLI entrypoint executes the Effect program.
await Effect.runPromise(main).catch((error: unknown) => {
  const message = Predicate.isError(error) ? error.message : String(error)
  // oxlint-disable-next-line no-console -- CLI error reporting writes failure summary before rethrowing.
  console.error(message)
  throw error
})
