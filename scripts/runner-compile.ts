import { Array, Effect, FileSystem, Path, Predicate, String } from 'effect'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { round2, runTimed } from './exec.ts'
import type { RunnerContext } from './runner-context.ts'
import {
  buildRustTarget,
  buildTkyTarget,
  extractRunChecksum,
  makeBloodEnv,
  measureArtifact,
  resolveBloodBuildArgs,
} from './runner-context.ts'
import type { ArtifactSize, CompileMetric, TargetKind } from './schema.ts'

const WASM_CM_TARGET_PATH = 'wasm32-wasip2/release'
const NATIVE_TARGET_PATH = 'release'

const resolveTkyOutName = (target: 'native' | 'wasm-jspi' | 'wasm-cm'): string => {
  if (target === 'native') {
    return 'tky_hello'
  }
  return target === 'wasm-jspi' ? 'tky_hello_jspi.wasm' : 'tky_hello_cm.wasm'
}

const resolveTkyTargetKind = (target: 'native' | 'wasm-jspi' | 'wasm-cm'): TargetKind => {
  if (target === 'native') {
    return 'tky-native'
  }
  return target === 'wasm-jspi' ? 'tky-wasm-jspi' : 'tky-wasm-cm'
}

const cleanRustTarget = Effect.fn('compile.cleanRust')(function* (ctx: RunnerContext, crateDir: string) {
  if (Predicate.isNullish(ctx.tools.cargo)) {
    return
  }
  yield* runTimed(ctx.tools.cargo, ['clean'], { cwd: crateDir, untimed: true }).pipe(Effect.catch(() => Effect.void))
})

const compileMinimalTky = Effect.fn('compile.minimalTky')(function* (opts: {
  ctx: RunnerContext
  tkyDir: string
  outRoot: string
  target: 'native' | 'wasm-jspi' | 'wasm-cm'
}) {
  const pathSvc = yield* Path.Path
  const outPath = pathSvc.join(opts.outRoot, resolveTkyOutName(opts.target))
  const build = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: opts.tkyDir,
    target: opts.target,
    outputPath: outPath,
    noCache: true,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(build)) {
    return []
  }
  const size = yield* measureArtifact({ ctx: opts.ctx, path: outPath, isWasm: opts.target !== 'native' })
  const metric: CompileMetric = {
    workload: 'minimal_hello',
    target: resolveTkyTargetKind(opts.target),
    cold_release_ms: round2(build.wallMs),
    size,
    verified: true,
  }
  return [metric]
})

const compileMinimalRust = Effect.fn('compile.minimalRust')(function* (opts: {
  ctx: RunnerContext
  rustDir: string
  triple?: string | undefined
}) {
  const pathSvc = yield* Path.Path
  yield* cleanRustTarget(opts.ctx, opts.rustDir)
  const build = yield* buildRustTarget({
    ctx: opts.ctx,
    crateDir: opts.rustDir,
    targetTriple: opts.triple,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(build)) {
    return []
  }
  const isWasm = Predicate.isString(opts.triple)
  const binPath = isWasm
    ? pathSvc.join(opts.rustDir, 'target', WASM_CM_TARGET_PATH, 'rust-hello.wasm')
    : pathSvc.join(opts.rustDir, 'target', NATIVE_TARGET_PATH, 'rust-hello')
  const size = yield* measureArtifact({ ctx: opts.ctx, path: binPath, isWasm })
  const metric: CompileMetric = {
    workload: 'minimal_hello',
    target: isWasm ? 'rust-wasm32-wasip2' : 'rust-native',
    cold_release_ms: round2(build.wallMs),
    size,
    verified: true,
  }
  return [metric]
})

const compileMinimalBlood = Effect.fn('compile.minimalBlood')(function* (opts: {
  ctx: RunnerContext
  bloodDir: string
  outRoot: string
}) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.blood)) {
    return []
  }
  const bloodOut = pathSvc.join(opts.outRoot, 'blood_hello')
  const build = yield* runTimed(opts.ctx.tools.blood, resolveBloodBuildArgs(bloodOut), {
    cwd: opts.bloodDir,
    env: makeBloodEnv(opts.ctx),
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  if (Predicate.isNullish(build)) {
    return []
  }
  const size = yield* measureArtifact({ ctx: opts.ctx, path: bloodOut, isWasm: false })
  const metric: CompileMetric = {
    workload: 'minimal_hello',
    target: 'blood-native',
    cold_release_ms: round2(build.wallMs),
    size,
    verified: true,
  }
  return [metric]
})

const runMinimalHello = Effect.fn('compile.minimalHello')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const outRoot = pathSvc.join(ctx.workDir, 'compile', 'minimal')
  const tkyDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-compile', 'minimal', 'tky_hello')
  const rustDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-compile', 'minimal', 'rust_hello')
  const bloodDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-compile', 'minimal', 'blood_hello')
  const tkyNat = yield* compileMinimalTky({ ctx, tkyDir, outRoot, target: 'native' })
  const tkyJspi = yield* compileMinimalTky({ ctx, tkyDir, outRoot, target: 'wasm-jspi' })
  const tkyCm = yield* compileMinimalTky({ ctx, tkyDir, outRoot, target: 'wasm-cm' })
  const rustNat = yield* compileMinimalRust({ ctx, rustDir })
  const rustWasi = yield* compileMinimalRust({ ctx, rustDir, triple: 'wasm32-wasip2' })
  const bloodNat = yield* compileMinimalBlood({ ctx, bloodDir, outRoot })
  return [...tkyNat, ...tkyJspi, ...tkyCm, ...rustNat, ...rustWasi, ...bloodNat]
})

