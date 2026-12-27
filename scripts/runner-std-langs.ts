import { Array, Console, Effect, FileSystem, Path, Predicate } from 'effect'

import type { ParticipantSpec, RunnerContext } from './runner-context.ts'
import {
  buildBloodNativeTarget,
  buildBloodWasmTarget,
  buildGoTarget,
  buildMoonBitNativeTarget,
  buildMoonBitWasmGcTarget,
  buildRustTarget,
  buildTkyTarget,
  extractLastNumericLine,
  makeWasmtimeGcArgs,
  measureArtifact,
  measureGoSize,
  runWorkloadAbba,
} from './runner-context.ts'
import { describeCauseLeaf } from './runner-lang-builders.ts'

export interface StdExtraLangSpec {
  withGo?: boolean | undefined
  moonExport?: string | undefined
  bloodWasmEntry?: string | undefined
  withBlood?: boolean | undefined
  withJs?: boolean | undefined
}

const appendGoSpec = Effect.fn('suite.std.appendGo')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  outDir: string
  workload: string
  checksumKey: string
}) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.go)) {
    return Array.empty<ParticipantSpec>()
  }
  const goDir = pathSvc.join(opts.baseDir, 'go')
  const goBin = pathSvc.join(opts.outDir, `${opts.workload}_go`)
  const built = yield* buildGoTarget({ ctx: opts.ctx, projectDir: goDir, outputPath: goBin }).pipe(
    Effect.catch((error) =>
      Console.warn(`[go-native skip] ${opts.workload}: ${describeCauseLeaf(error)}`).pipe(Effect.as(undefined)),
    ),
  )
  if (Predicate.isNullish(built)) {
    return Array.empty<ParticipantSpec>()
  }
  const size = yield* measureGoSize({ ctx: opts.ctx, projectDir: goDir, strippedPath: goBin })
  const spec: ParticipantSpec = {
    target: 'go-native',
    cmd: goBin,
    args: [],
    cwd: opts.ctx.tools.repoRoot,
    size,
    compileMs: built.wallMs,
    checksumKey: opts.checksumKey,
  }
  return [spec]
})

const appendMoonSpecs = Effect.fn('suite.std.appendMoon')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  exportName: string
  checksumKey: string
}) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.moon)) {
    return Array.empty<ParticipantSpec>()
  }
  const moonDir = pathSvc.join(opts.baseDir, 'moonbit')
  const targetDir = pathSvc.join(opts.ctx.workDir, 'moon-target', opts.exportName)
  const extras: ParticipantSpec[] = []
  const natBuilt = yield* buildMoonBitNativeTarget({ ctx: opts.ctx, projectDir: moonDir, targetDir }).pipe(
    Effect.catch((error) =>
      Console.warn(`[moonbit-native skip] ${opts.exportName}: ${describeCauseLeaf(error)}`).pipe(Effect.as(undefined)),
    ),
  )
  if (Predicate.isNotNullish(natBuilt)) {
    const natBin = pathSvc.join(targetDir, 'native', 'release', 'build', 'cmd', 'cmd.exe')
    const size = yield* measureArtifact({ ctx: opts.ctx, path: natBin, isWasm: false })
    extras.push({
      target: 'moonbit-native',
      cmd: natBin,
      args: [],
      cwd: opts.ctx.tools.repoRoot,
      size,
      compileMs: natBuilt.wallMs,
      checksumKey: opts.checksumKey,
      buildProfile: 'release',
      runtime: 'native',
    })
  }
  if (Predicate.isString(opts.ctx.tools.wasmtime)) {
    const gcBuilt = yield* buildMoonBitWasmGcTarget({ ctx: opts.ctx, projectDir: moonDir, targetDir }).pipe(
      Effect.catch((error) =>
        Console.warn(`[moonbit-wasm-gc skip] ${opts.exportName}: ${describeCauseLeaf(error)}`).pipe(
          Effect.as(undefined),
        ),
      ),
    )
    if (Predicate.isNotNullish(gcBuilt)) {
      const wasmPath = pathSvc.join(targetDir, 'wasm-gc', 'release', 'build', 'lib', 'lib.wasm')
      const size = yield* measureArtifact({ ctx: opts.ctx, path: wasmPath, isWasm: true })
      extras.push({
        target: 'moonbit-wasm-gc',
        cmd: opts.ctx.tools.wasmtime,
        args: makeWasmtimeGcArgs(wasmPath, opts.exportName),
        cwd: opts.ctx.tools.repoRoot,
        size,
        compileMs: gcBuilt.wallMs,
        extractChecksum: extractLastNumericLine,
        buildProfile: 'release',
        runtime: 'wasmtime-gc',
      })
    }
  }
  return extras
})

