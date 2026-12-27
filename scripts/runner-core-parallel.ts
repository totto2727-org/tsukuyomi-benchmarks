import { Array, Effect, FileSystem, Path, Predicate } from 'effect'

import { round2, runTimed } from './exec.ts'
import type { ParticipantSpec, RunnerContext, RustWasiArtifact, TkyWasmArtifacts } from './runner-context.ts'
import {
  buildOptionalRustWasi,
  buildOptionalTkyWasm,
  buildRustTarget,
  buildTkyTarget,
  makeBloodEnv,
  makeWasmJspiArgs,
  measureArtifact,
  resolveBloodBuildArgs,
  runWorkloadAbba,
} from './runner-context.ts'
import type { ArtifactSize, ScalingResult } from './schema.ts'

const CORE_WORKLOADS: Array<{ id: string; arg: string }> = [
  { id: 'w1_pure_cpu', arg: 'w1' },
  { id: 'w2_adt_memory', arg: 'w2' },
  { id: 'w3_buffer_scan', arg: 'w3' },
  { id: 'w4_effect_handlers', arg: 'w4' },
  { id: 'w5_simd_math', arg: 'w5' },
]

const THREAD_ONE = 1
const THREAD_TWO = 2
const THREAD_FOUR = 4
const THREAD_EIGHT = 8
const THREAD_COUNTS = [THREAD_ONE, THREAD_TWO, THREAD_FOUR, THREAD_EIGHT]
const MIN_8T_SPEEDUP_OK = 1.5

interface BloodBinary {
  path: string
  size: ArtifactSize | undefined
  compileMs: number
}

const buildBloodCoreBin = Effect.fn('suite.core.buildBlood')(function* (ctx: RunnerContext, outDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const bloodTool = ctx.tools.blood
  const bloodDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-core', 'blood')
  const hasPkg = yield* fs.exists(pathSvc.join(bloodDir, 'package.blood')).pipe(Effect.orElseSucceed(() => false))
  if (!Predicate.isString(bloodTool) || !hasPkg) {
    const missing: BloodBinary | undefined = undefined
    return missing
  }
  const out = pathSvc.join(outDir, 'core_blood')
  const res = yield* runTimed(bloodTool, resolveBloodBuildArgs(out), { cwd: bloodDir, env: makeBloodEnv(ctx) }).pipe(
    Effect.catch(() => Effect.succeed(undefined)),
  )
  if (Predicate.isNullish(res)) {
    const missing: BloodBinary | undefined = undefined
    return missing
  }
  const size = yield* measureArtifact({ ctx, path: out, isWasm: false })
  const bin: BloodBinary | undefined = { path: out, size, compileMs: res.wallMs }
  return bin
})

interface CoreArtifacts {
  tkyBin: string
  tkyNatSize: ArtifactSize
  tkyNatCompileMs: number
  rustBin: string
  rustSize: ArtifactSize
  rustCompileMs: number
  tkyWasm: TkyWasmArtifacts
  rustWasi: RustWasiArtifact | undefined
  bloodBin: BloodBinary | undefined
}

