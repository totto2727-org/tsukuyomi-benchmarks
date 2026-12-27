// oxlint-disable-next-line rules/no-node-imports -- Standard Node assertion library for node:test suite.
import assert from 'node:assert/strict'
// oxlint-disable-next-line rules/no-node-imports -- Host tmpdir helper for isolated lock tests.
import os from 'node:os'
// oxlint-disable-next-line rules/no-node-imports -- Standard Node test runner.
import { describe, it } from 'node:test'

import { NodeServices } from '@effect/platform-node'
import { Effect, FileSystem, Path } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import { evaluatePipelineGates, mergeFairnessAudits } from './pipeline-gates.ts'
import { acquireLocalLock, buildRemoteShellCommand, withLocalIsolation } from './pipeline-lock.ts'
import { renderSingleRunReport } from './pipeline-report.ts'
import { decodeAnyReportJson } from './report-io.ts'
import type { BenchmarkV2Report, FairnessAudit, WorkloadResult } from './schema.ts'
import { measureWasmSize } from './size-metrics.ts'

const MS_TEN = 10
const MS_HUNDRED = 100
const SIZE_SMALL = 100
const SIZE_LARGE = 1000
const SHORT_WAIT_MS = 50
const STALE_PID = 999_999
const LEAK_COUNT = 2
const LOCK_POLL_TEST_MS = 10
const WASM_MAGIC_A = 97
const WASM_MAGIC_S = 115
const WASM_MAGIC_M = 109
const WASM_HEADER_BYTES = [0, WASM_MAGIC_A, WASM_MAGIC_S, WASM_MAGIC_M, 1, 0, 0, 0]
const LEGACY_MS_MIN = 10
const LEGACY_MS_11 = 11
const LEGACY_MS_12 = 12
const LEGACY_MS_13 = 13
const LEGACY_MS_14 = 14

const makeWorkload = (
  overrides: Partial<WorkloadResult> & Pick<WorkloadResult, 'workload' | 'target' | 'median_ms'>,
): WorkloadResult => ({
  suite: 'suite-mono',
  min_ms: overrides.median_ms,
  p95_ms: overrides.median_ms,
  max_ms: overrides.median_ms,
  samples_ms: [overrides.median_ms],
  checksum: '123456',
  verified: true,
  live_allocations: overrides.target.startsWith('tky-') ? 0 : undefined,
  rc_leak_stderr_hits: overrides.target.startsWith('tky-') ? 0 : undefined,
  abba_order: ['tky-native', 'rust-native'],
  ...overrides,
})

const VERIFIED_AUDIT: FairnessAudit = {
  impl_alloc_copy: 'equivalent',
  api_buffering: 'equivalent',
  algorithm_equivalence: 'equivalent',
  build_opt_strip_flags: 'equivalent',
  audit_status: 'verified_fair',
  audit_note: 'Verified in test manifest.',
}

const runEffect = async <A, E>(eff: Effect.Effect<A, E, NodeServices.NodeServices>): Promise<A> =>
  // oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Test helper runs Effect programs inside node:test.
  Effect.runPromise(eff.pipe(Effect.provide(NodeServices.layer)))

const makeBaseReport = (workloads: WorkloadResult[]): BenchmarkV2Report => ({
  schema_version: '2.0.0',
  run_id: '20261227T050000Z-361bed60',
  timestamp: '2026-12-27T05:00:00.000Z',
  host: {
    hostname: 'nixos',
    cpu_model: 'AMD Ryzen 5 9600X 6-Core Processor',
    logical_cpus: 12,
    arch: 'x64',
    os: 'linux',
    kernel: '6.18.71',
    load_avg_before: '0.50, 0.40, 0.30',
  },
  tools: {
    node: 'v26.15.1',
    rustc: 'rustc 1.98.0',
    cargo: 'cargo 1.98.0',
    blood: 'blood 0.0.22',
    nsh: '0.6.0',
    tky: 'tky 0.3.0',
    tky_commit: '361bed60e3198890402b1afb3b98e569201aa42b',
    bench_commit: '6e9eebc2d622b61e303efaf55456b29672ca6977',
    wasm_opt: 'unavailable',
    wasm_tools: 'unavailable',
    wasmtime: 'unavailable',
    strip: 'GNU strip 2.46.1',
    brotli: 'unavailable',
    gzip: 'gzip 1.15',
  },
  iterations: 5,
  warmup: 1,
  compile: [],
  workloads,
  scaling: [],
  na_entries: [],
  triage: [],
  fairness_audits: Object.fromEntries([]),
  cleanupVerified: true,
  cleanup: {
    staging_dir: '/tmp/tky-bench-auto-test',
    lock_path: '/tmp/tky-nixos-bench-exclusive.lock',
    staging_removed: true,
    tmp_tky_bench_entries: [],
    residual_processes: 0,
    lock_released: true,
    cleanup_verified: true,
  },
  pipeline: {
    run_id: '20261227T050000Z-361bed60',
    mode: 'ssh',
    ssh_host: 'totto2727@192.168.10.213',
    suites: ['suite-mono'],
    single_report_path: 'results/reports/20261227T050000Z-361bed60.md',
    submitted: false,
  },
})

