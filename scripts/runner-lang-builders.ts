import { Array, Console, Effect, FileSystem, Option, Path, Predicate, String } from 'effect'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { runTimed } from './exec.ts'
import type { ArtifactSize } from './schema.ts'
import type { V2ToolPaths } from './tools.ts'

export interface BuilderContext {
  tools: V2ToolPaths
  workDir: string
}

const BLOOD_DEFAULT_FLAGS = ['build', '--release', '--opt', '3', '--lto', 'thin']
const LAST_ITEM_SLICE = -1
const MAX_CAUSE_DEPTH = 4

export const resolveBloodBuildArgs = (outPath: string): string[] => {
  const override = readEnvVar('BLOOD_BUILD_ARGS')
  const flags =
    Predicate.isString(override) && String.isNonEmpty(override)
      ? Array.filter(override.split(/\s+/u), String.isNonEmpty)
      : BLOOD_DEFAULT_FLAGS
  return [...flags, '-o', outPath]
}

export const makeBloodEnv = (ctx: BuilderContext): Record<string, string | undefined> | undefined => {
  const entries: Array<[string, string]> = []
  if (Predicate.isString(ctx.tools.bloodCc) && String.isNonEmpty(ctx.tools.bloodCc)) {
    entries.push(['BLOOD_CC', ctx.tools.bloodCc])
  }
  if (Predicate.isString(ctx.tools.wasmLd) && String.isNonEmpty(ctx.tools.wasmLd)) {
    entries.push(['BLOOD_WASM_LD', ctx.tools.wasmLd])
  }
  return Array.isReadonlyArrayNonEmpty(entries) ? Object.fromEntries(entries) : undefined
}

export const describeCauseLeaf = (error: unknown): string => {
  const leaf = (cur: unknown, depth: number): string => {
    if (depth > 0 && Predicate.isObject(cur) && 'cause' in cur) {
      const next = leaf(cur['cause'], depth - 1)
      if (String.isNonEmpty(next)) {
        return next
      }
    }
    return formatCause(cur).split('\n')[0] ?? 'error'
  }
  return leaf(error, MAX_CAUSE_DEPTH)
}

export const makeMoonEnv = (ctx: BuilderContext): Record<string, string | undefined> | undefined => {
  const cc = ctx.tools.moonCc ?? ctx.tools.bloodCc
  if (Predicate.isString(cc) && String.isNonEmpty(cc)) {
    return { CC: cc, MOON_CC: cc }
  }
  return undefined
}

export const makeWasmtimeGcArgs = (wasmPath: string, exportName: string): string[] => [
  'run',
  '-W',
  'gc=y,function-references=y',
  '--invoke',
  exportName,
  wasmPath,
]

export const extractLastNumericLine = (stdout: string): string => {
  const lines = Array.filter(stdout.split(/\r?\n/u), (line) => /^\d+$/u.test(line.trim()))
  const last = lines.at(LAST_ITEM_SLICE)
  return Predicate.isString(last) ? last.trim() : stdout.trim()
}

export const buildGoTarget = Effect.fn('runner.buildGoTarget')(function* (opts: {
  ctx: BuilderContext
  projectDir: string
  outputPath: string
  pkgPath?: string | undefined
  dev?: boolean | undefined
  noOpt?: boolean | undefined
  gocacheDir?: string | undefined
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.go)) {
    return yield* new BenchmarkError({ message: 'go binary not found' })
  }
  yield* fs
    .makeDirectory(pathSvc.dirname(opts.outputPath), { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
  const args = ['build']
  if (opts.dev === true) {
    if (opts.noOpt === true) {
      args.push('-gcflags=all=-N -l')
    }
  } else {
    args.push('-trimpath', '-ldflags=-s -w')
  }
  args.push('-o', opts.outputPath, opts.pkgPath ?? '.')
  const env =
    Predicate.isString(opts.gocacheDir) && String.isNonEmpty(opts.gocacheDir) ? { GOCACHE: opts.gocacheDir } : undefined
  const res = yield* runTimed(opts.ctx.tools.go, args, { cwd: opts.projectDir, env })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const measureGoSize = Effect.fn('runner.measureGoSize')(function* (opts: {
  ctx: BuilderContext
  projectDir: string
  strippedPath: string
  pkgPath?: string | undefined
  gocacheDir?: string | undefined
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.go)) {
    return yield* new BenchmarkError({ message: 'go binary not found' })
  }
  const strippedStat = yield* fs
    .stat(opts.strippedPath)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `stat failed: ${formatCause(cause)}` })))
  const rawPath = pathSvc.join(opts.ctx.workDir, `go-raw-${pathSvc.basename(opts.strippedPath)}`)
  const env =
    Predicate.isString(opts.gocacheDir) && String.isNonEmpty(opts.gocacheDir) ? { GOCACHE: opts.gocacheDir } : undefined
  const rawBuild = yield* runTimed(opts.ctx.tools.go, ['build', '-trimpath', '-o', rawPath, opts.pkgPath ?? '.'], {
    cwd: opts.projectDir,
    env,
    untimed: true,
  }).pipe(Effect.catch(() => Effect.succeed(undefined)))
  const rawStat = Predicate.isNotNullish(rawBuild)
    ? yield* fs.stat(rawPath).pipe(Effect.orElseSucceed(() => strippedStat))
    : strippedStat
  yield* fs.remove(rawPath, { force: true }).pipe(Effect.orElseSucceed(() => false))
  const size: ArtifactSize = {
    size_bytes_raw: Number(rawStat.size),
    size_bytes_stripped: Number(strippedStat.size),
  }
  return size
})

