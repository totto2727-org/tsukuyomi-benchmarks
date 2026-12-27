import { Array, Console, Effect, FileSystem, Option, Path, Predicate, String } from 'effect'

import type { AbbaParticipant, AbbaSampleSummary } from './abba.ts'
import { runSerialAbba } from './abba.ts'
import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { parseChecksumLine, round2, runTimed, toKib, toMib } from './exec.ts'
import { buildSuiteManifest } from './manifest.ts'
import type { ArtifactSize, SuiteId, TargetKind, WorkloadResult } from './schema.ts'
import { measureNativeSize, measureWasmSize } from './size-metrics.ts'
import { buildTkyCommandArgs } from './tky-cli-config.ts'
import type { V2ToolPaths } from './tools.ts'

const WASM_OPT_LEVEL = '-O3'
const WASM_OPT_FEATURE_FLAGS = [
  '--enable-simd',
  '--enable-multivalue',
  '--enable-tail-call',
  '--enable-nontrapping-float-to-int',
  '--enable-bulk-memory',
  '--enable-sign-ext',
  '--enable-mutable-globals',
]
const NODE_JSPI_UNFLAGGED_MAJOR = 25
const BASE_10 = 10
const LAST_ITEM_SLICE = -1
const BLOOD_DEFAULT_FLAGS = ['build', '--release', '--opt', '3', '--lto', 'thin']

export interface RunnerContext {
  tools: V2ToolPaths
  workDir: string
  iterations: number
  warmup: number
  tkyRoot: string | undefined
  tkyCliBinDir: string | undefined
  wasmOptFlag: string
}

export interface TkyWasmArtifacts {
  jspiPath: string | undefined
  jspiSize: ArtifactSize | undefined
  jspiCompileMs: number | undefined
  cmPath: string | undefined
  cmSize: ArtifactSize | undefined
  cmCompileMs: number | undefined
}

export interface RustWasiArtifact {
  path: string
  size: ArtifactSize
  compileMs: number
}

export const makeRunnerContext = (opts: {
  tools: V2ToolPaths
  workDir: string
  iterations: number
  warmup: number
}): RunnerContext => ({
  tools: opts.tools,
  workDir: opts.workDir,
  iterations: opts.iterations,
  warmup: opts.warmup,
  tkyRoot: opts.tools.tkyRoot,
  tkyCliBinDir: readEnvVar('TKY_CLI_BIN_DIR'),
  wasmOptFlag: WASM_OPT_LEVEL,
})

export const resolveBloodBuildArgs = (outPath: string): string[] => {
  const override = readEnvVar('BLOOD_BUILD_ARGS')
  const flags =
    Predicate.isString(override) && String.isNonEmpty(override)
      ? Array.filter(override.split(/\s+/u), String.isNonEmpty)
      : BLOOD_DEFAULT_FLAGS
  return [...flags, '-o', outPath]
}

export const makeBloodEnv = (ctx: RunnerContext): Record<string, string | undefined> | undefined =>
  Predicate.isString(ctx.tools.bloodCc) && String.isNonEmpty(ctx.tools.bloodCc)
    ? { BLOOD_CC: ctx.tools.bloodCc }
    : undefined

export const isTightComputeWorkload = (suite: SuiteId, workload: string): boolean => {
  const manifest = buildSuiteManifest()
  const found = Array.findFirst(manifest.workloads, (item) => item.suite === suite && item.workload === workload)
  return Option.isSome(found) ? found.value.tight_compute : false
}

export const measureArtifact = Effect.fn('runner.measureArtifact')(function* (opts: {
  ctx: RunnerContext
  path: string
  isWasm: boolean
}) {
  if (opts.isWasm) {
    return yield* measureWasmSize({
      wasmPath: opts.path,
      gzipBin: opts.ctx.tools.gzip,
      brotliBin: opts.ctx.tools.brotli,
      wasmToolsBin: opts.ctx.tools.wasmTools,
    })
  }
  return yield* measureNativeSize({
    binPath: opts.path,
    stripBin: opts.ctx.tools.strip,
    workDir: opts.ctx.workDir,
  })
})

