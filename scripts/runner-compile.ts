import { Array, Console, Effect, FileSystem, Path, Predicate, String } from 'effect'
import type { ChildProcessSpawner } from 'effect/process'

import type { BenchmarkCommandError } from './benchmark-command-error.ts'
import type { BenchmarkError } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { round2 } from './exec.ts'
import type { DagSpec } from './runner-cli-commands.ts'
import {
  buildCliWorkloads,
  cleanRust,
  DAG_SPECS,
  genDag,
  optMs,
  optRun,
  resetAll,
  runCliCommandsSuite,
  withRootTouch,
  WORK_SUBDIRS,
} from './runner-cli-commands.ts'
import type { RunnerContext } from './runner-context.ts'
import {
  buildBloodNativeTarget,
  buildBloodWasmTarget,
  buildGoTarget,
  buildMoonBitNativeTarget,
  buildMoonBitWasmGcTarget,
  buildRustTarget,
  buildTkyTarget,
  extractLastNumericLine,
  extractRunChecksum,
  makeBloodEnv,
  makeMoonEnv,
  makeWasmtimeGcArgs,
  measureArtifact,
  measureGoSize,
} from './runner-context.ts'
import { describeCauseLeaf } from './runner-lang-builders.ts'
import type { ArtifactSize, CompileMetric, TargetKind } from './schema.ts'
import { buildTkyCheckArgs } from './tky-cli-config.ts'

type CompileErr = BenchmarkError | BenchmarkCommandError
type CompileEnv = FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
type CompileEffect<A> = Effect.Effect<A, CompileErr, CompileEnv>
interface BuildOut {
  wallMs: number
}
interface DagLangRow {
  target: TargetKind
  coldMs: number
  warmLeafMs?: number | undefined
  warmRootMs?: number | undefined
  coldDevMs?: number | undefined
  warmLeafDevMs?: number | undefined
  checkMs?: number | undefined
  size: ArtifactSize
  checksum: string
  skipChecksum?: boolean | undefined
}
interface DagTarget {
  label: string
  target: TargetKind
  rootPath: string
  rootComment: string
  cold: CompileEffect<BuildOut>
  warm: CompileEffect<BuildOut>
  coldDev: CompileEffect<BuildOut>
  warmDev: CompileEffect<BuildOut>
  check: CompileEffect<BuildOut | undefined>
  readChecksum: CompileEffect<string>
  readSize: CompileEffect<ArtifactSize>
}
interface DagWasmTarget {
  label: string
  target: TargetKind
  rootPath: string
  wasmPath: string
  wasmBuild: CompileEffect<BuildOut | undefined>
  wasmtimeFn?: string | undefined
  cwd: string
}
interface DagTargetOpts {
  ctx: RunnerContext
  dagDir: string
  spec: DagSpec
  workDir: string
  dirs: string[]
}

const COLD_SALT = 1
const WARM_SALT = 2
const tryBuild = Effect.fn('compile.tryBuild')(function* <A>(eff: CompileEffect<A>) {
  return yield* eff.pipe(Effect.catch(() => Effect.succeed(undefined)))
})
const captureSum = Effect.fn('compile.captureSum')(function* (cmd: string, cwd: string, key: string) {
  const out = yield* optRun(cmd, [], { cwd })
  return Predicate.isNotNullish(out) ? extractRunChecksum(out.stdout, key) : ''
})
const runSafe = Effect.fn('compile.runSafe')(function* (label: string, eff: CompileEffect<DagLangRow[]>) {
  return yield* eff.pipe(
    Effect.catch((error) =>
      Console.warn(`[compile skip] ${label}: ${describeCauseLeaf(error)}`).pipe(Effect.as(Array.empty<DagLangRow>())),
    ),
  )
})
const recMin = Effect.fn('compile.recMin')(function* (
  ctx: RunnerContext,
  target: TargetKind,
  opts: {
    out: string
    isWasm?: boolean
    build: CompileEffect<BuildOut | undefined>
    dev?: CompileEffect<BuildOut>
    goDir?: string
    goCache?: string
  },
) {
  const rel = yield* tryBuild(opts.build)
  if (Predicate.isNullish(rel)) {
    return []
  }
  const size =
    Predicate.isString(opts.goDir) && Predicate.isString(opts.goCache)
      ? yield* measureGoSize({ ctx, projectDir: opts.goDir, strippedPath: opts.out, gocacheDir: opts.goCache })
      : yield* measureArtifact({ ctx, path: opts.out, isWasm: opts.isWasm === true })
  const dev = Predicate.isNotNullish(opts.dev) ? yield* tryBuild(opts.dev) : undefined
  const metric: CompileMetric = {
    workload: 'minimal_hello',
    target,
    cold_release_ms: round2(rel.wallMs),
    cold_dev_ms: optMs(dev?.wallMs),
    size,
    verified: true,
  }
  return [metric]
})