const testFailClosedChecksumAndRc = (): void => {
  const mismatch = evaluatePipelineGates({
    workloads: [
      makeWorkload({ workload: 'mono_aos_struct_scan', target: 'tky-native', median_ms: MS_HUNDRED, checksum: '111' }),
      makeWorkload({ workload: 'mono_aos_struct_scan', target: 'rust-native', median_ms: MS_TEN, checksum: '222' }),
    ],
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
  })
  assert.equal(mismatch.gates.checksum_passed, false)
  assert.equal(mismatch.gates.submit_allowed, false)

  const leaked = evaluatePipelineGates({
    workloads: [
      makeWorkload({
        workload: 'mono_aos_struct_scan',
        target: 'tky-native',
        median_ms: MS_HUNDRED,
        live_allocations: LEAK_COUNT,
      }),
      makeWorkload({ workload: 'mono_aos_struct_scan', target: 'rust-native', median_ms: MS_TEN }),
    ],
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
  })
  assert.equal(leaked.gates.rc_leak_passed, false)
  assert.equal(leaked.gates.submit_allowed, false)

  const leakStderr = evaluatePipelineGates({
    workloads: [
      makeWorkload({
        workload: 'mono_aos_struct_scan',
        target: 'tky-native',
        median_ms: MS_HUNDRED,
        rc_leak_stderr_hits: 1,
      }),
      makeWorkload({ workload: 'mono_aos_struct_scan', target: 'rust-native', median_ms: MS_TEN }),
    ],
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
  })
  assert.equal(leakStderr.gates.rc_leak_passed, false)
}

const testFailClosedCleanupAndFairness = (): void => {
  const dirtyCleanup = evaluatePipelineGates({
    workloads: [
      makeWorkload({ workload: 'mono_aos_struct_scan', target: 'tky-native', median_ms: MS_HUNDRED }),
      makeWorkload({ workload: 'mono_aos_struct_scan', target: 'rust-native', median_ms: MS_TEN }),
    ],
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: false,
  })
  assert.equal(dirtyCleanup.gates.cleanup_passed, false)
  assert.equal(dirtyCleanup.gates.submit_allowed, false)

  const pair = [
    makeWorkload({
      workload: 'mono_aos_struct_scan',
      target: 'tky-native',
      median_ms: MS_HUNDRED,
      size: { size_bytes_raw: SIZE_SMALL },
    }),
    makeWorkload({
      workload: 'mono_aos_struct_scan',
      target: 'rust-native',
      median_ms: MS_TEN,
      size: { size_bytes_raw: SIZE_LARGE },
    }),
  ]
  const pending = evaluatePipelineGates({
    workloads: pair,
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
  })
  assert.equal(pending.gates.fairness_pending_count, 1)
  assert.equal(pending.gates.submit_allowed, false)

  const verified = evaluatePipelineGates({
    workloads: pair,
    scaling: [],
    naEntries: [],
    audits: mergeFairnessAudits({ 'mono_aos_struct_scan:tky-native:rust-native:size_raw': VERIFIED_AUDIT }),
    cleanupVerified: true,
  })
  assert.equal(verified.gates.fairness_pending_count, 0)
  assert.equal(verified.gates.fairness_verified_count, 1)
  assert.equal(verified.gates.p0_count, 1)
  assert.equal(verified.gates.submit_allowed, true)
}

