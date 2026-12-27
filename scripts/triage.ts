import { Array, Option, Predicate, String } from 'effect'

import type {
  ArtifactSize,
  FairnessAudit,
  NaEntry,
  ScalingResult,
  TriageCategory,
  TriageItem,
  WorkloadResult,
} from './schema.ts'

const P0_RATIO = 5
const P0_CRITICAL_RATIO = 10
const P1_RATIO = 2
const FAIRNESS_WIN_RATIO = 0.5
const TIGHT_COMPUTE_WIN_RATIO = 0.85
const MIN_8T_SPEEDUP_OK = 1.5
const RATIO_PRECISION = 3
const CRASH_RATIO_SENTINEL = 999

export const roundRatio = (value: number): number => Number(value.toFixed(RATIO_PRECISION))

const isTkyTarget = (target: string): boolean => target.startsWith('tky-')

const isComparablePair = (tkyTarget: string, compTarget: string): boolean =>
  !isTkyTarget(compTarget) && tkyTarget.includes('wasm') === compTarget.includes('wasm')

const makeAuditKey = (input: { workload: string; target: string; competitor: string }): string =>
  `${input.workload}:${input.target}:${input.competitor}`

const defaultPendingAudit = (): FairnessAudit => ({
  impl_alloc_copy: 'pending',
  api_buffering: 'pending',
  algorithm_equivalence: 'pending',
  build_opt_strip_flags: 'pending',
  audit_status: 'pending',
  audit_note: 'Awaiting 4-axis competitor fairness reverse-audit.',
})

interface EvaluateRatioInput {
  tky: WorkloadResult
  comp: WorkloadResult
  category: TriageCategory
  ratio: number
  isTightCompute: boolean
  audits: Record<string, FairnessAudit>
}

const makeWinItem = (input: EvaluateRatioInput, ratio: number): TriageItem => {
  const key = `${makeAuditKey({ workload: input.tky.workload, target: input.tky.target, competitor: input.comp.target })}:${input.category}`
  const audit = input.audits[key] ?? defaultPendingAudit()
  const reason =
    ratio <= FAIRNESS_WIN_RATIO
      ? `Tsukuyomi <=0.5x ${input.category} (${ratio}x vs ${input.comp.target})`
      : `Tight compute ${input.category} win <0.85x (${ratio}x vs ${input.comp.target})`
  return {
    severity: 'FAIRNESS_AUDIT_NEEDED',
    critical_10x: false,
    category: input.category,
    suite: input.tky.suite,
    workload: input.tky.workload,
    target: input.tky.target,
    competitor: input.comp.target,
    ratio,
    reason,
    fairness_audit: audit,
  }
}

const evaluateRatio = (input: EvaluateRatioInput): Option.Option<TriageItem> => {
  const ratio = roundRatio(input.ratio)
  if (!Number.isFinite(ratio) || ratio <= 0) {
    return Option.none()
  }
  const hasSizeJustification =
    input.category.startsWith('size_') &&
    Predicate.isString(input.tky.size_justification) &&
    String.isNonEmpty(input.tky.size_justification)
  if (ratio >= P0_RATIO) {
    const isCrit = ratio >= P0_CRITICAL_RATIO
    return Option.some({
      severity: 'P0',
      critical_10x: isCrit,
      category: input.category,
      suite: input.tky.suite,
      workload: input.tky.workload,
      target: input.tky.target,
      competitor: input.comp.target,
      ratio,
      reason: isCrit
        ? `CRITICAL >=10x ${input.category} regression (${ratio}x vs ${input.comp.target})`
        : `P0 >=5x ${input.category} regression (${ratio}x vs ${input.comp.target})`,
    })
  }
  if (ratio >= P1_RATIO && !hasSizeJustification) {
    return Option.some({
      severity: 'P1',
      critical_10x: false,
      category: input.category,
      suite: input.tky.suite,
      workload: input.tky.workload,
      target: input.tky.target,
      competitor: input.comp.target,
      ratio,
      reason: `P1 2x-5x ${input.category} gap (${ratio}x vs ${input.comp.target})`,
    })
  }
  const triggeredWin =
    ratio <= FAIRNESS_WIN_RATIO ||
    (input.category === 'speed' && input.isTightCompute && ratio < TIGHT_COMPUTE_WIN_RATIO)
  return triggeredWin ? Option.some(makeWinItem(input, ratio)) : Option.none()
}

const SIZE_PAIRS: Array<{ category: TriageCategory; pick: (size: ArtifactSize) => number | undefined }> = [
  { category: 'size_raw', pick: (size) => size.size_bytes_raw },
  { category: 'size_stripped', pick: (size) => size.size_bytes_stripped },
  { category: 'size_gzip', pick: (size) => size.size_bytes_gzip },
  { category: 'size_brotli', pick: (size) => size.size_bytes_brotli },
]

const evaluateRss = (tky: WorkloadResult, comp: WorkloadResult): Option.Option<TriageItem> => {
  if (
    !Predicate.isNumber(tky.peak_rss_bytes) ||
    !Predicate.isNumber(comp.peak_rss_bytes) ||
    tky.peak_rss_bytes <= 0 ||
    comp.peak_rss_bytes <= 0
  ) {
    return Option.none()
  }
  const rssRatio = roundRatio(tky.peak_rss_bytes / comp.peak_rss_bytes)
  if (rssRatio < P0_RATIO) {
    return Option.none()
  }
  return Option.some({
    severity: 'P0',
    critical_10x: rssRatio >= P0_CRITICAL_RATIO,
    category: 'rss',
    suite: tky.suite,
    workload: tky.workload,
    target: tky.target,
    competitor: comp.target,
    ratio: rssRatio,
    reason:
      rssRatio >= P0_CRITICAL_RATIO
        ? `CRITICAL >=10x peak RSS bloat (${rssRatio}x vs ${comp.target})`
        : `P0 >=5x peak RSS bloat (${rssRatio}x vs ${comp.target})`,
  })
}

