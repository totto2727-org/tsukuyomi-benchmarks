import { Array, Effect, FileSystem, Option, Path, Predicate, String } from 'effect'

import type { AbbaParticipant, AbbaSampleSummary } from './abba.ts'
import { runSerialAbba } from './abba.ts'
import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { parseChecksumLine, round2, runTimed, toMib } from './exec.ts'
import { buildSuiteManifest } from './manifest.ts'
import type { ArtifactSize, SuiteId, TargetKind, WorkloadResult } from './schema.ts'
import { measureNativeSize, measureWasmSize } from './size-metrics.ts'
import { buildTkyCommandArgs } from './tky-cli-config.ts'
import type { V2ToolPaths } from './tools.ts'

const MAX_LIVE_ALLOC_RE = /live_allocations\s*=\s*(?<cnt>\d+)/u
const BASE_10 = 10
const WASM_OPT_LEVEL = '-O3'
const LAST_ITEM_SLICE = -1
const BLOOD_DEFAULT_FLAGS = ['build', '--release']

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

export const resolveBloodBuildArgs = (srcPath: string, outPath: string): string[] => {
  const override = readEnvVar('BLOOD_BUILD_ARGS')
  const flags =
    Predicate.isString(override) && String.isNonEmpty(override)
      ? Array.filter(override.split(/\s+/u), String.isNonEmpty)
      : BLOOD_DEFAULT_FLAGS
  return [...flags, srcPath, '-o', outPath]
}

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
  })
  const res = yield* runTimed(opts.ctx.tools.tky, args, { cwd: opts.ctx.tools.repoRoot })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const buildTkyLeakCheckBin = Effect.fn('runner.buildTkyLeakCheckBin')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  outputPath: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.tky)) {
    const missing: string | undefined = undefined
    return missing
  }
  yield* fs
    .makeDirectory(pathSvc.dirname(opts.outputPath), { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
  const ok = yield* runTimed(opts.ctx.tools.tky, ['build', '--backend', 'c', '-o', opts.outputPath, opts.projectDir], {
    cwd: opts.ctx.tools.repoRoot,
    untimed: true,
  }).pipe(
    Effect.as(true),
    Effect.catch(() => Effect.succeed(false)),
  )
  const out: string | undefined = ok ? opts.outputPath : undefined
  return out
})

export const runLeakCheck = Effect.fn('runner.runLeakCheck')(function* (opts: {
  binPath: string | undefined
  args: string[]
  cwd: string
  env?: Record<string, string | undefined> | undefined
}) {
  if (Predicate.isNullish(opts.binPath)) {
    const missing: number | undefined = undefined
    return missing
  }
  const mergedEnv: Record<string, string | undefined> = { ...opts.env, TKY_RT_STATS: '1' }
  const res = yield* runTimed(opts.binPath, opts.args, {
    cwd: opts.cwd,
    env: mergedEnv,
    untimed: true,
    checkLeak: true,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(res)) {
    const missing: number | undefined = undefined
    return missing
  }
  const match = MAX_LIVE_ALLOC_RE.exec(`${res.stdout}\n${res.stderr}`)
  const raw = match?.groups?.['cnt']
  const parsed: number | undefined = Predicate.isString(raw) ? Number.parseInt(raw, BASE_10) : undefined
  return parsed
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
  const res = yield* runTimed(opts.ctx.tools.cargo, args, { cwd: opts.crateDir })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const optimizeWasm = Effect.fn('runner.optimizeWasm')(function* (opts: {
  ctx: RunnerContext
  inputPath: string
  outputPath: string
}) {
  const fs = yield* FileSystem.FileSystem
  if (Predicate.isString(opts.ctx.tools.wasmOpt)) {
    yield* runTimed(opts.ctx.tools.wasmOpt, [opts.ctx.wasmOptFlag, opts.inputPath, '-o', opts.outputPath], {
      untimed: true,
    })
    return opts.outputPath
  }
  yield* fs
    .copyFile(opts.inputPath, opts.outputPath)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `copy wasm failed: ${formatCause(cause)}` })))
  return opts.outputPath
})

