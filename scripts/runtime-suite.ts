import { Array, Console, Effect, FileSystem, Option, Path, Predicate, Ref } from 'effect'
import type { ChildProcessSpawner } from 'effect/process'

import type { BenchmarkCommandError } from './benchmark-command-error.ts'
import { BenchmarkError } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { fileSize, parseChecksumLine, runTimed, summarizeMs, toKib, toMib } from './exec.ts'
import type { RunTimedResult } from './exec.ts'
import { WORKLOADS } from './schema.ts'
import type { BenchmarkOptions, RuntimeTargetResult, WorkloadResult, WorkloadSpec } from './schema.ts'
import { buildTkyEnv } from './tools.ts'
import type { ToolPaths } from './tools.ts'

type RuntimeEnv = FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
type RuntimeError = BenchmarkError | BenchmarkCommandError

interface RunSpec {
  cmd: string
  args: string[]
  env?: Record<string, string | undefined> | undefined
  checkLeak: boolean
}

interface RuntimeTargetSpec {
  id: string
  label: string
  category: string
  sharedBuildKey?: string
  unavailableReason: string | undefined
  artifactPaths: string[]
  buildNeeded: Effect.Effect<boolean, never, FileSystem.FileSystem>
  build: Effect.Effect<unknown, RuntimeError, RuntimeEnv>
  run: (workloadId: string) => RunSpec
}

const missingFile = (filePath: string): Effect.Effect<boolean, never, FileSystem.FileSystem> =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    return !(yield* fs.exists(filePath).pipe(Effect.orElseSucceed(() => false)))
  })

const missingAnyFile = (filePaths: string[]): Effect.Effect<boolean, never, FileSystem.FileSystem> =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const missing = yield* Effect.findFirst(filePaths, (filePath) =>
      fs.exists(filePath).pipe(
        Effect.map((exists) => !exists),
        Effect.orElseSucceed(() => true),
      ),
    )
    return Option.isSome(missing)
  })

const buildHaskell = (tools: ToolPaths, repoRoot: string): Effect.Effect<RunTimedResult, RuntimeError, RuntimeEnv> =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const pathSvc = yield* Path.Path
    yield* fs.makeDirectory(pathSvc.join(repoRoot, 'haskell', '_build'), { recursive: true }).pipe(Effect.orDie)
    const ghcArgs = [
      '-O2',
      '-Wall',
      '-Werror',
      '-threaded',
      '-rtsopts',
      '-outputdir',
      'haskell/_build',
      '-o',
      'haskell/_build/bench',
      'haskell/Main.hs',
    ]
    if (Predicate.isNotNullish(tools.ghc)) {
      return yield* runTimed(tools.ghc, ghcArgs, { cwd: repoRoot })
    }
    if (Predicate.isNotNullish(tools.nix)) {
      return yield* runTimed(tools.nix, ['develop', '.#ci', '--command', 'ghc', ...ghcArgs], { cwd: repoRoot })
    }
    return yield* new BenchmarkError({ message: 'Neither ghc nor nix is available for haskell-native' })
  })

const buildGo = (tools: ToolPaths, repoRoot: string): Effect.Effect<RunTimedResult, RuntimeError, RuntimeEnv> =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const pathSvc = yield* Path.Path
    const goDir = pathSvc.join(repoRoot, 'go')
    yield* fs.makeDirectory(pathSvc.join(goDir, '_build'), { recursive: true }).pipe(Effect.orDie)
    const buildArgs = ['build', '-trimpath', '-ldflags=-s -w', '-o', '_build/bench', '.']
    if (Predicate.isNotNullish(tools.go)) {
      return yield* runTimed(tools.go, buildArgs, { cwd: goDir })
    }
    if (Predicate.isNotNullish(tools.nix)) {
      return yield* runTimed(tools.nix, ['develop', '.#ci', '--command', 'go', ...buildArgs], { cwd: goDir })
    }
    return yield* new BenchmarkError({ message: 'Neither go nor nix is available for go-native' })
  })