const seedLock = (opts: {
  lockPath: string
  pid: number
  runId: string
}): Effect.Effect<void, unknown, FileSystem.FileSystem | Path.Path> =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const pathSvc = yield* Path.Path
    yield* fs.makeDirectory(opts.lockPath, { recursive: true })
    yield* fs.writeFileString(pathSvc.join(opts.lockPath, 'pid'), `${opts.pid}\n`)
    yield* fs.writeFileString(
      pathSvc.join(opts.lockPath, 'owner.json'),
      `${JSON.stringify({ run_id: opts.runId, pid: opts.pid, host: 'test', started_at: '2026-12-27T00:00:00Z' })}\n`,
    )
  })

const runLockAndCleanupTest = async (): Promise<void> => {
  await runEffect(
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const pathSvc = yield* Path.Path
      const nonce = Math.round(performance.now())
      const root = pathSvc.join(os.tmpdir(), `tky-lock-test-${process.pid}-${nonce}`)
      yield* fs.makeDirectory(root, { recursive: true })
      const lockPath = pathSvc.join(root, 'exclusive.lock')
      const stageDir = pathSvc.join(root, 'tky-bench-auto-err')

      yield* seedLock({ lockPath, pid: process.pid, runId: 'other' })
      const conflict = yield* acquireLocalLock({
        lockPath,
        runId: 'mine',
        suites: ['suite-mono'],
        wait: false,
        pollMs: LOCK_POLL_TEST_MS,
        maxWaitMs: SHORT_WAIT_MS,
      }).pipe(Effect.flip)
      assert.match(conflict.message, /is held/u)

      yield* seedLock({ lockPath, pid: STALE_PID, runId: 'dead' })
      const err = yield* withLocalIsolation(
        {
          tmpRoot: root,
          stageDir,
          lockPath,
          runId: 'cleanup-run',
          suites: ['suite-mono'],
          wait: false,
          pollMs: LOCK_POLL_TEST_MS,
          maxWaitMs: SHORT_WAIT_MS,
        },
        Effect.gen(function* () {
          yield* fs.writeFileString(pathSvc.join(stageDir, 'temp.txt'), 'scratch')
          return yield* Effect.fail(new BenchmarkError({ message: 'boom' }))
        }),
      ).pipe(Effect.flip)
      assert.equal(err.message, 'boom')
      assert.equal(yield* fs.exists(stageDir), false)
      assert.equal(yield* fs.exists(lockPath), false)

      const ok = yield* withLocalIsolation(
        {
          tmpRoot: root,
          stageDir,
          lockPath,
          runId: 'clean-ok',
          suites: ['suite-mono'],
          wait: false,
          pollMs: LOCK_POLL_TEST_MS,
          maxWaitMs: SHORT_WAIT_MS,
        },
        Effect.succeed('done'),
      )
      assert.equal(ok.result, 'done')
      assert.equal(ok.cleanup.cleanup_verified, true)
      yield* fs.remove(root, { recursive: true, force: true })
    }),
  )
}

const runLegacyAdapterTest = async (): Promise<void> => {
  const legacyRaw = JSON.stringify({
    timestamp: '2026-12-21T19:23:24.573Z',
    config: { iterations: 5, warmup: 1 },
    environment: {
      node: 'v26.15.1',
      rustc: 'rustc 1.97.1',
      tky: 'tky 0.2.0',
      tky_commit: 'aa3d7904',
      platform: 'darwin arm64 27.2.0',
      cpu: 'Apple M1 Pro',
      cpu_cores: 10,
    },
    runtime: [
      {
        id: 'tsukuyomi-native-c',
        artifact_bytes: 500_000,
        workloads: {
          w1_pure_cpu: {
            min_ms: LEGACY_MS_MIN,
            median_ms: LEGACY_MS_12,
            p95_ms: LEGACY_MS_14,
            samples_ms: [LEGACY_MS_MIN, LEGACY_MS_11, LEGACY_MS_12, LEGACY_MS_13, LEGACY_MS_14],
            checksum: '999',
            verified: true,
            live_allocations: 0,
          },
        },
      },
    ],
  })
  const decoded = await runEffect(decodeAnyReportJson(legacyRaw))
  const [first] = decoded.workloads
  assert.equal(decoded.schema_version, '2.0.0')
  assert.equal(decoded.host.cpu_model, 'Apple M1 Pro')
  assert.equal(first?.target, 'tky-native')
  assert.equal(first.suite, 'suite-core')
}

