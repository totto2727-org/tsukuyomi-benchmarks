import { Array, Console, Effect, FileSystem, Option, Path, Predicate, Schema } from 'effect'
import type { ChildProcessSpawner } from 'effect/process'

import type { BenchmarkCommandError } from './benchmark-command-error.ts'
import { BenchmarkError } from './benchmark-error.ts'
import { captureStdout, dirStats, fileSize, parseChecksumLine, runTimed, summarizeMs, toKib, toMib } from './exec.ts'
import type { RunTimedResult } from './exec.ts'
import { EXPECTED_DAG, TimingsMsSchema } from './schema.ts'
import type { BenchmarkOptions, CacheStats, CompilerSuiteResult, CompilerTargetResult, TimingsMs } from './schema.ts'
import { buildTkyEnv } from './tools.ts'
import type { ToolPaths } from './tools.ts'

const TkyBuildStatsSchema = Schema.Struct({
  packages_total: Schema.Number,
  packages_cached: Schema.Number,
  packages_rebuilt: Schema.Number,
  cache_hit_rate: Schema.Number,
  cache_files: Schema.Number,
  cache_bytes: Schema.Number,
  codegen_skipped: Schema.Boolean,
  link_skipped: Schema.Boolean,
  elapsed_ms: Schema.Number,
  timingsMs: Schema.UndefinedOr(TimingsMsSchema),
})
type TkyBuildStats = typeof TkyBuildStatsSchema.Type

const decodeTkyBuildStats = Schema.decodeEffect(Schema.fromJsonString(TkyBuildStatsSchema))

type CompilerEnv = FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
type CompilerError = BenchmarkError | BenchmarkCommandError

const HALF_DIVISOR = 2

interface CompilerSpec {
  group: 'native_vs_native' | 'wasm_vs_wasm'
  id: string
  label: string
  lang: 'moonbit' | 'tsukuyomi'
  unavailableReason: string | undefined
  wsDir: string
  wsWt2Dir?: string | undefined
  wt2ParentDir?: string | undefined
  tkyCacheDir?: string | undefined
  artifactPaths: string[]
  build: Effect.Effect<RunTimedResult, CompilerError, CompilerEnv>
  buildWt2?: Effect.Effect<RunTimedResult, CompilerError, CompilerEnv> | undefined
  verify: (salt: number) => Effect.Effect<string, CompilerError, CompilerEnv>
  verifyWt2?: ((salt: number) => Effect.Effect<string, CompilerError, CompilerEnv>) | undefined
}

interface PhaseSample {
  wallMs: number
  peakRssBytes: number | undefined
  stats: Option.Option<TkyBuildStats>
  checksum: string
}

const probeTkyBuildStats = Effect.fn('bench.probeTkyBuildStats')(function* (tools: ToolPaths) {
  if (Predicate.isNullish(tools.tky)) {
    return false
  }
  const help = yield* captureStdout(tools.tky, ['build', '--help'])
  return help.includes('build-stats')
})

const parseTkyBuildStats = Effect.fn('bench.parseTkyBuildStats')(function* (stdout: string) {
  const candidates = Array.filter(
    Array.map(stdout.split(/\r?\n/u), (line) => line.trim()),
    (line) => line.startsWith('{'),
  )
  const decoded = yield* Effect.forEach(candidates, (line) => Effect.option(decodeTkyBuildStats(line)))
  return Option.flatten(Array.findFirst(decoded, Option.isSome))
})

const generateDag = Effect.fn('bench.generateDag')(function* (opts: {
  tools: ToolPaths
  lang: string
  salt: number
  outDir?: string | undefined
}) {
  const pathSvc = yield* Path.Path
  const extraArgs = Predicate.isNotNullish(opts.outDir) ? ['--out-dir', opts.outDir] : []
  yield* runTimed(opts.tools.node, [
    pathSvc.join(opts.tools.repoRoot, 'compiler_bench', 'generate.ts'),
    '--target',
    opts.lang,
    '--leaf-salt',
    String(opts.salt),
    ...extraArgs,
  ])
})

