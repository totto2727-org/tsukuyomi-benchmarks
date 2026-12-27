import { STD_AND_UI_WORKLOADS } from './manifest-std-ui.ts'
import type { NaEntry, SuiteManifest, WorkloadCatalogEntry } from './schema.ts'
import { TKY_CLI_CONFIG } from './tky-cli-config.ts'

const na = (entry: NaEntry): NaEntry => entry

const DEV_JS_REASON = 'Script runtime (Node V8) has no separate --dev vs --release AOT build profile'
const SINGLE_THREAD_WASM_REASON = 'Single-threaded Wasm host without multi-threaded work-stealing pool'

const COMPILE_ALL_TARGETS = [
  'tky-native',
  'rust-native',
  'go-native',
  'moonbit-native',
  'moonbit-wasm-gc',
  'blood-native',
  'blood-wasm',
] as const

const CORE_ALL_TARGETS = [
  'tky-native',
  'tky-wasm-jspi',
  'tky-wasm-cm',
  'rust-native',
  'rust-wasm32-wasip2',
  'go-native',
  'moonbit-native',
  'moonbit-wasm-gc',
  'blood-native',
  'blood-wasm',
  'js-node',
] as const

const DEV_NATIVE_TARGETS = ['tky-native', 'rust-native', 'go-native', 'moonbit-native', 'blood-native'] as const

const COMPILE_WORKLOADS: WorkloadCatalogEntry[] = [
  {
    suite: 'suite-compile',
    workload: 'minimal_hello',
    tight_compute: false,
    targets: [
      'tky-native',
      'tky-wasm-jspi',
      'tky-wasm-cm',
      'rust-native',
      'rust-wasm32-wasip2',
      'go-native',
      'moonbit-native',
      'moonbit-wasm-gc',
      'blood-native',
      'blood-wasm',
    ],
    na: [
      na({ suite: 'suite-compile', workload: 'minimal_hello', target: 'nsh-native', reason: 'NSH is UI-only' }),
      na({
        suite: 'suite-compile',
        workload: 'minimal_hello',
        target: 'rust-wasm32-unknown',
        reason: 'WASI hello uses wasip2',
      }),
      na({
        suite: 'suite-compile',
        workload: 'minimal_hello',
        target: 'js-node',
        reason: 'Script runtime has no AOT compilation or native binary size; tested via node --test',
      }),
    ],
  },
  {
    suite: 'suite-compile',
    workload: 'dag_12pkg',
    tight_compute: false,
    targets: [...COMPILE_ALL_TARGETS],
    na: [
      na({ suite: 'suite-compile', workload: 'dag_12pkg', target: 'nsh-native', reason: 'NSH is UI-only' }),
      na({
        suite: 'suite-compile',
        workload: 'dag_12pkg',
        target: 'js-node',
        reason: 'Script runtime has no AOT compilation or native binary size; tested via node --test',
      }),
    ],
  },
  {
    suite: 'suite-compile',
    workload: 'dag_65pkg',
    tight_compute: false,
    targets: [...COMPILE_ALL_TARGETS],
    na: [
      na({ suite: 'suite-compile', workload: 'dag_65pkg', target: 'nsh-native', reason: 'NSH is UI-only' }),
      na({
        suite: 'suite-compile',
        workload: 'dag_65pkg',
        target: 'js-node',
        reason: 'Script runtime has no AOT compilation or native binary size; tested via node --test',
      }),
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
    suite: 'suite-compile',
    workload: 'cli_fmt',
    tight_compute: false,
    targets: ['tky-native', 'go-native', 'moonbit-native', 'rust-native'],
    na: [
      na({
        suite: 'suite-compile',
        workload: 'cli_fmt',
        target: 'blood-native',
        reason: 'Blood 0.0.22 has no formatter subcommand (prints "formatting is not implemented yet")',
      }),
      na({
        suite: 'suite-compile',
        workload: 'cli_fmt',
        target: 'js-node',
        reason: 'Thin external wrapper (vp fmt --check) excluded per owner addendum 2 (msg_c2c6d2d0ffb8)',
      }),
    ],
  },
  {
    suite: 'suite-compile',
    workload: 'cli_check',
    tight_compute: false,
    targets: ['tky-native', 'moonbit-native', 'blood-native', 'rust-native', 'go-native'],
    na: [
      na({
        suite: 'suite-compile',
        workload: 'cli_check',
        target: 'js-node',
        reason: 'No standalone built-in JS compiler check command',
      }),
    ],
  },
  {
    suite: 'suite-compile',
    workload: 'cli_test',
    tight_compute: false,
    targets: ['tky-native', 'go-native', 'moonbit-native', 'blood-native', 'rust-native', 'js-node'],
    na: [],
  },
  {
    suite: 'suite-compile',
    workload: 'cli_prove',
    tight_compute: false,
    targets: ['tky-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-compile',
        workload: 'cli_prove',
        target: 'moonbit-native',
        reason: 'moon prove requires external SMT solver (alt-ergo, cvc5, or z3) absent on host',
      }),
      na({
        suite: 'suite-compile',
        workload: 'cli_prove',
        target: 'go-native',
        reason: 'Go toolchain has no built-in proof subcommand',
      }),
      na({
        suite: 'suite-compile',
        workload: 'cli_prove',
        target: 'rust-native',
        reason: 'Rust toolchain has no built-in proof subcommand',
      }),
      na({
        suite: 'suite-compile',
        workload: 'cli_prove',
        target: 'js-node',
        reason: 'Node.js has no built-in proof subcommand',
      }),
    ],
  },
]

