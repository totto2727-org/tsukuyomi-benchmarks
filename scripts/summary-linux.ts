import { Array, Predicate } from 'effect'

import type {
  LinuxBeforeAfterReport,
  LinuxCliSuite,
  LinuxCompileRowList,
  LinuxCompileSuite,
  LinuxFiberSuite,
  LinuxHttpSuite,
  LinuxHttpTargetList,
  LinuxRuntimeTargetList,
} from './schema-linux.ts'
import type { TimingsMs } from './schema.ts'

const SHORT_SHA_LEN = 8
const DEC_2 = 2
const BATCH_64 = 64
const FIBER_N_HIGH = 100_000
const RT_KEYS = ['w1_pure_cpu', 'w2_adt_memory', 'w3_buffer_scan', 'w4_effect_concurrency']

const renderHttpTable = (title: string, targets: LinuxHttpTargetList, showReuse: boolean): string[] => {
  const header = showReuse
    ? '| Target | Proto | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Conns (Reuse) | Errors | Verified |'
    : '| Target | Proto | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Errors | Verified |'
  const sep = showReuse
    ? '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |'
    : '| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |'
  const rows = Array.flatMap(targets, (target) =>
    Array.flatMap(['http1', 'http2'] as const, (proto) => {
      const protoLbl = proto === 'http1' ? 'HTTP/1.1' : 'HTTPS/H2'
      return Array.map(target[proto], (pt) => {
        const ok = pt.checksum_verified ? `OK (${pt.negotiated_protocol})` : 'FAIL'
        const rss = Predicate.isNullish(pt.peak_rss_mib) ? 'n/a' : `${pt.peak_rss_mib}`
        return showReuse
          ? `| ${target.label} | ${protoLbl} | ${pt.concurrency} | ${pt.req_per_sec} | ${pt.p50_ms} / ${pt.p95_ms} / ${pt.p99_ms} | ${rss} | ${pt.accepted_connections ?? 'n/a'} (${pt.reuse_ratio ?? 'n/a'}x) | ${pt.error_rate_pct}% | ${ok} |`
          : `| ${target.label} | ${protoLbl} | ${pt.concurrency} | ${pt.req_per_sec} | ${pt.p50_ms} / ${pt.p95_ms} / ${pt.p99_ms} | ${rss} | ${pt.error_rate_pct}% | ${ok} |`
      })
    }),
  )
  return [`#### ${title}`, '', header, sep, ...rows, '']
}

const renderHttpSection = (http: LinuxHttpSuite): string[] => [
  '### HTTP/1.1 & HTTPS/HTTP/2 (`127.0.0.1`, Keep-Alive, `c = 1..1024`)',
  '',
  '![Oracle Linux HTTP Before vs After](./charts/linux-before-after-http.svg)',
  '',
  ...renderHttpTable('Server (`std/http_server` Before vs After vs Rust `hyper`)', http.servers, false),
  ...renderHttpTable('Client (`std/http_tls` Before vs After vs Rust `reqwest`)', http.clients, true),
  '#### Server Edge-Case Checks',
  '',
  ...Array.map(Object.entries(http.notes), ([key, val]) => `- \`${key}\`: ${val}`),
  '',
]

const renderFiberSection = (fiber: LinuxFiberSuite): string[] => [
  '### Fiber Scaling, Stack Pool & Parallel Array',
  '',
  '![Oracle Linux Fiber Before vs After](./charts/linux-before-after-fiber.svg)',
  '',
  '#### Live Concurrent Fibers (`W=2`)',
  '',
  '| Variant | `n` | KiB / Fiber | Peak RSS (MiB) | VMA / Fiber | Peak VMA | `vm.max_map_count` Ceiling | Spawn (ms) | Fibers/s |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...Array.map(
    fiber.live,
    (row) =>
      `| ${row.variant} | ${row.n} | ${row.kib_per_fiber} | ${row.peak_rss_mib} | ${row.vma_per_fiber} | ${row.peak_vma} | ${row.vma_ceiling_fibers} | ${row.spawn_ms} | ${row.fibers_per_sec} |`,
  ),
  '',
  `#### Spawn+Join Churn (\`batch=${BATCH_64}\`, \`n=${FIBER_N_HIGH}\` & scaling)`,
  '',
  '| Variant | `W` | Batch | `n` | Elapsed (ms) | Fibers/s | HWM RSS (MiB) |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...Array.map(
    fiber.churn,
    (row) =>
      `| ${row.variant} | ${row.workers} | ${row.batch} | ${row.n} | ${row.elapsed_ms} | ${row.fibers_per_sec} | ${row.hwm_rss_mib} |`,
  ),
  '',
  '#### Cooperative Switch Latency (`200k` yields)',
  '',
  '| Variant | `W` | Fibers | Elapsed (ms) | `ns/switch` |',
  '| --- | ---: | ---: | ---: | ---: |',
  ...Array.map(
    fiber.switch,
    (row) => `| ${row.variant} | ${row.workers} | ${row.fibers} | ${row.elapsed_ms} | ${row.ns_per_switch} |`,
  ),
  '',
  '#### `std/array` `parallelFill` & `parallelMap` (`200k` elements)',
  '',
  '| Variant | `W` | `fill` (ms) | `map` (ms) | Checksum (`fill` / `map`) |',
  '| --- | ---: | ---: | ---: | --- |',
  ...Array.map(
    fiber.parallel_array,
    (row) =>
      `| ${row.variant} | ${row.workers} | ${row.fill_ms} | ${row.map_ms} | \`${row.checksum_fill}\` / \`${row.checksum_map}\` |`,
  ),
  '',
]

