import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Console, Effect, FileSystem, Option, Path } from 'effect'
import { Command, Flag } from 'effect/cli'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { renderComparisonReport } from './compare-render.ts'
import { computeRunComparison } from './compare.ts'
import { deriveRunIdFromReport, loadReportFile } from './report-io.ts'

const prevFlag = Flag.String('prev').pipe(Flag.withDescription('Path to previous benchmark report JSON'))
const currFlag = Flag.String('curr').pipe(Flag.withDescription('Path to current benchmark report JSON'))
const outFlag = Flag.String('out').pipe(
  Flag.withDescription('Output Markdown path (default: results/comparisons/<prev>-vs-<curr>.md)'),
  Flag.optional,
)
const allowCpuMismatchFlag = Flag.Boolean('allow-cpu-mismatch').pipe(
  Flag.withDescription('Allow comparing runs collected on different CPU models with a prominent warning'),
  Flag.withDefault(false),
)
const submitFlag = Flag.Boolean('submit').pipe(
  Flag.withDescription('Also write results/LATEST_COMPARISON.md and results/comparisons/latest.md'),
  Flag.withDefault(false),
)

const runCompareCli = Command.make(
  'compare-runs',
  {
    prev: prevFlag,
    curr: currFlag,
    out: outFlag,
    allowCpuMismatch: allowCpuMismatchFlag,
    submit: submitFlag,
  },
  (parsed) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const pathSvc = yield* Path.Path
      const prevAbs = pathSvc.resolve(parsed.prev)
      const currAbs = pathSvc.resolve(parsed.curr)
      const prev = yield* loadReportFile(prevAbs)
      const curr = yield* loadReportFile(currAbs)
      const prevId = deriveRunIdFromReport(prev, parsed.prev)
      const currId = deriveRunIdFromReport(curr, parsed.curr)
      const comparison = yield* computeRunComparison({
        prev,
        curr,
        prevId,
        currId,
        prevPath: parsed.prev,
        currPath: parsed.curr,
        allowCpuMismatch: parsed.allowCpuMismatch,
      })
      const markdown = renderComparisonReport(comparison)
      const outPath = pathSvc.resolve(
        Option.getOrElse(parsed.out, () => pathSvc.join('results', 'comparisons', `${prevId}-vs-${currId}.md`)),
      )
      yield* fs
        .makeDirectory(pathSvc.dirname(outPath), { recursive: true })
        .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
      yield* fs
        .writeFileString(outPath, markdown)
        .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write failed: ${formatCause(cause)}` })))
      if (parsed.submit) {
        const latestComp = pathSvc.resolve(pathSvc.join('results', 'comparisons', 'latest.md'))
        const latestRoot = pathSvc.resolve(pathSvc.join('results', 'LATEST_COMPARISON.md'))
        yield* fs
          .makeDirectory(pathSvc.dirname(latestComp), { recursive: true })
          .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
        yield* fs
          .writeFileString(latestComp, markdown)
          .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write failed: ${formatCause(cause)}` })))
        yield* fs
          .writeFileString(latestRoot, markdown)
          .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write failed: ${formatCause(cause)}` })))
      }
      yield* Console.log(
        `Compared ${prevId} -> ${currId} (common=${comparison.summary.common_workloads}, added=${comparison.summary.added_workloads}, removed=${comparison.summary.removed_workloads}, geomean=${String(comparison.summary.tky_geomean_speedup ?? '-')}x) -> ${outPath}`,
      )
    }),
)

const cli = Command.run(runCompareCli, { version: '2.0.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