const comparePair = (
  tky: WorkloadResult,
  comp: WorkloadResult,
  audits: Record<string, FairnessAudit>,
): TriageItem[] => {
  if (!isComparablePair(tky.target, comp.target)) {
    return []
  }
  const isTight = tky.tight_compute === true || (tky.suite === 'suite-core' && tky.workload !== 'w4_effect_handlers')
  const speedOpt =
    tky.median_ms > 0 && comp.median_ms > 0
      ? evaluateRatio({
          tky,
          comp,
          category: 'speed',
          ratio: tky.median_ms / comp.median_ms,
          isTightCompute: isTight,
          audits,
        })
      : Option.none()
  const rssOpt = evaluateRss(tky, comp)
  const sizeOpts =
    Predicate.isNotNullish(tky.size) && Predicate.isNotNullish(comp.size)
      ? Array.map(SIZE_PAIRS, (pair) => {
          const tkyVal = tky.size ? pair.pick(tky.size) : undefined
          const compVal = comp.size ? pair.pick(comp.size) : undefined
          return Predicate.isNumber(tkyVal) && Predicate.isNumber(compVal) && tkyVal > 0 && compVal > 0
            ? evaluateRatio({
                tky,
                comp,
                category: pair.category,
                ratio: tkyVal / compVal,
                isTightCompute: false,
                audits,
              })
            : Option.none<TriageItem>()
        })
      : []
  return Array.getSomes([speedOpt, rssOpt, ...sizeOpts])
}

export interface TriageInput {
  workloads: WorkloadResult[]
  scaling: ScalingResult[]
  naEntries: NaEntry[]
  audits: Record<string, FairnessAudit>
}

export const computeTriage = (input: TriageInput): TriageItem[] => {
  const naSet = new Set(Array.map(input.naEntries, (entry) => `${entry.suite}:${entry.workload}:${entry.target}`))
  const active = Array.filter(input.workloads, (row) => !naSet.has(`${row.suite}:${row.workload}:${row.target}`))

  const leakItems = Array.getSomes(
    Array.map(active, (row) =>
      isTkyTarget(row.target) && Predicate.isNumber(row.live_allocations) && row.live_allocations !== 0
        ? Option.some<TriageItem>({
            severity: 'P0',
            critical_10x: false,
            category: 'rc_leak',
            suite: row.suite,
            workload: row.workload,
            target: row.target,
            competitor: 'perceus-zero-leak',
            ratio: row.live_allocations,
            reason: `PERCEUS RC LEAK: live_allocations=${row.live_allocations}`,
          })
        : Option.none<TriageItem>(),
    ),
  )

  const groups = Array.reduce(active, new Map<string, WorkloadResult[]>(), (acc, row) => {
    const key = `${row.suite}:${row.workload}`
    const prev = acc.get(key) ?? []
    acc.set(key, [...prev, row])
    return acc
  })

  const pairItems = Array.flatMap([...groups.values()], (group) => {
    const tkyRows = Array.filter(group, (row) => isTkyTarget(row.target))
    const compRows = Array.filter(group, (row) => !isTkyTarget(row.target))
    return Array.flatMap(tkyRows, (tky) => Array.flatMap(compRows, (comp) => comparePair(tky, comp, input.audits)))
  })

  const scalingItems = Array.getSomes(
    Array.map(input.scaling, (row) =>
      isTkyTarget(row.target) && (row.scaling_break || row.speedup_8t < MIN_8T_SPEEDUP_OK)
        ? Option.some<TriageItem>({
            severity: 'P0',
            critical_10x: false,
            category: 'scaling',
            suite: row.suite,
            workload: row.workload,
            target: row.target,
            competitor: '1t-baseline',
            ratio: roundRatio(row.speedup_8t),
            reason: `Parallel scaling break at 8 threads (speedup=${roundRatio(row.speedup_8t)}x)`,
          })
        : Option.none<TriageItem>(),
    ),
  )

  const crashItems = Array.getSomes(
    Array.map(active, (row) =>
      isTkyTarget(row.target) && !row.verified && row.checksum.startsWith('CRASH:')
        ? Option.some<TriageItem>({
            severity: 'P0',
            critical_10x: true,
            category: 'speed',
            suite: row.suite,
            workload: row.workload,
            target: row.target,
            competitor: 'runtime-crash',
            ratio: CRASH_RATIO_SENTINEL,
            reason: `CRITICAL RUNTIME CRASH: ${row.checksum}`,
          })
        : Option.none<TriageItem>(),
    ),
  )

  const mismatchItems = Array.getSomes(
    Array.map(active, (row) =>
      isTkyTarget(row.target) && !row.verified && !row.checksum.startsWith('CRASH:')
        ? Option.some<TriageItem>({
            severity: 'P0',
            critical_10x: true,
            category: 'speed',
            suite: row.suite,
            workload: row.workload,
            target: row.target,
            competitor: 'checksum-mismatch',
            ratio: CRASH_RATIO_SENTINEL,
            reason: `CRITICAL CHECKSUM MISMATCH: got ${row.checksum}`,
          })
        : Option.none<TriageItem>(),
    ),
  )

  return [...crashItems, ...mismatchItems, ...leakItems, ...pairItems, ...scalingItems]
}

export const isUnresolvedTriageItem = (item: TriageItem): boolean =>
  item.severity === 'P0' || item.severity === 'P1' || item.fairness_audit?.audit_status !== 'verified_fair'
