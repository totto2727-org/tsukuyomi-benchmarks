import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Effect, FileSystem, Option, Path, Predicate, Schema } from 'effect'
import { Command, Flag } from 'effect/cli'

import { BenchmarkError } from './benchmark-error.ts'
import { writeLinuxCharts } from './chart-render-linux.ts'
import { writeCharts } from './chart-render.ts'
import { failedComparisons } from './comparison.ts'
import { runTimed } from './exec.ts'
import { LinuxBeforeAfterReportSchema } from './schema-linux.ts'
import { BenchmarkReportSchema } from './schema.ts'
import { renderSummary } from './summary.ts'

const decodeReport = Schema.decodeEffect(Schema.fromJsonString(BenchmarkReportSchema))
const decodeLinuxReport = Schema.decodeEffect(Schema.fromJsonString(LinuxBeforeAfterReportSchema))

const inputFlag = Flag.File('input').pipe(
  Flag.withDescription('Path to benchmark JSON report (default: results/latest.json)'),
  Flag.optional,
)

const outDirFlag = Flag.Directory('out-dir').pipe(
  Flag.withDescription('Output directory for generated SVGs (default: results/charts)'),
  Flag.optional,
)

const withSummaryFlag = Flag.Boolean('with-summary').pipe(
  Flag.withDescription('Also regenerate results/SUMMARY.md from latest.json'),
  Flag.withDefault(false),
)

const writeTokens = Effect.fn('bench.writeTokens')(function* (root: string, input: string) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const output = yield* runTimed(
    path.join(root, '_build', 'token-env', 'bin', 'python'),
    ['-B', 'scripts/source_tokens.py', input, '--markdown'],
    {
      cwd: root,
      untimed: true,
    },
  )
  yield* fs.writeFileString(path.join(root, 'results', 'SOURCE_TOKENS.md'), output.stdout)
})

const chartsCommand = Command.make(
  'charts',
  {
    requireComplete: Flag.Boolean('require-complete').pipe(Flag.withDefault(false)),
    input: inputFlag,
    outDir: outDirFlag,
    withSummary: withSummaryFlag,
  },
  ({ input, outDir, withSummary, requireComplete }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const pathSvc = yield* Path.Path
      const repoRoot = pathSvc.resolve(import.meta.dirname, '..')
      const inputPath = Option.match(input, {
        onNone: () => pathSvc.join(repoRoot, 'results', 'latest.json'),
        onSome: (filePath) => pathSvc.resolve(filePath),
      })
      const chartsDir = Option.match(outDir, {
        onNone: () => pathSvc.join(repoRoot, 'results', 'charts'),
        onSome: (dirPath) => pathSvc.resolve(dirPath),
      })
      const report = yield* decodeReport(yield* fs.readFileString(inputPath))
      if (requireComplete) {
        const failed = failedComparisons(report)
        if (Array.isArrayNonEmpty(failed)) {
          yield* new BenchmarkError({ message: `Incomplete or invalid comparisons: ${failed.join(', ')}` })
        }
      }
      if (requireComplete && withSummary) {
        yield* writeTokens(repoRoot, inputPath)
      }
      yield* writeCharts(chartsDir, report)
      const linuxPath = pathSvc.join(repoRoot, 'results', 'linux-oracle-before-after.json')
      const linuxReport =
        !requireComplete && (yield* fs.exists(linuxPath))
          ? yield* decodeLinuxReport(yield* fs.readFileString(linuxPath))
          : undefined
      if (Predicate.isNotNullish(linuxReport)) {
        yield* writeLinuxCharts(chartsDir, linuxReport)
      }
      if (withSummary) {
        const summaryPath = pathSvc.join(repoRoot, 'results', 'SUMMARY.md')
        yield* fs.writeFileString(summaryPath, renderSummary(report, linuxReport, requireComplete))
      }
    }),
)

const cli = Command.run(chartsCommand, { version: '0.1.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root supplies NodeServices and runs the Effect program.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
