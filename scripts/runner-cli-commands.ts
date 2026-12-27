import { Array, Console, Effect, FileSystem, Option, Path, Predicate, String } from 'effect'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { round2, runTimed } from './exec.ts'
import type { RunnerContext } from './runner-context.ts'
import { makeBloodEnv, makeMoonEnv } from './runner-context.ts'
import { describeCauseLeaf } from './runner-lang-builders.ts'
import type { CliCommandKind, CliCommandMetric, TargetKind } from './schema.ts'
import { buildTkyCheckArgs, buildTkyFmtCheckArgs, buildTkyProveArgs, buildTkyTestArgs } from './tky-cli-config.ts'

export interface CliWorkloadPaths {
  workload: string
  tkyDir: string
  rustDir: string
  goDir: string
  mbtDir: string
  bloodDir: string
  bloodEntry: string
  jsTestFile: string
}

interface CommandStep {
  cmd: string
  args: string[]
  cwd: string
  env?: Record<string, string | undefined> | undefined
  checkStdoutEmpty?: boolean | undefined
}

const SMT_SOLVERS = ['z3', 'cvc5', 'alt-ergo']

export const mapFsErr =
  (label: string) =>
  (cause: unknown): BenchmarkError =>
    new BenchmarkError({ message: `${label} failed: ${formatCause(cause)}` })

export const resetDir = Effect.fn('cli.resetDir')(function* (dir: string) {
  const fs = yield* FileSystem.FileSystem
  yield* fs.remove(dir, { recursive: true, force: true }).pipe(Effect.ignore)
  yield* fs.makeDirectory(dir, { recursive: true }).pipe(Effect.mapError(mapFsErr('mkdir')))
  return dir
})

export const resetAll = Effect.fn('cli.resetAll')(function* (workDir: string, pathSvc: Path.Path, names: string[]) {
  return yield* Effect.all(Array.map(names, (name) => resetDir(pathSvc.join(workDir, name))))
})

export const optMs = (val: number | undefined): number | undefined =>
  Predicate.isNumber(val) ? round2(val) : undefined

export const optRun = Effect.fn('cli.optRun')(function* (
  cmd: string,
  args: string[],
  opts: { cwd: string; env?: Record<string, string | undefined> | undefined },
) {
  return yield* runTimed(cmd, args, opts).pipe(Effect.catch(() => Effect.succeed(undefined)))
})

export const WORK_SUBDIRS = [
  'go-cache-rel',
  'go-cache-dev',
  'mbt-rel',
  'mbt-dev',
  'mbt-wasm',
  'blood-rel-db',
  'blood-dev-db',
  'blood-wasm-db',
]

export const genDag = Effect.fn('cli.genDag')(function* (ctx: RunnerContext, dagDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const script = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-compile', 'dag', 'generate-dag.ts')
  yield* runTimed(ctx.tools.node, [script, '--out', dagDir, '--salt', `${salt}`], {
    cwd: ctx.tools.repoRoot,
    untimed: true,
  })
})

export const cleanRust = Effect.fn('cli.cleanRust')(function* (ctx: RunnerContext, crateDir: string) {
  if (Predicate.isString(ctx.tools.cargo)) {
    yield* runTimed(ctx.tools.cargo, ['clean'], { cwd: crateDir, untimed: true }).pipe(Effect.ignore)
  }
})

export const withRootTouch = Effect.fn('cli.withRootTouch')(function* <A, E, R>(
  filePath: string,
  comment: string,
  body: Effect.Effect<A, E, R>,
) {
  const fs = yield* FileSystem.FileSystem
  const orig = yield* fs.readFileString(filePath).pipe(Effect.mapError(mapFsErr('read root')))
  yield* fs.writeFileString(filePath, `${orig}\n${comment}\n`).pipe(Effect.mapError(mapFsErr('write root')))
  return yield* body.pipe(Effect.ensuring(fs.writeFileString(filePath, orig).pipe(Effect.ignore)))
})

