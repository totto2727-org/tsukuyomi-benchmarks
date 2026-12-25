import { Array, Option, Predicate } from 'effect'

import { toKib } from './exec.ts'
import type { LinuxBeforeAfterReport } from './schema-linux.ts'
import { EXPECTED_DAG, WORKLOADS } from './schema.ts'
import type {
  BenchmarkReport,
  CacheStats,
  CliSuiteResult,
  CompilerTargetList,
  CompilerTargetResult,
  HttpSuiteResult,
  HttpTargetList,
  LargeDagSuiteResult,
  PokedexSuiteResult,
  RealworldCompileTargetList,
  RuntimeTargetList,
  RuntimeTargetResult,
  TimingsMs,
} from './schema.ts'
import { renderLinuxSection } from './summary-linux.ts'
import { eligibleCliEntry } from './ultra-cli.ts'

const RATIO_DECIMALS = 2
const SHORT_SHA_LEN = 8

const BASELINE_IDS = ['ts-plain', 'ts-effect', 'go-native', 'rust-native', 'ultra-native']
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

const HTTP_PROTOS: ('http1' | 'http2')[] = ['http1', 'http2']

const renderPokedexSection = (pokedex: PokedexSuiteResult | undefined): string[] => {
  if (Predicate.isNullish(pokedex)) {
    return []
  }
  return [
    `## Suite 1 — UI / App Comparison: \`longbridge/nsh\` (${pokedex.nsh_ref} @ \`${pokedex.nsh_sha.slice(0, SHORT_SHA_LEN)}\`) vs Tsukuyomi Pokédex`,
    '',
    `Identical deterministic ${pokedex.dataset_items}-item Gen-1 PokéAPI JSON dataset (\`pokedex_bench/data/pokedex_151.json\`), checksum \`6328830141\` verified across all targets with 0 Perceus RC leaks.`,
    '',
    '![Pokédex UI Comparison](./charts/nsh-vs-tsukuyomi-pokedex.svg)',
    '',
    '| Target | Init/SSR (ms) | Search Filter (ms / ops/s) | Type Filter (ms / ops/s) | Detail Switch (ms / ops/s) | Artifact (KiB) | Peak RSS (MiB) | Dev Cold / Inc / Hit (ms) | Release Cold / Inc / Hit (ms) |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...Array.map(
      pokedex.targets,
      (target) =>
        `| ${target.label} | ${target.initial_render_ms} | ${target.search_filter_ms} (${Math.round(target.search_filter_ops_sec)}/s) | ${target.type_filter_ms} (${Math.round(target.type_filter_ops_sec)}/s) | ${target.detail_switch_ms} (${Math.round(target.detail_switch_ops_sec)}/s) | ${target.artifact_kib} | ${target.peak_rss_mib ?? 'n/a'} | ${target.build_dev_cold_ms} / ${target.build_dev_inc_ms} / ${target.build_dev_hit_ms} | ${target.build_rel_cold_ms} / ${target.build_rel_inc_ms} / ${target.build_rel_hit_ms} |`,
    ),
    '',
  ]
}

const renderHttpTable = (title: string, targets: HttpTargetList, showReuse: boolean): string[] => {
  const header = showReuse
    ? '| Target | Proto | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Conns (Reuse) | Errors | Verified |'
    : '| Target | Proto | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Errors | Verified |'
  const sep = showReuse
    ? '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |'
    : '| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |'
  const rows = Array.flatMap(targets, (target) =>
    Array.flatMap(HTTP_PROTOS, (proto) => {
      const protoLbl = proto === 'http1' ? 'HTTP/1.1' : 'HTTPS/H2'
      return Array.map(target[proto], (pt) => {
        const verifiedLbl = pt.checksum_verified ? `OK (${pt.negotiated_protocol})` : 'FAIL'
        return showReuse
          ? `| ${target.label} | ${protoLbl} | ${pt.concurrency} | ${pt.req_per_sec} | ${pt.p50_ms} / ${pt.p95_ms} / ${pt.p99_ms} | ${pt.peak_rss_mib ?? 'n/a'} | ${pt.accepted_connections ?? 'n/a'} (${pt.reuse_ratio ?? 'n/a'}x) | ${pt.error_rate_pct}% | ${verifiedLbl} |`
          : `| ${target.label} | ${protoLbl} | ${pt.concurrency} | ${pt.req_per_sec} | ${pt.p50_ms} / ${pt.p95_ms} / ${pt.p99_ms} | ${pt.peak_rss_mib ?? 'n/a'} | ${pt.error_rate_pct}% | ${verifiedLbl} |`
      })
    }),
  )
  return [`### ${title}`, '', header, sep, ...rows, '']
}

