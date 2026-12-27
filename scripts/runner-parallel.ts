import { Array, Console, Effect, FileSystem, Path, Predicate } from 'effect'

import { round2 } from './exec.ts'
import type { ParticipantSpec, RunnerContext } from './runner-context.ts'
import {
  buildBloodNativeTarget,
  buildGoTarget,
  buildRustTarget,
  buildTkyTarget,
  measureArtifact,
  measureGoSize,
  runWorkloadAbba,
} from './runner-context.ts'
import { describeCauseLeaf } from './runner-lang-builders.ts'
import type { ArtifactSize, ScalingResult, TargetKind } from './schema.ts'

const THREAD_ONE = 1
const THREAD_TWO = 2
const THREAD_FOUR = 4
const THREAD_EIGHT = 8
const THREAD_COUNTS = [THREAD_ONE, THREAD_TWO, THREAD_FOUR, THREAD_EIGHT]
const MIN_8T_SPEEDUP_OK = 1.5

type ScalingTarget = 'tky-native' | 'rust-native' | 'go-native' | 'blood-native'

interface NativePeer {
  target: TargetKind
  binPath: string
  size: ArtifactSize
  compileMs: number
}

const buildOptionalGoParallel = Effect.fn('suite.parallel.buildGo')(function* (ctx: RunnerContext, outDir: string) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(ctx.tools.go)) {
    const missing: NativePeer | undefined = undefined
    return missing
  }
  const goDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-parallel', 'fibers', 'go')
  const goBin = pathSvc.join(outDir, 'fibers_go')
  const built = yield* buildGoTarget({ ctx, projectDir: goDir, outputPath: goBin }).pipe(
    Effect.catch((error) =>
      Console.warn(`[go-native skip] suite-parallel: ${describeCauseLeaf(error)}`).pipe(Effect.as(undefined)),
    ),
  )
  if (Predicate.isNullish(built)) {
    const missing: NativePeer | undefined = undefined
    return missing
  }
  const size = yield* measureGoSize({ ctx, projectDir: goDir, strippedPath: goBin })
  const peer: NativePeer | undefined = { target: 'go-native', binPath: goBin, size, compileMs: built.wallMs }
  return peer
})

const buildOptionalBloodParallel = Effect.fn('suite.parallel.buildBlood')(function* (
  ctx: RunnerContext,
  outDir: string,
) {
  const pathSvc = yield* Path.Path
  if (Predicate.isNullish(ctx.tools.blood)) {
    const missing: NativePeer | undefined = undefined
    return missing
  }
  const bloodDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-parallel', 'fibers', 'blood')
  const bloodBin = pathSvc.join(outDir, 'fibers_blood')
  const built = yield* buildBloodNativeTarget({ ctx, projectDir: bloodDir, outputPath: bloodBin }).pipe(
    Effect.catch((error) =>
      Console.warn(`[blood-native skip] suite-parallel: ${describeCauseLeaf(error)}`).pipe(Effect.as(undefined)),
    ),
  )
  if (Predicate.isNullish(built)) {
    const missing: NativePeer | undefined = undefined
    return missing
  }
  const size = yield* measureArtifact({ ctx, path: bloodBin, isWasm: false })
  const peer: NativePeer | undefined = { target: 'blood-native', binPath: bloodBin, size, compileMs: built.wallMs }
  return peer
})

const measureScalingForTarget = Effect.fn('suite.parallel.scale')(function* (opts: {
  ctx: RunnerContext
  target: ScalingTarget
  cmd: string
  argsFor: (threads: number) => string[]
  envFor?: (threads: number) => Record<string, string | undefined> | undefined
}) {
  const byThread = new Map<number, number>()
  yield* Effect.forEach(THREAD_COUNTS, (threads) =>
    Effect.gen(function* () {
      const results = yield* runWorkloadAbba({
        ctx: opts.ctx,
        suite: 'suite-parallel',
        workload: 'work_stealing_scale',
        specs: [
          {
            target: opts.target,
            cmd: opts.cmd,
            args: opts.argsFor(threads),
            cwd: opts.ctx.tools.repoRoot,
            env: opts.envFor ? opts.envFor(threads) : undefined,
            checksumKey: 'work_stealing_scale',
            checkLeak: opts.target === 'tky-native',
          },
        ],
      })
      byThread.set(threads, results[0]?.median_ms ?? 0)
    }),
  )
  const t1 = byThread.get(THREAD_ONE) ?? 0
  const t8 = byThread.get(THREAD_EIGHT) ?? 0
  const speedup = t8 > 0 ? round2(t1 / t8) : 0
  const row: ScalingResult = {
    suite: 'suite-parallel',
    workload: 'work_stealing_scale',
    target: opts.target,
    threads_1_ms: t1,
    threads_2_ms: byThread.get(THREAD_TWO) ?? 0,
    threads_4_ms: byThread.get(THREAD_FOUR) ?? 0,
    threads_8_ms: t8,
    speedup_8t: speedup,
    scaling_break: speedup < MIN_8T_SPEEDUP_OK,
  }
  return row
})

interface ParallelModeSpec {
  id: string
  arg: string
  threads?: boolean | undefined
}

interface ParallelPeers {
  tky: NativePeer
  rust: NativePeer
  go: NativePeer | undefined
  blood: NativePeer | undefined
  jsEntry: string | undefined
}

