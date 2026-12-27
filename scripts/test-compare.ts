// oxlint-disable-next-line rules/no-node-imports -- Standard Node assertion library for node:test suite.
import assert from 'node:assert/strict'
// oxlint-disable-next-line rules/no-node-imports -- Standard Node test runner.
import { describe, it } from 'node:test'

import { NodeServices } from '@effect/platform-node'
import { Effect } from 'effect'

import { renderComparisonReport } from './compare-render.ts'
import type { RunComparison } from './compare.ts'
import { computeRunComparison } from './compare.ts'
import { loadReportFile } from './report-io.ts'
import type { BenchmarkV2Report, WorkloadResult } from './schema.ts'

const EXPECTED_COMMON = 2
const EXPECTED_RATIO_PREV = 2
const EXPECTED_RSS_DELTA = -2000
const EXPECTED_SIZE_DELTA = -20_000
const EXPECTED_COMPILE_DELTA = -50
const EXPECTED_P0_PREV = 27
const EXPECTED_P0_CURR = 19
const EXPECTED_P1_PREV = 33
const EXPECTED_P1_CURR = 16

const makeWorkload = (
  overrides: Partial<WorkloadResult> & Pick<WorkloadResult, 'suite' | 'workload' | 'target' | 'median_ms'>,
): WorkloadResult => ({
  min_ms: overrides.median_ms,
  p95_ms: overrides.median_ms,
  max_ms: overrides.median_ms,
  samples_ms: [overrides.median_ms],
  checksum: '42',
  verified: true,
  live_allocations: overrides.target.startsWith('tky-') ? 0 : undefined,
  abba_order: ['tky-native', 'rust-native'],
  ...overrides,
})

const makeReport = (cpuModel: string, workloads: WorkloadResult[]): BenchmarkV2Report => ({
  schema_version: '2.0.0',
  timestamp: '2026-12-27T04:00:00.000Z',
  host: {
    hostname: 'nixos',
    cpu_model: cpuModel,
    logical_cpus: 12,
    arch: 'x64',
    os: 'linux',
    kernel: '6.18.71',
    load_avg_before: '0.50, 0.50, 0.50',
  },
  tools: {
    node: 'v26.15.1',
    rustc: 'rustc 1.98.0',
    cargo: 'cargo 1.98.0',
    blood: 'blood 0.0.22',
    nsh: '0.6.0',
    tky: 'tky 0.3.0',
    tky_commit: '361bed60',
    bench_commit: '6e9eebc2',
    wasm_opt: '129',
    wasm_tools: '1.263.0',
    wasmtime: '50.0.1',
    strip: 'GNU strip 2.46.1',
    brotli: '1.2.1',
    gzip: '1.15',
  },
  iterations: 5,
  warmup: 1,
  compile: [],
  workloads,
  scaling: [],
  na_entries: [],
  triage: [],
  fairness_audits: Object.fromEntries([]),
})

const runEffect = async <A, E>(eff: Effect.Effect<A, E, NodeServices.NodeServices>): Promise<A> =>
  // oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Test helper runs Effect programs inside node:test.
  Effect.runPromise(eff.pipe(Effect.provide(NodeServices.layer)))

const buildFixturePair = (): { prev: BenchmarkV2Report; curr: BenchmarkV2Report } => ({
  prev: makeReport('AMD Ryzen 5 9600X', [
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'tky-native',
      median_ms: 100,
      peak_rss_kib: 10_000,
      compile_ms: 200,
      size: { size_bytes_raw: 100_000, size_bytes_stripped: 90_000 },
    }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'rust-native',
      median_ms: 50,
      peak_rss_kib: 5000,
    }),
    makeWorkload({ suite: 'suite-core', workload: 'w2_adt_memory', target: 'tky-native', median_ms: 20 }),
    makeWorkload({ suite: 'suite-core', workload: 'w2_adt_memory', target: 'rust-native', median_ms: 20 }),
    makeWorkload({ suite: 'suite-std', workload: 'removed_task', target: 'tky-native', median_ms: 15 }),
  ]),
  curr: makeReport('AMD Ryzen 5 9600X', [
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'tky-native',
      median_ms: 50,
      peak_rss_kib: 8000,
      compile_ms: 150,
      size: { size_bytes_raw: 80_000, size_bytes_stripped: 72_000 },
    }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'rust-native',
      median_ms: 50,
      peak_rss_kib: 5000,
    }),
    makeWorkload({ suite: 'suite-core', workload: 'w2_adt_memory', target: 'tky-native', median_ms: 40 }),
    makeWorkload({ suite: 'suite-core', workload: 'w2_adt_memory', target: 'rust-native', median_ms: 20 }),
    makeWorkload({ suite: 'suite-mono', workload: 'mono_aos_struct_scan', target: 'tky-native', median_ms: 109 }),
  ]),
})

