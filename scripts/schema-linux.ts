import { Schema } from 'effect'

import { TimingsMsSchema } from './schema.ts'

export const LinuxHttpPointSchema = Schema.Struct({
  concurrency: Schema.Number,
  requests: Schema.Number,
  req_per_sec: Schema.Number,
  p50_ms: Schema.Number,
  p95_ms: Schema.Number,
  p99_ms: Schema.Number,
  peak_rss_mib: Schema.NullOr(Schema.Number),
  error_rate_pct: Schema.Number,
  checksum_verified: Schema.Boolean,
  negotiated_protocol: Schema.String,
  accepted_connections: Schema.optional(Schema.Number),
  reuse_ratio: Schema.optional(Schema.Number),
})
export type LinuxHttpPoint = typeof LinuxHttpPointSchema.Type

export const LinuxHttpTargetSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  http1: Schema.Array(LinuxHttpPointSchema),
  http2: Schema.Array(LinuxHttpPointSchema),
})
export type LinuxHttpTarget = typeof LinuxHttpTargetSchema.Type
export const LinuxHttpTargetListSchema = Schema.Array(LinuxHttpTargetSchema)
export type LinuxHttpTargetList = typeof LinuxHttpTargetListSchema.Type

export const LinuxHttpSuiteSchema = Schema.Struct({
  servers: LinuxHttpTargetListSchema,
  clients: LinuxHttpTargetListSchema,
  notes: Schema.Record(Schema.String, Schema.String),
})
export type LinuxHttpSuite = typeof LinuxHttpSuiteSchema.Type

export const LinuxFiberLiveRowSchema = Schema.Struct({
  variant: Schema.String,
  n: Schema.Number,
  kib_per_fiber: Schema.Number,
  peak_rss_mib: Schema.Number,
  vma_per_fiber: Schema.Number,
  peak_vma: Schema.Number,
  max_map_count: Schema.Number,
  vma_ceiling_fibers: Schema.Number,
  spawn_ms: Schema.Number,
  fibers_per_sec: Schema.Number,
})
export type LinuxFiberLiveRow = typeof LinuxFiberLiveRowSchema.Type

export const LinuxFiberChurnRowSchema = Schema.Struct({
  variant: Schema.String,
  workers: Schema.Number,
  batch: Schema.Number,
  n: Schema.Number,
  elapsed_ms: Schema.Number,
  fibers_per_sec: Schema.Number,
  hwm_rss_mib: Schema.Number,
})
export type LinuxFiberChurnRow = typeof LinuxFiberChurnRowSchema.Type

export const LinuxFiberSwitchRowSchema = Schema.Struct({
  variant: Schema.String,
  workers: Schema.Number,
  fibers: Schema.Number,
  elapsed_ms: Schema.Number,
  ns_per_switch: Schema.Number,
})
export type LinuxFiberSwitchRow = typeof LinuxFiberSwitchRowSchema.Type

export const LinuxParallelArrayRowSchema = Schema.Struct({
  variant: Schema.String,
  workers: Schema.Number,
  fill_ms: Schema.Number,
  map_ms: Schema.Number,
  checksum_fill: Schema.String,
  checksum_map: Schema.String,
})
export type LinuxParallelArrayRow = typeof LinuxParallelArrayRowSchema.Type

export const LinuxFiberSuiteSchema = Schema.Struct({
  live: Schema.Array(LinuxFiberLiveRowSchema),
  churn: Schema.Array(LinuxFiberChurnRowSchema),
  switch: Schema.Array(LinuxFiberSwitchRowSchema),
  parallel_array: Schema.Array(LinuxParallelArrayRowSchema),
})
export type LinuxFiberSuite = typeof LinuxFiberSuiteSchema.Type

export const LinuxProfSymbolSchema = Schema.Struct({
  symbol: Schema.String,
  count: Schema.Number,
  pct: Schema.Number,
  layer: Schema.String,
})

export const LinuxCliProfileSchema = Schema.Struct({
  samples: Schema.Number,
  repeats: Schema.Number,
  app_pct: Schema.Number,
  stdlib_pct: Schema.Number,
  runtime_pct: Schema.Number,
  top_symbols: Schema.Array(LinuxProfSymbolSchema),
})
export type LinuxCliProfile = typeof LinuxCliProfileSchema.Type

export const LinuxCliEntrySchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  min_ms: Schema.Number,
  median_ms: Schema.Number,
  p95_ms: Schema.Number,
  samples_ms: Schema.Array(Schema.Number),
  peak_rss_mib: Schema.Number,
})
export type LinuxCliEntry = typeof LinuxCliEntrySchema.Type

