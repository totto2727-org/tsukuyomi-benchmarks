import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Option, Path, Predicate, Schema } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import { fileSize, round2, runTimed, summarizeMs, toKib, toMib } from './exec.ts'
import { BenchmarkReportSchema } from './schema.ts'
import type { PokedexSuiteResult, PokedexTargetResult } from './schema.ts'
import { buildTkyEnv, resolveTools } from './tools.ts'

const ITERATIONS = 5
const WARMUP = 1
const BUILD_COLD_ITERS = 3
const BUILD_WARM_ITERS = 5
const EVEN_MOD = 2
const MS_PER_SEC = 1000
const EXPECTED_CHECKSUM = '6328830141'
const NSH_REF = 'tag v0.6.0'
const NSH_SHA = '554163758e30d2f62f814096a6327937dcb4fe49'
const DATASET_ITEMS = 151
const JSON_INDENT = 2
const DECIMALS_FOUR = 4

const decodeReport = Schema.decodeEffect(Schema.fromJsonString(BenchmarkReportSchema))

const parseKvLine = (line: string): Option.Option<[string, string]> => {
  const idx = line.indexOf('=')
  return idx > 0
    ? Option.some<[string, string]>([line.slice(0, idx).trim(), line.slice(idx + 1).trim()])
    : Option.none<[string, string]>()
}

const parseKv = (stdout: string): Record<string, string> => {
  const entries = Array.getSomes(Array.map(stdout.split(/\r?\n/u), parseKvLine))
  return Object.fromEntries(entries)
}

const round4 = (val: number): number => Number(val.toFixed(DECIMALS_FOUR))

interface BuildTripletOpts {
  label: string
  cmd: string
  args: string[]
  cwd: string
  env?: Record<string, string | undefined> | undefined
  cleanPaths: string[]
  touchFile: string
  touchOriginal: string
  touchMutated: string
}

const measureBuildTriplet = Effect.fn('bench.pokedex.measureBuildTriplet')(function* (opts: BuildTripletOpts) {
  const fs = yield* FileSystem.FileSystem
  const coldRuns = yield* Effect.forEach(
    Array.makeBy(BUILD_COLD_ITERS + 1, (idx) => idx),
    () =>
      Effect.gen(function* () {
        yield* Effect.forEach(opts.cleanPaths, (cleanPath) => fs.remove(cleanPath, { recursive: true, force: true }))
        return yield* runTimed(opts.cmd, opts.args, { cwd: opts.cwd, env: opts.env })
      }),
  )
  const warmRuns = yield* Effect.forEach(
    Array.makeBy(BUILD_WARM_ITERS + 1, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        yield* fs.writeFileString(opts.touchFile, idx % EVEN_MOD === 0 ? opts.touchMutated : opts.touchOriginal)
        const incRes = yield* runTimed(opts.cmd, opts.args, { cwd: opts.cwd, env: opts.env })
        const hitRes = yield* runTimed(opts.cmd, opts.args, { cwd: opts.cwd, env: opts.env })
        return { incMs: incRes.wallMs, hitMs: hitRes.wallMs }
      }),
  )
  yield* fs.writeFileString(opts.touchFile, opts.touchOriginal)
  const coldMs = summarizeMs(Array.map(coldRuns.slice(1), (item) => item.wallMs)).median_ms
  const incMs = summarizeMs(Array.map(warmRuns.slice(1), (item) => item.incMs)).median_ms
  const hitMs = summarizeMs(Array.map(warmRuns.slice(1), (item) => item.hitMs)).median_ms
  yield* Console.log(`[pokedex] build ${opts.label}: cold=${coldMs}ms inc=${incMs}ms hit=${hitMs}ms`)
  return { coldMs, incMs, hitMs }
})

const extractRuntimeSample = (
  kv: Record<string, string>,
  mode: 'tky' | 'nsh',
): { init: number; search: number; typeFlt: number; detail: number } => {
  if (mode === 'tky') {
    const initTotal = Number(kv['initial_render_total_ms'] ?? '0')
    const initIters = Math.max(1, Number(kv['initial_render_iters'] ?? '1'))
    const ops = Math.max(1, Number(kv['ops'] ?? '1'))
    return {
      init: initTotal / initIters,
      search: Number(kv['search_filter_total_ms'] ?? '0') / ops,
      typeFlt: Number(kv['type_filter_total_ms'] ?? '0') / ops,
      detail: Number(kv['detail_switch_total_ms'] ?? '0') / ops,
    }
  }
  return {
    init: Number(kv['initial_render_ms'] ?? '0'),
    search: Number(kv['search_filter_ms'] ?? '0'),
    typeFlt: Number(kv['type_filter_ms'] ?? '0'),
    detail: Number(kv['detail_switch_ms'] ?? '0'),
  }
}

