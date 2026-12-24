import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Path, Predicate, Schema, String } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import { fileSize, parseChecksumLine, runTimed, toKib, toMib } from './exec.ts'
import { BenchmarkReportSchema } from './schema.ts'
import type { RealworldCompileTarget } from './schema.ts'
import {
  benchTkyDagVariants,
  buildBottleneckNotes,
  makeDagTargetResult,
  measureTriplet,
  runGoCmd,
  verifyMoonWasmGcExport,
} from './suite-compile-dag.ts'
import { buildTkyEnv, resolveTools } from './tools.ts'
import type { ToolPaths } from './tools.ts'

const JSON_INDENT = 2
const PACKAGES_COUNT = 65

const decodeReport = Schema.decodeEffect(Schema.fromJsonString(BenchmarkReportSchema))

const runSuite3ATky = Effect.fn('bench.compile.suite3A.tky')(function* (tools: ToolPaths, workDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(tools.tky) || Predicate.isNullish(tools.tkyRoot)) {
    return yield* new BenchmarkError({ message: 'Missing tky toolchain' })
  }
  const tkyDir = pathSvc.join(tools.repoRoot, 'http_bench', 'tky_server')
  const tkyMain = pathSvc.join(tkyDir, 'main.tky')
  const tkyOrig = yield* fs.readFileString(tkyMain)
  const tkyCache = pathSvc.join(workDir, 'tky_cache')
  const tkyEnv = buildTkyEnv({
    pathSvc,
    tkyRoot: tools.tkyRoot,
    nodeBin: tools.node,
    tkyBin: tools.tky,
    wasmOpt: tools.wasmOpt,
    tkyCacheDir: tkyCache,
  })
  const tkyDevOut = pathSvc.join(workDir, 'tky_http_dev')
  const tkyRelOut = pathSvc.join(workDir, 'tky_http_rel')
  const tkyDev = yield* measureTriplet({
    label: '3A tsukuyomi-http-c-dev',
    cmd: tools.tky,
    args: ['build', '--backend', 'c', '--build-stats', '-o', tkyDevOut, tkyDir],
    cwd: tools.repoRoot,
    env: tkyEnv,
    cleanPaths: [tkyCache, pathSvc.join(tkyDir, '_build')],
    touchFile: tkyMain,
    touchOriginal: tkyOrig,
    touchMutated: `${tkyOrig}\n-- touch\n`,
    isTky: true,
  })
  const tkyRel = yield* measureTriplet({
    label: '3A tsukuyomi-http-c-release',
    cmd: tools.tky,
    args: ['build', '--release', '--build-stats', '-o', tkyRelOut, tkyDir],
    cwd: tools.repoRoot,
    env: tkyEnv,
    cleanPaths: [tkyCache, pathSvc.join(tkyDir, '_build')],
    touchFile: tkyMain,
    touchOriginal: tkyOrig,
    touchMutated: `${tkyOrig}\n-- touch\n`,
    isTky: true,
  })
  const out: RealworldCompileTarget[] = [
    {
      id: 'tsukuyomi-http-dev',
      label: 'Tsukuyomi HTTP Server (C11 dev)',
      lang: 'tsukuyomi',
      profile: 'dev',
      cold_ms: tkyDev.coldMs,
      inc_leaf_ms: tkyDev.incMs,
      cache_hit_ms: tkyDev.hitMs,
      cold_peak_rss_mib: toMib(tkyDev.coldRssBytes),
      artifact_kib: toKib(yield* fileSize(tkyDevOut)) ?? 0,
      checksum: '',
      verified: false,
      cold_timings_ms: tkyDev.coldTimings,
    },
    {
      id: 'tsukuyomi-http-release',
      label: 'Tsukuyomi HTTP Server (C11 --release)',
      lang: 'tsukuyomi',
      profile: 'release',
      cold_ms: tkyRel.coldMs,
      inc_leaf_ms: tkyRel.incMs,
      cache_hit_ms: tkyRel.hitMs,
      cold_peak_rss_mib: toMib(tkyRel.coldRssBytes),
      artifact_kib: toKib(yield* fileSize(tkyRelOut)) ?? 0,
      checksum: '',
      verified: false,
      cold_timings_ms: tkyRel.coldTimings,
    },
  ]
  return out
})

