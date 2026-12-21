import { Schema } from 'effect'

export const BenchmarkOptionsSchema = Schema.Struct({
  iterations: Schema.Number,
  warmup: Schema.Number,
  rebuild: Schema.Boolean,
  skipRuntime: Schema.Boolean,
  skipCompiler: Schema.Boolean,
  noWrite: Schema.Boolean,
  requireAll: Schema.Boolean,
})
export type BenchmarkOptions = typeof BenchmarkOptionsSchema.Type

export const WorkloadSpecSchema = Schema.Struct({
  id: Schema.String,
  key: Schema.String,
  expected: Schema.String,
})
export type WorkloadSpec = typeof WorkloadSpecSchema.Type

export const ToolVersionsSchema = Schema.Struct({
  node: Schema.String,
  rustc: Schema.String,
  go: Schema.String,
  ghc: Schema.String,
  moon: Schema.String,
  tky: Schema.String,
  wasm_opt: Schema.String,
  tky_commit: Schema.String,
  tky_compiler_wasm: Schema.optional(Schema.String),
  bench_commit: Schema.String,
  platform: Schema.String,
  cpu: Schema.String,
  cpu_cores: Schema.Number,
})
export type ToolVersions = typeof ToolVersionsSchema.Type

export const WorkloadResultSchema = Schema.Struct({
  min_ms: Schema.Number,
  median_ms: Schema.Number,
  p95_ms: Schema.Number,
  samples_ms: Schema.Array(Schema.Number),
  peak_rss_bytes: Schema.optional(Schema.Number),
  peak_rss_mib: Schema.optional(Schema.Number),
  checksum: Schema.String,
  verified: Schema.Boolean,
})
export type WorkloadResult = typeof WorkloadResultSchema.Type

export const RuntimeTargetResultSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  category: Schema.String,
  artifact_bytes: Schema.Number,
  artifact_kib: Schema.Number,
  artifact_breakdown: Schema.Record(Schema.String, Schema.Number),
  workloads: Schema.Record(Schema.String, WorkloadResultSchema),
})
export type RuntimeTargetResult = typeof RuntimeTargetResultSchema.Type

export const TimingsMsSchema = Schema.Struct({
  discover_cache_ms: Schema.Number,
  frontend_ms: Schema.Number,
  mir_opt_ms: Schema.Number,
  codegen_emit_ms: Schema.Number,
  wasm_opt_ms: Schema.Number,
  link_ms: Schema.Number,
  total_ms: Schema.Number,
  packagesTotal: Schema.Number,
  packagesCached: Schema.Number,
  packagesCompiled: Schema.Number,
})
export type TimingsMs = typeof TimingsMsSchema.Type

export const CacheStatsSchema = Schema.Struct({
  status: Schema.String,
  reason: Schema.optional(Schema.String),
  files: Schema.Number,
  bytes: Schema.Number,
  hit_rate: Schema.String,
})
export type CacheStats = typeof CacheStatsSchema.Type

export const CompilerTargetResultSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  lang: Schema.String,
  cold_ms: Schema.Number,
  cold_peak_rss_bytes: Schema.optional(Schema.Number),
  cold_peak_rss_mib: Schema.optional(Schema.Number),
  incremental_leaf_ms: Schema.Number,
  incremental_leaf_peak_rss_bytes: Schema.optional(Schema.Number),
  incremental_leaf_peak_rss_mib: Schema.optional(Schema.Number),
  cache_hit_ms: Schema.Number,
  cache_hit_peak_rss_bytes: Schema.optional(Schema.Number),
  cache_hit_peak_rss_mib: Schema.optional(Schema.Number),
  cross_worktree_hit_ms: Schema.optional(Schema.Number),
  cross_worktree_packages_compiled: Schema.optional(Schema.Number),
  cold_timings_ms: Schema.optional(TimingsMsSchema),
  inc_timings_ms: Schema.optional(TimingsMsSchema),
  hit_timings_ms: Schema.optional(TimingsMsSchema),
  cross_worktree_timings_ms: Schema.optional(TimingsMsSchema),
  artifact_bytes: Schema.Number,
  artifact_kib: Schema.Number,
  artifact_breakdown: Schema.Record(Schema.String, Schema.Number),
  cache_stats: CacheStatsSchema,
  checksum_salt_0: Schema.String,
  checksum_salt_1: Schema.String,
})
export type CompilerTargetResult = typeof CompilerTargetResultSchema.Type

export const CompilerTargetListSchema = Schema.Array(CompilerTargetResultSchema)
export type CompilerTargetList = typeof CompilerTargetListSchema.Type

export const RuntimeTargetListSchema = Schema.Array(RuntimeTargetResultSchema)
export type RuntimeTargetList = typeof RuntimeTargetListSchema.Type

export const CompilerSuiteResultSchema = Schema.Struct({
  native_vs_native: CompilerTargetListSchema,
  wasm_vs_wasm: CompilerTargetListSchema,
})
export type CompilerSuiteResult = typeof CompilerSuiteResultSchema.Type

export const CliToolEntrySchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  median_ms: Schema.Number,
  min_ms: Schema.Number,
  p95_ms: Schema.Number,
  samples_ms: Schema.Array(Schema.Number),
  peak_rss_mib: Schema.optional(Schema.Number),
  speed_ratio_vs_ref: Schema.Number,
  ratio_label: Schema.String,
})
export type CliToolEntry = typeof CliToolEntrySchema.Type