const buildCoreSpecs = (opts: {
  ctx: RunnerContext
  art: CoreArtifacts
  workload: { id: string; arg: string }
}): ParticipantSpec[] => {
  const specs: ParticipantSpec[] = [
    {
      target: 'tky-native',
      cmd: opts.art.tkyBin,
      args: [opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.art.tkyNatSize,
      compileMs: opts.art.tkyNatCompileMs,
      checksumKey: opts.workload.id,
      checkLeak: true,
    },
    {
      target: 'rust-native',
      cmd: opts.art.rustBin,
      args: [opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.art.rustSize,
      compileMs: opts.art.rustCompileMs,
      checksumKey: opts.workload.id,
    },
  ]
  if (Predicate.isString(opts.art.tkyWasm.jspiPath)) {
    specs.push({
      target: 'tky-wasm-jspi',
      cmd: opts.ctx.tools.node,
      args: makeWasmJspiArgs(opts.art.tkyWasm.jspiPath, [opts.workload.arg]),
      cwd: opts.ctx.tools.repoRoot,
      size: opts.art.tkyWasm.jspiSize,
      compileMs: opts.art.tkyWasm.jspiCompileMs,
      checksumKey: opts.workload.id,
    })
  }
  if (Predicate.isString(opts.art.tkyWasm.cmPath) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    specs.push({
      target: 'tky-wasm-cm',
      cmd: opts.ctx.tools.wasmtime,
      args: ['run', opts.art.tkyWasm.cmPath, opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.art.tkyWasm.cmSize,
      compileMs: opts.art.tkyWasm.cmCompileMs,
      checksumKey: opts.workload.id,
    })
  }
  if (Predicate.isNotNullish(opts.art.rustWasi) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    specs.push({
      target: 'rust-wasm32-wasip2',
      cmd: opts.ctx.tools.wasmtime,
      args: ['run', opts.art.rustWasi.path, opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.art.rustWasi.size,
      compileMs: opts.art.rustWasi.compileMs,
      checksumKey: opts.workload.id,
    })
  }
  if (Predicate.isNotNullish(opts.art.bloodBin)) {
    specs.push({
      target: 'blood-native',
      cmd: opts.art.bloodBin.path,
      args: [opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.art.bloodBin.size,
      compileMs: opts.art.bloodBin.compileMs,
      checksumKey: opts.workload.id,
    })
  }
  return specs
}

export const runSuiteCore = Effect.fn('suite.core')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const outDir = pathSvc.join(ctx.workDir, 'core')
  const tkyDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-core', 'tky')
  const rustDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-core', 'rust')

  const tkyBin = pathSvc.join(outDir, 'core_tky')
  const tkyNatBuild = yield* buildTkyTarget({ ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const tkyNatSize = yield* measureArtifact({ ctx, path: tkyBin, isWasm: false })
  const tkyWasm = yield* buildOptionalTkyWasm({ ctx, projectDir: tkyDir, stem: 'core_tky', outDir })

  const rustBuild = yield* buildRustTarget({ ctx, crateDir: rustDir })
  const rustBin = pathSvc.join(rustDir, 'target', 'release', 'suite-core-rust')
  const rustSize = yield* measureArtifact({ ctx, path: rustBin, isWasm: false })
  const rustWasi = yield* buildOptionalRustWasi({ ctx, crateDir: rustDir, binName: 'suite-core-rust', outDir })
  const bloodBin = yield* buildBloodCoreBin(ctx, outDir)

  const art: CoreArtifacts = {
    tkyBin,
    tkyNatSize,
    tkyNatCompileMs: tkyNatBuild.wallMs,
    rustBin,
    rustSize,
    rustCompileMs: rustBuild.wallMs,
    tkyWasm,
    rustWasi,
    bloodBin,
  }
  const rows = yield* Effect.forEach(CORE_WORKLOADS, (workload) => {
    const specs = buildCoreSpecs({ ctx, art, workload })
    return runWorkloadAbba({ ctx, suite: 'suite-core', workload: workload.id, specs })
  })
  return Array.flatten(rows)
})

const measureScalingForTarget = Effect.fn('suite.parallel.scale')(function* (opts: {
  ctx: RunnerContext
  target: 'tky-native' | 'rust-native'
  cmd: string
  argsFor: (threads: number) => string[]
  envFor?: (threads: number) => Record<string, string | undefined> | undefined
}) {
  const byThread = new Map<number, number>()
  yield* Effect.forEach(THREAD_COUNTS, (threads) =>
    Effect.gen(function* () {
      const results = yield* runWorkloadAbba({
        ctx: opts.ctx,
        suite: 'suite-parallel',
        workload: 'work_stealing_scale',
        specs: [
          {
            target: opts.target,
            cmd: opts.cmd,
            args: opts.argsFor(threads),
            cwd: opts.ctx.tools.repoRoot,
            env: opts.envFor ? opts.envFor(threads) : undefined,
            checksumKey: 'work_stealing_scale',
            checkLeak: opts.target === 'tky-native',
          },
        ],
      })
      byThread.set(threads, results[0]?.median_ms ?? 0)
    }),
  )
  const t1 = byThread.get(THREAD_ONE) ?? 0
  const t8 = byThread.get(THREAD_EIGHT) ?? 0
  const speedup = t8 > 0 ? round2(t1 / t8) : 0
  const row: ScalingResult = {
    suite: 'suite-parallel',
    workload: 'work_stealing_scale',
    target: opts.target,
    threads_1_ms: t1,
    threads_2_ms: byThread.get(THREAD_TWO) ?? 0,
    threads_4_ms: byThread.get(THREAD_FOUR) ?? 0,
    threads_8_ms: t8,
    speedup_8t: speedup,
    scaling_break: speedup < MIN_8T_SPEEDUP_OK,
  }
  return row
})

export const runSuiteParallel = Effect.fn('suite.parallel')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const outDir = pathSvc.join(ctx.workDir, 'parallel')
  const tkyDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-parallel', 'fibers', 'tky')
  const rustDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-parallel', 'fibers', 'rust')

  const tkyBin = pathSvc.join(outDir, 'fibers_tky')
  const tkyBuild = yield* buildTkyTarget({ ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const tkySize = yield* measureArtifact({ ctx, path: tkyBin, isWasm: false })

  const rustBuild = yield* buildRustTarget({ ctx, crateDir: rustDir })
  const rustBin = pathSvc.join(rustDir, 'target', 'release', 'suite-parallel-rust')
  const rustSize = yield* measureArtifact({ ctx, path: rustBin, isWasm: false })

  const modes: Array<{ id: string; arg: string; threads?: boolean }> = [
    { id: 'fiber_spawn_join', arg: 'fiber', threads: true },
    { id: 'parallel_map_chunked', arg: 'parmap' },
    { id: 'work_stealing_scale', arg: 'scale', threads: true },
    { id: 'rpc_pubsub', arg: 'pubsub' },
  ]
  const rows = yield* Effect.forEach(modes, (mode) => {
    const envTky = mode.threads === true ? { TKY_WORKERS: `${THREAD_EIGHT}` } : undefined
    return runWorkloadAbba({
      ctx,
      suite: 'suite-parallel',
      workload: mode.id,
      specs: [
        {
          target: 'tky-native',
          cmd: tkyBin,
          args: [mode.arg],
          cwd: ctx.tools.repoRoot,
          env: envTky,
          size: tkySize,
          compileMs: tkyBuild.wallMs,
          checksumKey: mode.id,
          checkLeak: true,
        },
        {
          target: 'rust-native',
          cmd: rustBin,
          args: mode.threads === true ? [mode.arg, `${THREAD_EIGHT}`] : [mode.arg],
          cwd: ctx.tools.repoRoot,
          size: rustSize,
          compileMs: rustBuild.wallMs,
          checksumKey: mode.id,
        },
      ],
    })
  })
  const tkyScale = yield* measureScalingForTarget({
    ctx,
    target: 'tky-native',
    cmd: tkyBin,
    argsFor: () => ['scale'],
    envFor: (threads) => ({ TKY_WORKERS: `${threads}` }),
  })
  const rustScale = yield* measureScalingForTarget({
    ctx,
    target: 'rust-native',
    cmd: rustBin,
    argsFor: (threads) => ['scale', `${threads}`],
  })
  return { workloads: Array.flatten(rows), scaling: [tkyScale, rustScale] }
})
