// oxlint-disable-next-line rules/no-node-imports -- Hostname metadata for lock ownership JSON.
import os from 'node:os'

import { Array, DateTime, Effect, FileSystem, Option, Path, Predicate, Schema, String } from 'effect'
import type { ChildProcessSpawner } from 'effect/process'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { runTimed } from './exec.ts'
import type { CleanupVerification, SuiteId } from './schema.ts'

export const DEFAULT_LOCK_PATH = '/tmp/tky-nixos-bench-exclusive.lock'
export const DEFAULT_TMP_ROOT = '/tmp'
export const DEFAULT_LOCK_POLL_MS = 30_000
export const DEFAULT_MAX_WAIT_MS = 1_200_000
export const REMOTE_JSON_BEGIN_MARKER = '__TKY_PIPELINE_JSON_BEGIN__'
export const REMOTE_JSON_END_MARKER = '__TKY_PIPELINE_JSON_END__'

const BASE_10 = 10
const MS_PER_SECOND = 1000
const EXIT_SIGTERM = 143
const TMP_PREFIX = 'tky-bench-'

const LockOwnerSchema = Schema.Struct({
  run_id: Schema.String,
  pid: Schema.Number,
  host: Schema.String,
  started_at: Schema.String,
  suites: Schema.optional(Schema.Array(Schema.String)),
})
type LockOwner = typeof LockOwnerSchema.Type

const decodeLockOwner = Schema.decodeEffect(Schema.fromJsonString(LockOwnerSchema))

export interface LocalLockOptions {
  lockPath: string
  runId: string
  suites: SuiteId[]
  wait: boolean
  pollMs: number
  maxWaitMs: number
}

export interface LocalIsolationOptions {
  tmpRoot: string
  stageDir: string
  lockPath: string
  runId: string
  suites: SuiteId[]
  wait: boolean
  pollMs: number
  maxWaitMs: number
}

export interface RemoteShellOptions {
  runId: string
  stageDir: string
  lockPath: string
  suites: SuiteId[]
  rounds: number
  warmup: number
  waitLock: boolean
  lockPollMs: number
  maxWaitMs: number
  tkyBin?: string | undefined
  tkyCommit?: string | undefined
  bloodBin?: string | undefined
}

const sleepMs = (ms: number): Effect.Effect<void> => Effect.sleep(`${ms} millis`)

const isEpermError = (cause: unknown): boolean =>
  Predicate.isObject(cause) && 'code' in cause && cause['code'] === 'EPERM'

const isPidAlive = (pid: number): boolean => {
  if (!Number.isInteger(pid) || pid <= 0) {
    return false
  }
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return isEpermError(error)
  }
}

const parseNumericPid = (raw: string): number | undefined => {
  const trimmed = raw.trim()
  if (!/^\d+$/u.test(trimmed)) {
    return undefined
  }
  const parsed = Number.parseInt(trimmed, BASE_10)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined
}

const isAlreadyExistsError = (cause: unknown): boolean => {
  const msg = formatCause(cause)
  return msg.includes('EEXIST') || msg.includes('already exists') || msg.includes('AlreadyExists')
}

const readExistingLockOwner = Effect.fn('pipeline.lock.readOwner')(function* (lockPath: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const ownerRaw = yield* fs.readFileString(pathSvc.join(lockPath, 'owner.json')).pipe(Effect.orElseSucceed(() => ''))
  const ownerOpt = String.isNonEmpty(ownerRaw.trim())
    ? yield* decodeLockOwner(ownerRaw).pipe(
        Effect.map((val) => Option.some(val)),
        Effect.orElseSucceed(() => Option.none<LockOwner>()),
      )
    : Option.none<LockOwner>()
  const pidRaw = yield* fs.readFileString(pathSvc.join(lockPath, 'pid')).pipe(Effect.orElseSucceed(() => ''))
  const owner = Option.getOrUndefined(ownerOpt)
  return { owner, pid: owner?.pid ?? parseNumericPid(pidRaw) }
})

const writeLockMetadata = Effect.fn('pipeline.lock.writeMeta')(function* (opts: LocalLockOptions) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const owner: LockOwner = {
    run_id: opts.runId,
    pid: process.pid,
    host: os.hostname(),
    started_at: DateTime.formatIso(yield* DateTime.now),
    suites: opts.suites,
  }
  yield* fs
    .writeFileString(pathSvc.join(opts.lockPath, 'pid'), `${process.pid}\n`)
    .pipe(
      Effect.mapError((cause) => new BenchmarkError({ message: `Failed to write lock pid: ${formatCause(cause)}` })),
    )
  yield* fs
    .writeFileString(pathSvc.join(opts.lockPath, 'owner.json'), `${JSON.stringify(owner)}\n`)
    .pipe(
      Effect.mapError((cause) => new BenchmarkError({ message: `Failed to write lock owner: ${formatCause(cause)}` })),
    )
})