const verifyStandardDag = (
  id: string,
  salt: number,
  run: Effect.Effect<RunTimedResult, CompilerError, CompilerEnv>,
): Effect.Effect<string, CompilerError, CompilerEnv> =>
  Effect.gen(function* () {
    const expected = EXPECTED_DAG[salt] ?? ''
    const res = yield* run
    const got = parseChecksumLine(res.stdout, 'dag_checksum')
    if (got !== expected) {
      return yield* new BenchmarkError({
        message: `DAG checksum mismatch for ${id} (salt=${salt}): got ${got}, expected ${expected}`,
      })
    }
    return got
  })

const verifyMoonWasmGcDag = (
  nodeBin: string,
  wasmPath: string,
  salt: number,
): Effect.Effect<string, CompilerError, CompilerEnv> =>
  Effect.gen(function* () {
    const expected = EXPECTED_DAG[salt] ?? ''
    const code = [
      'import { readFile } from "node:fs/promises";',
      'const bytes = await readFile(process.argv[1]);',
      'const { instance } = await WebAssembly.instantiate(bytes, { spectest: { print_char: () => {} } });',
      'if (typeof instance.exports._start === "function") instance.exports._start();',
      'console.log("dag_checksum=" + instance.exports.run_dag().toString());',
    ].join(' ')
    const res = yield* runTimed(nodeBin, ['--input-type=module', '-e', code, wasmPath])
    const got = parseChecksumLine(res.stdout, 'dag_checksum')
    if (got !== expected) {
      return yield* new BenchmarkError({
        message: `MoonBit wasm-gc DAG checksum mismatch: got ${got}, expected ${expected}`,
      })
    }
    return got
  })

const createMoonBitCompilerSpecs = (pathSvc: Path.Path, tools: ToolPaths): CompilerSpec[] => {
  const wsMoon = pathSvc.join(tools.repoRoot, 'compiler_bench', 'workspaces', 'moonbit')
  const moonMissing = Predicate.isNullish(tools.moon) ? 'moon not found' : undefined
  const moonrunMissing = Predicate.isNullish(tools.moonrun) ? 'moonrun not found' : undefined
  const moonBin = tools.moon ?? 'moon'
  const moonrunBin = tools.moonrun ?? 'moonrun'
  const moonNativeExe = pathSvc.join(wsMoon, '_build', 'native', 'release', 'build', 'p11_app', 'p11_app.exe')
  const moonWasmExe = pathSvc.join(wsMoon, '_build', 'wasm', 'release', 'build', 'p11_app', 'p11_app.wasm')
  const moonWasmGcExe = pathSvc.join(wsMoon, '_build', 'wasm-gc', 'release', 'build', 'p11_app', 'p11_app.wasm')
  return [
    {
      group: 'native_vs_native',
      id: 'moonbit-native',
      label: 'MoonBit (native --release)',
      lang: 'moonbit',
      unavailableReason: moonMissing,
      wsDir: wsMoon,
      artifactPaths: [moonNativeExe],
      build: runTimed(moonBin, ['build', '--release', '--target', 'native'], { cwd: wsMoon }),
      verify: (salt) => verifyStandardDag('moonbit-native', salt, runTimed(moonNativeExe, [])),
    },
    {
      group: 'wasm_vs_wasm',
      id: 'moonbit-wasm',
      label: 'MoonBit (wasm --release)',
      lang: 'moonbit',
      unavailableReason: moonMissing ?? moonrunMissing,
      wsDir: wsMoon,
      artifactPaths: [moonWasmExe],
      build: runTimed(moonBin, ['build', '--release', '--target', 'wasm'], { cwd: wsMoon }),
      verify: (salt) => verifyStandardDag('moonbit-wasm', salt, runTimed(moonrunBin, [moonWasmExe])),
    },
    {
      group: 'wasm_vs_wasm',
      id: 'moonbit-wasm-gc',
      label: 'MoonBit (wasm-gc --release)',
      lang: 'moonbit',
      unavailableReason: moonMissing,
      wsDir: wsMoon,
      artifactPaths: [moonWasmGcExe],
      build: runTimed(moonBin, ['build', '--release', '--target', 'wasm-gc'], { cwd: wsMoon }),
      verify: (salt) => verifyMoonWasmGcDag(tools.node, moonWasmGcExe, salt),
    },
  ]
}

