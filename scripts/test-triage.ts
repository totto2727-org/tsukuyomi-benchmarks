// oxlint-disable-next-line rules/no-node-imports -- Standard Node assertion library for node:test suite.
import assert from 'node:assert/strict'
// oxlint-disable-next-line rules/no-node-imports -- Standard Node test runner.
import { describe, it } from 'node:test'

import { Predicate } from 'effect'

import type { FairnessAudit, WorkloadResult } from './schema.ts'
import { computeTriage, isUnresolvedTriageItem } from './triage.ts'

const MS_TEN = 10
const MS_TWENTY = 20
const MS_FORTY = 40
const MS_FIFTY = 50
const MS_FIFTY_ONE = 51
const MS_EIGHTY = 80
const MS_NINETY_FIVE = 95
const MS_HUNDRED = 100
const MS_HUNDRED_FIVE = 105
const MS_HUGE = 999
const RSS_LOW = 100
const RSS_HIGH = 500
const SIZE_SMALL = 100
const SIZE_MID = 200
const SIZE_LARGE = 1000
const LEAK_THREE = 3
const LEAK_NA = 99
const SPEEDUP_BREAK = 0.95
const NO_AUDITS: Record<string, FairnessAudit> = Object.fromEntries([])

const makeWorkload = (
  overrides: Partial<WorkloadResult> & Pick<WorkloadResult, 'target' | 'median_ms'>,
): WorkloadResult => ({
  suite: 'suite-std',
  workload: 'sample_task',
  min_ms: overrides.median_ms,
  p95_ms: overrides.median_ms,
  samples_ms: [overrides.median_ms],
  checksum: '123',
  verified: true,
  live_allocations: overrides.target.startsWith('tky-') ? 0 : undefined,
  abba_order: ['tky-native', 'rust-native'],
  ...overrides,
})

const testInferiorityThresholds = (): void => {
  const comp = makeWorkload({ target: 'rust-native', median_ms: MS_TEN })
  const [p1First] = computeTriage({
    workloads: [makeWorkload({ target: 'tky-native', median_ms: MS_TWENTY }), comp],
    scaling: [],
    naEntries: [],
    audits: NO_AUDITS,
  })
  assert.ok(Predicate.isNotNullish(p1First))
  assert.equal(p1First.severity, 'P1')
  assert.equal(p1First.critical_10x, false)

  const [p0First] = computeTriage({
    workloads: [makeWorkload({ target: 'tky-native', median_ms: MS_FIFTY }), comp],
    scaling: [],
    naEntries: [],
    audits: NO_AUDITS,
  })
  assert.ok(Predicate.isNotNullish(p0First))
  assert.equal(p0First.severity, 'P0')
  assert.equal(p0First.critical_10x, false)

  const [critFirst] = computeTriage({
    workloads: [makeWorkload({ target: 'tky-native', median_ms: MS_HUNDRED }), comp],
    scaling: [],
    naEntries: [],
    audits: NO_AUDITS,
  })
  assert.ok(Predicate.isNotNullish(critFirst))
  assert.equal(critFirst.severity, 'P0')
  assert.equal(critFirst.critical_10x, true)
}

const testWinAndTightThresholds = (): void => {
  const comp = makeWorkload({ target: 'rust-native', median_ms: MS_HUNDRED })
  const [firstHalf] = computeTriage({
    workloads: [makeWorkload({ target: 'tky-native', median_ms: MS_FIFTY }), comp],
    scaling: [],
    naEntries: [],
    audits: NO_AUDITS,
  })
  assert.ok(Predicate.isNotNullish(firstHalf))
  assert.equal(firstHalf.severity, 'FAIRNESS_AUDIT_NEEDED')
  assert.equal(isUnresolvedTriageItem(firstHalf), true)

  const [faster] = computeTriage({
    workloads: [makeWorkload({ target: 'tky-native', median_ms: MS_FORTY }), comp],
    scaling: [],
    naEntries: [],
    audits: NO_AUDITS,
  })
  assert.ok(Predicate.isNotNullish(faster))
  assert.equal(faster.severity, 'FAIRNESS_AUDIT_NEEDED')

  const clean = computeTriage({
    workloads: [makeWorkload({ target: 'tky-native', median_ms: MS_FIFTY_ONE }), comp],
    scaling: [],
    naEntries: [],
    audits: NO_AUDITS,
  })
  assert.equal(clean.length, 0)
}

