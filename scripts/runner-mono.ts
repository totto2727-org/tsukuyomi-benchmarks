import { Array, Effect, FileSystem, Path, Predicate } from 'effect'

import type { ParticipantSpec, RunnerContext, RustWasiArtifact, TkyWasmArtifacts } from './runner-context.ts'
import {
  buildBloodNativeTarget,
  buildBloodWasmTarget,
  buildGoTarget,
  buildMoonBitNativeTarget,
  buildMoonBitWasmGcTarget,
  buildOptionalRustWasi,
  buildOptionalTkyWasm,
  buildRustTarget,
  buildTkyTarget,
  extractLastNumericLine,
  makeWasmJspiArgs,
  makeWasmtimeGcArgs,
  measureArtifact,
  measureGoSize,
  runWorkloadAbba,
} from './runner-context.ts'
import type { ArtifactSize } from './schema.ts'

interface MonoWorkload {
  id: string
  arg: string
  moonExport: string
  bloodEntry: string
}

const MONO_WORKLOADS: MonoWorkload[] = [
  { id: 'mono_aos_struct_scan', arg: 'aos', moonExport: 'run_aos', bloodEntry: 'suite_mono_blood.aos.main' },
  {
    id: 'mono_narrow_array_i8_f32',
    arg: 'narrow',
    moonExport: 'run_narrow',
    bloodEntry: 'suite_mono_blood.narrow.main',
  },
  {
    id: 'mono_generic_hof_pipeline',
    arg: 'hof',
    moonExport: 'run_hof',
    bloodEntry: 'suite_mono_blood.hof.main',
  },
  {
    id: 'mono_generic_container_sort',
    arg: 'sort',
    moonExport: 'run_sort',
    bloodEntry: 'suite_mono_blood.sort.main',
  },
]

interface BinaryArtifact {
  path: string
  size: ArtifactSize | undefined
  compileMs: number
}

const buildOptionalGo = Effect.fn('suite.mono.buildGo')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  outputPath: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const hasMod = yield* fs.exists(pathSvc.join(opts.projectDir, 'go.mod')).pipe(Effect.orElseSucceed(() => false))
  if (!Predicate.isString(opts.ctx.tools.go) || !hasMod) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const built = yield* buildGoTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    outputPath: opts.outputPath,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const size = yield* measureGoSize({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    strippedPath: opts.outputPath,
  })
  const artifact: BinaryArtifact | undefined = { path: opts.outputPath, size, compileMs: built.wallMs }
  return artifact
})

const buildOptionalMoonNative = Effect.fn('suite.mono.buildMoonNative')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  targetDir: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const hasMod = yield* fs.exists(pathSvc.join(opts.projectDir, 'moon.mod')).pipe(Effect.orElseSucceed(() => false))
  if (!Predicate.isString(opts.ctx.tools.moon) || !hasMod) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const built = yield* buildMoonBitNativeTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    targetDir: opts.targetDir,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const binPath = pathSvc.join(opts.targetDir, 'native', 'release', 'build', 'cmd', 'cmd.exe')
  const size = yield* measureArtifact({ ctx: opts.ctx, path: binPath, isWasm: false })
  const artifact: BinaryArtifact | undefined = { path: binPath, size, compileMs: built.wallMs }
  return artifact
})

const buildOptionalMoonWasmGc = Effect.fn('suite.mono.buildMoonWasmGc')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  targetDir: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const hasMod = yield* fs.exists(pathSvc.join(opts.projectDir, 'moon.mod')).pipe(Effect.orElseSucceed(() => false))
  if (!Predicate.isString(opts.ctx.tools.moon) || !Predicate.isString(opts.ctx.tools.wasmtime) || !hasMod) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const built = yield* buildMoonBitWasmGcTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    targetDir: opts.targetDir,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const wasmPath = pathSvc.join(opts.targetDir, 'wasm-gc', 'release', 'build', 'lib', 'lib.wasm')
  const size = yield* measureArtifact({ ctx: opts.ctx, path: wasmPath, isWasm: true })
  const artifact: BinaryArtifact | undefined = { path: wasmPath, size, compileMs: built.wallMs }
  return artifact
})

const buildOptionalBloodNative = Effect.fn('suite.mono.buildBloodNative')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  outputPath: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const hasPkg = yield* fs
    .exists(pathSvc.join(opts.projectDir, 'package.blood'))
    .pipe(Effect.orElseSucceed(() => false))
  if (!Predicate.isString(opts.ctx.tools.blood) || !hasPkg) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const built = yield* buildBloodNativeTarget({
    ctx: opts.ctx,
    projectDir: opts.projectDir,
    entry: 'suite_mono_blood.main',
    outputPath: opts.outputPath,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    const missing: BinaryArtifact | undefined = undefined
    return missing
  }
  const size = yield* measureArtifact({ ctx: opts.ctx, path: opts.outputPath, isWasm: false })
  const artifact: BinaryArtifact | undefined = { path: opts.outputPath, size, compileMs: built.wallMs }
  return artifact
})

