import { Array, Effect, FileSystem, Option, Path, Predicate, Schema, Stream, String } from 'effect'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

import { BenchmarkCommandError } from './benchmark-command-error.ts'
import { BenchmarkError } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'

const BYTES_PER_KIB = 1024
const BYTES_PER_MIB = BYTES_PER_KIB * BYTES_PER_KIB
const EVEN_DIVISOR = 2
const DECIMAL_PLACES = 2
const P95_RATIO = 0.95
const BASE_10 = 10
const LIVE_ALLOC_RE = /live_allocations\s*=\s*(?<cnt>\d+)/u
const PERCEUS_LEAK_TOKEN = 'PERCEUS RC LEAK'
const DEFAULT_TIME_CANDIDATES = ['/usr/bin/time', '/run/current-system/sw/bin/time']

export const RunTimedResultSchema = Schema.Struct({
  wallMs: Schema.Number,
  peakRssBytes: Schema.UndefinedOr(Schema.Number),
  stdout: Schema.String,
  stderr: Schema.String,
})
export type RunTimedResult = typeof RunTimedResultSchema.Type

export interface RunOptions {
  cwd?: string | undefined
  env?: Record<string, string | undefined> | undefined
  untimed?: boolean | undefined
  checkLeak?: boolean | undefined
}

const collectText = Effect.fn('bench.collectText')(function* (stream: Stream.Stream<Uint8Array, unknown>) {
  return yield* stream.pipe(Stream.decodeText(), Stream.mkString)
})

const parsePeakRss = (stderr: string, isDarwin: boolean): number | undefined => {
  const pattern = isDarwin
    ? /(?<rss>\d+)\s+maximum resident set size/u
    : /Maximum resident set size \(kbytes\):\s*(?<rss>\d+)/u
  const match = pattern.exec(stderr)
  const raw = match?.groups?.['rss']
  if (!Predicate.isString(raw)) {
    return undefined
  }
  const parsed = Number.parseInt(raw, BASE_10)
  return isDarwin ? parsed : parsed * BYTES_PER_KIB
}

const resolveTimeBinary = Effect.fn('bench.resolveTimeBinary')(function* () {
  const fs = yield* FileSystem.FileSystem
  const envTimeBin = readEnvVar('BENCH_TIME_BIN')
  const candidates =
    Predicate.isString(envTimeBin) && String.isNonEmpty(envTimeBin)
      ? [envTimeBin, ...DEFAULT_TIME_CANDIDATES]
      : DEFAULT_TIME_CANDIDATES
  const found = yield* Effect.findFirst(candidates, (candidate) =>
    fs.exists(candidate).pipe(Effect.orElseSucceed(() => false)),
  )
  return Option.getOrUndefined(found)
})

const checkPerceusLeak = (stdout: string, stderr: string): string | undefined => {
  if (stderr.includes(PERCEUS_LEAK_TOKEN)) {
    return `${PERCEUS_LEAK_TOKEN} detected in stderr`
  }
  const match = LIVE_ALLOC_RE.exec(`${stdout}\n${stderr}`)
  const raw = match?.groups?.['cnt']
  if (Predicate.isString(raw)) {
    const parsed = Number.parseInt(raw, BASE_10)
    if (parsed > 0) {
      return `PERCEUS RC LEAK: live_allocations=${parsed}`
    }
  }
  return undefined
}

export const runTimed = Effect.fn('bench.runTimed')(function* (cmd: string, args: string[], options?: RunOptions) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const isDarwin = process.platform === 'darwin'
  const timeBin = options?.untimed === true ? undefined : yield* resolveTimeBinary()
  const hasTime = Predicate.isString(timeBin)
  const execCmd = hasTime ? timeBin : cmd
  const execArgs = hasTime ? [isDarwin ? '-l' : '-v', cmd, ...args] : args
  const env = options?.checkLeak === true ? { ...options.env, TKY_RT_STATS: '1' } : options?.env
  const startMs = options?.untimed === true ? undefined : performance.now()
  const command = ChildProcess.make(execCmd, execArgs, {
    cwd: options?.cwd,
    env,
    extendEnv: true,
  })
  const outcome = yield* Effect.scoped(
    Effect.gen(function* () {
      const handle = yield* spawner.spawn(command)
      const [stdout, stderr, exitCode] = yield* Effect.all(
        [collectText(handle.stdout), collectText(handle.stderr), handle.exitCode],
        { concurrency: 'unbounded' },
      )
      return { stdout, stderr, exitCode }
    }),
  ).pipe(
    Effect.mapError((cause) => new BenchmarkCommandError({ message: `Failed to run ${cmd} ${args.join(' ')}`, cause })),
  )
  const wallMs = Predicate.isNullish(startMs) ? 0 : performance.now() - startMs
  if (Number(outcome.exitCode) !== 0) {
    return yield* new BenchmarkError({
      message: `Command failed (exit ${outcome.exitCode}): ${cmd} ${args.join(' ')}\nSTDOUT:\n${outcome.stdout}\nSTDERR:\n${outcome.stderr}`,
    })
  }
  if (options?.checkLeak === true) {
    const leakReason = checkPerceusLeak(outcome.stdout, outcome.stderr)
    if (Predicate.isString(leakReason)) {
      return yield* new BenchmarkError({
        message: `${leakReason} in: ${cmd} ${args.join(' ')}\nSTDERR:\n${outcome.stderr}`,
      })
    }
  }
  const peakRssBytes = hasTime ? parsePeakRss(outcome.stderr, isDarwin) : undefined
  return { wallMs, peakRssBytes, stdout: outcome.stdout, stderr: outcome.stderr }
})

