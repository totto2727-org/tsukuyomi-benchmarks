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
  rustfmt: string | undefined
  go: string | undefined
  gofmt: string | undefined
  moon: string | undefined
  moonCc: string | undefined
  blood: string | undefined
  bloodCc: string | undefined
  tky: string | undefined
  tkyRoot: string | undefined
  wasmOpt: string | undefined
  wasmTools: string | undefined
  wasmLd: string | undefined
  wasmtime: string | undefined
  strip: string | undefined
  gzip: string | undefined
  brotli: string | undefined
  timeBin: string | undefined
  git: string | undefined
}

const LAST_ITEM_INDEX = -1

const resolveUsername = (): string | undefined => {
  const envUser = readEnvVar('USER')
  if (Predicate.isString(envUser) && String.isNonEmpty(envUser)) {
    return envUser
  }
  const home = getHomeDir()
  const parts = Array.filter(home.split('/'), String.isNonEmpty)
  return Array.isReadonlyArrayNonEmpty(parts) ? parts.at(LAST_ITEM_INDEX) : undefined
}

const discoverRustupBinDirs = Effect.fn('bench.discoverRustupBinDirs')(function* (pathSvc: Path.Path, home: string) {
  const fs = yield* FileSystem.FileSystem
  const toolchainsDir = pathSvc.join(home, '.rustup', 'toolchains')
  const exists = yield* fs.exists(toolchainsDir).pipe(Effect.orElseSucceed(() => false))
  if (!exists) {
    return Array.empty<string>()
  }
  const entries = yield* fs.readDirectory(toolchainsDir).pipe(Effect.orElseSucceed(() => Array.empty<string>()))
  const sorted = [...entries].toSorted((left, right) => {
    const leftStable = left.startsWith('stable-') ? 0 : 1
    const rightStable = right.startsWith('stable-') ? 0 : 1
    if (leftStable !== rightStable) {
      return leftStable - rightStable
    }
    return left.localeCompare(right)
  })
  return Array.map(sorted, (name) => pathSvc.join(toolchainsDir, name, 'bin'))
})

const fallbackBinDirs = (pathSvc: Path.Path): string[] => {
  const home = getHomeDir()
  const user = resolveUsername()
  const dirs = [
    pathSvc.join(home, '.moon', 'bin'),
    pathSvc.join(home, '.cargo', 'bin'),
    pathSvc.join(home, '.local', 'bin'),
    pathSvc.join(home, '.nix-profile', 'bin'),
    '/nix/var/nix/profiles/default/bin',
    '/run/current-system/sw/bin',
  ]
  if (Predicate.isString(user) && String.isNonEmpty(user)) {
    dirs.push(`/etc/profiles/per-user/${user}/bin`)
  }
  return dirs
}

const discoverNixStoreBin = Effect.fn('bench.discoverNixStoreBin')(function* (pattern: string, binName: string) {
  if (process.platform !== 'linux') {
    return Option.getOrUndefined(Option.none<string>())
  }
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const storeEntries = yield* fs.readDirectory('/nix/store').pipe(Effect.orElseSucceed(() => Array.empty<string>()))
  const candidates = Array.filter(storeEntries, (entry) => entry.includes(pattern) && !entry.endsWith('.drv'))
    .toSorted()
    .toReversed()
  const matched = yield* Effect.findFirst(candidates, (entry) =>
    fs.exists(pathSvc.join('/nix/store', entry, 'bin', binName)).pipe(Effect.orElseSucceed(() => false)),
  )
  return Option.getOrUndefined(Option.map(matched, (entry) => pathSvc.join('/nix/store', entry, 'bin', binName)))
})

const discoverCcFromEnvOrStore = Effect.fn('bench.discoverCc')(function* (
  envName: string,
  clangFound: string | undefined,
) {
  const envCc = readEnvVar(envName)
  if (Predicate.isString(envCc) && String.isNonEmpty(envCc)) {
    return envCc
  }
  if (Predicate.isString(clangFound) && String.isNonEmpty(clangFound)) {
    return clangFound
  }
  return yield* discoverNixStoreBin('-clang-wrapper-', 'clang')
})

const pickEnvOrFallback = (envName: string, fallback: string | undefined): string | undefined => {
  const envVal = readEnvVar(envName)
  return Predicate.isString(envVal) && String.isNonEmpty(envVal) ? envVal : fallback
}

const findExecutable = Effect.fn('bench.findExecutable')(function* (name: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const pathEnv = readEnvVar('PATH') ?? ''
  const pathDirs = Array.filter(pathEnv.split(pathSvc.sep === '\\' ? ';' : ':'), String.isNonEmpty)
  const needsRustup = name === 'cargo' || name === 'rustc' || name === 'rustfmt'
  const rustupDirs = needsRustup ? yield* discoverRustupBinDirs(pathSvc, getHomeDir()) : []
  const searchDirs = Array.appendAll(pathDirs, Array.appendAll(fallbackBinDirs(pathSvc), rustupDirs))
  const found = yield* Effect.findFirst(searchDirs, (dir) =>
    fs.exists(pathSvc.join(dir, name)).pipe(Effect.orElseSucceed(() => false)),
  )
  return Option.getOrUndefined(Option.map(found, (dir) => pathSvc.join(dir, name)))
})

