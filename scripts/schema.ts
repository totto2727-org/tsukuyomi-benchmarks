import { Schema } from 'effect'

export const SuiteIdSchema = Schema.Literals([
  'suite-compile',
  'suite-core',
  'suite-mono',
  'suite-parallel',
  'suite-std',
  'suite-ui',
])
export type SuiteId = typeof SuiteIdSchema.Type

export const TargetKindSchema = Schema.Literals([
  'tky-native',
  'tky-wasm-jspi',
  'tky-wasm-cm',
  'rust-native',
  'rust-wasm32-wasip2',
  'rust-wasm32-unknown',
  'go-native',
  'moonbit-native',
  'moonbit-wasm-gc',
  'blood-native',
  'blood-wasm',
  'js-node',
  'nsh-native',
])
export type TargetKind = typeof TargetKindSchema.Type

export const BuildProfileSchema = Schema.Literals(['release', 'dev'])
export type BuildProfile = typeof BuildProfileSchema.Type

export const CliCommandKindSchema = Schema.Literals(['fmt', 'check', 'test', 'prove'])
export type CliCommandKind = typeof CliCommandKindSchema.Type

export const CliCommandMetricSchema = Schema.Struct({
  workload: Schema.String,
  command: CliCommandKindSchema,
  target: TargetKindSchema,
  invocation: Schema.String,
  cold_ms: Schema.Number,
  warm_ms: Schema.Number,
  verified: Schema.Boolean,
  note: Schema.optional(Schema.String),
})
export type CliCommandMetric = typeof CliCommandMetricSchema.Type

export const HostInfoSchema = Schema.Struct({
  hostname: Schema.String,
  cpu_model: Schema.String,
  logical_cpus: Schema.Number,
  arch: Schema.String,
  os: Schema.String,
  kernel: Schema.String,
  load_avg_before: Schema.String,
})
export type HostInfo = typeof HostInfoSchema.Type

export const ArtifactSizeSchema = Schema.Struct({
  size_bytes_raw: Schema.Number,
  size_bytes_stripped: Schema.optional(Schema.Number),
  size_bytes_zstd: Schema.optional(Schema.Number),
  size_bytes_gzip: Schema.optional(Schema.Number),
  size_bytes_brotli: Schema.optional(Schema.Number),
  wasm_imports_count: Schema.optional(Schema.Number),
  section_breakdown: Schema.optional(Schema.Record(Schema.String, Schema.Number)),
})
export type ArtifactSize = typeof ArtifactSizeSchema.Type

export const ToolVersionsSchema = Schema.Struct({
  node: Schema.String,
  rustc: Schema.String,
  cargo: Schema.String,
  go: Schema.optional(Schema.String),
  gofmt: Schema.optional(Schema.String),
  rustfmt: Schema.optional(Schema.String),
  moon: Schema.optional(Schema.String),
  blood: Schema.String,
  nsh: Schema.String,
  tky: Schema.String,
  tky_commit: Schema.String,
  bench_commit: Schema.String,
  wasm_opt: Schema.String,
  wasm_tools: Schema.String,
  wasm_ld: Schema.optional(Schema.String),
  wasmtime: Schema.String,
  strip: Schema.String,
  brotli: Schema.String,
  gzip: Schema.String,
})
export type ToolVersions = typeof ToolVersionsSchema.Type

export const WorkloadResultSchema = Schema.Struct({
  suite: SuiteIdSchema,
  workload: Schema.String,
  target: TargetKindSchema,
  build_profile: Schema.optional(BuildProfileSchema),
  runtime: Schema.optional(Schema.String),
  tight_compute: Schema.optional(Schema.Boolean),
  min_ms: Schema.Number,
  median_ms: Schema.Number,
  p95_ms: Schema.Number,
  max_ms: Schema.optional(Schema.Number),
  samples_ms: Schema.Array(Schema.Number),
  peak_rss_bytes: Schema.optional(Schema.Number),
  peak_rss_kib: Schema.optional(Schema.Number),
  peak_rss_mib: Schema.optional(Schema.Number),
  compile_ms: Schema.optional(Schema.Number),
  size: Schema.optional(ArtifactSizeSchema),
  size_justification: Schema.optional(Schema.String),
  checksum: Schema.String,
  verified: Schema.Boolean,
  live_allocations: Schema.optional(Schema.Number),
  rc_leak_stderr_hits: Schema.optional(Schema.Number),
  abba_order: Schema.Array(Schema.String),
})
export type WorkloadResult = typeof WorkloadResultSchema.Type

export const ScalingResultSchema = Schema.Struct({
  suite: SuiteIdSchema,
  workload: Schema.String,
  target: TargetKindSchema,
  threads_1_ms: Schema.Number,
  threads_2_ms: Schema.Number,
  threads_4_ms: Schema.Number,
  threads_8_ms: Schema.Number,
  speedup_8t: Schema.Number,
  scaling_break: Schema.Boolean,
})
export type ScalingResult = typeof ScalingResultSchema.Type

export const AuditStatusSchema = Schema.Literals(['pending', 'fixed_rerun_required', 'verified_fair'])
export type AuditStatus = typeof AuditStatusSchema.Type

export const FairnessAuditSchema = Schema.Struct({
  impl_alloc_copy: Schema.String,
  api_buffering: Schema.String,
  algorithm_equivalence: Schema.String,
  build_opt_strip_flags: Schema.String,
  audit_status: AuditStatusSchema,
  audit_note: Schema.String,
})
export type FairnessAudit = typeof FairnessAuditSchema.Type

export const TriageSeveritySchema = Schema.Literals(['P0', 'P1', 'FAIRNESS_AUDIT_NEEDED'])
export type TriageSeverity = typeof TriageSeveritySchema.Type