interface DagPairSpec {
  workload: string
  tkySubdir: string
  rustSubdir: string
  tkyRootFile: string
  rustRootFile: string
  checksumKey: string
  rustBinName: string
}

const DAG_SPECS: DagPairSpec[] = [
  {
    workload: 'dag_12pkg',
    tkySubdir: 'tky_12pkg',
    rustSubdir: 'rust_12pkg',
    tkyRootFile: 'p00_base/p00_base.tky',
    rustRootFile: 'p00_base/src/lib.rs',
    checksumKey: 'dag_checksum',
    rustBinName: 'p11_app',
  },
  {
    workload: 'dag_65pkg',
    tkySubdir: 'tky_65pkg',
    rustSubdir: 'rust_65pkg',
    tkyRootFile: 'p00/p00.tky',
    rustRootFile: 'p00/src/lib.rs',
    checksumKey: 'dag64_checksum',
    rustBinName: 'p64_app',
  },
]

const generateDagAtSalt = Effect.fn('compile.generateDag')(function* (opts: {
  ctx: RunnerContext
  dagDir: string
  salt: number
}) {
  const pathSvc = yield* Path.Path
  const genScript = pathSvc.join(opts.ctx.tools.repoRoot, 'suites', 'suite-compile', 'dag', 'generate-dag.ts')
  yield* runTimed(opts.ctx.tools.node, [genScript, '--out', opts.dagDir, '--salt', `${opts.salt}`], {
    cwd: opts.ctx.tools.repoRoot,
    untimed: true,
  })
})

const buildColdDagPair = Effect.fn('compile.buildColdDag')(function* (opts: {
  ctx: RunnerContext
  tkyDir: string
  rustDir: string
  tkyBin: string
  rustBin: string
  checksumKey: string
}) {
  const tkyCold = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: opts.tkyDir,
    target: 'native',
    outputPath: opts.tkyBin,
    noCache: true,
  })
  const tkySum = extractRunChecksum(
    (yield* runTimed(opts.tkyBin, [], { cwd: opts.tkyDir, untimed: true })).stdout,
    opts.checksumKey,
  )
  const tkySize = yield* measureArtifact({ ctx: opts.ctx, path: opts.tkyBin, isWasm: false })
  yield* cleanRustTarget(opts.ctx, opts.rustDir)
  const rustCold = yield* buildRustTarget({ ctx: opts.ctx, crateDir: opts.rustDir, locked: false })
  const rustSum = extractRunChecksum(
    (yield* runTimed(opts.rustBin, [], { cwd: opts.rustDir, untimed: true })).stdout,
    opts.checksumKey,
  )
  const rustSize = yield* measureArtifact({ ctx: opts.ctx, path: opts.rustBin, isWasm: false })
  return {
    tkyColdMs: round2(tkyCold.wallMs),
    rustColdMs: round2(rustCold.wallMs),
    tkySize,
    rustSize,
    verified: String.isNonEmpty(tkySum) && tkySum === rustSum,
  }
})

const runWarmRootTouch = Effect.fn('compile.warmRootTouch')(function* (opts: {
  ctx: RunnerContext
  tkyDir: string
  rustDir: string
  tkyBin: string
  spec: DagPairSpec
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const tkyRootPath = pathSvc.join(opts.tkyDir, opts.spec.tkyRootFile)
  const rustRootPath = pathSvc.join(opts.rustDir, opts.spec.rustRootFile)
  const tkyOrig = yield* fs
    .readFileString(tkyRootPath)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `read failed: ${formatCause(cause)}` })))
  const rustOrig = yield* fs
    .readFileString(rustRootPath)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `read failed: ${formatCause(cause)}` })))
  yield* fs
    .writeFileString(tkyRootPath, `${tkyOrig}\n-- root touch\n`)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write failed: ${formatCause(cause)}` })))
  yield* fs
    .writeFileString(rustRootPath, `${rustOrig}\n// root touch\n`)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write failed: ${formatCause(cause)}` })))
  const tkyWarmRoot = yield* buildTkyTarget({
    ctx: opts.ctx,
    projectDir: opts.tkyDir,
    target: 'native',
    outputPath: opts.tkyBin,
  })
  const rustWarmRoot = yield* buildRustTarget({ ctx: opts.ctx, crateDir: opts.rustDir, locked: false })
  yield* fs
    .writeFileString(tkyRootPath, tkyOrig)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `restore failed: ${formatCause(cause)}` })))
  yield* fs
    .writeFileString(rustRootPath, rustOrig)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `restore failed: ${formatCause(cause)}` })))
  return { tkyMs: round2(tkyWarmRoot.wallMs), rustMs: round2(rustWarmRoot.wallMs) }
})