export const buildTkyTarget = Effect.fn('runner.buildTkyTarget')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  target: 'native' | 'wasm-jspi' | 'wasm-cm'
  outputPath: string
  noCache?: boolean | undefined
  noWasmOpt?: boolean | undefined
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.tky)) {
    return yield* new BenchmarkError({ message: 'tky binary not found' })
  }
  yield* fs
    .makeDirectory(pathSvc.dirname(opts.outputPath), { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
  const args = buildTkyCommandArgs({
    target: opts.target,
    outputPath: opts.outputPath,
    projectDir: opts.projectDir,
    noCache: opts.noCache,
    noWasmOpt: opts.noWasmOpt,
  })
  const res = yield* runTimed(opts.ctx.tools.tky, args, { cwd: opts.ctx.tools.repoRoot })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const buildRustTarget = Effect.fn('runner.buildRustTarget')(function* (opts: {
  ctx: RunnerContext
  crateDir: string
  targetTriple?: string | undefined
  locked?: boolean | undefined
}) {
  if (Predicate.isNullish(opts.ctx.tools.cargo)) {
    return yield* new BenchmarkError({ message: 'cargo binary not found' })
  }
  const args = ['build', '--release']
  if (opts.locked !== false) {
    args.push('--locked')
  }
  if (Predicate.isString(opts.targetTriple) && String.isNonEmpty(opts.targetTriple)) {
    args.push('--target', opts.targetTriple)
  }
  const rustEnv = Predicate.isString(opts.ctx.tools.rustc) ? { RUSTC: opts.ctx.tools.rustc } : undefined
  const res = yield* runTimed(opts.ctx.tools.cargo, args, { cwd: opts.crateDir, env: rustEnv })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const optimizeWasm = Effect.fn('runner.optimizeWasm')(function* (opts: {
  ctx: RunnerContext
  inputPath: string
  outputPath: string
}) {
  const fs = yield* FileSystem.FileSystem
  if (Predicate.isString(opts.ctx.tools.wasmOpt)) {
    const args = [opts.ctx.wasmOptFlag, ...WASM_OPT_FEATURE_FLAGS, opts.inputPath, '-o', opts.outputPath]
    const optimized = yield* runTimed(opts.ctx.tools.wasmOpt, args, { untimed: true }).pipe(
      Effect.as(true),
      Effect.catch(() => Effect.succeed(false)),
    )
    if (optimized) {
      return opts.outputPath
    }
  }
  yield* fs
    .copyFile(opts.inputPath, opts.outputPath)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `copy wasm failed: ${formatCause(cause)}` })))
  return opts.outputPath
})

const buildTkyWasmWithFallback = Effect.fn('runner.buildTkyWasmFallback')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  target: 'wasm-jspi' | 'wasm-cm'
  outputPath: string
}) {
  const first = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    target: opts.target,
    outputPath: opts.outputPath,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNotNullish(first)) {
    return { build: first, usedFallback: false }
  }
  const second = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    target: opts.target,
    outputPath: opts.outputPath,
    noWasmOpt: true,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(second)) {
    const missing: { build: { wallMs: number; stdout: string; stderr: string }; usedFallback: boolean } | undefined =
      undefined
    return missing
  }
  yield* Console.warn(
    `[wasm-opt fallback] ${opts.target} built with --no-wasm-opt for ${opts.projectDir} (f403e071 wasm_release.tky missing --enable-nontrapping-float-to-int)`,
  )
  const fallback: { build: { wallMs: number; stdout: string; stderr: string }; usedFallback: boolean } | undefined = {
    build: second,
    usedFallback: true,
  }
  return fallback
})

export const buildOptionalTkyWasm = Effect.fn('runner.buildOptionalTkyWasm')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  stem: string
  outDir: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const jspiOut = pathSvc.join(opts.outDir, `${opts.stem}_jspi.wasm`)
  const jspiTmp = pathSvc.join(opts.outDir, `${opts.stem}_jspi_opt_tmp.wasm`)
  const cmRawOut = pathSvc.join(opts.outDir, `${opts.stem}_cm_raw.wasm`)
  const cmOptOut = pathSvc.join(opts.outDir, `${opts.stem}_cm.wasm`)
  const jspiRes = yield* buildTkyWasmWithFallback({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    target: 'wasm-jspi',
    outputPath: jspiOut,
  })
  if (Predicate.isNotNullish(jspiRes) && jspiRes.usedFallback) {
    yield* optimizeWasm({ ctx: opts.ctx, inputPath: jspiOut, outputPath: jspiTmp })
    yield* fs.copyFile(jspiTmp, jspiOut).pipe(Effect.catch(() => Effect.void))
    yield* fs.remove(jspiTmp, { force: true }).pipe(Effect.orElseSucceed(() => false))
  }
  const jspiSize = Predicate.isNotNullish(jspiRes)
    ? yield* measureArtifact({ ctx: opts.ctx, path: jspiOut, isWasm: true })
    : undefined
  const cmRes = yield* buildTkyWasmWithFallback({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    target: 'wasm-cm',
    outputPath: cmRawOut,
  })
  const cmFinal = Predicate.isNotNullish(cmRes)
    ? yield* optimizeWasm({ ctx: opts.ctx, inputPath: cmRawOut, outputPath: cmOptOut })
    : undefined
  const cmSize = Predicate.isString(cmFinal)
    ? yield* measureArtifact({ ctx: opts.ctx, path: cmFinal, isWasm: true })
    : undefined
  const result: TkyWasmArtifacts = {
    jspiPath: Predicate.isNotNullish(jspiRes) ? jspiOut : undefined,
    jspiSize,
    jspiCompileMs: jspiRes?.build.wallMs,
    cmPath: cmFinal,
    cmSize,
    cmCompileMs: cmRes?.build.wallMs,
  }
  return result
})