const createNativeTargets = (pathSvc: Path.Path, tools: ToolPaths): RuntimeTargetSpec[] => {
  const root = tools.repoRoot
  const rustBin = pathSvc.join(root, 'rust', 'target', 'release', 'tsukuyomi-bench')
  const goBin = pathSvc.join(root, 'go', '_build', 'bench')
  const hsBin = pathSvc.join(root, 'haskell', '_build', 'bench')
  const cargoBin = tools.cargo ?? 'cargo'
  return [
    {
      id: 'rust-native',
      label: 'Rust (native --release)',
      category: 'native',
      unavailableReason: Predicate.isNullish(tools.cargo) ? 'cargo not found' : undefined,
      artifactPaths: [rustBin],
      buildNeeded: missingFile(rustBin),
      build: runTimed(cargoBin, ['build', '--release', '--manifest-path', pathSvc.join(root, 'rust', 'Cargo.toml')]),
      run: (workloadId) => ({ cmd: rustBin, args: [workloadId], checkLeak: false }),
    },
    {
      id: 'go-native',
      label: 'Go (native -trimpath -ldflags="-s -w")',
      category: 'native',
      unavailableReason:
        Predicate.isNullish(tools.go) && Predicate.isNullish(tools.nix) ? 'go/nix not found' : undefined,
      artifactPaths: [goBin],
      buildNeeded: missingFile(goBin),
      build: buildGo(tools, root),
      run: (workloadId) => ({ cmd: goBin, args: [workloadId], checkLeak: false }),
    },
    {
      id: 'haskell-native',
      label: 'Haskell (GHC -O2)',
      category: 'native',
      unavailableReason:
        Predicate.isNullish(tools.ghc) && Predicate.isNullish(tools.nix) ? 'ghc/nix not found' : undefined,
      artifactPaths: [hsBin],
      buildNeeded: missingFile(hsBin),
      build: buildHaskell(tools, root),
      run: (workloadId) => ({ cmd: hsBin, args: [workloadId, '+RTS', '-N'], checkLeak: false }),
    },
  ]
}

const createMoonBitTargets = (pathSvc: Path.Path, tools: ToolPaths): RuntimeTargetSpec[] => {
  const moonDir = pathSvc.join(tools.repoRoot, 'moonbit')
  const moonMissing = Predicate.isNullish(tools.moon) ? 'moon not found' : undefined
  const moonBin = tools.moon ?? 'moon'
  const nativeBin = pathSvc.join(moonDir, '_build', 'native', 'release', 'build', 'cmd', 'cli', 'cli.exe')
  const wasmBin = pathSvc.join(moonDir, '_build', 'wasm', 'release', 'build', 'cmd', 'exports', 'exports.wasm')
  const wasmGcBin = pathSvc.join(moonDir, '_build', 'wasm-gc', 'release', 'build', 'cmd', 'exports', 'exports.wasm')
  const jsBin = pathSvc.join(moonDir, '_build', 'js', 'release', 'build', 'cmd', 'exports', 'exports.js')
  return [
    {
      id: 'moonbit-native',
      label: 'MoonBit (native --release)',
      category: 'native',
      unavailableReason: moonMissing,
      artifactPaths: [nativeBin],
      buildNeeded: missingFile(nativeBin),
      build: runTimed(moonBin, ['build', '--release', '--target', 'native'], { cwd: moonDir }),
      run: (workloadId) => ({ cmd: nativeBin, args: [workloadId], checkLeak: false }),
    },
    {
      id: 'moonbit-wasm',
      label: 'MoonBit (wasm --release, Node)',
      category: 'wasm',
      unavailableReason: moonMissing,
      artifactPaths: [wasmBin],
      buildNeeded: missingFile(wasmBin),
      build: runTimed(moonBin, ['build', '--release', '--target', 'wasm'], { cwd: moonDir }),
      run: (workloadId) => ({
        cmd: tools.node,
        args: [pathSvc.join(moonDir, 'run-wasm.ts'), wasmBin, workloadId],
        checkLeak: false,
      }),
    },
    {
      id: 'moonbit-wasm-gc',
      label: 'MoonBit (wasm-gc --release, Node)',
      category: 'wasm',
      unavailableReason: moonMissing,
      artifactPaths: [wasmGcBin],
      buildNeeded: missingFile(wasmGcBin),
      build: runTimed(moonBin, ['build', '--release', '--target', 'wasm-gc'], { cwd: moonDir }),
      run: (workloadId) => ({
        cmd: tools.node,
        args: [pathSvc.join(moonDir, 'run-wasm.ts'), wasmGcBin, workloadId],
        checkLeak: false,
      }),
    },
    {
      id: 'moonbit-js',
      label: 'MoonBit (js --release, Node)',
      category: 'js',
      unavailableReason: moonMissing,
      artifactPaths: [jsBin],
      buildNeeded: missingFile(jsBin),
      build: runTimed(moonBin, ['build', '--release', '--target', 'js'], { cwd: moonDir }),
      run: (workloadId) => ({
        cmd: tools.node,
        args: [pathSvc.join(moonDir, 'run-js.ts'), workloadId],
        checkLeak: false,
      }),
    },
  ]
}