const makeTkySpec = (opts: {
  pathSvc: Path.Path
  tools: ToolPaths
  group: CompilerSpec['group']
  id: string
  label: string
  tkyHasBuildStats: boolean
  buildArgs: string[]
  isWasm: boolean
}): CompilerSpec => {
  const wsTky = opts.pathSvc.join(opts.tools.repoRoot, 'compiler_bench', 'workspaces', 'tsukuyomi')
  const wt2ParentDir = opts.pathSvc.join(opts.tools.repoRoot, 'compiler_bench', 'workspaces', '_wt2')
  const wsWt2Dir = opts.pathSvc.join(wt2ParentDir, 'tsukuyomi')
  const tkyCacheDir = opts.pathSvc.join(opts.tools.repoRoot, 'compiler_bench', 'workspaces', `_tky_cache_${opts.id}`)
  const tkyEnv = Predicate.isNotNullish(opts.tools.tkyRoot)
    ? buildTkyEnv({
        pathSvc: opts.pathSvc,
        tkyRoot: opts.tools.tkyRoot,
        nodeBin: opts.tools.node,
        tkyBin: opts.tools.tky,
        wasmOpt: opts.tools.wasmOpt,
        tkyCacheDir,
      })
    : undefined
  const statsFlags = opts.tkyHasBuildStats ? ['--build-stats'] : []
  const tkyBin = opts.tools.tky ?? 'tky'
  const artifactPaths = opts.isWasm
    ? [
        opts.pathSvc.join(wsTky, '_build', 'wasm', 'dag_bench.wasm'),
        opts.pathSvc.join(wsTky, '_build', 'wasm', 'dag_bench.mjs'),
      ]
    : [opts.pathSvc.join(wsTky, '_build', 'dag_bench')]
  const verifyIn = (ws: string, salt: number): Effect.Effect<string, CompilerError, CompilerEnv> =>
    opts.isWasm
      ? verifyStandardDag(
          opts.id,
          salt,
          runTimed(opts.tools.node, [opts.pathSvc.join(ws, '_build', 'wasm', 'dag_bench.mjs')], {
            env: tkyEnv,
            checkLeak: true,
          }),
        )
      : verifyStandardDag(
          opts.id,
          salt,
          runTimed(opts.pathSvc.join(ws, '_build', 'dag_bench'), [], { env: tkyEnv, checkLeak: true }),
        )
  return {
    group: opts.group,
    id: opts.id,
    label: opts.label,
    lang: 'tsukuyomi',
    unavailableReason: Predicate.isNullish(opts.tools.tky) ? 'tky compiler not found' : undefined,
    wsDir: wsTky,
    wsWt2Dir,
    wt2ParentDir,
    tkyCacheDir,
    artifactPaths,
    build: runTimed(tkyBin, ['build', ...opts.buildArgs, ...statsFlags, wsTky], { env: tkyEnv }),
    buildWt2: runTimed(tkyBin, ['build', ...opts.buildArgs, ...statsFlags, wsWt2Dir], { env: tkyEnv }),
    verify: (salt) => verifyIn(wsTky, salt),
    verifyWt2: (salt) => verifyIn(wsWt2Dir, salt),
  }
}

