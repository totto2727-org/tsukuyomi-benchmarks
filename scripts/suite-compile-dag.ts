import { Array, Console, Effect, FileSystem, Option, Path, Predicate, Schema } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import { fileSize, parseChecksumLine, round2, runTimed, summarizeMs, toKib, toMib } from './exec.ts'
import { TimingsMsSchema } from './schema.ts'
import type { CompilerTargetResult, TimingsMs } from './schema.ts'
import { buildTkyEnv } from './tools.ts'
import type { ToolPaths } from './tools.ts'

const COLD_ITERS = 3
const WARM_ITERS = 5
const EVEN_MOD = 2
const PCT_100 = 100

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
  timingsMs: Schema.optional(TimingsMsSchema),
})
const decodeTkyBuildStats = Schema.decodeEffect(Schema.fromJsonString(TkyBuildStatsSchema))

const parseTkyTimings = Effect.fn('bench.compile.parseTkyTimings')(function* (stdout: string) {
  const candidates = Array.filter(
    Array.map(stdout.split(/\r?\n/u), (line) => line.trim()),
    (line) => line.startsWith('{'),
  )
  const decoded = yield* Effect.forEach(candidates, (line) => Effect.option(decodeTkyBuildStats(line)))
  const found = Option.flatten(Array.findFirst(decoded, Option.isSome))
  return Option.isSome(found) ? found.value : undefined
})

export const runGoCmd = (
  goBin: string | undefined,
  nixBin: string | undefined,
  args: string[],
): { cmd: string; args: string[] } => {
  if (Predicate.isNotNullish(goBin)) {
    return { cmd: goBin, args }
  }
  if (Predicate.isNotNullish(nixBin)) {
    return { cmd: nixBin, args: ['develop', '.#ci', '--command', 'go', ...args] }
  }
  return { cmd: 'go', args }
}

const maxOptional = (values: (number | undefined)[]): number | undefined => {
  const nums = Array.filter(values, Predicate.isNumber)
  return Array.isArrayNonEmpty(nums) ? Math.max(...nums) : undefined
}

const lastDefinedTimings = (items: (TimingsMs | undefined)[]): TimingsMs | undefined => {
  const present = Array.filter(items, Predicate.isNotNullish)
  return Option.getOrUndefined(Array.last(present))
}

export interface TripletOpts {
  label: string
  cmd: string
  args: string[]
  cwd: string
  env?: Record<string, string | undefined> | undefined
  cleanPaths: string[]
  touchFile: string
  touchOriginal: string
  touchMutated: string
  isTky?: boolean | undefined
}

export const measureTriplet = Effect.fn('bench.compile.measureTriplet')(function* (opts: TripletOpts) {
  const fs = yield* FileSystem.FileSystem
  const coldRuns = yield* Effect.forEach(
    Array.makeBy(COLD_ITERS + 1, (idx) => idx),
    () =>
      Effect.gen(function* () {
        yield* Effect.forEach(opts.cleanPaths, (cleanPath) => fs.remove(cleanPath, { recursive: true, force: true }))
        const res = yield* runTimed(opts.cmd, opts.args, { cwd: opts.cwd, env: opts.env })
        const stats = opts.isTky === true ? yield* parseTkyTimings(res.stdout) : undefined
        return { wallMs: res.wallMs, rss: res.peakRssBytes, timings: stats?.timingsMs }
      }),
  )
  const warmRuns = yield* Effect.forEach(
    Array.makeBy(WARM_ITERS + 1, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        yield* fs.writeFileString(opts.touchFile, idx % EVEN_MOD === 0 ? opts.touchMutated : opts.touchOriginal)
        const incRes = yield* runTimed(opts.cmd, opts.args, { cwd: opts.cwd, env: opts.env })
        const hitRes = yield* runTimed(opts.cmd, opts.args, { cwd: opts.cwd, env: opts.env })
        const incSt = opts.isTky === true ? yield* parseTkyTimings(incRes.stdout) : undefined
        const hitSt = opts.isTky === true ? yield* parseTkyTimings(hitRes.stdout) : undefined
        return {
          incMs: incRes.wallMs,
          hitMs: hitRes.wallMs,
          incRss: incRes.peakRssBytes,
          hitRss: hitRes.peakRssBytes,
          incTimings: incSt?.timingsMs,
          hitTimings: hitSt?.timingsMs,
        }
      }),
  )
  yield* fs.writeFileString(opts.touchFile, opts.touchOriginal)
  const coldSlice = coldRuns.slice(1)
  const warmSlice = warmRuns.slice(1)
  const coldMs = summarizeMs(Array.map(coldSlice, (item) => item.wallMs)).median_ms
  const incMs = summarizeMs(Array.map(warmSlice, (item) => item.incMs)).median_ms
  const hitMs = summarizeMs(Array.map(warmSlice, (item) => item.hitMs)).median_ms
  const coldRssBytes = maxOptional(Array.map(coldSlice, (item) => item.rss))
  yield* Console.log(
    `[compile] ${opts.label}: cold=${coldMs}ms (rss=${toMib(coldRssBytes) ?? 'n/a'}MiB) inc=${incMs}ms hit=${hitMs}ms`,
  )
  return {
    coldMs,
    incMs,
    hitMs,
    coldRssBytes,
    incRssBytes: maxOptional(Array.map(warmSlice, (item) => item.incRss)),
    hitRssBytes: maxOptional(Array.map(warmSlice, (item) => item.hitRss)),
    coldTimings: lastDefinedTimings(Array.map(coldSlice, (item) => item.timings)),
    incTimings: lastDefinedTimings(Array.map(warmSlice, (item) => item.incTimings)),
    hitTimings: lastDefinedTimings(Array.map(warmSlice, (item) => item.hitTimings)),
  }
})

