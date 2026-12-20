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
})
export type ToolPaths = typeof ToolPathsSchema.Type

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
  // Check tky.wasm first; fall back temporarily to tsukuyomi.wasm until CLI cutover completes.
  const candidates = Predicate.isNullish(tkyRoot)
    ? []
    : [pathSvc.join(tkyRoot, '_build', 'wasm', 'tky.wasm'), pathSvc.join(tkyRoot, '_build', 'wasm', 'tsukuyomi.wasm')]
  const found = yield* Effect.findFirst(candidates, (filePath) =>
    fs.exists(filePath).pipe(Effect.orElseSucceed(() => false)),
  )
  return Option.getOrUndefined(found)
})

export const buildTkyEnv = (pathSvc: Path.Path, tkyRoot: string, nodeBin: string): Record<string, string> => ({
  TKY_RT_INCLUDE_DIR: pathSvc.join(tkyRoot, 'crates', 'tky-runtime', 'csrc'),
  TKY_RT_LIB_PATH: pathSvc.join(tkyRoot, 'target', 'release', 'libtky_rt.a'),
  TKY_STD_DIR: pathSvc.join(tkyRoot, 'std'),
  TKY_CRANELIFT_EMIT_BIN: pathSvc.join(tkyRoot, 'target', 'release', 'tky-cranelift-emit'),
  TKY_NODE: nodeBin,
})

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
  const tkyCandidate = Predicate.isNullish(tkyRoot) ? undefined : pathSvc.join(tkyRoot, '_build', 'bin', 'tky')
  const tky =
    Predicate.isNotNullish(tkyCandidate) && (yield* fs.exists(tkyCandidate).pipe(Effect.orElseSucceed(() => false)))
      ? tkyCandidate
      : undefined
  const tkyCompilerWasm = yield* resolveTkyCompilerWasm(tkyRoot)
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

export const captureToolVersions = Effect.fn('bench.captureToolVersions')(function* (tools: ToolPaths) {
  const node = yield* grabVersion(tools.node, ['--version'])
  const rustc = yield* grabVersion(tools.rustc, ['--version'])
  const go = yield* grabGoVersion(tools)
  const moon = yield* grabVersion(tools.moon, ['--version'])
  const tkyCommit = Predicate.isNullish(tools.tkyRoot)
    ? 'unavailable'
    : yield* grabVersion('git', ['-C', tools.tkyRoot, 'rev-parse', 'HEAD'])
  const benchCommit = yield* grabVersion('git', ['-C', tools.repoRoot, 'rev-parse', 'HEAD'])
  const cpuInfo = os.cpus()
  const versions: ToolVersions = {
    node,
    rustc,
    go,
    moon,
    tky_commit: tkyCommit,
    tky_compiler_wasm: tools.tkyCompilerWasm,
    bench_commit: benchCommit,
    platform: `${os.platform()} ${os.arch()} ${os.release()}`,
    cpu: cpuInfo[0]?.model ?? 'unknown',
    cpu_cores: cpuInfo.length,
  }
  return versions
})
