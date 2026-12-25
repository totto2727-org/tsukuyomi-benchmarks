import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Option, Path, Predicate, Schema, String } from 'effect'

import { bloodInvocation } from '#blood-cli'

import { BenchmarkError } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { round2, runTimed, summarizeMs, toMib } from './exec.ts'
import { BenchmarkReportSchema } from './schema.ts'
import type { CliSuiteResult, CliToolEntry, CliWorkloadResult } from './schema.ts'
import { buildTkyEnv, resolveTools } from './tools.ts'
import { ultraInvocations } from './ultra-cli.ts'

const ITERATIONS = 5
const WARMUP = 1
const CORPUS_DIRS = 20
const FILES_PER_DIR = 20
const LINES_PER_FILE = 120
const NDJSON_LINES = 20_000
const TSV_LINES = 50_000
const ACTIVE_MOD = 3
const SCORE_MOD = 997
const SCORE_MULT = 37
const TSV_VAL_MOD = 10_000
const TSV_VAL_MULT = 13
const MATCH_LINE_MOD = 17
const REGEX_LINE_MOD = 29
const RATIO_DECIMALS = 2
const JSON_INDENT = 2
const CLI_TOOL_NAMES = ['tgrep', 'tfd', 'tdu', 'tjq', 'tawk']

const decodeReport = Schema.decodeEffect(Schema.fromJsonString(BenchmarkReportSchema))

interface ToolInvocation {
  id: string
  label: string
  cmd: string
  args: string[]
  checkLeak?: boolean | undefined
}

interface WorkloadSpec {
  id: string
  label: string
  datasetDesc: string
  tkyTool: string
  refTool: string
  sortLines: boolean
  invocations: ToolInvocation[]
}

const normalizeOutput = (raw: string, sortLines: boolean): string => {
  const trimmed = raw.trimEnd()
  if (!sortLines) {
    return trimmed
  }
  const lines = trimmed.split(/\r?\n/u)
  return [...lines].toSorted().join('\n')
}

const formatRatioLabel = (entryMs: number, refMs: number): { ratio: number; label: string } => {
  if (entryMs <= 0 || refMs <= 0) {
    return { ratio: 1, label: '1.00x' }
  }
  const speedRatio = round2(refMs / entryMs)
  if (entryMs <= refMs) {
    return { ratio: speedRatio, label: `${(refMs / entryMs).toFixed(RATIO_DECIMALS)}x faster` }
  }
  return { ratio: speedRatio, label: `${(entryMs / refMs).toFixed(RATIO_DECIMALS)}x slower` }
}

const buildCorpusFileText = (dirIdx: number, fileIdx: number): string => {
  const lines = Array.makeBy(LINES_PER_FILE, (line) => {
    const idx = dirIdx * FILES_PER_DIR * LINES_PER_FILE + fileIdx * LINES_PER_FILE + line
    if (idx % MATCH_LINE_MOD === 0) {
      return `pub fn handle_event_${idx} () = Effect.provide LiveLayer_${dirIdx}_${fileIdx}`
    }
    if (idx % REGEX_LINE_MOD === 0) {
      return `let schema_${idx} = Schema.Struct_${dirIdx}_Field_${fileIdx}_Val_${line}`
    }
    return `let item_${idx} = compute_step(${dirIdx}, ${fileIdx}, ${line})`
  })
  return `${lines.join('\n')}\n`
}

const generateDatasets = Effect.fn('bench.cli.generateDatasets')(function* (baseDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const corpusDir = pathSvc.join(baseDir, 'corpus')
  const ndjsonPath = pathSvc.join(baseDir, 'data_20k.ndjson')
  const tsvPath = pathSvc.join(baseDir, 'data_50k.tsv')
  yield* fs.remove(baseDir, { recursive: true, force: true })
  yield* fs.makeDirectory(corpusDir, { recursive: true })

  yield* Effect.forEach(
    Array.makeBy(CORPUS_DIRS, (dirIdx) => dirIdx),
    (dirIdx) =>
      Effect.gen(function* () {
        const subDir = pathSvc.join(corpusDir, `pkg_${dirIdx.toString().padStart(RATIO_DECIMALS, '0')}`)
        yield* fs.makeDirectory(subDir, { recursive: true })
        yield* Effect.forEach(
          Array.makeBy(FILES_PER_DIR, (fileIdx) => fileIdx),
          (fileIdx) => {
            const ext = fileIdx % ACTIVE_MOD === 0 ? 'tky' : 'txt'
            return fs.writeFileString(
              pathSvc.join(subDir, `mod_${fileIdx}.${ext}`),
              buildCorpusFileText(dirIdx, fileIdx),
            )
          },
        )
      }),
  )

  const ndjsonLines = Array.makeBy(NDJSON_LINES, (idx) => {
    const active = idx % ACTIVE_MOD === 0
    const score = (idx * SCORE_MULT + 1) % SCORE_MOD
    return `{"id":${idx + 1},"name":"item_${idx + 1}","active":${active ? 'true' : 'false'},"score":${score}}`
  })
  yield* fs.writeFileString(ndjsonPath, `${ndjsonLines.join('\n')}\n`)

  const tsvLines = Array.makeBy(TSV_LINES, (idx) => {
    const val = (idx * TSV_VAL_MULT + 1) % TSV_VAL_MOD
    return `row_${idx + 1}\t${val}\tcat_${idx % CORPUS_DIRS}`
  })
  yield* fs.writeFileString(tsvPath, `${tsvLines.join('\n')}\n`)
  return { corpusDir, ndjsonPath, tsvPath }
})