export const LinuxCliWorkloadSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  dataset_desc: Schema.String,
  tool: Schema.String,
  ref_id: Schema.String,
  parity_verified: Schema.Boolean,
  parity_summary: Schema.String,
  entries: Schema.Array(LinuxCliEntrySchema),
  profile_before: LinuxCliProfileSchema,
  profile_after: LinuxCliProfileSchema,
})
export type LinuxCliWorkload = typeof LinuxCliWorkloadSchema.Type

export const LinuxTduAggRowSchema = Schema.Struct({
  id: Schema.String,
  runs: Schema.Number,
  wall_ms_per_run: Schema.Number,
  user_ms_per_run: Schema.Number,
  sys_ms_per_run: Schema.Number,
})

export const LinuxTfdNoRefSchema = Schema.Struct({
  parity_verified: Schema.Boolean,
  entries: Schema.Array(LinuxCliEntrySchema),
  lines: Schema.Number,
})

export const LinuxCliSuiteSchema = Schema.Struct({
  workloads: Schema.Array(LinuxCliWorkloadSchema),
  tdu_200_runs: Schema.Array(LinuxTduAggRowSchema),
  tfd_no_ref: LinuxTfdNoRefSchema,
})
export type LinuxCliSuite = typeof LinuxCliSuiteSchema.Type

export const LinuxRuntimeWorkloadSchema = Schema.Struct({
  min_ms: Schema.Number,
  median_ms: Schema.Number,
  p95_ms: Schema.Number,
  samples_ms: Schema.Array(Schema.Number),
  peak_rss_mib: Schema.Number,
  checksum: Schema.String,
  verified: Schema.Boolean,
})

export const LinuxRuntimeTargetSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  workloads: Schema.Record(Schema.String, LinuxRuntimeWorkloadSchema),
})
export type LinuxRuntimeTarget = typeof LinuxRuntimeTargetSchema.Type
export const LinuxRuntimeTargetListSchema = Schema.Array(LinuxRuntimeTargetSchema)
export type LinuxRuntimeTargetList = typeof LinuxRuntimeTargetListSchema.Type

export const LinuxCompileRowSchema = Schema.Struct({
  id: Schema.String,
  variant: Schema.String,
  label: Schema.String,
  verified: Schema.optional(Schema.Boolean),
  cold_ms: Schema.Number,
  cold_peak_rss_mib: Schema.Number,
  inc_leaf_ms: Schema.Number,
  cache_hit_ms: Schema.Number,
  cold_timings_ms: Schema.NullOr(TimingsMsSchema),
  inc_timings_ms: Schema.NullOr(TimingsMsSchema),
  hit_timings_ms: Schema.NullOr(TimingsMsSchema),
})
export type LinuxCompileRow = typeof LinuxCompileRowSchema.Type
export const LinuxCompileRowListSchema = Schema.Array(LinuxCompileRowSchema)
export type LinuxCompileRowList = typeof LinuxCompileRowListSchema.Type

export const LinuxCompileSuiteSchema = Schema.Struct({
  http_app: LinuxCompileRowListSchema,
  dag65: LinuxCompileRowListSchema,
})
export type LinuxCompileSuite = typeof LinuxCompileSuiteSchema.Type

export const LinuxMetaSchema = Schema.Struct({
  timestamp: Schema.String,
  before_commit: Schema.String,
  after_commit: Schema.String,
  iterations: Schema.Number,
  warmup: Schema.Number,
  compile_cold_iters: Schema.Number,
  compile_warm_iters: Schema.Number,
  host_os: Schema.String,
  cpu: Schema.String,
  cpu_cores: Schema.Number,
  ram_mib: Schema.Number,
  pagesize: Schema.Number,
  ulimit_n: Schema.Number,
  max_map_count: Schema.Number,
  loadavg_before_sweep: Schema.String,
  compiler_build_note: Schema.String,
  clang: Schema.String,
  rustc: Schema.String,
  node: Schema.String,
  wasm_opt: Schema.String,
})
export type LinuxMeta = typeof LinuxMetaSchema.Type

export const LinuxBeforeAfterReportSchema = Schema.Struct({
  meta: LinuxMetaSchema,
  http: LinuxHttpSuiteSchema,
  fiber: LinuxFiberSuiteSchema,
  cli: LinuxCliSuiteSchema,
  runtime: LinuxRuntimeTargetListSchema,
  compile: LinuxCompileSuiteSchema,
})
export type LinuxBeforeAfterReport = typeof LinuxBeforeAfterReportSchema.Type
