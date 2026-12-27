// oxlint-disable-next-line rules/no-node-imports -- Streaming tar-to-ssh pipeline uses node:child_process spawn.
import { spawn } from 'node:child_process'

import { Effect, FileSystem, Option, Path, String } from 'effect'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import {
  buildRemoteShellCommand,
  DEFAULT_MAX_WAIT_MS,
  DEFAULT_TMP_ROOT,
  REMOTE_JSON_BEGIN_MARKER,
  REMOTE_JSON_END_MARKER,
  shQuote,
  verifyRemoteCleanup,
  withLocalIsolation,
} from './pipeline-lock.ts'
import { decodeV2ReportJson } from './report-io.ts'
import type { CleanupVerification, SuiteId } from './schema.ts'

const NOT_FOUND = -1
const ERR_TAIL_CHARS = 512
const STAGE_ENTRIES = [
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.json',
  'blood',
  'scripts',
  'suites',
]
const TAR_EXCLUDES = [
  '--exclude=node_modules',
  '--exclude=target',
  '--exclude=_build',
  '--exclude=dist',
  '--exclude=.git',
  '--exclude=.blood',
  '--exclude=workspaces',
  '--exclude=workspaces_large',
  '--exclude=_generated',
]

export interface PipelineExecOptions {
  repoRoot: string
  runId: string
  stageDir: string
  lockPath: string
  suites: SuiteId[]
  rounds: number
  warmup: number
  waitLock: boolean
  lockPollMs: number
  tkyBin: Option.Option<string>
  tkyCommit: Option.Option<string>
  bloodBin: Option.Option<string>
  benchCommit: string
}

export const readLocalGitHead = Effect.fn('pipeline.exec.readLocalGitHead')(function* (repoRoot: string) {
  return yield* Effect.callback<string>((resume) => {
    const child = spawn('git', ['-C', repoRoot, 'rev-parse', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] })
    const chunks: Buffer[] = []
    child.stdout.on('data', (chunk: Buffer) => {
      chunks.push(chunk)
    })
    child.on('error', () => {
      resume(Effect.succeed('unknown'))
    })
    child.on('close', (code) => {
      const text = Buffer.concat(chunks).toString('utf8').trim()
      resume(Effect.succeed(code === 0 && String.isNonEmpty(text) ? text : 'unknown'))
    })
  })
})

const extractRemoteJsonPayload = (stdout: string): Effect.Effect<string, BenchmarkError> => {
  const beginIdx = stdout.indexOf(REMOTE_JSON_BEGIN_MARKER)
  const endIdx = stdout.indexOf(REMOTE_JSON_END_MARKER)
  if (beginIdx === NOT_FOUND || endIdx <= beginIdx) {
    return Effect.fail(new BenchmarkError({ message: 'Remote pipeline finished without JSON markers in stdout' }))
  }
  const payload = stdout.slice(beginIdx + REMOTE_JSON_BEGIN_MARKER.length, endIdx).trim()
  if (String.isEmpty(payload)) {
    return Effect.fail(new BenchmarkError({ message: 'Remote pipeline emitted empty JSON payload' }))
  }
  return Effect.succeed(payload)
}

