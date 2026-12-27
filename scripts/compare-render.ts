import { Array, Option, Predicate } from 'effect'

import type {
  HighlightItem,
  NumericDelta,
  RatioShift,
  RunComparison,
  WorkloadDiffRow,
  WorkloadPresenceEntry,
} from './compare.ts'

const DECIMALS = 2
const SHORT_SHA_LEN = 8

const formatFixed = (value: number | undefined): string => (Predicate.isNullish(value) ? '-' : value.toFixed(DECIMALS))

const formatBytes = (value: number | undefined): string =>
  Predicate.isNullish(value) ? '-' : value.toLocaleString('en-US')

const formatSigned = (value: number): string => `${value > 0 ? '+' : ''}${value}`

const formatSignedFixed = (value: number, suffix = ''): string =>
  `${value > 0 ? '+' : ''}${value.toFixed(DECIMALS)}${suffix}`

const formatDelta = (delta: NumericDelta | undefined, unit: string, isBytes: boolean): string => {
  if (Predicate.isNullish(delta)) {
    return '-'
  }
  const prevStr = isBytes ? formatBytes(delta.prev) : delta.prev.toFixed(DECIMALS)
  const currStr = isBytes ? formatBytes(delta.curr) : delta.curr.toFixed(DECIMALS)
  const diffStr = isBytes
    ? `${delta.delta > 0 ? '+' : ''}${delta.delta.toLocaleString('en-US')}`
    : formatSignedFixed(delta.delta)
  return `${prevStr} -> ${currStr} ${unit} (${diffStr}, ${formatSignedFixed(delta.delta_pct, '%')})`
}

const formatRatioShift = (shift: RatioShift): string => {
  if (Predicate.isNullish(shift.prev) && Predicate.isNullish(shift.curr)) {
    return '-'
  }
  const prev = Predicate.isNumber(shift.prev) ? `${shift.prev.toFixed(DECIMALS)}x` : '-'
  const curr = Predicate.isNumber(shift.curr) ? `${shift.curr.toFixed(DECIMALS)}x` : '-'
  return `${prev} -> ${curr}`
}

const shortSha = (sha: string): string => (sha.length > SHORT_SHA_LEN ? sha.slice(0, SHORT_SHA_LEN) : sha)

const renderHighlightSection = (title: string, items: HighlightItem[]): string[] => {
  if (Array.isReadonlyArrayEmpty(items)) {
    return [`## ${title}`, '', 'None.', '']
  }
  const rows = Array.map(
    items,
    (item) => `| ${item.suite} | ${item.workload} | \`${item.target}\` | ${item.metric} | ${item.summary} |`,
  )
  return [
    `## ${title}`,
    '',
    '| Suite | Workload | Target | Metric | Change |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ]
}

const renderSizeDiffColumn = (row: WorkloadDiffRow): string => {
  const parts = Array.getSomes([
    Predicate.isNotNullish(row.size_raw) ? Option.some(`raw ${formatDelta(row.size_raw, 'B', true)}`) : Option.none(),
    Predicate.isNotNullish(row.size_stripped)
      ? Option.some(`strip ${formatDelta(row.size_stripped, 'B', true)}`)
      : Option.none(),
    Predicate.isNotNullish(row.size_zstd) ? Option.some(`zst ${formatDelta(row.size_zstd, 'B', true)}`) : Option.none(),
    Predicate.isNotNullish(row.size_gzip) ? Option.some(`gz ${formatDelta(row.size_gzip, 'B', true)}`) : Option.none(),
    Predicate.isNotNullish(row.size_brotli)
      ? Option.some(`br ${formatDelta(row.size_brotli, 'B', true)}`)
      : Option.none(),
  ])
  return Array.isReadonlyArrayNonEmpty(parts) ? parts.join('<br>') : '-'
}

const renderPresenceSection = (title: string, entries: WorkloadPresenceEntry[]): string[] => {
  if (Array.isReadonlyArrayEmpty(entries)) {
    return [`## ${title}`, '', 'None.', '']
  }
  const rows = Array.map(
    entries,
    (entry) => `| ${entry.suite} | ${entry.workload} | ${entry.targets.map((target) => `\`${target}\``).join(', ')} |`,
  )
  return [`## ${title}`, '', '| Suite | Workload | Targets |', '| --- | --- | --- |', ...rows, '']
}