export const resolveTools = Effect.fn('bench.resolveTools')(function* (repoRoot: string) {
  const [
    node,
    cargo,
    rustc,
    rustfmt,
    goFound,
    gofmtFound,
    moonFound,
    bloodFound,
    clangFound,
    tkyFound,
    wasmOptFound,
    wasmToolsFound,
    wasmLdFound,
    wasmtimeFound,
    strip,
    gzip,
    brotliFound,
    timeBin,
    git,
  ] = yield* Effect.all([
    findExecutable('node'),
    findExecutable('cargo'),
    findExecutable('rustc'),
    findExecutable('rustfmt'),
    findExecutable('go'),
    findExecutable('gofmt'),
    findExecutable('moon'),
    findExecutable('blood'),
    findExecutable('clang'),
    findExecutable('tky'),
    findExecutable('wasm-opt'),
    findExecutable('wasm-tools'),
    findExecutable('wasm-ld'),
    findExecutable('wasmtime'),
    findExecutable('strip'),
    findExecutable('gzip'),
    findExecutable('brotli'),
    findExecutable('time'),
    findExecutable('git'),
  ])
  const [bloodCc, moonCc, nixWasmOpt, nixWasmTools, nixWasmLd, nixWasmtime, nixBrotli] = yield* Effect.all([
    discoverCcFromEnvOrStore('BLOOD_CC', clangFound),
    discoverCcFromEnvOrStore('MOON_CC', clangFound),
    Predicate.isString(wasmOptFound) ? Effect.succeed(wasmOptFound) : discoverNixStoreBin('-binaryen-', 'wasm-opt'),
    Predicate.isString(wasmToolsFound)
      ? Effect.succeed(wasmToolsFound)
      : discoverNixStoreBin('-wasm-tools-', 'wasm-tools'),
    Predicate.isString(wasmLdFound) ? Effect.succeed(wasmLdFound) : discoverNixStoreBin('-lld-', 'wasm-ld'),
    Predicate.isString(wasmtimeFound) ? Effect.succeed(wasmtimeFound) : discoverNixStoreBin('-wasmtime-', 'wasmtime'),
    Predicate.isString(brotliFound) ? Effect.succeed(brotliFound) : discoverNixStoreBin('-brotli-', 'brotli'),
  ])
  const result: V2ToolPaths = {
    repoRoot,
    node: node ?? process.execPath,
    cargo,
    rustc,
    rustfmt,
    go: pickEnvOrFallback('GO_BIN', goFound),
    gofmt: gofmtFound,
    moon: pickEnvOrFallback('MOON_BIN', moonFound),
    moonCc,
    blood: pickEnvOrFallback('BLOOD_BIN', bloodFound),
    bloodCc,
    tky: pickEnvOrFallback('TKY_BIN', tkyFound),
    tkyRoot: pickEnvOrFallback('TKY_ROOT', undefined),
    wasmOpt: pickEnvOrFallback('TKY_WASM_OPT', nixWasmOpt),
    wasmTools: pickEnvOrFallback('TKY_WASM_TOOLS', nixWasmTools),
    wasmLd: pickEnvOrFallback('BLOOD_WASM_LD', nixWasmLd),
    wasmtime: pickEnvOrFallback('TKY_WASMTIME', nixWasmtime),
    strip,
    gzip,
    brotli: nixBrotli,
    timeBin: pickEnvOrFallback('BENCH_TIME_BIN', timeBin),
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
  const [
    rustc,
    cargo,
    rustfmt,
    go,
    moon,
    blood,
    tky,
    wasmOpt,
    wasmTools,
    wasmLd,
    wasmtime,
    strip,
    brotli,
    gzip,
    benchCommit,
  ] = yield* Effect.all([
    captureVersion(tools.rustc, ['--version']),
    captureVersion(tools.cargo, ['--version']),
    captureVersion(tools.rustfmt, ['--version']),
    captureVersion(tools.go, ['version']),
    captureVersion(tools.moon, ['version']),
    captureVersion(tools.blood, ['--version']),
    captureVersion(tools.tky, ['--version']),
    captureVersion(tools.wasmOpt, ['--version']),
    captureVersion(tools.wasmTools, ['--version']),
    captureVersion(tools.wasmLd, ['--version']),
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
    go,
    gofmt: Predicate.isString(tools.gofmt) ? `gofmt (${go})` : 'unavailable',
    rustfmt,
    moon,
    blood,
    nsh: '0.6.0 (Cargo.lock)',
    tky,
    tky_commit: readEnvVar('TKY_COMMIT') ?? 'unknown',
    bench_commit: readEnvVar('BENCH_COMMIT') ?? benchCommit,
    wasm_opt: wasmOpt,
    wasm_tools: wasmTools,
    wasm_ld: wasmLd,
    wasmtime,
    strip,
    brotli,
    gzip,
  }
  return info
})