const runSuite3AMoon = Effect.fn('bench.compile.suite3A.moon')(function* (tools: ToolPaths) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(tools.moon)) {
    return yield* new BenchmarkError({ message: 'Missing moon toolchain' })
  }
  const mbtDir = pathSvc.join(tools.repoRoot, 'realworld_compile', 'moonbit_http_app')
  const mbtMain = pathSvc.join(mbtDir, 'main.mbt')
  const mbtOrig = yield* fs.readFileString(mbtMain)
  const mbtNat = yield* measureTriplet({
    label: '3A moonbit-http-native',
    cmd: tools.moon,
    args: ['build', '--release', '--target', 'native'],
    cwd: mbtDir,
    cleanPaths: [pathSvc.join(mbtDir, '_build')],
    touchFile: mbtMain,
    touchOriginal: mbtOrig,
    touchMutated: `${mbtOrig}\n// touch\n`,
  })
  const mbtNatBin = pathSvc.join(mbtDir, '_build', 'native', 'release', 'build', 'realworld_http_app.exe')
  const mbtNatSize = yield* fileSize(mbtNatBin)
  const mbtNatSum = parseChecksumLine((yield* runTimed(mbtNatBin, [])).stdout, 'realworld_checksum') ?? ''
  const mbtWasm = yield* measureTriplet({
    label: '3A moonbit-http-wasm-gc',
    cmd: tools.moon,
    args: ['build', '--release', '--target', 'wasm-gc'],
    cwd: mbtDir,
    cleanPaths: [pathSvc.join(mbtDir, '_build')],
    touchFile: mbtMain,
    touchOriginal: mbtOrig,
    touchMutated: `${mbtOrig}\n// touch\n`,
  })
  const mbtWasmBin = pathSvc.join(mbtDir, '_build', 'wasm-gc', 'release', 'build', 'realworld_http_app.wasm')
  const mbtWasmSum = yield* verifyMoonWasmGcExport(tools.node, mbtWasmBin, 'run_check')
  const out: RealworldCompileTarget[] = [
    {
      id: 'moonbit-http-native',
      label: 'MoonBit HTTP/JSON App (native --release)',
      lang: 'moonbit',
      profile: 'release',
      cold_ms: mbtNat.coldMs,
      inc_leaf_ms: mbtNat.incMs,
      cache_hit_ms: mbtNat.hitMs,
      cold_peak_rss_mib: toMib(mbtNat.coldRssBytes),
      artifact_kib: toKib(mbtNatSize) ?? 0,
      checksum: mbtNatSum,
      verified: mbtNatSum === '667351',
      cold_timings_ms: undefined,
    },
    {
      id: 'moonbit-http-wasm-gc',
      label: 'MoonBit HTTP/JSON App (wasm-gc --release)',
      lang: 'moonbit',
      profile: 'release',
      cold_ms: mbtWasm.coldMs,
      inc_leaf_ms: mbtWasm.incMs,
      cache_hit_ms: mbtWasm.hitMs,
      cold_peak_rss_mib: toMib(mbtWasm.coldRssBytes),
      artifact_kib: toKib(yield* fileSize(mbtWasmBin)) ?? 0,
      checksum: mbtWasmSum,
      verified: mbtWasmSum === '667351',
      cold_timings_ms: undefined,
    },
  ]
  return out
})