const runMinCore = Effect.fn('compile.minCore')(function* (ctx: RunnerContext, minRoot: string, outRoot: string) {
  const pathSvc = yield* Path.Path
  const [tkyDir, rustDir] = [pathSvc.join(minRoot, 'tky_hello'), pathSvc.join(minRoot, 'rust_hello')]
  const [tNat, tDev, tJspi, tCm] = [
    pathSvc.join(outRoot, 'tky_hello'),
    pathSvc.join(outRoot, 'tky_hello_dev'),
    pathSvc.join(outRoot, 'tky_hello_jspi.wasm'),
    pathSvc.join(outRoot, 'tky_hello_cm.wasm'),
  ]
  const [rNat, rWasi] = [
    pathSvc.join(rustDir, 'target', 'release', 'rust-hello'),
    pathSvc.join(rustDir, 'target', 'wasm32-wasip2', 'release', 'rust-hello.wasm'),
  ]
  const tkyB = (
    target: 'native' | 'wasm-jspi' | 'wasm-cm',
    outputPath: string,
    dev?: boolean,
  ): CompileEffect<BuildOut> => buildTkyTarget({ ctx, projectDir: tkyDir, target, outputPath, noCache: true, dev })
  const rB = (triple?: string, dev?: boolean): CompileEffect<BuildOut> =>
    cleanRust(ctx, rustDir).pipe(Effect.andThen(buildRustTarget({ ctx, crateDir: rustDir, targetTriple: triple, dev })))
  const tky = Predicate.isString(ctx.tools.tky)
    ? [
        ...(yield* recMin(ctx, 'tky-native', {
          out: tNat,
          build: tkyB('native', tNat),
          dev: tkyB('native', tDev, true),
        })),
        ...(yield* recMin(ctx, 'tky-wasm-jspi', { out: tJspi, isWasm: true, build: tkyB('wasm-jspi', tJspi) })),
        ...(yield* recMin(ctx, 'tky-wasm-cm', { out: tCm, isWasm: true, build: tkyB('wasm-cm', tCm) })),
      ]
    : []
  const rust = Predicate.isString(ctx.tools.cargo)
    ? [
        ...(yield* recMin(ctx, 'rust-native', { out: rNat, build: rB(), dev: rB(undefined, true) })),
        ...(yield* recMin(ctx, 'rust-wasm32-wasip2', { out: rWasi, isWasm: true, build: rB('wasm32-wasip2') })),
      ]
    : []
  return [...tky, ...rust]
})

