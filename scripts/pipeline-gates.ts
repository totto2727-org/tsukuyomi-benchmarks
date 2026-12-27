import { Array, Option, Predicate, String } from 'effect'

import type {
  ChecksumCheckRow,
  FairnessAudit,
  NaEntry,
  PipelineGateResult,
  ScalingResult,
  TriageItem,
  WorkloadResult,
} from './schema.ts'
import { computeTriage } from './triage.ts'

export interface ChecksumGateOutcome {
  passed: boolean
  rows: ChecksumCheckRow[]
  failures: string[]
}

export interface RcLeakGateOutcome {
  passed: boolean
  failures: string[]
}

export interface EvaluatePipelineGatesInput {
  workloads: WorkloadResult[]
  scaling: ScalingResult[]
  naEntries: NaEntry[]
  audits: Record<string, FairnessAudit>
  cleanupVerified: boolean
}

export interface EvaluatePipelineGatesOutcome {
  triage: TriageItem[]
  checksum: ChecksumGateOutcome
  rcLeak: RcLeakGateOutcome
  gates: PipelineGateResult
}

export const mergeFairnessAudits = (
  manifestAudits: Record<string, FairnessAudit>,
  prevAudits?: Record<string, FairnessAudit>,
): Record<string, FairnessAudit> => {
  const prevEntries = Predicate.isNotNullish(prevAudits)
    ? Object.entries(prevAudits)
    : Array.empty<[string, FairnessAudit]>()
  const merged = new Map<string, FairnessAudit>([...prevEntries, ...Object.entries(manifestAudits)])
  return Object.fromEntries([...merged.entries()].toSorted(([left], [right]) => left.localeCompare(right)))
}

const evaluateChecksumRowProblem = (row: WorkloadResult, expected: string): Option.Option<string> => {
  if (row.checksum.startsWith('CRASH:')) {
    return Option.some(`${row.suite}/${row.workload}/${row.target}: runtime crash (${row.checksum})`)
  }
  if (String.isEmpty(row.checksum.trim())) {
    return Option.some(`${row.suite}/${row.workload}/${row.target}: empty checksum`)
  }
  if (!row.verified) {
    return Option.some(`${row.suite}/${row.workload}/${row.target}: verified=false`)
  }
  if (row.checksum.trim() !== expected) {
    return Option.some(
      `${row.suite}/${row.workload}/${row.target}: checksum mismatch (got ${row.checksum}, expected ${expected})`,
    )
  }
  return Option.none<string>()
}

const evaluateChecksumGroup = (
  group: WorkloadResult[],
): Option.Option<{ row: ChecksumCheckRow; failures: string[] }> => {
  const [first] = group
  if (Predicate.isNullish(first)) {
    return Option.none()
  }
  const targets = Object.fromEntries(Array.map(group, (row): [string, string] => [row.target, row.checksum]))
  const distinctValid = new Set(
    Array.filter(group, (row) => String.isNonEmpty(row.checksum.trim()) && !row.checksum.startsWith('CRASH:')).map(
      (row) => row.checksum.trim(),
    ),
  )
  const expected = [...distinctValid][0] ?? ''
  const rowProblems = Array.getSomes(Array.map(group, (row) => evaluateChecksumRowProblem(row, expected)))
  const matched = Array.isReadonlyArrayEmpty(rowProblems) && distinctValid.size === 1
  const failures =
    !matched && Array.isReadonlyArrayEmpty(rowProblems)
      ? [`${first.suite}/${first.workload}: missing valid checksum`]
      : rowProblems
  return Option.some({
    row: {
      suite: first.suite,
      workload: first.workload,
      expected,
      targets,
      matched,
    },
    failures,
  })
}

export const evaluateChecksumGate = (workloads: WorkloadResult[]): ChecksumGateOutcome => {
  const groups = Array.reduce(workloads, new Map<string, WorkloadResult[]>(), (acc, row) => {
    const key = `${row.suite}::${row.workload}`
    const prev = acc.get(key) ?? Array.empty<WorkloadResult>()
    acc.set(key, [...prev, row])
    return acc
  })
  const evaluated = Array.getSomes(Array.map([...groups.values()], evaluateChecksumGroup))
  const rows = Array.map(evaluated, (item) => item.row)
  const failures = Array.flatMap(evaluated, (item) => item.failures)
  return {
    passed: Array.isReadonlyArrayEmpty(failures),
    rows,
    failures,
  }
}

