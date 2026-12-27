import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, DateTime, Effect, FileSystem, Option, Path, Schema, String } from 'effect'
import { Command, Flag } from 'effect/cli'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { buildSuiteManifest } from './manifest.ts'
import { runSuiteCompile } from './runner-compile.ts'
import type { RunnerContext } from './runner-context.ts'
import { makeRunnerContext } from './runner-context.ts'
import { runSuiteCore } from './runner-core.ts'
import { runSuiteMono } from './runner-mono.ts'
import { runSuiteParallel } from './runner-parallel.ts'
import { runSuiteStd, runSuiteUi } from './runner-std-ui.ts'
import type {
  BenchmarkV2Report,
  CliCommandMetric,
  CompileMetric,
  ScalingResult,
  SuiteId,
  WorkloadResult,
} from './schema.ts'
import { BenchmarkV2ReportSchema } from './schema.ts'
import { renderSummary } from './summary.ts'
import { captureHostInfo, captureToolVersions, resolveTools } from './tools.ts'
import { computeTriage } from './triage.ts'

const JSON_INDENT = 2
const DEFAULT_ITERATIONS = 5
const DEFAULT_WARMUP = 1
const ALL_SUITES: SuiteId[] = ['suite-compile', 'suite-core', 'suite-mono', 'suite-parallel', 'suite-std', 'suite-ui']
const decodeReport = Schema.decodeEffect(Schema.fromJsonString(BenchmarkV2ReportSchema))

const dryRunFlag = Flag.Boolean('dry-run').pipe(
  Flag.withDescription('Validate manifest and print suite counts without executing benchmarks'),
  Flag.withDefault(false),
)

const runFlag = Flag.Boolean('run').pipe(
  Flag.withDescription('Execute selected suites in strict serial ABBA order'),
  Flag.withDefault(false),
)

const outFlag = Flag.String('out').pipe(
  Flag.withDescription('Output report JSON path for --run mode'),
  Flag.withDefault('results/latest-v2.json'),
)

const workDirFlag = Flag.String('work-dir').pipe(
  Flag.withDescription('Scratch build directory for --run mode'),
  Flag.withDefault('/tmp/tky-bench-work'),
)

const iterationsFlag = Flag.Int('iterations').pipe(
  Flag.withDescription('ABBA rounds per workload'),
  Flag.withDefault(DEFAULT_ITERATIONS),
)

const warmupFlag = Flag.Int('warmup').pipe(
  Flag.withDescription('Warmup rounds per workload'),
  Flag.withDefault(DEFAULT_WARMUP),
)

const suitesFlag = Flag.String('suites').pipe(
  Flag.withDescription('Comma-separated suite IDs to execute'),
  Flag.withDefault(ALL_SUITES.join(',')),
)

const triageFileFlag = Flag.String('triage').pipe(
  Flag.withDescription('Run bidirectional triage on an existing v2 report JSON file and write SUMMARY.md'),
  Flag.optional,
)

const summaryOutFlag = Flag.String('summary-out').pipe(
  Flag.withDescription('Optional path to write Markdown summary for --triage or --run mode'),
  Flag.optional,
)

const parseSuites = (raw: string): SuiteId[] => {
  const wanted = new Set(
    Array.filter(raw.split(','), (item) => String.isNonEmpty(item.trim())).map((item) => item.trim()),
  )
  return Array.filter(ALL_SUITES, (suite) => wanted.has(suite))
}

const runTriageMode = Effect.fn('bench.runTriageMode')(function* (
  inputPath: string,
  summaryOut: Option.Option<string>,
) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const raw = yield* fs
    .readFileString(inputPath)
    .pipe(Effect.mapError(() => new BenchmarkError({ message: `Failed to read report: ${inputPath}` })))
  const decoded = yield* decodeReport(raw).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: `Invalid v2 report JSON: ${formatCause(cause)}` })),
  )
  const triage = computeTriage({
    workloads: [...decoded.workloads],
    scaling: [...decoded.scaling],
    naEntries: [...decoded.na_entries],
    audits: decoded.fairness_audits,
  })
  const updated = { ...decoded, triage }
  yield* fs.writeFileString(inputPath, `${JSON.stringify(updated, undefined, JSON_INDENT)}\n`)
  const summaryPath = Option.getOrElse(summaryOut, () => pathSvc.join(pathSvc.dirname(inputPath), 'SUMMARY.md'))
  yield* fs.writeFileString(summaryPath, renderSummary(updated))
  yield* Console.log(`Triaged ${triage.length} findings; wrote ${summaryPath}`)
})

