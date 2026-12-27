import { Array, Option, Predicate } from 'effect'

import type {
  BenchmarkV2Report,
  ChecksumCheckRow,
  CliCommandMetric,
  CompileMetric,
  ScalingResult,
  TargetKind,
  TriageItem,
  WorkloadResult,
} from './schema.ts'
import { isUnresolvedTriageItem } from './triage.ts'

const DECIMALS = 2
const KIB_PER_MIB = 1024

const formatBytes = (value: number | undefined): string =>
  Predicate.isNullish(value) ? '-' : value.toLocaleString('en-US')

const formatFixed = (value: number | undefined): string => (Predicate.isNullish(value) ? '-' : value.toFixed(DECIMALS))

const formatRatio = (value: number | undefined): string =>
  Predicate.isNullish(value) ? '-' : `${value.toFixed(DECIMALS)}x`

const formatKib = (row: WorkloadResult): string => {
  if (Predicate.isNumber(row.peak_rss_kib)) {
    return row.peak_rss_kib.toFixed(DECIMALS)
  }
  if (Predicate.isNumber(row.peak_rss_bytes)) {
    return (row.peak_rss_bytes / KIB_PER_MIB).toFixed(DECIMALS)
  }
  return '-'
}

const findCompetitorRatio = (opts: {
  row: WorkloadResult
  byGroup: Map<string, WorkloadResult[]>
  competitor: TargetKind
}): number | undefined => {
  if (!opts.row.target.startsWith('tky-') || opts.row.median_ms <= 0) {
    return undefined
  }
  const peers = opts.byGroup.get(`${opts.row.suite}::${opts.row.workload}`) ?? []
  const comp = Array.findFirst(peers, (item) => item.target === opts.competitor)
  if (Option.isNone(comp) || comp.value.median_ms <= 0) {
    return undefined
  }
  return opts.row.median_ms / comp.value.median_ms
}

const renderRuntimeRow = (row: WorkloadResult, byGroup: Map<string, WorkloadResult[]>): string => {
  const isWasm = row.target.includes('wasm')
  const goRatio = isWasm ? undefined : findCompetitorRatio({ row, byGroup, competitor: 'go-native' })
  const mbtRatio = findCompetitorRatio({
    row,
    byGroup,
    competitor: isWasm ? 'moonbit-wasm-gc' : 'moonbit-native',
  })
  const bloodRatio = findCompetitorRatio({
    row,
    byGroup,
    competitor: isWasm ? 'blood-wasm' : 'blood-native',
  })
  const rustRatio = findCompetitorRatio({
    row,
    byGroup,
    competitor: isWasm ? 'rust-wasm32-wasip2' : 'rust-native',
  })
  const jsRatio = isWasm ? undefined : findCompetitorRatio({ row, byGroup, competitor: 'js-node' })
  const nshRatio = isWasm ? undefined : findCompetitorRatio({ row, byGroup, competitor: 'nsh-native' })
  const maxVal = row.max_ms ?? (Array.isReadonlyArrayNonEmpty(row.samples_ms) ? Math.max(...row.samples_ms) : undefined)
  const cols = [
    row.suite,
    row.workload,
    `\`${row.target}\``,
    row.build_profile ?? 'release',
    row.runtime ?? '-',
    row.median_ms.toFixed(DECIMALS),
    row.min_ms.toFixed(DECIMALS),
    row.p95_ms.toFixed(DECIMALS),
    formatFixed(maxVal),
    formatRatio(goRatio),
    formatRatio(mbtRatio),
    formatRatio(bloodRatio),
    formatRatio(rustRatio),
    formatRatio(jsRatio),
    formatRatio(nshRatio),
    formatFixed(row.compile_ms),
    formatKib(row),
    formatFixed(row.peak_rss_mib),
    Predicate.isNullish(row.live_allocations) ? '-' : String(row.live_allocations),
  ]
  return `| ${cols.join(' | ')} |`
}

