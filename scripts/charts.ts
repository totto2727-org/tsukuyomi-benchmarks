import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Console, Effect, FileSystem, Option, Path, Predicate, Schema } from 'effect'
import { Command, Flag } from 'effect/cli'

import { writeLinuxCharts } from './chart-render-linux.ts'
import { writeCharts } from './chart-render.ts'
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

const chartsCommand = Command.make(
  'charts',
  {
    input: inputFlag,
    outDir: outDirFlag,
    withSummary: withSummaryFlag,
  },
  ({ input, outDir, withSummary }) =>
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
      const rawJson = yield* fs.readFileString(inputPath)
      const report = yield* decodeReport(rawJson)
      yield* writeCharts(chartsDir, report)
      const linuxPath = pathSvc.join(repoRoot, 'results', 'linux-oracle-before-after.json')
      const linuxExists = yield* fs.exists(linuxPath)
      const linuxReport = linuxExists ? yield* decodeLinuxReport(yield* fs.readFileString(linuxPath)) : undefined
      if (Predicate.isNotNullish(linuxReport)) {
        yield* writeLinuxCharts(chartsDir, linuxReport)
      }
      if (withSummary) {
        const summaryPath = pathSvc.join(repoRoot, 'results', 'SUMMARY.md')
        yield* fs.writeFileString(summaryPath, renderSummary(report, linuxReport))
        yield* Console.log(`Wrote ${summaryPath}`)
      }
    }),
)

const cli = Command.run(chartsCommand, { version: '0.1.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root supplies NodeServices and runs the Effect program.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