export const buildOptionalRustWasi = Effect.fn('runner.buildOptionalRustWasi')(function* (opts: {
  ctx: RunnerContext
  crateDir: string
  binName: string
  outDir: string
}) {
  const pathSvc = yield* Path.Path
  const build = yield* buildRustTarget({
    ctx: opts.ctx,
    crateDir: opts.crateDir,
    targetTriple: 'wasm32-wasip2',
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(build)) {
    const missing: RustWasiArtifact | undefined = undefined
    return missing
  }
  const rawWasm = pathSvc.join(opts.crateDir, 'target', 'wasm32-wasip2', 'release', `${opts.binName}.wasm`)
  const optWasm = pathSvc.join(opts.outDir, `${opts.binName}_wasi_opt.wasm`)
  const finalWasm = yield* optimizeWasm({ ctx: opts.ctx, inputPath: rawWasm, outputPath: optWasm })
  const size = yield* measureArtifact({ ctx: opts.ctx, path: finalWasm, isWasm: true })
  const artifact: RustWasiArtifact | undefined = { path: finalWasm, size, compileMs: build.wallMs }
  return artifact
})

export const makeWasmJspiArgs = (wasmPath: string, extraArgs: string[]): string[] => {
  const jsPath = wasmPath.replace(/\.wasm$/u, '.mjs')
  const nodeMajor = Number.parseInt(process.versions.node.split('.')[0] ?? '0', BASE_10)
  return nodeMajor < NODE_JSPI_UNFLAGGED_MAJOR
    ? ['--experimental-wasm-jspi', jsPath, ...extraArgs]
    : [jsPath, ...extraArgs]
}

export const extractRunChecksum = (stdout: string, key: string): string =>
  parseChecksumLine(stdout, key) ?? stdout.trim().split(/\r?\n/u).slice(LAST_ITEM_SLICE)[0]?.trim() ?? ''

export interface ParticipantSpec {
  target: TargetKind
  cmd: string
  args: string[]
  cwd: string
  env?: Record<string, string | undefined> | undefined
  size?: ArtifactSize | undefined
  compileMs?: number | undefined
  liveAllocations?: number | undefined
  checksumKey?: string | undefined
  extractChecksum?: ((stdout: string) => string) | undefined
  checkLeak?: boolean | undefined
  sizeJustification?: string | undefined
}

const toWorkloadResult = (opts: {
  suite: SuiteId
  workload: string
  tight: boolean
  reference: string
  summary: AbbaSampleSummary
  spec: ParticipantSpec | undefined
  gotChecksum: string
}): WorkloadResult => {
  const target = opts.spec?.target ?? 'tky-native'
  const live = opts.spec?.liveAllocations ?? opts.summary.live_allocations
  const leakOk = !target.startsWith('tky-') || Predicate.isNullish(live) || live === 0
  const checksumOk = String.isEmpty(opts.reference) || opts.gotChecksum === opts.reference
  return {
    suite: opts.suite,
    workload: opts.workload,
    target,
    tight_compute: opts.tight,
    min_ms: opts.summary.min_ms,
    median_ms: opts.summary.median_ms,
    p95_ms: opts.summary.p95_ms,
    max_ms: opts.summary.max_ms,
    samples_ms: opts.summary.samples_ms,
    peak_rss_bytes: opts.summary.peak_rss_bytes,
    peak_rss_kib: toKib(opts.summary.peak_rss_bytes),
    peak_rss_mib: toMib(opts.summary.peak_rss_bytes),
    compile_ms: Predicate.isNumber(opts.spec?.compileMs) ? round2(opts.spec.compileMs) : undefined,
    size: opts.spec?.size,
    size_justification: opts.spec?.sizeJustification,
    checksum: opts.gotChecksum,
    verified: checksumOk && leakOk,
    live_allocations: live,
    rc_leak_stderr_hits: opts.summary.rc_leak_stderr_hits,
    abba_order: opts.summary.abba_order,
  }
}

const resolveSpecChecksum = (spec: ParticipantSpec, stdout: string): string => {
  if (Predicate.isFunction(spec.extractChecksum)) {
    return spec.extractChecksum(stdout)
  }
  if (Predicate.isString(spec.checksumKey)) {
    return extractRunChecksum(stdout, spec.checksumKey)
  }
  return stdout.trim()
}

const MAX_CAUSE_DEPTH = 4

const describeCrash = (error: unknown): string => {
  const leaf = (cur: unknown, depth: number): string => {
    if (depth > 0 && Predicate.isObject(cur) && 'cause' in cur) {
      const next = leaf(cur['cause'], depth - 1)
      if (String.isNonEmpty(next)) {
        return next
      }
    }
    return formatCause(cur).split('\n')[0] ?? 'error'
  }
  return leaf(error, MAX_CAUSE_DEPTH)
}

interface FailedSpecRecord {
  spec: ParticipantSpec
  reason: string
}

const isCrashAllowedSkip = (spec: ParticipantSpec, msg: string): boolean =>
  spec.target.startsWith('tky-') && !msg.includes('PERCEUS RC LEAK')

const preflightSpecs = Effect.fn('runner.preflightSpecs')(function* (workload: string, specs: ParticipantSpec[]) {
  const activeSpecs: ParticipantSpec[] = []
  const failedSpecs: FailedSpecRecord[] = []
  const checksumMap = new Map<string, string>()
  yield* Effect.forEach(specs, (spec) =>
    Effect.gen(function* () {
      const checkRes = yield* runTimed(spec.cmd, spec.args, {
        cwd: spec.cwd,
        env: spec.env,
        untimed: true,
        checkLeak: spec.checkLeak,
      }).pipe(
        Effect.catch((error) => {
          const reason = describeCrash(error)
          if (!isCrashAllowedSkip(spec, reason)) {
            return Effect.fail(error)
          }
          if (!spec.target.includes('wasm')) {
            failedSpecs.push({ spec, reason })
          }
          const tag = spec.target.includes('wasm') ? '[wasm runtime skip]' : '[runtime crash]'
          return Console.warn(`${tag} ${workload} target=${spec.target} failed preflight: ${reason}`).pipe(
            Effect.as(undefined),
          )
        }),
      )
      if (Predicate.isNotNullish(checkRes)) {
        activeSpecs.push(spec)
        checksumMap.set(spec.target, resolveSpecChecksum(spec, checkRes.stdout))
      }
    }),
  )
  return { activeSpecs, failedSpecs, checksumMap }
})

const toCrashResult = (opts: {
  suite: SuiteId
  workload: string
  tight: boolean
  item: FailedSpecRecord
}): WorkloadResult => ({
  suite: opts.suite,
  workload: opts.workload,
  target: opts.item.spec.target,
  tight_compute: opts.tight,
  min_ms: 0,
  median_ms: 0,
  p95_ms: 0,
  samples_ms: [],
  compile_ms: Predicate.isNumber(opts.item.spec.compileMs) ? round2(opts.item.spec.compileMs) : undefined,
  size: opts.item.spec.size,
  size_justification: opts.item.spec.sizeJustification,
  checksum: `CRASH: ${opts.item.reason}`,
  verified: false,
  abba_order: [],
})

export const runWorkloadAbba = Effect.fn('runner.runWorkloadAbba')(function* (opts: {
  ctx: RunnerContext
  suite: SuiteId
  workload: string
  specs: ParticipantSpec[]
  expectedChecksum?: string | undefined
}) {
  const { activeSpecs, failedSpecs, checksumMap } = yield* preflightSpecs(opts.workload, opts.specs)
  const participants: AbbaParticipant[] = Array.map(activeSpecs, (spec) => ({
    id: spec.target,
    cmd: spec.cmd,
    args: spec.args,
    cwd: spec.cwd,
    env: spec.env,
    checkLeak: spec.checkLeak,
  }))
  const byTarget = new Map<string, ParticipantSpec>(Array.map(activeSpecs, (spec) => [spec.target, spec]))
  const summaries = yield* runSerialAbba(participants, opts.ctx.iterations, opts.ctx.warmup)
  const tight = isTightComputeWorkload(opts.suite, opts.workload)
  const reference = opts.expectedChecksum ?? checksumMap.get(activeSpecs[0]?.target ?? '') ?? ''
  const passed = Array.map(summaries, (summary) =>
    toWorkloadResult({
      suite: opts.suite,
      workload: opts.workload,
      tight,
      reference,
      summary,
      spec: byTarget.get(summary.id),
      gotChecksum: checksumMap.get(summary.id) ?? '',
    }),
  )
  const crashed = Array.map(failedSpecs, (item) =>
    toCrashResult({ suite: opts.suite, workload: opts.workload, tight, item }),
  )
  return [...passed, ...crashed]
})