export const releaseLocalLockIfOwned = Effect.fn('pipeline.lock.release')(function* (lockPath: string, runId: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const ownerRaw = yield* fs.readFileString(pathSvc.join(lockPath, 'owner.json')).pipe(Effect.orElseSucceed(() => ''))
  if (String.isEmpty(ownerRaw.trim())) {
    return false
  }
  const ownerOpt = yield* decodeLockOwner(ownerRaw).pipe(
    Effect.map((val) => Option.some(val)),
    Effect.orElseSucceed(() => Option.none<LockOwner>()),
  )
  if (Option.isNone(ownerOpt) || ownerOpt.value.run_id !== runId) {
    return false
  }
  yield* fs.remove(lockPath, { recursive: true, force: true }).pipe(Effect.orElseSucceed(() => false))
  return true
})

export const acquireLocalLock = Effect.fn('pipeline.lock.acquire')(function* (opts: LocalLockOptions) {
  const fs = yield* FileSystem.FileSystem
  const startedAt = performance.now()
  const attempt = (): Effect.Effect<void, BenchmarkError, FileSystem.FileSystem | Path.Path> =>
    Effect.gen(function* () {
      const created = yield* fs.makeDirectory(opts.lockPath, { recursive: false }).pipe(
        Effect.as(true),
        Effect.catch((error) =>
          isAlreadyExistsError(error)
            ? Effect.succeed(false)
            : Effect.fail(
                new BenchmarkError({ message: `Failed to create lock ${opts.lockPath}: ${formatCause(error)}` }),
              ),
        ),
      )
      if (created) {
        return yield* writeLockMetadata(opts)
      }
      const { owner, pid } = yield* readExistingLockOwner(opts.lockPath)
      const isOwnedFormat = Predicate.isNotNullish(owner) && Predicate.isNumber(pid)
      if (isOwnedFormat && !isPidAlive(pid)) {
        yield* fs.remove(opts.lockPath, { recursive: true, force: true }).pipe(Effect.orElseSucceed(() => false))
        return yield* attempt()
      }
      const elapsedMs = performance.now() - startedAt
      if (!opts.wait || elapsedMs >= opts.maxWaitMs) {
        const holder = Predicate.isNumber(pid) ? `pid=${pid}` : 'unknown-owner'
        return yield* new BenchmarkError({
          message: `Exclusive lock ${opts.lockPath} is held (${holder})${opts.wait ? ` after waiting ${Math.round(elapsedMs)}ms` : ''}`,
        })
      }
      yield* sleepMs(opts.pollMs)
      return yield* attempt()
    })
  yield* attempt()
})

export const listTmpBenchEntries = Effect.fn('pipeline.lock.listTmpEntries')(function* (tmpRoot: string) {
  const fs = yield* FileSystem.FileSystem
  const entries = yield* fs.readDirectory(tmpRoot).pipe(Effect.orElseSucceed(() => Array.empty<string>()))
  return Array.filter(entries, (entry) => entry.startsWith(TMP_PREFIX)).toSorted()
})

export const checkConflictingTmpDirs = Effect.fn('pipeline.lock.checkTmp')(function* (opts: {
  tmpRoot: string
  ownStageName: string
  wait: boolean
  pollMs: number
  maxWaitMs: number
}) {
  const startedAt = performance.now()
  const attempt = (): Effect.Effect<void, BenchmarkError, FileSystem.FileSystem> =>
    Effect.gen(function* () {
      const entries = yield* listTmpBenchEntries(opts.tmpRoot)
      const conflicts = Array.filter(entries, (entry) => entry !== opts.ownStageName)
      if (Array.isReadonlyArrayNonEmpty(conflicts)) {
        const elapsedMs = performance.now() - startedAt
        if (!opts.wait || elapsedMs >= opts.maxWaitMs) {
          yield* Effect.fail(
            new BenchmarkError({
              message: `Conflicting ${TMP_PREFIX}* directories present in ${opts.tmpRoot}: ${conflicts.join(', ')}`,
            }),
          )
        }
        yield* sleepMs(opts.pollMs)
        yield* attempt()
      }
    })
  yield* attempt()
})

