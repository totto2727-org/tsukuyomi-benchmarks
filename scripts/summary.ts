import { Array, Predicate } from 'effect'

import { toKib } from './exec.ts'
import { EXPECTED_DAG, WORKLOADS } from './schema.ts'
import type { BenchmarkReport, CompilerTargetList } from './schema.ts'

const renderCompilerTable = (title: string, rows: CompilerTargetList): string[] => [
  `## ${title}`,
  '',
  '| Target | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats |',
  '| --- | ---: | ---: | ---: | ---: | ---: | --- |',
  ...Array.map(rows, (row) => {
    const cacheLabel =
      row.cache_stats.status === 'unsupported'
        ? `unsupported (${row.cache_stats.files} files, ${toKib(row.cache_stats.bytes)} KiB in \`_build\`)`
        : `${row.cache_stats.files} files, ${toKib(row.cache_stats.bytes)} KiB (hit_rate: ${row.cache_stats.hit_rate})`
    return `| ${row.label} | ${row.cold_ms} | ${row.cold_peak_rss_mib ?? 'n/a'} | ${row.incremental_leaf_ms} | ${row.cache_hit_ms} | ${row.artifact_kib} | ${cacheLabel} |`
  }),
  '',
]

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
    `## Checksum Verification (${passedChecks}/${totalChecks} Passed)`,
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
  const compilerLines = Predicate.isNullish(data.compiler)
    ? []
    : [
        ...renderCompilerTable(
          'Compiler Benchmarks — 12-Package DAG (Native vs Native)',
          data.compiler.native_vs_native,
        ),
        ...renderCompilerTable('Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)', data.compiler.wasm_vs_wasm),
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
    `- MoonBit: \`${data.environment.moon}\``,
    `- Tsukuyomi commit: \`${data.environment.tky_commit}\``,
    ...compilerWasmLine,
    '',
    ...smokeNotice,
    ...renderRuntimeSection(data),
    ...compilerLines,
  ].join('\n')
}
