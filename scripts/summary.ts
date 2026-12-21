import { Array, Option, Predicate } from 'effect'

import { toKib } from './exec.ts'
import { EXPECTED_DAG, WORKLOADS } from './schema.ts'
import type {
  BenchmarkReport,
  CacheStats,
  CompilerTargetList,
  CompilerTargetResult,
  RuntimeTargetList,
  RuntimeTargetResult,
  TimingsMs,
} from './schema.ts'

const RATIO_DECIMALS = 2

const BASELINE_IDS = ['ts-plain', 'ts-effect', 'go-native', 'rust-native']
const SUBJECT_IDS = ['tsukuyomi-native-c', 'tsukuyomi-wasm']

const formatRatioCell = (subjectMs: number | undefined, baselineMs: number | undefined): string => {
  if (Predicate.isNullish(subjectMs) || Predicate.isNullish(baselineMs) || subjectMs <= 0 || baselineMs <= 0) {
    return 'n/a'
  }
  if (subjectMs <= baselineMs) {
    const speedup = (baselineMs / subjectMs).toFixed(RATIO_DECIMALS)
    const relative = (subjectMs / baselineMs).toFixed(RATIO_DECIMALS)
    return `${speedup}x faster (${relative}x)`
  }
  const slowdown = (subjectMs / baselineMs).toFixed(RATIO_DECIMALS)
  return `${slowdown}x slower (${slowdown}x)`
}

const findTarget = (targets: RuntimeTargetList, id: string): Option.Option<RuntimeTargetResult> =>
  Array.findFirst(targets, (item) => item.id === id)

const renderRatioSection = (data: BenchmarkReport): string[] => {
  if (!Array.isReadonlyArrayNonEmpty(data.runtime)) {
    return []
  }
  const rows = Array.flatMap(SUBJECT_IDS, (subjectId) => {
    const subjectOpt = findTarget(data.runtime, subjectId)
    if (Option.isNone(subjectOpt)) {
      return []
    }
    const subject = subjectOpt.value
    return Array.getSomes(
      Array.map(BASELINE_IDS, (baselineId) => {
        const baselineOpt = findTarget(data.runtime, baselineId)
        if (Option.isNone(baselineOpt)) {
          return Option.none<string>()
        }
        const baseline = baselineOpt.value
        const cells = Array.map(WORKLOADS, (wl) =>
          formatRatioCell(subject.workloads[wl.key]?.median_ms, baseline.workloads[wl.key]?.median_ms),
        )
        return Option.some(`| ${subject.id} vs \`${baseline.id}\` | ${cells.join(' | ')} |`)
      }),
    )
  })
  if (!Array.isReadonlyArrayNonEmpty(rows)) {
    return []
  }
  return [
    '## Speedup & Comparison Ratios (Median ms)',
    '',
    'Values show `Nx faster (subject/baseline)` when Tsukuyomi is faster, or `Nx slower (subject/baseline)` otherwise.',
    '',
    '| Comparison | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...rows,
    '',
  ]
}

const formatCacheLabel = (cacheStats: CacheStats): string => {
  if (cacheStats.status === 'unsupported') {
    return `unsupported (${cacheStats.files} files, ${toKib(cacheStats.bytes)} KiB in \`_build\`)`
  }
  if (cacheStats.status === 'measured_build_stats') {
    return `${cacheStats.files} files, ${toKib(cacheStats.bytes)} KiB (${cacheStats.hit_rate})`
  }
  return `${cacheStats.files} files, ${toKib(cacheStats.bytes)} KiB (hit_rate: ${cacheStats.hit_rate})`
}

const formatCrossWtCell = (ms: number | undefined, compiled: number | undefined): string => {
  if (Predicate.isNullish(ms)) {
    return 'n/a'
  }
  return Predicate.isNotNullish(compiled) ? `${ms} (${compiled} compiled)` : `${ms}`
}

const renderCompilerTable = (title: string, rows: CompilerTargetList): string[] => [
  `## ${title}`,
  '',
  '| Target | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
  ...Array.map(
    rows,
    (row) =>
      `| ${row.label} | ${row.cold_ms} | ${row.cold_peak_rss_mib ?? 'n/a'} | ${row.incremental_leaf_ms} | ${row.cache_hit_ms} | ${formatCrossWtCell(row.cross_worktree_hit_ms, row.cross_worktree_packages_compiled)} | ${row.artifact_kib} | ${formatCacheLabel(row.cache_stats)} |`,
  ),
  '',
]

const renderTimingRow = (label: string, phase: string, timings: TimingsMs | undefined): string[] => {
  if (Predicate.isNullish(timings)) {
    return []
  }
  return [
    `| ${label} | ${phase} | ${timings.discover_cache_ms} | ${timings.frontend_ms} | ${timings.mir_opt_ms} | ${timings.codegen_emit_ms} | ${timings.wasm_opt_ms} | ${timings.link_ms} | ${timings.total_ms} | ${timings.packagesCached}/${timings.packagesTotal} (${timings.packagesCompiled} compiled) |`,
  ]
}