const renderRuntimeCell = (row: WorkloadDiffRow): string => {
  if (row.status === 'fixed') {
    return `CRASH -> ${formatFixed(row.curr_ms)} ms (FIXED)`
  }
  if (row.status === 'regressed_crash') {
    return `${formatFixed(row.prev_ms)} ms -> CRASH (REGRESSED)`
  }
  if (row.status === 'both_failed') {
    return 'CRASH -> CRASH'
  }
  const pct = Predicate.isNumber(row.delta_pct) ? formatSignedFixed(row.delta_pct, '%') : '-'
  return `${formatFixed(row.prev_ms)} -> ${formatFixed(row.curr_ms)} ms (${formatFixed(row.speedup)}x, ${pct})`
}

export const renderComparisonReport = (comparison: RunComparison): string => {
  const { summary } = comparison
  const cpuBanner = comparison.cpu_mismatch
    ? [
        `> **WARNING — CPU MISMATCH OVERRIDDEN (\`--allow-cpu-mismatch\`)**: \`prev\` ran on \`${comparison.prev_host.cpu_model}\` (\`${comparison.prev_host.hostname}\`) while \`curr\` ran on \`${comparison.curr_host.cpu_model}\` (\`${comparison.curr_host.hostname}\`). Cross-CPU ratios are informational only.`,
        '',
      ]
    : [
        `> **Single-host CPU check passed**: Both \`prev\` and \`curr\` ran on **${comparison.curr_host.cpu_model}** (\`${comparison.prev_host.hostname}\` -> \`${comparison.curr_host.hostname}\`, ${comparison.curr_host.logical_cpus} logical CPUs).`,
        '',
      ]
  const execRows = [
    `| Common / Added / Removed workloads | ${summary.common_workloads} / ${summary.added_workloads} / ${summary.removed_workloads} (${summary.common_rows} paired rows) |`,
    `| \`tky-*\` runtime geomean speedup | ${Predicate.isNumber(summary.tky_geomean_speedup) ? `**${summary.tky_geomean_speedup.toFixed(DECIMALS)}x**` : '-'} (${summary.tky_paired_speed_rows} paired rows) |`,
    `| \`tky-*\` runtime median speedup | ${Predicate.isNumber(summary.tky_median_speedup) ? `**${summary.tky_median_speedup.toFixed(DECIMALS)}x**` : '-'} |`,
    `| P0 findings (CRITICAL >=10x) | ${summary.p0.prev} -> ${summary.p0.curr} (${formatSigned(summary.p0.delta)}) [crit: ${summary.p0_critical_10x.prev} -> ${summary.p0_critical_10x.curr} (${formatSigned(summary.p0_critical_10x.delta)})] |`,
    `| P1 findings | ${summary.p1.prev} -> ${summary.p1.curr} (${formatSigned(summary.p1.delta)}) |`,
    `| Fairness verified / pending | ${summary.fairness_verified.prev} -> ${summary.fairness_verified.curr} / ${summary.fairness_pending.prev} -> ${summary.fairness_pending.curr} |`,
    `| Perceus RC leaks | ${summary.rc_leaks.prev} -> ${summary.rc_leaks.curr} (${formatSigned(summary.rc_leaks.delta)}) |`,
    `| Aggregate compile time (\`tky-*\`) | ${formatDelta(summary.compile_total_ms, 'ms', false)} |`,
    `| Aggregate native raw / stripped (\`tky-native\`) | ${formatDelta(summary.native_raw_bytes, 'B', true)} / ${formatDelta(summary.native_stripped_bytes, 'B', true)} |`,
    `| Aggregate Wasm raw / zst / gz / br (\`tky-wasm-*\`) | ${formatDelta(summary.wasm_raw_bytes, 'B', true)} / ${formatDelta(summary.wasm_zstd_bytes, 'B', true)} / ${formatDelta(summary.wasm_gzip_bytes, 'B', true)} / ${formatDelta(summary.wasm_brotli_bytes, 'B', true)} |`,
    `| Aggregate peak RSS (\`tky-*\`) | ${formatDelta(summary.peak_rss_total_kib, 'KiB', false)} |`,
  ]
  const detailRows = Array.map(
    comparison.workload_diffs,
    (row) =>
      `| ${row.suite} | ${row.workload} | \`${row.target}\` | ${renderRuntimeCell(row)} | ${formatRatioShift(row.tky_go_ratio)} | ${formatRatioShift(row.tky_moonbit_ratio)} | ${formatRatioShift(row.tky_blood_ratio)} | ${formatRatioShift(row.tky_rust_ratio)} | ${formatRatioShift(row.tky_js_ratio)} | ${formatDelta(row.rss_kib, 'KiB', false)} | ${renderSizeDiffColumn(row)} | ${formatDelta(row.compile_ms, 'ms', false)} |`,
  )
  const compileSection = Array.isReadonlyArrayNonEmpty(comparison.compile_diffs)
    ? [
        '## Compile Metric Diffs (`suite-compile`)',
        '',
        '| Workload | Target | Cold Release Δ | Warm Leaf Δ | Warm Root Δ | Cold Dev Δ | Warm Leaf Dev Δ | Check Δ | Raw Size Δ | Stripped Size Δ |',
        '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
        ...Array.map(
          comparison.compile_diffs,
          (row) =>
            `| ${row.workload} | \`${row.target}\` | ${formatDelta(row.cold_release_ms, 'ms', false)} | ${formatDelta(row.warm_leaf_ms, 'ms', false)} | ${formatDelta(row.warm_root_ms, 'ms', false)} | ${formatDelta(row.cold_dev_ms, 'ms', false)} | ${formatDelta(row.warm_leaf_dev_ms, 'ms', false)} | ${formatDelta(row.check_ms, 'ms', false)} | ${formatDelta(row.size_raw, 'B', true)} | ${formatDelta(row.size_stripped, 'B', true)} |`,
        ),
        '',
      ]
    : []
  const cliCommandSection = Array.isReadonlyArrayNonEmpty(comparison.cli_command_diffs)
    ? [
        '## Basic CLI Command Diffs (fmt / check / test / prove)',
        '',
        '| Workload | Command | Target | Invocation | Cold Δ | Warm Δ |',
        '| --- | --- | --- | --- | --- | --- |',
        ...Array.map(
          comparison.cli_command_diffs,
          (row) =>
            `| ${row.workload} | \`${row.command}\` | \`${row.target}\` | \`${row.invocation}\` | ${formatDelta(row.cold_ms, 'ms', false)} | ${formatDelta(row.warm_ms, 'ms', false)} |`,
        ),
        '',
      ]
    : []
  const scalingSection = Array.isReadonlyArrayNonEmpty(comparison.scaling_diffs)
    ? [
        '## Parallel Scaling Diffs (8T Speedup)',
        '',
        '| Suite | Workload | Target | 8T Speedup `prev -> curr` | Δ | Break `prev -> curr` |',
        '| --- | --- | --- | ---: | ---: | --- |',
        ...Array.map(
          comparison.scaling_diffs,
          (row) =>
            `| ${row.suite} | ${row.workload} | \`${row.target}\` | ${row.speedup_8t_prev.toFixed(DECIMALS)}x -> ${row.speedup_8t_curr.toFixed(DECIMALS)}x | ${formatSignedFixed(row.delta, 'x')} | ${row.break_prev ? 'yes' : 'no'} -> ${row.break_curr ? 'yes' : 'no'} |`,
        ),
        '',
      ]
    : []
  const lines = [
    `# Benchmark Run Comparison: \`${comparison.prev_id}\` -> \`${comparison.curr_id}\``,
    '',
    ...cpuBanner,
    `- **Previous**: \`${comparison.prev_id}\` (tky \`${shortSha(comparison.prev_tky_commit)}\`${Predicate.isString(comparison.prev_path) ? `, \`${comparison.prev_path}\`` : ''})`,
    `- **Current**: \`${comparison.curr_id}\` (tky \`${shortSha(comparison.curr_tky_commit)}\`${Predicate.isString(comparison.curr_path) ? `, \`${comparison.curr_path}\`` : ''})`,
    '',
    '## Executive Summary',
    '',
    '| Metric | Value |',
    '| --- | --- |',
    ...execRows,
    '',
    ...renderHighlightSection('Key Improvements', comparison.improvements),
    ...renderHighlightSection('Key Regressions', comparison.regressions),
    '## Per-Workload Detailed Diff',
    '',
    '| Suite | Workload | Target | Runtime `prev -> curr` | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | Peak RSS Δ | Binary & Wasm Size Δ | Compile Time Δ |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...detailRows,
    '',
    ...compileSection,
    ...cliCommandSection,
    ...scalingSection,
    ...renderPresenceSection('Added Workloads', comparison.added_workloads),
    ...renderPresenceSection('Removed Workloads', comparison.removed_workloads),
  ]
  return `${lines.join('\n')}\n`
}