const countLocalResidualProcesses = Effect.fn('pipeline.lock.countLocalProcs')(function* (needle: string) {
  const out = yield* runTimed('ps', ['-eo', 'pid,args'], { untimed: true }).pipe(
    Effect.map((res) => res.stdout),
    Effect.orElseSucceed(() => ''),
  )
  return Array.filter(out.split(/\r?\n/u), (line) => line.includes(needle) && !line.includes('ps -eo')).length
})

export const verifyLocalCleanup = Effect.fn('pipeline.lock.verifyLocal')(function* (opts: {
  tmpRoot: string
  stageDir: string
  lockPath: string
}) {
  const fs = yield* FileSystem.FileSystem
  const stageExists = yield* fs.exists(opts.stageDir).pipe(Effect.orElseSucceed(() => true))
  const tmpEntries = yield* listTmpBenchEntries(opts.tmpRoot)
  const lockExists = yield* fs.exists(opts.lockPath).pipe(Effect.orElseSucceed(() => true))
  const residualProcesses = yield* countLocalResidualProcesses(opts.stageDir)
  const verification: CleanupVerification = {
    staging_dir: opts.stageDir,
    lock_path: opts.lockPath,
    staging_removed: !stageExists,
    tmp_tky_bench_entries: tmpEntries,
    residual_processes: residualProcesses,
    lock_released: !lockExists,
    cleanup_verified: !stageExists && Array.isReadonlyArrayEmpty(tmpEntries) && !lockExists && residualProcesses === 0,
  }
  return verification
})

const registerSignalCleanup = (cleanupNow: Effect.Effect<void>): (() => void) => {
  const runCleanup = async (): Promise<void> => {
    try {
      // oxlint-disable-next-line rules/no-effect-runtime-run -- Signal handler must clean up staging and lock immediately.
      await Effect.runPromise(cleanupNow)
    } finally {
      // oxlint-disable-next-line unicorn/no-process-exit -- Terminate with SIGTERM status after emergency cleanup.
      process.exit(EXIT_SIGTERM)
    }
  }
  const handler = (): void => {
    void runCleanup()
  }
  process.once('SIGINT', handler)
  process.once('SIGTERM', handler)
  return () => {
    process.removeListener('SIGINT', handler)
    process.removeListener('SIGTERM', handler)
  }
}

export const withLocalIsolation = <A, E, R>(
  opts: LocalIsolationOptions,
  body: Effect.Effect<A, E, R>,
): Effect.Effect<
  { result: A; cleanup: CleanupVerification },
  E | BenchmarkError,
  R | FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const pathSvc = yield* Path.Path
    const ownStageName = pathSvc.basename(opts.stageDir)
    yield* acquireLocalLock({
      lockPath: opts.lockPath,
      runId: opts.runId,
      suites: opts.suites,
      wait: opts.wait,
      pollMs: opts.pollMs,
      maxWaitMs: opts.maxWaitMs,
    })
    yield* checkConflictingTmpDirs({
      tmpRoot: opts.tmpRoot,
      ownStageName,
      wait: opts.wait,
      pollMs: opts.pollMs,
      maxWaitMs: opts.maxWaitMs,
    }).pipe(Effect.tapError(() => releaseLocalLockIfOwned(opts.lockPath, opts.runId)))
    const cleanupNow: Effect.Effect<void> = fs.remove(opts.stageDir, { recursive: true, force: true }).pipe(
      Effect.orElseSucceed(() => false),
      Effect.andThen(releaseLocalLockIfOwned(opts.lockPath, opts.runId)),
      Effect.asVoid,
      // oxlint-disable-next-line rules/no-effect-provide -- Signal handler closure captures active FileSystem service.
      Effect.provideService(FileSystem.FileSystem, fs),
      // oxlint-disable-next-line rules/no-effect-provide -- Signal handler closure captures active Path service.
      Effect.provideService(Path.Path, pathSvc),
    )
    const unregister = registerSignalCleanup(cleanupNow)
    const ensureDone = Effect.andThen(cleanupNow, Effect.sync(unregister))
    yield* fs.makeDirectory(opts.stageDir, { recursive: true }).pipe(
      Effect.tapError(() => cleanupNow),
      Effect.mapError(
        (cause) => new BenchmarkError({ message: `Failed to mkdir ${opts.stageDir}: ${formatCause(cause)}` }),
      ),
    )
    const result = yield* body.pipe(Effect.ensuring(ensureDone))
    const cleanup = yield* verifyLocalCleanup({
      tmpRoot: opts.tmpRoot,
      stageDir: opts.stageDir,
      lockPath: opts.lockPath,
    })
    return { result, cleanup }
  })

export const shQuote = (value: string): string => `'${value.replaceAll("'", globalThis.String.raw`'\''`)}'`

