import { Array, DateTime, Effect, FileSystem, Option, Path, Predicate, Schema, String } from 'effect'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import type { BenchmarkV2Report, FairnessAudit, SuiteId, TargetKind, WorkloadResult } from './schema.ts'
import { BenchmarkV2ReportSchema, FairnessAuditManifestSchema } from './schema.ts'

const SHORT_SHA_LEN = 8
const BYTES_PER_KIB = 1024

const LegacyWorkloadEntrySchema = Schema.Struct({
  min_ms: Schema.Number,
  median_ms: Schema.Number,
  p95_ms: Schema.Number,
  samples_ms: Schema.Array(Schema.Number),
  peak_rss_bytes: Schema.optional(Schema.Number),
  peak_rss_mib: Schema.optional(Schema.Number),
  checksum: Schema.String,
  verified: Schema.Boolean,
  live_allocations: Schema.optional(Schema.Number),
})

const LegacyRuntimeEntrySchema = Schema.Struct({
  id: Schema.String,
  label: Schema.optional(Schema.String),
  category: Schema.optional(Schema.String),
  artifact_bytes: Schema.optional(Schema.Number),
  workloads: Schema.Record(Schema.String, LegacyWorkloadEntrySchema),
})

const LegacyConfigSchema = Schema.Struct({
  iterations: Schema.optional(Schema.Number),
  warmup: Schema.optional(Schema.Number),
})

const LegacyV1ReportSchema = Schema.Struct({
  timestamp: Schema.String,
  config: Schema.optional(LegacyConfigSchema),
  environment: Schema.Struct({
    node: Schema.optional(Schema.String),
    rustc: Schema.optional(Schema.String),
    cargo: Schema.optional(Schema.String),
    tky: Schema.optional(Schema.String),
    tky_commit: Schema.optional(Schema.String),
    bench_commit: Schema.optional(Schema.String),
    wasm_opt: Schema.optional(Schema.String),
    platform: Schema.optional(Schema.String),
    cpu: Schema.optional(Schema.String),
    cpu_cores: Schema.optional(Schema.Number),
  }),
  runtime: Schema.Array(LegacyRuntimeEntrySchema),
})
type LegacyV1Report = typeof LegacyV1ReportSchema.Type

export const decodeV2ReportJson = Schema.decodeEffect(Schema.fromJsonString(BenchmarkV2ReportSchema))
export const decodeFairnessManifestJson = Schema.decodeEffect(Schema.fromJsonString(FairnessAuditManifestSchema))
const decodeLegacyV1Json = Schema.decodeEffect(Schema.fromJsonString(LegacyV1ReportSchema))

const LEGACY_TARGET_MAP = new Map<string, TargetKind>([
  ['rust-native', 'rust-native'],
  ['tsukuyomi-native-c', 'tky-native'],
  ['tky-native', 'tky-native'],
  ['tsukuyomi-wasm', 'tky-wasm-cm'],
  ['tky-wasm-cm', 'tky-wasm-cm'],
  ['tsukuyomi-wasm-js', 'tky-wasm-jspi'],
  ['tky-wasm-jspi', 'tky-wasm-jspi'],
  ['blood-native', 'blood-native'],
  ['blood-wasm', 'blood-wasm'],
  ['go-native', 'go-native'],
  ['moonbit-native', 'moonbit-native'],
  ['moonbit-wasm-gc', 'moonbit-wasm-gc'],
  ['js-node', 'js-node'],
  ['nsh-native', 'nsh-native'],
])

const CORE_PREFIXES = ['w1_', 'w2_', 'w3_', 'w4_', 'w5_']

const mapLegacySuite = (workload: string): SuiteId => {
  if (workload.startsWith('mono_')) {
    return 'suite-mono'
  }
  return Array.some(CORE_PREFIXES, (prefix) => workload.startsWith(prefix)) ? 'suite-core' : 'suite-std'
}