const runSuite3ARustGo = Effect.fn('bench.compile.suite3A.rustGo')(function* (tools: ToolPaths, workDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(tools.cargo)) {
    return yield* new BenchmarkError({ message: 'Missing cargo toolchain' })
  }
  const rustDir = pathSvc.join(tools.repoRoot, 'http_bench', 'rust_http')
  const rustMain = pathSvc.join(rustDir, 'src', 'main.rs')
  const rustOrig = yield* fs.readFileString(rustMain)
  const rustIso = pathSvc.join(workDir, 'rust_target')
  const rustDev = yield* measureTriplet({
    label: '3A rust-http-dev',
    cmd: tools.cargo,
    args: ['build', '--manifest-path', pathSvc.join(rustDir, 'Cargo.toml')],
    cwd: tools.repoRoot,
    env: { CARGO_TARGET_DIR: rustIso },
    cleanPaths: [rustIso],
    touchFile: rustMain,
    touchOriginal: rustOrig,
    touchMutated: `${rustOrig}\n// touch\n`,
  })
  const rustDevSize = yield* fileSize(pathSvc.join(rustIso, 'debug', 'rust-http-bench'))
  const rustRel = yield* measureTriplet({
    label: '3A rust-http-release',
    cmd: tools.cargo,
    args: ['build', '--release', '--manifest-path', pathSvc.join(rustDir, 'Cargo.toml')],
    cwd: tools.repoRoot,
    env: { CARGO_TARGET_DIR: rustIso },
    cleanPaths: [rustIso],
    touchFile: rustMain,
    touchOriginal: rustOrig,
    touchMutated: `${rustOrig}\n// touch\n`,
  })

  const goDir = pathSvc.join(tools.repoRoot, 'http_bench', 'go_http')
  const goMain = pathSvc.join(goDir, 'main.go')
  const goOrig = yield* fs.readFileString(goMain)
  const goCache = pathSvc.join(workDir, 'go_cache')
  const goOut = pathSvc.join(workDir, 'go_http_bench')
  const goCmd = runGoCmd(tools.go, tools.nix, ['build', '-trimpath', '-ldflags=-s -w', '-o', goOut, '.'])
  const goRes = yield* measureTriplet({
    label: '3A go-http-release',
    cmd: goCmd.cmd,
    args: goCmd.args,
    cwd: goDir,
    env: { GOCACHE: goCache },
    cleanPaths: [goCache, goOut],
    touchFile: goMain,
    touchOriginal: goOrig,
    touchMutated: `${goOrig}\n// touch\n`,
  })
  const out: RealworldCompileTarget[] = [
    {
      id: 'rust-http-dev',
      label: 'Rust HTTP App (cargo dev)',
      lang: 'rust',
      profile: 'dev',
      cold_ms: rustDev.coldMs,
      inc_leaf_ms: rustDev.incMs,
      cache_hit_ms: rustDev.hitMs,
      cold_peak_rss_mib: toMib(rustDev.coldRssBytes),
      artifact_kib: toKib(rustDevSize) ?? 0,
      checksum: '',
      verified: false,
      cold_timings_ms: undefined,
    },
    {
      id: 'rust-http-release',
      label: 'Rust HTTP App (cargo --release)',
      lang: 'rust',
      profile: 'release',
      cold_ms: rustRel.coldMs,
      inc_leaf_ms: rustRel.incMs,
      cache_hit_ms: rustRel.hitMs,
      cold_peak_rss_mib: toMib(rustRel.coldRssBytes),
      artifact_kib: toKib(yield* fileSize(pathSvc.join(rustIso, 'release', 'rust-http-bench'))) ?? 0,
      checksum: '',
      verified: false,
      cold_timings_ms: undefined,
    },
    {
      id: 'go-http-release',
      label: 'Go HTTP App (go build)',
      lang: 'go',
      profile: 'release',
      cold_ms: goRes.coldMs,
      inc_leaf_ms: goRes.incMs,
      cache_hit_ms: goRes.hitMs,
      cold_peak_rss_mib: toMib(goRes.coldRssBytes),
      artifact_kib: toKib(yield* fileSize(goOut)) ?? 0,
      checksum: '',
      verified: false,
      cold_timings_ms: undefined,
    },
  ]
  return out
})