const fmtSpeedup = (beforeMs: number | undefined, afterMs: number | undefined): string => {
  if (Predicate.isNullish(beforeMs) || Predicate.isNullish(afterMs) || beforeMs <= 0 || afterMs <= 0) {
    return 'n/a'
  }
  return afterMs <= beforeMs
    ? `${(beforeMs / afterMs).toFixed(DEC_2)}x faster`
    : `${(afterMs / beforeMs).toFixed(DEC_2)}x slower`
}

const renderCliSection = (cli: LinuxCliSuite): string[] => {
  const perfRows = Array.flatMap(cli.workloads, (wl) => {
    const bRel = wl.entries.find((item) => item.id === 'before-rel')
    const aRel = wl.entries.find((item) => item.id === 'after-rel')
    const delta = fmtSpeedup(bRel?.median_ms, aRel?.median_ms)
    return Array.map(wl.entries, (entry) => {
      const speedupCell = entry.id === 'after-rel' ? `**${delta}**` : ''
      return `| ${wl.label} | ${entry.label} | ${entry.median_ms} / ${entry.min_ms} / ${entry.p95_ms} ms | ${speedupCell} | ${entry.peak_rss_mib} MiB | ${wl.parity_verified ? `OK (${wl.parity_summary})` : 'FAIL'} |`
    })
  })
  const profRows = Array.map(
    cli.workloads,
    (wl) =>
      `| ${wl.id} | ${wl.profile_before.app_pct}% / ${wl.profile_before.stdlib_pct}% / ${wl.profile_before.runtime_pct}% (n=${wl.profile_before.samples}) | ${wl.profile_after.app_pct}% / ${wl.profile_after.stdlib_pct}% / ${wl.profile_after.runtime_pct}% (n=${wl.profile_after.samples}) |`,
  )
  return [
    '### CLI Tools Before vs After & 3-Layer `SIGPROF` Bottleneck Decomposition',
    '',
    '![Oracle Linux CLI Before vs After & 3-Layer Profile](./charts/linux-before-after-cli-3layer.svg)',
    '',
    '| Workload | Tool | Median / Min / p95 | After vs Before | Peak RSS | Parity |',
    '| --- | --- | ---: | ---: | ---: | --- |',
    ...perfRows,
    '',
    '#### 3-Layer Attribution (App `tools/*` / Stdlib `std/*` / Compiler+Runtime `tky_rt`+`libc`)',
    '',
    '| Workload | Before (`app / stdlib / runtime`) | After (`app / stdlib / runtime`) |',
    '| --- | ---: | ---: |',
    ...profRows,
    '',
    '#### 200-Run Aggregate Timing (`tdu` vs `du`)',
    '',
    '| Target | Runs | Wall / run (ms) | User / run (ms) | Sys / run (ms) |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...Array.map(
      cli.tdu_200_runs,
      (row) => `| ${row.id} | ${row.runs} | ${row.wall_ms_per_run} | ${row.user_ms_per_run} | ${row.sys_ms_per_run} |`,
    ),
    '',
    `#### \`tfd\` Parity Check (\`fd\` not installed on Oracle Linux): ${cli.tfd_no_ref.parity_verified ? `OK (${cli.tfd_no_ref.lines} paths)` : 'FAIL'}`,
    '',
    ...Array.map(
      cli.tfd_no_ref.entries,
      (entry) =>
        `- ${entry.label}: ${entry.median_ms} / ${entry.min_ms} / ${entry.p95_ms} ms (RSS ${entry.peak_rss_mib} MiB)`,
    ),
    '',
  ]
}