const ensureCliBinaries = Effect.fn('bench.cli.ensureCliBinaries')(function* (repoRoot: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const tools = yield* resolveTools(repoRoot)
  if (Predicate.isNullish(tools.tky) || Predicate.isNullish(tools.tkyRoot)) {
    return yield* new BenchmarkError({ message: 'tky binary or tkyRoot not found' })
  }
  const tkyBin = tools.tky
  const { tkyRoot } = tools
  const outRoot = pathSvc.join(repoRoot, '_build', 'cli-tools')
  const relDir = pathSvc.join(outRoot, 'release')
  const devDir = pathSvc.join(outRoot, 'c-dev')
  yield* fs.makeDirectory(relDir, { recursive: true })
  yield* fs.makeDirectory(devDir, { recursive: true })
  const env = buildTkyEnv({ pathSvc, tkyRoot, nodeBin: tools.node, tkyBin })

  yield* Effect.forEach(CLI_TOOL_NAMES, (name) =>
    Effect.gen(function* () {
      const relBin = pathSvc.join(relDir, name)
      const devBin = pathSvc.join(devDir, name)
      const projectSrcDir = pathSvc.join(tkyRoot, 'projects', 'cli', name)
      const srcDir = (yield* fs.exists(projectSrcDir).pipe(Effect.orElseSucceed(() => false)))
        ? projectSrcDir
        : pathSvc.join(tkyRoot, 'tools', name)
      if (!(yield* fs.exists(relBin))) {
        yield* Console.log(`[cli] building ${name} (C11 --release)...`)
        yield* runTimed(tkyBin, ['build', '--release', '-o', relBin, srcDir], { env })
      }
      if (!(yield* fs.exists(devBin))) {
        yield* Console.log(`[cli] building ${name} (C11 dev)...`)
        yield* runTimed(tkyBin, ['build', '--backend', 'c', '-o', devBin, srcDir], { env })
      }
    }),
  )
  return { relDir, devDir }
})

const measureInvocation = Effect.fn('bench.cli.measureInvocation')(function* (inv: ToolInvocation, sortLines: boolean) {
  const warmups = yield* Effect.forEach(
    Array.makeBy(WARMUP, (idx) => idx),
    () => runTimed(inv.cmd, inv.args, { checkLeak: inv.checkLeak }),
  )
  const runs = yield* Effect.forEach(
    Array.makeBy(ITERATIONS, (idx) => idx),
    () => runTimed(inv.cmd, inv.args, { checkLeak: inv.checkLeak }),
  )
  const samples = Array.map(runs, (item) => item.wallMs)
  const rssValues = Array.filter(
    Array.map(runs, (item) => item.peakRssBytes),
    Predicate.isNumber,
  )
  const maxRss = Array.isArrayNonEmpty(rssValues) ? Math.max(...rssValues) : undefined
  const firstOut = Option.match(Array.head(runs), { onNone: () => '', onSome: (item) => item.stdout })
  const normalizedOut = normalizeOutput(firstOut, sortLines)
  if (
    String.isEmpty(normalizedOut) ||
    [...warmups, ...runs].some((item) => normalizeOutput(item.stdout, sortLines) !== normalizedOut)
  ) {
    return yield* new BenchmarkError({ message: `Empty or unstable output from ${inv.id}` })
  }
  return { stats: summarizeMs(samples), peakRssMib: toMib(maxRss), normalizedOut }
})