const verifySyntheticMetrics = (comparison: RunComparison): void => {
  assert.equal(comparison.summary.common_workloads, EXPECTED_COMMON)
  assert.equal(comparison.summary.added_workloads, 1)
  assert.equal(comparison.summary.removed_workloads, 1)
  // Speedups are 2.0x and 0.5x => geometric mean = 1.0x.
  assert.equal(comparison.summary.tky_geomean_speedup, 1)
  assert.equal(comparison.summary.native_raw_bytes?.delta, EXPECTED_SIZE_DELTA)
  assert.equal(comparison.summary.peak_rss_total_kib?.delta, EXPECTED_RSS_DELTA)
  assert.equal(comparison.summary.compile_total_ms?.delta, EXPECTED_COMPILE_DELTA)
  assert.equal(comparison.added_workloads[0]?.workload, 'mono_aos_struct_scan')
  assert.equal(comparison.removed_workloads[0]?.workload, 'removed_task')
  const w1 = comparison.workload_diffs.find((row) => row.workload === 'w1_pure_cpu' && row.target === 'tky-native')
  assert.ok(w1)
  assert.equal(w1.tky_rust_ratio.prev, EXPECTED_RATIO_PREV)
  assert.equal(w1.tky_rust_ratio.curr, 1)
}

const buildExpandedFixture = (cpuModel: string): BenchmarkV2Report => ({
  ...makeReport(cpuModel, [
    makeWorkload({ suite: 'suite-core', workload: 'w1_pure_cpu', target: 'tky-native', median_ms: 95 }),
    makeWorkload({ suite: 'suite-core', workload: 'w1_pure_cpu', target: 'go-native', median_ms: 85 }),
    makeWorkload({ suite: 'suite-core', workload: 'w1_pure_cpu', target: 'moonbit-native', median_ms: 90 }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'moonbit-wasm-gc',
      median_ms: 110,
      runtime: 'wasmtime-gc',
    }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'blood-wasm',
      median_ms: 120,
      runtime: 'wasmtime-wasip1',
    }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu',
      target: 'js-node',
      median_ms: 150,
      runtime: 'node-v8',
    }),
    makeWorkload({
      suite: 'suite-core',
      workload: 'w1_pure_cpu__dev',
      target: 'tky-native',
      median_ms: 180,
      build_profile: 'dev',
      runtime: 'native',
    }),
  ]),
  compile: [
    {
      workload: 'minimal_hello',
      target: 'tky-native',
      cold_release_ms: 70,
      cold_dev_ms: 50,
      warm_leaf_ms: 20,
      warm_leaf_dev_ms: 15,
      verified: true,
    },
  ],
  cli_commands: [
    {
      workload: 'minimal_hello',
      command: 'fmt',
      target: 'tky-native',
      invocation: 'tky fmt --check',
      cold_ms: 10,
      warm_ms: 8,
      verified: true,
    },
    {
      workload: 'minimal_hello',
      command: 'prove',
      target: 'tky-native',
      invocation: 'tky prove --check-sync',
      cold_ms: 20,
      warm_ms: 18,
      verified: true,
    },
  ],
})