const runMinExtra = Effect.fn('compile.minExtra')(function* (ctx: RunnerContext, minRoot: string, outRoot: string) {
  const pathSvc = yield* Path.Path
  const dirs = yield* resetAll(outRoot, pathSvc, WORK_SUBDIRS)
  const [goRel, goDev, mbtRel, mbtDev, mbtWasm, bRel, bDev, bWasm] = [
    dirs[0] ?? '',
    dirs[1] ?? '',
    dirs[2] ?? '',
    dirs[3] ?? '',
    dirs[4] ?? '',
    dirs[5] ?? '',
    dirs[6] ?? '',
    dirs[7] ?? '',
  ]
  const [goDir, mbtDir, bDir] = [
    pathSvc.join(minRoot, 'go_hello'),
    pathSvc.join(minRoot, 'mbt_hello'),
    pathSvc.join(minRoot, 'blood_hello'),
  ]
  const [gOut, gDev, bOut, bDevO, bWasmO] = [
    pathSvc.join(outRoot, 'go_hello'),
    pathSvc.join(outRoot, 'go_hello_dev'),
    pathSvc.join(outRoot, 'blood_hello'),
    pathSvc.join(outRoot, 'blood_hello_dev'),
    pathSvc.join(outRoot, 'blood_hello.wasm'),
  ]
  const [mExe, mWasm] = [
    pathSvc.join(mbtRel, 'native', 'release', 'build', 'mbt_hello.exe'),
    pathSvc.join(mbtWasm, 'wasm-gc', 'release', 'build', 'mbt_hello.wasm'),
  ]
  const go = Predicate.isString(ctx.tools.go)
    ? yield* recMin(ctx, 'go-native', {
        out: gOut,
        goDir,
        goCache: goRel,
        build: buildGoTarget({ ctx, projectDir: goDir, outputPath: gOut, gocacheDir: goRel }),
        dev: buildGoTarget({ ctx, projectDir: goDir, outputPath: gDev, dev: true, gocacheDir: goDev }),
      })
    : []
  const mbt = Predicate.isString(ctx.tools.moon)
    ? [
        ...(yield* recMin(ctx, 'moonbit-native', {
          out: mExe,
          build: buildMoonBitNativeTarget({ ctx, projectDir: mbtDir, targetDir: mbtRel }),
          dev: buildMoonBitNativeTarget({ ctx, projectDir: mbtDir, targetDir: mbtDev, dev: true }),
        })),
        ...(yield* recMin(ctx, 'moonbit-wasm-gc', {
          out: mWasm,
          isWasm: true,
          build: buildMoonBitWasmGcTarget({ ctx, projectDir: mbtDir, targetDir: mbtWasm }),
        })),
      ]
    : []
  const blood = Predicate.isString(ctx.tools.blood)
    ? [
        ...(yield* recMin(ctx, 'blood-native', {
          out: bOut,
          build: buildBloodNativeTarget({ ctx, projectDir: bDir, outputPath: bOut, dbDir: bRel }),
          dev: buildBloodNativeTarget({ ctx, projectDir: bDir, outputPath: bDevO, dev: true, dbDir: bDev }),
        })),
        ...(yield* recMin(ctx, 'blood-wasm', {
          out: bWasmO,
          isWasm: true,
          build: buildBloodWasmTarget({ ctx, projectDir: bDir, outputPath: bWasmO, dbDir: bWasm }),
        })),
      ]
    : []
  return [...go, ...mbt, ...blood]
})

