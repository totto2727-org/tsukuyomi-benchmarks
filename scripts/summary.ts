import { Array, Option, Predicate } from 'effect'

import type {
  BenchmarkV2Report,
  CliCommandMetric,
  CompileMetric,
  ScalingResult,
  TriageItem,
  WorkloadResult,
} from './schema.ts'
import { isUnresolvedTriageItem } from './triage.ts'

const DECIMALS = 2

const formatBytes = (value: number | undefined): string =>
  Predicate.isNullish(value) ? '-' : value.toLocaleString('en-US')

const formatFixed = (value: number | undefined): string => (Predicate.isNullish(value) ? '-' : value.toFixed(DECIMALS))

const formatRatio = (item: TriageItem): string =>
  item.category === 'rc_leak' ? `${item.ratio} live` : `${item.ratio.toFixed(DECIMALS)}x`

const renderWorkloadRow = (row: WorkloadResult): string => {
  const cols = [
    row.suite,
    row.workload,
    `\`${row.target}\``,
    row.median_ms.toFixed(DECIMALS),
    row.min_ms.toFixed(DECIMALS),
    row.p95_ms.toFixed(DECIMALS),
    formatFixed(row.peak_rss_mib),
    Predicate.isNullish(row.live_allocations) ? '-' : String(row.live_allocations),
    formatBytes(row.size?.size_bytes_raw),
    formatBytes(row.size?.size_bytes_stripped),
    formatBytes(row.size?.size_bytes_gzip),
    formatBytes(row.size?.size_bytes_brotli),
    Predicate.isNullish(row.size?.wasm_imports_count) ? '-' : String(row.size.wasm_imports_count),
  ]
  return `| ${cols.join(' | ')} |`
}

const renderCompileRow = (row: CompileMetric): string =>
  `| ${row.workload} | \`${row.target}\` | ${formatFixed(row.cold_release_ms)} | ${formatFixed(row.warm_leaf_ms)} | ${formatFixed(row.warm_root_ms)} | ${formatFixed(row.cold_dev_ms)} | ${formatFixed(row.warm_leaf_dev_ms)} | ${formatFixed(row.check_ms)} | ${formatBytes(row.size?.size_bytes_raw)} | ${formatBytes(row.size?.size_bytes_stripped)} | ${formatBytes(row.size?.size_bytes_gzip)} | ${formatBytes(row.size?.size_bytes_brotli)} | ${row.verified ? 'ok' : 'FAIL'} |`

const renderCliCommandRow = (row: CliCommandMetric): string =>
  `| ${row.workload} | \`${row.command}\` | \`${row.target}\` | \`${row.invocation}\` | ${formatFixed(row.cold_ms)} | ${formatFixed(row.warm_ms)} | ${row.verified ? 'ok' : 'FAIL'} | ${row.note ?? ''} |`

const renderScalingRow = (row: ScalingResult): string =>
  `| ${row.suite} | ${row.workload} | \`${row.target}\` | ${row.threads_1_ms.toFixed(DECIMALS)} | ${row.threads_2_ms.toFixed(DECIMALS)} | ${row.threads_4_ms.toFixed(DECIMALS)} | ${row.threads_8_ms.toFixed(DECIMALS)} | ${row.speedup_8t.toFixed(DECIMALS)}x | ${row.scaling_break ? 'YES (P0)' : 'no'} |`

const renderTriageSection = (title: string, items: TriageItem[]): string[] => {
  if (Array.isReadonlyArrayEmpty(items)) {
    return [`## ${title}`, '', 'None.', '']
  }
  const rows = Array.map(items, (item) => {
    const sev = item.critical_10x ? `${item.severity} CRITICAL >=10x` : item.severity
    return `| ${sev} | ${item.category} | ${item.suite} | ${item.workload} | \`${item.target}\` vs \`${item.competitor}\` | ${formatRatio(item)} | ${item.reason} |`
  })
  return [
    `## ${title}`,
    '',
    '| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |',
    '| --- | --- | --- | --- | --- | ---: | --- |',
    ...rows,
    '',
  ]
}

