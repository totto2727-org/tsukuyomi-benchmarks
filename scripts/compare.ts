import { Array, Effect, Option, Predicate } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import type { BenchmarkV2Report, CompileMetric, ScalingResult, SuiteId, TargetKind, WorkloadResult } from './schema.ts'

const PERCENT_SCALE = 100
const DECIMALS = 2
const EVEN_DIVISOR = 2
const BYTES_PER_KIB = 1024
const KIB_PER_MIB = 1024
const SIGNIFICANT_CHANGE_PCT = 5
const MAX_HIGHLIGHTS = 15
const CRASH_SCORE = PERCENT_SCALE * PERCENT_SCALE

export interface NumericDelta {
  prev: number
  curr: number
  delta: number
  delta_pct: number
}
export interface RatioShift {
  prev: number | undefined
  curr: number | undefined
}
export interface WorkloadDiffRow {
  suite: SuiteId
  workload: string
  target: TargetKind
  status: 'ok' | 'fixed' | 'regressed_crash' | 'both_failed'
  prev_ms: number | undefined
  curr_ms: number | undefined
  speedup: number | undefined
  delta_pct: number | undefined
  tky_rust_ratio: RatioShift
  tky_blood_ratio: RatioShift
  tky_nsh_ratio: RatioShift
  rss_kib: NumericDelta | undefined
  size_raw: NumericDelta | undefined
  size_stripped: NumericDelta | undefined
  size_zstd: NumericDelta | undefined
  size_gzip: NumericDelta | undefined
  size_brotli: NumericDelta | undefined
  compile_ms: NumericDelta | undefined
}
export interface CompileDiffRow {
  workload: string
  target: TargetKind
  cold_release_ms: NumericDelta | undefined
  warm_leaf_ms: NumericDelta | undefined
  warm_root_ms: NumericDelta | undefined
  check_ms: NumericDelta | undefined
  size_raw: NumericDelta | undefined
  size_stripped: NumericDelta | undefined
  size_zstd: NumericDelta | undefined
  size_gzip: NumericDelta | undefined
  size_brotli: NumericDelta | undefined
}
export interface ScalingDiffRow {
  suite: SuiteId
  workload: string
  target: TargetKind
  speedup_8t_prev: number
  speedup_8t_curr: number
  delta: number
  break_prev: boolean
  break_curr: boolean
}
export interface HighlightItem {
  suite: SuiteId
  workload: string
  target: TargetKind
  metric: string
  summary: string
  score: number
}
export interface WorkloadPresenceEntry {
  suite: SuiteId
  workload: string
  targets: TargetKind[]
}
export interface CountDelta {
  prev: number
  curr: number
  delta: number
}
export interface ComparisonSummary {
  common_workloads: number
  added_workloads: number
  removed_workloads: number
  common_rows: number
  tky_paired_speed_rows: number
  tky_geomean_speedup: number | undefined
  tky_median_speedup: number | undefined
  p0: CountDelta
  p0_critical_10x: CountDelta
  p1: CountDelta
  fairness_verified: CountDelta
  fairness_pending: CountDelta
  rc_leaks: CountDelta
  compile_total_ms: NumericDelta | undefined
  native_raw_bytes: NumericDelta | undefined
  native_stripped_bytes: NumericDelta | undefined
  wasm_raw_bytes: NumericDelta | undefined
  wasm_zstd_bytes: NumericDelta | undefined
  wasm_gzip_bytes: NumericDelta | undefined
  wasm_brotli_bytes: NumericDelta | undefined
  peak_rss_total_kib: NumericDelta | undefined
}
export interface RunComparison {
  prev_id: string
  curr_id: string
  prev_path: string | undefined
  curr_path: string | undefined
  prev_host: BenchmarkV2Report['host']
  curr_host: BenchmarkV2Report['host']
  prev_tky_commit: string
  curr_tky_commit: string
  cpu_mismatch: boolean
  allow_cpu_mismatch: boolean
  summary: ComparisonSummary
  improvements: HighlightItem[]
  regressions: HighlightItem[]
  workload_diffs: WorkloadDiffRow[]
  compile_diffs: CompileDiffRow[]
  scaling_diffs: ScalingDiffRow[]
  added_workloads: WorkloadPresenceEntry[]
  removed_workloads: WorkloadPresenceEntry[]
}
export interface ComputeRunComparisonInput {
  prev: BenchmarkV2Report
  curr: BenchmarkV2Report
  prevId: string
  currId: string
  prevPath?: string | undefined
  currPath?: string | undefined
  allowCpuMismatch?: boolean | undefined
}