export const verifyMoonWasmGcExport = Effect.fn('bench.compile.verifyMoonWasmGc')(function* (
  nodeBin: string,
  wasmPath: string,
  exportName: string,
) {
  const code = [
    'import { readFile } from "node:fs/promises";',
    'const bytes = await readFile(process.argv[1]);',
    'const { instance } = await WebAssembly.instantiate(bytes, { spectest: { print_char: () => {} } });',
    `console.log("val=" + String(instance.exports.${exportName}()));`,
  ].join(' ')
  const res = yield* runTimed(nodeBin, ['--input-type=module', '-e', code, wasmPath])
  return parseChecksumLine(res.stdout, 'val') ?? ''
})

export const verifyTkyWasmJspiDag = Effect.fn('bench.compile.verifyTkyWasmJspiDag')(function* (
  nodeBin: string,
  mjsPath: string,
) {
  const code = [
    'const w = await import(process.argv[1]);',
    'const m = await w.loadModule();',
    'if (m.liveAllocations() !== 0n) throw new Error("leak " + m.liveAllocations());',
  ].join(' ')
  const res = yield* runTimed(nodeBin, ['--input-type=module', '-e', code, mjsPath])
  return parseChecksumLine(res.stdout, 'dag64_checksum') ?? ''
})

interface MeasuredTriplet {
  coldMs: number
  incMs: number
  hitMs: number
  coldRssBytes: number | undefined
  incRssBytes: number | undefined
  hitRssBytes: number | undefined
  coldTimings: TimingsMs | undefined
  incTimings: TimingsMs | undefined
  hitTimings: TimingsMs | undefined
}

export const makeDagTargetResult = (opts: {
  id: string
  label: string
  lang: string
  measured: MeasuredTriplet
  artBytes: number
  cksum0: string
  cksum1: string
}): CompilerTargetResult => ({
  id: opts.id,
  label: opts.label,
  lang: opts.lang,
  cold_ms: opts.measured.coldMs,
  cold_peak_rss_bytes: opts.measured.coldRssBytes,
  cold_peak_rss_mib: toMib(opts.measured.coldRssBytes),
  incremental_leaf_ms: opts.measured.incMs,
  incremental_leaf_peak_rss_bytes: opts.measured.incRssBytes,
  incremental_leaf_peak_rss_mib: toMib(opts.measured.incRssBytes),
  cache_hit_ms: opts.measured.hitMs,
  cache_hit_peak_rss_bytes: opts.measured.hitRssBytes,
  cache_hit_peak_rss_mib: toMib(opts.measured.hitRssBytes),
  cross_worktree_hit_ms: undefined,
  cross_worktree_packages_compiled: undefined,
  cold_timings_ms: opts.measured.coldTimings,
  inc_timings_ms: opts.measured.incTimings,
  hit_timings_ms: opts.measured.hitTimings,
  cross_worktree_timings_ms: undefined,
  artifact_bytes: opts.artBytes,
  artifact_kib: toKib(opts.artBytes) ?? 0,
  artifact_breakdown: { primary: opts.artBytes },
  cache_stats:
    opts.lang === 'tsukuyomi'
      ? { status: 'measured_build_stats', files: 0, bytes: 0, hit_rate: '100%' }
      : { status: 'unsupported', files: 0, bytes: 0, hit_rate: 'n/a' },
  checksum_salt_0: opts.cksum0,
  checksum_salt_1: opts.cksum1,
})