const makeCargoEnv = (ctx: RunnerContext, targetDir: string, pathSvc: Path.Path): Record<string, string | undefined> =>
  Predicate.isString(ctx.tools.rustc)
    ? {
        CARGO_TARGET_DIR: targetDir,
        RUSTC: ctx.tools.rustc,
        RUSTDOC: pathSvc.join(pathSvc.dirname(ctx.tools.rustc), 'rustdoc'),
      }
    : { CARGO_TARGET_DIR: targetDir }

const makeBloodTestEnv = (ctx: RunnerContext, cold: boolean): Record<string, string | undefined> | undefined => {
  const base = makeBloodEnv(ctx)
  if (!cold) {
    return base
  }
  return Predicate.isNotNullish(base) ? { ...base, BLOOD_NO_VERDICT_CACHE: '1' } : { BLOOD_NO_VERDICT_CACHE: '1' }
}

const hasSmtSolverOnPath = Effect.fn('cli.hasSmtSolver')(function* () {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const pathEnv = readEnvVar('PATH') ?? ''
  const sep = pathSvc.sep === '\\' ? ';' : ':'
  const dirs = Array.filter(pathEnv.split(sep), String.isNonEmpty)
  const found = yield* Effect.findFirst(SMT_SOLVERS, (solver) =>
    Effect.findFirst(dirs, (dir) => fs.exists(pathSvc.join(dir, solver)).pipe(Effect.orElseSucceed(() => false))).pipe(
      Effect.map(Option.isSome),
    ),
  )
  return Option.getOrUndefined(found)
})

const collectRustFiles = Effect.fn('cli.collectRustFiles')(function* (rustDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const entries = yield* fs
    .readDirectory(rustDir, { recursive: true })
    .pipe(Effect.orElseSucceed(() => Array.empty<string>()))
  return Array.filter(entries, (entry) => entry.endsWith('.rs') && !entry.startsWith('target'))
    .toSorted()
    .map((entry) => pathSvc.join(rustDir, entry))
})

const runOneStep = Effect.fn('cli.runOneStep')(function* (step: CommandStep) {
  const res = yield* runTimed(step.cmd, step.args, { cwd: step.cwd, env: step.env }).pipe(
    Effect.catch((error) => Effect.succeed({ error: describeCauseLeaf(error) })),
  )
  if ('error' in res) {
    return { ms: 0, ok: false, note: res.error }
  }
  if (step.checkStdoutEmpty === true && String.isNonEmpty(res.stdout.trim())) {
    return { ms: round2(res.wallMs), ok: false, note: `unformatted files: ${res.stdout.trim()}` }
  }
  return { ms: round2(res.wallMs), ok: true, note: undefined }
})

const measurePair = Effect.fn('cli.measurePair')(function* (opts: {
  workload: string
  command: CliCommandKind
  target: TargetKind
  invocation: string
  cold: CommandStep
  warm: CommandStep
  note?: string | undefined
}) {
  const coldRes = yield* runOneStep(opts.cold)
  const warmRes = yield* runOneStep(opts.warm)
  const errNote = coldRes.note ?? warmRes.note
  const finalNote =
    Predicate.isString(opts.note) && Predicate.isString(errNote) ? `${opts.note}; ${errNote}` : (opts.note ?? errNote)
  const metric: CliCommandMetric = {
    workload: opts.workload,
    command: opts.command,
    target: opts.target,
    invocation: opts.invocation,
    cold_ms: coldRes.ms,
    warm_ms: warmRes.ms,
    verified: coldRes.ok && warmRes.ok,
    note: finalNote,
  }
  return [metric]
})

const pairSame = Effect.fn('cli.pairSame')(function* (opts: {
  workload: string
  command: CliCommandKind
  target: TargetKind
  invocation: string
  step: CommandStep
  note?: string | undefined
}) {
  return yield* measurePair({ ...opts, cold: opts.step, warm: opts.step })
})