const measureRuntime = Effect.fn('bench.pokedex.measureRuntime')(function* (opts: {
  id: string
  cmd: string
  args: string[]
  cwd: string
  checkLeak?: boolean | undefined
  mode: 'tky' | 'nsh'
}) {
  yield* Effect.forEach(
    Array.makeBy(WARMUP, (idx) => idx),
    () => runTimed(opts.cmd, opts.args, { cwd: opts.cwd, checkLeak: opts.checkLeak }),
  )
  const runs = yield* Effect.forEach(
    Array.makeBy(ITERATIONS, (idx) => idx),
    () =>
      Effect.gen(function* () {
        const res = yield* runTimed(opts.cmd, opts.args, { cwd: opts.cwd, checkLeak: opts.checkLeak })
        const kv = parseKv(res.stdout)
        if (kv['pokedex_checksum'] !== EXPECTED_CHECKSUM) {
          return yield* new BenchmarkError({ message: `${opts.id}: checksum mismatch` })
        }
        return { sample: extractRuntimeSample(kv, opts.mode), rss: res.peakRssBytes }
      }),
  )
  const initMs = round4(summarizeMs(Array.map(runs, (item) => item.sample.init)).median_ms)
  const searchMs = round4(summarizeMs(Array.map(runs, (item) => item.sample.search)).median_ms)
  const typeMs = round4(summarizeMs(Array.map(runs, (item) => item.sample.typeFlt)).median_ms)
  const detailMs = round4(summarizeMs(Array.map(runs, (item) => item.sample.detail)).median_ms)
  const rssVals = Array.filter(
    Array.map(runs, (item) => item.rss),
    Predicate.isNumber,
  )
  const rssMib = toMib(Array.isArrayNonEmpty(rssVals) ? Math.max(...rssVals) : undefined)
  yield* Console.log(
    `[pokedex] runtime ${opts.id}: init=${initMs}ms search=${searchMs}ms type=${typeMs}ms detail=${detailMs}ms rss=${rssMib ?? 'n/a'}MiB checksum=${EXPECTED_CHECKSUM} OK`,
  )
  return {
    initMs,
    searchMs,
    searchOps: searchMs > 0 ? round2(MS_PER_SEC / searchMs) : 0,
    typeMs,
    typeOps: typeMs > 0 ? round2(MS_PER_SEC / typeMs) : 0,
    detailMs,
    detailOps: detailMs > 0 ? round2(MS_PER_SEC / detailMs) : 0,
    rssMib,
  }
})

const measureTkyBuilds = Effect.fn('bench.pokedex.measureTkyBuilds')(function* (repoRoot: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const tools = yield* resolveTools(repoRoot)
  if (Predicate.isNullish(tools.tky) || Predicate.isNullish(tools.tkyRoot) || Predicate.isNullish(tools.cargo)) {
    return yield* new BenchmarkError({ message: 'Missing tky or cargo toolchain' })
  }
  const tkyDir = pathSvc.join(repoRoot, 'pokedex_bench', 'tky_app')
  const tkyMain = pathSvc.join(tkyDir, 'main.tky')
  const tkyOrig = yield* fs.readFileString(tkyMain)
  const isoCache = pathSvc.join(repoRoot, '_build', 'pokedex_tky_cache')
  const tkyEnv = buildTkyEnv({
    pathSvc,
    tkyRoot: tools.tkyRoot,
    nodeBin: tools.node,
    tkyBin: tools.tky,
    wasmOpt: tools.wasmOpt,
    tkyCacheDir: isoCache,
  })
  const outNative = pathSvc.join(repoRoot, '_build', 'pokedex', 'pokedex_tky')
  const outNativeDev = pathSvc.join(repoRoot, '_build', 'pokedex', 'pokedex_tky_dev')
  yield* fs.makeDirectory(pathSvc.join(repoRoot, '_build', 'pokedex'), { recursive: true })
  const cleanPaths = [isoCache, pathSvc.join(tkyDir, '_build')]
  const tkyNatDev = yield* measureBuildTriplet({
    label: 'tsukuyomi-native-dev',
    cmd: tools.tky,
    args: ['build', '--backend', 'cranelift', '-o', outNativeDev, tkyDir],
    cwd: repoRoot,
    env: tkyEnv,
    cleanPaths,
    touchFile: tkyMain,
    touchOriginal: tkyOrig,
    touchMutated: `${tkyOrig}\n-- touch\n`,
  })
  const tkyNatRel = yield* measureBuildTriplet({
    label: 'tsukuyomi-native-release',
    cmd: tools.tky,
    args: ['build', '--release', '-o', outNative, tkyDir],
    cwd: repoRoot,
    env: tkyEnv,
    cleanPaths,
    touchFile: tkyMain,
    touchOriginal: tkyOrig,
    touchMutated: `${tkyOrig}\n-- touch\n`,
  })
  const tkyWasmDev = yield* measureBuildTriplet({
    label: 'tsukuyomi-wasm-dev',
    cmd: tools.tky,
    args: ['build', '--target', 'wasm-jspi', '--emit-js', tkyDir],
    cwd: repoRoot,
    env: tkyEnv,
    cleanPaths,
    touchFile: tkyMain,
    touchOriginal: tkyOrig,
    touchMutated: `${tkyOrig}\n-- touch\n`,
  })
  const tkyWasmRel = yield* measureBuildTriplet({
    label: 'tsukuyomi-wasm-release',
    cmd: tools.tky,
    args: ['build', '--target', 'wasm-jspi', '--emit-js', '--release', tkyDir],
    cwd: repoRoot,
    env: tkyEnv,
    cleanPaths,
    touchFile: tkyMain,
    touchOriginal: tkyOrig,
    touchMutated: `${tkyOrig}\n-- touch\n`,
  })
  return { tools, tkyDir, outNative, tkyNatDev, tkyNatRel, tkyWasmDev, tkyWasmRel }
})

