import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, DateTime, Effect, FileSystem, Option, Path, Predicate, String } from 'effect'
import { Command, Flag } from 'effect/cli'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { renderComparisonReport } from './compare-render.ts'
import { computeRunComparison } from './compare.ts'
import { buildSuiteManifest } from './manifest.ts'
import { ensureBloodAvailable } from './pipeline-blood.ts'
import { readLocalGitHead, runLocalPipeline, runRemoteSshPipeline } from './pipeline-exec.ts'
import { evaluatePipelineGates, mergeFairnessAudits } from './pipeline-gates.ts'
import { DEFAULT_LOCK_PATH, DEFAULT_LOCK_POLL_MS, DEFAULT_TMP_ROOT } from './pipeline-lock.ts'
import { renderSingleRunReport } from './pipeline-report.ts'
import {
  deriveRunIdFromReport,
  findLatestSavedRun,
  loadFairnessManifest,
  loadReportFile,
  makeNowRunId,
} from './report-io.ts'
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
import { captureHostInfo, captureToolVersions, resolveTools } from './tools.ts'
import { computeTriage } from './triage.ts'

const JSON_INDENT = 2
const DEFAULT_ROUNDS = 5
const DEFAULT_WARMUP = 1
const ALL_SUITES: SuiteId[] = ['suite-compile', 'suite-core', 'suite-mono', 'suite-parallel', 'suite-std', 'suite-ui']

const hostFlag = Flag.String('host').pipe(
  Flag.withDescription('Optional SSH destination (e.g. totto2727@192.168.10.213) for remote execution'),
  Flag.optional,
)
const suitesFlag = Flag.String('suites').pipe(
  Flag.withDescription('Comma-separated suite IDs to execute (default: all suites)'),
  Flag.withDefault(ALL_SUITES.join(',')),
)
const roundsFlag = Flag.Int('rounds').pipe(
  Flag.withDescription('ABBA rounds per workload'),
  Flag.withDefault(DEFAULT_ROUNDS),
)
const warmupFlag = Flag.Int('warmup').pipe(
  Flag.withDescription('Warmup rounds per workload'),
  Flag.withDefault(DEFAULT_WARMUP),
)
const tkyBinFlag = Flag.String('tky-bin').pipe(Flag.withDescription('Path to tky binary'), Flag.optional)
const tkyCommitFlag = Flag.String('tky-commit').pipe(
  Flag.withDescription('Tsukuyomi commit SHA recorded in report metadata'),
  Flag.optional,
)
const bloodBinFlag = Flag.String('blood-bin').pipe(Flag.withDescription('Path to Blood 0.0.22 binary'), Flag.optional)
const benchCommitFlag = Flag.String('bench-commit').pipe(
  Flag.withDescription('Override benchmark repository commit SHA recorded in metadata'),
  Flag.optional,
)
const prevFlag = Flag.String('prev').pipe(
  Flag.withDescription('Previous run JSON path (auto-selects latest matching saved run if omitted)'),
  Flag.optional,
)
const fairnessManifestFlag = Flag.String('fairness-manifest').pipe(
  Flag.withDescription('Path to canonical 4-axis fairness audit manifest JSON'),
  Flag.withDefault('results/fairness-audits.json'),
)
const submitFlag = Flag.Boolean('submit').pipe(
  Flag.withDescription(
    'Update results/latest.json, results/reports/latest.md, and comparison latest files when all gates pass',
  ),
  Flag.withDefault(false),
)
const allowCpuMismatchFlag = Flag.Boolean('allow-cpu-mismatch').pipe(
  Flag.withDescription('Allow comparing against a previous run with a different CPU model'),
  Flag.withDefault(false),
)
const allowTkyCrashFlag = Flag.String('allow-tky-crash').pipe(
  Flag.withDescription(
    'Comma-separated suite/workload entries with known frozen-compiler tky-native crashes (still reported as P0)',
  ),
  Flag.withDefault(''),
)
const allowTkyBugFlag = Flag.String('allow-tky-bug').pipe(
  Flag.withDescription(
    'Comma-separated suite/workload/target entries with known frozen-compiler tky-* checksum bugs (still reported as P0 CRITICAL)',
  ),
  Flag.withDefault(''),
)
const noWaitLockFlag = Flag.Boolean('no-wait-lock').pipe(
  Flag.withDescription('Fail immediately instead of waiting when the exclusive lock is held'),
  Flag.withDefault(false),
)
const lockPathFlag = Flag.String('lock-path').pipe(
  Flag.withDescription('Atomic directory lock path'),
  Flag.withDefault(DEFAULT_LOCK_PATH),
)
const lockPollMsFlag = Flag.Int('lock-poll-ms').pipe(
  Flag.withDescription('Poll interval in milliseconds when waiting on exclusive lock'),
  Flag.withDefault(DEFAULT_LOCK_POLL_MS),
)
const localWorkerFlag = Flag.Boolean('local-worker').pipe(
  Flag.withDescription('Internal flag: execute suites inside an already-staged isolated workspace'),
  Flag.withDefault(false),
)
const workDirFlag = Flag.String('work-dir').pipe(
  Flag.withDescription('Internal flag: scratch directory for --local-worker'),
  Flag.optional,
)
const rawOutFlag = Flag.String('raw-out').pipe(
  Flag.withDescription('Internal flag: raw JSON output path for --local-worker'),
  Flag.optional,
)