const testTightAndAuditStatus = (): void => {
  const comp = makeWorkload({
    suite: 'suite-core',
    workload: 'w1_pure_cpu',
    target: 'rust-native',
    median_ms: MS_HUNDRED,
  })
  const tky = makeWorkload({
    suite: 'suite-core',
    workload: 'w1_pure_cpu',
    target: 'tky-native',
    median_ms: MS_EIGHTY,
    tight_compute: true,
  })
  const [firstPending] = computeTriage({ workloads: [tky, comp], scaling: [], naEntries: [], audits: NO_AUDITS })
  assert.ok(Predicate.isNotNullish(firstPending))
  assert.equal(firstPending.severity, 'FAIRNESS_AUDIT_NEEDED')
  assert.equal(firstPending.fairness_audit?.audit_status, 'pending')
  assert.equal(isUnresolvedTriageItem(firstPending), true)

  const verified: FairnessAudit = {
    impl_alloc_copy: 'ok',
    api_buffering: 'ok',
    algorithm_equivalence: 'ok',
    build_opt_strip_flags: 'ok',
    audit_status: 'verified_fair',
    audit_note: 'Equivalent implementations and flags.',
  }
  const [firstResolved] = computeTriage({
    workloads: [tky, comp],
    scaling: [],
    naEntries: [],
    audits: { 'w1_pure_cpu:tky-native:rust-native:speed': verified },
  })
  assert.ok(Predicate.isNotNullish(firstResolved))
  assert.equal(isUnresolvedTriageItem(firstResolved), false)
}

const testSizesLeaksRssScaling = (): void => {
  const items = computeTriage({
    workloads: [
      makeWorkload({
        target: 'tky-native',
        median_ms: MS_TEN,
        peak_rss_bytes: RSS_HIGH,
        live_allocations: LEAK_THREE,
        size: { size_bytes_raw: SIZE_LARGE, size_bytes_stripped: SIZE_SMALL },
      }),
      makeWorkload({
        target: 'rust-native',
        median_ms: MS_TEN,
        peak_rss_bytes: RSS_LOW,
        size: { size_bytes_raw: SIZE_MID, size_bytes_stripped: SIZE_MID },
      }),
      makeWorkload({ workload: 'na_task', target: 'tky-native', median_ms: MS_HUGE, live_allocations: LEAK_NA }),
    ],
    scaling: [
      {
        suite: 'suite-parallel',
        workload: 'work_stealing_scale',
        target: 'tky-native',
        threads_1_ms: MS_HUNDRED,
        threads_2_ms: MS_NINETY_FIVE,
        threads_4_ms: MS_NINETY_FIVE,
        threads_8_ms: MS_HUNDRED_FIVE,
        speedup_8t: SPEEDUP_BREAK,
        scaling_break: true,
      },
    ],
    naEntries: [{ suite: 'suite-std', workload: 'na_task', target: 'tky-native', reason: 'N/A test' }],
    audits: NO_AUDITS,
  })
  const keys = new Set(items.map((item) => `${item.category}:${item.severity}`))
  assert.ok(keys.has('rc_leak:P0'))
  assert.ok(keys.has('rss:P0'))
  assert.ok(keys.has('size_raw:P0'))
  assert.ok(keys.has('size_stripped:FAIRNESS_AUDIT_NEEDED'))
  assert.ok(keys.has('scaling:P0'))
  assert.equal(
    items.some((item) => item.workload === 'na_task'),
    false,
  )
}

void describe('bidirectional triage boundaries', () => {
  void it('flags P0 at 5x, CRITICAL >=10x at 10x, and P1 between 2x and 5x', testInferiorityThresholds)
  void it(
    'flags FAIRNESS_AUDIT_NEEDED at ratio <= 0.5 and excludes > 0.5 on non-tight tasks',
    testWinAndTightThresholds,
  )
  void it('flags tight compute wins below 0.85x and respects verified_fair vs pending', testTightAndAuditStatus)
  void it('flags size, Perceus leaks, RSS, scaling breaks, and excludes N/A', testSizesLeaksRssScaling)
})