const createTsTargets = (pathSvc: Path.Path, tools: ToolPaths): RuntimeTargetSpec[] => {
  const tsDir = pathSvc.join(tools.repoRoot, 'typescript')
  const plainBin = pathSvc.join(tsDir, 'dist', 'plain.js')
  const effectBin = pathSvc.join(tsDir, 'dist', 'effect-bench.js')
  const buildTs = runTimed(tools.tsc, ['-p', pathSvc.join(tsDir, 'tsconfig.json')])
  return [
    {
      id: 'ts-plain',
      label: 'TypeScript (plain, Node)',
      category: 'js',
      sharedBuildKey: 'tsc',
      unavailableReason: undefined,
      artifactPaths: [plainBin],
      buildNeeded: missingFile(plainBin),
      build: buildTs,
      run: (workloadId) => ({ cmd: tools.node, args: [plainBin, workloadId], checkLeak: false }),
    },
    {
      id: 'ts-effect',
      label: 'TypeScript (effect@4.1.5, Node)',
      category: 'js',
      sharedBuildKey: 'tsc',
      unavailableReason: undefined,
      artifactPaths: [effectBin],
      buildNeeded: missingFile(effectBin),
      build: buildTs,
      run: (workloadId) => ({ cmd: tools.node, args: [effectBin, workloadId], checkLeak: false }),
    },
  ]
}

const createTsukuyomiTargets = (pathSvc: Path.Path, tools: ToolPaths): RuntimeTargetSpec[] => {
  const tkyDir = pathSvc.join(tools.repoRoot, 'tsukuyomi')
  const tkyEnv = Predicate.isNotNullish(tools.tkyRoot)
    ? buildTkyEnv({
        pathSvc,
        tkyRoot: tools.tkyRoot,
        nodeBin: tools.node,
        tkyBin: tools.tky,
        wasmOpt: tools.wasmOpt,
        tkyCacheDir: pathSvc.join(tkyDir, '_build', 'cache_runtime'),
      })
    : undefined
  const tkyMissing = Predicate.isNullish(tools.tky) ? 'tky compiler not found' : undefined
  const tkyBin = tools.tky ?? 'tky'
  const cBin = pathSvc.join(tkyDir, '_build', 'tsukuyomi_bench')
  const cDevBin = pathSvc.join(tkyDir, '_build', 'tsukuyomi_bench_c_dev')
  const wasmBin = pathSvc.join(tkyDir, '_build', 'wasm', 'tsukuyomi_bench.wasm')
  const wasmMjs = pathSvc.join(tkyDir, '_build', 'wasm', 'tsukuyomi_bench.mjs')
  const buildWasm = runTimed(tkyBin, ['build', '--target', 'wasm-jspi', '--emit-js', '--release', tkyDir], {
    env: tkyEnv,
  })
  return [
    {
      id: 'tsukuyomi-native-c',
      label: 'Tsukuyomi (native C11 --release)',
      category: 'native',
      unavailableReason: tkyMissing,
      artifactPaths: [cBin],
      buildNeeded: missingFile(cBin),
      build: runTimed(tkyBin, ['build', '--release', '-o', cBin, tkyDir], { env: tkyEnv }),
      run: (workloadId) => ({ cmd: cBin, args: [workloadId], env: tkyEnv, checkLeak: true }),
    },
    {
      id: 'tsukuyomi-native-c-dev',
      label: 'Tsukuyomi (native C11 dev)',
      category: 'native',
      unavailableReason: tkyMissing,
      artifactPaths: [cDevBin],
      buildNeeded: missingFile(cDevBin),
      build: runTimed(tkyBin, ['build', '--backend', 'c', '-o', cDevBin, tkyDir], { env: tkyEnv }),
      run: (workloadId) => ({ cmd: cDevBin, args: [workloadId], env: tkyEnv, checkLeak: true }),
    },
    {
      id: 'tsukuyomi-wasm',
      label: 'Tsukuyomi (wasm-jspi --release, Node)',
      category: 'wasm',
      sharedBuildKey: 'tky-wasm',
      unavailableReason: tkyMissing,
      artifactPaths: [wasmBin, wasmMjs],
      buildNeeded: missingAnyFile([wasmBin, wasmMjs]),
      build: buildWasm,
      run: (workloadId) => ({ cmd: tools.node, args: [wasmMjs, workloadId], env: tkyEnv, checkLeak: true }),
    },
    {
      id: 'tsukuyomi-wasm-js',
      label: 'Tsukuyomi (wasm+JSPI+effect@4.1.5)',
      category: 'wasm',
      sharedBuildKey: 'tky-wasm',
      unavailableReason: tkyMissing,
      artifactPaths: [wasmBin, wasmMjs],
      buildNeeded: missingAnyFile([wasmBin, wasmMjs]),
      build: buildWasm,
      run: (workloadId) => ({
        cmd: tools.node,
        args: [pathSvc.join(tkyDir, 'run-wasm-js.ts'), workloadId],
        env: tkyEnv,
        checkLeak: true,
      }),
    },
  ]
}

