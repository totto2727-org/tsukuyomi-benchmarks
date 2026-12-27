import { Array, Effect, FileSystem, Path, Predicate, String } from 'effect'

import { readEnvVar } from './env.ts'
import { runTimed } from './exec.ts'
import type { CliCorpus } from './runner-cli-fixtures.ts'
import { createCliCorpus } from './runner-cli-fixtures.ts'
import type { ParticipantSpec, RunnerContext } from './runner-context.ts'
import {
  buildOptionalRustWasi,
  buildOptionalTkyWasm,
  buildRustTarget,
  buildTkyTarget,
  makeWasmJspiArgs,
  measureArtifact,
  runWorkloadAbba,
} from './runner-context.ts'
import type { StdExtraLangSpec } from './runner-std-langs.ts'
import { appendExtraLangSpecs, runCollectionsDev } from './runner-std-langs.ts'
import type { SuiteId, WorkloadResult } from './schema.ts'

const SIZE_UNIT_RE = /(?<num>\d+(?:\.\d+)?)\s*(?<unit>KiB|MiB|GiB|B)\b/u

interface StdPairSpec {
  suite: SuiteId
  workload: string
  subdir: string
  rustBinName: string
  checksumKey: string
  withJspi?: boolean
  withCm?: boolean
  extraArgs?: string[]
  tkyArgs?: string[]
  extraLangs?: StdExtraLangSpec
}

const STD_SPECS: StdPairSpec[] = [
  {
    suite: 'suite-std',
    workload: 'collections_core',
    subdir: 'suite-std/collections',
    rustBinName: 'suite-std-collections',
    checksumKey: 'collections_core',
    withJspi: true,
    withCm: true,
    extraLangs: {
      withGo: true,
      moonExport: 'run_collections',
      withBlood: true,
      bloodWasmEntry: 'suite_std_collections_blood.wasm.main',
      withJs: true,
    },
  },
  {
    suite: 'suite-std',
    workload: 'text_unicode_glob_regex',
    subdir: 'suite-std/text_regex',
    rustBinName: 'suite-std-text-regex',
    checksumKey: 'text_unicode_glob_regex',
    withJspi: true,
    withCm: true,
    extraLangs: {
      withGo: true,
      withJs: true,
    },
  },
  {
    suite: 'suite-std',
    workload: 'serde_schema_formats',
    subdir: 'suite-std/serde_schema',
    rustBinName: 'suite-std-serde-schema',
    checksumKey: 'serde_schema_formats',
    withJspi: true,
    withCm: true,
  },
  {
    suite: 'suite-std',
    workload: 'value_parsers',
    subdir: 'suite-std/parsers',
    rustBinName: 'suite-std-parsers',
    checksumKey: 'value_parsers',
    withJspi: true,
    withCm: true,
    extraLangs: {
      withGo: true,
      moonExport: 'run_parsers',
      withJs: true,
    },
  },
  {
    suite: 'suite-std',
    workload: 'crypto_compress',
    subdir: 'suite-std/bridges_cli',
    rustBinName: 'suite-std-bridges',
    checksumKey: 'crypto_compress',
  },
  {
    suite: 'suite-std',
    workload: 'wasm_boundary_arena',
    subdir: 'suite-std/wasm_boundary',
    rustBinName: 'suite-std-wasm-boundary',
    checksumKey: 'wasm_boundary_arena',
    withCm: true,
    extraLangs: {
      withGo: true,
      moonExport: 'run_wasm_boundary',
      withBlood: true,
      bloodWasmEntry: 'suite_std_wasm_boundary_blood.wasm.main',
      withJs: true,
    },
  },
]

const countNonEmptyLines = (txt: string): number =>
  Array.filter(txt.split(/\r?\n/u), (line) => String.isNonEmpty(line.trim())).length

const computeCliFallbackChecksum = (workload: string, stdout: string): string => {
  if (workload === 'cli_tawk') {
    return stdout.trim()
  }
  if (workload === 'cli_tdu') {
    const match = SIZE_UNIT_RE.exec(stdout)
    const rawNum = match?.groups?.['num']
    const unit = match?.groups?.['unit']
    if (Predicate.isString(rawNum) && Predicate.isString(unit)) {
      return `${Math.round(Number(rawNum))}${unit}`
    }
    return stdout.trim()
  }
  return `${countNonEmptyLines(stdout)}`
}