const round2 = (value: number): number => Number(value.toFixed(DECIMALS))
const formatFixed = (value: number | undefined): string => (Predicate.isNullish(value) ? '-' : value.toFixed(DECIMALS))
const formatBytes = (value: number | undefined): string =>
  Predicate.isNullish(value) ? '-' : value.toLocaleString('en-US')

const makeNumericDelta = (prev: number | undefined, curr: number | undefined): NumericDelta | undefined => {
  if (!Predicate.isNumber(prev) || !Predicate.isNumber(curr) || prev <= 0 || curr < 0) {
    return undefined
  }
  const delta = curr - prev
  return {
    prev: round2(prev),
    curr: round2(curr),
    delta: round2(delta),
    delta_pct: round2((delta / prev) * PERCENT_SCALE),
  }
}

const makeByteDelta = (prev: number | undefined, curr: number | undefined): NumericDelta | undefined => {
  if (!Predicate.isNumber(prev) || !Predicate.isNumber(curr) || prev <= 0 || curr < 0) {
    return undefined
  }
  const delta = curr - prev
  return { prev, curr, delta, delta_pct: round2((delta / prev) * PERCENT_SCALE) }
}

const deriveRssKib = (row: WorkloadResult): number | undefined => {
  if (Predicate.isNumber(row.peak_rss_kib)) {
    return row.peak_rss_kib
  }
  if (Predicate.isNumber(row.peak_rss_bytes)) {
    return round2(row.peak_rss_bytes / BYTES_PER_KIB)
  }
  return Predicate.isNumber(row.peak_rss_mib) ? round2(row.peak_rss_mib * KIB_PER_MIB) : undefined
}

const isCrashRow = (row: WorkloadResult): boolean => !row.verified && row.checksum.startsWith('CRASH:')

const groupWorkloadsByKey = (workloads: WorkloadResult[]): Map<string, WorkloadResult[]> =>
  Array.reduce(workloads, new Map<string, WorkloadResult[]>(), (acc, row) => {
    const key = `${row.suite}::${row.workload}`
    acc.set(key, [...(acc.get(key) ?? Array.empty<WorkloadResult>()), row])
    return acc
  })

const findRatioInGroup = (row: WorkloadResult, group: WorkloadResult[], competitor: TargetKind): number | undefined => {
  if (!row.target.startsWith('tky-') || isCrashRow(row) || row.median_ms <= 0) {
    return undefined
  }
  const peer = Array.findFirst(group, (item) => item.target === competitor && !isCrashRow(item) && item.median_ms > 0)
  return Option.isSome(peer) ? round2(row.median_ms / peer.value.median_ms) : undefined
}

const countTriageStats = (
  report: BenchmarkV2Report,
): {
  p0: number
  p0Crit: number
  p1: number
  fairnessVerified: number
  fairnessPending: number
  rcLeaks: number
} => {
  const p0 = Array.filter(report.triage, (item) => item.severity === 'P0')
  const fairness = Array.filter(report.triage, (item) => item.severity === 'FAIRNESS_AUDIT_NEEDED')
  const fairnessVerified = Array.filter(
    fairness,
    (item) => item.fairness_audit?.audit_status === 'verified_fair',
  ).length
  return {
    p0: p0.length,
    p0Crit: Array.filter(p0, (item) => item.critical_10x).length,
    p1: Array.filter(report.triage, (item) => item.severity === 'P1').length,
    fairnessVerified,
    fairnessPending: fairness.length - fairnessVerified,
    rcLeaks: Array.filter(report.triage, (item) => item.category === 'rc_leak').length,
  }
}

const makeCountDelta = (prev: number, curr: number): CountDelta => ({ prev, curr, delta: curr - prev })

const computeGeoMean = (values: number[]): number | undefined => {
  const positive = Array.filter(values, (val) => Number.isFinite(val) && val > 0)
  return Array.isReadonlyArrayNonEmpty(positive)
    ? round2(Math.exp(Array.reduce(positive, 0, (acc, val) => acc + Math.log(val)) / positive.length))
    : undefined
}

const computeMedian = (values: number[]): number | undefined => {
  const finite = Array.filter(values, (val) => Number.isFinite(val) && val > 0).toSorted((left, right) => left - right)
  if (Array.isReadonlyArrayEmpty(finite)) {
    return undefined
  }
  const mid = Math.floor(finite.length / EVEN_DIVISOR)
  const high = finite[mid] ?? 0
  const low = finite[mid - 1] ?? 0
  return round2(finite.length % EVEN_DIVISOR === 1 ? high : (low + high) / EVEN_DIVISOR)
}