const runSingleSuite = Effect.fn('bench.runSingleSuite')(function* (ctx: RunnerContext, suite: SuiteId) {
  yield* Console.log(`=== Running ${suite} ===`)
  if (suite === 'suite-compile') {
    const res = yield* runSuiteCompile(ctx)
    return {
      compile: res.compile,
      cliCommands: res.cliCommands,
      workloads: Array.empty<WorkloadResult>(),
      scaling: Array.empty<ScalingResult>(),
    }
  }
  if (suite === 'suite-core') {
    return {
      compile: Array.empty<CompileMetric>(),
      cliCommands: Array.empty<CliCommandMetric>(),
      workloads: yield* runSuiteCore(ctx),
      scaling: Array.empty<ScalingResult>(),
    }
  }
  if (suite === 'suite-mono') {
    return {
      compile: Array.empty<CompileMetric>(),
      cliCommands: Array.empty<CliCommandMetric>(),
      workloads: yield* runSuiteMono(ctx),
      scaling: Array.empty<ScalingResult>(),
    }
  }
  if (suite === 'suite-parallel') {
    const res = yield* runSuiteParallel(ctx)
    return {
      compile: Array.empty<CompileMetric>(),
      cliCommands: Array.empty<CliCommandMetric>(),
      workloads: res.workloads,
      scaling: res.scaling,
    }
  }
  if (suite === 'suite-std') {
    return {
      compile: Array.empty<CompileMetric>(),
      cliCommands: Array.empty<CliCommandMetric>(),
      workloads: yield* runSuiteStd(ctx),
      scaling: Array.empty<ScalingResult>(),
    }
  }
  return {
    compile: Array.empty<CompileMetric>(),
    cliCommands: Array.empty<CliCommandMetric>(),
    workloads: yield* runSuiteUi(ctx),
    scaling: Array.empty<ScalingResult>(),
  }
})

const writeReportFiles = Effect.fn('bench.writeReportFiles')(function* (opts: {
  outPath: string
  summaryOut: Option.Option<string>
  report: BenchmarkV2Report
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const absOut = pathSvc.resolve(opts.outPath)
  yield* fs
    .makeDirectory(pathSvc.dirname(absOut), { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir results failed: ${formatCause(cause)}` })))
  yield* fs
    .writeFileString(absOut, `${JSON.stringify(opts.report, undefined, JSON_INDENT)}\n`)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write report failed: ${formatCause(cause)}` })))
  const summaryPath = Option.getOrElse(opts.summaryOut, () => pathSvc.join(pathSvc.dirname(absOut), 'SUMMARY.md'))
  yield* fs
    .writeFileString(summaryPath, renderSummary(opts.report))
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write summary failed: ${formatCause(cause)}` })))
  return absOut
})

const runExecuteMode = Effect.fn('bench.runExecuteMode')(function* (opts: {
  outPath: string
  workDir: string
  iterations: number
  warmup: number
  suitesCsv: string
  summaryOut: Option.Option<string>
}) {
  const pathSvc = yield* Path.Path
  const selected = parseSuites(opts.suitesCsv)
  const tools = yield* resolveTools(pathSvc.resolve('.'))
  const ctx = makeRunnerContext({
    tools,
    workDir: pathSvc.resolve(opts.workDir),
    iterations: opts.iterations,
    warmup: opts.warmup,
  })
  const batches = yield* Effect.forEach(selected, (suite) => runSingleSuite(ctx, suite))
  const compile = Array.flatMap(batches, (batch) => batch.compile)
  const cliCommands = Array.flatMap(batches, (batch) => batch.cliCommands)
  const workloads = Array.flatMap(batches, (batch) => batch.workloads)
  const scaling = Array.flatMap(batches, (batch) => batch.scaling)
  const naEntries = Array.flatMap(buildSuiteManifest().workloads, (entry) => entry.na)
  const audits = Object.fromEntries([])
  const triage = computeTriage({ workloads, scaling, naEntries, audits })
  const report: BenchmarkV2Report = {
    schema_version: '2.0.0',
    timestamp: DateTime.formatIso(yield* DateTime.now),
    host: captureHostInfo(),
    tools: yield* captureToolVersions(tools),
    iterations: opts.iterations,
    warmup: opts.warmup,
    compile,
    cli_commands: cliCommands,
    workloads,
    scaling,
    na_entries: naEntries,
    triage,
    fairness_audits: audits,
  }
  const absOut = yield* writeReportFiles({ outPath: opts.outPath, summaryOut: opts.summaryOut, report })
  yield* Console.log(
    `Completed ${selected.join(', ')}: ${compile.length} compile, ${cliCommands.length} cli, ${workloads.length} workloads, ${scaling.length} scaling, ${triage.length} triage -> ${absOut}`,
  )
})

const runCli = Command.make(
  'run-benchmarks',
  {
    dryRun: dryRunFlag,
    run: runFlag,
    out: outFlag,
    workDir: workDirFlag,
    iterations: iterationsFlag,
    warmup: warmupFlag,
    suites: suitesFlag,
    triage: triageFileFlag,
    summaryOut: summaryOutFlag,
  },
  (parsed) =>
    Effect.gen(function* () {
      const manifest = buildSuiteManifest()
      const totalNa = manifest.workloads.reduce((acc, row) => acc + row.na.length, 0)
      if (parsed.dryRun) {
        yield* Console.log(
          JSON.stringify(
            {
              schema_version: manifest.schema_version,
              layout: manifest.cli_layout,
              workloads: manifest.workloads.length,
              na_entries: totalNa,
              remaining_stubs: manifest.remaining_stubs,
            },
            undefined,
            JSON_INDENT,
          ),
        )
        return
      }
      if (Option.isSome(parsed.triage)) {
        yield* runTriageMode(parsed.triage.value, parsed.summaryOut)
        return
      }
      if (parsed.run) {
        yield* runExecuteMode({
          outPath: parsed.out,
          workDir: parsed.workDir,
          iterations: parsed.iterations,
          warmup: parsed.warmup,
          suitesCsv: parsed.suites,
          summaryOut: parsed.summaryOut,
        })
        return
      }
      yield* Console.log(
        `Manifest valid (${manifest.workloads.length} workloads, ${totalNa} justified N/A). Pass --dry-run, --run, or --triage <report.json>.`,
      )
    }),
)

const cli = Command.run(runCli, { version: '2.0.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