const benchMbtDag = Effect.fn('bench.compile.dag.mbt')(function* (opts: {
  tools: ToolPaths
  wsRoot: string
  genScript: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.tools.moon)) {
    return yield* new BenchmarkError({ message: 'Missing moon toolchain' })
  }
  const moonBin = opts.tools.moon
  const mbtWs = pathSvc.join(opts.wsRoot, 'moonbit')
  const mbtMain = pathSvc.join(mbtWs, 'p64_app', 'main.mbt')
  const mbtOrig0 = yield* fs.readFileString(mbtMain)
  yield* runTimed(opts.tools.node, [
    opts.genScript,
    '--target',
    'moonbit',
    '--leaf-salt',
    '1',
    '--out-dir',
    opts.wsRoot,
  ])
  const mbtSalt1 = yield* fs.readFileString(mbtMain)
  yield* fs.writeFileString(mbtMain, mbtOrig0)

  return yield* Effect.forEach(['native', 'wasm-gc'] as const, (mbtTarget) =>
    Effect.gen(function* () {
      const measured = yield* measureTriplet({
        label: `3B moonbit-dag64-${mbtTarget}`,
        cmd: moonBin,
        args: ['build', '--release', '--target', mbtTarget],
        cwd: mbtWs,
        cleanPaths: [pathSvc.join(mbtWs, '_build')],
        touchFile: mbtMain,
        touchOriginal: mbtOrig0,
        touchMutated: mbtSalt1,
      })
      const artPath =
        mbtTarget === 'native'
          ? pathSvc.join(mbtWs, '_build', 'native', 'release', 'build', 'p64_app', 'p64_app.exe')
          : pathSvc.join(mbtWs, '_build', 'wasm-gc', 'release', 'build', 'p64_app', 'p64_app.wasm')
      const verifySalt = Effect.fn('bench.compile.dag.verifyMbt')(function* (src: string) {
        yield* fs.writeFileString(mbtMain, src)
        yield* runTimed(moonBin, ['build', '--release', '--target', mbtTarget], { cwd: mbtWs })
        return mbtTarget === 'native'
          ? (parseChecksumLine((yield* runTimed(artPath, [])).stdout, 'dag64_checksum') ?? '')
          : yield* verifyMoonWasmGcExport(opts.tools.node, artPath, 'run_dag64')
      })
      const cksum0 = yield* verifySalt(mbtOrig0)
      const cksum1 = yield* verifySalt(mbtSalt1)
      yield* fs.writeFileString(mbtMain, mbtOrig0)
      return makeDagTargetResult({
        id: `moonbit-dag64-${mbtTarget}`,
        label: `MoonBit (${mbtTarget} --release)`,
        lang: 'moonbit',
        measured,
        artBytes: yield* fileSize(artPath),
        cksum0,
        cksum1,
      })
    }),
  )
})

