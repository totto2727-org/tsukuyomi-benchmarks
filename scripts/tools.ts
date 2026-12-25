// oxlint-disable-next-line rules/no-node-imports -- Host CPU and platform metadata are read from Node os module.
import os from 'node:os'

import { Array, Effect, FileSystem, Option, Path, Predicate, Schema, String } from 'effect'

import { getHomeDir, readEnvVar } from './env.ts'
import { captureStdout } from './exec.ts'
import type { ToolVersions } from './schema.ts'

export const ToolPathsSchema = Schema.Struct({
  repoRoot: Schema.String,
  node: Schema.String,
  tsc: Schema.String,
  cargo: Schema.UndefinedOr(Schema.String),
  rustc: Schema.UndefinedOr(Schema.String),
  go: Schema.UndefinedOr(Schema.String),
  moon: Schema.UndefinedOr(Schema.String),
  moonrun: Schema.UndefinedOr(Schema.String),
  ghc: Schema.UndefinedOr(Schema.String),
  nix: Schema.UndefinedOr(Schema.String),
  tkyRoot: Schema.UndefinedOr(Schema.String),
  tky: Schema.UndefinedOr(Schema.String),
  tkyCompilerWasm: Schema.UndefinedOr(Schema.String),
  wasmOpt: Schema.UndefinedOr(Schema.String),
})
export type ToolPaths = typeof ToolPathsSchema.Type

export interface BuildTkyEnvOptions {
  pathSvc: Path.Path
  tkyRoot: string
  nodeBin: string
  tkyBin?: string | undefined
  wasmOpt?: string | undefined
  tkyCacheDir?: string | undefined
}

const PINNED_WASM_OPT = '/nix/store/47xzp5d808pxywpsr90dd7vmwb8lz2x0-binaryen-129/bin/wasm-opt'
const NIX_STORE_DIR = '/nix/store'

const fallbackBinDirs = (pathSvc: Path.Path): string[] => {
  const home = getHomeDir()
  return [
    pathSvc.join(home, '.cargo', 'bin'),
    pathSvc.join(home, '.moon', 'bin'),
    pathSvc.join(home, '.nix-profile', 'bin'),
    '/nix/var/nix/profiles/default/bin',
  ]
}

const findExecutable = Effect.fn('bench.findExecutable')(function* (name: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const pathEnv = readEnvVar('PATH') ?? ''
  const pathDirs = Array.filter(pathEnv.split(pathSvc.sep === '\\' ? ';' : ':'), String.isNonEmpty)
  const searchDirs = Array.appendAll(pathDirs, fallbackBinDirs(pathSvc))
  const found = yield* Effect.findFirst(searchDirs, (dir) =>
    fs.exists(pathSvc.join(dir, name)).pipe(Effect.orElseSucceed(() => false)),
  )
  return Option.getOrUndefined(Option.map(found, (dir) => pathSvc.join(dir, name)))
})

const resolveTkyRoot = Effect.fn('bench.resolveTkyRoot')(function* (repoRoot: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const envRoot = readEnvVar('TKY_ROOT')
  const candidates = Array.appendAll(Predicate.isString(envRoot) && String.isNonEmpty(envRoot) ? [envRoot] : [], [
    pathSvc.resolve(repoRoot, '..', 'tsukuyomi'),
    pathSvc.resolve(repoRoot, '..', 'tsukuyomi-lang'),
    '/Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi',
  ])
  const found = yield* Effect.findFirst(candidates, (dir) => fs.exists(dir).pipe(Effect.orElseSucceed(() => false)))
  return Option.getOrUndefined(found)
})

const resolveTkyCompilerWasm = Effect.fn('bench.resolveTkyCompilerWasm')(function* (tkyRoot: string | undefined) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const envCompilerWasm = readEnvVar('TKY_COMPILER_WASM')
  if (
    Predicate.isString(envCompilerWasm) &&
    String.isNonEmpty(envCompilerWasm) &&
    (yield* fs.exists(envCompilerWasm).pipe(Effect.orElseSucceed(() => false)))
  ) {
    return envCompilerWasm
  }
  // Check tky.wasm first; fall back temporarily to tsukuyomi.wasm until CLI cutover completes.
  const candidates = Predicate.isNullish(tkyRoot)
    ? []
    : [
        pathSvc.join(tkyRoot, '_build', 'wasm', 'tky.wasm'),
        pathSvc.join(tkyRoot, 'toolchain', '_build', 'wasm', 'tky.wasm'),
        pathSvc.join(tkyRoot, '_build', 'wasm', 'tsukuyomi.wasm'),
      ]
  const found = yield* Effect.findFirst(candidates, (filePath) =>
    fs.exists(filePath).pipe(Effect.orElseSucceed(() => false)),
  )
  return Option.getOrUndefined(found)
})