const buildRemoteLockBlock = (): string[] => [
  'START_TS=$(date +%s)',
  'while ! mkdir "$LOCK_PATH" 2>/dev/null; do',
  '  EXISTING_PID=""',
  '  if [ -f "$LOCK_PATH/pid" ]; then EXISTING_PID=$(tr -d "[:space:]" < "$LOCK_PATH/pid" || true); fi',
  '  case "$EXISTING_PID" in',
  '    ""|*[!0-9]*) echo "Lock $LOCK_PATH exists with unknown owner format" >&2 ;;',
  '    *)',
  '      if ! kill -0 "$EXISTING_PID" 2>/dev/null && [ -f "$LOCK_PATH/owner.json" ] && grep -F "run_id" "$LOCK_PATH/owner.json" >/dev/null 2>&1; then',
  '        rm -rf "$LOCK_PATH"',
  '        continue',
  '      fi',
  '      echo "Lock $LOCK_PATH held by active pid=$EXISTING_PID" >&2 ;;',
  '  esac',
  '  NOW_TS=$(date +%s)',
  '  if [ "$WAIT_LOCK" != "1" ] || [ $((NOW_TS - START_TS)) -ge "$MAX_WAIT_SEC" ]; then exit 75; fi',
  '  sleep "$POLL_SEC"',
  'done',
  'LOCK_HELD=1',
  globalThis.String.raw`printf "%s\n" "$$" > "$LOCK_PATH/pid"`,
  'STARTED_AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)',
  globalThis.String
    .raw`printf '{"run_id":"%s","pid":%s,"host":"%s","started_at":"%s"}\n' "$RUN_ID" "$$" "$(hostname)" "$STARTED_AT" > "$LOCK_PATH/owner.json"`,
]

const buildWorkerArgs = (opts: RemoteShellOptions): string[] => {
  const args = [
    'scripts/run-pipeline.ts',
    '--local-worker',
    '--work-dir',
    '$STAGE_DIR/work',
    '--raw-out',
    '$STAGE_DIR/raw-report.json',
    '--suites',
    shQuote(opts.suites.join(',')),
    '--rounds',
    `${opts.rounds}`,
    '--warmup',
    `${opts.warmup}`,
  ]
  if (Predicate.isString(opts.tkyBin) && String.isNonEmpty(opts.tkyBin)) {
    args.push('--tky-bin', shQuote(opts.tkyBin))
  }
  if (Predicate.isString(opts.tkyCommit) && String.isNonEmpty(opts.tkyCommit)) {
    args.push('--tky-commit', shQuote(opts.tkyCommit))
  }
  if (Predicate.isString(opts.bloodBin) && String.isNonEmpty(opts.bloodBin)) {
    args.push('--blood-bin', shQuote(opts.bloodBin))
  }
  return args
}