const adaptLegacyRuntime = (runtime: LegacyV1Report['runtime'][number]): WorkloadResult[] => {
  const target = LEGACY_TARGET_MAP.get(runtime.id)
  if (Predicate.isNullish(target)) {
    return Array.empty<WorkloadResult>()
  }
  return Array.map(Object.entries(runtime.workloads), ([workload, entry]): WorkloadResult => ({
    suite: mapLegacySuite(workload),
    workload,
    target,
    min_ms: entry.min_ms,
    median_ms: entry.median_ms,
    p95_ms: entry.p95_ms,
    max_ms: Array.isReadonlyArrayNonEmpty(entry.samples_ms) ? Math.max(...entry.samples_ms) : entry.p95_ms,
    samples_ms: entry.samples_ms,
    peak_rss_bytes: entry.peak_rss_bytes,
    peak_rss_kib: Predicate.isNumber(entry.peak_rss_bytes) ? entry.peak_rss_bytes / BYTES_PER_KIB : undefined,
    peak_rss_mib: entry.peak_rss_mib,
    size: Predicate.isNumber(runtime.artifact_bytes) ? { size_bytes_raw: runtime.artifact_bytes } : undefined,
    checksum: entry.checksum,
    verified: entry.verified,
    live_allocations: entry.live_allocations,
    abba_order: [target],
  }))
}

const adaptLegacyV1Report = (legacy: LegacyV1Report): BenchmarkV2Report => {
  const platformParts = (legacy.environment.platform ?? 'unknown unknown unknown').split(/\s+/u)
  return {
    schema_version: '2.0.0',
    timestamp: legacy.timestamp,
    host: {
      hostname: 'legacy-v1',
      cpu_model: legacy.environment.cpu ?? 'unknown',
      logical_cpus: legacy.environment.cpu_cores ?? 0,
      arch: platformParts[1] ?? 'unknown',
      os: platformParts[0] ?? 'unknown',
      kernel: platformParts[2] ?? 'unknown',
      load_avg_before: 'unavailable',
    },
    tools: {
      node: legacy.environment.node ?? 'unavailable',
      rustc: legacy.environment.rustc ?? 'unavailable',
      cargo: legacy.environment.cargo ?? 'unavailable',
      blood: 'unavailable',
      nsh: 'unavailable',
      tky: legacy.environment.tky ?? 'unavailable',
      tky_commit: legacy.environment.tky_commit ?? 'unknown',
      bench_commit: legacy.environment.bench_commit ?? 'unknown',
      wasm_opt: legacy.environment.wasm_opt ?? 'unavailable',
      wasm_tools: 'unavailable',
      wasmtime: 'unavailable',
      strip: 'unavailable',
      brotli: 'unavailable',
      gzip: 'unavailable',
    },
    iterations: legacy.config?.iterations ?? 1,
    warmup: legacy.config?.warmup ?? 0,
    compile: [],
    workloads: Array.flatMap(legacy.runtime, adaptLegacyRuntime),
    scaling: [],
    na_entries: [],
    triage: [],
    fairness_audits: Object.fromEntries([]),
  }
}

export const decodeAnyReportJson = Effect.fn('report.decodeAny')(function* (raw: string) {
  const v2 = yield* decodeV2ReportJson(raw).pipe(
    Effect.map((report) => Option.some(report)),
    Effect.catch(() => Effect.succeed(Option.none<BenchmarkV2Report>())),
  )
  if (Option.isSome(v2)) {
    return v2.value
  }
  const legacy = yield* decodeLegacyV1Json(raw).pipe(
    Effect.mapError(
      (cause) => new BenchmarkError({ message: `Unsupported report JSON format: ${formatCause(cause)}` }),
    ),
  )
  return adaptLegacyV1Report(legacy)
})

export const loadReportFile = Effect.fn('report.loadFile')(function* (filePath: string) {
  const fs = yield* FileSystem.FileSystem
  const raw = yield* fs
    .readFileString(filePath)
    .pipe(
      Effect.mapError((cause) => new BenchmarkError({ message: `Failed to read ${filePath}: ${formatCause(cause)}` })),
    )
  return yield* decodeAnyReportJson(raw)
})

export const loadFairnessManifest = Effect.fn('report.loadFairnessManifest')(function* (manifestPath: string) {
  const fs = yield* FileSystem.FileSystem
  const exists = yield* fs.exists(manifestPath).pipe(Effect.orElseSucceed(() => false))
  if (!exists) {
    const empty: Record<string, FairnessAudit> = Object.fromEntries([])
    return empty
  }
  const raw = yield* fs
    .readFileString(manifestPath)
    .pipe(
      Effect.mapError(
        (cause) => new BenchmarkError({ message: `Failed to read ${manifestPath}: ${formatCause(cause)}` }),
      ),
    )
  return yield* decodeFairnessManifestJson(raw).pipe(
    Effect.mapError(
      (cause) => new BenchmarkError({ message: `Invalid fairness manifest ${manifestPath}: ${formatCause(cause)}` }),
    ),
  )
})