const measureFmt = Effect.fn('cli.measureFmt')(function* (ctx: RunnerContext, item: CliWorkloadPaths) {
  const tky = Predicate.isString(ctx.tools.tky)
    ? yield* pairSame({
        workload: item.workload,
        command: 'fmt',
        target: 'tky-native',
        invocation: 'tky fmt --check',
        step: { cmd: ctx.tools.tky, args: buildTkyFmtCheckArgs(item.tkyDir), cwd: ctx.tools.repoRoot },
      })
    : []
  const goFmt = Predicate.isString(ctx.tools.gofmt)
    ? yield* pairSame({
        workload: item.workload,
        command: 'fmt',
        target: 'go-native',
        invocation: 'gofmt -l .',
        step: { cmd: ctx.tools.gofmt, args: ['-l', '.'], cwd: item.goDir, checkStdoutEmpty: true },
      })
    : []
  const mbt = Predicate.isString(ctx.tools.moon)
    ? yield* pairSame({
        workload: item.workload,
        command: 'fmt',
        target: 'moonbit-native',
        invocation: 'moon fmt --check',
        step: {
          cmd: ctx.tools.moon,
          args: ['-C', item.mbtDir, 'fmt', '--check'],
          cwd: item.mbtDir,
          env: makeMoonEnv(ctx),
        },
      })
    : []
  const rsFiles = Predicate.isString(ctx.tools.rustfmt) ? yield* collectRustFiles(item.rustDir) : []
  const rust =
    Predicate.isString(ctx.tools.rustfmt) && Array.isReadonlyArrayNonEmpty(rsFiles)
      ? yield* pairSame({
          workload: item.workload,
          command: 'fmt',
          target: 'rust-native',
          invocation: 'rustfmt --edition 2024 --check',
          step: { cmd: ctx.tools.rustfmt, args: ['--edition', '2024', '--check', ...rsFiles], cwd: item.rustDir },
        })
      : []
  return [...tky, ...goFmt, ...mbt, ...rust]
})

const checkRustGo = Effect.fn('cli.checkRustGo')(function* (opts: {
  ctx: RunnerContext
  item: CliWorkloadPaths
  scratch: string
}) {
  const pathSvc = yield* Path.Path
  const { ctx, item, scratch } = opts
  const cargoDir = Predicate.isString(ctx.tools.cargo) ? yield* resetDir(pathSvc.join(scratch, 'cargo-check')) : ''
  const rust = Predicate.isString(ctx.tools.cargo)
    ? yield* pairSame({
        workload: item.workload,
        command: 'check',
        target: 'rust-native',
        invocation: 'cargo check',
        step: {
          cmd: ctx.tools.cargo,
          args: ['check'],
          cwd: item.rustDir,
          env: makeCargoEnv(ctx, cargoDir, pathSvc),
        },
      })
    : []
  const goRes = Predicate.isString(ctx.tools.go)
    ? yield* pairSame({
        workload: item.workload,
        command: 'check',
        target: 'go-native',
        invocation: 'go vet ./...',
        step: {
          cmd: ctx.tools.go,
          args: ['vet', './...'],
          cwd: item.goDir,
          env: { GOCACHE: yield* resetDir(pathSvc.join(scratch, 'go-vet-cache')) },
        },
        note: 'Go standalone static/type-check equivalent',
      })
    : []
  return [...rust, ...goRes]
})

