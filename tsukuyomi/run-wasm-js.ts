import { Console, Data, Effect, Layer, Match, Predicate } from 'effect'

const BIG_ZERO = BigInt(0)
const BIG_MULTIPLIER = BigInt('37')
const BIG_BIAS = BigInt('13')
const MODE_ARG_INDEX = 2

interface GeneratedTsukuyomiModule {
  liveAllocations: () => bigint
  effects: {
    workloads_w1PureCpu: () => Effect.Effect<bigint>
    workloads_w2AdtMemory: () => Effect.Effect<bigint>
    workloads_w3BufferScan: () => Effect.Effect<bigint>
    workloads_w4WithConfig: () => Effect.Effect<bigint, unknown>
  }
}

interface GeneratedExports {
  ComputeConfig: Parameters<typeof Layer.succeed>[0]
  loadModule: () => Effect.Effect<GeneratedTsukuyomiModule, unknown>
}

class BenchmarkAssertionError extends Data.TaggedError('BenchmarkAssertionError')<{
  message: string
}> {}

const assertCondition = (condition: boolean, message: string): Effect.Effect<void, BenchmarkAssertionError> =>
  condition ? Effect.void : Effect.fail(new BenchmarkAssertionError({ message }))


const loadGeneratedExports = Effect.fn('tky.loadGeneratedExports')(function* () {
  const wrapperUrl = new URL('_build/wasm/tsukuyomi_bench.mjs', import.meta.url).href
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
  const res = yield* mod.effects.workloads_w3BufferScan()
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
  const mod = yield* generated.loadModule()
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

// oxlint-disable-next-line rules/no-effect-runtime-run -- Top-level CLI entrypoint executes the Effect program.
await Effect.runPromise(program).catch((error: unknown) => {
  const message = Predicate.isError(error) ? error.message : String(error)
  // oxlint-disable-next-line no-console -- CLI error reporting writes failure summary before rethrowing.
  console.error(message)
  throw error
})