const aggregateNumericDelta = (deltas: Array<NumericDelta | undefined>, isBytes: boolean): NumericDelta | undefined => {
  const present = Array.getSomes(Array.map(deltas, (item) => Option.fromUndefinedOr(item)))
  if (Array.isReadonlyArrayEmpty(present)) {
    return undefined
  }
  const prevTotal = Array.reduce(present, 0, (acc, item) => acc + item.prev)
  const currTotal = Array.reduce(present, 0, (acc, item) => acc + item.curr)
  return isBytes ? makeByteDelta(prevTotal, currTotal) : makeNumericDelta(prevTotal, currTotal)
}

const resolveDiffStatus = (prevCrash: boolean, currCrash: boolean): WorkloadDiffRow['status'] => {
  if (prevCrash && currCrash) {
    return 'both_failed'
  }
  if (prevCrash) {
    return 'fixed'
  }
  return currCrash ? 'regressed_crash' : 'ok'
}

const buildSizeDiffs = (
  prevSize: WorkloadResult['size'],
  currSize: WorkloadResult['size'],
): Pick<WorkloadDiffRow, 'size_raw' | 'size_stripped' | 'size_zstd' | 'size_gzip' | 'size_brotli'> => ({
  size_raw: makeByteDelta(prevSize?.size_bytes_raw, currSize?.size_bytes_raw),
  size_stripped: makeByteDelta(prevSize?.size_bytes_stripped, currSize?.size_bytes_stripped),
  size_zstd: makeByteDelta(prevSize?.size_bytes_zstd, currSize?.size_bytes_zstd),
  size_gzip: makeByteDelta(prevSize?.size_bytes_gzip, currSize?.size_bytes_gzip),
  size_brotli: makeByteDelta(prevSize?.size_bytes_brotli, currSize?.size_bytes_brotli),
})

const buildWorkloadDiffRow = (opts: {
  prevRow: WorkloadResult
  currRow: WorkloadResult
  prevGroup: WorkloadResult[]
  currGroup: WorkloadResult[]
}): WorkloadDiffRow => {
  const { prevRow, currRow, prevGroup, currGroup } = opts
  const prevCrash = isCrashRow(prevRow)
  const currCrash = isCrashRow(currRow)
  const prevMs = prevCrash ? undefined : prevRow.median_ms
  const currMs = currCrash ? undefined : currRow.median_ms
  const isWasm = currRow.target.includes('wasm')
  const rustTarget: TargetKind = isWasm ? 'rust-wasm32-wasip2' : 'rust-native'
  const canSpeed = Predicate.isNumber(prevMs) && Predicate.isNumber(currMs) && prevMs > 0 && currMs > 0
  return {
    suite: currRow.suite,
    workload: currRow.workload,
    target: currRow.target,
    status: resolveDiffStatus(prevCrash, currCrash),
    prev_ms: prevMs,
    curr_ms: currMs,
    speedup: canSpeed ? round2(prevMs / currMs) : undefined,
    delta_pct: canSpeed ? round2(((currMs - prevMs) / prevMs) * PERCENT_SCALE) : undefined,
    tky_rust_ratio: {
      prev: findRatioInGroup(prevRow, prevGroup, rustTarget),
      curr: findRatioInGroup(currRow, currGroup, rustTarget),
    },
    tky_blood_ratio: isWasm
      ? { prev: undefined, curr: undefined }
      : {
          prev: findRatioInGroup(prevRow, prevGroup, 'blood-native'),
          curr: findRatioInGroup(currRow, currGroup, 'blood-native'),
        },
    tky_nsh_ratio: isWasm
      ? { prev: undefined, curr: undefined }
      : {
          prev: findRatioInGroup(prevRow, prevGroup, 'nsh-native'),
          curr: findRatioInGroup(currRow, currGroup, 'nsh-native'),
        },
    rss_kib: makeNumericDelta(deriveRssKib(prevRow), deriveRssKib(currRow)),
    ...buildSizeDiffs(prevRow.size, currRow.size),
    compile_ms: makeNumericDelta(prevRow.compile_ms, currRow.compile_ms),
  }
}