const measureCheck = Effect.fn('cli.measureCheck')(function* (opts: {
  ctx: RunnerContext
  item: CliWorkloadPaths
  scratch: string
}) {
  const pathSvc = yield* Path.Path
  const { ctx, item, scratch } = opts
  const tky = Predicate.isString(ctx.tools.tky)
    ? yield* pairSame({
        workload: item.workload,
        command: 'check',
        target: 'tky-native',
        invocation: 'tky check',
        step: { cmd: ctx.tools.tky, args: buildTkyCheckArgs(item.tkyDir), cwd: ctx.tools.repoRoot },
      })
    : []
  const mbt = Predicate.isString(ctx.tools.moon)
    ? yield* pairSame({
        workload: item.workload,
        command: 'check',
        target: 'moonbit-native',
        invocation: 'moon check',
        step: {
          cmd: ctx.tools.moon,
          args: ['-C', item.mbtDir, 'check', '--target-dir', yield* resetDir(pathSvc.join(scratch, 'mbt-check'))],
          cwd: item.mbtDir,
          env: makeMoonEnv(ctx),
        },
      })
    : []
  const blood = Predicate.isString(ctx.tools.blood)
    ? yield* pairSame({
        workload: item.workload,
        command: 'check',
        target: 'blood-native',
        invocation: 'blood check',
        step: {
          cmd: ctx.tools.blood,
          args: ['--db', yield* resetDir(pathSvc.join(scratch, 'blood-check-db')), 'check'],
          cwd: item.bloodDir,
          env: makeBloodEnv(ctx),
        },
      })
    : []
  const rest = yield* checkRustGo(opts)
  return [...tky, ...mbt, ...blood, ...rest]
})

const testRustJs = Effect.fn('cli.testRustJs')(function* (opts: {
  ctx: RunnerContext
  item: CliWorkloadPaths
  scratch: string
}) {
  const pathSvc = yield* Path.Path
  const { ctx, item, scratch } = opts
  const cargoDir = Predicate.isString(ctx.tools.cargo) ? yield* resetDir(pathSvc.join(scratch, 'cargo-test')) : ''
  const rust = Predicate.isString(ctx.tools.cargo)
    ? yield* pairSame({
        workload: item.workload,
        command: 'test',
        target: 'rust-native',
        invocation: 'cargo test',
        step: {
          cmd: ctx.tools.cargo,
          args: ['test'],
          cwd: item.rustDir,
          env: makeCargoEnv(ctx, cargoDir, pathSvc),
        },
      })
    : []
  const js = yield* pairSame({
    workload: item.workload,
    command: 'test',
    target: 'js-node',
    invocation: 'node --test',
    step: { cmd: ctx.tools.node, args: ['--test', item.jsTestFile], cwd: pathSvc.dirname(item.jsTestFile) },
  })
  return [...rust, ...js]
})

const measureTest = Effect.fn('cli.measureTest')(function* (opts: {
  ctx: RunnerContext
  item: CliWorkloadPaths
  scratch: string
}) {
  const pathSvc = yield* Path.Path
  const { ctx, item, scratch } = opts
  const tky = Predicate.isString(ctx.tools.tky)
    ? yield* pairSame({
        workload: item.workload,
        command: 'test',
        target: 'tky-native',
        invocation: 'tky test',
        step: { cmd: ctx.tools.tky, args: buildTkyTestArgs(item.tkyDir), cwd: ctx.tools.repoRoot },
      })
    : []
  const goCache = Predicate.isString(ctx.tools.go) ? yield* resetDir(pathSvc.join(scratch, 'go-test-cache')) : ''
  const goRes = Predicate.isString(ctx.tools.go)
    ? yield* measurePair({
        workload: item.workload,
        command: 'test',
        target: 'go-native',
        invocation: 'go test -count=1 ./... (cold) / go test ./... (warm)',
        cold: { cmd: ctx.tools.go, args: ['test', '-count=1', './...'], cwd: item.goDir, env: { GOCACHE: goCache } },
        warm: { cmd: ctx.tools.go, args: ['test', './...'], cwd: item.goDir, env: { GOCACHE: goCache } },
      })
    : []
  const mbt = Predicate.isString(ctx.tools.moon)
    ? yield* pairSame({
        workload: item.workload,
        command: 'test',
        target: 'moonbit-native',
        invocation: 'moon test --target native',
        step: {
          cmd: ctx.tools.moon,
          args: [
            '-C',
            item.mbtDir,
            'test',
            '--target',
            'native',
            '--target-dir',
            yield* resetDir(pathSvc.join(scratch, 'mbt-test')),
          ],
          cwd: item.mbtDir,
          env: makeMoonEnv(ctx),
        },
      })
    : []
  const bloodDb = Predicate.isString(ctx.tools.blood) ? yield* resetDir(pathSvc.join(scratch, 'blood-test-db')) : ''
  const blood = Predicate.isString(ctx.tools.blood)
    ? yield* measurePair({
        workload: item.workload,
        command: 'test',
        target: 'blood-native',
        invocation: 'blood test',
        cold: {
          cmd: ctx.tools.blood,
          args: ['--db', bloodDb, 'test'],
          cwd: item.bloodDir,
          env: makeBloodTestEnv(ctx, true),
        },
        warm: {
          cmd: ctx.tools.blood,
          args: ['--db', bloodDb, 'test'],
          cwd: item.bloodDir,
          env: makeBloodTestEnv(ctx, false),
        },
      })
    : []
  const rest = yield* testRustJs(opts)
  return [...tky, ...goRes, ...mbt, ...blood, ...rest]
})