const prepareWorkload = Effect.fn('bench.cli.prepare')(function* (spec: WorkloadSpec, verifyOnly: boolean) {
  const ref = spec.invocations.find((inv) => inv.id === spec.refTool)
  const blood = ref && bloodInvocation(ref)
  if (!ref || !blood) {
    return yield* new BenchmarkError({ message: `Missing Blood reference for ${spec.id}` })
  }
  const version = yield* runTimed(blood.cmd, ['--version'], { untimed: true })
  if (version.stdout.trim() !== blood.label) {
    return yield* new BenchmarkError({ message: `Expected ${blood.label}` })
  }
  const expected = normalizeOutput((yield* runTimed(ref.cmd, ref.args, { untimed: true })).stdout, spec.sortLines)
  const peers: ToolInvocation[] = [blood, ...ultraInvocations(spec.id, ref.args, readEnvVar('ULTRA_EXTRA_DIR'))]
  const invocations: ToolInvocation[] = [...spec.invocations, ...peers]
  yield* Effect.forEach(verifyOnly ? peers : invocations.filter((inv) => inv.id !== ref.id), (inv: ToolInvocation) =>
    Effect.gen(function* () {
      const actual = normalizeOutput(
        (yield* runTimed(inv.cmd, inv.args, { untimed: true, checkLeak: inv.checkLeak })).stdout,
        spec.sortLines,
      )
      if (String.isEmpty(expected) || expected !== actual) {
        yield* new BenchmarkError({ message: `Output mismatch for ${spec.id} ${inv.id}` })
      }
    }),
  )
  yield* Console.log(`${spec.id} ${peers.map((peer) => peer.label).join(', ')} OK`)
  return { ...spec, invocations }
})

const runWorkload = Effect.fn('bench.cli.runWorkload')(function* (spec: WorkloadSpec) {
  const measured = yield* Effect.forEach(spec.invocations, (inv) =>
    Effect.gen(function* () {
      const res = yield* measureInvocation(inv, spec.sortLines)
      yield* Console.log(
        `[cli] ${spec.id} :: ${inv.id}: median=${res.stats.median_ms}ms min=${res.stats.min_ms}ms p95=${res.stats.p95_ms}ms rss=${res.peakRssMib ?? 'n/a'}MiB`,
      )
      return { inv, ...res }
    }),
  )
  const refEntry = measured.find((item) => item.inv.id === spec.refTool)
  if (Predicate.isNullish(refEntry)) {
    return yield* new BenchmarkError({ message: `Missing reference tool ${spec.refTool} in ${spec.id}` })
  }
  const parityVerified = Array.every(measured, (item) => item.normalizedOut === refEntry.normalizedOut)
  if (!parityVerified) {
    return yield* new BenchmarkError({ message: `Output parity mismatch on ${spec.id}` })
  }
  const refLines = refEntry.normalizedOut.split('\n')
  const paritySummary =
    refLines.length === 1
      ? `exact value = ${refLines[0] ?? ''}`
      : `${refLines.length} lines (${refEntry.normalizedOut.length} bytes)`
  const entries: CliToolEntry[] = Array.map(measured, (item) => {
    const { ratio, label } = formatRatioLabel(item.stats.median_ms, refEntry.stats.median_ms)
    return {
      id: item.inv.id,
      label: item.inv.label,
      median_ms: item.stats.median_ms,
      min_ms: item.stats.min_ms,
      p95_ms: item.stats.p95_ms,
      samples_ms: item.stats.samples_ms,
      peak_rss_mib: item.peakRssMib,
      speed_ratio_vs_ref: ratio,
      ratio_label: item.inv.id === spec.refTool ? '1.00x (ref)' : label,
    }
  })
  const result: CliWorkloadResult = {
    id: spec.id,
    label: spec.label,
    dataset_desc: spec.datasetDesc,
    tky_tool: spec.tkyTool,
    ref_tool: spec.refTool,
    parity_verified: parityVerified,
    parity_summary: paritySummary,
    entries,
  }
  return result
})