const createTkyCompilerSpecs = (pathSvc: Path.Path, tools: ToolPaths, tkyHasBuildStats: boolean): CompilerSpec[] => {
  const defs: { group: CompilerSpec['group']; id: string; label: string; buildArgs: string[]; isWasm: boolean }[] = [
    {
      group: 'native_vs_native',
      id: 'tsukuyomi-native-c-dev',
      label: 'Tsukuyomi (native C11 dev)',
      buildArgs: ['--backend', 'c'],
      isWasm: false,
    },
    {
      group: 'native_vs_native',
      id: 'tsukuyomi-native-c',
      label: 'Tsukuyomi (native C11 --release)',
      buildArgs: ['--backend', 'c', '--release'],
      isWasm: false,
    },
    {
      group: 'wasm_vs_wasm',
      id: 'tsukuyomi-wasm-dev',
      label: 'Tsukuyomi (wasm-jspi dev)',
      buildArgs: ['--target', 'wasm-jspi', '--emit-js'],
      isWasm: true,
    },
    {
      group: 'wasm_vs_wasm',
      id: 'tsukuyomi-wasm',
      label: 'Tsukuyomi (wasm-jspi --emit-js --release)',
      buildArgs: ['--target', 'wasm-jspi', '--emit-js', '--release'],
      isWasm: true,
    },
  ]
  return Array.map(defs, (def) => makeTkySpec({ pathSvc, tools, tkyHasBuildStats, ...def }))
}

const createSpecs = (pathSvc: Path.Path, tools: ToolPaths, tkyHasBuildStats: boolean): CompilerSpec[] => {
  const moonSpecs = createMoonBitCompilerSpecs(pathSvc, tools)
  const tkySpecs = createTkyCompilerSpecs(pathSvc, tools, tkyHasBuildStats)
  return [
    ...Array.filter(moonSpecs, (spec) => spec.group === 'native_vs_native'),
    ...Array.filter(tkySpecs, (spec) => spec.group === 'native_vs_native'),
    ...Array.filter(moonSpecs, (spec) => spec.group === 'wasm_vs_wasm'),
    ...Array.filter(tkySpecs, (spec) => spec.group === 'wasm_vs_wasm'),
  ]
}

const removeDirIfExists = Effect.fn('bench.removeDirIfExists')(function* (dirPath: string | undefined) {
  if (Predicate.isNullish(dirPath)) {
    return
  }
  const fs = yield* FileSystem.FileSystem
  if (yield* fs.exists(dirPath).pipe(Effect.orElseSucceed(() => false))) {
    yield* fs.remove(dirPath, { recursive: true }).pipe(Effect.orDie)
  }
})

const selectMedianSample = (samples: PhaseSample[]): PhaseSample | undefined => {
  if (!Array.isReadonlyArrayNonEmpty(samples)) {
    return undefined
  }
  const sorted = [...samples].toSorted((left, right) => left.wallMs - right.wallMs)
  return sorted[Math.floor(sorted.length / HALF_DIVISOR)]
}

const maxRssOf = (samples: PhaseSample[]): number | undefined => {
  const values = Array.filter(
    Array.map(samples, (item) => item.peakRssBytes),
    Predicate.isNotNullish,
  )
  return Array.isReadonlyArrayNonEmpty(values) ? Math.max(...values) : undefined
}

const timingsOfSample = (sample: PhaseSample | undefined): TimingsMs | undefined => {
  if (Predicate.isNullish(sample) || Option.isNone(sample.stats)) {
    return undefined
  }
  return sample.stats.value.timingsMs
}

const formatCacheStats = (
  lang: CompilerSpec['lang'],
  tkyHasBuildStats: boolean,
  measured: {
    files: number
    bytes: number
    incStats: Option.Option<TkyBuildStats>
    hitStats: Option.Option<TkyBuildStats>
    xwtStats: Option.Option<TkyBuildStats>
  },
): CacheStats => {
  if (lang === 'tsukuyomi' && Option.isSome(measured.incStats) && Option.isSome(measured.hitStats)) {
    const incVal = measured.incStats.value
    const hitVal = measured.hitStats.value
    const incCompiled = incVal.timingsMs?.packagesCompiled ?? incVal.packages_rebuilt
    const hitCompiled = hitVal.timingsMs?.packagesCompiled ?? hitVal.packages_rebuilt
    const xwtPart = Option.isSome(measured.xwtStats)
      ? `, xwt ${measured.xwtStats.value.timingsMs?.packagesCached ?? measured.xwtStats.value.packages_cached}/${measured.xwtStats.value.timingsMs?.packagesTotal ?? measured.xwtStats.value.packages_total} (${measured.xwtStats.value.timingsMs?.packagesCompiled ?? 0} compiled)`
      : ''
    return {
      status: 'measured_build_stats',
      files: measured.files,
      bytes: measured.bytes,
      hit_rate: `inc ${incVal.packages_total - incCompiled}/${incVal.packages_total} (${incCompiled} compiled), hit ${hitVal.packages_total - hitCompiled}/${hitVal.packages_total}${xwtPart}`,
    }
  }
  if (lang === 'tsukuyomi' && !tkyHasBuildStats) {
    return {
      status: 'unsupported',
      reason: 'tky --build-stats not implemented',
      files: measured.files,
      bytes: measured.bytes,
      hit_rate: 'unsupported',
    }
  }
  return {
    status: 'measured_build_dir',
    files: measured.files,
    bytes: measured.bytes,
    hit_rate: 'unsupported',
  }
}

