import { Array, Predicate } from 'effect'

import type { HighlightItem, WorkloadDiffRow } from './compare.ts'

const DECIMALS = 2
const PERCENT_SCALE = 100
const SIGNIFICANT_CHANGE_PCT = 5
const MAX_HIGHLIGHTS = 15
const CRASH_SCORE = PERCENT_SCALE * PERCENT_SCALE

const formatFixed = (value: number | undefined): string => (Predicate.isNullish(value) ? '-' : value.toFixed(DECIMALS))

const formatBytes = (value: number | undefined): string =>
  Predicate.isNullish(value) ? '-' : value.toLocaleString('en-US')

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

const sortTop = (items: HighlightItem[]): HighlightItem[] =>
  [...items].toSorted((left, right) => right.score - left.score).slice(0, MAX_HIGHLIGHTS)

export const buildHighlights = (
  diffs: WorkloadDiffRow[],
): { improvements: HighlightItem[]; regressions: HighlightItem[] } => {
  const collected = Array.map(
    Array.filter(diffs, (row) => row.target.startsWith('tky-')),
    collectRowHighlights,
  )
  return {
    improvements: sortTop(Array.flatMap(collected, (item) => item.imp)),
    regressions: sortTop(Array.flatMap(collected, (item) => item.reg)),
  }
}
