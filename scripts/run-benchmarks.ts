import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, DateTime, Effect, FileSystem, Option, Path } from 'effect'
import { Command, Flag } from 'effect/cli'

import { BenchmarkError } from './benchmark-error.ts'
import { writeCharts } from './chart-render.ts'
import { runCompilerSuite } from './compiler-suite.ts'
import { runRuntimeSuite } from './runtime-suite.ts'
import { WORKLOADS } from './schema.ts'
import type { BenchmarkOptions, BenchmarkReport } from './schema.ts'
import { renderSummary } from './summary.ts'
import { captureToolVersions, resolveTools } from './tools.ts'

const JSON_INDENT_SPACES = 2

const iterationsFlag = Flag.Int('iterations').pipe(
  Flag.withDescription('Measured iterations per runtime workload'),
  Flag.withDefault(1),
)

const warmupFlag = Flag.Int('warmup').pipe(
  Flag.withDescription('Warmup iterations per runtime workload'),
  Flag.optional,
)

const rebuildFlag = Flag.Boolean('rebuild').pipe(
  Flag.withDescription('Rebuild runtime targets even if artifacts exist'),
  Flag.withDefault(false),
)

const skipRuntimeFlag = Flag.Boolean('skip-runtime').pipe(
  Flag.withDescription('Skip runtime workload benchmarks'),
  Flag.withDefault(false),
)

const skipCompilerFlag = Flag.Boolean('skip-compiler').pipe(
  Flag.withDescription('Skip 12-package compiler DAG benchmarks'),
  Flag.withDefault(false),
)

const noWriteFlag = Flag.Boolean('no-write').pipe(
  Flag.withDescription('Do not write results/latest.json or results/SUMMARY.md'),
  Flag.withDefault(false),
)

const requireAllFlag = Flag.Boolean('require-all').pipe(
  Flag.withDescription('Fail if any target toolchain is unavailable'),
  Flag.withDefault(false),
)

const writeReports = Effect.fn('bench.writeReports')(function* (repoRoot: string, report: BenchmarkReport) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const resultsDir = pathSvc.join(repoRoot, 'results')
  yield* fs.makeDirectory(resultsDir, { recursive: true })
  const latestPath = pathSvc.join(resultsDir, 'latest.json')
  const summaryPath = pathSvc.join(resultsDir, 'SUMMARY.md')
  yield* fs.writeFileString(latestPath, `${JSON.stringify(report, undefined, JSON_INDENT_SPACES)}\n`)
  yield* fs.writeFileString(summaryPath, renderSummary(report))
  yield* writeCharts(pathSvc.join(resultsDir, 'charts'), report)
  yield* Console.log(`Wrote ${latestPath} and ${summaryPath}`)
})

const runBenchmarks = Command.make(
  'run-benchmarks',
  {
    iterations: iterationsFlag,
    warmup: warmupFlag,
    rebuild: rebuildFlag,
    skipRuntime: skipRuntimeFlag,
    skipCompiler: skipCompilerFlag,
    noWrite: noWriteFlag,
    requireAll: requireAllFlag,
  },
  (parsed) =>
    Effect.gen(function* () {
      if (parsed.iterations < 1) {
        yield* Effect.fail(
          new BenchmarkError({
            message: `--iterations must be a positive integer, got ${parsed.iterations}`,
          }),
        )
      }
      const warmup = Option.getOrElse(parsed.warmup, () => (parsed.iterations === 1 ? 0 : 1))
      if (warmup < 0) {
        yield* Effect.fail(
          new BenchmarkError({
            message: `--warmup must be a non-negative integer, got ${warmup}`,
          }),
        )
      }
      const pathSvc = yield* Path.Path
      const repoRoot = pathSvc.resolve(import.meta.dirname, '..')
      const opts: BenchmarkOptions = {
        iterations: parsed.iterations,
        warmup,
        rebuild: parsed.rebuild,
        skipRuntime: parsed.skipRuntime,
        skipCompiler: parsed.skipCompiler,
        noWrite: parsed.noWrite,
        requireAll: parsed.requireAll,
      }
      const tools = yield* resolveTools(repoRoot)
      const environment = yield* captureToolVersions(tools)
      const now = yield* DateTime.now
      const runtime = opts.skipRuntime ? [] : yield* runRuntimeSuite(tools, opts)
      const compiler = opts.skipCompiler ? undefined : yield* runCompilerSuite(tools, opts)
      const report: BenchmarkReport = {
        timestamp: DateTime.formatIso(now),
        config: opts,
        environment,
        expected_checksums: Object.fromEntries(Array.map(WORKLOADS, (wl) => [wl.key, wl.expected])),
        runtime,
        compiler,
      }
      if (!opts.noWrite) {
        yield* writeReports(repoRoot, report)
      }
    }),
)

const cli = Command.run(runBenchmarks, { version: '0.1.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root supplies NodeServices and runs the Effect program.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