const ultraTarget = (): RuntimeTargetSpec => {
  const binary = readEnvVar('ULTRA_BENCH_BIN') ?? ''
  return {
    id: 'ultra-native',
    label: 'Ultra (native)',
    category: 'native',
    unavailableReason: binary.length ? undefined : 'ULTRA_BENCH_BIN is unset',
    artifactPaths: [binary],
    buildNeeded: Effect.succeed(false),
    build: Effect.void,
    run: (workloadId) => ({ cmd: binary, args: [workloadId], checkLeak: false }),
  }
}

const createTargets = (pathSvc: Path.Path, tools: ToolPaths): RuntimeTargetSpec[] => [
  ...createNativeTargets(pathSvc, tools),
  ultraTarget(),
  ...createMoonBitTargets(pathSvc, tools),
  ...createTsTargets(pathSvc, tools),
  ...createTsukuyomiTargets(pathSvc, tools),
]

const runWorkload = Effect.fn('bench.runWorkload')(function* (
  target: RuntimeTargetSpec,
  wl: WorkloadSpec,
  opts: BenchmarkOptions,
) {
  const warmupIndices = Array.range(1, opts.warmup)
  yield* Effect.forEach(warmupIndices, () =>
    Effect.gen(function* () {
      const spec = target.run(wl.id)
      const warm = yield* runTimed(spec.cmd, spec.args, { env: spec.env, checkLeak: spec.checkLeak })
      const got = parseChecksumLine(warm.stdout, wl.key)
      if (got !== wl.expected) {
        yield* Effect.fail(
          new BenchmarkError({
            message: `Warmup checksum mismatch for ${target.id} ${wl.key}: got ${got}, expected ${wl.expected}`,
          }),
        )
      }
    }),
  )
  const iterIndices = Array.range(1, opts.iterations)
  const runs = yield* Effect.forEach(iterIndices, (iter) =>
    Effect.gen(function* () {
      const spec = target.run(wl.id)
      const res = yield* runTimed(spec.cmd, spec.args, { env: spec.env, checkLeak: spec.checkLeak })
      const got = parseChecksumLine(res.stdout, wl.key)
      if (got !== wl.expected) {
        return yield* new BenchmarkError({
          message: `CHECKSUM MISMATCH for ${target.id} ${wl.key} (iter ${iter}): got ${got}, expected ${wl.expected}`,
        })
      }
      return { wallMs: res.wallMs, peakRssBytes: res.peakRssBytes, checksum: got }
    }),
  )
  const samples = Array.map(runs, (item) => item.wallMs)
  const rssValues = Array.filter(
    Array.map(runs, (item) => item.peakRssBytes),
    Predicate.isNotNullish,
  )
  const maxRss = Array.isReadonlyArrayNonEmpty(rssValues) ? Math.max(...rssValues) : undefined
  const checksum = Option.match(Array.head(runs), {
    onNone: () => '',
    onSome: (item) => item.checksum,
  })
  const stats = summarizeMs(samples)
  const rssLabel = Predicate.isNullish(maxRss) ? 'n/a' : `${toMib(maxRss)}MiB`
  yield* Console.log(
    `[runtime] ${target.id} ${wl.key}: median=${stats.median_ms}ms rss=${rssLabel} checksum=${checksum} OK`,
  )
  const result: WorkloadResult = {
    ...stats,
    peak_rss_bytes: maxRss,
    peak_rss_mib: toMib(maxRss),
    checksum,
    verified: checksum === wl.expected,
  }
  return result
})

