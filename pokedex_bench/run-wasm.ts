import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Console, Data, Effect, FileSystem, Path } from 'effect'

const ZERO_ALLOCS = BigInt('0')

class WasmLeakError extends Data.TaggedError('WasmLeakError')<{
  message: string
}> {}

interface WasmBenchModule {
  liveAllocations: () => bigint
  effects: {
    runBenchWithJson: (raw: string) => Effect.Effect<string>
  }
}

interface WrapperExports {
  loadModule: () => Promise<WasmBenchModule>
}

const importWrapper = async (wrapperPath: string): Promise<WrapperExports> => {
  const loaded: unknown = await import(wrapperPath)
  // oxlint-disable-next-line no-unsafe-type-assertion -- Generated Wasm JSPI wrapper module has dynamic path.
  return loaded as WrapperExports
}

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const repoRoot = pathSvc.resolve(import.meta.dirname, '..')
  const rawJson = yield* fs.readFileString(pathSvc.join(repoRoot, 'pokedex_bench', 'data', 'pokedex_151.json'))
  const wrapperPath = pathSvc.join(repoRoot, 'pokedex_bench', 'tky_app', '_build', 'wasm', 'pokedex_tky_bench.mjs')
  const wrapper = yield* Effect.promise(async () => importWrapper(wrapperPath))
  const mod = yield* Effect.promise(async () => wrapper.loadModule())
  const output = yield* mod.effects.runBenchWithJson(rawJson)
  const leaks = mod.liveAllocations()
  if (leaks !== ZERO_ALLOCS) {
    yield* Effect.fail(new WasmLeakError({ message: `Wasm Perceus leak: ${leaks}n live allocations` }))
  }
  yield* Console.log(output)
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI runner.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