export const compactTimestamp = (iso: string): string => iso.replaceAll(/[-:]/gu, '').replace(/\.\d+Z$/u, 'Z')

export const makeRunId = (timestampIso: string, tkyCommit: string): string => {
  const sha = tkyCommit.trim()
  const short = String.isNonEmpty(sha) && sha !== 'unknown' ? sha.slice(0, SHORT_SHA_LEN) : 'unknown'
  return `${compactTimestamp(timestampIso)}-${short}`
}

export const makeNowRunId = Effect.fn('report.makeNowRunId')(function* (tkyCommit: string) {
  const iso = DateTime.formatIso(yield* DateTime.now)
  return makeRunId(iso, tkyCommit)
})

export const deriveRunIdFromReport = (report: BenchmarkV2Report, filePath?: string): string => {
  if (Predicate.isString(report.run_id) && String.isNonEmpty(report.run_id.trim())) {
    return report.run_id.trim()
  }
  if (Predicate.isString(filePath) && String.isNonEmpty(filePath.trim())) {
    const normalized = filePath.replaceAll('\\', '/')
    const base = normalized.split('/').pop() ?? normalized
    return base.endsWith('.json') ? base.slice(0, -'.json'.length) : base
  }
  return makeRunId(report.timestamp, report.tools.tky_commit)
}

export interface FindLatestSavedRunOptions {
  resultsDir: string
  excludePath?: string | undefined
  suites: SuiteId[]
  cpuModel?: string | undefined
}

const matchesCpuIfSet = (report: BenchmarkV2Report, cpuModel: string | undefined): boolean =>
  !Predicate.isString(cpuModel) || String.isEmpty(cpuModel.trim()) || report.host.cpu_model.trim() === cpuModel.trim()

const findFirstMatchingCandidate = Effect.fn('report.findFirstMatchingCandidate')(function* (
  candidates: string[],
  excluded: string | undefined,
  cpuModel: string | undefined,
) {
  const filtered = Array.filter(candidates, (fullPath) => !Predicate.isString(excluded) || fullPath !== excluded)
  return yield* Effect.findFirst(filtered, (fullPath) =>
    loadReportFile(fullPath).pipe(
      Effect.map((loaded) => matchesCpuIfSet(loaded, cpuModel)),
      Effect.orElseSucceed(() => false),
    ),
  )
})

export const findLatestSavedRun = Effect.fn('report.findLatestSavedRun')(function* (opts: FindLatestSavedRunOptions) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const excluded = Predicate.isString(opts.excludePath) ? pathSvc.resolve(opts.excludePath) : undefined
  const runsDir = pathSvc.join(opts.resultsDir, 'runs')
  if (yield* fs.exists(runsDir).pipe(Effect.orElseSucceed(() => false))) {
    const entries = yield* fs.readDirectory(runsDir).pipe(Effect.orElseSucceed(() => Array.empty<string>()))
    const runCandidates = Array.map(
      Array.filter(entries, (name) => name.endsWith('.json'))
        .toSorted()
        .toReversed(),
      (name) => pathSvc.resolve(pathSvc.join(runsDir, name)),
    )
    const foundRun = yield* findFirstMatchingCandidate(runCandidates, excluded, opts.cpuModel)
    if (Option.isSome(foundRun)) {
      return foundRun
    }
  }
  const topEntries = yield* fs.readDirectory(opts.resultsDir).pipe(Effect.orElseSucceed(() => Array.empty<string>()))
  const isMonoOnly = opts.suites.length === 1 && opts.suites[0] === 'suite-mono'
  const pattern = isMonoOnly ? /^monomorphization-.*\.json$/u : /^nixos-final-.*\.json$/u
  const fallbackCandidates = Array.map(
    Array.filter(topEntries, (name) => pattern.test(name))
      .toSorted()
      .toReversed(),
    (name) => pathSvc.resolve(pathSvc.join(opts.resultsDir, name)),
  )
  return yield* findFirstMatchingCandidate(fallbackCandidates, excluded, opts.cpuModel)
})