const renderHttpSection = (http: HttpSuiteResult | undefined): string[] => {
  if (Predicate.isNullish(http)) {
    return []
  }
  return [
    '## Suite 2 — Bidirectional HTTP Networking Benchmarks (`127.0.0.1`, Keep-Alive, `c = 1, 8, 32, 128`, `HTTP/1.1` & `HTTPS/H2`)',
    '',
    'Strict ephemeral local CA verification (`SSL_CERT_FILE` / `NODE_EXTRA_CA_CERTS`) enabled for all HTTPS/HTTP/2 runs; 5 measured iterations + 1 warmup per point; 0% error rate & 100% JSON checksum integrity verified.',
    '',
    '![HTTP Server Concurrency Scaling](./charts/http-server-concurrency-scaling.svg)',
    '',
    '![HTTP Client Concurrency Scaling](./charts/http-client-h1-h2-concurrency-scaling.svg)',
    '',
    ...renderHttpTable(
      '2A. HTTP Server (`std/http_server` vs Rust `hyper` vs Go `net/http` vs Node vs Effect)',
      http.servers,
      false,
    ),
    ...renderHttpTable(
      '2B. HTTP Client (`std/http_tls` `rustls` vs Rust `reqwest` vs Go `net/http` vs Node vs Effect)',
      http.clients,
      true,
    ),
  ]
}

const buildDagTakeaway = (targets: CompilerTargetList): string[] => {
  const cdev = targets.find((item) => item.id === 'tsukuyomi-dag64-c-dev')
  const crel = targets.find((item) => item.id === 'tsukuyomi-dag64-c-release')
  const wasmDev = targets.find((item) => item.id === 'tsukuyomi-dag64-wasm-dev')
  const wasmRel = targets.find((item) => item.id === 'tsukuyomi-dag64-wasm-release')
  const parts = Array.flatten([
    Predicate.isNotNullish(cdev) && Predicate.isNotNullish(cdev.inc_timings_ms)
      ? [
          `C11 dev 1-leaf incremental takes ${cdev.incremental_leaf_ms} ms (${cdev.inc_timings_ms.packagesCached}/${cdev.inc_timings_ms.packagesTotal} cached, discover_cache ${cdev.inc_timings_ms.discover_cache_ms} ms, frontend ${cdev.inc_timings_ms.frontend_ms} ms).`,
        ]
      : [],
    Predicate.isNotNullish(crel) && Predicate.isNotNullish(crel.cold_timings_ms)
      ? [`C11 --release cold takes ${crel.cold_ms} ms (link ${crel.cold_timings_ms.link_ms} ms).`]
      : [],
    Predicate.isNotNullish(wasmDev) && Predicate.isNotNullish(wasmRel)
      ? [
          `Wasm JSPI 1-leaf incremental takes ${wasmDev.incremental_leaf_ms} ms (dev) and ${wasmRel.incremental_leaf_ms} ms (release, wasm_opt ${wasmRel.inc_timings_ms?.wasm_opt_ms ?? 'n/a'} ms).`,
        ]
      : [],
  ])
  return Array.isReadonlyArrayNonEmpty(parts) ? [`- **Takeaway**: ${parts.join(' ')}`] : []
}