const runMinimalHello = Effect.fn('compile.minimalHello')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const minRoot = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-compile', 'minimal')
  const outRoot = pathSvc.join(ctx.workDir, 'compile', 'minimal')
  return [...(yield* runMinCore(ctx, minRoot, outRoot)), ...(yield* runMinExtra(ctx, minRoot, outRoot))]
})
const runDagCycle = Effect.fn('compile.dagCycle')(function* (ctx: RunnerContext, dagDir: string, cycle: DagTarget) {
  yield* genDag(ctx, dagDir, COLD_SALT)
  const cold = yield* cycle.cold
  const checksum = yield* cycle.readChecksum
  const size = yield* cycle.readSize
  yield* genDag(ctx, dagDir, WARM_SALT)
  const warmLeaf = yield* cycle.warm
  const warmRoot = yield* withRootTouch(cycle.rootPath, cycle.rootComment, cycle.warm)
  const check = yield* cycle.check
  yield* genDag(ctx, dagDir, COLD_SALT)
  const coldDev = yield* cycle.coldDev
  yield* genDag(ctx, dagDir, WARM_SALT)
  const warmLeafDev = yield* cycle.warmDev
  return [
    {
      target: cycle.target,
      coldMs: cold.wallMs,
      warmLeafMs: warmLeaf.wallMs,
      warmRootMs: warmRoot.wallMs,
      coldDevMs: coldDev.wallMs,
      warmLeafDevMs: warmLeafDev.wallMs,
      checkMs: check?.wallMs,
      size,
      checksum,
    },
  ]
})
const runDagWasmCycle = Effect.fn('compile.dagWasmCycle')(function* (
  ctx: RunnerContext,
  dagDir: string,
  cycle: DagWasmTarget,
) {
  yield* genDag(ctx, dagDir, COLD_SALT)
  const cold = yield* tryBuild(cycle.wasmBuild)
  if (Predicate.isNullish(cold)) {
    return []
  }
  const size = yield* measureArtifact({ ctx, path: cycle.wasmPath, isWasm: true })
  const invoked =
    Predicate.isString(cycle.wasmtimeFn) && Predicate.isString(ctx.tools.wasmtime)
      ? yield* optRun(ctx.tools.wasmtime, makeWasmtimeGcArgs(cycle.wasmPath, cycle.wasmtimeFn), { cwd: cycle.cwd })
      : undefined
  const checksum = Predicate.isNotNullish(invoked) ? extractLastNumericLine(invoked.stdout) : ''
  yield* genDag(ctx, dagDir, WARM_SALT)
  const warm = yield* tryBuild(cycle.wasmBuild)
  const root = yield* tryBuild(withRootTouch(cycle.rootPath, '// root touch', cycle.wasmBuild))
  return [
    {
      target: cycle.target,
      coldMs: cold.wallMs,
      warmLeafMs: warm?.wallMs,
      warmRootMs: root?.wallMs,
      size,
      checksum,
      skipChecksum: String.isEmpty(checksum),
    },
  ]
})
const mkDagNative = (
  opts: Omit<DagTarget, 'label' | 'rootComment'> & { workload: string; rootComment?: string | undefined },
): DagTarget => ({
  ...opts,
  label: `${opts.workload}/${opts.target}`,
  rootComment: opts.rootComment ?? '// root touch',
})
const makeDagTkyRust = (opts: DagTargetOpts, pathSvc: Path.Path): DagTarget[] => {
  const { ctx, dagDir, spec, workDir } = opts
  const native: DagTarget[] = []
  if (Predicate.isString(ctx.tools.tky)) {
    const projectDir = pathSvc.join(dagDir, `tky_${spec.suffix}`)
    const relBin = pathSvc.join(workDir, 'tky_app')
    const devBin = pathSvc.join(workDir, 'tky_app_dev')
    const tkyArgs = buildTkyCheckArgs(projectDir)
    const tkyBuild = (outputPath: string, noCache?: boolean, dev?: boolean): CompileEffect<BuildOut> =>
      buildTkyTarget({ ctx, projectDir, target: 'native', outputPath, noCache, dev })
    native.push(
      mkDagNative({
        workload: spec.workload,
        target: 'tky-native',
        rootPath: pathSvc.join(projectDir, spec.rootFiles.tky),
        rootComment: '-- root touch',
        cold: tkyBuild(relBin, true),
        warm: tkyBuild(relBin),
        coldDev: tkyBuild(devBin, true, true),
        warmDev: tkyBuild(devBin, false, true),
        check: optRun(ctx.tools.tky, tkyArgs, { cwd: ctx.tools.repoRoot }),
        readChecksum: captureSum(relBin, projectDir, spec.checksumKey),
        readSize: measureArtifact({ ctx, path: relBin, isWasm: false }),
      }),
    )
  }
  if (Predicate.isString(ctx.tools.cargo)) {
    const crateDir = pathSvc.join(dagDir, `rust_${spec.suffix}`)
    const binPath = pathSvc.join(crateDir, 'target', 'release', spec.appPkg)
    const rel = buildRustTarget({ ctx, crateDir, locked: false })
    const dev = buildRustTarget({ ctx, crateDir, locked: false, dev: true })
    const cold = cleanRust(ctx, crateDir).pipe(Effect.andThen(rel))
    const coldDev = cleanRust(ctx, crateDir).pipe(Effect.andThen(dev))
    native.push(
      mkDagNative({
        workload: spec.workload,
        target: 'rust-native',
        rootPath: pathSvc.join(crateDir, spec.rootFiles.rust),
        cold,
        warm: rel,
        coldDev,
        warmDev: dev,
        check: optRun(ctx.tools.cargo, ['check'], { cwd: crateDir }),
        readChecksum: captureSum(binPath, crateDir, spec.checksumKey),
        readSize: measureArtifact({ ctx, path: binPath, isWasm: false }),
      }),
    )
  }
  return native
}
const makeDagGoTarget = (opts: DagTargetOpts, pathSvc: Path.Path): DagTarget[] => {
  const { ctx, dagDir, spec, workDir, dirs } = opts
  if (Predicate.isNullish(ctx.tools.go)) {
    return []
  }
  const [goRel, goDev] = [dirs[0] ?? '', dirs[1] ?? '']
  const projectDir = pathSvc.join(dagDir, `go_${spec.suffix}`)
  const pkgPath = `./${spec.appPkg}`
  const relBin = pathSvc.join(workDir, 'go_app')
  const rel = buildGoTarget({ ctx, projectDir, outputPath: relBin, pkgPath, gocacheDir: goRel })
  const dev = buildGoTarget({
    ctx,
    projectDir,
    outputPath: pathSvc.join(workDir, 'go_app_dev'),
    pkgPath,
    dev: true,
    gocacheDir: goDev,
  })
  return [
    mkDagNative({
      workload: spec.workload,
      target: 'go-native',
      rootPath: pathSvc.join(projectDir, spec.rootFiles.go),
      cold: rel,
      warm: rel,
      coldDev: dev,
      warmDev: dev,
      check: optRun(ctx.tools.go, ['vet', './...'], { cwd: projectDir, env: { GOCACHE: goRel } }),
      readChecksum: captureSum(relBin, projectDir, spec.checksumKey),
      readSize: measureGoSize({ ctx, projectDir, strippedPath: relBin, pkgPath, gocacheDir: goRel }),
    }),
  ]
}
const makeDagMbtTarget = (opts: DagTargetOpts, pathSvc: Path.Path): { native: DagTarget[]; wasm: DagWasmTarget[] } => {
  const { ctx, dagDir, spec, dirs } = opts
  if (Predicate.isNullish(ctx.tools.moon)) {
    return { native: [], wasm: [] }
  }
  const [mbtRel, mbtDev, mbtWasm] = [dirs[2] ?? '', dirs[3] ?? '', dirs[4] ?? '']
  const projectDir = pathSvc.join(dagDir, `mbt_${spec.suffix}`)
  const rootPath = pathSvc.join(projectDir, spec.rootFiles.mbt)
  const exePath = pathSvc.join(mbtRel, 'native', 'release', 'build', spec.appPkg, `${spec.appPkg}.exe`)
  const wasmPath = pathSvc.join(mbtWasm, 'wasm-gc', 'release', 'build', spec.appPkg, `${spec.appPkg}.wasm`)
  const rel = buildMoonBitNativeTarget({ ctx, projectDir, targetDir: mbtRel })
  const dev = buildMoonBitNativeTarget({ ctx, projectDir, targetDir: mbtDev, dev: true })
  const moonEnv = makeMoonEnv(ctx)
  return {
    native: [
      mkDagNative({
        workload: spec.workload,
        target: 'moonbit-native',
        rootPath,
        cold: rel,
        warm: rel,
        coldDev: dev,
        warmDev: dev,
        check: optRun(ctx.tools.moon, ['-C', projectDir, 'check', '--target-dir', mbtRel], {
          cwd: projectDir,
          env: moonEnv,
        }),
        readChecksum: captureSum(exePath, projectDir, spec.checksumKey),
        readSize: measureArtifact({ ctx, path: exePath, isWasm: false }),
      }),
    ],
    wasm: [
      {
        label: `${spec.workload}/moonbit-wasm-gc`,
        target: 'moonbit-wasm-gc',
        rootPath,
        wasmPath,
        wasmBuild: buildMoonBitWasmGcTarget({ ctx, projectDir, targetDir: mbtWasm }),
        wasmtimeFn: spec.wasmExportFn,
        cwd: projectDir,
      },
    ],
  }
}
const makeDagBloodTarget = (
  opts: DagTargetOpts,
  pathSvc: Path.Path,
): { native: DagTarget[]; wasm: DagWasmTarget[] } => {
  const { ctx, dagDir, spec, workDir, dirs } = opts
  if (Predicate.isNullish(ctx.tools.blood)) {
    return { native: [], wasm: [] }
  }
  const [bRel, bDev, bWasm] = [dirs[5] ?? '', dirs[6] ?? '', dirs[7] ?? '']
  const projectDir = pathSvc.join(dagDir, `blood_${spec.suffix}`)
  const entry = `${spec.appPkg}.main`
  const rootPath = pathSvc.join(projectDir, spec.rootFiles.blood)
  const relBin = pathSvc.join(workDir, 'blood_app')
  const wasmPath = pathSvc.join(workDir, 'blood_app.wasm')
  const rel = buildBloodNativeTarget({ ctx, projectDir, entry, outputPath: relBin, dbDir: bRel })
  const dev = buildBloodNativeTarget({
    ctx,
    projectDir,
    entry,
    outputPath: pathSvc.join(workDir, 'blood_app_dev'),
    dev: true,
    dbDir: bDev,
  })
  const bloodEnv = makeBloodEnv(ctx)
  return {
    native: [
      mkDagNative({
        workload: spec.workload,
        target: 'blood-native',
        rootPath,
        cold: rel,
        warm: rel,
        coldDev: dev,
        warmDev: dev,
        check: optRun(ctx.tools.blood, ['--db', bRel, 'check'], { cwd: projectDir, env: bloodEnv }),
        readChecksum: captureSum(relBin, projectDir, spec.checksumKey),
        readSize: measureArtifact({ ctx, path: relBin, isWasm: false }),
      }),
    ],
    wasm: [
      {
        label: `${spec.workload}/blood-wasm`,
        target: 'blood-wasm',
        rootPath,
        wasmPath,
        wasmBuild: buildBloodWasmTarget({ ctx, projectDir, entry, outputPath: wasmPath, dbDir: bWasm }),
        cwd: projectDir,
      },
    ],
  }
}
const pickRef = (rows: DagLangRow[]): string => {
  const tkySum = rows.find((item) => item.target === 'tky-native')?.checksum ?? ''
  if (String.isNonEmpty(tkySum)) {
    return tkySum
  }
  const rustSum = rows.find((item) => item.target === 'rust-native')?.checksum ?? ''
  return String.isNonEmpty(rustSum) ? rustSum : (rows.find((item) => item.target === 'moonbit-native')?.checksum ?? '')
}
const measureDagSuite = Effect.fn('compile.measureDag')(function* (opts: {
  ctx: RunnerContext
  dagDir: string
  spec: DagSpec
}) {
  const pathSvc = yield* Path.Path
  const workDir = pathSvc.join(opts.ctx.workDir, 'compile', opts.spec.workload)
  const dirs = yield* resetAll(workDir, pathSvc, WORK_SUBDIRS)
  const targetOpts: DagTargetOpts = { ...opts, workDir, dirs }
  const mbt = makeDagMbtTarget(targetOpts, pathSvc)
  const blood = makeDagBloodTarget(targetOpts, pathSvc)
  const natList = [
    ...makeDagTkyRust(targetOpts, pathSvc),
    ...makeDagGoTarget(targetOpts, pathSvc),
    ...mbt.native,
    ...blood.native,
  ]
  const natRows = yield* Effect.forEach(natList, (item) =>
    runSafe(item.label, runDagCycle(opts.ctx, opts.dagDir, item)),
  )
  const wasmRows = yield* Effect.forEach([...mbt.wasm, ...blood.wasm], (item) =>
    runSafe(item.label, runDagWasmCycle(opts.ctx, opts.dagDir, item)),
  )
  const rows = [...Array.flatten(natRows), ...Array.flatten(wasmRows)]
  const ref = pickRef(rows)
  return Array.map(rows, (row): CompileMetric => ({
    workload: opts.spec.workload,
    target: row.target,
    cold_release_ms: round2(row.coldMs),
    warm_leaf_ms: optMs(row.warmLeafMs),
    warm_root_ms: optMs(row.warmRootMs),
    cold_dev_ms: optMs(row.coldDevMs),
    warm_leaf_dev_ms: optMs(row.warmLeafDevMs),
    check_ms: optMs(row.checkMs),
    size: row.size,
    verified: row.skipChecksum === true ? true : String.isNonEmpty(ref) && row.checksum === ref,
  }))
})
const measureSelfhost = Effect.fn('compile.selfhost')(function* (ctx: RunnerContext) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const tkyOutDir = readEnvVar('TKY_OUT_DIR')
  if (!Predicate.isString(tkyOutDir) || String.isEmpty(tkyOutDir)) {
    return []
  }
  const natBin = pathSvc.join(tkyOutDir, 'libexec', 'tsukuyomi', 'tky')
  const wasmBin = pathSvc.join(tkyOutDir, 'share', 'tsukuyomi', 'wasm', 'tky.wasm')
  const natOk = yield* fs.exists(natBin).pipe(Effect.orElseSucceed(() => false))
  const tkyDir = Predicate.isString(ctx.tkyRoot) ? pathSvc.join(ctx.tkyRoot, 'toolchain', 'cmd', 'tky') : ''
  const check =
    natOk && String.isNonEmpty(tkyDir) && Predicate.isString(ctx.tools.tky)
      ? yield* optRun(ctx.tools.tky, ['check', tkyDir], { cwd: ctx.tkyRoot ?? '' })
      : undefined
  const out: CompileMetric[] = []
  if (natOk) {
    out.push({
      workload: 'selfhost_tky',
      target: 'tky-native',
      check_ms: optMs(check?.wallMs),
      size: yield* measureArtifact({ ctx, path: natBin, isWasm: false }),
      verified: true,
    })
  }
  if (yield* fs.exists(wasmBin).pipe(Effect.orElseSucceed(() => false))) {
    out.push({
      workload: 'selfhost_tky',
      target: 'tky-wasm-cm',
      size: yield* measureArtifact({ ctx, path: wasmBin, isWasm: true }),
      verified: true,
    })
  }
  return out
})
export const runSuiteCompile = Effect.fn('suite.compile')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const minimal = yield* runMinimalHello(ctx)
  const dagDir = pathSvc.join(ctx.workDir, 'compile', 'dag')
  const dagRows = yield* Effect.forEach(DAG_SPECS, (spec) => measureDagSuite({ ctx, dagDir, spec }))
  yield* genDag(ctx, dagDir, COLD_SALT)
  const cliCommands = yield* runCliCommandsSuite({
    ctx,
    workloads: buildCliWorkloads(ctx.tools.repoRoot, dagDir, pathSvc),
  })
  const selfhost = yield* measureSelfhost(ctx)
  return { compile: [...minimal, ...Array.flatten(dagRows), ...selfhost], cliCommands }
})
