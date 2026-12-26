// oxlint-disable-next-line rules/no-node-imports -- Host CPU and platform metadata are read from Node os module.
import os from 'node:os'

import { Array, Effect, FileSystem, Option, Path, Predicate, String } from 'effect'

import { getHomeDir, readEnvVar } from './env.ts'
import { captureStdout } from './exec.ts'
import type { HostInfo, ToolVersions } from './schema.ts'

const LOAD_DECIMALS = 2

export interface V2ToolPaths {
  repoRoot: string
  node: string
  cargo: string | undefined
  rustc: string | undefined
  blood: string | undefined
  tky: string | undefined
  tkyRoot: string | undefined
  wasmOpt: string | undefined
  wasmTools: string | undefined
  wasmtime: string | undefined
  strip: string | undefined
  gzip: string | undefined
  brotli: string | undefined
  timeBin: string | undefined
  git: string | undefined
}

const fallbackBinDirs = (pathSvc: Path.Path): string[] => {
  const home = getHomeDir()
  return [
    pathSvc.join(home, '.cargo', 'bin'),
    pathSvc.join(home, '.local', 'bin'),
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

export const resolveTools = Effect.fn('bench.resolveTools')(function* (repoRoot: string) {
  const tkyEnv = readEnvVar('TKY_BIN')
  const tkyRootEnv = readEnvVar('TKY_ROOT')
  const [node, cargo, rustc, blood, tkyFound, wasmOpt, wasmTools, wasmtime, strip, gzip, brotli, timeBin, git] =
    yield* Effect.all([
      findExecutable('node'),
      findExecutable('cargo'),
      findExecutable('rustc'),
      findExecutable('blood'),
      findExecutable('tky'),
      findExecutable('wasm-opt'),
      findExecutable('wasm-tools'),
      findExecutable('wasmtime'),
      findExecutable('strip'),
      findExecutable('gzip'),
      findExecutable('brotli'),
      findExecutable('time'),
      findExecutable('git'),
    ])
  const result: V2ToolPaths = {
    repoRoot,
    node: node ?? process.execPath,
    cargo,
    rustc,
    blood,
    tky: Predicate.isString(tkyEnv) && String.isNonEmpty(tkyEnv) ? tkyEnv : tkyFound,
    tkyRoot: Predicate.isString(tkyRootEnv) && String.isNonEmpty(tkyRootEnv) ? tkyRootEnv : undefined,
    wasmOpt: readEnvVar('TKY_WASM_OPT') ?? wasmOpt,
    wasmTools: readEnvVar('TKY_WASM_TOOLS') ?? wasmTools,
    wasmtime: readEnvVar('TKY_WASMTIME') ?? wasmtime,
    strip,
    gzip,
    brotli,
    timeBin: readEnvVar('BENCH_TIME_BIN') ?? timeBin,
    git,
  }
  return result
})

const firstLine = (text: string): string => {
  const line = text.trim().split(/\r?\n/u)[0]?.trim()
  return Predicate.isString(line) && String.isNonEmpty(line) ? line : 'unavailable'
}

export const captureHostInfo = (): HostInfo => {
  const cpus = os.cpus()
  const rawModel = cpus[0]?.model.trim()
  const model = Predicate.isString(rawModel) && String.isNonEmpty(rawModel) ? rawModel : os.arch()
  const loadAvg = Array.map(os.loadavg(), (num) => num.toFixed(LOAD_DECIMALS)).join(', ')
  return {
    hostname: os.hostname(),
    cpu_model: model,
    logical_cpus: cpus.length,
    arch: os.arch(),
    os: os.platform(),
    kernel: os.release(),
    load_avg_before: loadAvg,
  }
}

const captureVersion = Effect.fn('bench.captureVersion')(function* (bin: string | undefined, args: string[]) {
  if (Predicate.isString(bin)) {
    const out = yield* captureStdout(bin, args)
    return firstLine(out)
  }
  return 'unavailable'
})

export const captureToolVersions = Effect.fn('bench.captureToolVersions')(function* (tools: V2ToolPaths) {
  const [rustc, cargo, blood, tky, wasmOpt, wasmTools, wasmtime, strip, brotli, gzip, benchCommit] = yield* Effect.all([
    captureVersion(tools.rustc, ['--version']),
    captureVersion(tools.cargo, ['--version']),
    captureVersion(tools.blood, ['--version']),
    captureVersion(tools.tky, ['--version']),
    captureVersion(tools.wasmOpt, ['--version']),
    captureVersion(tools.wasmTools, ['--version']),
    captureVersion(tools.wasmtime, ['--version']),
    captureVersion(tools.strip, ['--version']),
    captureVersion(tools.brotli, ['--version']),
    captureVersion(tools.gzip, ['--version']),
    captureVersion(tools.git, ['-C', tools.repoRoot, 'rev-parse', 'HEAD']),
  ])
  const info: ToolVersions = {
    node: process.version,
    rustc,
    cargo,
    blood,
    nsh: '0.6.0 (Cargo.lock)',
    tky,
    tky_commit: readEnvVar('TKY_COMMIT') ?? 'unknown',
    bench_commit: readEnvVar('BENCH_COMMIT') ?? benchCommit,
    wasm_opt: wasmOpt,
    wasm_tools: wasmTools,
    wasmtime,
    strip,
    brotli,
    gzip,
  }
  return info
})