const parseStatsIfEnabled = Effect.fn('bench.parseStatsIfEnabled')(function* (
  spec: CompilerSpec,
  tkyHasBuildStats: boolean,
  stdout: string,
) {
  return spec.lang === 'tsukuyomi' && tkyHasBuildStats ? yield* parseTkyBuildStats(stdout) : Option.none()
})

const runCrossWorktreeStep = Effect.fn('bench.runCrossWorktreeStep')(function* (
  tools: ToolPaths,
  spec: CompilerSpec,
  tkyHasBuildStats: boolean,
): Effect.fn.Return<PhaseSample | undefined, CompilerError, CompilerEnv> {
  if (
    spec.lang !== 'tsukuyomi' ||
    Predicate.isNullish(spec.wt2ParentDir) ||
    Predicate.isNullish(spec.wsWt2Dir) ||
    Predicate.isNullish(spec.buildWt2) ||
    Predicate.isNullish(spec.verifyWt2)
  ) {
    return undefined
  }
  const pathSvc = yield* Path.Path
  yield* generateDag({ tools, lang: spec.lang, salt: 1, outDir: spec.wt2ParentDir })
  yield* removeDirIfExists(pathSvc.join(spec.wsWt2Dir, '_build'))
  const xwtRes = yield* spec.buildWt2
  const xwtChecksum = yield* spec.verifyWt2(1)
  const xwtStats = yield* parseStatsIfEnabled(spec, tkyHasBuildStats, xwtRes.stdout)
  if (Option.isSome(xwtStats)) {
    if (xwtStats.value.packages_rebuilt !== 0) {
      return yield* new BenchmarkError({
        message: `Cross-worktree cache miss for ${spec.id}: expected 0 packages_rebuilt, got ${xwtStats.value.packages_rebuilt}`,
      })
    }
    if (spec.id.endsWith('-dev') && Predicate.isNotNullish(xwtStats.value.timingsMs)) {
      const compiled = xwtStats.value.timingsMs.packagesCompiled
      if (compiled !== 0) {
        return yield* new BenchmarkError({
          message: `Cross-worktree cache miss for ${spec.id}: expected 0 packages compiled, got ${compiled}`,
        })
      }
    }
  }
  return { wallMs: xwtRes.wallMs, peakRssBytes: xwtRes.peakRssBytes, stats: xwtStats, checksum: xwtChecksum }
})

const runOneIteration = Effect.fn('bench.runCompilerIteration')(function* (
  tools: ToolPaths,
  spec: CompilerSpec,
  tkyHasBuildStats: boolean,
) {
  const pathSvc = yield* Path.Path
  yield* generateDag({ tools, lang: spec.lang, salt: 0 })
  yield* removeDirIfExists(pathSvc.join(spec.wsDir, '_build'))
  yield* removeDirIfExists(spec.tkyCacheDir)

  const coldRes = yield* spec.build
  const coldChecksum = yield* spec.verify(0)
  const coldStats = yield* parseStatsIfEnabled(spec, tkyHasBuildStats, coldRes.stdout)

  yield* generateDag({ tools, lang: spec.lang, salt: 1 })
  const incRes = yield* spec.build
  const incChecksum = yield* spec.verify(1)
  const incStats = yield* parseStatsIfEnabled(spec, tkyHasBuildStats, incRes.stdout)

  const hitRes = yield* spec.build
  const hitChecksum = yield* spec.verify(1)
  const hitStats = yield* parseStatsIfEnabled(spec, tkyHasBuildStats, hitRes.stdout)
  const xwt = yield* runCrossWorktreeStep(tools, spec, tkyHasBuildStats)

  return {
    cold: { wallMs: coldRes.wallMs, peakRssBytes: coldRes.peakRssBytes, stats: coldStats, checksum: coldChecksum },
    inc: { wallMs: incRes.wallMs, peakRssBytes: incRes.peakRssBytes, stats: incStats, checksum: incChecksum },
    hit: { wallMs: hitRes.wallMs, peakRssBytes: hitRes.peakRssBytes, stats: hitStats, checksum: hitChecksum },
    xwt,
  }
})