const renderSizeRow = (row: WorkloadResult): string =>
  `| ${row.suite} | ${row.workload} | \`${row.target}\` | ${formatBytes(row.size?.size_bytes_raw)} | ${formatBytes(row.size?.size_bytes_stripped)} | ${formatBytes(row.size?.size_bytes_zstd)} | ${formatBytes(row.size?.size_bytes_gzip)} | ${formatBytes(row.size?.size_bytes_brotli)} | ${Predicate.isNullish(row.size?.wasm_imports_count) ? '-' : String(row.size.wasm_imports_count)} |`

const renderCompileRow = (row: CompileMetric): string =>
  `| ${row.workload} | \`${row.target}\` | ${formatFixed(row.cold_release_ms)} | ${formatFixed(row.warm_leaf_ms)} | ${formatFixed(row.warm_root_ms)} | ${formatFixed(row.cold_dev_ms)} | ${formatFixed(row.warm_leaf_dev_ms)} | ${formatFixed(row.check_ms)} | ${formatBytes(row.size?.size_bytes_raw)} | ${formatBytes(row.size?.size_bytes_stripped)} | ${formatBytes(row.size?.size_bytes_zstd)} | ${formatBytes(row.size?.size_bytes_gzip)} | ${formatBytes(row.size?.size_bytes_brotli)} | ${row.verified ? 'ok' : 'FAIL'} |`

const renderCliCommandRow = (row: CliCommandMetric): string =>
  `| ${row.workload} | \`${row.command}\` | \`${row.target}\` | \`${row.invocation}\` | ${formatFixed(row.cold_ms)} | ${formatFixed(row.warm_ms)} | ${row.verified ? 'ok' : 'FAIL'} | ${row.note ?? ''} |`

const renderDevOverheadSection = (workloads: WorkloadResult[]): string[] => {
  const devRows = Array.filter(workloads, (row) => row.workload.endsWith('__dev') || row.build_profile === 'dev')
  if (Array.isReadonlyArrayEmpty(devRows)) {
    return []
  }
  const byKey = new Map(Array.map(workloads, (row) => [`${row.suite}::${row.workload}::${row.target}`, row]))
  const rows = Array.getSomes(
    Array.map(devRows, (dev) => {
      const baseName = dev.workload.endsWith('__dev') ? dev.workload.slice(0, -'__dev'.length) : dev.workload
      const rel = byKey.get(`${dev.suite}::${baseName}::${dev.target}`)
      if (Predicate.isNullish(rel) || rel.workload === dev.workload || rel.median_ms <= 0) {
        return Option.none<string>()
      }
      const ratio = dev.median_ms / rel.median_ms
      return Option.some(
        `| ${dev.suite} | ${baseName} | \`${dev.target}\` | ${rel.median_ms.toFixed(DECIMALS)} | ${dev.median_ms.toFixed(DECIMALS)} | ${ratio.toFixed(DECIMALS)}x |`,
      )
    }),
  )
  if (Array.isReadonlyArrayEmpty(rows)) {
    return []
  }
  return [
    '## Representative --dev vs --release Runtime Overhead',
    '',
    '| Suite | Workload | Target | Release ms | Dev ms | Dev/Release |',
    '| --- | --- | --- | ---: | ---: | ---: |',
    ...rows,
    '',
  ]
}

const renderScalingRow = (row: ScalingResult): string =>
  `| ${row.suite} | ${row.workload} | \`${row.target}\` | ${row.threads_1_ms.toFixed(DECIMALS)} | ${row.threads_2_ms.toFixed(DECIMALS)} | ${row.threads_4_ms.toFixed(DECIMALS)} | ${row.threads_8_ms.toFixed(DECIMALS)} | ${row.speedup_8t.toFixed(DECIMALS)}x | ${row.scaling_break ? 'YES (P0)' : 'no'} |`

