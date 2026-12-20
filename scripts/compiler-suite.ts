import { Array, Console, Effect, FileSystem, Option, Path, Predicate, Schema } from 'effect'
import type { ChildProcessSpawner } from 'effect/process'

import type { BenchmarkCommandError } from './benchmark-command-error.ts'
import { BenchmarkError } from './benchmark-error.ts'
import { captureStdout, dirStats, fileSize, parseChecksumLine, round2, runTimed, toKib, toMib } from './exec.ts'
import type { RunTimedResult } from './exec.ts'
import { EXPECTED_DAG } from './schema.ts'
import type { BenchmarkOptions, CacheStats, CompilerSuiteResult, CompilerTargetResult } from './schema.ts'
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
})
type TkyBuildStats = typeof TkyBuildStatsSchema.Type

const decodeTkyBuildStats = Schema.decodeEffect(Schema.fromJsonString(TkyBuildStatsSchema))

type CompilerEnv = FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
type CompilerError = BenchmarkError | BenchmarkCommandError

interface CompilerSpec {
  group: 'native_vs_native' | 'wasm_vs_wasm'
  id: string
  label: string
  lang: 'moonbit' | 'tsukuyomi'
  unavailableReason: string | undefined
  wsDir: string
  artifactPaths: string[]
  build: Effect.Effect<RunTimedResult, CompilerError, CompilerEnv>
  verify: (salt: number) => Effect.Effect<string, CompilerError, CompilerEnv>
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

const generateDag = Effect.fn('bench.generateDag')(function* (tools: ToolPaths, lang: string, salt: number) {
  const pathSvc = yield* Path.Path
  yield* runTimed(tools.node, [
    pathSvc.join(tools.repoRoot, 'compiler_bench', 'generate.ts'),
    '--target',
    lang,
    '--leaf-salt',
    String(salt),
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

const createTkyCompilerSpecs = (pathSvc: Path.Path, tools: ToolPaths, tkyHasBuildStats: boolean): CompilerSpec[] => {
  const wsTky = pathSvc.join(tools.repoRoot, 'compiler_bench', 'workspaces', 'tsukuyomi')
  const tkyEnv = Predicate.isNotNullish(tools.tkyRoot)
    ? buildTkyEnv({
        pathSvc,
        tkyRoot: tools.tkyRoot,
        nodeBin: tools.node,
        tkyBin: tools.tky,
        wasmOpt: tools.wasmOpt,
      })
    : undefined
  const statsFlags = tkyHasBuildStats ? ['--build-stats'] : []
  const tkyMissing = Predicate.isNullish(tools.tky) ? 'tky compiler not found' : undefined
  const tkyBin = tools.tky ?? 'tky'
  const tkyCExe = pathSvc.join(wsTky, '_build', 'dag_bench')
  const tkyClExe = pathSvc.join(wsTky, '_build', 'dag_bench_cranelift')
  const tkyWasmPath = pathSvc.join(wsTky, '_build', 'wasm', 'dag_bench.wasm')
  const tkyMjsPath = pathSvc.join(wsTky, '_build', 'wasm', 'dag_bench.mjs')
  return [
    {
      group: 'native_vs_native',
      id: 'tsukuyomi-native-c',
      label: 'Tsukuyomi (native C11 --release)',
      lang: 'tsukuyomi',
      unavailableReason: tkyMissing,
      wsDir: wsTky,
      artifactPaths: [tkyCExe],
      build: runTimed(tkyBin, ['build', '--release', '-o', tkyCExe, ...statsFlags, wsTky], { env: tkyEnv }),
      verify: (salt) =>
        verifyStandardDag('tsukuyomi-native-c', salt, runTimed(tkyCExe, [], { env: tkyEnv, checkLeak: true })),
    },
    {
      group: 'native_vs_native',
      id: 'tsukuyomi-native-cranelift',
      label: 'Tsukuyomi (native Cranelift)',
      lang: 'tsukuyomi',
      unavailableReason: tkyMissing,
      wsDir: wsTky,
      artifactPaths: [tkyClExe],
      build: runTimed(tkyBin, ['build', '--backend', 'cranelift', '-o', tkyClExe, ...statsFlags, wsTky], {
        env: tkyEnv,
      }),
      verify: (salt) =>
        verifyStandardDag('tsukuyomi-native-cranelift', salt, runTimed(tkyClExe, [], { env: tkyEnv, checkLeak: true })),
    },
    {
      group: 'wasm_vs_wasm',
      id: 'tsukuyomi-wasm',
      label: 'Tsukuyomi (wasm-jspi --emit-js --release)',
      lang: 'tsukuyomi',
      unavailableReason: tkyMissing,
      wsDir: wsTky,
      artifactPaths: [tkyWasmPath, tkyMjsPath],
      build: runTimed(tkyBin, ['build', '--target', 'wasm-jspi', '--emit-js', '--release', ...statsFlags, wsTky], {
        env: tkyEnv,
      }),
      verify: (salt) =>
        verifyStandardDag('tsukuyomi-wasm', salt, runTimed(tools.node, [tkyMjsPath], { env: tkyEnv, checkLeak: true })),
    },
  ]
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

const formatCacheStats = (
  lang: CompilerSpec['lang'],
  tkyHasBuildStats: boolean,
  measured: {
    files: number
    bytes: number
    incStats: Option.Option<TkyBuildStats>
    hitStats: Option.Option<TkyBuildStats>
  },
): CacheStats => {
  if (lang === 'tsukuyomi' && Option.isSome(measured.incStats) && Option.isSome(measured.hitStats)) {
    const incVal = measured.incStats.value
    const hitVal = measured.hitStats.value
    return {
      status: 'measured_build_stats',
      files: measured.files,
      bytes: measured.bytes,
      hit_rate: `inc ${incVal.packages_cached}/${incVal.packages_total} (${incVal.cache_hit_rate}), hit ${hitVal.packages_cached}/${hitVal.packages_total} (${hitVal.cache_hit_rate})`,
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

const collectSpecCacheStats = Effect.fn('bench.collectSpecCacheStats')(function* (
  spec: CompilerSpec,
  tkyHasBuildStats: boolean,
  outputs: { buildDir: string; incStdout: string; hitStdout: string },
) {
  const buildDirInfo = yield* dirStats(outputs.buildDir)
  const incStats =
    spec.lang === 'tsukuyomi' && tkyHasBuildStats ? yield* parseTkyBuildStats(outputs.incStdout) : Option.none()
  const hitStats =
    spec.lang === 'tsukuyomi' && tkyHasBuildStats ? yield* parseTkyBuildStats(outputs.hitStdout) : Option.none()
  return formatCacheStats(spec.lang, tkyHasBuildStats, {
    files: buildDirInfo.files,
    bytes: buildDirInfo.bytes,
    incStats,
    hitStats,
  })
})

const runOneSpec = Effect.fn('bench.runCompilerSpec')(function* (
  tools: ToolPaths,
  spec: CompilerSpec,
  tkyHasBuildStats: boolean,
) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* Console.log(`[compiler] ${spec.group} :: ${spec.id} (cold -> leaf-inc -> cache-hit)...`)
  yield* generateDag(tools, spec.lang, 0)
  const buildDir = pathSvc.join(spec.wsDir, '_build')
  if (yield* fs.exists(buildDir).pipe(Effect.orElseSucceed(() => false))) {
    yield* fs.remove(buildDir, { recursive: true }).pipe(Effect.orDie)
  }
  const cold = yield* spec.build
  const coldChecksum = yield* spec.verify(0)
  const sizes = yield* Effect.forEach(spec.artifactPaths, (artifactPath) =>
    Effect.gen(function* () {
      const sz = yield* fileSize(artifactPath)
      return { key: pathSvc.relative(tools.repoRoot, artifactPath), size: sz }
    }),
  )
  const artifactBytes = Array.reduce(sizes, 0, (acc, item) => acc + item.size)
  yield* generateDag(tools, spec.lang, 1)
  const inc = yield* spec.build
  const incChecksum = yield* spec.verify(1)
  const hit = yield* spec.build
  const cacheStats = yield* collectSpecCacheStats(spec, tkyHasBuildStats, {
    buildDir,
    incStdout: inc.stdout,
    hitStdout: hit.stdout,
  })
  yield* Console.log(
    `[compiler] ${spec.id}: cold=${round2(cold.wallMs)}ms inc=${round2(inc.wallMs)}ms hit=${round2(hit.wallMs)}ms art=${toKib(artifactBytes)}KiB`,
  )
  const result: CompilerTargetResult = {
    id: spec.id,
    label: spec.label,
    lang: spec.lang,
    cold_ms: round2(cold.wallMs),
    cold_peak_rss_bytes: cold.peakRssBytes,
    cold_peak_rss_mib: toMib(cold.peakRssBytes),
    incremental_leaf_ms: round2(inc.wallMs),
    incremental_leaf_peak_rss_bytes: inc.peakRssBytes,
    incremental_leaf_peak_rss_mib: toMib(inc.peakRssBytes),
    cache_hit_ms: round2(hit.wallMs),
    cache_hit_peak_rss_bytes: hit.peakRssBytes,
    cache_hit_peak_rss_mib: toMib(hit.peakRssBytes),
    artifact_bytes: artifactBytes,
    artifact_kib: toKib(artifactBytes) ?? 0,
    artifact_breakdown: Object.fromEntries(Array.map(sizes, (item) => [item.key, item.size])),
    cache_stats: cacheStats,
    checksum_salt_0: coldChecksum,
    checksum_salt_1: incChecksum,
  }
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
      const res = yield* runOneSpec(tools, spec, tkyHasBuildStats)
      return Option.some({ group: spec.group, result: res })
    }),
  )
  const completed = Array.getSomes(entries)
  if (Array.isReadonlyArrayNonEmpty(completed)) {
    yield* generateDag(tools, 'both', 0)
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
