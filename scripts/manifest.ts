import type { NaEntry, SuiteManifest, WorkloadCatalogEntry } from './schema.ts'
import { TKY_CLI_CONFIG } from './tky-cli-config.ts'

const na = (entry: NaEntry): NaEntry => entry

const WORKLOAD_CATALOG: WorkloadCatalogEntry[] = [
  {
    suite: 'suite-compile',
    workload: 'minimal_hello',
    tight_compute: false,
    targets: ['tky-native', 'tky-wasm-jspi', 'tky-wasm-cm', 'rust-native', 'rust-wasm32-wasip2', 'blood-native'],
    na: [
      na({ suite: 'suite-compile', workload: 'minimal_hello', target: 'nsh-native', reason: 'NSH is UI-only' }),
      na({
        suite: 'suite-compile',
        workload: 'minimal_hello',
        target: 'rust-wasm32-unknown',
        reason: 'WASI hello uses wasip2',
      }),
    ],
  },
  {
    suite: 'suite-compile',
    workload: 'dag_12pkg',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-compile',
        workload: 'dag_12pkg',
        target: 'blood-native',
        reason: 'No equivalent 12-pkg DAG checksum port yet',
      }),
      na({ suite: 'suite-compile', workload: 'dag_12pkg', target: 'nsh-native', reason: 'NSH is UI-only' }),
    ],
  },
  {
    suite: 'suite-compile',
    workload: 'dag_65pkg',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-compile',
        workload: 'dag_65pkg',
        target: 'blood-native',
        reason: 'No equivalent 65-pkg DAG port yet',
      }),
      na({ suite: 'suite-compile', workload: 'dag_65pkg', target: 'nsh-native', reason: 'NSH is UI-only' }),
    ],
  },
  {
    suite: 'suite-compile',
    workload: 'selfhost_tky',
    tight_compute: false,
    targets: ['tky-native', 'tky-wasm-cm'],
    na: [
      na({
        suite: 'suite-compile',
        workload: 'selfhost_tky',
        target: 'rust-native',
        reason: 'Self-hosted compiler target is Tsukuyomi-specific',
      }),
      na({
        suite: 'suite-compile',
        workload: 'selfhost_tky',
        target: 'blood-native',
        reason: 'Blood compiler DAG differs in scope',
      }),
    ],
  },
  {
    suite: 'suite-core',
    workload: 'w1_pure_cpu',
    tight_compute: true,
    targets: [
      'tky-native',
      'tky-wasm-jspi',
      'tky-wasm-cm',
      'rust-native',
      'rust-wasm32-wasip2',
      'rust-wasm32-unknown',
      'blood-native',
    ],
    na: [na({ suite: 'suite-core', workload: 'w1_pure_cpu', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-core',
    workload: 'w2_adt_memory',
    tight_compute: true,
    targets: [
      'tky-native',
      'tky-wasm-jspi',
      'tky-wasm-cm',
      'rust-native',
      'rust-wasm32-wasip2',
      'rust-wasm32-unknown',
      'blood-native',
    ],
    na: [na({ suite: 'suite-core', workload: 'w2_adt_memory', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-core',
    workload: 'w3_buffer_scan',
    tight_compute: true,
    targets: [
      'tky-native',
      'tky-wasm-jspi',
      'tky-wasm-cm',
      'rust-native',
      'rust-wasm32-wasip2',
      'rust-wasm32-unknown',
      'blood-native',
    ],
    na: [na({ suite: 'suite-core', workload: 'w3_buffer_scan', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-core',
    workload: 'w4_effect_handlers',
    tight_compute: false,
    targets: ['tky-native', 'tky-wasm-jspi', 'rust-native', 'rust-wasm32-unknown', 'blood-native'],
    na: [
      na({
        suite: 'suite-core',
        workload: 'w4_effect_handlers',
        target: 'tky-wasm-cm',
        reason: 'Direct handler stacking measured via wasm-jspi',
      }),
      na({ suite: 'suite-core', workload: 'w4_effect_handlers', target: 'nsh-native', reason: 'NSH is UI-only' }),
    ],
  },
  {
    suite: 'suite-core',
    workload: 'w5_simd_math',
    tight_compute: true,
    targets: ['tky-native', 'tky-wasm-jspi', 'tky-wasm-cm', 'rust-native', 'rust-wasm32-wasip2', 'blood-native'],
    na: [na({ suite: 'suite-core', workload: 'w5_simd_math', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-mono',
    workload: 'mono_aos_struct_scan',
    tight_compute: true,
    targets: ['tky-native', 'rust-native', 'blood-native'],
    na: [na({ suite: 'suite-mono', workload: 'mono_aos_struct_scan', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-mono',
    workload: 'mono_narrow_array_i8_f32',
    tight_compute: true,
    targets: ['tky-native', 'rust-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-mono',
        workload: 'mono_narrow_array_i8_f32',
        target: 'nsh-native',
        reason: 'NSH is UI-only',
      }),
    ],
  },
  {
    suite: 'suite-mono',
    workload: 'mono_generic_hof_pipeline',
    tight_compute: true,
    targets: ['tky-native', 'rust-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-mono',
        workload: 'mono_generic_hof_pipeline',
        target: 'nsh-native',
        reason: 'NSH is UI-only',
      }),
    ],
  },
  {
    suite: 'suite-mono',
    workload: 'mono_generic_container_sort',
    tight_compute: true,
    targets: ['tky-native', 'rust-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-mono',
        workload: 'mono_generic_container_sort',
        target: 'nsh-native',
        reason: 'NSH is UI-only',
      }),
    ],
  },
  {
    suite: 'suite-parallel',
    workload: 'fiber_spawn_join',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'blood-native',
        reason: 'Blood 0.0.22 has std.tasks.PoolTasks/scope/fork; peer port pending follow-up',
      }),
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'tky-wasm-jspi',
        reason: 'Single-threaded Wasm host',
      }),
    ],
  },
  {
    suite: 'suite-parallel',
    workload: 'parallel_map_chunked',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'parallel_map_chunked',
        target: 'blood-native',
        reason: 'Blood 0.0.22 has std.tasks.par_map; peer port pending follow-up',
      }),
    ],
  },
  {
    suite: 'suite-parallel',
    workload: 'work_stealing_scale',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'work_stealing_scale',
        target: 'blood-native',
        reason: 'Blood 0.0.22 has std.tasks.par_map_dynamic; peer port pending follow-up',
      }),
    ],
  },
  {
    suite: 'suite-parallel',
    workload: 'rpc_pubsub',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'rpc_pubsub',
        target: 'blood-native',
        reason: 'No RPC/PubSub module in Blood 0.0.22 std',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'collections_core',
    tight_compute: true,
    targets: ['tky-native', 'tky-wasm-jspi', 'tky-wasm-cm', 'rust-native', 'rust-wasm32-wasip2'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'collections_core',
        target: 'blood-native',
        reason: 'Covered by suite-core w1/w2/w3',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'text_unicode_glob_regex',
    tight_compute: true,
    targets: ['tky-native', 'tky-wasm-jspi', 'rust-native', 'rust-wasm32-wasip2'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'text_unicode_glob_regex',
        target: 'blood-native',
        reason: 'Regex CLI covered via bgrep',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'serde_schema_formats',
    tight_compute: false,
    targets: ['tky-native', 'tky-wasm-jspi', 'rust-native', 'rust-wasm32-wasip2'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'serde_schema_formats',
        target: 'blood-native',
        reason: 'JSON CLI covered via bjq',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'value_parsers',
    tight_compute: false,
    targets: ['tky-native', 'tky-wasm-jspi', 'rust-native', 'rust-wasm32-wasip2'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'value_parsers',
        target: 'blood-native',
        reason: 'No equivalent value parser suite in Blood 0.0.22 std',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'crypto_compress',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'crypto_compress',
        target: 'tky-wasm-cm',
        reason: 'aws-lc-rs bridge is native-only',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'cli_tgrep',
    tight_compute: false,
    targets: ['tky-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'cli_tgrep',
        target: 'tky-wasm-cm',
        reason: 'Filesystem CLI benchmark is native-only',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'cli_tfd',
    tight_compute: false,
    targets: ['tky-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'cli_tfd',
        target: 'tky-wasm-cm',
        reason: 'Filesystem CLI benchmark is native-only',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'cli_tdu',
    tight_compute: false,
    targets: ['tky-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'cli_tdu',
        target: 'tky-wasm-cm',
        reason: 'Filesystem CLI benchmark is native-only',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'cli_tjq',
    tight_compute: false,
    targets: ['tky-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'cli_tjq',
        target: 'tky-wasm-cm',
        reason: 'Filesystem CLI benchmark is native-only',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'cli_tawk',
    tight_compute: false,
    targets: ['tky-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'cli_tawk',
        target: 'tky-wasm-cm',
        reason: 'Filesystem CLI benchmark is native-only',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'wasm_boundary_arena',
    tight_compute: true,
    targets: ['tky-native', 'tky-wasm-cm', 'rust-native', 'rust-wasm32-wasip2'],
    na: [
      na({
        suite: 'suite-std',
        workload: 'wasm_boundary_arena',
        target: 'blood-native',
        reason: 'Blood 0.0.22 targets wasm32-wasip1/cdylib; Wasm Component ABI arena port pending follow-up',
      }),
    ],
  },
  {
    suite: 'suite-ui',
    workload: 'pokedex_ui',
    tight_compute: false,
    targets: ['tky-native', 'nsh-native'],
    na: [
      na({
        suite: 'suite-ui',
        workload: 'pokedex_ui',
        target: 'rust-native',
        reason: 'Rust reactive UI framework peer is nsh-native; pure filter is pokedex_filter',
      }),
      na({
        suite: 'suite-ui',
        workload: 'pokedex_ui',
        target: 'blood-native',
        reason: 'No equivalent 151-item reactive Pokédex app in Blood 0.0.22',
      }),
    ],
  },
  {
    suite: 'suite-ui',
    workload: 'pokedex_filter',
    tight_compute: true,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-ui',
        workload: 'pokedex_filter',
        target: 'nsh-native',
        reason: 'Pure filter peer; NSH covered by pokedex_ui',
      }),
      na({
        suite: 'suite-ui',
        workload: 'pokedex_filter',
        target: 'blood-native',
        reason: 'No equivalent JSON Pokédex filter benchmark in Blood 0.0.22',
      }),
    ],
  },
  {
    suite: 'suite-ui',
    workload: 'heavy_ui_plot_editor_term',
    tight_compute: false,
    targets: ['tky-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-ui',
        workload: 'heavy_ui_plot_editor_term',
        target: 'nsh-native',
        reason: 'NSH 0.6.0 lacks CanvasOp/diff/VT100 modules',
      }),
    ],
  },
  {
    suite: 'suite-ui',
    workload: 'media_svg_canvas',
    tight_compute: false,
    targets: ['tky-native', 'tky-wasm-cm', 'rust-native'],
    na: [
      na({
        suite: 'suite-ui',
        workload: 'media_svg_canvas',
        target: 'nsh-native',
        reason: 'NSH 0.6.0 lacks SVG sanitizer and offscreen CanvasOp',
      }),
    ],
  },
]

export const buildSuiteManifest = (): SuiteManifest => ({
  schema_version: '2.0.0',
  cli_layout: TKY_CLI_CONFIG.layout,
  remaining_stubs: 0,
  workloads: WORKLOAD_CATALOG,
})