const benchRustDag = Effect.fn('bench.compile.dag.rust')(function* (opts: {
  tools: ToolPaths
  wsRoot: string
  workDir: string
  genScript: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.tools.cargo)) {
    return yield* new BenchmarkError({ message: 'Missing cargo toolchain' })
  }
  const cargoBin = opts.tools.cargo
  const rustWs = pathSvc.join(opts.wsRoot, 'rust')
  const rustMain = pathSvc.join(rustWs, 'crates', 'p64_app', 'src', 'main.rs')
  const rustOrig0 = yield* fs.readFileString(rustMain)
  yield* runTimed(opts.tools.node, [opts.genScript, '--target', 'rust', '--leaf-salt', '1', '--out-dir', opts.wsRoot])
  const rustSalt1 = yield* fs.readFileString(rustMain)
  yield* fs.writeFileString(rustMain, rustOrig0)
  return yield* Effect.forEach(['dev', 'release'] as const, (profile) =>
    Effect.gen(function* () {
      const isoTarget = pathSvc.join(opts.workDir, `rust_dag64_${profile}`)
      const cargoArgs =
        profile === 'release'
          ? ['build', '--release', '--manifest-path', pathSvc.join(rustWs, 'Cargo.toml')]
          : ['build', '--manifest-path', pathSvc.join(rustWs, 'Cargo.toml')]
      const measured = yield* measureTriplet({
        label: `3B rust-dag64-${profile}`,
        cmd: cargoBin,
        args: cargoArgs,
        cwd: opts.tools.repoRoot,
        env: { CARGO_TARGET_DIR: isoTarget },
        cleanPaths: [isoTarget],
        touchFile: rustMain,
        touchOriginal: rustOrig0,
        touchMutated: rustSalt1,
      })
      const binPath = pathSvc.join(isoTarget, profile === 'release' ? 'release' : 'debug', 'dag_p64_app')
      yield* fs.writeFileString(rustMain, rustOrig0)
      yield* runTimed(cargoBin, cargoArgs, { cwd: opts.tools.repoRoot, env: { CARGO_TARGET_DIR: isoTarget } })
      const cksum0 = parseChecksumLine((yield* runTimed(binPath, [])).stdout, 'dag64_checksum') ?? ''
      yield* fs.writeFileString(rustMain, rustSalt1)
      yield* runTimed(cargoBin, cargoArgs, { cwd: opts.tools.repoRoot, env: { CARGO_TARGET_DIR: isoTarget } })
      const cksum1 = parseChecksumLine((yield* runTimed(binPath, [])).stdout, 'dag64_checksum') ?? ''
      yield* fs.writeFileString(rustMain, rustOrig0)
      return makeDagTargetResult({
        id: `rust-dag64-${profile}`,
        label: `Rust 65-crate (${profile})`,
        lang: 'rust',
        measured,
        artBytes: yield* fileSize(binPath),
        cksum0,
        cksum1,
      })
    }),
  )
})

