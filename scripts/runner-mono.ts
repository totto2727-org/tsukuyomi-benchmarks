import { Array, Effect, FileSystem, Path, Predicate, String } from 'effect'

import { readEnvVar } from './env.ts'
import { runTimed } from './exec.ts'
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
import type { ArtifactSize } from './schema.ts'

const MONO_WORKLOADS: Array<{ id: string; arg: string }> = [
  { id: 'mono_aos_struct_scan', arg: 'aos' },
  { id: 'mono_narrow_array_i8_f32', arg: 'narrow' },
  { id: 'mono_generic_hof_pipeline', arg: 'hof' },
  { id: 'mono_generic_container_sort', arg: 'sort' },
]

interface BloodBinary {
  path: string
  size: ArtifactSize | undefined
  compileMs: number
}

const buildBloodMonoBin = Effect.fn('suite.mono.buildBlood')(function* (ctx: RunnerContext, outDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const bloodTool = ctx.tools.blood
  const bloodDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-mono', 'blood')
  const hasPkg = yield* fs.exists(pathSvc.join(bloodDir, 'package.blood')).pipe(Effect.orElseSucceed(() => false))
  if (!Predicate.isString(bloodTool) || !hasPkg) {
    const missing: BloodBinary | undefined = undefined
    return missing
  }
  const out = pathSvc.join(outDir, 'mono_blood')
  const bloodBuildArgsEnv = readEnvVar('BLOOD_BUILD_ARGS')
  const buildArgs =
    Predicate.isString(bloodBuildArgsEnv) && String.isNonEmpty(bloodBuildArgsEnv)
      ? resolveBloodBuildArgs(out)
      : ['build', 'main', '--release', '--opt', '3', '--lto', 'thin', '-o', out]
  const res = yield* runTimed(bloodTool, buildArgs, { cwd: bloodDir, env: makeBloodEnv(ctx) }).pipe(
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

interface MonoArtifacts {
  tkyBin: string
  tkyNatSize: ArtifactSize
  tkyNatCompileMs: number
  rustBin: string
  rustSize: ArtifactSize
  rustCompileMs: number
  tkyWasm: TkyWasmArtifacts | undefined
  rustWasi: RustWasiArtifact | undefined
  bloodBin: BloodBinary | undefined
}

const buildMonoSpecs = (opts: {
  ctx: RunnerContext
  art: MonoArtifacts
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
  if (Predicate.isNotNullish(opts.art.tkyWasm)) {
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

export const runSuiteMono = Effect.fn('suite.mono')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const outDir = pathSvc.join(ctx.workDir, 'mono')
  const tkyDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-mono', 'tky')
  const rustDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-mono', 'rust')
  const includeWasm = readEnvVar('MONO_INCLUDE_WASM') === '1'

  const tkyBin = pathSvc.join(outDir, 'mono_tky')
  const tkyNatBuild = yield* buildTkyTarget({ ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const tkyNatSize = yield* measureArtifact({ ctx, path: tkyBin, isWasm: false })
  const tkyWasm = includeWasm
    ? yield* buildOptionalTkyWasm({ ctx, projectDir: tkyDir, stem: 'mono_tky', outDir })
    : undefined

  const rustBuild = yield* buildRustTarget({ ctx, crateDir: rustDir })
  const rustBin = pathSvc.join(rustDir, 'target', 'release', 'suite-mono-rust')
  const rustSize = yield* measureArtifact({ ctx, path: rustBin, isWasm: false })
  const rustWasi = includeWasm
    ? yield* buildOptionalRustWasi({ ctx, crateDir: rustDir, binName: 'suite-mono-rust', outDir })
    : undefined
  const bloodBin = yield* buildBloodMonoBin(ctx, outDir)

  const art: MonoArtifacts = {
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
  const rows = yield* Effect.forEach(MONO_WORKLOADS, (workload) => {
    const specs = buildMonoSpecs({ ctx, art, workload })
    return runWorkloadAbba({ ctx, suite: 'suite-mono', workload: workload.id, specs })
  })
  return Array.flatten(rows)
})