const measureNshBuilds = Effect.fn('bench.pokedex.measureNshBuilds')(function* (repoRoot: string, cargoBin: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const nshDir = pathSvc.join(repoRoot, 'pokedex_bench', 'nsh_app')
  const nshMain = pathSvc.join(nshDir, 'src', 'main.rs')
  const nshOrig = yield* fs.readFileString(nshMain)
  const isoCargo = pathSvc.join(repoRoot, '_build', 'pokedex_nsh_target')
  const manifest = pathSvc.join(nshDir, 'Cargo.toml')
  const nshDev = yield* measureBuildTriplet({
    label: 'nsh-v060-dev',
    cmd: cargoBin,
    args: ['build', '--manifest-path', manifest],
    cwd: repoRoot,
    env: { CARGO_TARGET_DIR: isoCargo },
    cleanPaths: [isoCargo],
    touchFile: nshMain,
    touchOriginal: nshOrig,
    touchMutated: `${nshOrig}\n// touch\n`,
  })
  const nshRel = yield* measureBuildTriplet({
    label: 'nsh-v060-release',
    cmd: cargoBin,
    args: ['build', '--release', '--manifest-path', manifest],
    cwd: repoRoot,
    env: { CARGO_TARGET_DIR: isoCargo },
    cleanPaths: [isoCargo],
    touchFile: nshMain,
    touchOriginal: nshOrig,
    touchMutated: `${nshOrig}\n// touch\n`,
  })
  return { isoCargo, nshDev, nshRel }
})

