import type { NaEntry, WorkloadCatalogEntry } from './schema.ts'

const na = (entry: NaEntry): NaEntry => entry

const UI_RESTRICT_REASON =
  'App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938)'
const DEV_JS_REASON = 'Script runtime (Node V8) has no separate --dev vs --release AOT build profile'
const NO_STDLIB_REGEX_REASON = 'No built-in stdlib regex engine without third-party packages'
const NO_STDLIB_SERDE_REASON = 'No complete built-in stdlib TOML and XML parser without third-party packages'
const CRYPTO_COMPRESS_REASON =
  'Workload hashes native flate2/aws-lc-rs compressed byte length; Node zlib.gzipSync yields gzLen=327 (219570833116 != 899434236512)'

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

export const STD_AND_UI_WORKLOADS: WorkloadCatalogEntry[] = [
  {
    suite: 'suite-std',
    workload: 'collections_core',
    tight_compute: true,
    targets: [...CORE_ALL_TARGETS],
    na: [],
  },
  {
    suite: 'suite-std',
    workload: 'collections_core__dev',
    tight_compute: true,
    targets: [...DEV_NATIVE_TARGETS],
    na: [na({ suite: 'suite-std', workload: 'collections_core__dev', target: 'js-node', reason: DEV_JS_REASON })],
  },
  {
    suite: 'suite-std',
    workload: 'text_unicode_glob_regex',
    tight_compute: true,
    targets: [
      'tky-native',
      'tky-wasm-jspi',
      'tky-wasm-cm',
      'rust-native',
      'rust-wasm32-wasip2',
      'go-native',
      'js-node',
    ],
    na: [
      na({
        suite: 'suite-std',
        workload: 'text_unicode_glob_regex',
        target: 'moonbit-native',
        reason: NO_STDLIB_REGEX_REASON,
      }),
      na({
        suite: 'suite-std',
        workload: 'text_unicode_glob_regex',
        target: 'moonbit-wasm-gc',
        reason: NO_STDLIB_REGEX_REASON,
      }),
      na({
        suite: 'suite-std',
        workload: 'text_unicode_glob_regex',
        target: 'blood-native',
        reason: 'No built-in stdlib regex engine in Blood 0.0.22; regex CLI covered via bgrep',
      }),
      na({
        suite: 'suite-std',
        workload: 'text_unicode_glob_regex',
        target: 'blood-wasm',
        reason: 'No built-in stdlib regex engine in Blood 0.0.22',
      }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'serde_schema_formats',
    tight_compute: false,
    targets: ['tky-native', 'tky-wasm-jspi', 'tky-wasm-cm', 'rust-native', 'rust-wasm32-wasip2'],
    na: [
      na({ suite: 'suite-std', workload: 'serde_schema_formats', target: 'go-native', reason: NO_STDLIB_SERDE_REASON }),
      na({
        suite: 'suite-std',
        workload: 'serde_schema_formats',
        target: 'moonbit-native',
        reason: NO_STDLIB_SERDE_REASON,
      }),
      na({
        suite: 'suite-std',
        workload: 'serde_schema_formats',
        target: 'moonbit-wasm-gc',
        reason: NO_STDLIB_SERDE_REASON,
      }),
      na({
        suite: 'suite-std',
        workload: 'serde_schema_formats',
        target: 'blood-native',
        reason: 'JSON CLI covered via bjq; no built-in XML/TOML parsers in Blood 0.0.22 std',
      }),
      na({ suite: 'suite-std', workload: 'serde_schema_formats', target: 'js-node', reason: NO_STDLIB_SERDE_REASON }),
    ],
  },
  {
    suite: 'suite-std',
    workload: 'value_parsers',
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
      'js-node',
    ],
    na: [
      na({
        suite: 'suite-std',
        workload: 'value_parsers',
        target: 'blood-native',
        reason: 'No equivalent value parser suite in Blood 0.0.22 std',
      }),
      na({
        suite: 'suite-std',
        workload: 'value_parsers',
        target: 'blood-wasm',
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
      na({ suite: 'suite-std', workload: 'crypto_compress', target: 'go-native', reason: CRYPTO_COMPRESS_REASON }),
      na({
        suite: 'suite-std',
        workload: 'crypto_compress',
        target: 'moonbit-native',
        reason: CRYPTO_COMPRESS_REASON,
      }),
      na({
        suite: 'suite-std',
        workload: 'crypto_compress',
        target: 'moonbit-wasm-gc',
        reason: CRYPTO_COMPRESS_REASON,
      }),
      na({ suite: 'suite-std', workload: 'crypto_compress', target: 'blood-native', reason: CRYPTO_COMPRESS_REASON }),
      na({ suite: 'suite-std', workload: 'crypto_compress', target: 'js-node', reason: CRYPTO_COMPRESS_REASON }),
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
    targets: [
      'tky-native',
      'tky-wasm-cm',
      'rust-native',
      'rust-wasm32-wasip2',
      'go-native',
      'moonbit-native',
      'moonbit-wasm-gc',
      'blood-native',
      'blood-wasm',
      'js-node',
    ],
    na: [],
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
      na({ suite: 'suite-ui', workload: 'pokedex_ui', target: 'go-native', reason: UI_RESTRICT_REASON }),
      na({ suite: 'suite-ui', workload: 'pokedex_ui', target: 'moonbit-native', reason: UI_RESTRICT_REASON }),
      na({ suite: 'suite-ui', workload: 'pokedex_ui', target: 'moonbit-wasm-gc', reason: UI_RESTRICT_REASON }),
      na({ suite: 'suite-ui', workload: 'pokedex_ui', target: 'js-node', reason: UI_RESTRICT_REASON }),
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
      na({ suite: 'suite-ui', workload: 'pokedex_filter', target: 'go-native', reason: UI_RESTRICT_REASON }),
      na({ suite: 'suite-ui', workload: 'pokedex_filter', target: 'moonbit-native', reason: UI_RESTRICT_REASON }),
      na({ suite: 'suite-ui', workload: 'pokedex_filter', target: 'js-node', reason: UI_RESTRICT_REASON }),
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
      na({
        suite: 'suite-ui',
        workload: 'heavy_ui_plot_editor_term',
        target: 'go-native',
        reason: UI_RESTRICT_REASON,
      }),
      na({
        suite: 'suite-ui',
        workload: 'heavy_ui_plot_editor_term',
        target: 'moonbit-native',
        reason: UI_RESTRICT_REASON,
      }),
      na({ suite: 'suite-ui', workload: 'heavy_ui_plot_editor_term', target: 'js-node', reason: UI_RESTRICT_REASON }),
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
      na({ suite: 'suite-ui', workload: 'media_svg_canvas', target: 'go-native', reason: UI_RESTRICT_REASON }),
      na({ suite: 'suite-ui', workload: 'media_svg_canvas', target: 'moonbit-native', reason: UI_RESTRICT_REASON }),
      na({ suite: 'suite-ui', workload: 'media_svg_canvas', target: 'js-node', reason: UI_RESTRICT_REASON }),
    ],
  },
]