export const buildOptionalTkyWasm = Effect.fn('runner.buildOptionalTkyWasm')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  stem: string
  outDir: string
}) {
  const pathSvc = yield* Path.Path
  const jspiOut = pathSvc.join(opts.outDir, `${opts.stem}_jspi.wasm`)
  const cmRawOut = pathSvc.join(opts.outDir, `${opts.stem}_cm_raw.wasm`)
  const cmOptOut = pathSvc.join(opts.outDir, `${opts.stem}_cm.wasm`)
  const jspiBuild = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    target: 'wasm-jspi',
    outputPath: jspiOut,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  const jspiSize = Predicate.isNotNullish(jspiBuild)
    ? yield* measureArtifact({ ctx: opts.ctx, path: jspiOut, isWasm: true })
    : undefined
  const cmBuild = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    target: 'wasm-cm',
    outputPath: cmRawOut,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  const cmFinal = Predicate.isNotNullish(cmBuild)
    ? yield* optimizeWasm({ ctx: opts.ctx, inputPath: cmRawOut, outputPath: cmOptOut })
    : undefined
  const cmSize = Predicate.isString(cmFinal)
    ? yield* measureArtifact({ ctx: opts.ctx, path: cmFinal, isWasm: true })
    : undefined
  const result: TkyWasmArtifacts = {
    jspiPath: Predicate.isNotNullish(jspiBuild) ? jspiOut : undefined,
    jspiSize,
    jspiCompileMs: jspiBuild?.wallMs,
    cmPath: cmFinal,
    cmSize,
    cmCompileMs: cmBuild?.wallMs,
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
  return ['--experimental-wasm-jspi', jsPath, ...extraArgs]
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
    samples_ms: opts.summary.samples_ms,
    peak_rss_bytes: opts.summary.peak_rss_bytes,
    peak_rss_mib: toMib(opts.summary.peak_rss_bytes),
    compile_ms: Predicate.isNumber(opts.spec?.compileMs) ? round2(opts.spec.compileMs) : undefined,
    size: opts.spec?.size,
    size_justification: opts.spec?.sizeJustification,
    checksum: opts.gotChecksum,
    verified: checksumOk && leakOk,
    live_allocations: live,
    abba_order: opts.summary.abba_order,
  }
}

export const runWorkloadAbba = Effect.fn('runner.runWorkloadAbba')(function* (opts: {
  ctx: RunnerContext
  suite: SuiteId
  workload: string
  specs: ParticipantSpec[]
  expectedChecksum?: string | undefined
}) {
  const participants: AbbaParticipant[] = Array.map(opts.specs, (spec) => ({
    id: spec.target,
    cmd: spec.cmd,
    args: spec.args,
    cwd: spec.cwd,
    env: spec.env,
    checkLeak: spec.checkLeak,
  }))
  const byTarget = new Map<string, ParticipantSpec>(Array.map(opts.specs, (spec) => [spec.target, spec]))
  const checksumMap = new Map<string, string>()
  yield* Effect.forEach(opts.specs, (spec) =>
    Effect.gen(function* () {
      const checkRes = yield* runTimed(spec.cmd, spec.args, {
        cwd: spec.cwd,
        env: spec.env,
        untimed: true,
        checkLeak: spec.checkLeak,
      })
      const val = Predicate.isString(spec.checksumKey)
        ? extractRunChecksum(checkRes.stdout, spec.checksumKey)
        : checkRes.stdout.trim()
      checksumMap.set(spec.target, val)
    }),
  )
  const summaries = yield* runSerialAbba(participants, opts.ctx.iterations, opts.ctx.warmup)
  const tight = isTightComputeWorkload(opts.suite, opts.workload)
  const reference = opts.expectedChecksum ?? checksumMap.get(opts.specs[0]?.target ?? '') ?? ''
  return Array.map(summaries, (summary) =>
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
})