const buildCompileDiffs = (prevCompile: CompileMetric[], currCompile: CompileMetric[]): CompileDiffRow[] => {
  const prevByKey = new Map(Array.map(prevCompile, (row) => [`${row.workload}::${row.target}`, row]))
  return Array.getSomes(
    Array.map(currCompile, (curr) => {
      const prev = prevByKey.get(`${curr.workload}::${curr.target}`)
      return Predicate.isNullish(prev)
        ? Option.none<CompileDiffRow>()
        : Option.some<CompileDiffRow>({
            workload: curr.workload,
            target: curr.target,
            cold_release_ms: makeNumericDelta(prev.cold_release_ms, curr.cold_release_ms),
            warm_leaf_ms: makeNumericDelta(prev.warm_leaf_ms, curr.warm_leaf_ms),
            warm_root_ms: makeNumericDelta(prev.warm_root_ms, curr.warm_root_ms),
            check_ms: makeNumericDelta(prev.check_ms, curr.check_ms),
            size_raw: makeByteDelta(prev.size?.size_bytes_raw, curr.size?.size_bytes_raw),
            size_stripped: makeByteDelta(prev.size?.size_bytes_stripped, curr.size?.size_bytes_stripped),
            size_zstd: makeByteDelta(prev.size?.size_bytes_zstd, curr.size?.size_bytes_zstd),
            size_gzip: makeByteDelta(prev.size?.size_bytes_gzip, curr.size?.size_bytes_gzip),
            size_brotli: makeByteDelta(prev.size?.size_bytes_brotli, curr.size?.size_bytes_brotli),
          })
    }),
  )
}

const buildScalingDiffs = (prevScaling: ScalingResult[], currScaling: ScalingResult[]): ScalingDiffRow[] => {
  const prevByKey = new Map(Array.map(prevScaling, (row) => [`${row.suite}::${row.workload}::${row.target}`, row]))
  return Array.getSomes(
    Array.map(currScaling, (curr) => {
      const prev = prevByKey.get(`${curr.suite}::${curr.workload}::${curr.target}`)
      return Predicate.isNullish(prev)
        ? Option.none<ScalingDiffRow>()
        : Option.some<ScalingDiffRow>({
            suite: curr.suite,
            workload: curr.workload,
            target: curr.target,
            speedup_8t_prev: prev.speedup_8t,
            speedup_8t_curr: curr.speedup_8t,
            delta: round2(curr.speedup_8t - prev.speedup_8t),
            break_prev: prev.scaling_break,
            break_curr: curr.scaling_break,
          })
    }),
  )
}

const emptyHl = (): { imp: HighlightItem[]; reg: HighlightItem[] } => ({ imp: [], reg: [] })
const fmtPct = (pct: number): string => `${pct > 0 ? '+' : ''}${pct.toFixed(DECIMALS)}%`
const pickHl = (
  base: Pick<HighlightItem, 'suite' | 'workload' | 'target'>,
  metric: string,
  entry: { deltaPct: number; summary: string },
): { imp: HighlightItem[]; reg: HighlightItem[] } => {
  if (entry.deltaPct <= -SIGNIFICANT_CHANGE_PCT) {
    return { imp: [{ ...base, metric, summary: entry.summary, score: Math.abs(entry.deltaPct) }], reg: [] }
  }
  return entry.deltaPct >= SIGNIFICANT_CHANGE_PCT
    ? { imp: [], reg: [{ ...base, metric, summary: entry.summary, score: entry.deltaPct }] }
    : emptyHl()
}

const crashHl = (
  row: WorkloadDiffRow,
  base: Pick<HighlightItem, 'suite' | 'workload' | 'target'>,
): { imp: HighlightItem[]; reg: HighlightItem[] } => {
  if (row.status === 'fixed') {
    return {
      imp: [{ ...base, metric: 'crash', summary: `Fixed crash -> ${formatFixed(row.curr_ms)} ms`, score: CRASH_SCORE }],
      reg: [],
    }
  }
  return row.status === 'regressed_crash'
    ? {
        imp: [],
        reg: [
          { ...base, metric: 'crash', summary: `New crash (was ${formatFixed(row.prev_ms)} ms)`, score: CRASH_SCORE },
        ],
      }
    : emptyHl()
}