export const TriageCategorySchema = Schema.Literals([
  'speed',
  'size_raw',
  'size_stripped',
  'size_gzip',
  'size_brotli',
  'scaling',
  'rc_leak',
  'rss',
])
export type TriageCategory = typeof TriageCategorySchema.Type

export const TriageItemSchema = Schema.Struct({
  severity: TriageSeveritySchema,
  critical_10x: Schema.Boolean,
  category: TriageCategorySchema,
  suite: SuiteIdSchema,
  workload: Schema.String,
  target: TargetKindSchema,
  competitor: Schema.String,
  ratio: Schema.Number,
  reason: Schema.String,
  fairness_audit: Schema.optional(FairnessAuditSchema),
})
export type TriageItem = typeof TriageItemSchema.Type

export const NaEntrySchema = Schema.Struct({
  suite: SuiteIdSchema,
  workload: Schema.String,
  target: TargetKindSchema,
  reason: Schema.String,
})
export type NaEntry = typeof NaEntrySchema.Type

export const CompileMetricSchema = Schema.Struct({
  workload: Schema.String,
  target: TargetKindSchema,
  cold_release_ms: Schema.optional(Schema.Number),
  warm_leaf_ms: Schema.optional(Schema.Number),
  warm_root_ms: Schema.optional(Schema.Number),
  cold_dev_ms: Schema.optional(Schema.Number),
  warm_leaf_dev_ms: Schema.optional(Schema.Number),
  check_ms: Schema.optional(Schema.Number),
  prove_ms: Schema.optional(Schema.Number),
  size: Schema.optional(ArtifactSizeSchema),
  verified: Schema.Boolean,
})
export type CompileMetric = typeof CompileMetricSchema.Type

export const CleanupVerificationSchema = Schema.Struct({
  staging_dir: Schema.String,
  lock_path: Schema.String,
  staging_removed: Schema.Boolean,
  tmp_tky_bench_entries: Schema.Array(Schema.String),
  residual_processes: Schema.Number,
  lock_released: Schema.Boolean,
  cleanup_verified: Schema.Boolean,
})
export type CleanupVerification = typeof CleanupVerificationSchema.Type

export const ChecksumCheckRowSchema = Schema.Struct({
  suite: SuiteIdSchema,
  workload: Schema.String,
  expected: Schema.String,
  targets: Schema.Record(Schema.String, Schema.String),
  matched: Schema.Boolean,
})
export type ChecksumCheckRow = typeof ChecksumCheckRowSchema.Type

export const PipelineGateResultSchema = Schema.Struct({
  checksum_passed: Schema.Boolean,
  checksum_failures: Schema.Array(Schema.String),
  rc_leak_passed: Schema.Boolean,
  rc_leak_failures: Schema.Array(Schema.String),
  cleanup_passed: Schema.Boolean,
  fairness_pending_count: Schema.Number,
  fairness_verified_count: Schema.Number,
  p0_count: Schema.Number,
  p0_critical_10x_count: Schema.Number,
  p1_count: Schema.Number,
  submit_allowed: Schema.Boolean,
  rejection_reasons: Schema.Array(Schema.String),
})
export type PipelineGateResult = typeof PipelineGateResultSchema.Type

export const PipelineMetadataSchema = Schema.Struct({
  run_id: Schema.String,
  mode: Schema.Literals(['local', 'ssh']),
  ssh_host: Schema.optional(Schema.String),
  suites: Schema.Array(SuiteIdSchema),
  prev_report_path: Schema.optional(Schema.String),
  single_report_path: Schema.optional(Schema.String),
  comparison_report_path: Schema.optional(Schema.String),
  submitted: Schema.Boolean,
})
export type PipelineMetadata = typeof PipelineMetadataSchema.Type

export const FairnessAuditManifestSchema = Schema.Record(Schema.String, FairnessAuditSchema)
export type FairnessAuditManifest = typeof FairnessAuditManifestSchema.Type

export const BenchmarkV2ReportSchema = Schema.Struct({
  schema_version: Schema.Literal('2.0.0'),
  run_id: Schema.optional(Schema.String),
  timestamp: Schema.String,
  host: HostInfoSchema,
  tools: ToolVersionsSchema,
  iterations: Schema.Number,
  warmup: Schema.Number,
  compile: Schema.Array(CompileMetricSchema),
  cli_commands: Schema.optional(Schema.Array(CliCommandMetricSchema)),
  workloads: Schema.Array(WorkloadResultSchema),
  scaling: Schema.Array(ScalingResultSchema),
  na_entries: Schema.Array(NaEntrySchema),
  triage: Schema.Array(TriageItemSchema),
  fairness_audits: Schema.Record(Schema.String, FairnessAuditSchema),
  cleanupVerified: Schema.optional(Schema.Boolean),
  cleanup: Schema.optional(CleanupVerificationSchema),
  gates: Schema.optional(PipelineGateResultSchema),
  pipeline: Schema.optional(PipelineMetadataSchema),
})
export type BenchmarkV2Report = typeof BenchmarkV2ReportSchema.Type

export const WorkloadCatalogEntrySchema = Schema.Struct({
  suite: SuiteIdSchema,
  workload: Schema.String,
  tight_compute: Schema.Boolean,
  targets: Schema.Array(TargetKindSchema),
  na: Schema.Array(NaEntrySchema),
})
export type WorkloadCatalogEntry = typeof WorkloadCatalogEntrySchema.Type

export const SuiteManifestSchema = Schema.Struct({
  schema_version: Schema.Literal('2.0.0'),
  cli_layout: Schema.String,
  remaining_stubs: Schema.Number,
  workloads: Schema.Array(WorkloadCatalogEntrySchema),
})
export type SuiteManifest = typeof SuiteManifestSchema.Type