const renderFairnessSection = (items: TriageItem[]): string[] => {
  if (Array.isReadonlyArrayEmpty(items)) {
    return []
  }
  const rows = Array.map(items, (item) => {
    const audit = Option.fromUndefinedOr(item.fairness_audit)
    const status = Option.getOrElse(
      Option.map(audit, (val) => val.audit_status),
      () => 'pending',
    )
    const impl = Option.getOrElse(
      Option.map(audit, (val) => val.impl_alloc_copy),
      () => 'pending',
    )
    const api = Option.getOrElse(
      Option.map(audit, (val) => val.api_buffering),
      () => 'pending',
    )
    const algo = Option.getOrElse(
      Option.map(audit, (val) => val.algorithm_equivalence),
      () => 'pending',
    )
    const flags = Option.getOrElse(
      Option.map(audit, (val) => val.build_opt_strip_flags),
      () => 'pending',
    )
    const note = Option.getOrElse(
      Option.map(audit, (val) => val.audit_note),
      () => '',
    )
    return `| ${item.workload} | \`${item.target}\` vs \`${item.competitor}\` | ${item.category} | ${item.ratio.toFixed(DECIMALS)}x | ${status} | ${impl} | ${api} | ${algo} | ${flags} | ${note} |`
  })
  return [
    '## 4-Axis Fairness Reverse-Audit Details',
    '',
    '| Workload | Pair | Category | Ratio | Status | impl_alloc_copy | api_buffering | algorithm_equivalence | build_opt_strip_flags | Note |',
    '| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ]
}

const renderHeader = (report: BenchmarkV2Report): string[] => [
  '# Tsukuyomi Benchmark v2 Summary',
  '',
  `- **Timestamp**: ${report.timestamp}`,
  `- **Host**: \`${report.host.hostname}\` — **${report.host.cpu_model}** (${report.host.logical_cpus} logical CPUs, ${report.host.os}/${report.host.arch}, kernel ${report.host.kernel}, load \`${report.host.load_avg_before}\`)`,
  `- **Single-host ABBA integrity**: All ratios computed exclusively from \`${report.host.hostname}\`.`,
  `- **Tsukuyomi**: \`${report.tools.tky}\` (commit \`${report.tools.tky_commit}\`)`,
  `- **Go**: \`${report.tools.go ?? 'unavailable'}\` | **MoonBit**: \`${report.tools.moon ?? 'unavailable'}\` | **Blood**: \`${report.tools.blood}\` | **Rust**: \`${report.tools.rustc}\` | **Node**: \`${report.tools.node}\` | **NSH**: \`${report.tools.nsh}\``,
  `- **Wasm tools**: \`${report.tools.wasm_opt}\` | \`${report.tools.wasm_tools}\` | \`${report.tools.wasm_ld ?? 'unavailable'}\` | \`${report.tools.wasmtime}\``,
  `- **Iterations**: ${report.iterations} ABBA rounds (warmup ${report.warmup})`,
  '',
]

const renderNaSection = (report: BenchmarkV2Report): string[] => {
  if (Array.isReadonlyArrayEmpty(report.na_entries)) {
    return []
  }
  const rows = Array.map(
    report.na_entries,
    (entry) => `| ${entry.suite} | ${entry.workload} | \`${entry.target}\` | ${entry.reason} |`,
  )
  return [
    '## Justified N/A Entries',
    '',
    '| Suite | Workload | Target | Reason |',
    '| --- | --- | --- | --- |',
    ...rows,
    '',
  ]
}

export const renderSummary = (report: BenchmarkV2Report): string => {
  const unresolved = Array.filter(report.triage, isUnresolvedTriageItem)
  const p0Items = Array.filter(unresolved, (item) => item.severity === 'P0')
  const p1Items = Array.filter(unresolved, (item) => item.severity === 'P1')
  const fairnessPending = Array.filter(
    report.triage,
    (item) => item.severity === 'FAIRNESS_AUDIT_NEEDED' && item.fairness_audit?.audit_status !== 'verified_fair',
  )
  const fairnessAll = Array.filter(report.triage, (item) => item.severity === 'FAIRNESS_AUDIT_NEEDED')
  const scalingBlock = Array.isReadonlyArrayNonEmpty(report.scaling)
    ? [
        '## Parallel Scaling (1 / 2 / 4 / 8 Threads)',
        '',
        '| Suite | Workload | Target | 1T ms | 2T ms | 4T ms | 8T ms | Speedup 8T | Break? |',
        '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |',
        ...Array.map(report.scaling, renderScalingRow),
        '',
      ]
    : []
  const compileBlock = Array.isReadonlyArrayNonEmpty(report.compile)
    ? [
        '## Compile & Artifact Sizes (suite-compile)',
        '',
        '| Workload | Target | Cold Release ms | Warm Leaf ms | Warm Root ms | Cold Dev ms | Warm Leaf Dev ms | Check ms | Raw B | Stripped B | Gzip B | Brotli B | Check |',
        '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
        ...Array.map(report.compile, renderCompileRow),
        '',
      ]
    : []
  const cliBlock =
    Predicate.isNotNullish(report.cli_commands) && Array.isReadonlyArrayNonEmpty(report.cli_commands)
      ? [
          '## Basic CLI Commands (fmt / check / test / prove)',
          '',
          '| Workload | Command | Target | Invocation | Cold ms | Warm ms | Check | Note |',
          '| --- | --- | --- | --- | ---: | ---: | --- | --- |',
          ...Array.map(report.cli_commands, renderCliCommandRow),
          '',
        ]
      : []
  const lines = [
    ...renderHeader(report),
    ...compileBlock,
    ...cliBlock,
    '## Workloads (Release Native & Wasm)',
    '',
    '| Suite | Workload | Target | Median ms | Min ms | P95 ms | Peak RSS MiB | Live Allocs | Raw B | Stripped B | Gzip B | Brotli B | Wasm Imports |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...Array.map(report.workloads, renderWorkloadRow),
    '',
    ...scalingBlock,
    ...renderTriageSection('Unresolved P0 Findings', p0Items),
    ...renderTriageSection('Unresolved P1 Findings', p1Items),
    ...renderTriageSection('Pending FAIRNESS_AUDIT_NEEDED', fairnessPending),
    ...renderFairnessSection(fairnessAll),
    ...renderNaSection(report),
  ]
  return `${lines.join('\n')}\n`
}