const renderTriageSection = (title: string, items: TriageItem[]): string[] => {
  if (Array.isReadonlyArrayEmpty(items)) {
    return [`## ${title}`, '', 'None.', '']
  }
  const rows = Array.map(items, (item) => {
    const sev = item.critical_10x ? `${item.severity} CRITICAL >=10x` : item.severity
    const ratio = item.category === 'rc_leak' ? `${item.ratio} live` : `${item.ratio.toFixed(DECIMALS)}x`
    return `| ${sev} | ${item.category} | ${item.suite} | ${item.workload} | \`${item.target}\` vs \`${item.competitor}\` | ${ratio} | ${item.reason} |`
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

const renderFairnessDetails = (items: TriageItem[]): string[] => {
  if (Array.isReadonlyArrayEmpty(items)) {
    return []
  }
  const rows = Array.map(items, (item) => {
    const audit = item.fairness_audit
    return `| ${item.workload} | \`${item.target}\` vs \`${item.competitor}\` | ${item.category} | ${item.ratio.toFixed(DECIMALS)}x | ${audit?.audit_status ?? 'pending'} | ${audit?.impl_alloc_copy ?? 'pending'} | ${audit?.api_buffering ?? 'pending'} | ${audit?.algorithm_equivalence ?? 'pending'} | ${audit?.build_opt_strip_flags ?? 'pending'} | ${audit?.audit_note ?? ''} |`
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

const renderChecksumSection = (report: BenchmarkV2Report, checksumRows: ChecksumCheckRow[]): string[] => {
  const rows = Array.map(checksumRows, (row) => {
    const pairs = Array.map(Object.entries(row.targets), ([target, sum]) => `\`${target}\`: \`${sum}\``).join('<br>')
    const tkyRow = Array.findFirst(
      report.workloads,
      (item) => item.suite === row.suite && item.workload === row.workload && item.target === 'tky-native',
    )
    const liveAllocs =
      Option.isSome(tkyRow) && Predicate.isNumber(tkyRow.value.live_allocations)
        ? String(tkyRow.value.live_allocations)
        : '-'
    const leakHits =
      Option.isSome(tkyRow) && Predicate.isNumber(tkyRow.value.rc_leak_stderr_hits)
        ? String(tkyRow.value.rc_leak_stderr_hits)
        : '-'
    return `| ${row.suite} | ${row.workload} | \`${row.expected}\` | ${pairs} | ${row.matched ? 'PASS' : 'FAIL'} | ${liveAllocs} | ${leakHits} |`
  })
  return [
    '## Checksum & Perceus RC Leak Proof (`TKY_RT_STATS=1`)',
    '',
    '| Suite | Workload | Expected Checksum | Target Checksums | Match | `tky` Live Allocs | Stderr Leak Hits |',
    '| --- | --- | --- | --- | --- | ---: | ---: |',
    ...rows,
    '',
  ]
}

const renderGateSection = (report: BenchmarkV2Report): string[] => {
  const { gates } = report
  if (Predicate.isNullish(gates)) {
    return []
  }
  const reasons = Array.isReadonlyArrayNonEmpty(gates.rejection_reasons)
    ? Array.map(gates.rejection_reasons, (reason) => `- Rejection: ${reason}`)
    : ['- All submit gates passed.']
  return [
    '## Quality, Fairness & Cleanup Gates',
    '',
    '| Gate | Status | Details |',
    '| --- | --- | --- |',
    `| Bit-exact checksums | ${gates.checksum_passed ? 'PASS' : 'FAIL'} | ${gates.checksum_failures.length} failure(s) |`,
    `| Perceus RC leaks (\`TKY_RT_STATS=1\`) | ${gates.rc_leak_passed ? 'PASS' : 'FAIL'} | ${gates.rc_leak_failures.length} failure(s) |`,
    `| Staging cleanup & lock release | ${gates.cleanup_passed ? 'PASS' : 'FAIL'} | \`cleanupVerified=${String(report.cleanupVerified ?? false)}\` |`,
    `| 4-axis fairness reverse-audit | ${gates.fairness_pending_count === 0 ? 'PASS' : 'FAIL'} | ${gates.fairness_verified_count} verified / ${gates.fairness_pending_count} pending |`,
    `| Inferiority triage counts | INFO | P0=${gates.p0_count} (CRITICAL >=10x: ${gates.p0_critical_10x_count}), P1=${gates.p1_count} |`,
    `| Submit allowed | ${gates.submit_allowed ? 'YES' : 'NO'} | ${gates.submit_allowed ? 'Eligible for submission' : 'Blocked by fail-closed gate'} |`,
    '',
    ...reasons,
    '',
  ]
}

const renderCleanupSection = (report: BenchmarkV2Report): string[] => {
  const { cleanup } = report
  if (Predicate.isNullish(cleanup)) {
    return []
  }
  const entries = Array.isReadonlyArrayNonEmpty(cleanup.tmp_tky_bench_entries)
    ? cleanup.tmp_tky_bench_entries.join(', ')
    : '(empty)'
  return [
    '## Staging & Cleanup Proof',
    '',
    '| Check | Value |',
    '| --- | --- |',
    `| Staging directory | \`${cleanup.staging_dir}\` |`,
    `| Exclusive lock path | \`${cleanup.lock_path}\` |`,
    `| Staging removed | \`${String(cleanup.staging_removed)}\` |`,
    `| Remaining \`/tmp/tky-bench-*\` | ${entries} |`,
    `| Residual processes | \`${cleanup.residual_processes}\` |`,
    `| Lock released | \`${String(cleanup.lock_released)}\` |`,
    `| \`cleanupVerified\` | \`${String(cleanup.cleanup_verified)}\` |`,
    '',
  ]
}

export interface RenderSingleRunOptions {
  report: BenchmarkV2Report
  checksumRows: ChecksumCheckRow[]
}

const renderCompileSection = (report: BenchmarkV2Report): string[] =>
  Array.isReadonlyArrayNonEmpty(report.compile)
    ? [
        '## Compile & Artifact Sizes (`suite-compile`)',
        '',
        '| Workload | Target | Cold Release ms | Warm Leaf ms | Warm Root ms | Cold Dev ms | Warm Leaf Dev ms | Check ms | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Check |',
        '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
        ...Array.map(report.compile, renderCompileRow),
        '',
      ]
    : []

const renderCliCommandSection = (report: BenchmarkV2Report): string[] =>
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

const renderHeaderLines = (report: BenchmarkV2Report, executedSuites: Set<string>): string[] => {
  const runId = report.run_id ?? report.timestamp
  const modeLabel = report.pipeline?.mode === 'ssh' ? `ssh (${report.pipeline.ssh_host ?? 'remote'})` : 'local'
  return [
    `# Tsukuyomi Benchmark Run Report (\`${runId}\`)`,
    '',
    `- **Run ID**: \`${runId}\``,
    `- **Timestamp**: ${report.timestamp}`,
    `- **Execution Mode**: \`${modeLabel}\``,
    `- **Suites**: ${[...executedSuites].map((suite) => `\`${suite}\``).join(', ')}`,
    `- **Host**: \`${report.host.hostname}\` — **${report.host.cpu_model}** (${report.host.logical_cpus} logical CPUs, ${report.host.os}/${report.host.arch}, kernel ${report.host.kernel}, load \`${report.host.load_avg_before}\`)`,
    `- **Single-host ABBA integrity**: All metrics in this report originate exclusively from \`${report.host.hostname}\`.`,
    `- **Tsukuyomi**: \`${report.tools.tky}\` (commit \`${report.tools.tky_commit}\`)`,
    `- **Go**: \`${report.tools.go ?? 'unavailable'}\` | **MoonBit**: \`${report.tools.moon ?? 'unavailable'}\` | **Blood**: \`${report.tools.blood}\` | **Rust**: \`${report.tools.rustc}\` | **Cargo**: \`${report.tools.cargo}\` | **Node**: \`${report.tools.node}\` | **NSH**: \`${report.tools.nsh}\``,
    `- **Wasm tools**: \`${report.tools.wasm_opt}\` | \`${report.tools.wasm_tools}\` | \`${report.tools.wasm_ld ?? 'unavailable'}\` | \`${report.tools.wasmtime}\``,
    `- **Compression / Strip**: \`${report.tools.strip}\` | \`${report.tools.gzip}\` | \`${report.tools.brotli}\` | zstd (\`node:zlib\`)`,
    `- **Benchmark Repo Commit**: \`${report.tools.bench_commit}\``,
    `- **Rounds**: ${report.iterations} ABBA rounds (warmup ${report.warmup})`,
    '',
  ]
}

export const renderSingleRunReport = (opts: RenderSingleRunOptions): string => {
  const { report } = opts
  const executedSuites = new Set(
    report.pipeline?.suites ?? [
      ...Array.map(report.workloads, (row) => row.suite),
      ...(Array.isReadonlyArrayNonEmpty(report.compile) ? ['suite-compile' as const] : []),
    ],
  )
  const byGroup = Array.reduce(report.workloads, new Map<string, WorkloadResult[]>(), (acc, row) => {
    const key = `${row.suite}::${row.workload}`
    const prev = acc.get(key) ?? []
    acc.set(key, [...prev, row])
    return acc
  })
  const unresolved = Array.filter(report.triage, isUnresolvedTriageItem)
  const p0Items = Array.filter(unresolved, (item) => item.severity === 'P0')
  const p1Items = Array.filter(unresolved, (item) => item.severity === 'P1')
  const fairnessPending = Array.filter(
    report.triage,
    (item) => item.severity === 'FAIRNESS_AUDIT_NEEDED' && item.fairness_audit?.audit_status !== 'verified_fair',
  )
  const fairnessAll = Array.filter(report.triage, (item) => item.severity === 'FAIRNESS_AUDIT_NEEDED')
  const filteredNa = Array.filter(report.na_entries, (entry) => executedSuites.has(entry.suite))
  const lines = [
    ...renderHeaderLines(report, executedSuites),
    ...renderGateSection(report),
    ...renderChecksumSection(report, opts.checksumRows),
    ...renderCleanupSection(report),
    ...renderCompileSection(report),
    ...renderCliCommandSection(report),
    ...renderDevOverheadSection([...report.workloads]),
    '## Runtime & Competitor Ratios',
    '',
    '| Suite | Workload | Target | Profile | Runtime | Median ms | Min ms | P95 ms | Max ms | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | `tky/nsh` | Compile ms | Peak RSS KiB | Peak RSS MiB | Live Allocs |',
    '| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...Array.map(report.workloads, (row) => renderRuntimeRow(row, byGroup)),
    '',
    '## Binary & Wasm Artifact Sizes',
    '',
    '| Suite | Workload | Target | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Wasm Imports |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...Array.map(report.workloads, renderSizeRow),
    '',
    ...(Array.isReadonlyArrayNonEmpty(report.scaling)
      ? [
          '## Parallel Scaling (1 / 2 / 4 / 8 Threads)',
          '',
          '| Suite | Workload | Target | 1T ms | 2T ms | 4T ms | 8T ms | Speedup 8T | Break? |',
          '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |',
          ...Array.map(report.scaling, renderScalingRow),
          '',
        ]
      : []),
    ...renderTriageSection('Unresolved P0 Findings', p0Items),
    ...renderTriageSection('Unresolved P1 Findings', p1Items),
    ...renderTriageSection('Pending FAIRNESS_AUDIT_NEEDED', fairnessPending),
    ...renderFairnessDetails(fairnessAll),
    ...(Array.isReadonlyArrayNonEmpty(filteredNa)
      ? [
          '## Justified N/A Entries',
          '',
          '| Suite | Workload | Target | Reason |',
          '| --- | --- | --- | --- |',
          ...Array.map(
            filteredNa,
            (entry) => `| ${entry.suite} | ${entry.workload} | \`${entry.target}\` | ${entry.reason} |`,
          ),
          '',
        ]
      : []),
  ]
  return `${lines.join('\n')}\n`
}