const testBackwardsCompatibility = async (): Promise<void> => {
  const oldFinal = await runEffect(loadReportFile('results/nixos-final-361bed60.json'))
  const oldLatest = await runEffect(loadReportFile('results/latest.json'))
  const expanded = buildExpandedFixture(oldFinal.host.cpu_model)
  const cmpFinal = await runEffect(
    computeRunComparison({ prev: oldFinal, curr: expanded, prevId: 'old-final', currId: 'expanded' }),
  )
  const mdFinal = renderComparisonReport(cmpFinal)
  assert.match(mdFinal, /tky\/go/u)
  assert.match(mdFinal, /tky\/mbt/u)
  assert.match(mdFinal, /tky\/js/u)
  assert.match(mdFinal, /Cold Dev Δ/u)
  const cmpLatest = await runEffect(
    computeRunComparison({ prev: oldLatest, curr: expanded, prevId: 'old-latest', currId: 'expanded' }),
  )
  assert.equal(cmpLatest.cpu_mismatch, false)
  const cmpCli = await runEffect(
    computeRunComparison({
      prev: expanded,
      curr: {
        ...expanded,
        cli_commands: [
          {
            workload: 'minimal_hello',
            command: 'fmt',
            target: 'tky-native',
            invocation: 'tky fmt --check',
            cold_ms: 8,
            warm_ms: 6,
            verified: true,
          },
        ],
      },
      prevId: 'exp-a',
      currId: 'exp-b',
    }),
  )
  assert.match(renderComparisonReport(cmpCli), /Basic CLI Command Diffs/u)
}

void describe('standalone run comparison generator', () => {
  void it('fails closed on CPU mismatch and warns prominently when overridden', async () => {
    const prev = makeReport('AMD Ryzen 5 9600X', [
      makeWorkload({ suite: 'suite-core', workload: 'w1_pure_cpu', target: 'tky-native', median_ms: 100 }),
    ])
    const curr = makeReport('Apple M1 Pro', [
      makeWorkload({ suite: 'suite-core', workload: 'w1_pure_cpu', target: 'tky-native', median_ms: 80 }),
    ])
    const err = await runEffect(computeRunComparison({ prev, curr, prevId: 'prev', currId: 'curr' }).pipe(Effect.flip))
    assert.match(err.message, /CPU model mismatch/u)

    const overridden = await runEffect(
      computeRunComparison({ prev, curr, prevId: 'prev', currId: 'curr', allowCpuMismatch: true }),
    )
    assert.equal(overridden.cpu_mismatch, true)
    assert.match(renderComparisonReport(overridden), /CPU MISMATCH OVERRIDDEN/u)
  })

  void it('handles added/removed workloads and computes geomean, ratios, RSS, size, and compile deltas', async () => {
    const { prev, curr } = buildFixturePair()
    const comparison = await runEffect(computeRunComparison({ prev, curr, prevId: 'base', currId: 'next' }))
    verifySyntheticMetrics(comparison)
    const md = renderComparisonReport(comparison)
    assert.match(md, /Executive Summary/u)
    assert.match(md, /Key Improvements/u)
    assert.match(md, /Key Regressions/u)
    assert.match(md, /Added Workloads/u)
    assert.match(md, /Removed Workloads/u)
    assert.match(md, /mono_aos_struct_scan/u)
    assert.match(md, /removed_task/u)
  })

  void it('compares real nixos f403e071 vs 361bed60 snapshots accurately', async () => {
    const prev = await runEffect(loadReportFile('results/nixos-baseline-f403e071.json'))
    const curr = await runEffect(loadReportFile('results/nixos-final-361bed60.json'))
    const comparison = await runEffect(
      computeRunComparison({
        prev,
        curr,
        prevId: 'nixos-baseline-f403e071',
        currId: 'nixos-final-361bed60',
      }),
    )
    assert.equal(comparison.cpu_mismatch, false)
    assert.ok((comparison.summary.tky_geomean_speedup ?? 0) > 1)
    assert.equal(comparison.summary.p0.prev, EXPECTED_P0_PREV)
    assert.equal(comparison.summary.p0.curr, EXPECTED_P0_CURR)
    assert.equal(comparison.summary.p1.prev, EXPECTED_P1_PREV)
    assert.equal(comparison.summary.p1.curr, EXPECTED_P1_CURR)
    const md = renderComparisonReport(comparison)
    assert.match(md, /crypto_compress/u)
    assert.match(md, /REGRESSED/u)
  })

  void it(
    'remains backwards compatible comparing nixos-final-361bed60 and latest against 5-lang+CLI+dev reports',
    testBackwardsCompatibility,
  )
})