const measureTkyProve = Effect.fn('cli.measureTkyProve')(function* (ctx: RunnerContext, item: CliWorkloadPaths) {
  if (Predicate.isNullish(ctx.tools.tky)) {
    return []
  }
  const tkyBin = ctx.tools.tky
  const syncStep: CommandStep = { cmd: tkyBin, args: buildTkyProveArgs(item.tkyDir), cwd: ctx.tools.repoRoot }
  const firstCold = yield* runOneStep(syncStep)
  if (firstCold.ok) {
    const firstWarm = yield* runOneStep(syncStep)
    const metric: CliCommandMetric = {
      workload: item.workload,
      command: 'prove',
      target: 'tky-native',
      invocation: 'tky prove --check-sync',
      cold_ms: firstCold.ms,
      warm_ms: firstWarm.ms,
      verified: firstWarm.ok,
      note: firstWarm.note,
    }
    return [metric]
  }
  return yield* pairSame({
    workload: item.workload,
    command: 'prove',
    target: 'tky-native',
    invocation: 'tky prove',
    step: { cmd: tkyBin, args: ['prove', item.tkyDir], cwd: ctx.tools.repoRoot },
    note: `fallback after --check-sync failed: ${firstCold.note ?? 'error'}`,
  })
})

const measureProve = Effect.fn('cli.measureProve')(function* (opts: {
  ctx: RunnerContext
  item: CliWorkloadPaths
  scratch: string
  smtSolver: string | undefined
}) {
  const pathSvc = yield* Path.Path
  const { ctx, item, scratch, smtSolver } = opts
  const tky = yield* measureTkyProve(ctx, item)
  const blood = Predicate.isString(ctx.tools.blood)
    ? yield* pairSame({
        workload: item.workload,
        command: 'prove',
        target: 'blood-native',
        invocation: `blood profile ${item.bloodEntry} --prove`,
        step: {
          cmd: ctx.tools.blood,
          args: [
            '--db',
            yield* resetDir(pathSvc.join(scratch, 'blood-prove-db')),
            'profile',
            item.bloodEntry,
            '--prove',
          ],
          cwd: item.bloodDir,
          env: makeBloodEnv(ctx),
        },
        note: 'BIR proof pass',
      })
    : []
  const mbt =
    Predicate.isString(ctx.tools.moon) && Predicate.isString(smtSolver)
      ? yield* pairSame({
          workload: item.workload,
          command: 'prove',
          target: 'moonbit-native',
          invocation: 'moon prove',
          step: {
            cmd: ctx.tools.moon,
            args: ['-C', item.mbtDir, 'prove', '--target-dir', yield* resetDir(pathSvc.join(scratch, 'mbt-prove'))],
            cwd: item.mbtDir,
            env: makeMoonEnv(ctx),
          },
          note: `solver=${smtSolver}`,
        })
      : []
  return [...tky, ...blood, ...mbt]
})