export const CliWorkloadResultSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  dataset_desc: Schema.String,
  tky_tool: Schema.String,
  ref_tool: Schema.String,
  parity_verified: Schema.Boolean,
  parity_summary: Schema.String,
  entries: Schema.Array(CliToolEntrySchema),
})
export type CliWorkloadResult = typeof CliWorkloadResultSchema.Type

export const CliSuiteResultSchema = Schema.Struct({
  workloads: Schema.Array(CliWorkloadResultSchema),
})
export type CliSuiteResult = typeof CliSuiteResultSchema.Type

export const PokedexTargetResultSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  initial_render_ms: Schema.Number,
  search_filter_ms: Schema.Number,
  search_filter_ops_sec: Schema.Number,
  type_filter_ms: Schema.Number,
  type_filter_ops_sec: Schema.Number,
  detail_switch_ms: Schema.Number,
  detail_switch_ops_sec: Schema.Number,
  artifact_kib: Schema.Number,
  peak_rss_mib: Schema.optional(Schema.Number),
  build_dev_cold_ms: Schema.Number,
  build_dev_inc_ms: Schema.Number,
  build_dev_hit_ms: Schema.Number,
  build_rel_cold_ms: Schema.Number,
  build_rel_inc_ms: Schema.Number,
  build_rel_hit_ms: Schema.Number,
  verified: Schema.Boolean,
})
export type PokedexTargetResult = typeof PokedexTargetResultSchema.Type

export const PokedexSuiteResultSchema = Schema.Struct({
  nsh_ref: Schema.String,
  nsh_sha: Schema.String,
  dataset_items: Schema.Number,
  targets: Schema.Array(PokedexTargetResultSchema),
})
export type PokedexSuiteResult = typeof PokedexSuiteResultSchema.Type

export const HttpBenchPointSchema = Schema.Struct({
  concurrency: Schema.Number,
  req_per_sec: Schema.Number,
  p50_ms: Schema.Number,
  p95_ms: Schema.Number,
  p99_ms: Schema.Number,
  peak_rss_mib: Schema.optional(Schema.Number),
  error_rate_pct: Schema.Number,
  checksum_verified: Schema.Boolean,
  accepted_connections: Schema.optional(Schema.Number),
  total_requests: Schema.Number,
  reuse_ratio: Schema.optional(Schema.Number),
  negotiated_protocol: Schema.String,
})
export type HttpBenchPoint = typeof HttpBenchPointSchema.Type

export const HttpTargetResultSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  http1: Schema.Array(HttpBenchPointSchema),
  http2: Schema.Array(HttpBenchPointSchema),
})
export type HttpTargetResult = typeof HttpTargetResultSchema.Type

export const HttpTargetListSchema = Schema.Array(HttpTargetResultSchema)
export type HttpTargetList = typeof HttpTargetListSchema.Type

export const HttpSuiteResultSchema = Schema.Struct({
  servers: HttpTargetListSchema,
  clients: HttpTargetListSchema,
})
export type HttpSuiteResult = typeof HttpSuiteResultSchema.Type

export const RealworldCompileTargetSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  lang: Schema.String,
  profile: Schema.String,
  cold_ms: Schema.Number,
  inc_leaf_ms: Schema.Number,
  cache_hit_ms: Schema.Number,
  cold_peak_rss_mib: Schema.optional(Schema.Number),
  artifact_kib: Schema.Number,
  checksum: Schema.String,
  verified: Schema.Boolean,
  cold_timings_ms: Schema.optional(TimingsMsSchema),
})
export type RealworldCompileTarget = typeof RealworldCompileTargetSchema.Type
export const RealworldCompileTargetListSchema = Schema.Array(RealworldCompileTargetSchema)
export type RealworldCompileTargetList = typeof RealworldCompileTargetListSchema.Type

export const LargeDagSuiteResultSchema = Schema.Struct({
  packages: Schema.Number,
  loc: Schema.Number,
  expected_checksum_salt_0: Schema.String,
  expected_checksum_salt_1: Schema.String,
  targets: CompilerTargetListSchema,
  bottleneck_notes: Schema.Array(Schema.String),
})
export type LargeDagSuiteResult = typeof LargeDagSuiteResultSchema.Type

export const BenchmarkReportSchema = Schema.Struct({
  timestamp: Schema.String,
  config: BenchmarkOptionsSchema,
  environment: ToolVersionsSchema,
  expected_checksums: Schema.Record(Schema.String, Schema.String),
  runtime: RuntimeTargetListSchema,
  compiler: Schema.optional(CompilerSuiteResultSchema),
  pokedex: Schema.optional(PokedexSuiteResultSchema),
  http: Schema.optional(HttpSuiteResultSchema),
  realworld_compile: Schema.optional(RealworldCompileTargetListSchema),
  large_dag: Schema.optional(LargeDagSuiteResultSchema),
  cli_tools: Schema.optional(CliSuiteResultSchema),
})
export type BenchmarkReport = typeof BenchmarkReportSchema.Type

export const WORKLOADS: WorkloadSpec[] = [
  { id: 'w1', key: 'w1_pure_cpu', expected: '872746227152' },
  { id: 'w2', key: 'w2_adt_memory', expected: '397279225400' },
  { id: 'w3', key: 'w3_buffer_scan', expected: '808221520636' },
  { id: 'w4', key: 'w4_effect_concurrency', expected: '758682580898' },
]

export const EXPECTED_DAG: Record<number, string> = {
  0: '888820047737',
  1: '652584373618',
}