const runSingleReportTest = (): void => {
  const workloads = [
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'tky-native',
      median_ms: MS_HUNDRED,
      build_profile: 'release',
      runtime: 'native',
    }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'go-native',
      median_ms: MS_TEN,
      runtime: 'native',
    }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu__dev',
      target: 'tky-native',
      median_ms: MS_HUNDRED + MS_TEN,
      build_profile: 'dev',
      runtime: 'native',
    }),
  ]
  const evaluated = evaluatePipelineGates({
    workloads,
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
  })
  const report: BenchmarkV2Report = {
    ...makeBaseReport(workloads),
    compile: [
      {
        workload: 'minimal_hello',
        target: 'tky-native',
        cold_release_ms: MS_HUNDRED,
        cold_dev_ms: MS_TEN,
        warm_leaf_dev_ms: MS_TEN,
        verified: true,
      },
    ],
    cli_commands: [
      {
        workload: 'minimal_hello',
        command: 'check',
        target: 'tky-native',
        invocation: 'tky check',
        cold_ms: MS_HUNDRED,
        warm_ms: MS_TEN,
        verified: true,
      },
    ],
    triage: evaluated.triage,
    gates: evaluated.gates,
  }
  const md = renderSingleRunReport({ report, checksumRows: evaluated.checksum.rows })
  assert.match(md, /Checksum & Perceus RC Leak Proof/u)
  assert.match(md, /Staging & Cleanup Proof/u)
  assert.match(md, /Runtime & Competitor Ratios/u)
  assert.match(md, /Binary & Wasm Artifact Sizes/u)
  assert.match(md, /Basic CLI Commands \(fmt \/ check \/ test \/ prove\)/u)
  assert.match(md, /Representative --dev vs --release Runtime Overhead/u)
  assert.match(md, /Cold Dev ms/u)
  assert.match(md, /`tky\/go`/u)
  assert.match(md, /`tky\/js`/u)
  assert.equal(md.includes('Key Improvements'), false)
  assert.equal(md.includes('Added Workloads'), false)
}

const testAllowTkyCrashGate = (): void => {
  const workloads = [
    makeWorkload({
      suite: 'suite-std',
      workload: 'crypto_compress',
      target: 'tky-native',
      median_ms: 0,
      checksum: 'CRASH: SIGSEGV',
      verified: false,
      live_allocations: undefined,
      rc_leak_stderr_hits: undefined,
    }),
    makeWorkload({
      suite: 'suite-std',
      workload: 'crypto_compress',
      target: 'rust-native',
      median_ms: MS_TEN,
      checksum: '899434236512',
    }),
  ]
  const denied = evaluatePipelineGates({
    workloads,
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
  })
  assert.equal(denied.gates.checksum_passed, false)
  assert.equal(denied.gates.rc_leak_passed, false)
  assert.equal(denied.gates.submit_allowed, false)

  const allowed = evaluatePipelineGates({
    workloads,
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
    allowedTkyCrashes: ['suite-std/crypto_compress'],
  })
  assert.equal(allowed.gates.checksum_passed, true)
  assert.equal(allowed.gates.rc_leak_passed, true)
  assert.equal(allowed.gates.p0_critical_10x_count, 1)
  assert.equal(allowed.gates.submit_allowed, true)
}