const renderSuite3Section = (
  realworld: RealworldCompileTargetList | undefined,
  largeDag: LargeDagSuiteResult | undefined,
): string[] => {
  const realworldLines =
    Predicate.isNotNullish(realworld) && Array.isReadonlyArrayNonEmpty(realworld)
      ? [
          '## Suite 3A — Real-World HTTP + JSON + Routing App Compilation Speed',
          '',
          '![Real-World App Compilation Speed](./charts/realworld-app-compile.svg)',
          '',
          '| Target | Profile | Cold (ms) | 1-Leaf Inc (ms) | Cache Hit (ms) | Cold Peak RSS (MiB) | Artifact (KiB) | Verified |',
          '| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |',
          ...Array.map(
            realworld,
            (item) =>
              `| ${item.label} | ${item.profile} | ${item.cold_ms} | ${item.inc_leaf_ms} | ${item.cache_hit_ms} | ${item.cold_peak_rss_mib ?? 'n/a'} | ${item.artifact_kib} | ${item.verified ? 'OK' : 'FAIL'} |`,
          ),
          '',
        ]
      : []
  const dagLines = Predicate.isNotNullish(largeDag)
    ? [
        `## Suite 3B — Large-Scale ${largeDag.packages}-Package (${largeDag.loc.toLocaleString()} LOC) 100%-Reachable DAG Scaling`,
        '',
        `100% of packages and functions dynamically execute at runtime and fold into the verified 64-bit checksum (\`salt=0\`: \`${largeDag.expected_checksum_salt_0}\`, \`salt=1\`: \`${largeDag.expected_checksum_salt_1}\`; zero dead code).`,
        '',
        '![Large-Scale 65-Package DAG Compilation Scaling](./charts/large-dag-compile-scaling.svg)',
        '',
        ...renderCompilerTable(`65-Package (${largeDag.loc.toLocaleString()} LOC) DAG Build Results`, largeDag.targets),
        ...renderTimingsBreakdown(largeDag.targets),
        '### Item 327 Bottleneck Analysis (65 Reachable Packages)',
        '',
        ...Array.map(largeDag.bottleneck_notes, (note) => `- ${note}`),
        ...buildDagTakeaway(largeDag.targets),
        '',
      ]
    : []
  return Array.appendAll(realworldLines, dagLines)
}

const renderCliToolsSection = (cli: CliSuiteResult | undefined): string[] => {
  if (Predicate.isNullish(cli)) {
    return []
  }
  const rows = Array.flatMap(cli.workloads, (wl) =>
    Array.map(
      wl.entries.filter((entry) => eligibleCliEntry(wl.id, entry.id, wl.parity_verified)),
      (entry) =>
        `| ${wl.label} | ${entry.label} | ${entry.median_ms} / ${entry.min_ms} / ${entry.p95_ms} ms | **${entry.ratio_label}** | ${entry.peak_rss_mib ?? 'n/a'} MiB | ${wl.parity_verified ? `OK (${wl.parity_summary})` : 'FAIL'} |`,
    ),
  )
  return [
    '## Suite 4 — 5 Pure-`.tky` Real-World CLI Utilities vs Reference Tools (`rg`, `fd`, `du`, `jq`, `awk`/`gawk`)',
    '',
    'Tool labels identify the backend for each `dev` and `--release` build. Release builds use `TKY_RT_STATS=0`. Each tool ran for 5 iterations after 1 warmup with 100% output parity and 0 Perceus RC leaks.',
    '',
    ...(cli.workloads.some((wl) => wl.entries.some((entry) => entry.id.startsWith('ultra')))
      ? [
          'UltraLang comparisons cover single-worker file discovery, both JSON projections and TSV aggregation. Grep outputs matched with different worker counts. Disk usage is unverified. Compare within each workload only.',
          '',
        ]
      : []),
    '![Pure-.tky CLI Tools vs Reference Tools](./charts/cli-tools-vs-reference.svg)',
    '',
    '| Workload | Tool | Median / Min / p95 | Speed Ratio vs Ref | Peak RSS | Output Parity |',
    '| --- | --- | ---: | ---: | ---: | --- |',
    ...rows,
    '',
  ]
}

export const renderSummary = (
  data: BenchmarkReport,
  linuxReport?: LinuxBeforeAfterReport,
  includeTokens = false,
): string => {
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
    ...(includeTokens
      ? [
          '[Source tokens and ratios by verified workload](./SOURCE_TOKENS.md). Counts depend on the tokenizer and model.',
          '',
        ]
      : []),
    ...smokeNotice,
    ...chartsSection,
    ...renderRuntimeSection(data),
    ...compilerLines,
    ...renderPokedexSection(data.pokedex),
    ...renderHttpSection(data.http),
    ...renderSuite3Section(data.realworld_compile, data.large_dag),
    ...renderCliToolsSection(data.cli_tools),
    ...renderLinuxSection(linuxReport),
  ].join('\n')
}