export const buildBottleneckNotes = (targets: CompilerTargetResult[]): string[] => {
  const clTarget = targets.find((item) => item.id === 'tsukuyomi-dag64-cranelift')
  const crelTarget = targets.find((item) => item.id === 'tsukuyomi-dag64-c-release')
  const note1 = Predicate.isNotNullish(clTarget?.cold_timings_ms)
    ? [
        `Cranelift dev 65-pkg cold (${clTarget.cold_ms} ms): frontend=${clTarget.cold_timings_ms.frontend_ms} ms (${round2((clTarget.cold_timings_ms.frontend_ms * PCT_100) / Math.max(1, clTarget.cold_timings_ms.total_ms))}%), mir_opt=${clTarget.cold_timings_ms.mir_opt_ms} ms (${round2((clTarget.cold_timings_ms.mir_opt_ms * PCT_100) / Math.max(1, clTarget.cold_timings_ms.total_ms))}%), codegen_emit=${clTarget.cold_timings_ms.codegen_emit_ms} ms (${round2((clTarget.cold_timings_ms.codegen_emit_ms * PCT_100) / Math.max(1, clTarget.cold_timings_ms.total_ms))}%), link=${clTarget.cold_timings_ms.link_ms} ms.`,
      ]
    : []
  const note2 = Predicate.isNotNullish(clTarget?.inc_timings_ms)
    ? [
        `Cranelift dev 65-pkg 1-leaf inc (${clTarget.incremental_leaf_ms} ms): ${clTarget.inc_timings_ms.packagesCached}/${clTarget.inc_timings_ms.packagesTotal} cached (${clTarget.inc_timings_ms.packagesCompiled} compiled), discover_cache=${clTarget.inc_timings_ms.discover_cache_ms} ms, frontend=${clTarget.inc_timings_ms.frontend_ms} ms, link=${clTarget.inc_timings_ms.link_ms} ms.`,
      ]
    : []
  const note3 = Predicate.isNotNullish(crelTarget?.cold_timings_ms)
    ? [
        `C11 --release 65-pkg cold (${crelTarget.cold_ms} ms): frontend=${crelTarget.cold_timings_ms.frontend_ms} ms (${round2((crelTarget.cold_timings_ms.frontend_ms * PCT_100) / Math.max(1, crelTarget.cold_timings_ms.total_ms))}%), mir_opt=${crelTarget.cold_timings_ms.mir_opt_ms} ms, codegen_emit=${crelTarget.cold_timings_ms.codegen_emit_ms} ms, link=${crelTarget.cold_timings_ms.link_ms} ms.`,
      ]
    : []
  return Array.flatten([note1, note2, note3])
}

interface TkyDagVariant {
  id: string
  label: string
  args: string[]
  isWasm: boolean
  outFile: string
}

const buildTkyDagVariants = (pathSvc: Path.Path, tkyWs: string, workDir: string): TkyDagVariant[] => {
  const clOut = pathSvc.join(workDir, 'tky_dag64_cl')
  const cdevOut = pathSvc.join(workDir, 'tky_dag64_cdev')
  const crelOut = pathSvc.join(workDir, 'tky_dag64_crel')
  const wasmOut = pathSvc.join(tkyWs, '_build', 'wasm', 'dag64.wasm')
  return [
    {
      id: 'tsukuyomi-dag64-cranelift',
      label: 'Tsukuyomi (Cranelift dev)',
      args: ['build', '--backend', 'cranelift', '--build-stats', '-o', clOut, tkyWs],
      isWasm: false,
      outFile: clOut,
    },
    {
      id: 'tsukuyomi-dag64-c-dev',
      label: 'Tsukuyomi (C11 dev)',
      args: ['build', '--build-stats', '-o', cdevOut, tkyWs],
      isWasm: false,
      outFile: cdevOut,
    },
    {
      id: 'tsukuyomi-dag64-c-release',
      label: 'Tsukuyomi (C11 --release)',
      args: ['build', '--release', '--build-stats', '-o', crelOut, tkyWs],
      isWasm: false,
      outFile: crelOut,
    },
    {
      id: 'tsukuyomi-dag64-wasm-dev',
      label: 'Tsukuyomi (wasm-jspi dev)',
      args: ['build', '--target', 'wasm-jspi', '--emit-js', '--build-stats', tkyWs],
      isWasm: true,
      outFile: wasmOut,
    },
    {
      id: 'tsukuyomi-dag64-wasm-release',
      label: 'Tsukuyomi (wasm-jspi --release)',
      args: ['build', '--target', 'wasm-jspi', '--emit-js', '--release', '--build-stats', tkyWs],
      isWasm: true,
      outFile: wasmOut,
    },
  ]
}