const appendBloodSpecs = Effect.fn('suite.std.appendBlood')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  outDir: string
  workload: string
  checksumKey: string
  wasmEntry?: string | undefined
}) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.blood)) {
    return Array.empty<ParticipantSpec>()
  }
  const bloodDir = pathSvc.join(opts.baseDir, 'blood')
  const dbDir = pathSvc.join(opts.outDir, `${opts.workload}_blood_db`)
  const extras: ParticipantSpec[] = []
  const bloodBin = pathSvc.join(opts.outDir, `${opts.workload}_blood`)
  const natBuilt = yield* buildBloodNativeTarget({
    ctx: opts.ctx,
    projectDir: bloodDir,
    outputPath: bloodBin,
    dbDir,
  }).pipe(
    Effect.catch((error) =>
      Console.warn(`[blood-native skip] ${opts.workload}: ${describeCauseLeaf(error)}`).pipe(Effect.as(undefined)),
    ),
  )
  if (Predicate.isNotNullish(natBuilt)) {
    const size = yield* measureArtifact({ ctx: opts.ctx, path: bloodBin, isWasm: false })
    extras.push({
      target: 'blood-native',
      cmd: bloodBin,
      args: [],
      cwd: opts.ctx.tools.repoRoot,
      size,
      compileMs: natBuilt.wallMs,
      checksumKey: opts.checksumKey,
      buildProfile: 'release',
      runtime: 'native',
    })
  }
  if (Predicate.isString(opts.wasmEntry) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    const wasmOut = pathSvc.join(opts.outDir, `${opts.workload}_blood.wasm`)
    const wasmBuilt = yield* buildBloodWasmTarget({
      ctx: opts.ctx,
      projectDir: bloodDir,
      entry: opts.wasmEntry,
      outputPath: wasmOut,
      dbDir,
    })
    if (Predicate.isNotNullish(wasmBuilt)) {
      const size = yield* measureArtifact({ ctx: opts.ctx, path: wasmBuilt.path, isWasm: true })
      extras.push({
        target: 'blood-wasm',
        cmd: opts.ctx.tools.wasmtime,
        args: ['run', wasmBuilt.path],
        cwd: opts.ctx.tools.repoRoot,
        size,
        compileMs: wasmBuilt.wallMs,
        checksumKey: opts.checksumKey,
        buildProfile: 'release',
        runtime: 'wasmtime-wasip1',
      })
    }
  }
  return extras
})

const appendJsSpec = Effect.fn('suite.std.appendJs')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  checksumKey: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const jsEntry = pathSvc.join(opts.baseDir, 'js', 'main.js')
  const exists = yield* fs.exists(jsEntry).pipe(Effect.orElseSucceed(() => false))
  if (!exists) {
    return Array.empty<ParticipantSpec>()
  }
  const spec: ParticipantSpec = {
    target: 'js-node',
    cmd: opts.ctx.tools.node,
    args: [jsEntry],
    cwd: opts.ctx.tools.repoRoot,
    checksumKey: opts.checksumKey,
  }
  return [spec]
})