export const buildMoonBitNativeTarget = Effect.fn('runner.buildMoonBitNative')(function* (opts: {
  ctx: BuilderContext
  projectDir: string
  targetDir?: string | undefined
  dev?: boolean | undefined
}) {
  if (Predicate.isNullish(opts.ctx.tools.moon)) {
    return yield* new BenchmarkError({ message: 'moon binary not found' })
  }
  const args = ['-C', opts.projectDir, 'build', '--target', 'native', opts.dev === true ? '--debug' : '--release']
  if (Predicate.isString(opts.targetDir) && String.isNonEmpty(opts.targetDir)) {
    args.push('--target-dir', opts.targetDir)
  }
  const res = yield* runTimed(opts.ctx.tools.moon, args, { cwd: opts.projectDir, env: makeMoonEnv(opts.ctx) })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const buildMoonBitWasmGcTarget = Effect.fn('runner.buildMoonBitWasmGc')(function* (opts: {
  ctx: BuilderContext
  projectDir: string
  targetDir?: string | undefined
}) {
  if (Predicate.isNullish(opts.ctx.tools.moon)) {
    return yield* new BenchmarkError({ message: 'moon binary not found' })
  }
  const args = ['-C', opts.projectDir, 'build', '--target', 'wasm-gc', '--release']
  if (Predicate.isString(opts.targetDir) && String.isNonEmpty(opts.targetDir)) {
    args.push('--target-dir', opts.targetDir)
  }
  const res = yield* runTimed(opts.ctx.tools.moon, args, { cwd: opts.projectDir, env: makeMoonEnv(opts.ctx) })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const buildBloodNativeTarget = Effect.fn('runner.buildBloodNative')(function* (opts: {
  ctx: BuilderContext
  projectDir: string
  entry?: string | undefined
  outputPath: string
  dev?: boolean | undefined
  dbDir?: string | undefined
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.blood)) {
    return yield* new BenchmarkError({ message: 'blood binary not found' })
  }
  yield* fs
    .makeDirectory(pathSvc.dirname(opts.outputPath), { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
  const args: string[] = []
  if (Predicate.isString(opts.dbDir) && String.isNonEmpty(opts.dbDir)) {
    args.push('--db', opts.dbDir)
  }
  args.push('build')
  if (Predicate.isString(opts.entry) && String.isNonEmpty(opts.entry)) {
    args.push(opts.entry)
  }
  if (opts.dev === true) {
    args.push('--dev', '-o', opts.outputPath)
  } else {
    args.push(...resolveBloodBuildArgs(opts.outputPath).slice(1))
  }
  const res = yield* runTimed(opts.ctx.tools.blood, args, { cwd: opts.projectDir, env: makeBloodEnv(opts.ctx) })
  return { wallMs: res.wallMs, stdout: res.stdout, stderr: res.stderr }
})

export const buildBloodWasmTarget = Effect.fn('runner.buildBloodWasm')(function* (opts: {
  ctx: BuilderContext
  projectDir: string
  entry?: string | undefined
  outputPath: string
  cdylib?: boolean | undefined
  dbDir?: string | undefined
}) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(opts.ctx.tools.blood) || Predicate.isNullish(opts.ctx.tools.wasmLd)) {
    return Option.getOrUndefined(Option.none<{ wallMs: number; path: string }>())
  }
  yield* fs
    .makeDirectory(pathSvc.dirname(opts.outputPath), { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
  const args: string[] = []
  if (Predicate.isString(opts.dbDir) && String.isNonEmpty(opts.dbDir)) {
    args.push('--db', opts.dbDir)
  }
  args.push('build')
  if (Predicate.isString(opts.entry) && String.isNonEmpty(opts.entry)) {
    args.push(opts.entry)
  }
  const triple = opts.cdylib === true ? 'wasm32-unknown-unknown' : 'wasm32-wasip1'
  args.push('--release', '--opt', '3', '--lto', 'thin', '--target', triple)
  if (opts.cdylib === true) {
    args.push('--emit', 'cdylib')
  }
  args.push('-o', opts.outputPath)
  const built = yield* runTimed(opts.ctx.tools.blood, args, {
    cwd: opts.projectDir,
    env: makeBloodEnv(opts.ctx),
  }).pipe(
    Effect.catch((error) =>
      Console.warn(
        `[blood-wasm skip] ${opts.projectDir} (${opts.entry ?? 'default'}): ${describeCauseLeaf(error)}`,
      ).pipe(Effect.as(undefined)),
    ),
  )
  return Predicate.isNotNullish(built) ? { wallMs: built.wallMs, path: opts.outputPath } : undefined
})