const appendOptionalWasmSpecs = Effect.fn('suite.appendWasm')(function* (opts: {
  ctx: RunnerContext
  spec: StdPairSpec
  tkyDir: string
  rustDir: string
  outDir: string
}) {
  if (opts.spec.withJspi !== true && opts.spec.withCm !== true) {
    return []
  }
  const tkyRunArgs = opts.spec.tkyArgs ?? opts.spec.extraArgs ?? []
  const tkyWasm = yield* buildOptionalTkyWasm({
    ctx: opts.ctx,
    projectDir: opts.tkyDir,
    stem: opts.spec.workload,
    outDir: opts.outDir,
  })
  const rustWasi = yield* buildOptionalRustWasi({
    ctx: opts.ctx,
    crateDir: opts.rustDir,
    binName: opts.spec.rustBinName,
    outDir: opts.outDir,
  })
  const extras: ParticipantSpec[] = []
  if (opts.spec.withJspi === true && Predicate.isString(tkyWasm.jspiPath)) {
    extras.push({
      target: 'tky-wasm-jspi',
      cmd: opts.ctx.tools.node,
      args: makeWasmJspiArgs(tkyWasm.jspiPath, tkyRunArgs),
      cwd: opts.ctx.tools.repoRoot,
      size: tkyWasm.jspiSize,
      compileMs: tkyWasm.jspiCompileMs,
      checksumKey: opts.spec.checksumKey,
    })
  }
  if (opts.spec.withCm === true && Predicate.isString(tkyWasm.cmPath) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    extras.push({
      target: 'tky-wasm-cm',
      cmd: opts.ctx.tools.wasmtime,
      args: ['run', tkyWasm.cmPath, ...tkyRunArgs],
      cwd: opts.ctx.tools.repoRoot,
      size: tkyWasm.cmSize,
      compileMs: tkyWasm.cmCompileMs,
      checksumKey: opts.spec.checksumKey,
    })
  }
  if (Predicate.isNotNullish(rustWasi) && Predicate.isString(opts.ctx.tools.wasmtime)) {
    extras.push({
      target: 'rust-wasm32-wasip2',
      cmd: opts.ctx.tools.wasmtime,
      args: ['run', rustWasi.path, ...(opts.spec.extraArgs ?? [])],
      cwd: opts.ctx.tools.repoRoot,
      size: rustWasi.size,
      compileMs: rustWasi.compileMs,
      checksumKey: opts.spec.checksumKey,
    })
  }
  return extras
})