export const appendExtraLangSpecs = Effect.fn('suite.std.appendExtraLangs')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  outDir: string
  workload: string
  checksumKey: string
  extra: StdExtraLangSpec
}) {
  const extras: ParticipantSpec[] = []
  if (opts.extra.withGo === true) {
    const goRows = yield* appendGoSpec({
      ctx: opts.ctx,
      baseDir: opts.baseDir,
      outDir: opts.outDir,
      workload: opts.workload,
      checksumKey: opts.checksumKey,
    })
    extras.push(...goRows)
  }
  if (Predicate.isString(opts.extra.moonExport)) {
    const moonRows = yield* appendMoonSpecs({
      ctx: opts.ctx,
      baseDir: opts.baseDir,
      exportName: opts.extra.moonExport,
      checksumKey: opts.checksumKey,
    })
    extras.push(...moonRows)
  }
  if (opts.extra.withBlood === true) {
    const bloodRows = yield* appendBloodSpecs({
      ctx: opts.ctx,
      baseDir: opts.baseDir,
      outDir: opts.outDir,
      workload: opts.workload,
      checksumKey: opts.checksumKey,
      wasmEntry: opts.extra.bloodWasmEntry,
    })
    extras.push(...bloodRows)
  }
  if (opts.extra.withJs === true) {
    const jsRows = yield* appendJsSpec({ ctx: opts.ctx, baseDir: opts.baseDir, checksumKey: opts.checksumKey })
    extras.push(...jsRows)
  }
  return extras
})

const buildTkyAndRustDevSpecs = Effect.fn('suite.std.devTkyRust')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  outDir: string
}) {
  const pathSvc = yield* Path.Path
  const tkyDir = pathSvc.join(opts.baseDir, 'tky')
  const rustDir = pathSvc.join(opts.baseDir, 'rust')
  const tkyBin = pathSvc.join(opts.outDir, 'collections_core_dev_tky')
  const tkyDev = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: tkyDir,
    target: 'native',
    outputPath: tkyBin,
    dev: true,
  })
  const tkySize = yield* measureArtifact({ ctx: opts.ctx, path: tkyBin, isWasm: false })
  const rustDev = yield* buildRustTarget({ ctx: opts.ctx, crateDir: rustDir, dev: true })
  const rustBin = pathSvc.join(rustDir, 'target', 'debug', 'suite-std-collections')
  const rustSize = yield* measureArtifact({ ctx: opts.ctx, path: rustBin, isWasm: false })
  const specs: ParticipantSpec[] = [
    {
      target: 'tky-native',
      cmd: tkyBin,
      args: [],
      cwd: opts.ctx.tools.repoRoot,
      size: tkySize,
      compileMs: tkyDev.wallMs,
      checksumKey: 'collections_core',
      checkLeak: true,
      buildProfile: 'dev',
      runtime: 'native',
    },
    {
      target: 'rust-native',
      cmd: rustBin,
      args: [],
      cwd: opts.ctx.tools.repoRoot,
      size: rustSize,
      compileMs: rustDev.wallMs,
      checksumKey: 'collections_core',
      buildProfile: 'dev',
      runtime: 'native',
    },
  ]
  return specs
})

const buildGoDevSpec = Effect.fn('suite.std.devGo')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  outDir: string
}) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.go)) {
    return Array.empty<ParticipantSpec>()
  }
  const goDir = pathSvc.join(opts.baseDir, 'go')
  const goBin = pathSvc.join(opts.outDir, 'collections_core_dev_go')
  const goDev = yield* buildGoTarget({
    ctx: opts.ctx,
    projectDir: goDir,
    outputPath: goBin,
    dev: true,
    noOpt: true,
  }).pipe(
    Effect.catch((error) =>
      Console.warn(`[go-native dev skip] collections_core__dev: ${describeCauseLeaf(error)}`).pipe(
        Effect.as(undefined),
      ),
    ),
  )
  if (Predicate.isNullish(goDev)) {
    return Array.empty<ParticipantSpec>()
  }
  const goSize = yield* measureArtifact({ ctx: opts.ctx, path: goBin, isWasm: false })
  const spec: ParticipantSpec = {
    target: 'go-native',
    cmd: goBin,
    args: [],
    cwd: opts.ctx.tools.repoRoot,
    size: goSize,
    compileMs: goDev.wallMs,
    checksumKey: 'collections_core',
    buildProfile: 'dev',
    runtime: 'native',
  }
  return [spec]
})