interface IterationRecord {
  cold: PhaseSample
  inc: PhaseSample
  hit: PhaseSample
  xwt: PhaseSample | undefined
}

const buildCompilerTargetResult = (opts: {
  spec: CompilerSpec
  iterList: IterationRecord[]
  sizes: { key: string; size: number }[]
  cacheFiles: number
  cacheBytes: number
  tkyHasBuildStats: boolean
}): CompilerTargetResult => {
  const coldSamples = Array.map(opts.iterList, (item) => item.cold)
  const incSamples = Array.map(opts.iterList, (item) => item.inc)
  const hitSamples = Array.map(opts.iterList, (item) => item.hit)
  const xwtSamples = Array.filter(
    Array.map(opts.iterList, (item) => item.xwt),
    Predicate.isNotNullish,
  )
  const coldMed = selectMedianSample(coldSamples)
  const incMed = selectMedianSample(incSamples)
  const hitMed = selectMedianSample(hitSamples)
  const xwtMed = selectMedianSample(xwtSamples)
  const coldSummary = summarizeMs(Array.map(coldSamples, (item) => item.wallMs))
  const incSummary = summarizeMs(Array.map(incSamples, (item) => item.wallMs))
  const hitSummary = summarizeMs(Array.map(hitSamples, (item) => item.wallMs))
  const xwtSummary = Array.isReadonlyArrayNonEmpty(xwtSamples)
    ? summarizeMs(Array.map(xwtSamples, (item) => item.wallMs))
    : undefined
  const artifactBytes = Array.reduce(opts.sizes, 0, (acc, item) => acc + item.size)
  const cacheStats = formatCacheStats(opts.spec.lang, opts.tkyHasBuildStats, {
    files: opts.cacheFiles,
    bytes: opts.cacheBytes,
    incStats: incMed?.stats ?? Option.none(),
    hitStats: hitMed?.stats ?? Option.none(),
    xwtStats: xwtMed?.stats ?? Option.none(),
  })
  return {
    id: opts.spec.id,
    label: opts.spec.label,
    lang: opts.spec.lang,
    cold_ms: coldSummary.median_ms,
    cold_peak_rss_bytes: maxRssOf(coldSamples),
    cold_peak_rss_mib: toMib(maxRssOf(coldSamples)),
    incremental_leaf_ms: incSummary.median_ms,
    incremental_leaf_peak_rss_bytes: maxRssOf(incSamples),
    incremental_leaf_peak_rss_mib: toMib(maxRssOf(incSamples)),
    cache_hit_ms: hitSummary.median_ms,
    cache_hit_peak_rss_bytes: maxRssOf(hitSamples),
    cache_hit_peak_rss_mib: toMib(maxRssOf(hitSamples)),
    cross_worktree_hit_ms: xwtSummary?.median_ms,
    cross_worktree_packages_compiled: timingsOfSample(xwtMed)?.packagesCompiled,
    cold_timings_ms: timingsOfSample(coldMed),
    inc_timings_ms: timingsOfSample(incMed),
    hit_timings_ms: timingsOfSample(hitMed),
    cross_worktree_timings_ms: timingsOfSample(xwtMed),
    artifact_bytes: artifactBytes,
    artifact_kib: toKib(artifactBytes) ?? 0,
    artifact_breakdown: Object.fromEntries(Array.map(opts.sizes, (item) => [item.key, item.size])),
    cache_stats: cacheStats,
    checksum_salt_0: coldMed?.checksum ?? '',
    checksum_salt_1: incMed?.checksum ?? '',
  }
}