const testAllowTkyBugGate = (): void => {
  const workloads = [
    makeWorkload({
      suite: 'suite-mono',
      workload: 'mono_generic_hof_pipeline',
      target: 'tky-wasm-cm',
      median_ms: MS_HUNDRED,
      checksum: '118723161535',
      verified: false,
      live_allocations: undefined,
      rc_leak_stderr_hits: undefined,
    }),
    makeWorkload({
      suite: 'suite-mono',
      workload: 'mono_generic_hof_pipeline',
      target: 'rust-native',
      median_ms: MS_TEN,
      checksum: '960118124459',
    }),
  ]
  const denied = evaluatePipelineGates({
    workloads,
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
  })
  assert.equal(denied.gates.checksum_passed, false)
  assert.equal(denied.gates.submit_allowed, false)

  const allowed = evaluatePipelineGates({
    workloads,
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
    allowedTkyBugs: ['suite-mono/mono_generic_hof_pipeline/tky-wasm-cm'],
  })
  assert.equal(allowed.gates.checksum_passed, true)
  assert.equal(allowed.gates.p0_critical_10x_count, 1)
  assert.equal(
    allowed.triage.some(
      (item) =>
        item.severity === 'P0' &&
        item.critical_10x &&
        item.reason.includes('CRITICAL CHECKSUM MISMATCH: got 118723161535'),
    ),
    true,
  )
  assert.equal(allowed.gates.submit_allowed, true)

  const compBypassAttempt = evaluatePipelineGates({
    workloads: [
      makeWorkload({
        suite: 'suite-mono',
        workload: 'mono_generic_hof_pipeline',
        target: 'tky-native',
        median_ms: MS_TEN,
        checksum: '960118124459',
      }),
      makeWorkload({
        suite: 'suite-mono',
        workload: 'mono_generic_hof_pipeline',
        target: 'rust-native',
        median_ms: MS_TEN,
        checksum: '999999999999',
        verified: false,
      }),
    ],
    scaling: [],
    naEntries: [],
    audits: Object.fromEntries([]),
    cleanupVerified: true,
    allowedTkyBugs: ['suite-mono/mono_generic_hof_pipeline/rust-native'],
  })
  assert.equal(compBypassAttempt.gates.checksum_passed, false)
  assert.equal(compBypassAttempt.gates.submit_allowed, false)
}

void describe('pipeline gates, locking, cleanup, compression, and single-run report', () => {
  void it('fails closed on checksum mismatch and Perceus RC leaks', testFailClosedChecksumAndRc)
  void it('fails closed on unverified cleanup and pending fairness audits', testFailClosedCleanupAndFairness)
  void it('enforces exclusive locking, stale lock recovery, and guaranteed cleanup on error', runLockAndCleanupTest)

  void it('emits POSIX trap cleanup for EXIT/INT/TERM/HUP without heredocs', () => {
    const script = buildRemoteShellCommand({
      runId: 'r1',
      stageDir: '/tmp/tky-bench-auto-r1',
      lockPath: '/tmp/tky-nixos-bench-exclusive.lock',
      suites: ['suite-mono'],
      rounds: 5,
      warmup: 1,
      waitLock: true,
      lockPollMs: 30_000,
      maxWaitMs: 600_000,
      tkyBin: '/nix/store/demo/bin/tky',
    })
    assert.equal(script.includes('<<'), false)
    assert.match(script, /trap cleanup EXIT/u)
    assert.match(script, /INT/u)
    assert.match(script, /TERM/u)
    assert.match(script, /HUP/u)
    assert.match(script, /mkdir "\$LOCK_PATH"/u)
    assert.match(script, /rm -rf "\$STAGE_DIR"/u)
  })

  void it('measures Wasm raw, zstd, gzip, and brotli sizes via node:zlib', async () => {
    await runEffect(
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const pathSvc = yield* Path.Path
        const dir = pathSvc.join(os.tmpdir(), `tky-wasm-size-test-${process.pid}`)
        yield* fs.makeDirectory(dir, { recursive: true })
        const wasmPath = pathSvc.join(dir, 'sample.wasm')
        yield* fs.writeFile(wasmPath, new Uint8Array(WASM_HEADER_BYTES))
        const size = yield* measureWasmSize({
          wasmPath,
          gzipBin: undefined,
          brotliBin: undefined,
          wasmToolsBin: undefined,
        })
        assert.equal(size.size_bytes_raw, WASM_HEADER_BYTES.length)
        assert.equal(typeof size.size_bytes_zstd, 'number')
        assert.equal(typeof size.size_bytes_gzip, 'number')
        assert.equal(typeof size.size_bytes_brotli, 'number')
        yield* fs.remove(dir, { recursive: true, force: true })
      }),
    )
  })

  void it('renders standalone single-run report without previous-run comparison sections', runSingleReportTest)
  void it('keeps crash gate fail-closed unless explicitly acknowledged via allowedTkyCrashes', testAllowTkyCrashGate)
  void it('keeps checksum gate fail-closed unless frozen tky-* bug is explicitly acknowledged', testAllowTkyBugGate)
  void it('adapts legacy v1 latest.json reports cleanly', runLegacyAdapterTest)
})