const evaluateRcLeakRow = (row: WorkloadResult): string[] => {
  if (!row.target.startsWith('tky-native')) {
    return Array.empty<string>()
  }
  if (!Predicate.isNumber(row.live_allocations)) {
    return [`${row.suite}/${row.workload}/${row.target}: missing TKY_RT_STATS live_allocations evidence`]
  }
  const allocIssue =
    row.live_allocations === 0
      ? Array.empty<string>()
      : [`${row.suite}/${row.workload}/${row.target}: live_allocations=${row.live_allocations}`]
  const stderrHits = row.rc_leak_stderr_hits ?? 0
  const stderrIssue =
    stderrHits === 0
      ? Array.empty<string>()
      : [`${row.suite}/${row.workload}/${row.target}: PERCEUS RC LEAK stderr hits=${stderrHits}`]
  return [...allocIssue, ...stderrIssue]
}

export const evaluateRcLeakGate = (workloads: WorkloadResult[], triage: TriageItem[]): RcLeakGateOutcome => {
  const rowFailures = Array.flatMap(workloads, evaluateRcLeakRow)
  const seen = new Set(rowFailures)
  const triageFailures = Array.filter(
    Array.map(
      Array.filter(triage, (item) => item.category === 'rc_leak'),
      (item) => `${item.suite}/${item.workload}/${item.target}: triage rc_leak (${item.ratio})`,
    ),
    (msg) => !seen.has(msg),
  )
  const failures = [...rowFailures, ...triageFailures]
  return {
    passed: Array.isReadonlyArrayEmpty(failures),
    failures,
  }
}

export const evaluatePipelineGates = (input: EvaluatePipelineGatesInput): EvaluatePipelineGatesOutcome => {
  const triage = computeTriage({
    workloads: input.workloads,
    scaling: input.scaling,
    naEntries: input.naEntries,
    audits: input.audits,
  })
  const checksum = evaluateChecksumGate(input.workloads)
  const rcLeak = evaluateRcLeakGate(input.workloads, triage)
  const fairnessItems = Array.filter(triage, (item) => item.severity === 'FAIRNESS_AUDIT_NEEDED')
  const fairnessVerifiedCount = Array.filter(
    fairnessItems,
    (item) => item.fairness_audit?.audit_status === 'verified_fair',
  ).length
  const fairnessPendingCount = fairnessItems.length - fairnessVerifiedCount
  const p0Items = Array.filter(triage, (item) => item.severity === 'P0')
  const p0CriticalCount = Array.filter(p0Items, (item) => item.critical_10x).length
  const p1Count = Array.filter(triage, (item) => item.severity === 'P1').length
  const rejectionReasons = Array.getSomes([
    checksum.passed ? Option.none() : Option.some(`checksum gate failed (${checksum.failures.length} failure(s))`),
    rcLeak.passed ? Option.none() : Option.some(`Perceus RC leak gate failed (${rcLeak.failures.length} failure(s))`),
    input.cleanupVerified ? Option.none() : Option.some('staging cleanup or lock release verification failed'),
    fairnessPendingCount > 0
      ? Option.some(`4-axis fairness audit has ${fairnessPendingCount} pending item(s)`)
      : Option.none(),
  ])
  const gates: PipelineGateResult = {
    checksum_passed: checksum.passed,
    checksum_failures: checksum.failures,
    rc_leak_passed: rcLeak.passed,
    rc_leak_failures: rcLeak.failures,
    cleanup_passed: input.cleanupVerified,
    fairness_pending_count: fairnessPendingCount,
    fairness_verified_count: fairnessVerifiedCount,
    p0_count: p0Items.length,
    p0_critical_10x_count: p0CriticalCount,
    p1_count: p1Count,
    submit_allowed: Array.isReadonlyArrayEmpty(rejectionReasons),
    rejection_reasons: rejectionReasons,
  }
  return {
    triage,
    checksum,
    rcLeak,
    gates,
  }
}