const buildTgrepWorkloads = (
  pathSvc: Path.Path,
  dirs: { relDir: string; devDir: string; corpusDir: string },
): WorkloadSpec[] => {
  const regexPat = globalThis.String.raw`Schema\.Struct_[0-9]+_Field_1[0-9]`
  return [
    {
      id: 'tgrep_literal',
      label: 'tgrep vs rg (literal -F -j4)',
      datasetDesc: '400 files (48,000 lines, ~2.6 MiB)',
      tkyTool: 'tgrep',
      refTool: 'rg',
      sortLines: true,
      invocations: [
        {
          id: 'tky-release',
          label: 'tgrep (C11 --release)',
          cmd: pathSvc.join(dirs.relDir, 'tgrep'),
          args: ['-F', '-j4', '--no-ignore', '--no-line-number', 'Effect.provide', dirs.corpusDir],
          checkLeak: true,
        },
        {
          id: 'tky-c-dev',
          label: 'tgrep (C11 dev)',
          cmd: pathSvc.join(dirs.devDir, 'tgrep'),
          args: ['-F', '-j4', '--no-ignore', '--no-line-number', 'Effect.provide', dirs.corpusDir],
          checkLeak: true,
        },
        {
          id: 'rg',
          label: 'rg (ripgrep)',
          cmd: 'rg',
          args: ['-F', '-j4', '--no-ignore', '--no-line-number', 'Effect.provide', dirs.corpusDir],
        },
      ],
    },
    {
      id: 'tgrep_regex_files',
      label: 'tgrep vs rg (regex -j4 -l)',
      datasetDesc: '400 files (48,000 lines, regex file match)',
      tkyTool: 'tgrep',
      refTool: 'rg',
      sortLines: true,
      invocations: [
        {
          id: 'tky-release',
          label: 'tgrep (C11 --release)',
          cmd: pathSvc.join(dirs.relDir, 'tgrep'),
          args: ['-j4', '-l', '--no-ignore', regexPat, dirs.corpusDir],
          checkLeak: true,
        },
        {
          id: 'tky-c-dev',
          label: 'tgrep (C11 dev)',
          cmd: pathSvc.join(dirs.devDir, 'tgrep'),
          args: ['-j4', '-l', '--no-ignore', regexPat, dirs.corpusDir],
          checkLeak: true,
        },
        { id: 'rg', label: 'rg (ripgrep)', cmd: 'rg', args: ['-j4', '-l', '--no-ignore', regexPat, dirs.corpusDir] },
      ],
    },
  ]
}

const buildFsWorkloads = (
  pathSvc: Path.Path,
  dirs: { relDir: string; devDir: string; corpusDir: string },
): WorkloadSpec[] => [
  {
    id: 'tfd_walk',
    label: 'tfd vs fd (recursive walk + ext)',
    datasetDesc: '400 files across 20 directories (-e tky)',
    tkyTool: 'tfd',
    refTool: 'fd',
    sortLines: true,
    invocations: [
      {
        id: 'tky-release',
        label: 'tfd (C11 --release)',
        cmd: pathSvc.join(dirs.relDir, 'tfd'),
        args: ['--threads', '1', '--no-ignore', '--color', 'never', '-e', 'tky', '', dirs.corpusDir],
        checkLeak: true,
      },
      {
        id: 'tky-c-dev',
        label: 'tfd (C11 dev)',
        cmd: pathSvc.join(dirs.devDir, 'tfd'),
        args: ['--threads', '1', '--no-ignore', '--color', 'never', '-e', 'tky', '', dirs.corpusDir],
        checkLeak: true,
      },
      {
        id: 'fd',
        label: 'fd',
        cmd: 'fd',
        args: ['--threads', '1', '--no-ignore', '--color', 'never', '-e', 'tky', '', dirs.corpusDir],
      },
    ],
  },
  {
    id: 'tdu_disk_usage',
    label: 'tdu vs du (-k -s)',
    datasetDesc: '400 files across 20 directories (1KiB blocks)',
    tkyTool: 'tdu',
    refTool: 'du',
    sortLines: false,
    invocations: [
      {
        id: 'tky-release',
        label: 'tdu (C11 --release)',
        cmd: pathSvc.join(dirs.relDir, 'tdu'),
        args: ['-k', '-s', dirs.corpusDir],
        checkLeak: true,
      },
      {
        id: 'tky-c-dev',
        label: 'tdu (C11 dev)',
        cmd: pathSvc.join(dirs.devDir, 'tdu'),
        args: ['-k', '-s', dirs.corpusDir],
        checkLeak: true,
      },
      { id: 'du', label: 'du (system)', cmd: 'du', args: ['-k', '-s', dirs.corpusDir] },
    ],
  },
]