const parseSuites = (raw: string): Effect.Effect<SuiteId[], BenchmarkError> => {
  const tokens = Array.filter(raw.split(','), (item) => String.isNonEmpty(item.trim())).map((item) => item.trim())
  if (Array.isReadonlyArrayEmpty(tokens)) {
    return Effect.fail(new BenchmarkError({ message: 'No suites specified in --suites' }))
  }
  const allowed = new Set<string>(ALL_SUITES)
  const unknown = Array.filter(tokens, (token) => !allowed.has(token))
  if (Array.isReadonlyArrayNonEmpty(unknown)) {
    return Effect.fail(new BenchmarkError({ message: `Unknown suite(s): ${unknown.join(', ')}` }))
  }
  const wanted = new Set(tokens)
  return Effect.succeed(Array.filter(ALL_SUITES, (suite) => wanted.has(suite)))
}

const runSingleSuite = Effect.fn('pipeline.runSingleSuite')(function* (ctx: RunnerContext, suite: SuiteId) {
  yield* Console.error(`=== Running ${suite} ===`)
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

const writeTextFile = Effect.fn('pipeline.writeTextFile')(function* (filePath: string, content: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs
    .makeDirectory(pathSvc.dirname(filePath), { recursive: true })
    .pipe(
      Effect.mapError(
        (cause) => new BenchmarkError({ message: `mkdir failed for ${filePath}: ${formatCause(cause)}` }),
      ),
    )
  yield* fs
    .writeFileString(filePath, content)
    .pipe(
      Effect.mapError(
        (cause) => new BenchmarkError({ message: `write failed for ${filePath}: ${formatCause(cause)}` }),
      ),
    )
})

const runLocalWorker = Effect.fn('pipeline.localWorker')(function* (opts: {
  suites: SuiteId[]
  rounds: number
  warmup: number
  workDir: string
  rawOut: string
  tkyBin: Option.Option<string>
  tkyCommit: Option.Option<string>
  bloodBin: Option.Option<string>
  benchCommit: Option.Option<string>
}) {
  const pathSvc = yield* Path.Path
  const repoRoot = pathSvc.resolve('.')
  const initialTools = yield* resolveTools(repoRoot)
  const stagedTools = {
    ...initialTools,
    tky: Option.isSome(opts.tkyBin) ? opts.tkyBin.value : initialTools.tky,
    blood: Option.isSome(opts.bloodBin) ? opts.bloodBin.value : initialTools.blood,
  }
  const ensuredBlood = yield* ensureBloodAvailable({ tools: stagedTools, workDir: opts.workDir, suites: opts.suites })
  const tools = { ...stagedTools, blood: ensuredBlood }
  const ctx = makeRunnerContext({ tools, workDir: opts.workDir, iterations: opts.rounds, warmup: opts.warmup })
  const batches = yield* Effect.forEach(opts.suites, (suite) => runSingleSuite(ctx, suite))
  const compile = Array.flatMap(batches, (batch) => batch.compile)
  const cliCommands = Array.flatMap(batches, (batch) => batch.cliCommands)
  const workloads = Array.flatMap(batches, (batch) => batch.workloads)
  const scaling = Array.flatMap(batches, (batch) => batch.scaling)
  const naEntries = Array.flatMap(buildSuiteManifest().workloads, (entry) => entry.na)
  const audits = Object.fromEntries([])
  const capturedTools = yield* captureToolVersions(tools)
  const rawReport: BenchmarkV2Report = {
    schema_version: '2.0.0',
    timestamp: DateTime.formatIso(yield* DateTime.now),
    host: captureHostInfo(),
    tools: {
      ...capturedTools,
      tky_commit: Option.getOrElse(opts.tkyCommit, () => capturedTools.tky_commit),
      bench_commit: Option.getOrElse(opts.benchCommit, () => capturedTools.bench_commit),
    },
    iterations: opts.rounds,
    warmup: opts.warmup,
    compile,
    cli_commands: cliCommands,
    workloads,
    scaling,
    na_entries: naEntries,
    triage: computeTriage({ workloads, scaling, naEntries, audits }),
    fairness_audits: audits,
  }
  yield* writeTextFile(opts.rawOut, `${JSON.stringify(rawReport, undefined, JSON_INDENT)}\n`)
  yield* Console.error(
    `Worker completed ${opts.suites.join(', ')}: ${compile.length} compile, ${cliCommands.length} cli, ${workloads.length} workloads, ${scaling.length} scaling`,
  )
})

const toRelativeIfInside = (pathSvc: Path.Path, repoRoot: string, targetPath: string): string => {
  const rel = pathSvc.relative(repoRoot, pathSvc.resolve(targetPath))
  return rel.startsWith('..') ? targetPath : rel.replaceAll('\\', '/')
}

interface PersistAndGateInput {
  repoRoot: string
  runId: string
  suites: SuiteId[]
  host: Option.Option<string>
  rawReport: BenchmarkV2Report
  cleanup: NonNullable<BenchmarkV2Report['cleanup']>
  prev: Option.Option<string>
  fairnessManifest: string
  submit: boolean
  allowCpuMismatch: boolean
  allowedTkyCrashes: string[]
  allowedTkyBugs: string[]
}

const enforceSubmitAndPersist = Effect.fn('pipeline.enforceSubmitAndPersist')(function* (opts: {
  repoRoot: string
  runJsonRel: string
  finalReport: BenchmarkV2Report
  singleMarkdown: string
  comparisonMarkdown: string | undefined
  submit: boolean
}) {
  const pathSvc = yield* Path.Path
  const { gates } = opts.finalReport
  if (Predicate.isNotNullish(gates) && !gates.checksum_passed) {
    return yield* new BenchmarkError({ message: `Checksum gate failed: ${gates.checksum_failures.join('; ')}` })
  }
  if (Predicate.isNotNullish(gates) && !gates.rc_leak_passed) {
    return yield* new BenchmarkError({ message: `Perceus RC leak gate failed: ${gates.rc_leak_failures.join('; ')}` })
  }
  if (!opts.submit) {
    return false
  }
  if (Predicate.isNullish(gates) || !gates.submit_allowed) {
    const reasons = gates?.rejection_reasons.join('; ') ?? 'missing gate summary'
    return yield* new BenchmarkError({ message: `Submission rejected by fail-closed gates: ${reasons}` })
  }
  const submittedReport: BenchmarkV2Report = {
    ...opts.finalReport,
    pipeline: opts.finalReport.pipeline ? { ...opts.finalReport.pipeline, submitted: true } : undefined,
  }
  const submittedJson = `${JSON.stringify(submittedReport, undefined, JSON_INDENT)}\n`
  yield* writeTextFile(pathSvc.join(opts.repoRoot, opts.runJsonRel), submittedJson)
  yield* writeTextFile(pathSvc.join(opts.repoRoot, 'results/latest.json'), submittedJson)
  yield* writeTextFile(pathSvc.join(opts.repoRoot, 'results/reports/latest.md'), opts.singleMarkdown)
  if (Predicate.isString(opts.comparisonMarkdown)) {
    yield* writeTextFile(pathSvc.join(opts.repoRoot, 'results/comparisons/latest.md'), opts.comparisonMarkdown)
    yield* writeTextFile(pathSvc.join(opts.repoRoot, 'results/LATEST_COMPARISON.md'), opts.comparisonMarkdown)
  }
  return true
})

const writeComparisonIfPresent = Effect.fn('pipeline.writeComparisonIfPresent')(function* (opts: {
  repoRoot: string
  prevReport: BenchmarkV2Report | undefined
  prevId: string | undefined
  prevRelPath: string | undefined
  currId: string
  currReport: BenchmarkV2Report
  runJsonRel: string
  comparisonReportRel: string | undefined
  allowCpuMismatch: boolean
}) {
  const pathSvc = yield* Path.Path
  if (
    !Predicate.isNotNullish(opts.prevReport) ||
    !Predicate.isString(opts.prevId) ||
    !Predicate.isString(opts.comparisonReportRel)
  ) {
    return Option.getOrUndefined(Option.none<string>())
  }
  const comparison = yield* computeRunComparison({
    prev: opts.prevReport,
    curr: opts.currReport,
    prevId: opts.prevId,
    currId: opts.currId,
    prevPath: opts.prevRelPath,
    currPath: opts.runJsonRel,
    allowCpuMismatch: opts.allowCpuMismatch,
  })
  const markdown = renderComparisonReport(comparison)
  yield* writeTextFile(pathSvc.join(opts.repoRoot, opts.comparisonReportRel), markdown)
  return markdown
})

const persistAndGateReport = Effect.fn('pipeline.persistAndGate')(function* (input: PersistAndGateInput) {
  const pathSvc = yield* Path.Path
  const resultsDir = pathSvc.join(input.repoRoot, 'results')
  const prevPathOpt = Option.isSome(input.prev)
    ? Option.some(pathSvc.resolve(input.prev.value))
    : yield* findLatestSavedRun({ resultsDir, suites: input.suites, cpuModel: input.rawReport.host.cpu_model })
  const prevReport = Option.isSome(prevPathOpt) ? yield* loadReportFile(prevPathOpt.value) : undefined
  const prevRelPath = Option.isSome(prevPathOpt)
    ? toRelativeIfInside(pathSvc, input.repoRoot, prevPathOpt.value)
    : undefined
  const prevId =
    Predicate.isNotNullish(prevReport) && Predicate.isString(prevRelPath)
      ? deriveRunIdFromReport(prevReport, prevRelPath)
      : undefined
  const manifestAudits = yield* loadFairnessManifest(pathSvc.resolve(input.fairnessManifest))
  const mergedAudits = mergeFairnessAudits(manifestAudits, prevReport?.fairness_audits)
  const gateOutcome = evaluatePipelineGates({
    workloads: [...input.rawReport.workloads],
    scaling: [...input.rawReport.scaling],
    naEntries: [...input.rawReport.na_entries],
    audits: mergedAudits,
    cleanupVerified: input.cleanup.cleanup_verified,
    allowedTkyCrashes: input.allowedTkyCrashes,
    allowedTkyBugs: input.allowedTkyBugs,
  })
  const runJsonRel = `results/runs/${input.runId}.json`
  const singleReportRel = `results/reports/${input.runId}.md`
  const comparisonReportRel = Predicate.isString(prevId)
    ? `results/comparisons/${prevId}-vs-${input.runId}.md`
    : undefined
  const finalReport: BenchmarkV2Report = {
    ...input.rawReport,
    run_id: input.runId,
    triage: gateOutcome.triage,
    fairness_audits: mergedAudits,
    cleanupVerified: input.cleanup.cleanup_verified,
    cleanup: input.cleanup,
    gates: gateOutcome.gates,
    pipeline: {
      run_id: input.runId,
      mode: Option.isSome(input.host) ? 'ssh' : 'local',
      ssh_host: Option.getOrUndefined(input.host),
      suites: input.suites,
      prev_report_path: prevRelPath,
      single_report_path: singleReportRel,
      comparison_report_path: comparisonReportRel,
      submitted: false,
    },
  }
  const singleMarkdown = renderSingleRunReport({ report: finalReport, checksumRows: gateOutcome.checksum.rows })
  yield* writeTextFile(
    pathSvc.join(input.repoRoot, runJsonRel),
    `${JSON.stringify(finalReport, undefined, JSON_INDENT)}\n`,
  )
  yield* writeTextFile(pathSvc.join(input.repoRoot, singleReportRel), singleMarkdown)
  const comparisonMarkdown = yield* writeComparisonIfPresent({
    repoRoot: input.repoRoot,
    prevReport,
    prevId,
    prevRelPath,
    currId: input.runId,
    currReport: finalReport,
    runJsonRel,
    comparisonReportRel,
    allowCpuMismatch: input.allowCpuMismatch,
  })
  const submitted = yield* enforceSubmitAndPersist({
    repoRoot: input.repoRoot,
    runJsonRel,
    finalReport,
    singleMarkdown,
    comparisonMarkdown,
    submit: input.submit,
  })
  yield* Console.log(
    `Pipeline completed runId=${input.runId} suites=${input.suites.join(',')} cleanupVerified=${input.cleanup.cleanup_verified} submitAllowed=${gateOutcome.gates.submit_allowed} submitted=${submitted} json=${runJsonRel} report=${singleReportRel}${Predicate.isString(comparisonReportRel) ? ` comparison=${comparisonReportRel}` : ''}`,
  )
})

const pipelineCli = Command.make(
  'run-pipeline',
  {
    host: hostFlag,
    suites: suitesFlag,
    rounds: roundsFlag,
    warmup: warmupFlag,
    tkyBin: tkyBinFlag,
    tkyCommit: tkyCommitFlag,
    bloodBin: bloodBinFlag,
    benchCommit: benchCommitFlag,
    prev: prevFlag,
    fairnessManifest: fairnessManifestFlag,
    submit: submitFlag,
    allowCpuMismatch: allowCpuMismatchFlag,
    allowTkyCrash: allowTkyCrashFlag,
    allowTkyBug: allowTkyBugFlag,
    noWaitLock: noWaitLockFlag,
    lockPath: lockPathFlag,
    lockPollMs: lockPollMsFlag,
    localWorker: localWorkerFlag,
    workDir: workDirFlag,
    rawOut: rawOutFlag,
  },
  (parsed) =>
    Effect.gen(function* () {
      const pathSvc = yield* Path.Path
      const suites = yield* parseSuites(parsed.suites)
      if (parsed.localWorker) {
        return yield* runLocalWorker({
          suites,
          rounds: parsed.rounds,
          warmup: parsed.warmup,
          workDir: pathSvc.resolve(Option.getOrElse(parsed.workDir, () => '/tmp/tky-bench-worker')),
          rawOut: pathSvc.resolve(Option.getOrElse(parsed.rawOut, () => '/tmp/tky-bench-worker/raw-report.json')),
          tkyBin: parsed.tkyBin,
          tkyCommit: parsed.tkyCommit,
          bloodBin: parsed.bloodBin,
          benchCommit: parsed.benchCommit,
        })
      }
      const repoRoot = pathSvc.resolve('.')
      const benchCommit = yield* readLocalGitHead(repoRoot)
      const runId = yield* makeNowRunId(Option.getOrElse(parsed.tkyCommit, () => 'unknown'))
      const execOpts = {
        repoRoot,
        runId,
        stageDir: pathSvc.join(DEFAULT_TMP_ROOT, `tky-bench-auto-${runId}`),
        lockPath: parsed.lockPath,
        suites,
        rounds: parsed.rounds,
        warmup: parsed.warmup,
        waitLock: !parsed.noWaitLock,
        lockPollMs: parsed.lockPollMs,
        tkyBin: parsed.tkyBin,
        tkyCommit: parsed.tkyCommit,
        bloodBin: parsed.bloodBin,
        benchCommit,
      }
      const { rawReport, cleanup } = Option.isSome(parsed.host)
        ? yield* runRemoteSshPipeline({ ...execOpts, sshHost: parsed.host.value })
        : yield* runLocalPipeline(execOpts)
      const allowedTkyCrashes = Array.filter(
        parsed.allowTkyCrash.split(',').map((item) => item.trim()),
        String.isNonEmpty,
      )
      const allowedTkyBugs = Array.filter(
        parsed.allowTkyBug.split(',').map((item) => item.trim()),
        String.isNonEmpty,
      )
      return yield* persistAndGateReport({
        repoRoot,
        runId,
        suites,
        host: parsed.host,
        rawReport,
        cleanup,
        prev: parsed.prev,
        fairnessManifest: parsed.fairnessManifest,
        submit: parsed.submit,
        allowCpuMismatch: parsed.allowCpuMismatch,
        allowedTkyCrashes,
        allowedTkyBugs,
      })
    }),
)

const cli = Command.run(pipelineCli, { version: '2.0.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