const buildBloodWasmMap = Effect.fn('suite.mono.buildBloodWasm')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  outDir: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const map = new Map<string, BinaryArtifact>()
  const hasPkg = yield* fs
    .exists(pathSvc.join(opts.projectDir, 'package.blood'))
    .pipe(Effect.orElseSucceed(() => false))
  if (
    !Predicate.isString(opts.ctx.tools.blood) ||
    !Predicate.isString(opts.ctx.tools.wasmLd) ||
    !Predicate.isString(opts.ctx.tools.wasmtime) ||
    !hasPkg
  ) {
    return map
  }
  const dbDir = pathSvc.join(opts.outDir, 'blood-wasm-db')
  yield* Effect.forEach(MONO_WORKLOADS, (workload) =>
    Effect.gen(function* () {
      const outPath = pathSvc.join(opts.outDir, `mono_blood_${workload.arg}.wasm`)
      const built = yield* buildBloodWasmTarget({
        ctx: opts.ctx,
        projectDir: opts.projectDir,
        entry: workload.bloodEntry,
        outputPath: outPath,
        dbDir,
      })
      if (Predicate.isNotNullish(built)) {
        const size = yield* measureArtifact({ ctx: opts.ctx, path: built.path, isWasm: true })
        map.set(workload.id, { path: built.path, size, compileMs: built.wallMs })
      }
    }),
  )
  return map
})

interface MonoArtifacts {
  tkyBin: string
  tkyNatSize: ArtifactSize
  tkyNatCompileMs: number
  rustBin: string
  rustSize: ArtifactSize
  rustCompileMs: number
  tkyWasm: TkyWasmArtifacts
  rustWasi: RustWasiArtifact | undefined
  goBin: BinaryArtifact | undefined
  moonBin: BinaryArtifact | undefined
  moonWasm: BinaryArtifact | undefined
  bloodBin: BinaryArtifact | undefined
  bloodWasm: Map<string, BinaryArtifact>
  jsEntry: string | undefined
}