const runStdOrUiPair = Effect.fn('suite.runStdOrUiPair')(function* (opts: { ctx: RunnerContext; spec: StdPairSpec }) {
  const pathSvc = yield* Path.Path
  const baseDir = pathSvc.join(opts.ctx.tools.repoRoot, 'suites', opts.spec.subdir)
  const isPokedex = opts.spec.workload.startsWith('pokedex')
  const tkyDir = pathSvc.join(baseDir, isPokedex ? 'tky_app' : 'tky')
  const rustDir = pathSvc.join(baseDir, isPokedex ? 'rust_app' : 'rust')
  const outDir = pathSvc.join(opts.ctx.workDir, opts.spec.workload)

  const tkyBin = pathSvc.join(outDir, `${opts.spec.workload}_tky`)
  const tkyBuild = yield* buildTkyTarget({ ctx: opts.ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const tkySize = yield* measureArtifact({ ctx: opts.ctx, path: tkyBin, isWasm: false })
  const tkyRunArgs = opts.spec.tkyArgs ?? opts.spec.extraArgs ?? []
  const rustBuild = yield* buildRustTarget({ ctx: opts.ctx, crateDir: rustDir })
  const rustBin = pathSvc.join(rustDir, 'target', 'release', opts.spec.rustBinName)
  const rustSize = yield* measureArtifact({ ctx: opts.ctx, path: rustBin, isWasm: false })
  const wasmExtras = yield* appendOptionalWasmSpecs({ ctx: opts.ctx, spec: opts.spec, tkyDir, rustDir, outDir })
  const langExtras = Predicate.isNotNullish(opts.spec.extraLangs)
    ? yield* appendExtraLangSpecs({
        ctx: opts.ctx,
        baseDir,
        outDir,
        workload: opts.spec.workload,
        checksumKey: opts.spec.checksumKey,
        extra: opts.spec.extraLangs,
      })
    : []

  const specs: ParticipantSpec[] = [
    {
      target: 'tky-native',
      cmd: tkyBin,
      args: tkyRunArgs,
      cwd: opts.ctx.tools.repoRoot,
      size: tkySize,
      compileMs: tkyBuild.wallMs,
      checksumKey: opts.spec.checksumKey,
      checkLeak: true,
    },
    {
      target: 'rust-native',
      cmd: rustBin,
      args: opts.spec.extraArgs ?? [],
      cwd: opts.ctx.tools.repoRoot,
      size: rustSize,
      compileMs: rustBuild.wallMs,
      checksumKey: opts.spec.checksumKey,
    },
    ...wasmExtras,
    ...langExtras,
  ]
  return yield* runWorkloadAbba({ ctx: opts.ctx, suite: opts.spec.suite, workload: opts.spec.workload, specs })
})

interface CliSpec {
  workload: string
  tky: string
  blood: string
  args: string[]
  bloodArgs?: string[] | undefined
  expected: string
}

const buildCliSpecs = (corpus: CliCorpus): CliSpec[] => [
  {
    workload: 'cli_tgrep',
    tky: 'tgrep',
    blood: 'bgrep',
    args: ['status=ready', corpus.textDir],
    expected: `${corpus.expectedGrepCount}`,
  },
  {
    workload: 'cli_tfd',
    tky: 'tfd',
    blood: 'bfd',
    args: ['-e', 'tky', '.', corpus.textDir],
    expected: `${corpus.expectedFdCount}`,
  },
  {
    workload: 'cli_tdu',
    tky: 'tdu',
    blood: 'bdu',
    args: ['-s', corpus.textDir],
    bloodArgs: ['-d', '0', corpus.textDir],
    expected: '',
  },
  {
    workload: 'cli_tjq',
    tky: 'tjq',
    blood: 'bjq',
    args: ['.items[] | select(.status == "ok") | .id', corpus.jsonFile],
    expected: `${corpus.expectedJqCount}`,
  },
  {
    workload: 'cli_tawk',
    tky: 'tawk',
    blood: 'bawk',
    args: ['{ s += $2 } END { print s }', corpus.tsvFile],
    expected: `${corpus.expectedAwkSum}`,
  },
]

const runOneCliPair = Effect.fn('suite.std.cliOne')(function* (opts: {
  ctx: RunnerContext
  cliDir: string
  toolsDir: string
  spec: CliSpec
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const tkyBin = pathSvc.join(opts.cliDir, opts.spec.tky)
  const bloodBin = pathSvc.join(opts.toolsDir, opts.spec.blood)
  const hasTky = yield* fs.exists(tkyBin).pipe(Effect.orElseSucceed(() => false))
  const hasBlood = yield* fs.exists(bloodBin).pipe(Effect.orElseSucceed(() => false))
  if (!hasTky || !hasBlood) {
    return Array.empty<WorkloadResult>()
  }
  const tkySize = yield* measureArtifact({ ctx: opts.ctx, path: tkyBin, isWasm: false })
  const bloodSize = yield* measureArtifact({ ctx: opts.ctx, path: bloodBin, isWasm: false })
  const bloodArgs = opts.spec.bloodArgs ?? opts.spec.args
  const tkyCheck = yield* runTimed(tkyBin, opts.spec.args, { cwd: opts.ctx.workDir, untimed: true }).pipe(
    Effect.catch(() => Effect.succeed(undefined)),
  )
  const bloodCheck = yield* runTimed(bloodBin, bloodArgs, { cwd: opts.ctx.workDir, untimed: true }).pipe(
    Effect.catch(() => Effect.succeed(undefined)),
  )
  if (Predicate.isNullish(tkyCheck) || Predicate.isNullish(bloodCheck)) {
    return Array.empty<WorkloadResult>()
  }
  const fallbackVal = computeCliFallbackChecksum(opts.spec.workload, tkyCheck.stdout)
  return yield* runWorkloadAbba({
    ctx: opts.ctx,
    suite: 'suite-std',
    workload: opts.spec.workload,
    expectedChecksum: String.isNonEmpty(opts.spec.expected) ? opts.spec.expected : fallbackVal,
    specs: [
      {
        target: 'tky-native',
        cmd: tkyBin,
        args: opts.spec.args,
        cwd: opts.ctx.workDir,
        size: tkySize,
        extractChecksum: (stdout) => computeCliFallbackChecksum(opts.spec.workload, stdout),
        checkLeak: true,
      },
      {
        target: 'blood-native',
        cmd: bloodBin,
        args: bloodArgs,
        cwd: opts.ctx.workDir,
        size: bloodSize,
        extractChecksum: (stdout) => computeCliFallbackChecksum(opts.spec.workload, stdout),
      },
    ],
  }).pipe(Effect.catch(() => Effect.succeed(Array.empty<WorkloadResult>())))
})

const runCliComparisons = Effect.fn('suite.std.cli')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(ctx.tkyCliBinDir)) {
    return Array.empty<WorkloadResult>()
  }
  const corpus = yield* createCliCorpus(ctx.workDir)
  const toolsDir = readEnvVar('BLOOD_CLI_BIN_DIR') ?? pathSvc.dirname(ctx.tools.blood ?? '')
  const rows = yield* Effect.forEach(buildCliSpecs(corpus), (spec) =>
    runOneCliPair({ ctx, cliDir: ctx.tkyCliBinDir ?? '', toolsDir, spec }),
  )
  return Array.flatten(rows)
})