const collectRowHighlights = (row: WorkloadDiffRow): { imp: HighlightItem[]; reg: HighlightItem[] } => {
  const base = { suite: row.suite, workload: row.workload, target: row.target }
  const crash = crashHl(row, base)
  const rt =
    Predicate.isNumber(row.delta_pct) && Predicate.isNumber(row.speedup)
      ? pickHl(base, 'runtime', {
          deltaPct: row.delta_pct,
          summary: `${formatFixed(row.prev_ms)} -> ${formatFixed(row.curr_ms)} ms (${row.speedup.toFixed(DECIMALS)}x, ${fmtPct(row.delta_pct)})`,
        })
      : emptyHl()
  const sz = Predicate.isNotNullish(row.size_raw)
    ? pickHl(base, 'size_raw', {
        deltaPct: row.size_raw.delta_pct,
        summary: `${formatBytes(row.size_raw.prev)} -> ${formatBytes(row.size_raw.curr)} B (${fmtPct(row.size_raw.delta_pct)})`,
      })
    : emptyHl()
  const rss = Predicate.isNotNullish(row.rss_kib)
    ? pickHl(base, 'rss', {
        deltaPct: row.rss_kib.delta_pct,
        summary: `${row.rss_kib.prev.toFixed(DECIMALS)} -> ${row.rss_kib.curr.toFixed(DECIMALS)} KiB (${fmtPct(row.rss_kib.delta_pct)})`,
      })
    : emptyHl()
  return {
    imp: [...crash.imp, ...rt.imp, ...sz.imp, ...rss.imp],
    reg: [...crash.reg, ...rt.reg, ...sz.reg, ...rss.reg],
  }
}

const buildHighlights = (diffs: WorkloadDiffRow[]): { improvements: HighlightItem[]; regressions: HighlightItem[] } => {
  const collected = Array.map(
    Array.filter(diffs, (row) => row.target.startsWith('tky-')),
    collectRowHighlights,
  )
  const sortTop = (items: HighlightItem[]): HighlightItem[] =>
    [...items].toSorted((left, right) => right.score - left.score).slice(0, MAX_HIGHLIGHTS)
  return {
    improvements: sortTop(Array.flatMap(collected, (item) => item.imp)),
    regressions: sortTop(Array.flatMap(collected, (item) => item.reg)),
  }
}

const toPresenceEntries = (keys: string[], groups: Map<string, WorkloadResult[]>): WorkloadPresenceEntry[] =>
  Array.map(keys, (key): WorkloadPresenceEntry => {
    const group = groups.get(key) ?? Array.empty<WorkloadResult>()
    const [first] = group
    const suite: SuiteId = Predicate.isNotNullish(first) ? first.suite : 'suite-core'
    return {
      suite,
      workload: Predicate.isNotNullish(first) ? first.workload : key,
      targets: Array.map(group, (row) => row.target),
    }
  })

const buildSummary = (opts: {
  prev: BenchmarkV2Report
  curr: BenchmarkV2Report
  commonCount: number
  addedCount: number
  removedCount: number
  diffs: WorkloadDiffRow[]
  compileDiffs: CompileDiffRow[]
}): ComparisonSummary => {
  const tkyDiffs = Array.filter(opts.diffs, (row) => row.target.startsWith('tky-'))
  const speedups = Array.getSomes(
    Array.map(tkyDiffs, (row) =>
      row.status === 'ok' && Predicate.isNumber(row.speedup) ? Option.some(row.speedup) : Option.none<number>(),
    ),
  )
  const tkyNative = Array.filter(tkyDiffs, (row) => row.target === 'tky-native')
  const tkyWasm = Array.filter(tkyDiffs, (row) => row.target.includes('wasm'))
  const prevStats = countTriageStats(opts.prev)
  const currStats = countTriageStats(opts.curr)
  const compileSuite = aggregateNumericDelta(
    Array.map(
      Array.filter(opts.compileDiffs, (row) => row.target.startsWith('tky-')),
      (row) => row.cold_release_ms,
    ),
    false,
  )
  return {
    common_workloads: opts.commonCount,
    added_workloads: opts.addedCount,
    removed_workloads: opts.removedCount,
    common_rows: opts.diffs.length,
    tky_paired_speed_rows: speedups.length,
    tky_geomean_speedup: computeGeoMean(speedups),
    tky_median_speedup: computeMedian(speedups),
    p0: makeCountDelta(prevStats.p0, currStats.p0),
    p0_critical_10x: makeCountDelta(prevStats.p0Crit, currStats.p0Crit),
    p1: makeCountDelta(prevStats.p1, currStats.p1),
    fairness_verified: makeCountDelta(prevStats.fairnessVerified, currStats.fairnessVerified),
    fairness_pending: makeCountDelta(prevStats.fairnessPending, currStats.fairnessPending),
    rc_leaks: makeCountDelta(prevStats.rcLeaks, currStats.rcLeaks),
    compile_total_ms:
      compileSuite ??
      aggregateNumericDelta(
        Array.map(tkyDiffs, (row) => row.compile_ms),
        false,
      ),
    native_raw_bytes: aggregateNumericDelta(
      Array.map(tkyNative, (row) => row.size_raw),
      true,
    ),
    native_stripped_bytes: aggregateNumericDelta(
      Array.map(tkyNative, (row) => row.size_stripped),
      true,
    ),
    wasm_raw_bytes: aggregateNumericDelta(
      Array.map(tkyWasm, (row) => row.size_raw),
      true,
    ),
    wasm_zstd_bytes: aggregateNumericDelta(
      Array.map(tkyWasm, (row) => row.size_zstd),
      true,
    ),
    wasm_gzip_bytes: aggregateNumericDelta(
      Array.map(tkyWasm, (row) => row.size_gzip),
      true,
    ),
    wasm_brotli_bytes: aggregateNumericDelta(
      Array.map(tkyWasm, (row) => row.size_brotli),
      true,
    ),
    peak_rss_total_kib: aggregateNumericDelta(
      Array.map(tkyDiffs, (row) => row.rss_kib),
      false,
    ),
  }
}