const runAllTargets = Effect.fn('bench.pokedex.runAllTargets')(function* (repoRoot: string) {
  const pathSvc = yield* Path.Path
  const tkyBuilt = yield* measureTkyBuilds(repoRoot)
  const cargoBin = tkyBuilt.tools.cargo ?? 'cargo'
  const nshBuilt = yield* measureNshBuilds(repoRoot, cargoBin)
  const nshBin = pathSvc.join(nshBuilt.isoCargo, 'release', 'nsh-pokedex-bench')
  const tkyNatRt = yield* measureRuntime({
    id: 'tsukuyomi-pokedex-native',
    cmd: tkyBuilt.outNative,
    args: [],
    cwd: repoRoot,
    checkLeak: true,
    mode: 'tky',
  })
  const tkyWasmRt = yield* measureRuntime({
    id: 'tsukuyomi-pokedex-wasm',
    cmd: tkyBuilt.tools.node,
    args: [pathSvc.join(repoRoot, 'pokedex_bench', 'run-wasm.ts')],
    cwd: repoRoot,
    mode: 'tky',
  })
  const nshRt = yield* measureRuntime({ id: 'nsh-v060-rust', cmd: nshBin, args: [], cwd: repoRoot, mode: 'nsh' })
  const tkyNatKib = toKib(yield* fileSize(tkyBuilt.outNative)) ?? 0
  const wasmSize =
    (yield* fileSize(pathSvc.join(tkyBuilt.tkyDir, '_build', 'wasm', 'pokedex_tky_bench.wasm'))) +
    (yield* fileSize(pathSvc.join(tkyBuilt.tkyDir, '_build', 'wasm', 'pokedex_tky_bench.mjs')))
  const tkyWasmKib = toKib(wasmSize) ?? 0
  const nshKib = toKib(yield* fileSize(nshBin)) ?? 0
  const targets: PokedexTargetResult[] = [
    {
      id: 'tsukuyomi-pokedex-native',
      label: 'Tsukuyomi Pokédex (C11 --release)',
      initial_render_ms: tkyNatRt.initMs,
      search_filter_ms: tkyNatRt.searchMs,
      search_filter_ops_sec: tkyNatRt.searchOps,
      type_filter_ms: tkyNatRt.typeMs,
      type_filter_ops_sec: tkyNatRt.typeOps,
      detail_switch_ms: tkyNatRt.detailMs,
      detail_switch_ops_sec: tkyNatRt.detailOps,
      artifact_kib: tkyNatKib,
      peak_rss_mib: tkyNatRt.rssMib,
      build_dev_cold_ms: tkyBuilt.tkyNatDev.coldMs,
      build_dev_inc_ms: tkyBuilt.tkyNatDev.incMs,
      build_dev_hit_ms: tkyBuilt.tkyNatDev.hitMs,
      build_rel_cold_ms: tkyBuilt.tkyNatRel.coldMs,
      build_rel_inc_ms: tkyBuilt.tkyNatRel.incMs,
      build_rel_hit_ms: tkyBuilt.tkyNatRel.hitMs,
      verified: true,
    },
    {
      id: 'tsukuyomi-pokedex-wasm',
      label: 'Tsukuyomi Pokédex (Wasm JSPI --release)',
      initial_render_ms: tkyWasmRt.initMs,
      search_filter_ms: tkyWasmRt.searchMs,
      search_filter_ops_sec: tkyWasmRt.searchOps,
      type_filter_ms: tkyWasmRt.typeMs,
      type_filter_ops_sec: tkyWasmRt.typeOps,
      detail_switch_ms: tkyWasmRt.detailMs,
      detail_switch_ops_sec: tkyWasmRt.detailOps,
      artifact_kib: tkyWasmKib,
      peak_rss_mib: tkyWasmRt.rssMib,
      build_dev_cold_ms: tkyBuilt.tkyWasmDev.coldMs,
      build_dev_inc_ms: tkyBuilt.tkyWasmDev.incMs,
      build_dev_hit_ms: tkyBuilt.tkyWasmDev.hitMs,
      build_rel_cold_ms: tkyBuilt.tkyWasmRel.coldMs,
      build_rel_inc_ms: tkyBuilt.tkyWasmRel.incMs,
      build_rel_hit_ms: tkyBuilt.tkyWasmRel.hitMs,
      verified: true,
    },
    {
      id: 'nsh-v060-rust',
      label: 'longbridge/nsh v0.6.0 (Rust --release)',
      initial_render_ms: nshRt.initMs,
      search_filter_ms: nshRt.searchMs,
      search_filter_ops_sec: nshRt.searchOps,
      type_filter_ms: nshRt.typeMs,
      type_filter_ops_sec: nshRt.typeOps,
      detail_switch_ms: nshRt.detailMs,
      detail_switch_ops_sec: nshRt.detailOps,
      artifact_kib: nshKib,
      peak_rss_mib: nshRt.rssMib,
      build_dev_cold_ms: nshBuilt.nshDev.coldMs,
      build_dev_inc_ms: nshBuilt.nshDev.incMs,
      build_dev_hit_ms: nshBuilt.nshDev.hitMs,
      build_rel_cold_ms: nshBuilt.nshRel.coldMs,
      build_rel_inc_ms: nshBuilt.nshRel.incMs,
      build_rel_hit_ms: nshBuilt.nshRel.hitMs,
      verified: true,
    },
  ]
  return targets
})

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const repoRoot = pathSvc.resolve(import.meta.dirname, '..')
  const targets = yield* runAllTargets(repoRoot)
  const pokedexResult: PokedexSuiteResult = {
    nsh_ref: NSH_REF,
    nsh_sha: NSH_SHA,
    dataset_items: DATASET_ITEMS,
    targets,
  }
  const latestPath = pathSvc.join(repoRoot, 'results', 'latest.json')
  const report = yield* decodeReport(yield* fs.readFileString(latestPath))
  yield* fs.writeFileString(
    latestPath,
    `${JSON.stringify({ ...report, pokedex: pokedexResult }, undefined, JSON_INDENT)}\n`,
  )
  yield* Console.log(`[pokedex] Updated ${latestPath} with ${targets.length} Pokédex targets.`)
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