export const captureStdout = Effect.fn('bench.captureStdout')(function* (cmd: string, args: string[]) {
  const result = yield* runTimed(cmd, args).pipe(
    Effect.catch(() => Effect.succeed({ wallMs: 0, peakRssBytes: undefined, stdout: '', stderr: '' })),
  )
  return String.isEmpty(result.stdout.trim()) ? result.stderr : result.stdout
})

export const fileSize = Effect.fn('bench.fileSize')(function* (filePath: string) {
  const fs = yield* FileSystem.FileSystem
  const info = yield* fs
    .stat(filePath)
    .pipe(Effect.mapError((cause) => new BenchmarkCommandError({ message: `Failed to stat ${filePath}`, cause })))
  return Number(info.size)
})

export const dirStats = Effect.fn('bench.dirStats')(function* (dirPath: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  if (!(yield* fs.exists(dirPath).pipe(Effect.orElseSucceed(() => false)))) {
    return { files: 0, bytes: 0 }
  }
  const entries = yield* fs
    .readDirectory(dirPath, { recursive: true })
    .pipe(
      Effect.mapError((cause) => new BenchmarkCommandError({ message: `Failed to read directory ${dirPath}`, cause })),
    )
  const sizes = yield* Effect.forEach(entries, (entry) =>
    Effect.gen(function* () {
      const fullPath = pathSvc.join(dirPath, entry)
      const info = yield* fs
        .stat(fullPath)
        .pipe(Effect.mapError((cause) => new BenchmarkCommandError({ message: `Failed to stat ${fullPath}`, cause })))
      return info.type === 'File' ? { files: 1, bytes: Number(info.size) } : { files: 0, bytes: 0 }
    }),
  )
  return Array.reduce(sizes, { files: 0, bytes: 0 }, (acc, item) => ({
    files: acc.files + item.files,
    bytes: acc.bytes + item.bytes,
  }))
})

export const round2 = (value: number): number => Number(value.toFixed(DECIMAL_PLACES))

export const toKib = (bytes: number | undefined): number | undefined =>
  Predicate.isNullish(bytes) ? undefined : round2(bytes / BYTES_PER_KIB)

export const toMib = (bytes: number | undefined): number | undefined =>
  Predicate.isNullish(bytes) ? undefined : round2(bytes / BYTES_PER_MIB)

export const summarizeMs = (
  samples: number[],
): { min_ms: number; median_ms: number; p95_ms: number; max_ms: number; samples_ms: number[] } => {
  const sorted = [...samples].toSorted((left, right) => left - right)
  const count = sorted.length
  const mid = Math.floor(count / EVEN_DIVISOR)
  const low = sorted[mid - 1] ?? 0
  const high = sorted[mid] ?? 0
  const median = count % EVEN_DIVISOR === 1 ? high : (low + high) / EVEN_DIVISOR
  const p95Idx = Math.min(count - 1, Math.max(0, Math.ceil(count * P95_RATIO) - 1))
  return {
    min_ms: round2(sorted[0] ?? 0),
    median_ms: round2(median),
    p95_ms: round2(sorted[p95Idx] ?? 0),
    max_ms: round2(sorted[count - 1] ?? 0),
    samples_ms: Array.map(samples, round2),
  }
}

export const parseChecksumLine = (stdout: string, expectedKey: string): string | undefined => {
  const prefix = `${expectedKey}=`
  const matched = Array.filter(stdout.split(/\r?\n/u), (line) => line.trim().startsWith(prefix))
  const value = matched[0]?.trim().slice(prefix.length)
  return matched.length === 1 && Predicate.isString(value) && /^\d+$/u.test(value) ? value : undefined
}