const buildDataWorkloads = (
  pathSvc: Path.Path,
  dirs: { relDir: string; devDir: string; ndjsonPath: string; tsvPath: string },
): WorkloadSpec[] => [
  {
    id: 'tjq_id_20k',
    label: 'tjq vs jq (20k NDJSON .id)',
    datasetDesc: '20,000-line NDJSON (.id extraction)',
    tkyTool: 'tjq',
    refTool: 'jq',
    sortLines: false,
    invocations: [
      {
        id: 'tky-release',
        label: 'tjq (C11 --release)',
        cmd: pathSvc.join(dirs.relDir, 'tjq'),
        args: ['--ndjson', '-c', '.id', dirs.ndjsonPath],
        checkLeak: true,
      },
      {
        id: 'tky-c-dev',
        label: 'tjq (C11 dev)',
        cmd: pathSvc.join(dirs.devDir, 'tjq'),
        args: ['--ndjson', '-c', '.id', dirs.ndjsonPath],
        checkLeak: true,
      },
      { id: 'jq', label: 'jq', cmd: 'jq', args: ['-c', '.id', dirs.ndjsonPath] },
    ],
  },
  {
    id: 'tjq_filter_20k',
    label: 'tjq vs jq (20k NDJSON filter+proj)',
    datasetDesc: '20,000-line NDJSON (select(.active) | {id, score})',
    tkyTool: 'tjq',
    refTool: 'jq',
    sortLines: false,
    invocations: [
      {
        id: 'tky-release',
        label: 'tjq (C11 --release)',
        cmd: pathSvc.join(dirs.relDir, 'tjq'),
        args: ['--ndjson', '-c', 'select(.active) | {id, score}', dirs.ndjsonPath],
        checkLeak: true,
      },
      {
        id: 'tky-c-dev',
        label: 'tjq (C11 dev)',
        cmd: pathSvc.join(dirs.devDir, 'tjq'),
        args: ['--ndjson', '-c', 'select(.active) | {id, score}', dirs.ndjsonPath],
        checkLeak: true,
      },
      { id: 'jq', label: 'jq', cmd: 'jq', args: ['-c', 'select(.active) | {id, score}', dirs.ndjsonPath] },
    ],
  },
  {
    id: 'tawk_tsv_50k',
    label: 'tawk vs awk/gawk (50k TSV sum)',
    datasetDesc: '50,000-line TSV ({s+=$2} END{print s})',
    tkyTool: 'tawk',
    refTool: 'awk',
    sortLines: false,
    invocations: [
      {
        id: 'tky-release',
        label: 'tawk (C11 --release)',
        cmd: pathSvc.join(dirs.relDir, 'tawk'),
        args: ['-F', '\t', '{s+=$2} END{print s}', dirs.tsvPath],
        checkLeak: true,
      },
      {
        id: 'tky-c-dev',
        label: 'tawk (C11 dev)',
        cmd: pathSvc.join(dirs.devDir, 'tawk'),
        args: ['-F', '\t', '{s+=$2} END{print s}', dirs.tsvPath],
        checkLeak: true,
      },
      {
        id: 'awk',
        label: 'awk (system)',
        cmd: 'awk',
        args: ['-F', '\t', '{s+=$2} END{print s}', dirs.tsvPath],
      },
      {
        id: 'gawk',
        label: 'gawk (GNU)',
        cmd: 'gawk',
        args: ['-F', '\t', '{s+=$2} END{print s}', dirs.tsvPath],
      },
    ],
  },
]

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const repoRoot = pathSvc.resolve(import.meta.dirname, '..')
  const verifyOnly = process.argv.includes('--verify-blood')
  const { relDir, devDir } = verifyOnly ? { relDir: '', devDir: '' } : yield* ensureCliBinaries(repoRoot)
  const { corpusDir, ndjsonPath, tsvPath } = yield* generateDatasets(pathSvc.join(repoRoot, '_build', 'cli-datasets'))
  const workloads = Array.flatten([
    buildTgrepWorkloads(pathSvc, { relDir, devDir, corpusDir }),
    buildFsWorkloads(pathSvc, { relDir, devDir, corpusDir }),
    buildDataWorkloads(pathSvc, { relDir, devDir, ndjsonPath, tsvPath }),
  ])
  const prepared = yield* Effect.forEach(workloads, (spec) => prepareWorkload(spec, verifyOnly))
  if (verifyOnly) {
    return
  }
  const results = yield* Effect.forEach(prepared, runWorkload)
  const cliResult: CliSuiteResult = { workloads: results }
  const latestPath = pathSvc.join(repoRoot, 'results', 'latest.json')
  const report = yield* decodeReport(yield* fs.readFileString(latestPath))
  yield* fs.writeFileString(
    latestPath,
    `${JSON.stringify({ ...report, cli_tools: cliResult }, undefined, JSON_INDENT)}\n`,
  )
  yield* Console.log(`[cli] Updated ${latestPath} with ${results.length} CLI workloads (100% parity verified).`)
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