const resolveWasmOpt = Effect.fn('bench.resolveWasmOpt')(function* () {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const envWasmOpt = readEnvVar('TKY_WASM_OPT')
  if (
    Predicate.isString(envWasmOpt) &&
    String.isNonEmpty(envWasmOpt) &&
    (yield* fs.exists(envWasmOpt).pipe(Effect.orElseSucceed(() => false)))
  ) {
    return envWasmOpt
  }
  const onPath = yield* findExecutable('wasm-opt')
  if (Predicate.isNotNullish(onPath)) {
    return onPath
  }
  if (yield* fs.exists(PINNED_WASM_OPT).pipe(Effect.orElseSucceed(() => false))) {
    return PINNED_WASM_OPT
  }
  const storeEntries = yield* fs.readDirectory(NIX_STORE_DIR).pipe(Effect.orElseSucceed(() => Array.empty<string>()))
  const binaryenEntries = Array.filter(storeEntries, (entry) => entry.includes('-binaryen-') && !entry.endsWith('.drv'))
  const found = yield* Effect.findFirst(binaryenEntries, (entry) =>
    fs.exists(pathSvc.join(NIX_STORE_DIR, entry, 'bin', 'wasm-opt')).pipe(Effect.orElseSucceed(() => false)),
  )
  return Option.getOrUndefined(Option.map(found, (entry) => pathSvc.join(NIX_STORE_DIR, entry, 'bin', 'wasm-opt')))
})

export const buildTkyEnv = (opts: BuildTkyEnvOptions): Record<string, string> => {
  const pathSep = opts.pathSvc.sep === '\\' ? ';' : ':'
  const existingPath = readEnvVar('PATH') ?? ''
  const nativeLib = readEnvVar('TKY_NATIVE_LIB_DIR')
  const baseEntries: [string, string][] = [
    [
      'TKY_RT_INCLUDE_DIR',
      readEnvVar('TKY_RT_INCLUDE_DIR') ?? opts.pathSvc.join(opts.tkyRoot, 'crates', 'tky-runtime', 'csrc'),
    ],
    [
      'TKY_RT_LIB_PATH',
      readEnvVar('TKY_RT_LIB_PATH') ?? opts.pathSvc.join(opts.tkyRoot, 'target', 'release', 'libtky_rt.a'),
    ],
    ['TKY_STD_DIR', readEnvVar('TKY_STD_DIR') ?? opts.pathSvc.join(opts.tkyRoot, 'std')],
    ['TKY_NODE', opts.nodeBin],
  ]
  const tkyBinEntry: [string, string][] = Predicate.isNotNullish(opts.tkyBin) ? [['TKY_BIN', opts.tkyBin]] : []
  const tkyCacheEntry: [string, string][] = Predicate.isNotNullish(opts.tkyCacheDir)
    ? [['TKY_CACHE_DIR', opts.tkyCacheDir]]
    : []
  const wasmOptEntries: [string, string][] = Predicate.isNotNullish(opts.wasmOpt)
    ? [
        ['TKY_WASM_OPT', opts.wasmOpt],
        [
          'PATH',
          `${opts.pathSvc.dirname(opts.wasmOpt)}${String.isNonEmpty(existingPath) ? `${pathSep}${existingPath}` : ''}`,
        ],
      ]
    : []
  const nativeEntries: [string, string][] = Predicate.isNotNullish(nativeLib) ? [['TKY_NATIVE_LIB_DIR', nativeLib]] : []
  const withBin = Array.appendAll(Array.appendAll(baseEntries, nativeEntries), tkyBinEntry)
  const withCache = Array.appendAll(withBin, tkyCacheEntry)
  return Object.fromEntries(Array.appendAll(withCache, wasmOptEntries))
}