export const buildRemoteShellCommand = (opts: RemoteShellOptions): string => {
  const waitFlag = opts.waitLock ? '1' : '0'
  const pollSec = Math.max(1, Math.ceil(opts.lockPollMs / MS_PER_SECOND))
  const maxWaitSec = Math.max(pollSec, Math.ceil(opts.maxWaitMs / MS_PER_SECOND))
  const workerArgs = buildWorkerArgs(opts)
  return [
    'set -eu',
    'export PATH="$HOME/.moon/bin:$HOME/.local/bin:$HOME/.cargo/bin:/etc/profiles/per-user/$(id -un)/bin:/run/current-system/sw/bin:$PATH"',
    `RUN_ID=${shQuote(opts.runId)}`,
    `STAGE_DIR=${shQuote(opts.stageDir)}`,
    `LOCK_PATH=${shQuote(opts.lockPath)}`,
    `WAIT_LOCK=${waitFlag}`,
    `POLL_SEC=${pollSec}`,
    `MAX_WAIT_SEC=${maxWaitSec}`,
    'LOCK_HELD=0',
    'CHILD_PID=""',
    'CLEANED=0',
    'cleanup() {',
    '  if [ "$CLEANED" = "1" ]; then return; fi',
    '  CLEANED=1',
    '  if [ -n "$CHILD_PID" ]; then kill -TERM "$CHILD_PID" 2>/dev/null || true; wait "$CHILD_PID" 2>/dev/null || true; fi',
    '  rm -rf "$STAGE_DIR"',
    '  if [ "$LOCK_HELD" = "1" ] && [ -f "$LOCK_PATH/owner.json" ] && grep -F "$RUN_ID" "$LOCK_PATH/owner.json" >/dev/null 2>&1; then rm -rf "$LOCK_PATH"; fi',
    '}',
    'trap cleanup EXIT',
    "trap 'cleanup; exit 130' INT",
    "trap 'cleanup; exit 143' TERM",
    "trap 'cleanup; exit 129' HUP",
    ...buildRemoteLockBlock(),
    'OWN_BASE=$(basename "$STAGE_DIR")',
    'while true; do',
    '  CONFLICTS=""',
    '  for entry in /tmp/tky-bench-*; do',
    '    [ -e "$entry" ] || continue',
    '    base=$(basename "$entry")',
    '    if [ "$base" != "$OWN_BASE" ]; then CONFLICTS="$CONFLICTS $base"; fi',
    '  done',
    '  if [ -z "$CONFLICTS" ]; then break; fi',
    '  echo "Waiting for conflicting tmp dirs:$CONFLICTS" >&2',
    '  NOW_TS=$(date +%s)',
    '  if [ "$WAIT_LOCK" != "1" ] || [ $((NOW_TS - START_TS)) -ge "$MAX_WAIT_SEC" ]; then exit 76; fi',
    '  sleep "$POLL_SEC"',
    'done',
    'mkdir -p "$STAGE_DIR/repo" "$STAGE_DIR/work"',
    'tar -xzf - -C "$STAGE_DIR/repo"',
    'cd "$STAGE_DIR/repo"',
    'pnpm install --frozen-lockfile --prod --prefer-offline >&2',
    `node ${workerArgs.join(' ')} >&2 &`,
    'CHILD_PID=$!',
    'wait "$CHILD_PID"',
    'CHILD_PID=""',
    globalThis.String.raw`printf '\n${REMOTE_JSON_BEGIN_MARKER}\n'`,
    'cat "$STAGE_DIR/raw-report.json"',
    globalThis.String.raw`printf '\n${REMOTE_JSON_END_MARKER}\n'`,
  ].join('\n')
}

export const verifyRemoteCleanup = Effect.fn('pipeline.lock.verifyRemote')(function* (opts: {
  sshHost: string
  stageDir: string
  lockPath: string
}) {
  const echoProcs = ['echo "RESIDUAL_PROCS=$', '{PROCS:-0}"'].join('')
  const probeScript = [
    'set -u',
    `STAGE_DIR=${shQuote(opts.stageDir)}`,
    `LOCK_PATH=${shQuote(opts.lockPath)}`,
    'if [ -e "$STAGE_DIR" ]; then echo "STAGE_EXISTS=1"; else echo "STAGE_EXISTS=0"; fi',
    'if [ -e "$LOCK_PATH" ]; then echo "LOCK_EXISTS=1"; else echo "LOCK_EXISTS=0"; fi',
    'for entry in /tmp/tky-bench-*; do',
    '  [ -e "$entry" ] || continue',
    '  echo "TMP_ENTRY=$(basename "$entry")"',
    'done',
    'PROCS=$(ps -eo pid,args | grep -F "$STAGE_DIR" | grep -v "grep" | grep -v "STAGE_DIR=" | wc -l | tr -d "[:space:]")',
    echoProcs,
  ].join('\n')
  const res = yield* runTimed('ssh', ['-o', 'BatchMode=yes', opts.sshHost, 'sh', '-c', shQuote(probeScript)], {
    untimed: true,
  }).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: `Remote cleanup check failed: ${formatCause(cause)}` })),
  )
  const lines = res.stdout.split(/\r?\n/u)
  const stageExists = lines.includes('STAGE_EXISTS=1')
  const lockExists = lines.includes('LOCK_EXISTS=1')
  const tmpEntries = Array.filter(lines, (line) => line.startsWith('TMP_ENTRY=')).map((line) =>
    line.slice('TMP_ENTRY='.length).trim(),
  )
  const procsLine = Array.findFirst(lines, (line) => line.startsWith('RESIDUAL_PROCS='))
  const residualRaw = Option.isSome(procsLine) ? procsLine.value.slice('RESIDUAL_PROCS='.length).trim() : '0'
  const residualProcesses = parseNumericPid(residualRaw) ?? (residualRaw === '0' ? 0 : 1)
  const verification: CleanupVerification = {
    staging_dir: opts.stageDir,
    lock_path: opts.lockPath,
    staging_removed: !stageExists,
    tmp_tky_bench_entries: tmpEntries,
    residual_processes: residualProcesses,
    lock_released: !lockExists,
    cleanup_verified: !stageExists && Array.isReadonlyArrayEmpty(tmpEntries) && !lockExists && residualProcesses === 0,
  }
  return verification
})