const runOneSpec = Effect.fn('bench.runCompilerSpec')(function* (
  tools: ToolPaths,
  spec: CompilerSpec,
  cfg: { tkyHasBuildStats: boolean; iterations: number },
) {
  const pathSvc = yield* Path.Path
  const xwtTag = spec.lang === 'tsukuyomi' ? ' -> cross-wt-hit' : ''
  yield* Console.log(
    `[compiler] ${spec.group} :: ${spec.id} (${cfg.iterations}x cold -> leaf-inc -> cache-hit${xwtTag})...`,
  )
  const iterList = yield* Effect.forEach(Array.range(1, cfg.iterations), () =>
    runOneIteration(tools, spec, cfg.tkyHasBuildStats),
  )
  const buildDirInfo = yield* dirStats(pathSvc.join(spec.wsDir, '_build'))
  const globalCacheInfo = Predicate.isNotNullish(spec.tkyCacheDir)
    ? yield* dirStats(spec.tkyCacheDir)
    : { files: 0, bytes: 0 }
  const sizes = yield* Effect.forEach(spec.artifactPaths, (artifactPath) =>
    Effect.map(fileSize(artifactPath), (size) => ({ key: pathSvc.relative(tools.repoRoot, artifactPath), size })),
  )
  const result = buildCompilerTargetResult({
    spec,
    iterList,
    sizes,
    cacheFiles: buildDirInfo.files + globalCacheInfo.files,
    cacheBytes: buildDirInfo.bytes + globalCacheInfo.bytes,
    tkyHasBuildStats: cfg.tkyHasBuildStats,
  })
  yield* removeDirIfExists(spec.tkyCacheDir)
  yield* removeDirIfExists(spec.wt2ParentDir)
  const xwtLog = Predicate.isNotNullish(result.cross_worktree_hit_ms) ? ` xwt=${result.cross_worktree_hit_ms}ms` : ''
  yield* Console.log(
    `[compiler] ${spec.id}: cold=${result.cold_ms}ms inc=${result.incremental_leaf_ms}ms hit=${result.cache_hit_ms}ms${xwtLog} art=${result.artifact_kib}KiB`,
  )
  return result
})

export const runCompilerSuite = Effect.fn('bench.runCompilerSuite')(function* (
  tools: ToolPaths,
  opts: BenchmarkOptions,
) {
  const pathSvc = yield* Path.Path
  const tkyHasBuildStats = yield* probeTkyBuildStats(tools)
  const specs = createSpecs(pathSvc, tools, tkyHasBuildStats)
  const entries = yield* Effect.forEach(specs, (spec) =>
    Effect.gen(function* () {
      if (Predicate.isNotNullish(spec.unavailableReason)) {
        if (opts.requireAll) {
          return yield* new BenchmarkError({
            message: `Required compiler target ${spec.id} is unavailable: ${spec.unavailableReason}`,
          })
        }
        yield* Console.log(`[compiler] skip ${spec.id} (${spec.unavailableReason})`)
        return Option.none<{ group: CompilerSpec['group']; result: CompilerTargetResult }>()
      }
      const res = yield* runOneSpec(tools, spec, { tkyHasBuildStats, iterations: opts.iterations })
      return Option.some({ group: spec.group, result: res })
    }),
  )
  const completed = Array.getSomes(entries)
  if (Array.isReadonlyArrayNonEmpty(completed)) {
    yield* generateDag({ tools, lang: 'both', salt: 0 })
  }
  const summary: CompilerSuiteResult = {
    native_vs_native: Array.map(
      Array.filter(completed, (item) => item.group === 'native_vs_native'),
      (item) => item.result,
    ),
    wasm_vs_wasm: Array.map(
      Array.filter(completed, (item) => item.group === 'wasm_vs_wasm'),
      (item) => item.result,
    ),
  }
  return summary
})