export const resolveTools = Effect.fn('bench.resolveTools')(function* (repoRoot: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const cargo = yield* findExecutable('cargo')
  const rustc = yield* findExecutable('rustc')
  const go = yield* findExecutable('go')
  const moon = yield* findExecutable('moon')
  const moonrun = yield* findExecutable('moonrun')
  const ghc = yield* findExecutable('ghc')
  const nix = yield* findExecutable('nix')
  const tkyRoot = yield* resolveTkyRoot(repoRoot)
  const tkyCandidate =
    readEnvVar('TKY_BIN') ?? (Predicate.isNullish(tkyRoot) ? undefined : pathSvc.join(tkyRoot, '_build', 'bin', 'tky'))
  const tky =
    Predicate.isNotNullish(tkyCandidate) && (yield* fs.exists(tkyCandidate).pipe(Effect.orElseSucceed(() => false)))
      ? tkyCandidate
      : undefined
  const tkyCompilerWasm = yield* resolveTkyCompilerWasm(tkyRoot)
  const wasmOpt = yield* resolveWasmOpt()
  return {
    repoRoot,
    node: process.execPath,
    tsc: pathSvc.join(repoRoot, 'node_modules', '.bin', 'tsc'),
    cargo,
    rustc,
    go,
    moon,
    moonrun,
    ghc,
    nix,
    tkyRoot,
    tky,
    tkyCompilerWasm,
    wasmOpt,
  }
})

const grabVersion = Effect.fn('bench.grabVersion')(function* (cmd: string | undefined, args: string[]) {
  if (Predicate.isNullish(cmd)) {
    return 'unavailable'
  }
  const output = yield* captureStdout(cmd, args)
  return output.trim().split(/\r?\n/u)[0] ?? 'unknown'
})

const grabGoVersion = Effect.fn('bench.grabGoVersion')(function* (tools: ToolPaths) {
  if (Predicate.isNotNullish(tools.go)) {
    return yield* grabVersion(tools.go, ['version'])
  }
  if (Predicate.isNotNullish(tools.nix)) {
    return yield* grabVersion(tools.nix, ['develop', '.#ci', '--command', 'go', 'version'])
  }
  return 'unavailable'
})

const grabGhcVersion = Effect.fn('bench.grabGhcVersion')(function* (tools: ToolPaths) {
  if (Predicate.isNotNullish(tools.ghc)) {
    return yield* grabVersion(tools.ghc, ['--version'])
  }
  if (Predicate.isNotNullish(tools.nix)) {
    return yield* grabVersion(tools.nix, ['develop', '.#ci', '--command', 'ghc', '--version'])
  }
  return 'unavailable'
})

export const captureToolVersions = Effect.fn('bench.captureToolVersions')(function* (tools: ToolPaths) {
  const node = yield* grabVersion(tools.node, ['--version'])
  const rustc = yield* grabVersion(tools.rustc, ['--version'])
  const go = yield* grabGoVersion(tools)
  const ghc = yield* grabGhcVersion(tools)
  const moon = yield* grabVersion(tools.moon, ['--version'])
  const tky = yield* grabVersion(tools.tky, ['--version'])
  const wasmOpt = yield* grabVersion(tools.wasmOpt, ['--version'])
  const tkyCommit = Predicate.isNullish(tools.tkyRoot)
    ? 'unavailable'
    : yield* grabVersion('git', ['-C', tools.tkyRoot, 'rev-parse', 'HEAD'])
  const benchCommit = yield* grabVersion('git', ['-C', tools.repoRoot, 'rev-parse', 'HEAD'])
  const cpuInfo = os.cpus()
  const versions: ToolVersions = {
    node,
    rustc,
    go,
    ghc,
    moon,
    tky,
    wasm_opt: wasmOpt,
    tky_commit: tkyCommit,
    tky_compiler_wasm: tools.tkyCompilerWasm,
    bench_commit: benchCommit,
    platform: `${os.platform()} ${os.arch()} ${os.release()}`,
    cpu: cpuInfo[0]?.model ?? 'unknown',
    cpu_cores: cpuInfo.length,
  }
  return versions
})