const CORE_AND_MONO_WORKLOADS: WorkloadCatalogEntry[] = [
  {
    suite: 'suite-core',
    workload: 'w1_pure_cpu',
    tight_compute: true,
    targets: [...CORE_ALL_TARGETS],
    na: [na({ suite: 'suite-core', workload: 'w1_pure_cpu', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-core',
    workload: 'w1_pure_cpu__dev',
    tight_compute: true,
    targets: [...DEV_NATIVE_TARGETS],
    na: [na({ suite: 'suite-core', workload: 'w1_pure_cpu__dev', target: 'js-node', reason: DEV_JS_REASON })],
  },
  {
    suite: 'suite-core',
    workload: 'w2_adt_memory',
    tight_compute: true,
    targets: [...CORE_ALL_TARGETS],
    na: [na({ suite: 'suite-core', workload: 'w2_adt_memory', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-core',
    workload: 'w2_adt_memory__dev',
    tight_compute: true,
    targets: [...DEV_NATIVE_TARGETS],
    na: [na({ suite: 'suite-core', workload: 'w2_adt_memory__dev', target: 'js-node', reason: DEV_JS_REASON })],
  },
  {
    suite: 'suite-core',
    workload: 'w3_buffer_scan',
    tight_compute: true,
    targets: [...CORE_ALL_TARGETS],
    na: [na({ suite: 'suite-core', workload: 'w3_buffer_scan', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-core',
    workload: 'w4_effect_handlers',
    tight_compute: false,
    targets: [...CORE_ALL_TARGETS],
    na: [na({ suite: 'suite-core', workload: 'w4_effect_handlers', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-core',
    workload: 'w5_simd_math',
    tight_compute: true,
    targets: [...CORE_ALL_TARGETS],
    na: [na({ suite: 'suite-core', workload: 'w5_simd_math', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-mono',
    workload: 'mono_aos_struct_scan',
    tight_compute: true,
    targets: [...CORE_ALL_TARGETS],
    na: [na({ suite: 'suite-mono', workload: 'mono_aos_struct_scan', target: 'nsh-native', reason: 'NSH is UI-only' })],
  },
  {
    suite: 'suite-mono',
    workload: 'mono_narrow_array_i8_f32',
    tight_compute: true,
    targets: [...CORE_ALL_TARGETS],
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
    targets: [...CORE_ALL_TARGETS],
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
    targets: [...CORE_ALL_TARGETS],
    na: [
      na({
        suite: 'suite-mono',
        workload: 'mono_generic_container_sort',
        target: 'nsh-native',
        reason: 'NSH is UI-only',
      }),
    ],
  },
]

const PARALLEL_WORKLOADS: WorkloadCatalogEntry[] = [
  {
    suite: 'suite-parallel',
    workload: 'fiber_spawn_join',
    tight_compute: false,
    targets: ['tky-native', 'rust-native', 'go-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'tky-wasm-jspi',
        reason: SINGLE_THREAD_WASM_REASON,
      }),
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'tky-wasm-cm',
        reason: SINGLE_THREAD_WASM_REASON,
      }),
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'blood-wasm',
        reason: 'Blood 0.0.22 wasm32-wasip1 runs inline with width()==1',
      }),
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'moonbit-native',
        reason: 'No multi-threaded stdlib task/fiber scheduler in MoonBit',
      }),
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'moonbit-wasm-gc',
        reason: SINGLE_THREAD_WASM_REASON,
      }),
      na({
        suite: 'suite-parallel',
        workload: 'fiber_spawn_join',
        target: 'js-node',
        reason: 'Single-threaded JS event loop without equivalent lightweight goroutine/fiber runtime',
      }),
    ],
  },
  {
    suite: 'suite-parallel',
    workload: 'parallel_map_chunked',
    tight_compute: false,
    targets: ['tky-native', 'rust-native', 'go-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'parallel_map_chunked',
        target: 'moonbit-native',
        reason: 'No multi-threaded stdlib parallel map in MoonBit',
      }),
      na({
        suite: 'suite-parallel',
        workload: 'parallel_map_chunked',
        target: 'moonbit-wasm-gc',
        reason: SINGLE_THREAD_WASM_REASON,
      }),
      na({
        suite: 'suite-parallel',
        workload: 'parallel_map_chunked',
        target: 'js-node',
        reason: 'Single-threaded JS main thread without stdlib parallel map',
      }),
    ],
  },
  {
    suite: 'suite-parallel',
    workload: 'work_stealing_scale',
    tight_compute: false,
    targets: ['tky-native', 'rust-native', 'go-native', 'blood-native'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'work_stealing_scale',
        target: 'moonbit-native',
        reason: 'No multi-threaded work-stealing pool in MoonBit',
      }),
      na({
        suite: 'suite-parallel',
        workload: 'work_stealing_scale',
        target: 'moonbit-wasm-gc',
        reason: SINGLE_THREAD_WASM_REASON,
      }),
      na({
        suite: 'suite-parallel',
        workload: 'work_stealing_scale',
        target: 'js-node',
        reason: 'Single-threaded JS main thread without work-stealing pool',
      }),
    ],
  },
  {
    suite: 'suite-parallel',
    workload: 'rpc_pubsub',
    tight_compute: false,
    targets: ['tky-native', 'rust-native', 'go-native', 'blood-native', 'js-node'],
    na: [
      na({
        suite: 'suite-parallel',
        workload: 'rpc_pubsub',
        target: 'moonbit-native',
        reason: 'No stdlib channel/pubsub primitive in MoonBit',
      }),
      na({
        suite: 'suite-parallel',
        workload: 'rpc_pubsub',
        target: 'moonbit-wasm-gc',
        reason: SINGLE_THREAD_WASM_REASON,
      }),
    ],
  },
]

const WORKLOAD_CATALOG: WorkloadCatalogEntry[] = [
  ...COMPILE_WORKLOADS,
  ...CORE_AND_MONO_WORKLOADS,
  ...PARALLEL_WORKLOADS,
  ...STD_AND_UI_WORKLOADS,
]

export const buildSuiteManifest = (): SuiteManifest => ({
  schema_version: '2.0.0',
  cli_layout: TKY_CLI_CONFIG.layout,
  remaining_stubs: 0,
  workloads: WORKLOAD_CATALOG,
})