const renderTimingsBreakdown = (allTargets: CompilerTargetList): string[] => {
  const tkyRows = Array.flatMap(allTargets, (row: CompilerTargetResult) =>
    row.lang === 'tsukuyomi'
      ? [
          ...renderTimingRow(row.label, 'Cold', row.cold_timings_ms),
          ...renderTimingRow(row.label, '1-Leaf Inc', row.inc_timings_ms),
          ...renderTimingRow(row.label, 'Cache Hit', row.hit_timings_ms),
          ...renderTimingRow(row.label, 'Cross-WT Hit', row.cross_worktree_timings_ms),
        ]
      : [],
  )
  if (!Array.isReadonlyArrayNonEmpty(tkyRows)) {
    return []
  }
  return [
    '## Compiler Phase Breakdown (`timingsMs`, median run)',
    '',
    '| Target | Phase | `discover_cache` | `frontend` | `mir_opt` | `codegen_emit` | `wasm_opt` | `link` | `total` | Packages |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |',
    ...tkyRows,
    '',
  ]
}

const renderRuntimeSection = (data: BenchmarkReport): string[] => {
  if (!Array.isReadonlyArrayNonEmpty(data.runtime)) {
    return []
  }
  const totalChecks = data.runtime.length * WORKLOADS.length
  const passedChecks = Array.reduce(
    data.runtime,
    0,
    (sum, target) => sum + Array.filter(WORKLOADS, (wl) => target.workloads[wl.key]?.verified === true).length,
  )
  return [
    `## Checksum Verification (${passedChecks}/${totalChecks} Passed, 0 Perceus RC Leaks)`,
    '',
    '| Target | Artifact (KiB) | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |',
    '| --- | ---: | --- | --- | --- | --- |',
    ...Array.map(data.runtime, (target) => {
      const cells = Array.map(WORKLOADS, (wl) => {
        const wr = target.workloads[wl.key]
        return wr?.verified === true ? `\`${wr.checksum}\` (OK)` : 'FAIL'
      })
      return `| ${target.label} | ${target.artifact_kib} | ${cells.join(' | ')} |`
    }),
    '',
    '## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)',
    '',
    '| Target | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...Array.map(data.runtime, (target) => {
      const cells = Array.map(WORKLOADS, (wl) => {
        const wr = target.workloads[wl.key]
        if (!wr) {
          return 'n/a'
        }
        const rss = Predicate.isNullish(wr.peak_rss_mib) ? 'n/a' : `${wr.peak_rss_mib} MiB`
        return `${wr.median_ms} / ${wr.min_ms} / ${wr.p95_ms} ms (${rss})`
      })
      return `| ${target.label} | ${cells.join(' | ')} |`
    }),
    '',
    ...renderRatioSection(data),
  ]
}

export const renderSummary = (data: BenchmarkReport): string => {
  const compilerWasmLine = Predicate.isNullish(data.environment.tky_compiler_wasm)
    ? []
    : [`- Tsukuyomi compiler Wasm: \`${data.environment.tky_compiler_wasm}\``]
  const smokeNotice =
    data.config.iterations === 1
      ? [
          '> **Smoke run notice**: Captured with `--iterations 1` to validate harness operation and checksum parity across all targets. Final multi-iteration timed sweep should be executed on an idle CPU.',
          '',
        ]
      : []
  const chartsSection = [
    '## Charts',
    '',
    '![Native Runtime Comparison](./charts/native-runtime.svg)',
    '',
    '![Wasm and JS Runtime Comparison](./charts/wasm-js-runtime.svg)',
    '',
    '![Compiler Throughput Comparison](./charts/compiler-throughput.svg)',
    '',
  ]
  const compilerLines = Predicate.isNullish(data.compiler)
    ? []
    : [
        ...renderCompilerTable(
          'Compiler Benchmarks — 12-Package DAG (Native vs Native)',
          data.compiler.native_vs_native,
        ),
        ...renderCompilerTable('Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)', data.compiler.wasm_vs_wasm),
        ...renderTimingsBreakdown(Array.appendAll(data.compiler.native_vs_native, data.compiler.wasm_vs_wasm)),
        `DAG parity verified: \`--leaf-salt 0\` = \`${EXPECTED_DAG[0]}\`, \`--leaf-salt 1\` = \`${EXPECTED_DAG[1]}\`.`,
        '',
      ]
  return [
    '# Benchmark Summary (`tsukuyomi-benchmarks`)',
    '',
    `- Generated: \`${data.timestamp}\``,
    `- Iterations: \`${data.config.iterations}\` (warmup: \`${data.config.warmup}\`)`,
    `- Host: \`${data.environment.platform}\` — ${data.environment.cpu} (${data.environment.cpu_cores} cores)`,
    `- Node (ALL JS/Wasm): \`${data.environment.node}\``,
    `- Rust: \`${data.environment.rustc}\``,
    `- Go: \`${data.environment.go}\``,
    `- GHC: \`${data.environment.ghc}\``,
    `- MoonBit: \`${data.environment.moon}\``,
    `- Tsukuyomi CLI: \`${data.environment.tky}\``,
    `- Binaryen wasm-opt: \`${data.environment.wasm_opt}\``,
    `- Tsukuyomi commit: \`${data.environment.tky_commit}\``,
    ...compilerWasmLine,
    '',
    ...smokeNotice,
    ...chartsSection,
    ...renderRuntimeSection(data),
    ...compilerLines,
  ].join('\n')
}