export const runRuntimeSuite = Effect.fn('bench.runRuntimeSuite')(function* (tools: ToolPaths, opts: BenchmarkOptions) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (opts.rebuild && Predicate.isNotNullish(tools.tky)) {
    const tkyBuildDir = pathSvc.join(tools.repoRoot, 'tsukuyomi', '_build')
    if (yield* fs.exists(tkyBuildDir).pipe(Effect.orElseSucceed(() => false))) {
      yield* fs.remove(tkyBuildDir, { recursive: true }).pipe(Effect.orDie)
    }
  }
  const targets = createTargets(pathSvc, tools)
  const builtShared = yield* Ref.make(new Set<string>())
  const maybeResults = yield* Effect.forEach(targets, (target) =>
    Effect.gen(function* () {
      if (Predicate.isNotNullish(target.unavailableReason)) {
        if (opts.requireAll) {
          return yield* new BenchmarkError({
            message: `Required runtime target ${target.id} is unavailable: ${target.unavailableReason}`,
          })
        }
        yield* Console.log(`[runtime] skip ${target.id} (${target.unavailableReason})`)
        return Option.none<RuntimeTargetResult>()
      }
      const needsBuild = opts.rebuild || (yield* target.buildNeeded)
      const builtSet = yield* Ref.get(builtShared)
      const alreadyBuilt = Predicate.isString(target.sharedBuildKey) && builtSet.has(target.sharedBuildKey)
      if (needsBuild && !alreadyBuilt && target.id !== 'ultra-native') {
        yield* Console.log(`[runtime] building ${target.id}...`)
        yield* target.build
        if (Predicate.isString(target.sharedBuildKey)) {
          const sharedKey = target.sharedBuildKey
          yield* Ref.update(builtShared, (prev) => new Set([...prev, sharedKey]))
        }
      }
      const sizes = yield* Effect.forEach(target.artifactPaths, (artifactPath) =>
        Effect.gen(function* () {
          const sz = yield* fileSize(artifactPath)
          return { key: pathSvc.relative(tools.repoRoot, artifactPath), size: sz }
        }),
      )
      const artifactBytes = Array.reduce(sizes, 0, (acc, item) => acc + item.size)
      const entries = yield* Effect.forEach(WORKLOADS, (wl) =>
        Effect.gen(function* () {
          const wr = yield* runWorkload(target, wl, opts)
          return [wl.key, wr] as const
        }),
      )
      const targetResult: RuntimeTargetResult = {
        id: target.id,
        label: target.label,
        category: target.category,
        artifact_bytes: artifactBytes,
        artifact_kib: toKib(artifactBytes) ?? 0,
        artifact_breakdown: Object.fromEntries(Array.map(sizes, (item) => [item.key, item.size])),
        workloads: Object.fromEntries(entries),
      }
      return Option.some(targetResult)
    }),
  )
  const results = Array.getSomes(maybeResults)
  const totalChecks = results.length * WORKLOADS.length
  const passedChecks = Array.reduce(
    results,
    0,
    (sum, item) => sum + Array.filter(WORKLOADS, (wl) => item.workloads[wl.key]?.verified === true).length,
  )
  yield* Console.log(
    `Verified ${passedChecks}/${totalChecks} runtime checksums across ${results.length} targets with 0 Perceus RC leaks.`,
  )
  return results
})