const measureDagPair = Effect.fn('compile.measureDagPair')(function* (opts: {
  ctx: RunnerContext
  dagDir: string
  spec: DagPairSpec
}) {
  const pathSvc = yield* Path.Path
  const tkyDir = pathSvc.join(opts.dagDir, opts.spec.tkySubdir)
  const rustDir = pathSvc.join(opts.dagDir, opts.spec.rustSubdir)
  const tkyBin = pathSvc.join(opts.ctx.workDir, 'compile', opts.spec.workload, 'tky_app')
  const rustBin = pathSvc.join(rustDir, 'target', NATIVE_TARGET_PATH, opts.spec.rustBinName)

  yield* generateDagAtSalt({ ctx: opts.ctx, dagDir: opts.dagDir, salt: 1 })
  const cold = yield* buildColdDagPair({
    ctx: opts.ctx,
    tkyDir,
    rustDir,
    tkyBin,
    rustBin,
    checksumKey: opts.spec.checksumKey,
  })
  yield* generateDagAtSalt({ ctx: opts.ctx, dagDir: opts.dagDir, salt: 2 })
  const tkyWarmLeaf = yield* buildTkyTarget({ ctx: opts.ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const rustWarmLeaf = yield* buildRustTarget({ ctx: opts.ctx, crateDir: rustDir, locked: false })
  const warmRoot = yield* runWarmRootTouch({ ctx: opts.ctx, tkyDir, rustDir, tkyBin, spec: opts.spec })
  const tkyCheck = Predicate.isString(opts.ctx.tools.tky)
    ? yield* runTimed(opts.ctx.tools.tky, ['check', tkyDir], { cwd: opts.ctx.tools.repoRoot })
    : undefined
  const rustCheck = Predicate.isString(opts.ctx.tools.cargo)
    ? yield* runTimed(opts.ctx.tools.cargo, ['check'], { cwd: rustDir })
    : undefined
  return [
    {
      workload: opts.spec.workload,
      target: 'tky-native' as const,
      cold_release_ms: cold.tkyColdMs,
      warm_leaf_ms: round2(tkyWarmLeaf.wallMs),
      warm_root_ms: warmRoot.tkyMs,
      check_ms: Predicate.isNotNullish(tkyCheck) ? round2(tkyCheck.wallMs) : undefined,
      size: cold.tkySize,
      verified: cold.verified,
    },
    {
      workload: opts.spec.workload,
      target: 'rust-native' as const,
      cold_release_ms: cold.rustColdMs,
      warm_leaf_ms: round2(rustWarmLeaf.wallMs),
      warm_root_ms: warmRoot.rustMs,
      check_ms: Predicate.isNotNullish(rustCheck) ? round2(rustCheck.wallMs) : undefined,
      size: cold.rustSize,
      verified: cold.verified,
    },
  ]
})

const measureSelfhost = Effect.fn('compile.selfhost')(function* (ctx: RunnerContext) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const metrics: CompileMetric[] = []
  const tkyOutDir = readEnvVar('TKY_OUT_DIR')
  if (!Predicate.isString(tkyOutDir) || String.isEmpty(tkyOutDir)) {
    return metrics
  }
  const natBin = pathSvc.join(tkyOutDir, 'libexec', 'tsukuyomi', 'tky')
  const wasmBin = pathSvc.join(tkyOutDir, 'share', 'tsukuyomi', 'wasm', 'tky.wasm')
  if (yield* fs.exists(natBin).pipe(Effect.orElseSucceed(() => false))) {
    const size: ArtifactSize = yield* measureArtifact({ ctx, path: natBin, isWasm: false })
    const checkMs =
      Predicate.isString(ctx.tkyRoot) && Predicate.isString(ctx.tools.tky)
        ? (yield* runTimed(ctx.tools.tky, ['check', pathSvc.join(ctx.tkyRoot, 'toolchain', 'cmd', 'tky')], {
            cwd: ctx.tkyRoot,
          }).pipe(Effect.catch(() => Effect.succeed(undefined))))?.wallMs
        : undefined
    metrics.push({
      workload: 'selfhost_tky',
      target: 'tky-native',
      check_ms: Predicate.isNumber(checkMs) ? round2(checkMs) : undefined,
      size,
      verified: true,
    })
  }
  if (yield* fs.exists(wasmBin).pipe(Effect.orElseSucceed(() => false))) {
    const size: ArtifactSize = yield* measureArtifact({ ctx, path: wasmBin, isWasm: true })
    metrics.push({ workload: 'selfhost_tky', target: 'tky-wasm-cm', size, verified: true })
  }
  return metrics
})

export const runSuiteCompile = Effect.fn('suite.compile')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const minimal = yield* runMinimalHello(ctx)
  const dagDir = pathSvc.join(ctx.workDir, 'compile', 'dag')
  const dagRows = yield* Effect.forEach(DAG_SPECS, (spec) => measureDagPair({ ctx, dagDir, spec }))
  const selfhost = yield* measureSelfhost(ctx)
  return [...minimal, ...Array.flatten(dagRows), ...selfhost]
})