export const computeRunComparison = Effect.fn('compare.compute')(function* (input: ComputeRunComparisonInput) {
  const prevCpu = input.prev.host.cpu_model.trim()
  const currCpu = input.curr.host.cpu_model.trim()
  const cpuMismatch = prevCpu !== currCpu
  const allowCpuMismatch = input.allowCpuMismatch === true
  if (cpuMismatch && !allowCpuMismatch) {
    return yield* new BenchmarkError({
      message: `CPU model mismatch between prev (${prevCpu}) and curr (${currCpu}). Pass --allow-cpu-mismatch to override.`,
    })
  }
  const prevGroups = groupWorkloadsByKey([...input.prev.workloads])
  const currGroups = groupWorkloadsByKey([...input.curr.workloads])
  const commonKeys = Array.filter([...currGroups.keys()], (key) => prevGroups.has(key))
  const addedWorkloads = toPresenceEntries(
    Array.filter([...currGroups.keys()], (key) => !prevGroups.has(key)),
    currGroups,
  )
  const removedWorkloads = toPresenceEntries(
    Array.filter([...prevGroups.keys()], (key) => !currGroups.has(key)),
    prevGroups,
  )
  const prevByRowKey = new Map(
    Array.map(input.prev.workloads, (row) => [`${row.suite}::${row.workload}::${row.target}`, row]),
  )
  const workloadDiffs = Array.getSomes(
    Array.map(input.curr.workloads, (currRow) => {
      const prevRow = prevByRowKey.get(`${currRow.suite}::${currRow.workload}::${currRow.target}`)
      if (Predicate.isNullish(prevRow)) {
        return Option.none<WorkloadDiffRow>()
      }
      const groupKey = `${currRow.suite}::${currRow.workload}`
      return Option.some(
        buildWorkloadDiffRow({
          prevRow,
          currRow,
          prevGroup: prevGroups.get(groupKey) ?? Array.empty<WorkloadResult>(),
          currGroup: currGroups.get(groupKey) ?? Array.empty<WorkloadResult>(),
        }),
      )
    }),
  )
  const compileDiffs = buildCompileDiffs([...input.prev.compile], [...input.curr.compile])
  const scalingDiffs = buildScalingDiffs([...input.prev.scaling], [...input.curr.scaling])
  const { improvements, regressions } = buildHighlights(workloadDiffs)
  const comparison: RunComparison = {
    prev_id: input.prevId,
    curr_id: input.currId,
    prev_path: input.prevPath,
    curr_path: input.currPath,
    prev_host: input.prev.host,
    curr_host: input.curr.host,
    prev_tky_commit: input.prev.tools.tky_commit,
    curr_tky_commit: input.curr.tools.tky_commit,
    cpu_mismatch: cpuMismatch,
    allow_cpu_mismatch: allowCpuMismatch,
    summary: buildSummary({
      prev: input.prev,
      curr: input.curr,
      commonCount: commonKeys.length,
      addedCount: addedWorkloads.length,
      removedCount: removedWorkloads.length,
      diffs: workloadDiffs,
      compileDiffs,
    }),
    improvements,
    regressions,
    workload_diffs: workloadDiffs,
    compile_diffs: compileDiffs,
    scaling_diffs: scalingDiffs,
    added_workloads: addedWorkloads,
    removed_workloads: removedWorkloads,
  }
  return comparison
})