const buildMoonDevSpec = Effect.fn('suite.std.devMoon')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  outDir: string
}) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.moon)) {
    return Array.empty<ParticipantSpec>()
  }
  const moonDir = pathSvc.join(opts.baseDir, 'moonbit')
  const targetDir = pathSvc.join(opts.outDir, 'moon-target')
  const moonDev = yield* buildMoonBitNativeTarget({ ctx: opts.ctx, projectDir: moonDir, targetDir, dev: true }).pipe(
    Effect.catch((error) =>
      Console.warn(`[moonbit-native dev skip] collections_core__dev: ${describeCauseLeaf(error)}`).pipe(
        Effect.as(undefined),
      ),
    ),
  )
  if (Predicate.isNullish(moonDev)) {
    return Array.empty<ParticipantSpec>()
  }
  const moonBin = pathSvc.join(targetDir, 'native', 'debug', 'build', 'cmd', 'cmd.exe')
  const moonSize = yield* measureArtifact({ ctx: opts.ctx, path: moonBin, isWasm: false })
  const spec: ParticipantSpec = {
    target: 'moonbit-native',
    cmd: moonBin,
    args: [],
    cwd: opts.ctx.tools.repoRoot,
    size: moonSize,
    compileMs: moonDev.wallMs,
    checksumKey: 'collections_core',
    buildProfile: 'dev',
    runtime: 'native',
  }
  return [spec]
})

const buildBloodDevSpec = Effect.fn('suite.std.devBlood')(function* (opts: {
  ctx: RunnerContext
  baseDir: string
  outDir: string
}) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.blood)) {
    return Array.empty<ParticipantSpec>()
  }
  const bloodDir = pathSvc.join(opts.baseDir, 'blood')
  const bloodBin = pathSvc.join(opts.outDir, 'collections_core_dev_blood')
  const bloodDev = yield* buildBloodNativeTarget({
    ctx: opts.ctx,
    projectDir: bloodDir,
    outputPath: bloodBin,
    dev: true,
  }).pipe(
    Effect.catch((error) =>
      Console.warn(`[blood-native dev skip] collections_core__dev: ${describeCauseLeaf(error)}`).pipe(
        Effect.as(undefined),
      ),
    ),
  )
  if (Predicate.isNullish(bloodDev)) {
    return Array.empty<ParticipantSpec>()
  }
  const bloodSize = yield* measureArtifact({ ctx: opts.ctx, path: bloodBin, isWasm: false })
  const spec: ParticipantSpec = {
    target: 'blood-native',
    cmd: bloodBin,
    args: [],
    cwd: opts.ctx.tools.repoRoot,
    size: bloodSize,
    compileMs: bloodDev.wallMs,
    checksumKey: 'collections_core',
    buildProfile: 'dev',
    runtime: 'native',
  }
  return [spec]
})

const buildDevSpecs = Effect.fn('suite.std.buildDevSpecs')(function* (ctx: RunnerContext, outDir: string) {
  const pathSvc = yield* Path.Path
  const baseDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-std', 'collections')
  const coreSpecs = yield* buildTkyAndRustDevSpecs({ ctx, baseDir, outDir })
  const goSpecs = yield* buildGoDevSpec({ ctx, baseDir, outDir })
  const moonSpecs = yield* buildMoonDevSpec({ ctx, baseDir, outDir })
  const bloodSpecs = yield* buildBloodDevSpec({ ctx, baseDir, outDir })
  return [...coreSpecs, ...goSpecs, ...moonSpecs, ...bloodSpecs]
})

export const runCollectionsDev = Effect.fn('suite.std.collectionsDev')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const outDir = pathSvc.join(ctx.workDir, 'collections_core__dev')
  const specs = yield* buildDevSpecs(ctx, outDir)
  return yield* runWorkloadAbba({ ctx, suite: 'suite-std', workload: 'collections_core__dev', specs })
})
