// oxlint-disable-next-line rules/no-node-imports -- Generated Wasm ESM wrapper must be loaded through its file URL at runtime.
import { pathToFileURL } from 'node:url'

import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Console, Data, Effect, Layer, Match, Path } from 'effect'
import type { Scope } from 'effect'

const MOD32 = BigInt('1000000007')
const BIG_ZERO = BigInt(0)
const BIG_THREE = BigInt('3')
const BIG_SEVEN = BigInt('7')
const BIG_THIRTEEN = BigInt('13')
const BIG_NINETY_SEVEN = BigInt('97')
const BIG_LCG_MUL = BigInt('2654435761')
const BIG_LCG_ADD = BigInt('1013904223')
const BIG_MULTIPLIER = BigInt('37')
const BIG_BIAS = BigInt('13')
const BUFFER_LEN = 1_000_000
const SLAB_ALIGNMENT = 64
const MODE_ARG_INDEX = 2

interface SlabView {
  magic: string
  version: number
  ptr: number
  data: BigInt64Array
}

interface GeneratedTsukuyomiModule {
  memory: { buffer: ArrayBufferLike }
  liveAllocations: () => bigint
  SlabView: {
    scopedFromBigInts: (values: BigInt64Array) => Effect.Effect<SlabView, unknown, Scope.Scope>
  }
  effects: {
    workloads_w1PureCpu: () => Effect.Effect<bigint>
    workloads_w2AdtMemory: () => Effect.Effect<bigint>
    workloads_w3SumTransformedSlab: (slab: SlabView) => Effect.Effect<bigint>
    workloads_w4WithConfig: () => Effect.Effect<bigint, unknown>
  }
}

interface GeneratedExports {
  ComputeConfig: Parameters<typeof Layer.succeed>[0]
  loadModule: () => Promise<GeneratedTsukuyomiModule>
}

class BenchmarkAssertionError extends Data.TaggedError('BenchmarkAssertionError')<{
  message: string
}> {}

const assertCondition = (condition: boolean, message: string): Effect.Effect<void, BenchmarkAssertionError> =>
  condition ? Effect.void : Effect.fail(new BenchmarkAssertionError({ message }))

const fillInitialBuffer = (): BigInt64Array => {
  const initBuf = new BigInt64Array(BUFFER_LEN)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- In-place fill of 1M BigInt64Array elements avoids extra allocations in w3.
  for (let idx = 0; idx < BUFFER_LEN; idx += 1) {
    const bigIdx = BigInt(idx)
    initBuf[idx] = (bigIdx * BIG_LCG_MUL + BIG_LCG_ADD) % MOD32
  }
  return initBuf
}

const transformSlabInPlace = (data: BigInt64Array): void => {
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- In-place zero-copy transform of 1M SlabView elements is the w3 benchmark contract.
  for (let idx = 0; idx < BUFFER_LEN; idx += 1) {
    const bigIdx = BigInt(idx)
    const current = data[idx] ?? BIG_ZERO
    data[idx] = (current * BIG_SEVEN + (bigIdx % BIG_NINETY_SEVEN) * BIG_THIRTEEN + BIG_THREE) % MOD32
  }
}

const loadGeneratedExports = Effect.fn('tky.loadGeneratedExports')(function* () {
  const pathSvc = yield* Path.Path
  const wrapperPath = pathSvc.join(import.meta.dirname, '_build', 'wasm', 'tsukuyomi_bench.mjs')
  const wrapperUrl = pathToFileURL(wrapperPath).href
  return yield* Effect.promise(async () => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Generated gitignored wrapper has no checked-in module declaration.
    const mod = (await import(wrapperUrl)) as GeneratedExports
    return mod
  })
})

const runW1 = Effect.fn('tky.runW1')(function* (mod: GeneratedTsukuyomiModule) {
  const res = yield* mod.effects.workloads_w1PureCpu()
  yield* Console.log(`w1_pure_cpu=${res}`)
})

const runW2 = Effect.fn('tky.runW2')(function* (mod: GeneratedTsukuyomiModule) {
  const res = yield* mod.effects.workloads_w2AdtMemory()
  yield* Console.log(`w2_adt_memory=${res}`)
})

const runW3 = Effect.fn('tky.runW3')(function* (mod: GeneratedTsukuyomiModule) {
  const initBuf = fillInitialBuffer()
  const res = yield* Effect.scoped(
    Effect.gen(function* () {
      const slab = yield* mod.SlabView.scopedFromBigInts(initBuf)
      yield* assertCondition(slab.magic === 'IBSL', "SlabView magic must be 'IBSL'")
      yield* assertCondition(slab.version === 1, 'SlabView version must be 1')
      yield* assertCondition(slab.ptr % SLAB_ALIGNMENT === 0, 'SlabView ptr must be 64-byte aligned')
      yield* assertCondition(
        slab.data.buffer === mod.memory.buffer,
        'SlabView data must alias mod.memory.buffer zero-copy',
      )
      transformSlabInPlace(slab.data)
      return yield* mod.effects.workloads_w3SumTransformedSlab(slab)
    }),
  )
  yield* Console.log(`w3_buffer_scan=${res}`)
})

const runW4 = Effect.fn('tky.runW4')(function* (
  mod: GeneratedTsukuyomiModule,
  computeConfig: GeneratedExports['ComputeConfig'],
) {
  const liveComputeConfigLayer = Layer.succeed(computeConfig, {
    multiplier: () => Effect.succeed(BIG_MULTIPLIER),
    bias: () => Effect.succeed(BIG_BIAS),
  })
  const res = yield* mod.effects.workloads_w4WithConfig().pipe(
    // oxlint-disable-next-line rules/no-effect-provide -- Generated Wasm wrapper expects ComputeConfig layer supplied at the runner boundary.
    Effect.provide(liveComputeConfigLayer),
  )
  yield* Console.log(`w4_effect_concurrency=${res}`)
})

const program = Effect.gen(function* () {
  const mode = process.argv[MODE_ARG_INDEX] ?? 'all'
  const generated = yield* loadGeneratedExports()
  const mod = yield* Effect.promise(async () => {
    const loaded = await generated.loadModule()
    return loaded
  })
  const initialLeaks = mod.liveAllocations()
  yield* assertCondition(initialLeaks === BIG_ZERO, `initial liveAllocations must be 0n, got ${initialLeaks}`)

  yield* Match.value(mode).pipe(
    Match.when('w1', () => runW1(mod)),
    Match.when('w2', () => runW2(mod)),
    Match.when('w3', () => runW3(mod)),
    Match.when('w4', () => runW4(mod, generated.ComputeConfig)),
    Match.when('all', () =>
      Effect.gen(function* () {
        yield* runW1(mod)
        yield* runW2(mod)
        yield* runW3(mod)
        yield* runW4(mod, generated.ComputeConfig)
      }),
    ),
    Match.orElse((unknownMode) =>
      Effect.fail(new BenchmarkAssertionError({ message: `unknown workload: ${unknownMode}` })),
    ),
  )

  const leaks = mod.liveAllocations()
  yield* assertCondition(leaks === BIG_ZERO, `expected liveAllocations() === 0n, got ${leaks}`)
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root supplies NodeServices and runs the Effect program.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