const verifyTkySalt = Effect.fn('bench.compile.dag.verifyTkySalt')(function* (opts: {
  tkyMain: string
  src: string
  tkyBin: string
  variant: TkyDagVariant
  repoRoot: string
  tkyEnv: Record<string, string>
  nodeBin: string
  tkyWs: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs.writeFileString(opts.tkyMain, opts.src)
  yield* runTimed(opts.tkyBin, opts.variant.args, { cwd: opts.repoRoot, env: opts.tkyEnv })
  return opts.variant.isWasm
    ? yield* verifyTkyWasmJspiDag(opts.nodeBin, pathSvc.join(opts.tkyWs, '_build', 'wasm', 'dag64.mjs'))
    : (parseChecksumLine((yield* runTimed(opts.variant.outFile, [], { checkLeak: true })).stdout, 'dag64_checksum') ??
        '')
})

export const benchTkyDagVariants = Effect.fn('bench.compile.dag.tky')(function* (opts: {
  tools: ToolPaths
  wsRoot: string
  workDir: string
  genScript: string
  expected0: string
  expected1: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.tools.tky) || Predicate.isNullish(opts.tools.tkyRoot)) {
    return yield* new BenchmarkError({ message: 'Missing tky toolchain' })
  }
  const tkyBin = opts.tools.tky
  const { tkyRoot } = opts.tools
  const tkyWs = pathSvc.join(opts.wsRoot, 'tsukuyomi')
  const tkyMain = pathSvc.join(tkyWs, 'p64_app', 'main.tky')
  const tkyOrig0 = yield* fs.readFileString(tkyMain)
  yield* runTimed(opts.tools.node, [
    opts.genScript,
    '--target',
    'tsukuyomi',
    '--leaf-salt',
    '1',
    '--out-dir',
    opts.wsRoot,
  ])
  const tkySalt1 = yield* fs.readFileString(tkyMain)
  yield* fs.writeFileString(tkyMain, tkyOrig0)

  const variants = buildTkyDagVariants(pathSvc, tkyWs, opts.workDir)
  return yield* Effect.forEach(variants, (variant) =>
    Effect.gen(function* () {
      const isoCache = pathSvc.join(opts.workDir, `cache_${variant.id}`)
      const tkyEnv = buildTkyEnv({
        pathSvc,
        tkyRoot,
        nodeBin: opts.tools.node,
        tkyBin,
        wasmOpt: opts.tools.wasmOpt,
        tkyCacheDir: isoCache,
      })
      const measured = yield* measureTriplet({
        label: `3B ${variant.id}`,
        cmd: tkyBin,
        args: variant.args,
        cwd: opts.tools.repoRoot,
        env: tkyEnv,
        cleanPaths: [isoCache, pathSvc.join(tkyWs, '_build')],
        touchFile: tkyMain,
        touchOriginal: tkyOrig0,
        touchMutated: tkySalt1,
        isTky: true,
      })
      const cksum0 = yield* verifyTkySalt({
        tkyMain,
        src: tkyOrig0,
        tkyBin,
        variant,
        repoRoot: opts.tools.repoRoot,
        tkyEnv,
        nodeBin: opts.tools.node,
        tkyWs,
      })
      const cksum1 = yield* verifyTkySalt({
        tkyMain,
        src: tkySalt1,
        tkyBin,
        variant,
        repoRoot: opts.tools.repoRoot,
        tkyEnv,
        nodeBin: opts.tools.node,
        tkyWs,
      })
      yield* fs.writeFileString(tkyMain, tkyOrig0)
      if (cksum0 !== opts.expected0 || cksum1 !== opts.expected1) {
        return yield* new BenchmarkError({ message: `${variant.id}: checksum mismatch` })
      }
      return makeDagTargetResult({
        id: variant.id,
        label: variant.label,
        lang: 'tsukuyomi',
        measured,
        artBytes: yield* fileSize(variant.outFile),
        cksum0,
        cksum1,
      })
    }),
  )
})