const benchGoDag = Effect.fn('bench.compile.dag.go')(function* (opts: {
  tools: ToolPaths
  wsRoot: string
  workDir: string
  genScript: string
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const goWs = pathSvc.join(opts.wsRoot, 'go')
  const goMain = pathSvc.join(goWs, 'cmd', 'app', 'main.go')
  const goOrig0 = yield* fs.readFileString(goMain)
  yield* runTimed(opts.tools.node, [opts.genScript, '--target', 'go', '--leaf-salt', '1', '--out-dir', opts.wsRoot])
  const goSalt1 = yield* fs.readFileString(goMain)
  yield* fs.writeFileString(goMain, goOrig0)
  const goCache = pathSvc.join(opts.workDir, 'go_dag64_cache')
  const goBin = pathSvc.join(opts.workDir, 'go_dag64')
  const goCmd = runGoCmd(opts.tools.go, opts.tools.nix, [
    'build',
    '-trimpath',
    '-ldflags=-s -w',
    '-o',
    goBin,
    './cmd/app',
  ])
  const goMeasured = yield* measureTriplet({
    label: '3B go-dag64-release',
    cmd: goCmd.cmd,
    args: goCmd.args,
    cwd: goWs,
    env: { GOCACHE: goCache },
    cleanPaths: [goCache, goBin],
    touchFile: goMain,
    touchOriginal: goOrig0,
    touchMutated: goSalt1,
  })
  yield* fs.writeFileString(goMain, goOrig0)
  yield* runTimed(goCmd.cmd, goCmd.args, { cwd: goWs, env: { GOCACHE: goCache } })
  const goSum0 = parseChecksumLine((yield* runTimed(goBin, [])).stdout, 'dag64_checksum') ?? ''
  yield* fs.writeFileString(goMain, goSalt1)
  yield* runTimed(goCmd.cmd, goCmd.args, { cwd: goWs, env: { GOCACHE: goCache } })
  const goSum1 = parseChecksumLine((yield* runTimed(goBin, [])).stdout, 'dag64_checksum') ?? ''
  yield* fs.writeFileString(goMain, goOrig0)
  return [
    makeDagTargetResult({
      id: 'go-dag64-release',
      label: 'Go 65-pkg (go build)',
      lang: 'go',
      measured: goMeasured,
      artBytes: yield* fileSize(goBin),
      cksum0: goSum0,
      cksum1: goSum1,
    }),
  ]
})

const runSuite3B = Effect.fn('bench.compile.suite3B')(function* (tools: ToolPaths) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const wsRoot = pathSvc.join(tools.repoRoot, 'compiler_bench', 'workspaces_large')
  const genScript = pathSvc.join(tools.repoRoot, 'compiler_bench', 'generate-large.ts')
  const gen0 = yield* runTimed(tools.node, [genScript, '--target', 'all', '--leaf-salt', '0', '--out-dir', wsRoot])
  const gen1 = yield* runTimed(tools.node, [genScript, '--target', 'all', '--leaf-salt', '1', '--out-dir', wsRoot])
  const expected0 = /expected_salt_0=(?<val>\d+)/u.exec(gen0.stdout)?.groups?.['val'] ?? ''
  const expected1 = /expected_salt_1=(?<val>\d+)/u.exec(gen1.stdout)?.groups?.['val'] ?? ''
  const tkyLoc = Number(/tky_loc=(?<val>\d+)/u.exec(gen0.stdout)?.groups?.['val'] ?? '0')
  yield* runTimed(tools.node, [genScript, '--target', 'all', '--leaf-salt', '0', '--out-dir', wsRoot])
  const workDir = pathSvc.join(tools.repoRoot, '_build', 'suite3b')
  yield* fs.makeDirectory(workDir, { recursive: true })
  const tkyTargets = yield* benchTkyDagVariants({ tools, wsRoot, workDir, genScript, expected0, expected1 })
  const mbtTargets = yield* benchMbtDag({ tools, wsRoot, genScript })
  const rustTargets = yield* benchRustDag({ tools, wsRoot, workDir, genScript })
  const goTargets = yield* benchGoDag({ tools, wsRoot, workDir, genScript })
  const targets = Array.flatten([tkyTargets, mbtTargets, rustTargets, goTargets])
  if (
    String.isEmpty(expected0) ||
    String.isEmpty(expected1) ||
    expected0 === expected1 ||
    targets.some((row) => row.checksum_salt_0 !== expected0 || row.checksum_salt_1 !== expected1)
  ) {
    return yield* new BenchmarkError({ message: 'Invalid 65-package DAG output' })
  }
  return {
    packages: PACKAGES_COUNT,
    loc: tkyLoc,
    expected_checksum_salt_0: expected0,
    expected_checksum_salt_1: expected1,
    targets,
    bottleneck_notes: buildBottleneckNotes(targets),
  }
})

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const repoRoot = pathSvc.resolve(import.meta.dirname, '..')
  const tools = yield* resolveTools(repoRoot)
  const latestPath = pathSvc.join(repoRoot, 'results', 'latest.json')
  if (process.argv.includes('--diagnostic-3a')) {
    const work3a = pathSvc.join(repoRoot, '_build', 'suite3a')
    yield* fs.makeDirectory(work3a, { recursive: true })
    const realworldCompile = Array.flatten([
      yield* runSuite3ATky(tools, work3a),
      yield* runSuite3AMoon(tools),
      yield* runSuite3ARustGo(tools, work3a),
    ])
    // Different HTTP applications cannot establish cross-language parity.
    yield* fs.writeFileString(
      pathSvc.join(work3a, 'diagnostics.json'),
      JSON.stringify(realworldCompile, undefined, JSON_INDENT),
    )
  }
  const largeDag = yield* runSuite3B(tools)
  const report2 = yield* decodeReport(yield* fs.readFileString(latestPath))
  yield* fs.writeFileString(
    latestPath,
    `${JSON.stringify({ ...report2, realworld_compile: undefined, large_dag: largeDag }, undefined, JSON_INDENT)}\n`,
  )
  yield* Console.log(`[compile] Saved ${largeDag.targets.length} Suite-3B targets to ${latestPath}.`)
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
