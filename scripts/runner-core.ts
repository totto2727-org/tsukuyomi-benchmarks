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

interface CoreWorkload {
  id: string
  arg: string
  moonExport: string
  bloodEntry: string
}

interface DevWorkload {
  id: string
  arg: string
  checksumKey: string
}

const CORE_WORKLOADS: CoreWorkload[] = [
  { id: 'w1_pure_cpu', arg: 'w1', moonExport: 'run_w1', bloodEntry: 'suite_core_blood.w1.main' },
  { id: 'w2_adt_memory', arg: 'w2', moonExport: 'run_w2', bloodEntry: 'suite_core_blood.w2.main' },
  { id: 'w3_buffer_scan', arg: 'w3', moonExport: 'run_w3', bloodEntry: 'suite_core_blood.w3.main' },
  { id: 'w4_effect_handlers', arg: 'w4', moonExport: 'run_w4', bloodEntry: 'suite_core_blood.w4.main' },
  { id: 'w5_simd_math', arg: 'w5', moonExport: 'run_w5', bloodEntry: 'suite_core_blood.w5.main' },
]

const DEV_WORKLOADS: DevWorkload[] = [
  { id: 'w1_pure_cpu__dev', arg: 'w1', checksumKey: 'w1_pure_cpu' },
  { id: 'w2_adt_memory__dev', arg: 'w2', checksumKey: 'w2_adt_memory' },
]

interface BinaryArtifact {
  path: string
  size: ArtifactSize | undefined
  compileMs: number
}

const noArtifact = (): BinaryArtifact | undefined => undefined

const fileExists = Effect.fn('suite.core.fileExists')(function* (filePath: string) {
  const fs = yield* FileSystem.FileSystem
  return yield* fs.exists(filePath).pipe(Effect.orElseSucceed(() => false))
})

const buildOptionalGo = Effect.fn('suite.core.buildGo')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  outputPath: string
  dev: boolean
}) {
  const pathSvc = yield* Path.Path
  if (!Predicate.isString(opts.ctx.tools.go) || !(yield* fileExists(pathSvc.join(opts.projectDir, 'go.mod')))) {
    return noArtifact()
  }
  const built = yield* buildGoTarget({ ...opts, noOpt: opts.dev }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    return noArtifact()
  }
  const size = opts.dev
    ? yield* measureArtifact({ ctx: opts.ctx, path: opts.outputPath, isWasm: false })
    : yield* measureGoSize({ ctx: opts.ctx, projectDir: opts.projectDir, strippedPath: opts.outputPath })
  return { path: opts.outputPath, size, compileMs: built.wallMs }
})

const buildOptionalMoonNative = Effect.fn('suite.core.buildMoonNative')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  targetDir: string
  dev: boolean
}) {
  const pathSvc = yield* Path.Path
  if (!Predicate.isString(opts.ctx.tools.moon) || !(yield* fileExists(pathSvc.join(opts.projectDir, 'moon.mod')))) {
    return noArtifact()
  }
  const built = yield* buildMoonBitNativeTarget(opts).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    return noArtifact()
  }
  const binPath = pathSvc.join(opts.targetDir, 'native', opts.dev ? 'debug' : 'release', 'build', 'cmd', 'cmd.exe')
  const size = yield* measureArtifact({ ctx: opts.ctx, path: binPath, isWasm: false })
  return { path: binPath, size, compileMs: built.wallMs }
})

const buildOptionalMoonWasmGc = Effect.fn('suite.core.buildMoonWasmGc')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  targetDir: string
}) {
  const pathSvc = yield* Path.Path
  const ready =
    Predicate.isString(opts.ctx.tools.moon) &&
    Predicate.isString(opts.ctx.tools.wasmtime) &&
    (yield* fileExists(pathSvc.join(opts.projectDir, 'moon.mod')))
  if (!ready) {
    return noArtifact()
  }
  const built = yield* buildMoonBitWasmGcTarget(opts).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    return noArtifact()
  }
  const wasmPath = pathSvc.join(opts.targetDir, 'wasm-gc', 'release', 'build', 'lib', 'lib.wasm')
  const size = yield* measureArtifact({ ctx: opts.ctx, path: wasmPath, isWasm: true })
  return { path: wasmPath, size, compileMs: built.wallMs }
})