export const runSuiteStd = Effect.fn('suite.std')(function* (ctx: RunnerContext) {
  const stdRows = yield* Effect.forEach(STD_SPECS, (spec) => runStdOrUiPair({ ctx, spec }))
  const devRows = yield* runCollectionsDev(ctx)
  const cliRows = yield* runCliComparisons(ctx)
  return [...Array.flatten(stdRows), ...devRows, ...cliRows]
})

export const runSuiteUi = Effect.fn('suite.ui')(function* (ctx: RunnerContext) {
  const pathSvc = yield* Path.Path
  const dataPath = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-ui', 'pokedex', 'data', 'pokedex_151.json')
  const tkyAppDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-ui', 'pokedex', 'tky_app')
  const nshAppDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-ui', 'pokedex', 'nsh_app')
  const outDir = pathSvc.join(ctx.workDir, 'ui')
  const tkyUiBin = pathSvc.join(outDir, 'pokedex_tky')
  const tkyUiBuild = yield* buildTkyTarget({ ctx, projectDir: tkyAppDir, target: 'native', outputPath: tkyUiBin })
  const tkyUiSize = yield* measureArtifact({ ctx, path: tkyUiBin, isWasm: false })
  const nshBuild = yield* buildRustTarget({ ctx, crateDir: nshAppDir }).pipe(
    Effect.catch(() => Effect.succeed(undefined)),
  )
  const nshBin = pathSvc.join(nshAppDir, 'target', 'release', 'nsh-pokedex-bench')
  const pokedexSpecs: ParticipantSpec[] = [
    {
      target: 'tky-native',
      cmd: tkyUiBin,
      args: [dataPath],
      cwd: ctx.tools.repoRoot,
      size: tkyUiSize,
      compileMs: tkyUiBuild.wallMs,
      checksumKey: 'pokedex_checksum',
      checkLeak: true,
    },
  ]
  if (Predicate.isNotNullish(nshBuild)) {
    const nshSize = yield* measureArtifact({ ctx, path: nshBin, isWasm: false })
    pokedexSpecs.push({
      target: 'nsh-native',
      cmd: nshBin,
      args: [],
      cwd: ctx.tools.repoRoot,
      size: nshSize,
      compileMs: nshBuild.wallMs,
      checksumKey: 'pokedex_checksum',
    })
  }
  const pokedexUi = yield* runWorkloadAbba({ ctx, suite: 'suite-ui', workload: 'pokedex_ui', specs: pokedexSpecs })
  const extraSpecs: StdPairSpec[] = [
    {
      suite: 'suite-ui',
      workload: 'pokedex_filter',
      subdir: 'suite-ui/pokedex',
      rustBinName: 'suite-ui-pokedex-rust',
      checksumKey: 'pokedex_checksum',
      extraArgs: [dataPath],
      tkyArgs: [dataPath, '--filter-only'],
    },
    {
      suite: 'suite-ui',
      workload: 'heavy_ui_plot_editor_term',
      subdir: 'suite-ui/heavy_ui',
      rustBinName: 'suite-ui-heavy-rust',
      checksumKey: 'heavy_ui_plot_editor_term',
    },
    {
      suite: 'suite-ui',
      workload: 'media_svg_canvas',
      subdir: 'suite-ui/media_svg',
      rustBinName: 'suite-ui-media-svg-rust',
      checksumKey: 'media_svg_canvas',
      withCm: true,
    },
  ]
  const extraRows = yield* Effect.forEach(extraSpecs, (spec) => runStdOrUiPair({ ctx, spec }))
  return [...pokedexUi, ...Array.flatten(extraRows)]
})