const spawnTarOverSsh = (opts: {
  repoRoot: string
  sshHost: string
  remoteScript: string
}): Effect.Effect<{ stdout: string; stderr: string; exitCode: number }, BenchmarkError> =>
  Effect.callback<{ stdout: string; stderr: string; exitCode: number }, BenchmarkError>((resume) => {
    const macFlags = process.platform === 'darwin' ? ['--no-xattrs', '--no-mac-metadata'] : []
    const tar = spawn('tar', [...macFlags, '-czf', '-', ...TAR_EXCLUDES, ...STAGE_ENTRIES], {
      cwd: opts.repoRoot,
      // oxlint-disable-next-line node/no-process-env -- COPYFILE_DISABLE prevents macOS AppleDouble files in archive.
      env: { ...process.env, COPYFILE_DISABLE: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const ssh = spawn('ssh', ['-o', 'BatchMode=yes', opts.sshHost, 'sh', '-c', shQuote(opts.remoteScript)], {
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    tar.stdout.pipe(ssh.stdin)
    const stdoutChunks: Buffer[] = []
    const stderrChunks: Buffer[] = []
    ssh.stdout.on('data', (chunk: Buffer) => {
      stdoutChunks.push(chunk)
    })
    ssh.stderr.on('data', (chunk: Buffer) => {
      stderrChunks.push(chunk)
      process.stderr.write(chunk)
    })
    tar.stderr.on('data', (chunk: Buffer) => {
      process.stderr.write(chunk)
    })
    const forwardSignal = (): void => {
      ssh.kill('SIGTERM')
      tar.kill('SIGTERM')
    }
    const clearSignals = (): void => {
      process.removeListener('SIGINT', forwardSignal)
      process.removeListener('SIGTERM', forwardSignal)
    }
    process.once('SIGINT', forwardSignal)
    process.once('SIGTERM', forwardSignal)
    ssh.on('error', (error) => {
      clearSignals()
      resume(Effect.fail(new BenchmarkError({ message: `SSH spawn failed: ${error.message}` })))
    })
    ssh.on('close', (code) => {
      clearSignals()
      tar.kill('SIGTERM')
      resume(
        Effect.succeed({
          stdout: Buffer.concat(stdoutChunks).toString('utf8'),
          stderr: Buffer.concat(stderrChunks).toString('utf8'),
          exitCode: code ?? 1,
        }),
      )
    })
  })

export const runRemoteSshPipeline = Effect.fn('pipeline.exec.runRemoteSsh')(function* (
  opts: PipelineExecOptions & { sshHost: string },
) {
  const remoteScript = buildRemoteShellCommand({
    runId: opts.runId,
    stageDir: opts.stageDir,
    lockPath: opts.lockPath,
    suites: opts.suites,
    rounds: opts.rounds,
    warmup: opts.warmup,
    waitLock: opts.waitLock,
    lockPollMs: opts.lockPollMs,
    maxWaitMs: DEFAULT_MAX_WAIT_MS,
    tkyBin: Option.getOrUndefined(opts.tkyBin),
    tkyCommit: Option.getOrUndefined(opts.tkyCommit),
    bloodBin: Option.getOrUndefined(opts.bloodBin),
  }).replace(
    'scripts/run-pipeline.ts --local-worker',
    `scripts/run-pipeline.ts --local-worker --bench-commit ${shQuote(opts.benchCommit)}`,
  )
  const sshOutcome = yield* spawnTarOverSsh({ repoRoot: opts.repoRoot, sshHost: opts.sshHost, remoteScript })
  const cleanup = yield* verifyRemoteCleanup({
    sshHost: opts.sshHost,
    stageDir: opts.stageDir,
    lockPath: opts.lockPath,
  }).pipe(
    Effect.orElseSucceed((): CleanupVerification => ({
      staging_dir: opts.stageDir,
      lock_path: opts.lockPath,
      staging_removed: false,
      tmp_tky_bench_entries: ['verification-failed'],
      residual_processes: 1,
      lock_released: false,
      cleanup_verified: false,
    })),
  )
  if (sshOutcome.exitCode !== 0) {
    return yield* new BenchmarkError({
      message: `Remote SSH pipeline failed (exit ${sshOutcome.exitCode}, cleanupVerified=${cleanup.cleanup_verified}): ${sshOutcome.stderr.slice(-ERR_TAIL_CHARS)}`,
    })
  }
  const rawJson = yield* extractRemoteJsonPayload(sshOutcome.stdout)
  const rawReport = yield* decodeV2ReportJson(rawJson).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: `Invalid remote JSON report: ${formatCause(cause)}` })),
  )
  return { rawReport, cleanup }
})

const copyStageForLocalRun = Effect.fn('pipeline.exec.copyStageLocal')(function* (
  repoRoot: string,
  stageRepoDir: string,
) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs
    .makeDirectory(stageRepoDir, { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir failed: ${formatCause(cause)}` })))
  yield* Effect.forEach(STAGE_ENTRIES, (entry) =>
    Effect.gen(function* () {
      const src = pathSvc.join(repoRoot, entry)
      const dst = pathSvc.join(stageRepoDir, entry)
      if (yield* fs.exists(src).pipe(Effect.orElseSucceed(() => false))) {
        yield* fs
          .copy(src, dst, { overwrite: true })
          .pipe(
            Effect.mapError((cause) => new BenchmarkError({ message: `copy ${entry} failed: ${formatCause(cause)}` })),
          )
      }
    }),
  )
  const nodeModulesSrc = pathSvc.join(repoRoot, 'node_modules')
  const nodeModulesDst = pathSvc.join(stageRepoDir, 'node_modules')
  if (yield* fs.exists(nodeModulesSrc).pipe(Effect.orElseSucceed(() => false))) {
    yield* fs
      .symlink(nodeModulesSrc, nodeModulesDst)
      .pipe(
        Effect.mapError(
          (cause) => new BenchmarkError({ message: `symlink node_modules failed: ${formatCause(cause)}` }),
        ),
      )
  }
})

export const runLocalPipeline = Effect.fn('pipeline.exec.runLocal')(function* (opts: PipelineExecOptions) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  return yield* withLocalIsolation(
    {
      tmpRoot: DEFAULT_TMP_ROOT,
      stageDir: opts.stageDir,
      lockPath: opts.lockPath,
      runId: opts.runId,
      suites: opts.suites,
      wait: opts.waitLock,
      pollMs: opts.lockPollMs,
      maxWaitMs: DEFAULT_MAX_WAIT_MS,
    },
    Effect.gen(function* () {
      const stageRepoDir = pathSvc.join(opts.stageDir, 'repo')
      const workDir = pathSvc.join(opts.stageDir, 'work')
      const rawOut = pathSvc.join(opts.stageDir, 'raw-report.json')
      yield* copyStageForLocalRun(opts.repoRoot, stageRepoDir)
      const args = [
        'scripts/run-pipeline.ts',
        '--local-worker',
        '--work-dir',
        workDir,
        '--raw-out',
        rawOut,
        '--suites',
        opts.suites.join(','),
        '--rounds',
        `${opts.rounds}`,
        '--warmup',
        `${opts.warmup}`,
        '--bench-commit',
        opts.benchCommit,
      ]
      if (Option.isSome(opts.tkyBin)) {
        args.push('--tky-bin', opts.tkyBin.value)
      }
      if (Option.isSome(opts.tkyCommit)) {
        args.push('--tky-commit', opts.tkyCommit.value)
      }
      if (Option.isSome(opts.bloodBin)) {
        args.push('--blood-bin', opts.bloodBin.value)
      }
      const workerExit = yield* Effect.callback<number, BenchmarkError>((resume) => {
        const child = spawn(process.execPath, args, { cwd: stageRepoDir, stdio: ['ignore', 'inherit', 'inherit'] })
        child.on('error', (error) => {
          resume(Effect.fail(new BenchmarkError({ message: `Local worker spawn failed: ${error.message}` })))
        })
        child.on('close', (code) => {
          resume(Effect.succeed(code ?? 1))
        })
      })
      if (workerExit !== 0) {
        return yield* new BenchmarkError({ message: `Local worker failed with exit ${workerExit}` })
      }
      const rawJson = yield* fs
        .readFileString(rawOut)
        .pipe(
          Effect.mapError(
            (cause) => new BenchmarkError({ message: `Failed to read ${rawOut}: ${formatCause(cause)}` }),
          ),
        )
      return yield* decodeV2ReportJson(rawJson).pipe(
        Effect.mapError((cause) => new BenchmarkError({ message: `Invalid local worker JSON: ${formatCause(cause)}` })),
      )
    }),
  ).pipe(Effect.map(({ result, cleanup }) => ({ rawReport: result, cleanup })))
})