const buildModeSpecs = (opts: {
  ctx: RunnerContext
  peers: ParallelPeers
  mode: ParallelModeSpec
}): ParticipantSpec[] => {
  const specs: ParticipantSpec[] = [
    {
      target: opts.peers.tky.target,
      cmd: opts.peers.tky.binPath,
      args: [opts.mode.arg],
      cwd: opts.ctx.tools.repoRoot,
      env: opts.mode.threads === true ? { TKY_WORKERS: `${THREAD_EIGHT}` } : undefined,
      size: opts.peers.tky.size,
      compileMs: opts.peers.tky.compileMs,
      checksumKey: opts.mode.id,
      checkLeak: true,
    },
    {
      target: opts.peers.rust.target,
      cmd: opts.peers.rust.binPath,
      args: opts.mode.threads === true ? [opts.mode.arg, `${THREAD_EIGHT}`] : [opts.mode.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.peers.rust.size,
      compileMs: opts.peers.rust.compileMs,
      checksumKey: opts.mode.id,
    },
  ]
  if (Predicate.isNotNullish(opts.peers.go)) {
    specs.push({
      target: opts.peers.go.target,
      cmd: opts.peers.go.binPath,
      args: opts.mode.threads === true ? [opts.mode.arg, `${THREAD_EIGHT}`] : [opts.mode.arg],
      cwd: opts.ctx.tools.repoRoot,
      size: opts.peers.go.size,
      compileMs: opts.peers.go.compileMs,
      checksumKey: opts.mode.id,
    })
  }
  if (Predicate.isNotNullish(opts.peers.blood)) {
    specs.push({
      target: opts.peers.blood.target,
      cmd: opts.peers.blood.binPath,
      args: [opts.mode.arg],
      cwd: opts.ctx.tools.repoRoot,
      env: opts.mode.threads === true ? { BLOOD_THREADS: `${THREAD_EIGHT}` } : undefined,
      size: opts.peers.blood.size,
      compileMs: opts.peers.blood.compileMs,
      checksumKey: opts.mode.id,
    })
  }
  if (opts.mode.id === 'rpc_pubsub' && Predicate.isString(opts.peers.jsEntry)) {
    specs.push({
      target: 'js-node',
      cmd: opts.ctx.tools.node,
      args: [opts.peers.jsEntry, opts.mode.arg],
      cwd: opts.ctx.tools.repoRoot,
      checksumKey: opts.mode.id,
    })
  }
  return specs
}

const collectScalingRows = Effect.fn('suite.parallel.collectScaling')(function* (
  ctx: RunnerContext,
  peers: ParallelPeers,
) {
  const scaling: ScalingResult[] = [
    yield* measureScalingForTarget({
      ctx,
      target: 'tky-native',
      cmd: peers.tky.binPath,
      argsFor: () => ['scale'],
      envFor: (threads) => ({ TKY_WORKERS: `${threads}` }),
    }),
    yield* measureScalingForTarget({
      ctx,
      target: 'rust-native',
      cmd: peers.rust.binPath,
      argsFor: (threads) => ['scale', `${threads}`],
    }),
  ]
  if (Predicate.isNotNullish(peers.go)) {
    scaling.push(
      yield* measureScalingForTarget({
        ctx,
        target: 'go-native',
        cmd: peers.go.binPath,
        argsFor: (threads) => ['scale', `${threads}`],
      }),
    )
  }
  if (Predicate.isNotNullish(peers.blood)) {
    scaling.push(
      yield* measureScalingForTarget({
        ctx,
        target: 'blood-native',
        cmd: peers.blood.binPath,
        argsFor: () => ['scale'],
        envFor: (threads) => ({ BLOOD_THREADS: `${threads}` }),
      }),
    )
  }
  return scaling
})

export const runSuiteParallel = Effect.fn('suite.parallel')(function* (ctx: RunnerContext) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const outDir = pathSvc.join(ctx.workDir, 'parallel')
  const tkyDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-parallel', 'fibers', 'tky')
  const rustDir = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-parallel', 'fibers', 'rust')
  const jsCandidate = pathSvc.join(ctx.tools.repoRoot, 'suites', 'suite-parallel', 'fibers', 'js', 'main.js')
  const hasJs = yield* fs.exists(jsCandidate).pipe(Effect.orElseSucceed(() => false))

  const tkyBin = pathSvc.join(outDir, 'fibers_tky')
  const tkyBuild = yield* buildTkyTarget({ ctx, projectDir: tkyDir, target: 'native', outputPath: tkyBin })
  const tkySize = yield* measureArtifact({ ctx, path: tkyBin, isWasm: false })

  const rustBuild = yield* buildRustTarget({ ctx, crateDir: rustDir })
  const rustBin = pathSvc.join(rustDir, 'target', 'release', 'suite-parallel-rust')
  const rustSize = yield* measureArtifact({ ctx, path: rustBin, isWasm: false })

  const goPeer = yield* buildOptionalGoParallel(ctx, outDir)
  const bloodPeer = yield* buildOptionalBloodParallel(ctx, outDir)
  const peers: ParallelPeers = {
    tky: { target: 'tky-native', binPath: tkyBin, size: tkySize, compileMs: tkyBuild.wallMs },
    rust: { target: 'rust-native', binPath: rustBin, size: rustSize, compileMs: rustBuild.wallMs },
    go: goPeer,
    blood: bloodPeer,
    jsEntry: hasJs ? jsCandidate : undefined,
  }

  const modes: ParallelModeSpec[] = [
    { id: 'fiber_spawn_join', arg: 'fiber', threads: true },
    { id: 'parallel_map_chunked', arg: 'parmap' },
    { id: 'work_stealing_scale', arg: 'scale', threads: true },
    { id: 'rpc_pubsub', arg: 'pubsub' },
  ]
  const rows = yield* Effect.forEach(modes, (mode) =>
    runWorkloadAbba({
      ctx,
      suite: 'suite-parallel',
      workload: mode.id,
      specs: buildModeSpecs({ ctx, peers, mode }),
    }),
  )
  const scaling = yield* collectScalingRows(ctx, peers)
  return { workloads: Array.flatten(rows), scaling }
})