export type LangKey = 'tky' | 'rust' | 'go' | 'mbt' | 'blood'

export interface DagSpec {
  workload: string
  suffix: '12pkg' | '65pkg'
  appPkg: string
  wasmExportFn: string
  checksumKey: string
  rootFiles: Record<LangKey, string>
}

export const DAG_SPECS: DagSpec[] = [
  {
    workload: 'dag_12pkg',
    suffix: '12pkg',
    appPkg: 'p11_app',
    wasmExportFn: 'run_dag',
    checksumKey: 'dag_checksum',
    rootFiles: {
      tky: 'p00_base/p00_base.tky',
      rust: 'p00_base/src/lib.rs',
      go: 'p00_base/p00_base.go',
      mbt: 'p00_base/p00_base.mbt',
      blood: 'p00_base/p00_base.blood',
    },
  },
  {
    workload: 'dag_65pkg',
    suffix: '65pkg',
    appPkg: 'p64_app',
    wasmExportFn: 'run_dag64',
    checksumKey: 'dag64_checksum',
    rootFiles: {
      tky: 'p00/p00.tky',
      rust: 'p00/src/lib.rs',
      go: 'p00/p00.go',
      mbt: 'p00/p00.mbt',
      blood: 'p00/p00.blood',
    },
  },
]

export const buildCliWorkloads = (repoRoot: string, dagDir: string, pathSvc: Path.Path): CliWorkloadPaths[] => {
  const minRoot = pathSvc.join(repoRoot, 'suites', 'suite-compile', 'minimal')
  return [
    {
      workload: 'minimal_hello',
      tkyDir: pathSvc.join(minRoot, 'tky_hello'),
      rustDir: pathSvc.join(minRoot, 'rust_hello'),
      goDir: pathSvc.join(minRoot, 'go_hello'),
      mbtDir: pathSvc.join(minRoot, 'mbt_hello'),
      bloodDir: pathSvc.join(minRoot, 'blood_hello'),
      bloodEntry: 'blood_hello.main',
      jsTestFile: pathSvc.join(minRoot, 'js_hello', 'main.test.js'),
    },
    ...Array.map(DAG_SPECS, (spec) => ({
      workload: spec.workload,
      tkyDir: pathSvc.join(dagDir, `tky_${spec.suffix}`),
      rustDir: pathSvc.join(dagDir, `rust_${spec.suffix}`),
      goDir: pathSvc.join(dagDir, `go_${spec.suffix}`),
      mbtDir: pathSvc.join(dagDir, `mbt_${spec.suffix}`),
      bloodDir: pathSvc.join(dagDir, `blood_${spec.suffix}`),
      bloodEntry: `${spec.appPkg}.main`,
      jsTestFile: pathSvc.join(dagDir, `js_${spec.suffix}`, 'dag.test.js'),
    })),
  ]
}

export const runCliCommandsSuite = Effect.fn('cli.runSuite')(function* (opts: {
  ctx: RunnerContext
  workloads: CliWorkloadPaths[]
}) {
  const pathSvc = yield* Path.Path
  const smtSolver = yield* hasSmtSolverOnPath()
  if (Predicate.isString(opts.ctx.tools.moon) && Predicate.isNullish(smtSolver)) {
    yield* Console.warn('[cli-prove skip] moon prove skipped: no z3/cvc5/alt-ergo found on PATH')
  }
  const rows = yield* Effect.forEach(opts.workloads, (item) =>
    Effect.gen(function* () {
      const scratch = pathSvc.join(opts.ctx.workDir, 'cli-commands', item.workload)
      const fmt = yield* measureFmt(opts.ctx, item)
      const check = yield* measureCheck({ ctx: opts.ctx, item, scratch })
      const test = yield* measureTest({ ctx: opts.ctx, item, scratch })
      const prove = yield* measureProve({ ctx: opts.ctx, item, scratch, smtSolver })
      return [...fmt, ...check, ...test, ...prove]
    }),
  )
  return Array.flatten(rows)
})