const pushOptionalNativeSpecs = (
  specs: ParticipantSpec[],
  art: MonoArtifacts,
  opts: { ctx: RunnerContext; workload: MonoWorkload },
): void => {
  if (Predicate.isNotNullish(art.goBin)) {
    specs.push({
      target: 'go-native',
      cmd: art.goBin.path,
      args: [opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: art.goBin.size,
      compileMs: art.goBin.compileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'native',
    })
  }
  if (Predicate.isNotNullish(art.moonBin)) {
    specs.push({
      target: 'moonbit-native',
      cmd: art.moonBin.path,
      args: [opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: art.moonBin.size,
      compileMs: art.moonBin.compileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'native',
    })
  }
  if (Predicate.isNotNullish(art.bloodBin)) {
    specs.push({
      target: 'blood-native',
      cmd: art.bloodBin.path,
      args: [opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: art.bloodBin.size,
      compileMs: art.bloodBin.compileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'native',
    })
  }
  if (Predicate.isString(art.jsEntry)) {
    specs.push({
      target: 'js-node',
      cmd: opts.ctx.tools.node,
      args: [art.jsEntry, opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      checksumKey: opts.workload.id,
      runtime: 'node-v8',
    })
  }
}

const pushOptionalWasmSpecs = (
  specs: ParticipantSpec[],
  art: MonoArtifacts,
  opts: { ctx: RunnerContext; workload: MonoWorkload },
): void => {
  if (Predicate.isString(art.tkyWasm.cmPath) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    specs.push({
      target: 'tky-wasm-cm',
      cmd: opts.ctx.tools.wasmtime,
      args: ['run', art.tkyWasm.cmPath, opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: art.tkyWasm.cmSize,
      compileMs: art.tkyWasm.cmCompileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'wasmtime',
    })
  }
  if (Predicate.isString(art.tkyWasm.jspiPath)) {
    specs.push({
      target: 'tky-wasm-jspi',
      cmd: opts.ctx.tools.node,
      args: makeWasmJspiArgs(art.tkyWasm.jspiPath, [opts.workload.arg]),
      cwd: opts.ctx.tools.repoRoot,
      size: art.tkyWasm.jspiSize,
      compileMs: art.tkyWasm.jspiCompileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'node-jspi',
    })
  }
  if (Predicate.isNotNullish(art.rustWasi) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    specs.push({
      target: 'rust-wasm32-wasip2',
      cmd: opts.ctx.tools.wasmtime,
      args: ['run', art.rustWasi.path, opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: art.rustWasi.size,
      compileMs: art.rustWasi.compileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'wasmtime',
    })
  }
  if (Predicate.isNotNullish(art.moonWasm) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    specs.push({
      target: 'moonbit-wasm-gc',
      cmd: opts.ctx.tools.wasmtime,
      args: makeWasmtimeGcArgs(art.moonWasm.path, opts.workload.moonExport),
      cwd: opts.ctx.tools.repoRoot,
      size: art.moonWasm.size,
      compileMs: art.moonWasm.compileMs,
      extractChecksum: extractLastNumericLine,
      buildProfile: 'release',
      runtime: 'wasmtime-gc',
    })
  }
  const bloodWasmBin = art.bloodWasm.get(opts.workload.id)
  if (Predicate.isNotNullish(bloodWasmBin) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    specs.push({
      target: 'blood-wasm',
      cmd: opts.ctx.tools.wasmtime,
      args: ['run', bloodWasmBin.path],
      cwd: opts.ctx.tools.repoRoot,
      size: bloodWasmBin.size,
      compileMs: bloodWasmBin.compileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'wasmtime-wasip1',
    })
  }
}

const buildMonoSpecs = (opts: {
  ctx: RunnerContext
  art: MonoArtifacts
  workload: MonoWorkload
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
      buildProfile: 'release',
      runtime: 'native',
    },
    {
      target: 'rust-native',
      cmd: opts.art.rustBin,
      args: [opts.workload.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.art.rustSize,
      compileMs: opts.art.rustCompileMs,
      checksumKey: opts.workload.id,
      buildProfile: 'release',
      runtime: 'native',
    },
  ]
  pushOptionalWasmSpecs(specs, opts.art, opts)
  pushOptionalNativeSpecs(specs, opts.art, opts)
  return specs
}

const collectPrimaryMonoArtifacts = Effect.fn('suite.mono.collectPrimary')(function* (
  ctx: RunnerContext,
  outDir: string,
) {
  const pathSvc = yield* Path.Path
  const suiteDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-mono')
  const tkyDir = pathSvc.join(suiteDir, 'tky')
  const rustDir = pathSvc.join(suiteDir, 'rust')
  const tkyBin = pathSvc.join(outDir, 'mono_tky')
  const tkyNatBuild = yield* buildTkyTarget({ ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const tkyNatSize = yield* measureArtifact({ ctx, path: tkyBin, isWasm: false })
  const tkyWasm = yield* buildOptionalTkyWasm({ ctx, projectDir: tkyDir, stem: 'mono_tky', outDir })
  const rustBuild = yield* buildRustTarget({ ctx, crateDir: rustDir })
  const rustBin = pathSvc.join(rustDir, 'target', 'release', 'suite-mono-rust')
  const rustSize = yield* measureArtifact({ ctx, path: rustBin, isWasm: false })
  const rustWasi = yield* buildOptionalRustWasi({ ctx, crateDir: rustDir, binName: 'suite-mono-rust', outDir })
  return {
    tkyBin,
    tkyNatSize,
    tkyNatCompileMs: tkyNatBuild.wallMs,
    rustBin,
    rustSize,
    rustCompileMs: rustBuild.wallMs,
    tkyWasm,
    rustWasi,
  }
})

const collectMonoArtifacts = Effect.fn('suite.mono.collectArtifacts')(function* (ctx: RunnerContext, outDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const suiteDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-mono')
  const bloodDir = pathSvc.join(suiteDir, 'blood')
  const jsPath = pathSvc.join(suiteDir, 'js', 'main.js')
  const primary = yield* collectPrimaryMonoArtifacts(ctx, outDir)
  const goBin = yield* buildOptionalGo({
    ctx,
    projectDir: pathSvc.join(suiteDir, 'go'),
    outputPath: pathSvc.join(outDir, 'mono_go'),
  })
  const moonDir = pathSvc.join(suiteDir, 'moonbit')
  const moonTargetDir = pathSvc.join(outDir, 'moonbit')
  const moonBin = yield* buildOptionalMoonNative({ ctx, projectDir: moonDir, targetDir: moonTargetDir })
  const moonWasm = yield* buildOptionalMoonWasmGc({ ctx, projectDir: moonDir, targetDir: moonTargetDir })
  const bloodBin = yield* buildOptionalBloodNative({
    ctx,
    projectDir: bloodDir,
    outputPath: pathSvc.join(outDir, 'mono_blood'),
  })
  const bloodWasm = yield* buildBloodWasmMap({ ctx, projectDir: bloodDir, outDir })
  const hasJs = yield* fs.exists(jsPath).pipe(Effect.orElseSucceed(() => false))
  const art: MonoArtifacts = {
    ...primary,
    goBin,
    moonBin,
    moonWasm,
    bloodBin,
    bloodWasm,
    jsEntry: hasJs ? jsPath : undefined,
  }
  return art
})

export const runSuiteMono = Effect.fn('suite.mono')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const outDir = pathSvc.join(ctx.workDir, 'mono')
  const art = yield* collectMonoArtifacts(ctx, outDir)
  const rows = yield* Effect.forEach(MONO_WORKLOADS, (workload) => {
    const specs = buildMonoSpecs({ ctx, art, workload })
    return runWorkloadAbba({ ctx, suite: 'suite-mono', workload: workload.id, specs })
  })
  return Array.flatten(rows)
})