const buildOptionalBloodNative = Effect.fn('suite.core.buildBloodNative')(function* (opts: {
  ctx: RunnerContext
  projectDir: string
  outputPath: string
  dev: boolean
}) {
  const pathSvc = yield* Path.Path
  const ready =
    Predicate.isString(opts.ctx.tools.blood) && (yield* fileExists(pathSvc.join(opts.projectDir, 'package.blood')))
  if (!ready) {
    return noArtifact()
  }
  const built = yield* buildBloodNativeTarget(opts).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(built)) {
    return noArtifact()
  }
  const size = yield* measureArtifact({ ctx: opts.ctx, path: opts.outputPath, isWasm: false })
  return { path: opts.outputPath, size, compileMs: built.wallMs }
})

const buildBloodWasmMap = Effect.fn('suite.core.buildBloodWasm')(function* (opts: {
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
  yield* Effect.forEach(CORE_WORKLOADS, (workload) =>
    Effect.gen(function* () {
      const outPath = pathSvc.join(opts.outDir, `core_blood_${workload.arg}.wasm`)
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

interface CoreArtifacts {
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

interface CoreDevArtifacts {
  tkyBin: string
  tkySize: ArtifactSize
  tkyCompileMs: number
  rustBin: string
  rustSize: ArtifactSize
  rustCompileMs: number
  bloodBin: BinaryArtifact | undefined
  goBin: BinaryArtifact | undefined
  moonBin: BinaryArtifact | undefined
}

const makeCoreSpec = (opts: {
  target: ParticipantSpec['target']
  cmd: string
  args: string[]
  cwd: string
  size?: ArtifactSize | undefined
  compileMs?: number | undefined
  checksumKey?: string | undefined
  extractChecksum?: ((stdout: string) => string) | undefined
  checkLeak?: boolean | undefined
  buildProfile?: ParticipantSpec['buildProfile']
  runtime: string
}): ParticipantSpec => opts

const pushOptionalNativeSpecs = (
  specs: ParticipantSpec[],
  art: CoreArtifacts,
  opts: { ctx: RunnerContext; workload: CoreWorkload },
): void => {
  const { repoRoot, node } = opts.ctx.tools
  const { arg, id } = opts.workload
  if (Predicate.isNotNullish(art.goBin)) {
    specs.push(
      makeCoreSpec({
        target: 'go-native',
        cmd: art.goBin.path,
        args: [arg],
        cwd: repoRoot,
        size: art.goBin.size,
        compileMs: art.goBin.compileMs,
        checksumKey: id,
        buildProfile: 'release',
        runtime: 'native',
      }),
    )
  }
  if (Predicate.isNotNullish(art.moonBin)) {
    specs.push(
      makeCoreSpec({
        target: 'moonbit-native',
        cmd: art.moonBin.path,
        args: [arg],
        cwd: repoRoot,
        size: art.moonBin.size,
        compileMs: art.moonBin.compileMs,
        checksumKey: id,
        buildProfile: 'release',
        runtime: 'native',
      }),
    )
  }
  if (Predicate.isNotNullish(art.bloodBin)) {
    specs.push(
      makeCoreSpec({
        target: 'blood-native',
        cmd: art.bloodBin.path,
        args: [arg],
        cwd: repoRoot,
        size: art.bloodBin.size,
        compileMs: art.bloodBin.compileMs,
        checksumKey: id,
        buildProfile: 'release',
        runtime: 'native',
      }),
    )
  }
  if (Predicate.isString(art.jsEntry)) {
    specs.push(
      makeCoreSpec({
        target: 'js-node',
        cmd: node,
        args: [art.jsEntry, arg],
        cwd: repoRoot,
        checksumKey: id,
        runtime: 'node-v8',
      }),
    )
  }
}

const pushOptionalWasmSpecs = (
  specs: ParticipantSpec[],
  art: CoreArtifacts,
  opts: { ctx: RunnerContext; workload: CoreWorkload },
): void => {
  const { repoRoot, node, wasmtime } = opts.ctx.tools
  const { arg, id, moonExport } = opts.workload
  if (Predicate.isString(art.tkyWasm.cmPath) && Predicate.isString(wasmtime)) {
    specs.push(
      makeCoreSpec({
        target: 'tky-wasm-cm',
        cmd: wasmtime,
        args: ['run', art.tkyWasm.cmPath, arg],
        cwd: repoRoot,
        size: art.tkyWasm.cmSize,
        compileMs: art.tkyWasm.cmCompileMs,
        checksumKey: id,
        buildProfile: 'release',
        runtime: 'wasmtime',
      }),
    )
  }
  if (Predicate.isString(art.tkyWasm.jspiPath)) {
    specs.push(
      makeCoreSpec({
        target: 'tky-wasm-jspi',
        cmd: node,
        args: makeWasmJspiArgs(art.tkyWasm.jspiPath, [arg]),
        cwd: repoRoot,
        size: art.tkyWasm.jspiSize,
        compileMs: art.tkyWasm.jspiCompileMs,
        checksumKey: id,
        buildProfile: 'release',
        runtime: 'node-jspi',
      }),
    )
  }
  if (Predicate.isNotNullish(art.rustWasi) && Predicate.isString(wasmtime)) {
    specs.push(
      makeCoreSpec({
        target: 'rust-wasm32-wasip2',
        cmd: wasmtime,
        args: ['run', art.rustWasi.path, arg],
        cwd: repoRoot,
        size: art.rustWasi.size,
        compileMs: art.rustWasi.compileMs,
        checksumKey: id,
        buildProfile: 'release',
        runtime: 'wasmtime',
      }),
    )
  }
  if (Predicate.isNotNullish(art.moonWasm) && Predicate.isString(wasmtime)) {
    specs.push(
      makeCoreSpec({
        target: 'moonbit-wasm-gc',
        cmd: wasmtime,
        args: makeWasmtimeGcArgs(art.moonWasm.path, moonExport),
        cwd: repoRoot,
        size: art.moonWasm.size,
        compileMs: art.moonWasm.compileMs,
        extractChecksum: extractLastNumericLine,
        buildProfile: 'release',
        runtime: 'wasmtime-gc',
      }),
    )
  }
  const bloodWasmBin = art.bloodWasm.get(id)
  if (Predicate.isNotNullish(bloodWasmBin) && Predicate.isString(wasmtime)) {
    specs.push(
      makeCoreSpec({
        target: 'blood-wasm',
        cmd: wasmtime,
        args: ['run', bloodWasmBin.path],
        cwd: repoRoot,
        size: bloodWasmBin.size,
        compileMs: bloodWasmBin.compileMs,
        checksumKey: id,
        buildProfile: 'release',
        runtime: 'wasmtime-wasip1',
      }),
    )
  }
}

const buildCoreSpecs = (opts: {
  ctx: RunnerContext
  art: CoreArtifacts
  workload: CoreWorkload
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

const buildCoreDevSpecs = (opts: {
  ctx: RunnerContext
  art: CoreDevArtifacts
  workload: DevWorkload
}): ParticipantSpec[] => {
  const { repoRoot } = opts.ctx.tools
  const { arg, checksumKey } = opts.workload
  const specs: ParticipantSpec[] = [
    makeCoreSpec({
      target: 'tky-native',
      cmd: opts.art.tkyBin,
      args: [arg],
      cwd: repoRoot,
      size: opts.art.tkySize,
      compileMs: opts.art.tkyCompileMs,
      checksumKey,
      checkLeak: true,
      buildProfile: 'dev',
      runtime: 'native',
    }),
    makeCoreSpec({
      target: 'rust-native',
      cmd: opts.art.rustBin,
      args: [arg],
      cwd: repoRoot,
      size: opts.art.rustSize,
      compileMs: opts.art.rustCompileMs,
      checksumKey,
      buildProfile: 'dev',
      runtime: 'native',
    }),
  ]
  const optBins: Array<{ target: ParticipantSpec['target']; bin: BinaryArtifact | undefined }> = [
    { target: 'blood-native', bin: opts.art.bloodBin },
    { target: 'go-native', bin: opts.art.goBin },
    { target: 'moonbit-native', bin: opts.art.moonBin },
  ]
  Array.forEach(optBins, (item) => {
    if (Predicate.isNotNullish(item.bin)) {
      specs.push(
        makeCoreSpec({
          target: item.target,
          cmd: item.bin.path,
          args: [arg],
          cwd: repoRoot,
          size: item.bin.size,
          compileMs: item.bin.compileMs,
          checksumKey,
          buildProfile: 'dev',
          runtime: 'native',
        }),
      )
    }
  })
  return specs
}

const collectPrimaryReleaseArtifacts = Effect.fn('suite.core.collectPrimary')(function* (
  ctx: RunnerContext,
  outDir: string,
) {
  const pathSvc = yield* Path.Path
  const suiteDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-core')
  const tkyDir = pathSvc.join(suiteDir, 'tky')
  const rustDir = pathSvc.join(suiteDir, 'rust')
  const tkyBin = pathSvc.join(outDir, 'core_tky')
  const tkyNatBuild = yield* buildTkyTarget({ ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const tkyNatSize = yield* measureArtifact({ ctx, path: tkyBin, isWasm: false })
  const tkyWasm = yield* buildOptionalTkyWasm({ ctx, projectDir: tkyDir, stem: 'core_tky', outDir })
  const rustBuild = yield* buildRustTarget({ ctx, crateDir: rustDir })
  const rustBin = pathSvc.join(rustDir, 'target', 'release', 'suite-core-rust')
  const rustSize = yield* measureArtifact({ ctx, path: rustBin, isWasm: false })
  const rustWasi = yield* buildOptionalRustWasi({ ctx, crateDir: rustDir, binName: 'suite-core-rust', outDir })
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

const collectReleaseArtifacts = Effect.fn('suite.core.collectRelease')(function* (ctx: RunnerContext, outDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const suiteDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-core')
  const bloodDir = pathSvc.join(suiteDir, 'blood')
  const jsPath = pathSvc.join(suiteDir, 'js', 'main.js')
  const primary = yield* collectPrimaryReleaseArtifacts(ctx, outDir)
  const goBin = yield* buildOptionalGo({
    ctx,
    projectDir: pathSvc.join(suiteDir, 'go'),
    outputPath: pathSvc.join(outDir, 'core_go'),
    dev: false,
  })
  const moonDir = pathSvc.join(suiteDir, 'moonbit')
  const moonTargetDir = pathSvc.join(outDir, 'moonbit')
  const moonBin = yield* buildOptionalMoonNative({ ctx, projectDir: moonDir, targetDir: moonTargetDir, dev: false })
  const moonWasm = yield* buildOptionalMoonWasmGc({ ctx, projectDir: moonDir, targetDir: moonTargetDir })
  const bloodBin = yield* buildOptionalBloodNative({
    ctx,
    projectDir: bloodDir,
    outputPath: pathSvc.join(outDir, 'core_blood'),
    dev: false,
  })
  const bloodWasm = yield* buildBloodWasmMap({ ctx, projectDir: bloodDir, outDir })
  const hasJs = yield* fs.exists(jsPath).pipe(Effect.orElseSucceed(() => false))
  const art: CoreArtifacts = {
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

const collectDevArtifacts = Effect.fn('suite.core.collectDev')(function* (ctx: RunnerContext, outDir: string) {
  const pathSvc = yield* Path.Path
  const suiteDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-core')
  const tkyDir = pathSvc.join(suiteDir, 'tky')
  const rustDir = pathSvc.join(suiteDir, 'rust')
  const goDir = pathSvc.join(suiteDir, 'go')
  const moonDir = pathSvc.join(suiteDir, 'moonbit')
  const bloodDir = pathSvc.join(suiteDir, 'blood')

  const tkyBin = pathSvc.join(outDir, 'core_tky_dev')
  const tkyBuild = yield* buildTkyTarget({ ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin, dev: true })
  const tkySize = yield* measureArtifact({ ctx, path: tkyBin, isWasm: false })

  const rustBuild = yield* buildRustTarget({ ctx, crateDir: rustDir, dev: true })
  const rustBin = pathSvc.join(rustDir, 'target', 'debug', 'suite-core-rust')
  const rustSize = yield* measureArtifact({ ctx, path: rustBin, isWasm: false })

  const bloodBin = yield* buildOptionalBloodNative({
    ctx,
    projectDir: bloodDir,
    outputPath: pathSvc.join(outDir, 'core_blood_dev'),
    dev: true,
  })
  const goBin = yield* buildOptionalGo({
    ctx,
    projectDir: goDir,
    outputPath: pathSvc.join(outDir, 'core_go_dev'),
    dev: true,
  })
  const moonBin = yield* buildOptionalMoonNative({
    ctx,
    projectDir: moonDir,
    targetDir: pathSvc.join(outDir, 'moonbit'),
    dev: true,
  })

  const art: CoreDevArtifacts = {
    tkyBin,
    tkySize,
    tkyCompileMs: tkyBuild.wallMs,
    rustBin,
    rustSize,
    rustCompileMs: rustBuild.wallMs,
    bloodBin,
    goBin,
    moonBin,
  }
  return art
})

export const runSuiteCore = Effect.fn('suite.core')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const outDir = pathSvc.join(ctx.workDir, 'core')
  const art = yield* collectReleaseArtifacts(ctx, outDir)
  const releaseRows = yield* Effect.forEach(CORE_WORKLOADS, (workload) => {
    const specs = buildCoreSpecs({ ctx, art, workload })
    return runWorkloadAbba({ ctx, suite: 'suite-core', workload: workload.id, specs })
  })
  const devArt = yield* collectDevArtifacts(ctx, outDir)
  const devRows = yield* Effect.forEach(DEV_WORKLOADS, (workload) => {
    const specs = buildCoreDevSpecs({ ctx, art: devArt, workload })
    return runWorkloadAbba({ ctx, suite: 'suite-core', workload: workload.id, specs })
  })
  return [...Array.flatten(releaseRows), ...Array.flatten(devRows)]
})
