import { Array, Effect, FileSystem, Option, Path, Predicate, String } from 'effect'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { runTimed } from './exec.ts'
import type { SuiteId } from './schema.ts'
import type { V2ToolPaths } from './tools.ts'

const BLOOD_LINUX_X64_URL =
  'https://github.com/anomalyco/blood/releases/download/v0.0.22/blood-0.0.22-linux-x86_64.tar.gz'
const BLOOD_LINUX_X64_SHA256 = 'f2189452575967f00d754e8a9c67dc6a915f9d8e8110b65514dcf52547e20b7b'
const BLOOD_SUITES = new Set<SuiteId>(['suite-compile', 'suite-core', 'suite-mono', 'suite-parallel', 'suite-std'])
const EXEC_MODE = 0o755

export interface EnsureBloodOptions {
  tools: V2ToolPaths
  workDir: string
  suites: SuiteId[]
}

const findBloodBinaryInDir = Effect.fn('pipeline.blood.findBinary')(function* (rootDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const entries = yield* fs
    .readDirectory(rootDir, { recursive: true })
    .pipe(Effect.orElseSucceed(() => Array.empty<string>()))
  const matches = Array.filter(entries, (entry) => pathSvc.basename(entry) === 'blood')
  const found = yield* Effect.findFirst(matches, (rel) =>
    fs.stat(pathSvc.join(rootDir, rel)).pipe(
      Effect.map((info) => info.type === 'File'),
      Effect.orElseSucceed(() => false),
    ),
  )
  return Option.map(found, (rel) => pathSvc.join(rootDir, rel))
})

const verifySha256 = Effect.fn('pipeline.blood.verifySha256')(function* (archivePath: string) {
  const res = yield* runTimed('sha256sum', [archivePath], { untimed: true }).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: `sha256sum failed: ${formatCause(cause)}` })),
  )
  const actualSha = res.stdout.trim().split(/\s+/u)[0] ?? ''
  if (actualSha !== BLOOD_LINUX_X64_SHA256) {
    yield* Effect.fail(
      new BenchmarkError({
        message: `Blood 0.0.22 SHA-256 mismatch: expected ${BLOOD_LINUX_X64_SHA256}, got ${actualSha}`,
      }),
    )
  }
})

const downloadAndExtractBlood = Effect.fn('pipeline.blood.download')(function* (workDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const toolsDir = pathSvc.join(workDir, 'tools')
  const archivePath = pathSvc.join(toolsDir, 'blood-0.0.22-linux-x86_64.tar.gz')
  const extractDir = pathSvc.join(toolsDir, 'blood-0.0.22')
  yield* fs
    .makeDirectory(extractDir, { recursive: true })
    .pipe(
      Effect.mapError((cause) => new BenchmarkError({ message: `mkdir ${extractDir} failed: ${formatCause(cause)}` })),
    )
  yield* runTimed('curl', ['-fsSL', '-o', archivePath, BLOOD_LINUX_X64_URL], { untimed: true }).pipe(
    Effect.mapError(
      (cause) => new BenchmarkError({ message: `Failed to download Blood 0.0.22: ${formatCause(cause)}` }),
    ),
  )
  yield* verifySha256(archivePath)
  yield* runTimed('tar', ['-xzf', archivePath, '-C', extractDir], { untimed: true }).pipe(
    Effect.mapError(
      (cause) => new BenchmarkError({ message: `Failed to extract Blood 0.0.22: ${formatCause(cause)}` }),
    ),
  )
  yield* fs.remove(archivePath, { force: true }).pipe(Effect.orElseSucceed(() => false))
  return extractDir
})

export const ensureBloodAvailable = Effect.fn('pipeline.blood.ensure')(function* (opts: EnsureBloodOptions) {
  if (Predicate.isString(opts.tools.blood) && String.isNonEmpty(opts.tools.blood)) {
    return opts.tools.blood
  }
  const needsBlood = Array.some(opts.suites, (suite) => BLOOD_SUITES.has(suite))
  if (!needsBlood || process.platform !== 'linux' || process.arch !== 'x64') {
    return Option.getOrUndefined(Option.none<string>())
  }
  const fs = yield* FileSystem.FileSystem
  const extractDir = yield* downloadAndExtractBlood(opts.workDir)
  const foundOpt = yield* findBloodBinaryInDir(extractDir)
  if (Option.isNone(foundOpt)) {
    return yield* new BenchmarkError({ message: 'Blood 0.0.22 archive extracted without a blood binary' })
  }
  yield* fs.chmod(foundOpt.value, EXEC_MODE).pipe(Effect.ignore)
  return foundOpt.value
})