const fmtTimingCell = (timings: TimingsMs | null): string => {
  if (Predicate.isNullish(timings)) {
    return 'n/a'
  }
  return `disc=${timings.discover_cache_ms} fe=${timings.frontend_ms} mir=${timings.mir_opt_ms} cg=${timings.codegen_emit_ms} wo=${timings.wasm_opt_ms} link=${timings.link_ms} (${timings.packagesCached}/${timings.packagesTotal})`
}

const renderCompileRows = (title: string, rows: LinuxCompileRowList): string[] => [
  `#### ${title}`,
  '',
  '| Target | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Verified | Cold `timingsMs` | 1-Leaf Inc `timingsMs` |',
  '| --- | ---: | ---: | ---: | ---: | --- | --- | --- |',
  ...Array.map(
    rows,
    (row) =>
      `| ${row.label} | ${row.cold_ms} | ${row.cold_peak_rss_mib} | ${row.inc_leaf_ms} | ${row.cache_hit_ms} | ${row.verified === false ? 'FAIL' : 'OK'} | ${fmtTimingCell(row.cold_timings_ms)} | ${fmtTimingCell(row.inc_timings_ms)} |`,
  ),
  '',
]

const renderRuntimeCompileSection = (runtime: LinuxRuntimeTargetList, compile: LinuxCompileSuite): string[] => [
  '### Runtime `w1`–`w4` & Incremental Compile (`http_app` / `dag65`)',
  '',
  '![Oracle Linux Runtime & Compile Before vs After](./charts/linux-before-after-runtime-compile.svg)',
  '',
  '#### Native & Wasm `w1`–`w4` (median / min / p95 ms, peak RSS MiB, 0 Perceus RC leaks)',
  '',
  '| Target | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |',
  '| --- | ---: | ---: | ---: | ---: |',
  ...Array.map(runtime, (target) => {
    const cells = Array.map(RT_KEYS, (key) => {
      const wr = target.workloads[key]
      if (Predicate.isNullish(wr)) {
        return 'n/a'
      }
      return `${wr.median_ms} / ${wr.min_ms} / ${wr.p95_ms} ms (${wr.peak_rss_mib} MiB)`
    })
    return `| ${target.label} | ${cells.join(' | ')} |`
  }),
  '',
  ...renderCompileRows('`http_app` Incremental Compilation (3 cold / 5 warm + 1 warmup)', compile.http_app),
  ...renderCompileRows('`dag65` (65-package) Incremental Compilation (3 cold / 5 warm + 1 warmup)', compile.dag65),
]

export const renderLinuxSection = (report: LinuxBeforeAfterReport | undefined): string[] => {
  if (Predicate.isNullish(report)) {
    return []
  }
  const { meta } = report
  const bShort = meta.before_commit.slice(0, SHORT_SHA_LEN)
  const aShort = meta.after_commit.slice(0, SHORT_SHA_LEN)
  return [
    `## Oracle Linux ARM64 Before vs After Performance Tuning (\`${bShort}\` → \`${aShort}\`)`,
    '',
    `- Measured: \`${meta.timestamp}\``,
    `- Before commit: \`${meta.before_commit}\``,
    `- After commit: \`${meta.after_commit}\``,
    `- Iterations: \`${meta.iterations}\` (warmup: \`${meta.warmup}\`); Compile: \`${meta.compile_cold_iters}\` cold / \`${meta.compile_warm_iters}\` warm + 1 warmup`,
    `- Host: \`${meta.host_os}\` — ${meta.cpu} (${meta.cpu_cores} cores, ${meta.ram_mib} MiB RAM, \`PAGESIZE=${meta.pagesize}\`, \`ulimit -n=${meta.ulimit_n}\`, \`vm.max_map_count=${meta.max_map_count}\`)`,
    `- Idle loadavg before sweep: \`${meta.loadavg_before_sweep}\``,
    `- Toolchain: clang \`${meta.clang}\`, rustc \`${meta.rustc}\`, node \`${meta.node}\`, wasm-opt \`${meta.wasm_opt}\``,
    `- Compiler build parity note: ${meta.compiler_build_note}`,
    '',
    ...renderHttpSection(report.http),
    ...renderFiberSection(report.fiber),
    ...renderCliSection(report.cli),
    ...renderRuntimeCompileSection(report.runtime, report.compile),
  ]
}
