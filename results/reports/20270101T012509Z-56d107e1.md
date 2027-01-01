# Tsukuyomi Benchmark Run Report (`20270101T012509Z-56d107e1`)

- **Run ID**: `20270101T012509Z-56d107e1`
- **Timestamp**: 2027-01-01T01:33:21Z
- **Execution Mode**: `local`
- **Suites**: `suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`, `suite-std`, `suite-ui`
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel 6.18.71, load `0.10, 1.15, 3.57`)
- **CPU Pin**: `off`
- **Single-host ABBA integrity**: All metrics in this report originate exclusively from `nixos`.
- **Tsukuyomi**: `tky 0.3.0` (commit `56d107e1bb923b51e04d855863ebb6b0f4620f3a`)
- **Go**: `go version go1.27.5 linux/amd64` | **MoonBit**: `moon 0.1.20261218 (6ec65ea 2026-12-18)` | **Blood**: `blood 0.0.28 (#de7e0ab5, store vintage #b6a0044a)` | **Rust**: `rustc 1.98.0 (88d9e12ae 2026-08-18)` | **Cargo**: `cargo 1.98.0 (797e8a9bc 2026-08-05)` | **Node**: `v26.15.1` | **NSH**: `0.6.0 (Cargo.lock)`
- **Wasm tools**: `wasm-opt version 133` | `wasm-tools 1.264.0` | `LLD 23.1.8` | `wasmtime 52.0.1`
- **Compression / Strip**: `GNU strip (GNU Binutils) 2.46` | `std/compress (gzip-9)` | `std/compress (brotli-11)` | zstd (`std/compress`)
- **Benchmark Repo Commit**: `419c1d53d202e8f0185450de6f400da41d8fd24b`
- **Rounds**: 5 ABBA rounds (warmup 1)

## Quality, Fairness & Cleanup Gates

| Gate | Status | Details |
| --- | --- | --- |
| Bit-exact checksums | PASS | 0 failure(s) |
| Perceus RC leaks (`TKY_RT_STATS=1`) | PASS | 0 failure(s) |
| Staging cleanup & lock release | PASS | `cleanupVerified=true` |
| 4-axis fairness reverse-audit | PASS | 157 verified / 0 pending |
| Inferiority triage counts | INFO | P0=122 (CRITICAL >=10x: 55), P1=123 |
| Submit allowed | YES | Eligible for submission |

- All submit gates passed.

## Charts

_Auto-generated from this run's JSON via `tky-bench charts`._

### Native Runtime: Core & Monomorphization

![Native Runtime: Core & Monomorphization](../charts/native-core-mono-runtime.svg)

### Native Runtime: Standard Library

![Native Runtime: Standard Library](../charts/native-std-runtime.svg)

### WebAssembly & Node.js Runtime Comparison

![WebAssembly & Node.js Runtime Comparison](../charts/wasm-runtime.svg)

### WebAssembly Binary Sizes: Raw & Brotli-11

![WebAssembly Binary Sizes: Raw & Brotli-11](../charts/wasm-size.svg)

### Compile & Developer-Loop Timings (suite-compile)

![Compile & Developer-Loop Timings (suite-compile)](../charts/compile-times.svg)

### Native Binary Sizes: Raw & Stripped

![Native Binary Sizes: Raw & Stripped](../charts/native-binary-size.svg)

### Parallel Scaling (suite-parallel) & UI Benchmarks (suite-ui)

![Parallel Scaling (suite-parallel) & UI Benchmarks (suite-ui)](../charts/parallel-and-ui.svg)

## Competitor Speed Gaps (Tsukuyomi Slower Than Peers)

> Highlights all non-JSPI workloads, compile metrics, and CLI commands where Tsukuyomi is **>= 1.50x slower** than the fastest comparable peer (sorted by ratio descending; **P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x). Summary: Native release **20**, Wasm-CM **9**, `--dev` **1**, Compile/CLI **8**, Parallel scaling **0**.

### 1. Native Release Runtime (`tky-native`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | suite-ui | heavy_ui_plot_editor_term | 352.90 | `rust-native` | 18.70 | **18.87x** |
| **P0** | suite-parallel | jsonrpc_rpc_dispatch | 62.54 | `rust-native` | 4.02 | **15.56x** |
| **P0** | suite-parallel | rpc_pubsub | 28.66 | `go-native` | 2.07 | **13.85x** |
| **P0** | suite-std | collections_core | 84.96 | `blood-native` | 7.91 | **10.74x** |
| **P0** | suite-std | text_unicode_glob_regex | 122.10 | `rust-native` | 16.13 | **7.57x** |
| **P0** | suite-ui | media_svg_canvas | 145.43 | `rust-native` | 22.29 | **6.52x** |
| **P0** | suite-parallel | concurrent_sync_pool | 22.21 | `go-native` | 3.86 | **5.75x** |
| **P0** | suite-std | math_stats_spatial | 23.54 | `moonbit-native` | 4.19 | **5.62x** |
| **P0** | suite-parallel | http_router_event_loop | 96.33 | `go-native` | 18.42 | **5.23x** |
| **P0** | suite-ui | ui_markup_base_core | 138.72 | `rust-native` | 27.28 | **5.09x** |
| P1 | suite-parallel | stream_pipeline | 26.97 | `rust-native` | 5.71 | **4.72x** |
| P1 | suite-std | binary_codecs | 64.87 | `rust-native` | 15.61 | **4.16x** |
| P1 | suite-std | parser_highlight | 112.06 | `rust-native` | 30.88 | **3.63x** |
| P1 | suite-std | graph_algo | 18.69 | `go-native` | 5.37 | **3.48x** |
| P1 | suite-std | cred_i18n_obs | 45.75 | `rust-native` | 13.15 | **3.48x** |
| P1 | suite-std | std_sort | 23.69 | `rust-native` | 9.86 | **2.40x** |
| P1 | suite-std | serde_schema_formats | 184.81 | `go-native` | 83.29 | **2.22x** |
| P1 | suite-std | serde_schema_formats_canonical | 186.35 | `go-native` | 85.76 | **2.17x** |
| Watch | suite-std | sql_sqlite | 42.42 | `rust-native` | 23.46 | **1.81x** |
| Watch | suite-std | value_parsers | 27.59 | `go-native` | 15.36 | **1.80x** |

### 2. Wasm-CM Runtime (`tky-wasm-cm`)

| Severity | Suite | Workload | `tky-wasm-cm` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | suite-std | collections_core | 109.41 | `blood-wasm` | 11.67 | **9.38x** |
| **P0** | suite-std | math_stats_spatial | 34.59 | `rust-wasm32-wasip2` | 6.77 | **5.11x** |
| P1 | suite-std | graph_algo | 33.62 | `rust-wasm32-wasip2` | 6.88 | **4.89x** |
| P1 | suite-std | binary_codecs | 77.25 | `rust-wasm32-wasip2` | 15.87 | **4.87x** |
| P1 | suite-std | text_unicode_glob_regex | 100.46 | `rust-wasm32-wasip2` | 27.26 | **3.69x** |
| P1 | suite-std | std_sort | 31.42 | `rust-wasm32-wasip2` | 12.11 | **2.59x** |
| P1 | suite-std | value_parsers | 43.69 | `rust-wasm32-wasip2` | 19.53 | **2.24x** |
| P1 | suite-std | serde_schema_formats_canonical | 285.15 | `rust-wasm32-wasip2` | 132.82 | **2.15x** |
| P1 | suite-std | serde_schema_formats | 284.58 | `rust-wasm32-wasip2` | 133.29 | **2.14x** |

### 3. --dev Runtime (`tky-native` `__dev`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | suite-std | collections_core__dev | 149.82 | `go-native` | 21.12 | **7.09x** |

### 4. Parallel Scaling, Compile (`suite-compile`), & CLI Commands (`cli_commands`)

| Severity | Source | Workload | Metric | Target | Current ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 861.13 | `js-node` | 70.35 | **12.24x** |
| P1 | `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 225.74 | `js-node` | 65.23 | **3.46x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 5.95 | `go-native` | 2.12 | **2.81x** |
| P1 | `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 452.59 | `rust-native` | 169.67 | **2.67x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 4.59 | `go-native` | 1.82 | **2.52x** |
| Watch | `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 142.94 | `rust-native` | 75.13 | **1.90x** |
| Watch | `cli_commands` | dag_12pkg | `check (cold)` | `tky-native` | 64.96 | `blood-native` | 39.06 | **1.66x** |
| Watch | `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.51 | `blood-native` | 2.90 | **1.56x** |

### Separated Structural Noise (JSPI Startup Floor & Wasm-GC Size)

- **`tky-wasm-jspi` (Node.js 26.09–46.76 ms startup floor)**: **18** workload(s) >= 1.50x separated from runtime gaps (median 28.29–373.32 ms; ratio 1.66x–19.12x). Node.js process/JSPI startup dominates short workloads; see `tky-wasm-cm` above for pure Wasm execution speed.
- **Wasm-GC binary size & JSPI RSS baseline differences**: **150** Wasm `size_*` finding(s) (P0=77, P1=66) are tracked separately in `Binary & Wasm Artifact Sizes` / `Unresolved P0/P1 Findings` below because host-GC Wasm (`moonbit-wasm-gc` ~369 B) vs linear-memory runtime bundling is structural and should not obscure execution-speed gaps.

<details>
<summary>Separated `tky-wasm-jspi` runtime rows (18 items)</summary>

| Suite | Workload | `tky-wasm-jspi` ms | Fastest Wasm Peer | Peer ms | Ratio |
| --- | --- | ---: | --- | ---: | ---: |
| suite-std | collections_core | 223.15 | `blood-wasm` | 11.67 | 19.12x |
| suite-std | binary_codecs | 179.04 | `rust-wasm32-wasip2` | 15.87 | 11.28x |
| suite-std | graph_algo | 73.53 | `rust-wasm32-wasip2` | 6.88 | 10.69x |
| suite-core | w4_effect_handlers | 28.29 | `blood-wasm` | 2.68 | 10.56x |
| suite-std | math_stats_spatial | 70.98 | `rust-wasm32-wasip2` | 6.77 | 10.48x |
| suite-std | text_unicode_glob_regex | 257.88 | `rust-wasm32-wasip2` | 27.26 | 9.46x |
| suite-std | cred_i18n_obs | 180.02 | `rust-wasm32-wasip2` | 19.66 | 9.16x |
| suite-std | std_sort | 87.96 | `rust-wasm32-wasip2` | 12.11 | 7.26x |
| suite-core | w5_simd_math | 33.21 | `blood-wasm` | 5.54 | 5.99x |
| suite-std | value_parsers | 105.32 | `rust-wasm32-wasip2` | 19.53 | 5.39x |
| suite-mono | mono_generic_hof_pipeline | 33.38 | `rust-wasm32-wasip2` | 7.69 | 4.34x |
| suite-mono | mono_aos_struct_scan | 44.82 | `rust-wasm32-wasip2` | 12.42 | 3.61x |
| suite-core | w3_buffer_scan | 35.94 | `rust-wasm32-wasip2` | 10.88 | 3.30x |
| suite-core | w2_adt_memory | 42.68 | `rust-wasm32-wasip2` | 14.31 | 2.98x |
| suite-mono | mono_narrow_array_i8_f32 | 43.90 | `blood-wasm` | 14.89 | 2.95x |
| suite-std | serde_schema_formats_canonical | 373.32 | `rust-wasm32-wasip2` | 132.82 | 2.81x |
| suite-std | serde_schema_formats | 370.09 | `rust-wasm32-wasip2` | 133.29 | 2.78x |
| suite-core | w1_pure_cpu | 154.40 | `rust-wasm32-wasip2` | 92.84 | 1.66x |

</details>

## Checksum & Perceus RC Leak Proof (`TKY_RT_STATS=1`)

| Suite | Workload | Expected Checksum | Target Checksums | Match | `tky` Live Allocs | Stderr Leak Hits |
| --- | --- | --- | --- | --- | ---: | ---: |
| suite-core | w1_pure_cpu | `872746227152` | `tky-native`: `872746227152`<br>`tky-wasm-cm`: `872746227152`<br>`tky-wasm-jspi`: `872746227152`<br>`rust-wasm32-wasip2`: `872746227152`<br>`moonbit-wasm-gc`: `872746227152`<br>`blood-wasm`: `872746227152`<br>`rust-native`: `872746227152`<br>`go-native`: `872746227152`<br>`moonbit-native`: `872746227152`<br>`blood-native`: `872746227152`<br>`js-node`: `872746227152` | PASS | 0 | 0 |
| suite-core | w2_adt_memory | `397279225400` | `tky-native`: `397279225400`<br>`tky-wasm-cm`: `397279225400`<br>`tky-wasm-jspi`: `397279225400`<br>`rust-wasm32-wasip2`: `397279225400`<br>`moonbit-wasm-gc`: `397279225400`<br>`blood-wasm`: `397279225400`<br>`rust-native`: `397279225400`<br>`go-native`: `397279225400`<br>`moonbit-native`: `397279225400`<br>`blood-native`: `397279225400`<br>`js-node`: `397279225400` | PASS | 0 | 0 |
| suite-core | w3_buffer_scan | `808221520636` | `tky-native`: `808221520636`<br>`tky-wasm-cm`: `808221520636`<br>`tky-wasm-jspi`: `808221520636`<br>`rust-wasm32-wasip2`: `808221520636`<br>`moonbit-wasm-gc`: `808221520636`<br>`blood-wasm`: `808221520636`<br>`rust-native`: `808221520636`<br>`go-native`: `808221520636`<br>`moonbit-native`: `808221520636`<br>`blood-native`: `808221520636`<br>`js-node`: `808221520636` | PASS | 0 | 0 |
| suite-core | w4_effect_handlers | `331736786331` | `tky-native`: `331736786331`<br>`tky-wasm-cm`: `331736786331`<br>`tky-wasm-jspi`: `331736786331`<br>`rust-wasm32-wasip2`: `331736786331`<br>`moonbit-wasm-gc`: `331736786331`<br>`blood-wasm`: `331736786331`<br>`rust-native`: `331736786331`<br>`go-native`: `331736786331`<br>`moonbit-native`: `331736786331`<br>`blood-native`: `331736786331`<br>`js-node`: `331736786331` | PASS | 0 | 0 |
| suite-core | w5_simd_math | `670937163787` | `tky-native`: `670937163787`<br>`tky-wasm-cm`: `670937163787`<br>`tky-wasm-jspi`: `670937163787`<br>`rust-wasm32-wasip2`: `670937163787`<br>`moonbit-wasm-gc`: `670937163787`<br>`blood-wasm`: `670937163787`<br>`rust-native`: `670937163787`<br>`go-native`: `670937163787`<br>`moonbit-native`: `670937163787`<br>`blood-native`: `670937163787`<br>`js-node`: `670937163787` | PASS | 0 | 0 |
| suite-core | w1_pure_cpu__dev | `872746227152` | `tky-native`: `872746227152`<br>`rust-native`: `872746227152`<br>`go-native`: `872746227152`<br>`moonbit-native`: `872746227152`<br>`blood-native`: `872746227152` | PASS | 0 | 0 |
| suite-core | w2_adt_memory__dev | `397279225400` | `tky-native`: `397279225400`<br>`rust-native`: `397279225400`<br>`go-native`: `397279225400`<br>`moonbit-native`: `397279225400`<br>`blood-native`: `397279225400` | PASS | 0 | 0 |
| suite-mono | mono_aos_struct_scan | `290840730132` | `tky-native`: `290840730132`<br>`tky-wasm-cm`: `290840730132`<br>`tky-wasm-jspi`: `290840730132`<br>`rust-wasm32-wasip2`: `290840730132`<br>`moonbit-wasm-gc`: `290840730132`<br>`blood-wasm`: `290840730132`<br>`rust-native`: `290840730132`<br>`go-native`: `290840730132`<br>`moonbit-native`: `290840730132`<br>`blood-native`: `290840730132`<br>`js-node`: `290840730132` | PASS | 0 | 0 |
| suite-mono | mono_narrow_array_i8_f32 | `975099413608` | `tky-native`: `975099413608`<br>`tky-wasm-cm`: `975099413608`<br>`tky-wasm-jspi`: `975099413608`<br>`rust-wasm32-wasip2`: `975099413608`<br>`moonbit-wasm-gc`: `975099413608`<br>`blood-wasm`: `975099413608`<br>`rust-native`: `975099413608`<br>`go-native`: `975099413608`<br>`moonbit-native`: `975099413608`<br>`blood-native`: `975099413608`<br>`js-node`: `975099413608` | PASS | 0 | 0 |
| suite-mono | mono_generic_hof_pipeline | `960118124459` | `tky-native`: `960118124459`<br>`tky-wasm-cm`: `960118124459`<br>`tky-wasm-jspi`: `960118124459`<br>`rust-wasm32-wasip2`: `960118124459`<br>`moonbit-wasm-gc`: `960118124459`<br>`blood-wasm`: `960118124459`<br>`rust-native`: `960118124459`<br>`go-native`: `960118124459`<br>`moonbit-native`: `960118124459`<br>`blood-native`: `960118124459`<br>`js-node`: `960118124459` | PASS | 0 | 0 |
| suite-parallel | fiber_spawn_join | `907524081299` | `tky-native`: `907524081299`<br>`rust-native`: `907524081299`<br>`go-native`: `907524081299`<br>`blood-native`: `907524081299` | PASS | 0 | 0 |
| suite-parallel | parallel_map_chunked | `61845398780` | `tky-native`: `61845398780`<br>`rust-native`: `61845398780`<br>`go-native`: `61845398780`<br>`blood-native`: `61845398780` | PASS | 0 | 0 |
| suite-parallel | work_stealing_scale | `532371354036` | `tky-native`: `532371354036`<br>`rust-native`: `532371354036`<br>`go-native`: `532371354036`<br>`blood-native`: `532371354036` | PASS | 0 | 0 |
| suite-parallel | rpc_pubsub | `549590487166` | `tky-native`: `549590487166`<br>`rust-native`: `549590487166`<br>`go-native`: `549590487166`<br>`js-node`: `549590487166` | PASS | 0 | 0 |
| suite-parallel | concurrent_sync_pool | `813552851516` | `tky-native`: `813552851516`<br>`rust-native`: `813552851516`<br>`go-native`: `813552851516` | PASS | 0 | 0 |
| suite-parallel | stream_pipeline | `998343031801` | `tky-native`: `998343031801`<br>`rust-native`: `998343031801`<br>`go-native`: `998343031801`<br>`js-node`: `998343031801` | PASS | 0 | 0 |
| suite-parallel | jsonrpc_rpc_dispatch | `883983772366` | `tky-native`: `883983772366`<br>`tky-wasm-cm`: `883983772366`<br>`rust-native`: `883983772366`<br>`go-native`: `883983772366`<br>`js-node`: `883983772366` | PASS | 0 | 0 |
| suite-parallel | http_router_event_loop | `694476645987` | `tky-native`: `694476645987`<br>`rust-native`: `694476645987`<br>`go-native`: `694476645987` | PASS | 0 | 0 |
| suite-std | std_sort | `261672473511` | `tky-native`: `261672473511`<br>`tky-wasm-cm`: `261672473511`<br>`tky-wasm-jspi`: `261672473511`<br>`rust-native`: `261672473511`<br>`rust-wasm32-wasip2`: `261672473511`<br>`go-native`: `261672473511`<br>`moonbit-native`: `261672473511`<br>`moonbit-wasm-gc`: `261672473511`<br>`blood-native`: `261672473511`<br>`blood-wasm`: `261672473511`<br>`js-node`: `261672473511` | PASS | 0 | 0 |
| suite-std | collections_core | `980976775965` | `tky-native`: `980976775965`<br>`tky-wasm-cm`: `980976775965`<br>`tky-wasm-jspi`: `980976775965`<br>`rust-native`: `980976775965`<br>`rust-wasm32-wasip2`: `980976775965`<br>`go-native`: `980976775965`<br>`moonbit-native`: `980976775965`<br>`moonbit-wasm-gc`: `980976775965`<br>`blood-native`: `980976775965`<br>`blood-wasm`: `980976775965`<br>`js-node`: `980976775965` | PASS | 0 | 0 |
| suite-std | graph_algo | `978289964189` | `tky-native`: `978289964189`<br>`tky-wasm-cm`: `978289964189`<br>`tky-wasm-jspi`: `978289964189`<br>`rust-native`: `978289964189`<br>`rust-wasm32-wasip2`: `978289964189`<br>`go-native`: `978289964189`<br>`moonbit-native`: `978289964189`<br>`moonbit-wasm-gc`: `978289964189`<br>`js-node`: `978289964189` | PASS | 0 | 0 |
| suite-std | math_stats_spatial | `852686222097` | `tky-native`: `852686222097`<br>`tky-wasm-cm`: `852686222097`<br>`tky-wasm-jspi`: `852686222097`<br>`rust-native`: `852686222097`<br>`rust-wasm32-wasip2`: `852686222097`<br>`go-native`: `852686222097`<br>`moonbit-native`: `852686222097`<br>`moonbit-wasm-gc`: `852686222097`<br>`js-node`: `852686222097` | PASS | 0 | 0 |
| suite-std | cred_i18n_obs | `154931243356` | `tky-native`: `154931243356`<br>`tky-wasm-jspi`: `154931243356`<br>`rust-native`: `154931243356`<br>`rust-wasm32-wasip2`: `154931243356`<br>`go-native`: `154931243356`<br>`js-node`: `154931243356` | PASS | 0 | 0 |
| suite-std | text_unicode_glob_regex | `686851846597` | `tky-native`: `686851846597`<br>`tky-wasm-cm`: `686851846597`<br>`tky-wasm-jspi`: `686851846597`<br>`rust-native`: `686851846597`<br>`rust-wasm32-wasip2`: `686851846597`<br>`go-native`: `686851846597`<br>`js-node`: `686851846597` | PASS | 0 | 0 |
| suite-std | parser_highlight | `906827164034` | `tky-native`: `906827164034`<br>`rust-native`: `906827164034` | PASS | 0 | 0 |
| suite-std | serde_schema_formats | `382713406873` | `tky-native`: `382713406873`<br>`tky-wasm-cm`: `382713406873`<br>`tky-wasm-jspi`: `382713406873`<br>`rust-native`: `382713406873`<br>`rust-wasm32-wasip2`: `382713406873`<br>`go-native`: `382713406873` | PASS | 0 | 0 |
| suite-std | serde_schema_formats_canonical | `382713406873` | `tky-native`: `382713406873`<br>`tky-wasm-cm`: `382713406873`<br>`tky-wasm-jspi`: `382713406873`<br>`rust-native`: `382713406873`<br>`rust-wasm32-wasip2`: `382713406873`<br>`go-native`: `382713406873` | PASS | 0 | 0 |
| suite-std | binary_codecs | `538307335891` | `tky-native`: `538307335891`<br>`tky-wasm-cm`: `538307335891`<br>`tky-wasm-jspi`: `538307335891`<br>`rust-native`: `538307335891`<br>`rust-wasm32-wasip2`: `538307335891`<br>`go-native`: `538307335891` | PASS | 0 | 0 |
| suite-std | value_parsers | `434067860812` | `tky-native`: `434067860812`<br>`tky-wasm-cm`: `434067860812`<br>`tky-wasm-jspi`: `434067860812`<br>`rust-native`: `434067860812`<br>`rust-wasm32-wasip2`: `434067860812`<br>`go-native`: `434067860812` | PASS | 0 | 0 |
| suite-std | crypto_compress | `114035882412` | `tky-native`: `114035882412`<br>`rust-native`: `114035882412`<br>`go-native`: `114035882412` | PASS | 0 | 0 |
| suite-std | sql_sqlite | `131178734585` | `tky-native`: `131178734585`<br>`rust-native`: `131178734585`<br>`go-native`: `131178734585`<br>`js-node`: `131178734585` | PASS | 0 | 0 |
| suite-std | wasm_boundary_arena | `663326417485` | `tky-native`: `663326417485`<br>`tky-wasm-cm`: `663326417485`<br>`rust-native`: `663326417485`<br>`rust-wasm32-wasip2`: `663326417485`<br>`go-native`: `663326417485`<br>`moonbit-native`: `663326417485`<br>`moonbit-wasm-gc`: `663326417485`<br>`blood-native`: `663326417485`<br>`blood-wasm`: `663326417485`<br>`js-node`: `663326417485` | PASS | 0 | 0 |
| suite-std | collections_core__dev | `980976775965` | `tky-native`: `980976775965`<br>`rust-native`: `980976775965`<br>`go-native`: `980976775965`<br>`moonbit-native`: `980976775965`<br>`blood-native`: `980976775965` | PASS | 0 | 0 |
| suite-std | cli_tgrep | `4000` | `tky-native`: `4000`<br>`blood-native`: `4000` | PASS | 0 | 0 |
| suite-std | cli_tfd | `167` | `tky-native`: `167`<br>`blood-native`: `167` | PASS | 0 | 0 |
| suite-std | cli_tdu | `2024` | `tky-native`: `2024`<br>`blood-native`: `2024` | PASS | 0 | 0 |
| suite-std | cli_tjq | `1667` | `tky-native`: `1667`<br>`blood-native`: `1667` | PASS | 0 | 0 |
| suite-std | cli_tawk | `2159964` | `tky-native`: `2159964`<br>`blood-native`: `2159964` | PASS | 0 | 0 |
| suite-ui | pokedex_ui | `6328830141` | `tky-native`: `6328830141`<br>`nsh-native`: `6328830141` | PASS | 0 | 0 |
| suite-ui | pokedex_filter | `6328830141` | `tky-native`: `6328830141`<br>`rust-native`: `6328830141` | PASS | 0 | 0 |
| suite-ui | heavy_ui_plot_editor_term | `399683282854` | `tky-native`: `399683282854`<br>`tky-wasm-cm`: `399683282854`<br>`rust-native`: `399683282854` | PASS | 0 | 0 |
| suite-ui | media_svg_canvas | `509388279855` | `tky-native`: `509388279855`<br>`tky-wasm-cm`: `509388279855`<br>`rust-native`: `509388279855` | PASS | 0 | 0 |
| suite-ui | ui_markup_base_core | `426122144768` | `tky-native`: `426122144768`<br>`tky-wasm-cm`: `426122144768`<br>`rust-native`: `426122144768` | PASS | 0 | 0 |

## Staging & Cleanup Proof

| Check | Value |
| --- | --- |
| Staging directory | `/tmp/tky-bench-auto-20270101T012509Z-56d107e1` |
| Exclusive lock path | `/tmp/tky-nixos-bench-exclusive.lock` |
| Staging removed | `true` |
| Remaining `/tmp/tky-bench-*` | (empty) |
| Residual processes | `0` |
| Lock released | `true` |
| `cleanupVerified` | `true` |

## Compile & Artifact Sizes (`suite-compile`)

| Workload | Target | Cold Release ms | Warm Leaf ms | Warm Root ms | Cold Dev ms | Warm Leaf Dev ms | Check ms | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Check |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| minimal_hello | `tky-native` | 257.28 | - | - | 142.94 | - | - | 34,800 | 34,784 | - | - | - | ok |
| minimal_hello | `tky-wasm-jspi` | 148.28 | - | - | - | - | - | 15,937 | - | 6,762 | 7,060 | 6,362 | ok |
| minimal_hello | `tky-wasm-cm` | 139.15 | - | - | - | - | - | 29,230 | - | 10,587 | 11,026 | 9,918 | ok |
| minimal_hello | `rust-native` | 1359.03 | - | - | 75.13 | - | - | 429,712 | 336,384 | - | - | - | ok |
| minimal_hello | `rust-wasm32-wasip2` | 193.76 | - | - | - | - | - | 77,188 | - | 25,171 | 27,482 | 23,149 | ok |
| minimal_hello | `go-native` | 1393.63 | - | - | 988.70 | - | - | 2,337,716 | 1,507,488 | - | - | - | ok |
| minimal_hello | `moonbit-native` | 986.27 | - | - | 804.82 | - | - | 304,424 | 174,576 | - | - | - | ok |
| minimal_hello | `moonbit-wasm-gc` | 648.43 | - | - | - | - | - | 369 | - | 333 | 320 | 292 | ok |
| minimal_hello | `blood-native` | 609.66 | - | - | 227.21 | - | - | 99,656 | 99,648 | - | - | - | ok |
| minimal_hello | `blood-wasm` | 3374.03 | - | - | - | - | - | 2,974 | - | 1,550 | 1,576 | 1,462 | ok |
| dag_12pkg | `tky-native` | 312.00 | 116.47 | 49.79 | 208.51 | 58.24 | 66.18 | 75,272 | 75,256 | - | - | - | ok |
| dag_12pkg | `rust-native` | 1460.68 | 1372.84 | - | - | - | - | 468,936 | 373,048 | - | - | - | ok |
| dag_12pkg | `go-native` | 1400.58 | - | - | 1010.22 | - | - | 2,433,484 | 1,568,928 | - | - | - | ok |
| dag_12pkg | `moonbit-native` | 1391.51 | - | - | - | - | - | 345,864 | 211,568 | - | - | - | ok |
| dag_12pkg | `moonbit-wasm-gc` | 717.43 | - | - | - | - | - | 14,069 | - | 6,162 | 6,557 | 5,866 | ok |
| dag_12pkg | `blood-native` | 722.67 | - | - | - | - | - | 163,136 | 163,128 | - | - | - | ok |
| dag_12pkg | `blood-wasm` | 3433.43 | - | - | - | - | - | 52,093 | - | 15,308 | 17,033 | 14,287 | ok |
| dag_65pkg | `tky-native` | 1145.05 | 274.01 | 240.15 | 646.28 | 224.63 | 461.02 | 947,960 | 947,944 | - | - | - | ok |
| dag_65pkg | `rust-native` | 1750.70 | 1496.83 | - | - | - | - | 1,367,992 | 1,267,752 | - | - | - | ok |
| dag_65pkg | `go-native` | 1502.21 | - | - | 1128.08 | - | - | 2,797,423 | 1,872,032 | - | - | - | ok |
| dag_65pkg | `moonbit-native` | 7112.68 | - | - | - | - | - | 1,728,544 | 1,595,888 | - | - | - | ok |
| dag_65pkg | `moonbit-wasm-gc` | 844.34 | - | - | - | - | - | 110,183 | - | 22,685 | 32,363 | 14,832 | ok |
| dag_65pkg | `blood-native` | 1291.71 | - | - | - | - | - | 318,912 | 318,904 | - | - | - | ok |
| dag_65pkg | `blood-wasm` | 4003.50 | - | - | - | - | - | 185,140 | - | 29,145 | 38,901 | 21,868 | ok |
| selfhost_tky | `tky-native` | - | - | - | - | - | - | 105,593,544 | 105,593,544 | - | - | - | ok |
| selfhost_tky | `tky-wasm-cm` | - | - | - | - | - | - | 79,819,707 | - | 8,747,264 | 16,496,594 | 8,366,916 | ok |

## Basic CLI Commands (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold ms | Warm ms | Check | Note |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 5.95 | 4.59 | ok |  |
| dag_12pkg | `check` | `tky-native` | `tky check` | 64.96 | 4.51 | ok |  |
| dag_12pkg | `test` | `tky-native` | `tky test` | 225.74 | 9.20 | ok |  |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 53.60 | 5.04 | ok |  |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.12 | 1.82 | ok |  |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1661.97 | 22.60 | ok |  |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 789.84 | 68.47 | ok |  |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 136.62 | 11.65 | ok |  |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 318.82 | 94.99 | ok |  |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 16.87 | 2.44 | ok |  |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 596.62 | 24.38 | ok |  |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1207.77 | 66.15 | ok |  |
| dag_12pkg | `check` | `blood-native` | `blood check` | 39.06 | 2.90 | ok |  |
| dag_12pkg | `test` | `blood-native` | `blood test` | 313.69 | 85.46 | ok |  |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 111.23 | 107.19 | ok |  |
| dag_12pkg | `test` | `js-node` | `node --test` | 65.23 | 63.46 | ok |  |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 10.37 | 5.37 | ok |  |
| dag_65pkg | `check` | `tky-native` | `tky check` | 452.59 | 5.72 | ok |  |
| dag_65pkg | `test` | `tky-native` | `tky test` | 861.13 | 8.99 | ok |  |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 190.08 | 6.21 | ok |  |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.36 | 8.94 | ok |  |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1822.06 | 31.63 | ok |  |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 816.22 | 81.84 | ok |  |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 169.67 | 17.20 | ok |  |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1324.56 | 473.36 | ok |  |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 83.57 | 4.59 | ok |  |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 742.78 | 52.74 | ok |  |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3066.54 | 143.47 | ok |  |
| dag_65pkg | `check` | `blood-native` | `blood check` | 250.10 | 3.85 | ok |  |
| dag_65pkg | `test` | `blood-native` | `blood test` | 788.60 | 110.17 | ok |  |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 291.61 | 285.07 | ok |  |
| dag_65pkg | `test` | `js-node` | `node --test` | 70.35 | 65.03 | ok |  |

## Representative --dev vs --release Runtime Overhead

| Suite | Workload | Target | Release ms | Dev ms | Dev/Release |
| --- | --- | --- | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 95.27 | 143.47 | 1.51x |
| suite-core | w1_pure_cpu | `rust-native` | 81.93 | 155.79 | 1.90x |
| suite-core | w1_pure_cpu | `go-native` | 133.85 | 147.40 | 1.10x |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.89 | 130.59 | 1.59x |
| suite-core | w1_pure_cpu | `blood-native` | 125.54 | 155.84 | 1.24x |
| suite-core | w2_adt_memory | `tky-native` | 12.02 | 13.34 | 1.11x |
| suite-core | w2_adt_memory | `rust-native` | 11.58 | 18.88 | 1.63x |
| suite-core | w2_adt_memory | `go-native` | 9.41 | 14.37 | 1.53x |
| suite-core | w2_adt_memory | `moonbit-native` | 15.74 | 18.98 | 1.21x |
| suite-core | w2_adt_memory | `blood-native` | 11.39 | 14.92 | 1.31x |
| suite-std | collections_core | `tky-native` | 84.96 | 149.82 | 1.76x |
| suite-std | collections_core | `rust-native` | 11.94 | 53.20 | 4.46x |
| suite-std | collections_core | `go-native` | 12.05 | 21.12 | 1.75x |
| suite-std | collections_core | `moonbit-native` | 20.45 | 38.30 | 1.87x |
| suite-std | collections_core | `blood-native` | 7.91 | 26.11 | 3.30x |

## Runtime & Competitor Ratios

| Suite | Workload | Target | Profile | Runtime | Median ms | Min ms | P95 ms | Max ms | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | `tky/nsh` | Compile ms | Peak RSS KiB | Peak RSS MiB | Live Allocs |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | release | native | 95.27 | 94.77 | 95.46 | 95.47 | 0.71x | 1.16x | 0.76x | 1.16x | 0.36x | - | 698.38 | 2384.00 | 2.33 | 0 |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | release | wasmtime | 126.26 | 125.52 | 127.28 | 127.52 | - | 0.96x | 0.85x | 1.36x | - | - | 560.63 | 21692.00 | 21.18 | - |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | release | node-jspi | 154.40 | 153.53 | 159.38 | 159.58 | - | 1.17x | 1.04x | 1.66x | - | - | 535.29 | 65848.00 | 64.30 | - |
| suite-core | w1_pure_cpu | `rust-wasm32-wasip2` | release | wasmtime | 92.84 | 91.33 | 95.37 | 95.57 | - | - | - | - | - | - | 9.69 | 21544.00 | 21.04 | - |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | release | wasmtime-gc | 132.18 | 131.31 | 133.44 | 133.49 | - | - | - | - | - | - | 669.27 | 18960.00 | 18.52 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | release | wasmtime-wasip1 | 148.28 | 147.99 | 148.73 | 148.75 | - | - | - | - | - | - | 3371.31 | 19624.00 | 19.16 | - |
| suite-core | w1_pure_cpu | `rust-native` | release | native | 81.93 | 81.70 | 82.31 | 82.39 | - | - | - | - | - | - | 10.89 | 2228.00 | 2.18 | - |
| suite-core | w1_pure_cpu | `go-native` | release | native | 133.85 | 131.68 | 136.23 | 136.76 | - | - | - | - | - | - | 41.02 | 2136.00 | 2.09 | - |
| suite-core | w1_pure_cpu | `moonbit-native` | release | native | 81.89 | 81.85 | 82.55 | 82.67 | - | - | - | - | - | - | 1140.74 | 2168.00 | 2.12 | - |
| suite-core | w1_pure_cpu | `blood-native` | release | native | 125.54 | 125.21 | 126.19 | 126.26 | - | - | - | - | - | - | 711.35 | 1932.00 | 1.89 | - |
| suite-core | w1_pure_cpu | `js-node` | release | node-v8 | 265.26 | 264.28 | 284.72 | 289.51 | - | - | - | - | - | - | - | 67220.00 | 65.64 | - |
| suite-core | w2_adt_memory | `tky-native` | release | native | 12.02 | 10.51 | 13.43 | 13.50 | 1.28x | 0.76x | 1.06x | 1.04x | 0.19x | - | 698.38 | 20988.00 | 20.50 | 0 |
| suite-core | w2_adt_memory | `tky-wasm-cm` | release | wasmtime | 16.98 | 14.97 | 17.16 | 17.18 | - | 1.15x | 1.09x | 1.19x | - | - | 560.63 | 39968.00 | 39.03 | - |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | release | node-jspi | 42.68 | 40.15 | 43.81 | 44.04 | - | 2.90x | 2.73x | 2.98x | - | - | 535.29 | 85080.00 | 83.09 | - |
| suite-core | w2_adt_memory | `rust-wasm32-wasip2` | release | wasmtime | 14.31 | 13.48 | 14.37 | 14.38 | - | - | - | - | - | - | 9.69 | 33624.00 | 32.84 | - |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | release | wasmtime-gc | 14.71 | 13.82 | 14.98 | 15.03 | - | - | - | - | - | - | 669.27 | 37016.00 | 36.15 | - |
| suite-core | w2_adt_memory | `blood-wasm` | release | wasmtime-wasip1 | 15.61 | 13.82 | 15.94 | 15.98 | - | - | - | - | - | - | 142.83 | 31664.00 | 30.92 | - |
| suite-core | w2_adt_memory | `rust-native` | release | native | 11.58 | 10.55 | 12.65 | 12.73 | - | - | - | - | - | - | 10.89 | 14484.00 | 14.14 | - |
| suite-core | w2_adt_memory | `go-native` | release | native | 9.41 | 9.04 | 10.00 | 10.12 | - | - | - | - | - | - | 41.02 | 12632.00 | 12.34 | - |
| suite-core | w2_adt_memory | `moonbit-native` | release | native | 15.74 | 14.35 | 17.46 | 17.64 | - | - | - | - | - | - | 1140.74 | 20696.00 | 20.21 | - |
| suite-core | w2_adt_memory | `blood-native` | release | native | 11.39 | 10.89 | 12.25 | 12.38 | - | - | - | - | - | - | 711.35 | 14424.00 | 14.09 | - |
| suite-core | w2_adt_memory | `js-node` | release | node-v8 | 61.98 | 61.09 | 63.27 | 63.31 | - | - | - | - | - | - | - | 107424.00 | 104.91 | - |
| suite-core | w3_buffer_scan | `tky-native` | release | native | 7.66 | 7.12 | 8.55 | 8.77 | 0.93x | 1.03x | 1.06x | 0.98x | 0.14x | - | 698.38 | 10028.00 | 9.79 | 0 |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | release | wasmtime | 10.29 | 10.15 | 11.18 | 11.20 | - | 0.94x | 0.75x | 0.95x | - | - | 560.63 | 29472.00 | 28.78 | - |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | release | node-jspi | 35.94 | 34.85 | 39.40 | 39.52 | - | 3.29x | 2.61x | 3.30x | - | - | 535.29 | 73384.00 | 71.66 | - |
| suite-core | w3_buffer_scan | `rust-wasm32-wasip2` | release | wasmtime | 10.88 | 9.78 | 11.63 | 11.78 | - | - | - | - | - | - | 9.69 | 28880.00 | 28.20 | - |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 10.92 | 10.44 | 11.08 | 11.11 | - | - | - | - | - | - | 669.27 | 26076.00 | 25.46 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | release | wasmtime-wasip1 | 13.75 | 13.49 | 14.02 | 14.02 | - | - | - | - | - | - | 137.99 | 26524.00 | 25.90 | - |
| suite-core | w3_buffer_scan | `rust-native` | release | native | 7.78 | 7.32 | 7.97 | 8.01 | - | - | - | - | - | - | 10.89 | 9836.00 | 9.61 | - |
| suite-core | w3_buffer_scan | `go-native` | release | native | 8.24 | 8.15 | 8.38 | 8.39 | - | - | - | - | - | - | 41.02 | 10328.00 | 10.09 | - |
| suite-core | w3_buffer_scan | `moonbit-native` | release | native | 7.43 | 7.06 | 7.48 | 7.48 | - | - | - | - | - | - | 1140.74 | 9792.00 | 9.56 | - |
| suite-core | w3_buffer_scan | `blood-native` | release | native | 7.24 | 6.59 | 7.84 | 7.87 | - | - | - | - | - | - | 711.35 | 9688.00 | 9.46 | - |
| suite-core | w3_buffer_scan | `js-node` | release | node-v8 | 54.88 | 54.40 | 56.72 | 56.72 | - | - | - | - | - | - | - | 76344.00 | 74.55 | - |
| suite-core | w4_effect_handlers | `tky-native` | release | native | 1.29 | 1.23 | 1.76 | 1.88 | 0.84x | 1.02x | 0.99x | 0.93x | 0.05x | - | 698.38 | 2488.00 | 2.43 | 0 |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | release | wasmtime | 3.42 | 3.27 | 4.08 | 4.11 | - | 1.23x | 1.28x | 0.90x | - | - | 560.63 | 21668.00 | 21.16 | - |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | release | node-jspi | 28.29 | 26.57 | 31.23 | 31.46 | - | 10.18x | 10.56x | 7.41x | - | - | 535.29 | 64272.00 | 62.77 | - |
| suite-core | w4_effect_handlers | `rust-wasm32-wasip2` | release | wasmtime | 3.82 | 3.14 | 4.16 | 4.23 | - | - | - | - | - | - | 9.69 | 21252.00 | 20.75 | - |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | release | wasmtime-gc | 2.78 | 2.75 | 2.88 | 2.90 | - | - | - | - | - | - | 669.27 | 19116.00 | 18.67 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | release | wasmtime-wasip1 | 2.68 | 2.62 | 3.12 | 3.13 | - | - | - | - | - | - | 111.33 | 19836.00 | 19.37 | - |
| suite-core | w4_effect_handlers | `rust-native` | release | native | 1.38 | 1.27 | 1.41 | 1.41 | - | - | - | - | - | - | 10.89 | 2216.00 | 2.16 | - |
| suite-core | w4_effect_handlers | `go-native` | release | native | 1.54 | 1.52 | 1.55 | 1.55 | - | - | - | - | - | - | 41.02 | 2136.00 | 2.09 | - |
| suite-core | w4_effect_handlers | `moonbit-native` | release | native | 1.27 | 1.24 | 1.29 | 1.30 | - | - | - | - | - | - | 1140.74 | 2184.00 | 2.13 | - |
| suite-core | w4_effect_handlers | `blood-native` | release | native | 1.30 | 1.22 | 2.02 | 2.06 | - | - | - | - | - | - | 711.35 | 1880.00 | 1.84 | - |
| suite-core | w4_effect_handlers | `js-node` | release | node-v8 | 28.47 | 27.79 | 28.86 | 28.88 | - | - | - | - | - | - | - | 60856.00 | 59.43 | - |
| suite-core | w5_simd_math | `tky-native` | release | native | 3.83 | 3.76 | 4.41 | 4.54 | 0.94x | 1.04x | 1.26x | 0.96x | 0.10x | - | 698.38 | 2360.00 | 2.30 | 0 |
| suite-core | w5_simd_math | `tky-wasm-cm` | release | wasmtime | 6.77 | 6.30 | 7.39 | 7.40 | - | 1.19x | 1.22x | 1.02x | - | - | 560.63 | 21768.00 | 21.26 | - |
| suite-core | w5_simd_math | `tky-wasm-jspi` | release | node-jspi | 33.21 | 30.18 | 34.27 | 34.49 | - | 5.83x | 5.99x | 5.00x | - | - | 535.29 | 65332.00 | 63.80 | - |
| suite-core | w5_simd_math | `rust-wasm32-wasip2` | release | wasmtime | 6.64 | 5.94 | 6.99 | 7.01 | - | - | - | - | - | - | 9.69 | 21648.00 | 21.14 | - |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | release | wasmtime-gc | 5.70 | 5.62 | 5.81 | 5.81 | - | - | - | - | - | - | 669.27 | 19040.00 | 18.59 | - |
| suite-core | w5_simd_math | `blood-wasm` | release | wasmtime-wasip1 | 5.54 | 5.47 | 6.01 | 6.02 | - | - | - | - | - | - | 133.89 | 19812.00 | 19.35 | - |
| suite-core | w5_simd_math | `rust-native` | release | native | 4.00 | 3.96 | 4.11 | 4.12 | - | - | - | - | - | - | 10.89 | 2220.00 | 2.17 | - |
| suite-core | w5_simd_math | `go-native` | release | native | 4.06 | 4.02 | 4.10 | 4.10 | - | - | - | - | - | - | 41.02 | 2136.00 | 2.09 | - |
| suite-core | w5_simd_math | `moonbit-native` | release | native | 3.68 | 3.65 | 3.73 | 3.74 | - | - | - | - | - | - | 1140.74 | 2184.00 | 2.13 | - |
| suite-core | w5_simd_math | `blood-native` | release | native | 3.03 | 3.00 | 3.92 | 3.94 | - | - | - | - | - | - | 711.35 | 1880.00 | 1.84 | - |
| suite-core | w5_simd_math | `js-node` | release | node-v8 | 39.91 | 36.22 | 40.38 | 40.46 | - | - | - | - | - | - | - | 69544.00 | 67.91 | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | dev | native | 143.47 | 141.83 | 145.64 | 145.93 | 0.97x | 1.10x | 0.92x | 0.92x | - | - | 472.82 | 2384.00 | 2.33 | 0 |
| suite-core | w1_pure_cpu__dev | `rust-native` | dev | native | 155.79 | 154.76 | 164.97 | 167.23 | - | - | - | - | - | - | 10.48 | 2320.00 | 2.27 | - |
| suite-core | w1_pure_cpu__dev | `go-native` | dev | native | 147.40 | 146.35 | 150.07 | 150.46 | - | - | - | - | - | - | 53.27 | 2264.00 | 2.21 | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | dev | native | 130.59 | 129.94 | 130.96 | 131.00 | - | - | - | - | - | - | 830.26 | 2416.00 | 2.36 | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | dev | native | 155.84 | 153.89 | 159.09 | 159.73 | - | - | - | - | - | - | 152.63 | 2224.00 | 2.17 | - |
| suite-core | w2_adt_memory__dev | `tky-native` | dev | native | 13.34 | 11.40 | 14.39 | 14.55 | 0.93x | 0.70x | 0.89x | 0.71x | - | - | 472.82 | 20996.00 | 20.50 | 0 |
| suite-core | w2_adt_memory__dev | `rust-native` | dev | native | 18.88 | 17.32 | 19.74 | 19.95 | - | - | - | - | - | - | 11.19 | 14624.00 | 14.28 | - |
| suite-core | w2_adt_memory__dev | `go-native` | dev | native | 14.37 | 13.81 | 14.97 | 14.97 | - | - | - | - | - | - | 18.20 | 12760.00 | 12.46 | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | dev | native | 18.98 | 17.23 | 20.90 | 20.96 | - | - | - | - | - | - | 41.69 | 20788.00 | 20.30 | - |
| suite-core | w2_adt_memory__dev | `blood-native` | dev | native | 14.92 | 13.05 | 15.73 | 15.89 | - | - | - | - | - | - | 16.69 | 14588.00 | 14.25 | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | release | native | 9.82 | 9.33 | 10.33 | 10.45 | 1.06x | 0.42x | 1.39x | 1.18x | 0.07x | - | 489.67 | 9504.00 | 9.28 | 0 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | release | wasmtime | 10.95 | 10.41 | 11.70 | 11.71 | - | 0.25x | 0.83x | 0.88x | - | - | 368.60 | 29328.00 | 28.64 | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | release | node-jspi | 44.82 | 43.74 | 47.58 | 47.95 | - | 1.02x | 3.40x | 3.61x | - | - | 334.91 | 73944.00 | 72.21 | - |
| suite-mono | mono_aos_struct_scan | `rust-wasm32-wasip2` | release | wasmtime | 12.42 | 11.98 | 12.77 | 12.83 | - | - | - | - | - | - | 10.00 | 29088.00 | 28.41 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 43.87 | 43.59 | 44.31 | 44.33 | - | - | - | - | - | - | 679.97 | 83792.00 | 81.83 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | release | wasmtime-wasip1 | 13.20 | 12.38 | 13.90 | 13.96 | - | - | - | - | - | - | 133.13 | 27156.00 | 26.52 | - |
| suite-mono | mono_aos_struct_scan | `rust-native` | release | native | 8.35 | 8.26 | 8.57 | 8.59 | - | - | - | - | - | - | 10.83 | 9872.00 | 9.64 | - |
| suite-mono | mono_aos_struct_scan | `go-native` | release | native | 9.28 | 9.16 | 9.70 | 9.71 | - | - | - | - | - | - | 42.78 | 10320.00 | 10.08 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | release | native | 23.42 | 22.95 | 24.64 | 24.81 | - | - | - | - | - | - | 1168.35 | 15548.00 | 15.18 | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | release | native | 7.04 | 6.85 | 7.52 | 7.56 | - | - | - | - | - | - | 596.04 | 9748.00 | 9.52 | - |
| suite-mono | mono_aos_struct_scan | `js-node` | release | node-v8 | 142.65 | 137.66 | 148.67 | 149.17 | - | - | - | - | - | - | - | 254976.00 | 249.00 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | release | native | 12.81 | 12.42 | 13.49 | 13.60 | 0.86x | 0.93x | 1.24x | 0.91x | 0.16x | - | 489.67 | 9524.00 | 9.30 | 0 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | release | wasmtime | 15.62 | 15.39 | 17.40 | 17.58 | - | 0.68x | 1.05x | 0.82x | - | - | 368.60 | 31088.00 | 30.36 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | release | node-jspi | 43.90 | 41.28 | 45.75 | 46.02 | - | 1.90x | 2.95x | 2.31x | - | - | 334.91 | 77540.00 | 75.72 | - |
| suite-mono | mono_narrow_array_i8_f32 | `rust-wasm32-wasip2` | release | wasmtime | 19.03 | 17.97 | 19.97 | 20.09 | - | - | - | - | - | - | 10.00 | 30960.00 | 30.23 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | release | wasmtime-gc | 23.08 | 22.75 | 23.64 | 23.70 | - | - | - | - | - | - | 679.97 | 28124.00 | 27.46 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | release | wasmtime-wasip1 | 14.89 | 14.47 | 14.99 | 15.01 | - | - | - | - | - | - | 130.80 | 27172.00 | 26.54 | - |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | release | native | 14.12 | 13.78 | 14.34 | 14.37 | - | - | - | - | - | - | 10.83 | 11808.00 | 11.53 | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | release | native | 14.86 | 14.42 | 15.29 | 15.34 | - | - | - | - | - | - | 42.78 | 12368.00 | 12.08 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | release | native | 13.71 | 13.05 | 13.83 | 13.84 | - | - | - | - | - | - | 1168.35 | 9804.00 | 9.57 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | release | native | 10.31 | 9.89 | 11.26 | 11.28 | - | - | - | - | - | - | 596.04 | 9816.00 | 9.59 | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | release | node-v8 | 78.21 | 77.92 | 79.36 | 79.58 | - | - | - | - | - | - | - | 78824.00 | 76.98 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | release | native | 5.13 | 4.55 | 6.06 | 6.12 | 0.91x | 0.55x | 1.12x | 0.94x | 0.07x | - | 489.67 | 8944.00 | 8.73 | 0 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | release | wasmtime | 8.18 | 7.41 | 8.82 | 8.86 | - | 0.45x | 1.02x | 1.06x | - | - | 368.60 | 30628.00 | 29.91 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | release | node-jspi | 33.38 | 32.61 | 35.47 | 35.55 | - | 1.83x | 4.15x | 4.34x | - | - | 334.91 | 75900.00 | 74.12 | - |
| suite-mono | mono_generic_hof_pipeline | `rust-wasm32-wasip2` | release | wasmtime | 7.69 | 7.17 | 8.79 | 8.93 | - | - | - | - | - | - | 10.00 | 33360.00 | 32.58 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | release | wasmtime-gc | 18.20 | 17.65 | 18.80 | 18.91 | - | - | - | - | - | - | 679.97 | 34108.00 | 33.31 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | release | wasmtime-wasip1 | 8.04 | 7.23 | 8.20 | 8.21 | - | - | - | - | - | - | 163.20 | 27132.00 | 26.50 | - |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | release | native | 5.43 | 5.12 | 5.58 | 5.61 | - | - | - | - | - | - | 10.83 | 13956.00 | 13.63 | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | release | native | 5.62 | 5.38 | 5.77 | 5.80 | - | - | - | - | - | - | 42.78 | 14672.00 | 14.33 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | release | native | 9.36 | 8.50 | 9.55 | 9.55 | - | - | - | - | - | - | 1168.35 | 17504.00 | 17.09 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | release | native | 4.57 | 3.89 | 5.65 | 5.76 | - | - | - | - | - | - | 596.04 | 9816.00 | 9.59 | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | release | node-v8 | 68.66 | 67.39 | 69.70 | 69.86 | - | - | - | - | - | - | - | 132068.00 | 128.97 | - |
| suite-parallel | fiber_spawn_join | `tky-native` | release | native | 3.35 | 3.23 | 3.38 | 3.38 | 1.08x | - | 1.07x | 0.87x | - | - | 2394.02 | 7468.00 | 7.29 | 0 |
| suite-parallel | fiber_spawn_join | `rust-native` | release | native | 3.84 | 3.80 | 3.92 | 3.93 | - | - | - | - | - | - | 19.72 | 5812.00 | 5.68 | - |
| suite-parallel | fiber_spawn_join | `go-native` | release | native | 3.10 | 3.07 | 3.14 | 3.15 | - | - | - | - | - | - | 40.61 | 5220.00 | 5.10 | - |
| suite-parallel | fiber_spawn_join | `blood-native` | release | native | 3.14 | 3.01 | 3.23 | 3.24 | - | - | - | - | - | - | 1370.47 | 3740.00 | 3.65 | - |
| suite-parallel | parallel_map_chunked | `tky-native` | release | native | 2.92 | 2.79 | 3.25 | 3.28 | 1.00x | - | 1.09x | 1.07x | - | - | 2394.02 | 3372.00 | 3.29 | 0 |
| suite-parallel | parallel_map_chunked | `rust-native` | release | native | 2.73 | 2.71 | 2.83 | 2.83 | - | - | - | - | - | - | 19.72 | 3536.00 | 3.45 | - |
| suite-parallel | parallel_map_chunked | `go-native` | release | native | 2.92 | 2.88 | 3.64 | 3.79 | - | - | - | - | - | - | 40.61 | 2788.00 | 2.72 | - |
| suite-parallel | parallel_map_chunked | `blood-native` | release | native | 2.69 | 2.61 | 3.52 | 3.53 | - | - | - | - | - | - | 1370.47 | 2964.00 | 2.89 | - |
| suite-parallel | work_stealing_scale | `tky-native` | release | native | 3.37 | 3.31 | 3.44 | 3.45 | 0.91x | - | 1.03x | 1.01x | - | - | 2394.02 | 3116.00 | 3.04 | 0 |
| suite-parallel | work_stealing_scale | `rust-native` | release | native | 3.34 | 3.33 | 3.41 | 3.41 | - | - | - | - | - | - | 19.72 | 3272.00 | 3.20 | - |
| suite-parallel | work_stealing_scale | `go-native` | release | native | 3.71 | 3.65 | 3.74 | 3.75 | - | - | - | - | - | - | 40.61 | 2916.00 | 2.85 | - |
| suite-parallel | work_stealing_scale | `blood-native` | release | native | 3.28 | 3.25 | 3.31 | 3.31 | - | - | - | - | - | - | 1370.47 | 2836.00 | 2.77 | - |
| suite-parallel | rpc_pubsub | `tky-native` | release | native | 28.66 | 28.48 | 29.89 | 30.02 | 13.85x | - | - | 9.49x | 0.68x | - | 2394.02 | 4724.00 | 4.61 | 0 |
| suite-parallel | rpc_pubsub | `rust-native` | release | native | 3.02 | 2.81 | 3.15 | 3.16 | - | - | - | - | - | - | 19.72 | 3440.00 | 3.36 | - |
| suite-parallel | rpc_pubsub | `go-native` | release | native | 2.07 | 1.93 | 3.49 | 3.56 | - | - | - | - | - | - | 40.61 | 2276.00 | 2.22 | - |
| suite-parallel | rpc_pubsub | `js-node` | release | node-v8 | 42.25 | 41.74 | 44.39 | 44.40 | - | - | - | - | - | - | - | 75356.00 | 73.59 | - |
| suite-parallel | concurrent_sync_pool | `tky-native` | release | native | 22.21 | 22.08 | 22.50 | 22.54 | 5.75x | - | - | 5.31x | - | - | 1859.88 | 6100.00 | 5.96 | 0 |
| suite-parallel | concurrent_sync_pool | `rust-native` | release | native | 4.18 | 4.03 | 4.24 | 4.25 | - | - | - | - | - | - | 17.63 | 3956.00 | 3.86 | - |
| suite-parallel | concurrent_sync_pool | `go-native` | release | native | 3.86 | 3.79 | 4.05 | 4.06 | - | - | - | - | - | - | 41.46 | 5212.00 | 5.09 | - |
| suite-parallel | stream_pipeline | `tky-native` | release | native | 26.97 | 26.73 | 28.15 | 28.32 | 3.23x | - | - | 4.72x | 0.13x | - | 1821.78 | 4880.00 | 4.77 | 0 |
| suite-parallel | stream_pipeline | `rust-native` | release | native | 5.71 | 5.52 | 5.92 | 5.96 | - | - | - | - | - | - | 16.02 | 3448.00 | 3.37 | - |
| suite-parallel | stream_pipeline | `go-native` | release | native | 8.36 | 8.27 | 10.10 | 10.23 | - | - | - | - | - | - | 41.66 | 4064.00 | 3.97 | - |
| suite-parallel | stream_pipeline | `js-node` | release | node-v8 | 211.86 | 209.49 | 214.64 | 214.97 | - | - | - | - | - | - | - | 84360.00 | 82.38 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | release | native | 62.54 | 62.02 | 64.50 | 64.66 | 8.53x | - | - | 15.56x | 1.87x | - | 6767.09 | 5360.00 | 5.23 | 0 |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | release | wasmtime | 84.45 | 84.08 | 84.84 | 84.89 | - | - | - | - | - | - | 6835.20 | 28796.00 | 28.12 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `rust-native` | release | native | 4.02 | 3.15 | 4.11 | 4.11 | - | - | - | - | - | - | 17.46 | 2676.00 | 2.61 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `go-native` | release | native | 7.33 | 7.31 | 8.70 | 8.71 | - | - | - | - | - | - | 52.36 | 7504.00 | 7.33 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `js-node` | release | node-v8 | 33.39 | 32.89 | 33.64 | 33.66 | - | - | - | - | - | - | - | 66896.00 | 65.33 | - |
| suite-parallel | http_router_event_loop | `tky-native` | release | native | 96.33 | 94.61 | 97.14 | 97.17 | 5.23x | - | - | 5.12x | - | - | 5892.52 | 6316.00 | 6.17 | 0 |
| suite-parallel | http_router_event_loop | `rust-native` | release | native | 18.81 | 18.40 | 19.27 | 19.36 | - | - | - | - | - | - | 26.44 | 2900.00 | 2.83 | - |
| suite-parallel | http_router_event_loop | `go-native` | release | native | 18.42 | 18.18 | 18.83 | 18.87 | - | - | - | - | - | - | 103.10 | 12452.00 | 12.16 | - |
| suite-std | std_sort | `tky-native` | release | native | 23.69 | 23.26 | 24.94 | 25.21 | 1.50x | 1.44x | 2.04x | 2.40x | 0.38x | - | 706.64 | 4272.00 | 4.17 | 0 |
| suite-std | std_sort | `tky-wasm-cm` | release | wasmtime | 31.42 | 30.59 | 32.95 | 33.15 | - | 0.96x | 1.89x | 2.59x | - | - | 666.50 | 25520.00 | 24.92 | - |
| suite-std | std_sort | `tky-wasm-jspi` | release | node-jspi | 87.96 | 87.35 | 91.20 | 91.75 | - | 2.68x | 5.29x | 7.26x | - | - | 529.88 | 71132.00 | 69.46 | - |
| suite-std | std_sort | `rust-native` | release | native | 9.86 | 8.31 | 9.98 | 10.00 | - | - | - | - | - | - | 13.05 | 4188.00 | 4.09 | - |
| suite-std | std_sort | `rust-wasm32-wasip2` | release | wasmtime | 12.11 | 11.96 | 12.24 | 12.24 | - | - | - | - | - | - | 10.73 | 22788.00 | 22.25 | - |
| suite-std | std_sort | `go-native` | release | native | 15.80 | 15.64 | 16.10 | 16.16 | - | - | - | - | - | - | 43.13 | 6516.00 | 6.36 | - |
| suite-std | std_sort | `moonbit-native` | release | native | 16.49 | 16.20 | 16.57 | 16.58 | - | - | - | - | - | - | 1413.94 | 3508.00 | 3.43 | - |
| suite-std | std_sort | `moonbit-wasm-gc` | release | wasmtime-gc | 32.88 | 32.58 | 33.40 | 33.51 | - | - | - | - | - | - | 677.59 | 25624.00 | 25.02 | - |
| suite-std | std_sort | `blood-native` | release | native | 11.60 | 11.25 | 11.69 | 11.70 | - | - | - | - | - | - | 926.01 | 2848.00 | 2.78 | - |
| suite-std | std_sort | `blood-wasm` | release | wasmtime-wasip1 | 16.62 | 16.44 | 18.45 | 18.46 | - | - | - | - | - | - | 504.55 | 20544.00 | 20.06 | - |
| suite-std | std_sort | `js-node` | release | node-v8 | 62.80 | 58.74 | 63.34 | 63.34 | - | - | - | - | - | - | - | 78148.00 | 76.32 | - |
| suite-std | collections_core | `tky-native` | release | native | 84.96 | 84.67 | 85.36 | 85.42 | 7.05x | 4.15x | 10.74x | 7.12x | 1.56x | - | 2168.68 | 6860.00 | 6.70 | 0 |
| suite-std | collections_core | `tky-wasm-cm` | release | wasmtime | 109.41 | 108.56 | 110.37 | 110.43 | - | 4.19x | 9.38x | 7.89x | - | - | 2314.65 | 27992.00 | 27.34 | - |
| suite-std | collections_core | `tky-wasm-jspi` | release | node-jspi | 223.15 | 221.45 | 223.43 | 223.47 | - | 8.55x | 19.12x | 16.10x | - | - | 2061.62 | 77784.00 | 75.96 | - |
| suite-std | collections_core | `rust-native` | release | native | 11.94 | 10.11 | 12.45 | 12.53 | - | - | - | - | - | - | 19.13 | 3804.00 | 3.71 | - |
| suite-std | collections_core | `rust-wasm32-wasip2` | release | wasmtime | 13.86 | 13.74 | 14.27 | 14.27 | - | - | - | - | - | - | 11.94 | 22056.00 | 21.54 | - |
| suite-std | collections_core | `go-native` | release | native | 12.05 | 11.90 | 12.18 | 12.18 | - | - | - | - | - | - | 43.44 | 6956.00 | 6.79 | - |
| suite-std | collections_core | `moonbit-native` | release | native | 20.45 | 20.22 | 20.52 | 20.53 | - | - | - | - | - | - | 1545.57 | 4156.00 | 4.06 | - |
| suite-std | collections_core | `moonbit-wasm-gc` | release | wasmtime-gc | 26.09 | 25.94 | 26.36 | 26.38 | - | - | - | - | - | - | 683.40 | 26952.00 | 26.32 | - |
| suite-std | collections_core | `blood-native` | release | native | 7.91 | 6.90 | 8.16 | 8.19 | - | - | - | - | - | - | 745.70 | 3016.00 | 2.95 | - |
| suite-std | collections_core | `blood-wasm` | release | wasmtime-wasip1 | 11.67 | 11.58 | 13.81 | 13.84 | - | - | - | - | - | - | 342.28 | 20832.00 | 20.34 | - |
| suite-std | collections_core | `js-node` | release | node-v8 | 54.38 | 52.56 | 57.25 | 57.88 | - | - | - | - | - | - | - | 81464.00 | 79.55 | - |
| suite-std | graph_algo | `tky-native` | release | native | 18.69 | 18.48 | 20.80 | 21.26 | 3.48x | 3.22x | - | 2.95x | 0.43x | - | 2057.03 | 4976.00 | 4.86 | 0 |
| suite-std | graph_algo | `tky-wasm-cm` | release | wasmtime | 33.62 | 33.39 | 35.98 | 36.06 | - | 3.42x | - | 4.89x | - | - | 2051.11 | 25048.00 | 24.46 | - |
| suite-std | graph_algo | `tky-wasm-jspi` | release | node-jspi | 73.53 | 70.82 | 75.99 | 76.57 | - | 7.47x | - | 10.69x | - | - | 2250.85 | 76940.00 | 75.14 | - |
| suite-std | graph_algo | `rust-native` | release | native | 6.33 | 3.97 | 6.58 | 6.61 | - | - | - | - | - | - | 20.07 | 3844.00 | 3.75 | - |
| suite-std | graph_algo | `rust-wasm32-wasip2` | release | wasmtime | 6.88 | 6.56 | 7.00 | 7.00 | - | - | - | - | - | - | 13.39 | 22356.00 | 21.83 | - |
| suite-std | graph_algo | `go-native` | release | native | 5.37 | 5.25 | 5.39 | 5.40 | - | - | - | - | - | - | 45.27 | 4988.00 | 4.87 | - |
| suite-std | graph_algo | `moonbit-native` | release | native | 5.81 | 5.77 | 6.21 | 6.24 | - | - | - | - | - | - | 1628.04 | 2960.00 | 2.89 | - |
| suite-std | graph_algo | `moonbit-wasm-gc` | release | wasmtime-gc | 9.84 | 9.59 | 12.20 | 12.24 | - | - | - | - | - | - | 686.75 | 21556.00 | 21.05 | - |
| suite-std | graph_algo | `js-node` | release | node-v8 | 43.30 | 41.47 | 44.25 | 44.27 | - | - | - | - | - | - | - | 74360.00 | 72.62 | - |
| suite-std | math_stats_spatial | `tky-native` | release | native | 23.54 | 23.20 | 25.50 | 25.91 | 5.01x | 5.62x | - | 3.76x | 0.62x | - | 2734.58 | 2972.00 | 2.90 | 0 |
| suite-std | math_stats_spatial | `tky-wasm-cm` | release | wasmtime | 34.59 | 34.01 | 36.88 | 36.99 | - | 4.28x | - | 5.11x | - | - | 10890.91 | 21676.00 | 21.17 | - |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | release | node-jspi | 70.98 | 70.50 | 74.73 | 75.44 | - | 8.78x | - | 10.48x | - | - | 1496.27 | 71792.00 | 70.11 | - |
| suite-std | math_stats_spatial | `rust-native` | release | native | 6.26 | 3.95 | 6.71 | 6.82 | - | - | - | - | - | - | 18.85 | 2236.00 | 2.18 | - |
| suite-std | math_stats_spatial | `rust-wasm32-wasip2` | release | wasmtime | 6.77 | 6.43 | 7.32 | 7.45 | - | - | - | - | - | - | 11.93 | 21376.00 | 20.88 | - |
| suite-std | math_stats_spatial | `go-native` | release | native | 4.70 | 4.67 | 4.73 | 4.73 | - | - | - | - | - | - | 43.33 | 3496.00 | 3.41 | - |
| suite-std | math_stats_spatial | `moonbit-native` | release | native | 4.19 | 4.11 | 4.50 | 4.51 | - | - | - | - | - | - | 1313.99 | 2280.00 | 2.23 | - |
| suite-std | math_stats_spatial | `moonbit-wasm-gc` | release | wasmtime-gc | 8.08 | 7.97 | 10.81 | 10.88 | - | - | - | - | - | - | 685.07 | 19084.00 | 18.64 | - |
| suite-std | math_stats_spatial | `js-node` | release | node-v8 | 37.75 | 36.48 | 40.19 | 40.36 | - | - | - | - | - | - | - | 70080.00 | 68.44 | - |
| suite-std | cred_i18n_obs | `tky-native` | release | native | 45.75 | 43.51 | 46.72 | 46.72 | 3.25x | - | - | 3.48x | 0.59x | - | 4261.67 | 6012.00 | 5.87 | 0 |
| suite-std | cred_i18n_obs | `tky-wasm-jspi` | release | node-jspi | 180.02 | 173.11 | 181.21 | 181.41 | - | - | - | 9.16x | - | - | 3619.55 | 96884.00 | 94.61 | - |
| suite-std | cred_i18n_obs | `rust-native` | release | native | 13.15 | 10.65 | 13.46 | 13.51 | - | - | - | - | - | - | 37.47 | 3112.00 | 3.04 | - |
| suite-std | cred_i18n_obs | `rust-wasm32-wasip2` | release | wasmtime | 19.66 | 19.48 | 19.72 | 19.72 | - | - | - | - | - | - | 31.43 | 22384.00 | 21.86 | - |
| suite-std | cred_i18n_obs | `go-native` | release | native | 14.06 | 13.77 | 16.06 | 16.12 | - | - | - | - | - | - | 87.93 | 11012.00 | 10.75 | - |
| suite-std | cred_i18n_obs | `js-node` | release | node-v8 | 77.63 | 74.89 | 79.25 | 79.38 | - | - | - | - | - | - | - | 77356.00 | 75.54 | - |
| suite-std | text_unicode_glob_regex | `tky-native` | release | native | 122.10 | 114.42 | 124.22 | 124.51 | 3.48x | - | - | 7.57x | 1.30x | - | 2545.17 | 2856.00 | 2.79 | 0 |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | release | wasmtime | 100.46 | 98.86 | 103.57 | 103.64 | - | - | - | 3.69x | - | - | 2544.92 | 23180.00 | 22.64 | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | release | node-jspi | 257.88 | 255.99 | 261.78 | 261.89 | - | - | - | 9.46x | - | - | 2449.71 | 74248.00 | 72.51 | - |
| suite-std | text_unicode_glob_regex | `rust-native` | release | native | 16.13 | 14.61 | 16.39 | 16.44 | - | - | - | - | - | - | 22.19 | 4456.00 | 4.35 | - |
| suite-std | text_unicode_glob_regex | `rust-wasm32-wasip2` | release | wasmtime | 27.26 | 27.10 | 27.75 | 27.85 | - | - | - | - | - | - | 15.69 | 24920.00 | 24.34 | - |
| suite-std | text_unicode_glob_regex | `go-native` | release | native | 35.06 | 34.43 | 36.36 | 36.38 | - | - | - | - | - | - | 51.79 | 8056.00 | 7.87 | - |
| suite-std | text_unicode_glob_regex | `js-node` | release | node-v8 | 93.98 | 87.93 | 95.51 | 95.87 | - | - | - | - | - | - | - | 77608.00 | 75.79 | - |
| suite-std | parser_highlight | `tky-native` | release | native | 112.06 | 111.36 | 113.29 | 113.39 | - | - | - | 3.63x | - | - | 3466.71 | 8548.00 | 8.35 | 0 |
| suite-std | parser_highlight | `rust-native` | release | native | 30.88 | 29.84 | 31.37 | 31.37 | - | - | - | - | - | - | 28.80 | 6540.00 | 6.39 | - |
| suite-std | serde_schema_formats | `tky-native` | release | native | 184.81 | 183.42 | 186.48 | 186.55 | 2.22x | - | - | 2.09x | - | - | 3602.99 | 3364.00 | 3.29 | 0 |
| suite-std | serde_schema_formats | `tky-wasm-cm` | release | wasmtime | 284.58 | 283.18 | 287.04 | 287.34 | - | - | - | 2.14x | - | - | 3615.74 | 25172.00 | 24.58 | - |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | release | node-jspi | 370.09 | 366.47 | 376.13 | 377.50 | - | - | - | 2.78x | - | - | 3443.49 | 87108.00 | 85.07 | - |
| suite-std | serde_schema_formats | `rust-native` | release | native | 88.60 | 87.85 | 90.00 | 90.30 | - | - | - | - | - | - | 5908.13 | 4384.00 | 4.28 | - |
| suite-std | serde_schema_formats | `rust-wasm32-wasip2` | release | wasmtime | 133.29 | 132.79 | 134.37 | 134.52 | - | - | - | - | - | - | 3848.88 | 26780.00 | 26.15 | - |
| suite-std | serde_schema_formats | `go-native` | release | native | 83.29 | 82.63 | 84.00 | 84.03 | - | - | - | - | - | - | 64.55 | 11284.00 | 11.02 | - |
| suite-std | serde_schema_formats_canonical | `tky-native` | release | native | 186.35 | 185.05 | 190.32 | 191.06 | 2.17x | - | - | 2.10x | - | - | 224.81 | 3364.00 | 3.29 | 0 |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | release | wasmtime | 285.15 | 282.97 | 288.49 | 288.82 | - | - | - | 2.15x | - | - | 236.02 | 25232.00 | 24.64 | - |
| suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` | release | node-jspi | 373.32 | 370.63 | 388.74 | 391.44 | - | - | - | 2.81x | - | - | 224.32 | 84036.00 | 82.07 | - |
| suite-std | serde_schema_formats_canonical | `rust-native` | release | native | 88.54 | 87.31 | 88.95 | 89.03 | - | - | - | - | - | - | 23.86 | 4472.00 | 4.37 | - |
| suite-std | serde_schema_formats_canonical | `rust-wasm32-wasip2` | release | wasmtime | 132.82 | 130.04 | 133.73 | 133.86 | - | - | - | - | - | - | 22.27 | 26924.00 | 26.29 | - |
| suite-std | serde_schema_formats_canonical | `go-native` | release | native | 85.76 | 84.65 | 87.85 | 88.29 | - | - | - | - | - | - | 70.31 | 11192.00 | 10.93 | - |
| suite-std | binary_codecs | `tky-native` | release | native | 64.87 | 63.59 | 66.08 | 66.17 | 2.76x | - | - | 4.16x | - | - | 1935.21 | 3424.00 | 3.34 | 0 |
| suite-std | binary_codecs | `tky-wasm-cm` | release | wasmtime | 77.25 | 75.80 | 80.03 | 80.05 | - | - | - | 4.87x | - | - | 2672.00 | 23092.00 | 22.55 | - |
| suite-std | binary_codecs | `tky-wasm-jspi` | release | node-jspi | 179.04 | 178.52 | 180.06 | 180.13 | - | - | - | 11.28x | - | - | 2405.10 | 80812.00 | 78.92 | - |
| suite-std | binary_codecs | `rust-native` | release | native | 15.61 | 11.56 | 15.67 | 15.67 | - | - | - | - | - | - | 27.17 | 2612.00 | 2.55 | - |
| suite-std | binary_codecs | `rust-wasm32-wasip2` | release | wasmtime | 15.87 | 15.67 | 17.56 | 17.61 | - | - | - | - | - | - | 19.90 | 21644.00 | 21.14 | - |
| suite-std | binary_codecs | `go-native` | release | native | 23.53 | 22.36 | 23.90 | 23.97 | - | - | - | - | - | - | 56.60 | 8840.00 | 8.63 | - |
| suite-std | value_parsers | `tky-native` | release | native | 27.59 | 27.04 | 28.75 | 28.87 | 1.80x | - | - | 1.77x | - | - | 2796.46 | 3544.00 | 3.46 | 0 |
| suite-std | value_parsers | `tky-wasm-cm` | release | wasmtime | 43.69 | 42.75 | 47.78 | 47.79 | - | - | - | 2.24x | - | - | 3012.82 | 23516.00 | 22.96 | - |
| suite-std | value_parsers | `tky-wasm-jspi` | release | node-jspi | 105.32 | 102.59 | 110.26 | 111.22 | - | - | - | 5.39x | - | - | 2472.06 | 88452.00 | 86.38 | - |
| suite-std | value_parsers | `rust-native` | release | native | 15.55 | 12.46 | 15.71 | 15.72 | - | - | - | - | - | - | 37.36 | 3716.00 | 3.63 | - |
| suite-std | value_parsers | `rust-wasm32-wasip2` | release | wasmtime | 19.53 | 19.16 | 19.86 | 19.92 | - | - | - | - | - | - | 28.84 | 22308.00 | 21.79 | - |
| suite-std | value_parsers | `go-native` | release | native | 15.36 | 15.01 | 15.48 | 15.49 | - | - | - | - | - | - | 83.32 | 10672.00 | 10.42 | - |
| suite-std | crypto_compress | `tky-native` | release | native | 27.16 | 25.72 | 30.61 | 31.41 | 0.79x | - | - | 1.42x | - | - | 2805.53 | 8616.00 | 8.41 | 0 |
| suite-std | crypto_compress | `rust-native` | release | native | 19.19 | 18.36 | 22.39 | 22.46 | - | - | - | - | - | - | 34.20 | 17096.00 | 16.70 | - |
| suite-std | crypto_compress | `go-native` | release | native | 34.29 | 32.90 | 35.81 | 35.95 | - | - | - | - | - | - | 111.45 | 44028.00 | 43.00 | - |
| suite-std | sql_sqlite | `tky-native` | release | native | 42.42 | 41.51 | 45.37 | 46.10 | 1.09x | - | - | 1.81x | 0.62x | - | 2505.49 | 6020.00 | 5.88 | 0 |
| suite-std | sql_sqlite | `rust-native` | release | native | 23.46 | 22.99 | 24.01 | 24.15 | - | - | - | - | - | - | 19.21 | 4764.00 | 4.65 | - |
| suite-std | sql_sqlite | `go-native` | release | native | 38.83 | 38.20 | 42.27 | 42.29 | - | - | - | - | - | - | 124.39 | 11224.00 | 10.96 | - |
| suite-std | sql_sqlite | `js-node` | release | node-v8 | 68.54 | 65.36 | 71.18 | 71.57 | - | - | - | - | - | - | - | 60752.00 | 59.33 | - |
| suite-std | wasm_boundary_arena | `tky-native` | release | native | 4.05 | 3.88 | 7.69 | 8.51 | 0.90x | 1.00x | 0.96x | 0.92x | 0.13x | - | 421.32 | 2032.00 | 1.98 | 0 |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | release | wasmtime | 6.23 | 6.05 | 6.70 | 6.78 | - | 0.87x | 1.11x | 1.04x | - | - | 323.48 | 21644.00 | 21.14 | - |
| suite-std | wasm_boundary_arena | `rust-native` | release | native | 4.38 | 3.99 | 4.71 | 4.79 | - | - | - | - | - | - | 13.95 | 2220.00 | 2.17 | - |
| suite-std | wasm_boundary_arena | `rust-wasm32-wasip2` | release | wasmtime | 5.97 | 5.96 | 6.05 | 6.06 | - | - | - | - | - | - | 13.34 | 21336.00 | 20.84 | - |
| suite-std | wasm_boundary_arena | `go-native` | release | native | 4.48 | 4.10 | 4.83 | 4.91 | - | - | - | - | - | - | 46.50 | 2120.00 | 2.07 | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | release | native | 4.06 | 3.99 | 4.48 | 4.59 | - | - | - | - | - | - | 1065.44 | 2132.00 | 2.08 | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | release | wasmtime-gc | 7.18 | 7.07 | 7.27 | 7.29 | - | - | - | - | - | - | 664.71 | 18692.00 | 18.25 | - |
| suite-std | wasm_boundary_arena | `blood-native` | release | native | 4.24 | 4.09 | 4.44 | 4.47 | - | - | - | - | - | - | 493.17 | 1916.00 | 1.87 | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | release | wasmtime-wasip1 | 5.63 | 5.51 | 9.85 | 9.94 | - | - | - | - | - | - | 167.65 | 19852.00 | 19.39 | - |
| suite-std | wasm_boundary_arena | `js-node` | release | node-v8 | 30.69 | 29.90 | 33.11 | 33.32 | - | - | - | - | - | - | - | 64880.00 | 63.36 | - |
| suite-std | collections_core__dev | `tky-native` | dev | native | 149.82 | 148.76 | 151.63 | 151.83 | 7.09x | 3.91x | 5.74x | 2.82x | - | - | 1859.07 | 7588.00 | 7.41 | 0 |
| suite-std | collections_core__dev | `rust-native` | dev | native | 53.20 | 51.50 | 53.83 | 53.87 | - | - | - | - | - | - | 15.87 | 4060.00 | 3.96 | - |
| suite-std | collections_core__dev | `go-native` | dev | native | 21.12 | 20.31 | 21.69 | 21.78 | - | - | - | - | - | - | 58.81 | 7212.00 | 7.04 | - |
| suite-std | collections_core__dev | `moonbit-native` | dev | native | 38.30 | 36.98 | 38.40 | 38.42 | - | - | - | - | - | - | 869.94 | 4200.00 | 4.10 | - |
| suite-std | collections_core__dev | `blood-native` | dev | native | 26.11 | 25.56 | 26.30 | 26.31 | - | - | - | - | - | - | 356.11 | 3216.00 | 3.14 | - |
| suite-std | cli_tgrep | `tky-native` | release | native | 5.94 | 5.65 | 6.87 | 6.91 | - | - | 1.16x | - | - | - | 6365.07 | 9212.00 | 9.00 | 0 |
| suite-std | cli_tgrep | `blood-native` | release | native | 5.10 | 4.22 | 5.41 | 5.41 | - | - | - | - | - | - | - | 7684.00 | 7.50 | - |
| suite-std | cli_tfd | `tky-native` | release | native | 4.78 | 4.59 | 5.02 | 5.08 | - | - | 1.19x | - | - | - | 6692.00 | 5940.00 | 5.80 | 0 |
| suite-std | cli_tfd | `blood-native` | release | native | 4.01 | 3.88 | 4.06 | 4.07 | - | - | - | - | - | - | - | 5028.00 | 4.91 | - |
| suite-std | cli_tdu | `tky-native` | release | native | 4.11 | 4.09 | 4.19 | 4.19 | - | - | 1.05x | - | - | - | 4813.09 | 5336.00 | 5.21 | 0 |
| suite-std | cli_tdu | `blood-native` | release | native | 3.91 | 3.86 | 4.05 | 4.06 | - | - | - | - | - | - | - | 4104.00 | 4.01 | - |
| suite-std | cli_tjq | `tky-native` | release | native | 5.07 | 4.88 | 5.58 | 5.58 | - | - | 1.19x | - | - | - | 7387.10 | 7304.00 | 7.13 | 0 |
| suite-std | cli_tjq | `blood-native` | release | native | 4.27 | 4.12 | 4.49 | 4.51 | - | - | - | - | - | - | - | 5456.00 | 5.33 | - |
| suite-std | cli_tawk | `tky-native` | release | native | 4.02 | 3.98 | 4.09 | 4.10 | - | - | 1.08x | - | - | - | 5548.87 | 5324.00 | 5.20 | 0 |
| suite-std | cli_tawk | `blood-native` | release | native | 3.73 | 3.70 | 3.81 | 3.82 | - | - | - | - | - | - | - | 3784.00 | 3.70 | - |
| suite-ui | pokedex_ui | `tky-native` | release | native | 33.79 | 32.26 | 35.17 | 35.41 | - | - | - | - | - | 0.20x | 5440.15 | 4024.00 | 3.93 | 0 |
| suite-ui | pokedex_ui | `nsh-native` | release | native | 172.48 | 170.97 | 174.41 | 174.46 | - | - | - | - | - | - | 84.80 | 15528.00 | 15.16 | - |
| suite-ui | pokedex_filter | `tky-native` | release | native | 4.84 | 4.77 | 4.87 | 4.88 | - | - | - | 1.24x | - | - | 944.76 | 2292.00 | 2.24 | 0 |
| suite-ui | pokedex_filter | `rust-native` | release | native | 3.90 | 3.87 | 3.92 | 3.92 | - | - | - | - | - | - | 17.19 | 2268.00 | 2.21 | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | release | native | 352.90 | 343.92 | 364.36 | 366.52 | - | - | - | 18.87x | - | - | 4883.78 | 3736.00 | 3.65 | 0 |
| suite-ui | heavy_ui_plot_editor_term | `tky-wasm-cm` | release | wasmtime | 217.82 | 215.10 | 218.26 | 218.26 | - | - | - | - | - | - | 4640.77 | 24712.00 | 24.13 | - |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | release | native | 18.70 | 14.41 | 18.99 | 19.04 | - | - | - | - | - | - | 22.19 | 2404.00 | 2.35 | - |
| suite-ui | media_svg_canvas | `tky-native` | release | native | 145.43 | 143.68 | 148.49 | 148.56 | - | - | - | 6.52x | - | - | 5293.56 | 3996.00 | 3.90 | 0 |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | release | wasmtime | 238.90 | 238.55 | 240.17 | 240.33 | - | - | - | - | - | - | 5538.74 | 24848.00 | 24.27 | - |
| suite-ui | media_svg_canvas | `rust-native` | release | native | 22.29 | 18.19 | 22.99 | 23.10 | - | - | - | - | - | - | 21.15 | 3304.00 | 3.23 | - |
| suite-ui | ui_markup_base_core | `tky-native` | release | native | 138.72 | 135.29 | 142.67 | 143.25 | - | - | - | 5.09x | - | - | 4144.55 | 4292.00 | 4.19 | 0 |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | release | wasmtime | 199.46 | 198.62 | 200.62 | 200.83 | - | - | - | - | - | - | 5064.87 | 25888.00 | 25.28 | - |
| suite-ui | ui_markup_base_core | `rust-native` | release | native | 27.28 | 23.90 | 27.75 | 27.79 | - | - | - | - | - | - | 26.52 | 3688.00 | 3.60 | - |

## Binary & Wasm Artifact Sizes

| Suite | Workload | Target | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Wasm Imports |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 88,400 | 88,384 | - | - | - | - |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 88,469 | - | 27,394 | 30,317 | 25,673 | 42 |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 61,487 | - | 21,095 | 23,268 | 19,890 | 5 |
| suite-core | w1_pure_cpu | `rust-wasm32-wasip2` | 97,113 | - | 32,423 | 35,151 | 29,978 | 32 |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | 20,548 | - | 8,277 | 9,082 | 7,644 | 2 |
| suite-core | w1_pure_cpu | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w1_pure_cpu | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w1_pure_cpu | `moonbit-native` | 320,896 | 186,912 | - | - | - | - |
| suite-core | w1_pure_cpu | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w1_pure_cpu | `js-node` | - | - | - | - | - | - |
| suite-core | w2_adt_memory | `tky-native` | 88,400 | 88,384 | - | - | - | - |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 88,469 | - | 27,394 | 30,317 | 25,673 | 42 |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 61,487 | - | 21,095 | 23,268 | 19,890 | 5 |
| suite-core | w2_adt_memory | `rust-wasm32-wasip2` | 97,113 | - | 32,423 | 35,151 | 29,978 | 32 |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w2_adt_memory | `blood-wasm` | 21,694 | - | 8,718 | 9,593 | 8,009 | 2 |
| suite-core | w2_adt_memory | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w2_adt_memory | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w2_adt_memory | `moonbit-native` | 320,896 | 186,912 | - | - | - | - |
| suite-core | w2_adt_memory | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w2_adt_memory | `js-node` | - | - | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 88,400 | 88,384 | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 88,469 | - | 27,394 | 30,317 | 25,673 | 42 |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 61,487 | - | 21,095 | 23,268 | 19,890 | 5 |
| suite-core | w3_buffer_scan | `rust-wasm32-wasip2` | 97,113 | - | 32,423 | 35,151 | 29,978 | 32 |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | 21,282 | - | 8,628 | 9,467 | 8,005 | 2 |
| suite-core | w3_buffer_scan | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w3_buffer_scan | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w3_buffer_scan | `moonbit-native` | 320,896 | 186,912 | - | - | - | - |
| suite-core | w3_buffer_scan | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w3_buffer_scan | `js-node` | - | - | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 88,400 | 88,384 | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 88,469 | - | 27,394 | 30,317 | 25,673 | 42 |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 61,487 | - | 21,095 | 23,268 | 19,890 | 5 |
| suite-core | w4_effect_handlers | `rust-wasm32-wasip2` | 97,113 | - | 32,423 | 35,151 | 29,978 | 32 |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | 20,637 | - | 8,259 | 9,074 | 7,623 | 2 |
| suite-core | w4_effect_handlers | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w4_effect_handlers | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w4_effect_handlers | `moonbit-native` | 320,896 | 186,912 | - | - | - | - |
| suite-core | w4_effect_handlers | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w4_effect_handlers | `js-node` | - | - | - | - | - | - |
| suite-core | w5_simd_math | `tky-native` | 88,400 | 88,384 | - | - | - | - |
| suite-core | w5_simd_math | `tky-wasm-cm` | 88,469 | - | 27,394 | 30,317 | 25,673 | 42 |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 61,487 | - | 21,095 | 23,268 | 19,890 | 5 |
| suite-core | w5_simd_math | `rust-wasm32-wasip2` | 97,113 | - | 32,423 | 35,151 | 29,978 | 32 |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w5_simd_math | `blood-wasm` | 20,575 | - | 8,319 | 9,134 | 7,684 | 2 |
| suite-core | w5_simd_math | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w5_simd_math | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w5_simd_math | `moonbit-native` | 320,896 | 186,912 | - | - | - | - |
| suite-core | w5_simd_math | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w5_simd_math | `js-node` | - | - | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 104,248 | 97,264 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `rust-native` | 4,738,736 | 388,776 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `go-native` | 2,323,846 | 1,601,720 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 865,952 | 163,568 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | 406,720 | 321,744 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `tky-native` | 104,248 | 97,264 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `rust-native` | 4,738,736 | 388,776 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `go-native` | 2,323,846 | 1,601,720 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 865,952 | 163,568 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `blood-native` | 406,720 | 321,744 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | 86,312 | 86,296 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 85,736 | - | 26,787 | 29,643 | 25,053 | 42 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 67,301 | - | 22,205 | 24,690 | 20,802 | 5 |
| suite-mono | mono_aos_struct_scan | `rust-wasm32-wasip2` | 98,647 | - | 32,599 | 35,393 | 30,075 | 32 |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 8,015 | - | 3,529 | 3,694 | 3,377 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 22,162 | - | 9,021 | 9,894 | 8,403 | 2 |
| suite-mono | mono_aos_struct_scan | `rust-native` | 443,424 | 347,360 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `go-native` | 2,368,443 | 1,527,968 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 319,696 | 186,960 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | 154,768 | 154,760 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 86,312 | 86,296 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 85,736 | - | 26,787 | 29,643 | 25,053 | 42 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 67,301 | - | 22,205 | 24,690 | 20,802 | 5 |
| suite-mono | mono_narrow_array_i8_f32 | `rust-wasm32-wasip2` | 98,647 | - | 32,599 | 35,393 | 30,075 | 32 |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 8,015 | - | 3,529 | 3,694 | 3,377 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 25,734 | - | 9,427 | 10,434 | 8,749 | 2 |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 443,424 | 347,360 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 2,368,443 | 1,527,968 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 319,696 | 186,960 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 154,768 | 154,760 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 86,312 | 86,296 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 85,736 | - | 26,787 | 29,643 | 25,053 | 42 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 67,301 | - | 22,205 | 24,690 | 20,802 | 5 |
| suite-mono | mono_generic_hof_pipeline | `rust-wasm32-wasip2` | 98,647 | - | 32,599 | 35,393 | 30,075 | 32 |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 8,015 | - | 3,529 | 3,694 | 3,377 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 22,646 | - | 9,129 | 10,043 | 8,449 | 2 |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 443,424 | 347,360 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 2,368,443 | 1,527,968 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 319,696 | 186,960 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 154,768 | 154,760 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | - | - | - | - | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 428,320 | 428,304 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `rust-native` | 1,132,392 | 789,344 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `go-native` | 2,397,297 | 1,548,448 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `blood-native` | 487,536 | 487,536 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `tky-native` | 428,320 | 428,304 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `rust-native` | 1,132,392 | 789,344 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `go-native` | 2,397,297 | 1,548,448 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `blood-native` | 487,536 | 487,536 | - | - | - | - |
| suite-parallel | work_stealing_scale | `tky-native` | 428,320 | 428,304 | - | - | - | - |
| suite-parallel | work_stealing_scale | `rust-native` | 1,132,392 | 789,344 | - | - | - | - |
| suite-parallel | work_stealing_scale | `go-native` | 2,397,297 | 1,548,448 | - | - | - | - |
| suite-parallel | work_stealing_scale | `blood-native` | 487,536 | 487,536 | - | - | - | - |
| suite-parallel | rpc_pubsub | `tky-native` | 428,320 | 428,304 | - | - | - | - |
| suite-parallel | rpc_pubsub | `rust-native` | 1,132,392 | 789,344 | - | - | - | - |
| suite-parallel | rpc_pubsub | `go-native` | 2,397,297 | 1,548,448 | - | - | - | - |
| suite-parallel | rpc_pubsub | `js-node` | - | - | - | - | - | - |
| suite-parallel | concurrent_sync_pool | `tky-native` | 343,128 | 343,112 | - | - | - | - |
| suite-parallel | concurrent_sync_pool | `rust-native` | 1,020,664 | 720,520 | - | - | - | - |
| suite-parallel | concurrent_sync_pool | `go-native` | 2,385,256 | 1,540,256 | - | - | - | - |
| suite-parallel | stream_pipeline | `tky-native` | 330,272 | 330,256 | - | - | - | - |
| suite-parallel | stream_pipeline | `rust-native` | 917,632 | 644,248 | - | - | - | - |
| suite-parallel | stream_pipeline | `go-native` | 2,392,472 | 1,544,352 | - | - | - | - |
| suite-parallel | stream_pipeline | `js-node` | - | - | - | - | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | 1,890,312 | 1,890,296 | - | - | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | 2,290,731 | - | 297,282 | 506,320 | 278,042 | 36 |
| suite-parallel | jsonrpc_rpc_dispatch | `rust-native` | 757,296 | 591,888 | - | - | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `go-native` | 3,938,650 | 2,588,832 | - | - | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `js-node` | - | - | - | - | - | - |
| suite-parallel | http_router_event_loop | `tky-native` | 4,740,200 | 4,740,192 | - | - | - | - |
| suite-parallel | http_router_event_loop | `rust-native` | 1,011,192 | 806,232 | - | - | - | - |
| suite-parallel | http_router_event_loop | `go-native` | 6,284,002 | 4,227,335 | - | - | - | - |
| suite-std | std_sort | `tky-native` | 228,328 | 228,312 | - | - | - | - |
| suite-std | std_sort | `tky-wasm-cm` | 195,159 | - | 43,707 | 54,949 | 40,847 | 36 |
| suite-std | std_sort | `tky-wasm-jspi` | 170,288 | - | 40,392 | 51,070 | 37,691 | 3 |
| suite-std | std_sort | `rust-native` | 476,832 | 375,520 | - | - | - | - |
| suite-std | std_sort | `rust-wasm32-wasip2` | 122,292 | - | 38,343 | 42,205 | 35,363 | 30 |
| suite-std | std_sort | `go-native` | 2,430,177 | 1,568,928 | - | - | - | - |
| suite-std | std_sort | `moonbit-native` | 340,744 | 207,392 | - | - | - | - |
| suite-std | std_sort | `moonbit-wasm-gc` | 21,662 | - | 7,569 | 8,314 | 7,123 | - |
| suite-std | std_sort | `blood-native` | 226,720 | 226,712 | - | - | - | - |
| suite-std | std_sort | `blood-wasm` | 96,194 | - | 34,436 | 38,580 | 31,764 | 2 |
| suite-std | std_sort | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core | `tky-native` | 522,008 | 521,992 | - | - | - | - |
| suite-std | collections_core | `tky-wasm-cm` | 592,056 | - | 107,022 | 146,278 | 99,842 | 36 |
| suite-std | collections_core | `tky-wasm-jspi` | 418,817 | - | 92,375 | 121,037 | 86,297 | 3 |
| suite-std | collections_core | `rust-native` | 491,952 | 382,416 | - | - | - | - |
| suite-std | collections_core | `rust-wasm32-wasip2` | 122,426 | - | 37,966 | 41,682 | 35,183 | 32 |
| suite-std | collections_core | `go-native` | 2,409,761 | 1,556,640 | - | - | - | - |
| suite-std | collections_core | `moonbit-native` | 364,112 | 227,888 | - | - | - | - |
| suite-std | collections_core | `moonbit-wasm-gc` | 33,391 | - | 13,086 | 14,319 | 12,298 | - |
| suite-std | collections_core | `blood-native` | 200,968 | 200,960 | - | - | - | - |
| suite-std | collections_core | `blood-wasm` | 78,570 | - | 27,392 | 30,720 | 25,374 | 2 |
| suite-std | collections_core | `js-node` | - | - | - | - | - | - |
| suite-std | graph_algo | `tky-native` | 443,264 | 443,248 | - | - | - | - |
| suite-std | graph_algo | `tky-wasm-cm` | 571,285 | - | 98,109 | 141,268 | 91,787 | 36 |
| suite-std | graph_algo | `tky-wasm-jspi` | 560,106 | - | 93,255 | 137,996 | 87,570 | 3 |
| suite-std | graph_algo | `rust-native` | 559,928 | 442,240 | - | - | - | - |
| suite-std | graph_algo | `rust-wasm32-wasip2` | 185,002 | - | 54,757 | 62,337 | 50,679 | 30 |
| suite-std | graph_algo | `go-native` | 2,490,842 | 1,609,888 | - | - | - | - |
| suite-std | graph_algo | `moonbit-native` | 373,704 | 236,064 | - | - | - | - |
| suite-std | graph_algo | `moonbit-wasm-gc` | 39,536 | - | 13,837 | 15,468 | 13,083 | - |
| suite-std | graph_algo | `js-node` | - | - | - | - | - | - |
| suite-std | math_stats_spatial | `tky-native` | 257,552 | 257,536 | - | - | - | - |
| suite-std | math_stats_spatial | `tky-wasm-cm` | 245,869 | - | 51,979 | 60,551 | 47,762 | 36 |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | 169,164 | - | 48,020 | 55,252 | 44,026 | 3 |
| suite-std | math_stats_spatial | `rust-native` | 473,360 | 374,784 | - | - | - | - |
| suite-std | math_stats_spatial | `rust-wasm32-wasip2` | 111,234 | - | 35,389 | 38,629 | 32,690 | 30 |
| suite-std | math_stats_spatial | `go-native` | 2,428,633 | 1,560,736 | - | - | - | - |
| suite-std | math_stats_spatial | `moonbit-native` | 340,536 | 207,392 | - | - | - | - |
| suite-std | math_stats_spatial | `moonbit-wasm-gc` | 18,038 | - | 7,401 | 7,946 | 7,037 | - |
| suite-std | math_stats_spatial | `js-node` | - | - | - | - | - | - |
| suite-std | cred_i18n_obs | `tky-native` | 4,505,768 | 4,505,760 | - | - | - | - |
| suite-std | cred_i18n_obs | `tky-wasm-jspi` | 1,662,469 | - | 266,964 | 421,511 | 246,881 | 4 |
| suite-std | cred_i18n_obs | `rust-native` | 1,334,512 | 1,068,288 | - | - | - | - |
| suite-std | cred_i18n_obs | `rust-wasm32-wasip2` | 776,509 | - | 227,144 | 268,357 | 213,159 | 32 |
| suite-std | cred_i18n_obs | `go-native` | 5,863,949 | 3,911,943 | - | - | - | - |
| suite-std | cred_i18n_obs | `js-node` | - | - | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 566,312 | 566,296 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 579,805 | - | 128,423 | 159,241 | 120,591 | 36 |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 551,530 | - | 127,300 | 158,106 | 119,299 | 3 |
| suite-std | text_unicode_glob_regex | `rust-native` | 3,090,024 | 2,377,200 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `rust-wasm32-wasip2` | 1,713,916 | - | 375,543 | 507,017 | 351,222 | 32 |
| suite-std | text_unicode_glob_regex | `go-native` | 3,109,860 | 2,101,408 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `js-node` | - | - | - | - | - | - |
| suite-std | parser_highlight | `tky-native` | 23,563,520 | 23,563,512 | - | - | - | - |
| suite-std | parser_highlight | `rust-native` | 2,247,624 | 1,935,968 | - | - | - | - |
| suite-std | serde_schema_formats | `tky-native` | 1,284,992 | 1,284,976 | - | - | - | - |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 1,493,961 | - | 261,906 | 373,312 | 246,096 | 42 |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 1,400,188 | - | 257,256 | 369,331 | 240,933 | 5 |
| suite-std | serde_schema_formats | `rust-native` | 3,889,000 | 2,943,216 | - | - | - | - |
| suite-std | serde_schema_formats | `rust-wasm32-wasip2` | 2,267,407 | - | 486,892 | 660,154 | 456,332 | 32 |
| suite-std | serde_schema_formats | `go-native` | 5,517,914 | 3,698,848 | - | - | - | - |
| suite-std | serde_schema_formats_canonical | `tky-native` | 1,284,992 | 1,284,976 | - | - | - | - |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | 1,493,961 | - | 261,906 | 373,312 | 246,096 | 42 |
| suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` | 1,400,198 | - | 257,258 | 369,335 | 241,074 | 5 |
| suite-std | serde_schema_formats_canonical | `rust-native` | 3,883,080 | 2,940,824 | - | - | - | - |
| suite-std | serde_schema_formats_canonical | `rust-wasm32-wasip2` | 2,268,326 | - | 487,607 | 660,142 | 457,124 | 32 |
| suite-std | serde_schema_formats_canonical | `go-native` | 5,517,914 | 3,698,848 | - | - | - | - |
| suite-std | binary_codecs | `tky-native` | 877,024 | 877,008 | - | - | - | - |
| suite-std | binary_codecs | `tky-wasm-cm` | 879,221 | - | 168,554 | 213,507 | 158,372 | 36 |
| suite-std | binary_codecs | `tky-wasm-jspi` | 765,840 | - | 167,985 | 209,090 | 156,928 | 3 |
| suite-std | binary_codecs | `rust-native` | 811,872 | 656,152 | - | - | - | - |
| suite-std | binary_codecs | `rust-wasm32-wasip2` | 390,949 | - | 122,992 | 139,823 | 116,208 | 32 |
| suite-std | binary_codecs | `go-native` | 3,350,161 | 2,183,328 | - | - | - | - |
| suite-std | value_parsers | `tky-native` | 917,080 | 917,064 | - | - | - | - |
| suite-std | value_parsers | `tky-wasm-cm` | 944,503 | - | 188,225 | 237,517 | 176,738 | 36 |
| suite-std | value_parsers | `tky-wasm-jspi` | 834,790 | - | 186,975 | 228,631 | 174,466 | 3 |
| suite-std | value_parsers | `rust-native` | 1,284,560 | 1,073,008 | - | - | - | - |
| suite-std | value_parsers | `rust-wasm32-wasip2` | 819,280 | - | 247,767 | 291,186 | 231,239 | 32 |
| suite-std | value_parsers | `go-native` | 4,464,770 | 2,969,863 | - | - | - | - |
| suite-std | crypto_compress | `tky-native` | 5,206,760 | 5,206,752 | - | - | - | - |
| suite-std | crypto_compress | `rust-native` | 5,627,896 | 5,160,888 | - | - | - | - |
| suite-std | crypto_compress | `go-native` | 7,927,815 | 5,447,943 | - | - | - | - |
| suite-std | sql_sqlite | `tky-native` | 3,198,168 | 3,198,160 | - | - | - | - |
| suite-std | sql_sqlite | `rust-native` | 2,430,744 | 2,216,112 | - | - | - | - |
| suite-std | sql_sqlite | `go-native` | 10,339,903 | 6,709,511 | - | - | - | - |
| suite-std | sql_sqlite | `js-node` | - | - | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-native` | 45,552 | 45,536 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 39,291 | - | 13,595 | 14,321 | 12,749 | 36 |
| suite-std | wasm_boundary_arena | `rust-native` | 431,280 | 337,752 | - | - | - | - |
| suite-std | wasm_boundary_arena | `rust-wasm32-wasip2` | 78,942 | - | 25,675 | 28,079 | 23,613 | 30 |
| suite-std | wasm_boundary_arena | `go-native` | 2,355,081 | 1,519,776 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | 310,360 | 178,720 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 740 | - | 497 | 501 | 456 | - |
| suite-std | wasm_boundary_arena | `blood-native` | 135,424 | 135,416 | - | - | - | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | 21,427 | - | 8,521 | 9,340 | 7,858 | 2 |
| suite-std | wasm_boundary_arena | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core__dev | `tky-native` | 1,112,560 | 1,089,776 | - | - | - | - |
| suite-std | collections_core__dev | `rust-native` | 6,126,640 | 579,864 | - | - | - | - |
| suite-std | collections_core__dev | `go-native` | 2,352,669 | 1,622,168 | - | - | - | - |
| suite-std | collections_core__dev | `moonbit-native` | 1,159,672 | 217,456 | - | - | - | - |
| suite-std | collections_core__dev | `blood-native` | 535,640 | 405,840 | - | - | - | - |
| suite-std | cli_tgrep | `tky-native` | 4,621,216 | 4,621,208 | - | - | - | - |
| suite-std | cli_tgrep | `blood-native` | 4,451,248 | 4,451,248 | - | - | - | - |
| suite-std | cli_tfd | `tky-native` | 2,293,072 | 2,293,056 | - | - | - | - |
| suite-std | cli_tfd | `blood-native` | 1,801,160 | 1,801,160 | - | - | - | - |
| suite-std | cli_tdu | `tky-native` | 1,939,488 | 1,939,472 | - | - | - | - |
| suite-std | cli_tdu | `blood-native` | 1,469,432 | 1,469,432 | - | - | - | - |
| suite-std | cli_tjq | `tky-native` | 3,422,784 | 3,422,768 | - | - | - | - |
| suite-std | cli_tjq | `blood-native` | 3,533,512 | 3,533,512 | - | - | - | - |
| suite-std | cli_tawk | `tky-native` | 2,694,752 | 2,694,736 | - | - | - | - |
| suite-std | cli_tawk | `blood-native` | 1,489,752 | 1,489,752 | - | - | - | - |
| suite-ui | pokedex_ui | `tky-native` | 1,631,552 | 1,631,536 | - | - | - | - |
| suite-ui | pokedex_ui | `nsh-native` | 23,302,816 | 18,216,672 | - | - | - | - |
| suite-ui | pokedex_filter | `tky-native` | 120,232 | 120,216 | - | - | - | - |
| suite-ui | pokedex_filter | `rust-native` | 564,928 | 446,944 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 1,167,968 | 1,167,952 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-wasm-cm` | 1,261,656 | - | 222,709 | 301,072 | 207,325 | 36 |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 618,944 | 492,904 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-native` | 1,106,904 | 1,106,888 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 1,235,295 | - | 199,992 | 288,672 | 185,339 | 36 |
| suite-ui | media_svg_canvas | `rust-native` | 792,744 | 647,736 | - | - | - | - |
| suite-ui | ui_markup_base_core | `tky-native` | 1,563,192 | 1,563,176 | - | - | - | - |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | 1,645,970 | - | 279,555 | 417,225 | 260,307 | 36 |
| suite-ui | ui_markup_base_core | `rust-native` | 1,064,168 | 894,584 | - | - | - | - |

## Parallel Scaling (1 / 2 / 4 / 8 Threads)

| Suite | Workload | Target | 1T ms | 2T ms | 4T ms | 8T ms | Speedup 8T | Break? |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 15.28 | 8.33 | 4.92 | 3.37 | 4.53x | no |
| suite-parallel | work_stealing_scale | `rust-native` | 14.96 | 8.25 | 4.86 | 3.32 | 4.51x | no |
| suite-parallel | work_stealing_scale | `go-native` | 16.98 | 9.39 | 5.57 | 3.69 | 4.60x | no |
| suite-parallel | work_stealing_scale | `blood-native` | 14.89 | 8.20 | 4.89 | 3.29 | 4.53x | no |

## Unresolved P0 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 36.02x | CRITICAL >=10x size_raw regression (36.022x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 21.32x | CRITICAL >=10x size_gzip regression (21.32x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.20x | CRITICAL >=10x size_brotli regression (19.202x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 25.04x | CRITICAL >=10x size_raw regression (25.035x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.36x | CRITICAL >=10x size_gzip regression (16.363x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.88x | CRITICAL >=10x size_brotli regression (14.877x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 36.02x | CRITICAL >=10x size_raw regression (36.022x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 21.32x | CRITICAL >=10x size_gzip regression (21.32x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.20x | CRITICAL >=10x size_brotli regression (19.202x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 25.04x | CRITICAL >=10x size_raw regression (25.035x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.36x | CRITICAL >=10x size_gzip regression (16.363x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.88x | CRITICAL >=10x size_brotli regression (14.877x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 36.02x | CRITICAL >=10x size_raw regression (36.022x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 21.32x | CRITICAL >=10x size_gzip regression (21.32x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.20x | CRITICAL >=10x size_brotli regression (19.202x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 25.04x | CRITICAL >=10x size_raw regression (25.035x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.36x | CRITICAL >=10x size_gzip regression (16.363x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.88x | CRITICAL >=10x size_brotli regression (14.877x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 36.02x | CRITICAL >=10x size_raw regression (36.022x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 21.32x | CRITICAL >=10x size_gzip regression (21.32x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.20x | CRITICAL >=10x size_brotli regression (19.202x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 7.41x | P0 >=5x speed regression (7.406x vs rust-wasm32-wasip2) |
| P0 CRITICAL >=10x | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 10.18x | CRITICAL >=10x speed regression (10.176x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 25.04x | CRITICAL >=10x size_raw regression (25.035x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.36x | CRITICAL >=10x size_gzip regression (16.363x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.88x | CRITICAL >=10x size_brotli regression (14.877x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 10.56x | CRITICAL >=10x speed regression (10.556x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 36.02x | CRITICAL >=10x size_raw regression (36.022x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 21.32x | CRITICAL >=10x size_gzip regression (21.32x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.20x | CRITICAL >=10x size_brotli regression (19.202x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 5.00x | P0 >=5x speed regression (5.002x vs rust-wasm32-wasip2) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.83x | P0 >=5x speed regression (5.826x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 25.04x | CRITICAL >=10x size_raw regression (25.035x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.36x | CRITICAL >=10x size_gzip regression (16.363x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.88x | CRITICAL >=10x size_brotli regression (14.877x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 6.00x | P0 >=5x speed regression (5.995x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.70x | CRITICAL >=10x size_raw regression (10.697x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.03x | P0 >=5x size_gzip regression (8.025x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.42x | P0 >=5x size_brotli regression (7.419x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.40x | P0 >=5x size_raw regression (8.397x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.68x | P0 >=5x size_gzip regression (6.684x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.16x | P0 >=5x size_brotli regression (6.16x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.70x | CRITICAL >=10x size_raw regression (10.697x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.03x | P0 >=5x size_gzip regression (8.025x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.42x | P0 >=5x size_brotli regression (7.419x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.40x | P0 >=5x size_raw regression (8.397x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.68x | P0 >=5x size_gzip regression (6.684x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.16x | P0 >=5x size_brotli regression (6.16x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.70x | CRITICAL >=10x size_raw regression (10.697x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.03x | P0 >=5x size_gzip regression (8.025x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.42x | P0 >=5x size_brotli regression (7.419x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.40x | P0 >=5x size_raw regression (8.397x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.68x | P0 >=5x size_gzip regression (6.684x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.16x | P0 >=5x size_brotli regression (6.16x vs moonbit-wasm-gc) |
| P0 | speed | suite-parallel | rpc_pubsub | `tky-native` vs `rust-native` | 9.49x | P0 >=5x speed regression (9.49x vs rust-native) |
| P0 CRITICAL >=10x | speed | suite-parallel | rpc_pubsub | `tky-native` vs `go-native` | 13.85x | CRITICAL >=10x speed regression (13.845x vs go-native) |
| P0 | speed | suite-parallel | concurrent_sync_pool | `tky-native` vs `rust-native` | 5.31x | P0 >=5x speed regression (5.313x vs rust-native) |
| P0 | speed | suite-parallel | concurrent_sync_pool | `tky-native` vs `go-native` | 5.75x | P0 >=5x speed regression (5.754x vs go-native) |
| P0 CRITICAL >=10x | speed | suite-parallel | jsonrpc_rpc_dispatch | `tky-native` vs `rust-native` | 15.56x | CRITICAL >=10x speed regression (15.557x vs rust-native) |
| P0 | speed | suite-parallel | jsonrpc_rpc_dispatch | `tky-native` vs `go-native` | 8.53x | P0 >=5x speed regression (8.532x vs go-native) |
| P0 | speed | suite-parallel | http_router_event_loop | `tky-native` vs `rust-native` | 5.12x | P0 >=5x speed regression (5.121x vs rust-native) |
| P0 | size_stripped | suite-parallel | http_router_event_loop | `tky-native` vs `rust-native` | 5.88x | P0 >=5x size_stripped regression (5.879x vs rust-native) |
| P0 | speed | suite-parallel | http_router_event_loop | `tky-native` vs `go-native` | 5.23x | P0 >=5x speed regression (5.23x vs go-native) |
| P0 | size_raw | suite-std | std_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.01x | P0 >=5x size_raw regression (9.009x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | std_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.61x | P0 >=5x size_gzip regression (6.609x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | std_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.74x | P0 >=5x size_brotli regression (5.735x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | std_sort | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 7.26x | P0 >=5x speed regression (7.263x vs rust-wasm32-wasip2) |
| P0 | size_raw | suite-std | std_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.86x | P0 >=5x size_raw regression (7.861x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | std_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.14x | P0 >=5x size_gzip regression (6.143x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | std_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.29x | P0 >=5x size_brotli regression (5.291x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | std_sort | `tky-wasm-jspi` vs `blood-wasm` | 5.29x | P0 >=5x speed regression (5.292x vs blood-wasm) |
| P0 | speed | suite-std | collections_core | `tky-native` vs `rust-native` | 7.12x | P0 >=5x speed regression (7.116x vs rust-native) |
| P0 | speed | suite-std | collections_core | `tky-native` vs `go-native` | 7.05x | P0 >=5x speed regression (7.051x vs go-native) |
| P0 CRITICAL >=10x | speed | suite-std | collections_core | `tky-native` vs `blood-native` | 10.74x | CRITICAL >=10x speed regression (10.741x vs blood-native) |
| P0 | speed | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 7.89x | P0 >=5x speed regression (7.894x vs rust-wasm32-wasip2) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 17.73x | CRITICAL >=10x size_raw regression (17.731x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.22x | CRITICAL >=10x size_gzip regression (10.216x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.12x | P0 >=5x size_brotli regression (8.119x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 9.38x | P0 >=5x speed regression (9.375x vs blood-wasm) |
| P0 | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 7.54x | P0 >=5x size_raw regression (7.535x vs blood-wasm) |
| P0 CRITICAL >=10x | speed | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 16.10x | CRITICAL >=10x speed regression (16.1x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.55x | P0 >=5x speed regression (8.553x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 12.54x | CRITICAL >=10x size_raw regression (12.543x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.45x | P0 >=5x size_gzip regression (8.453x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.02x | P0 >=5x size_brotli regression (7.017x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 19.12x | CRITICAL >=10x speed regression (19.122x vs blood-wasm) |
| P0 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 5.33x | P0 >=5x size_raw regression (5.33x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 14.45x | CRITICAL >=10x size_raw regression (14.45x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.13x | P0 >=5x size_gzip regression (9.133x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.02x | P0 >=5x size_brotli regression (7.016x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-std | graph_algo | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 10.69x | CRITICAL >=10x speed regression (10.688x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.47x | P0 >=5x speed regression (7.473x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.17x | CRITICAL >=10x size_raw regression (14.167x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.92x | P0 >=5x size_gzip regression (8.921x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.69x | P0 >=5x size_brotli regression (6.693x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | math_stats_spatial | `tky-native` vs `go-native` | 5.01x | P0 >=5x speed regression (5.009x vs go-native) |
| P0 | speed | suite-std | math_stats_spatial | `tky-native` vs `moonbit-native` | 5.62x | P0 >=5x speed regression (5.618x vs moonbit-native) |
| P0 | speed | suite-std | math_stats_spatial | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 5.11x | P0 >=5x speed regression (5.109x vs rust-wasm32-wasip2) |
| P0 CRITICAL >=10x | size_raw | suite-std | math_stats_spatial | `tky-wasm-cm` vs `moonbit-wasm-gc` | 13.63x | CRITICAL >=10x size_raw regression (13.631x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | math_stats_spatial | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.62x | P0 >=5x size_gzip regression (7.62x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | math_stats_spatial | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.79x | P0 >=5x size_brotli regression (6.787x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 10.48x | CRITICAL >=10x speed regression (10.484x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.79x | P0 >=5x speed regression (8.785x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 9.38x | P0 >=5x size_raw regression (9.378x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.95x | P0 >=5x size_gzip regression (6.953x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.26x | P0 >=5x size_brotli regression (6.256x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | cred_i18n_obs | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 9.16x | P0 >=5x speed regression (9.157x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | text_unicode_glob_regex | `tky-native` vs `rust-native` | 7.57x | P0 >=5x speed regression (7.57x vs rust-native) |
| P0 | speed | suite-std | text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 9.46x | P0 >=5x speed regression (9.46x vs rust-wasm32-wasip2) |
| P0 CRITICAL >=10x | size_raw | suite-std | parser_highlight | `tky-native` vs `rust-native` | 10.48x | CRITICAL >=10x size_raw regression (10.484x vs rust-native) |
| P0 CRITICAL >=10x | size_stripped | suite-std | parser_highlight | `tky-native` vs `rust-native` | 12.17x | CRITICAL >=10x size_stripped regression (12.171x vs rust-native) |
| P0 CRITICAL >=10x | speed | suite-std | binary_codecs | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 11.28x | CRITICAL >=10x speed regression (11.282x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | value_parsers | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 5.39x | P0 >=5x speed regression (5.393x vs rust-wasm32-wasip2) |
| P0 CRITICAL >=10x | size_raw | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 53.10x | CRITICAL >=10x size_raw regression (53.096x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 28.59x | CRITICAL >=10x size_gzip regression (28.585x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 27.96x | CRITICAL >=10x size_brotli regression (27.958x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core__dev | `tky-native` vs `go-native` | 7.09x | P0 >=5x speed regression (7.094x vs go-native) |
| P0 | size_stripped | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 5.01x | P0 >=5x size_stripped regression (5.011x vs moonbit-native) |
| P0 | speed | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 5.74x | P0 >=5x speed regression (5.738x vs blood-native) |
| P0 CRITICAL >=10x | speed | suite-ui | heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | 18.87x | CRITICAL >=10x speed regression (18.872x vs rust-native) |
| P0 | speed | suite-ui | media_svg_canvas | `tky-native` vs `rust-native` | 6.52x | P0 >=5x speed regression (6.524x vs rust-native) |
| P0 | speed | suite-ui | ui_markup_base_core | `tky-native` vs `rust-native` | 5.09x | P0 >=5x speed regression (5.085x vs rust-native) |

## Unresolved P1 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 4.31x | P1 2x-5x size_raw gap (4.305x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.34x | P1 2x-5x size_gzip gap (3.338x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.36x | P1 2x-5x size_brotli gap (3.359x vs blood-wasm) |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.99x | P1 2x-5x size_raw gap (2.992x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.56x | P1 2x-5x size_gzip gap (2.562x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.60x | P1 2x-5x size_brotli gap (2.602x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 4.08x | P1 2x-5x size_raw gap (4.078x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.16x | P1 2x-5x size_gzip gap (3.16x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.21x | P1 2x-5x size_brotli gap (3.206x vs blood-wasm) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.98x | P1 2x-5x speed gap (2.983x vs rust-wasm32-wasip2) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 2.90x | P1 2x-5x speed gap (2.901x vs moonbit-wasm-gc) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.73x | P1 2x-5x speed gap (2.734x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.83x | P1 2x-5x size_raw gap (2.834x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.43x | P1 2x-5x size_gzip gap (2.426x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.48x | P1 2x-5x size_brotli gap (2.483x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 4.16x | P1 2x-5x size_raw gap (4.157x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.20x | P1 2x-5x size_gzip gap (3.202x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.21x | P1 2x-5x size_brotli gap (3.207x vs blood-wasm) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.30x | P1 2x-5x speed gap (3.303x vs rust-wasm32-wasip2) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.29x | P1 2x-5x speed gap (3.291x vs moonbit-wasm-gc) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.61x | P1 2x-5x speed gap (2.614x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.89x | P1 2x-5x size_raw gap (2.889x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.46x | P1 2x-5x size_gzip gap (2.458x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.49x | P1 2x-5x size_brotli gap (2.485x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 4.29x | P1 2x-5x size_raw gap (4.287x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.34x | P1 2x-5x size_gzip gap (3.341x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.37x | P1 2x-5x size_brotli gap (3.368x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.98x | P1 2x-5x size_raw gap (2.979x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.56x | P1 2x-5x size_gzip gap (2.564x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.61x | P1 2x-5x size_brotli gap (2.609x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 4.30x | P1 2x-5x size_raw gap (4.3x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.32x | P1 2x-5x size_gzip gap (3.319x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.34x | P1 2x-5x size_brotli gap (3.341x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.99x | P1 2x-5x size_raw gap (2.988x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.55x | P1 2x-5x size_gzip gap (2.547x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.59x | P1 2x-5x size_brotli gap (2.588x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.87x | P1 2x-5x size_raw gap (3.869x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.00x | P1 2x-5x size_gzip gap (2.996x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 2.98x | P1 2x-5x size_brotli gap (2.981x vs blood-wasm) |
| P1 | speed | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.61x | P1 2x-5x speed gap (3.609x vs rust-wasm32-wasip2) |
| P1 | speed | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.40x | P1 2x-5x speed gap (3.395x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.04x | P1 2x-5x size_raw gap (3.037x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.50x | P1 2x-5x size_gzip gap (2.495x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.48x | P1 2x-5x size_brotli gap (2.476x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 3.33x | P1 2x-5x size_raw gap (3.332x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.84x | P1 2x-5x size_gzip gap (2.841x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.86x | P1 2x-5x size_brotli gap (2.864x vs blood-wasm) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.31x | P1 2x-5x speed gap (2.307x vs rust-wasm32-wasip2) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.95x | P1 2x-5x speed gap (2.948x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.62x | P1 2x-5x size_raw gap (2.615x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.37x | P1 2x-5x size_gzip gap (2.366x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.38x | P1 2x-5x size_brotli gap (2.378x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 3.79x | P1 2x-5x size_raw gap (3.786x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.95x | P1 2x-5x size_gzip gap (2.952x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.97x | P1 2x-5x size_brotli gap (2.965x vs blood-wasm) |
| P1 | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 4.34x | P1 2x-5x speed gap (4.341x vs rust-wasm32-wasip2) |
| P1 | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 4.15x | P1 2x-5x speed gap (4.152x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.97x | P1 2x-5x size_raw gap (2.972x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.46x | P1 2x-5x size_gzip gap (2.458x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.46x | P1 2x-5x size_brotli gap (2.462x vs blood-wasm) |
| P1 | speed | suite-parallel | stream_pipeline | `tky-native` vs `rust-native` | 4.72x | P1 2x-5x speed gap (4.723x vs rust-native) |
| P1 | speed | suite-parallel | stream_pipeline | `tky-native` vs `go-native` | 3.23x | P1 2x-5x speed gap (3.226x vs go-native) |
| P1 | size_raw | suite-parallel | jsonrpc_rpc_dispatch | `tky-native` vs `rust-native` | 2.50x | P1 2x-5x size_raw gap (2.496x vs rust-native) |
| P1 | size_stripped | suite-parallel | jsonrpc_rpc_dispatch | `tky-native` vs `rust-native` | 3.19x | P1 2x-5x size_stripped gap (3.194x vs rust-native) |
| P1 | size_raw | suite-parallel | http_router_event_loop | `tky-native` vs `rust-native` | 4.69x | P1 2x-5x size_raw gap (4.688x vs rust-native) |
| P1 | speed | suite-std | std_sort | `tky-native` vs `rust-native` | 2.40x | P1 2x-5x speed gap (2.403x vs rust-native) |
| P1 | speed | suite-std | std_sort | `tky-native` vs `blood-native` | 2.04x | P1 2x-5x speed gap (2.042x vs blood-native) |
| P1 | speed | suite-std | std_sort | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.60x | P1 2x-5x speed gap (2.595x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-std | std_sort | `tky-wasm-cm` vs `blood-wasm` | 2.03x | P1 2x-5x size_raw gap (2.029x vs blood-wasm) |
| P1 | speed | suite-std | std_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 2.68x | P1 2x-5x speed gap (2.675x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | collections_core | `tky-native` vs `moonbit-native` | 4.16x | P1 2x-5x speed gap (4.155x vs moonbit-native) |
| P1 | size_stripped | suite-std | collections_core | `tky-native` vs `moonbit-native` | 2.29x | P1 2x-5x size_stripped gap (2.291x vs moonbit-native) |
| P1 | size_raw | suite-std | collections_core | `tky-native` vs `blood-native` | 2.60x | P1 2x-5x size_raw gap (2.597x vs blood-native) |
| P1 | size_stripped | suite-std | collections_core | `tky-native` vs `blood-native` | 2.60x | P1 2x-5x size_stripped gap (2.597x vs blood-native) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 4.84x | P1 2x-5x size_raw gap (4.836x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 3.51x | P1 2x-5x size_gzip gap (3.509x vs rust-wasm32-wasip2) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.84x | P1 2x-5x size_brotli gap (2.838x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 4.19x | P1 2x-5x speed gap (4.194x vs moonbit-wasm-gc) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 4.76x | P1 2x-5x size_gzip gap (4.762x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 3.94x | P1 2x-5x size_brotli gap (3.935x vs blood-wasm) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.42x | P1 2x-5x size_raw gap (3.421x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.90x | P1 2x-5x size_gzip gap (2.904x vs rust-wasm32-wasip2) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.45x | P1 2x-5x size_brotli gap (2.453x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 3.94x | P1 2x-5x size_gzip gap (3.94x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 3.40x | P1 2x-5x size_brotli gap (3.401x vs blood-wasm) |
| P1 | speed | suite-std | graph_algo | `tky-native` vs `rust-native` | 2.95x | P1 2x-5x speed gap (2.953x vs rust-native) |
| P1 | speed | suite-std | graph_algo | `tky-native` vs `go-native` | 3.48x | P1 2x-5x speed gap (3.48x vs go-native) |
| P1 | speed | suite-std | graph_algo | `tky-native` vs `moonbit-native` | 3.22x | P1 2x-5x speed gap (3.217x vs moonbit-native) |
| P1 | speed | suite-std | graph_algo | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 4.89x | P1 2x-5x speed gap (4.887x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-std | graph_algo | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 3.09x | P1 2x-5x size_raw gap (3.088x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | graph_algo | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.27x | P1 2x-5x size_gzip gap (2.266x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 3.42x | P1 2x-5x speed gap (3.417x vs moonbit-wasm-gc) |
| P1 | size_raw | suite-std | graph_algo | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.03x | P1 2x-5x size_raw gap (3.028x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | graph_algo | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.21x | P1 2x-5x size_gzip gap (2.214x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | math_stats_spatial | `tky-native` vs `rust-native` | 3.76x | P1 2x-5x speed gap (3.76x vs rust-native) |
| P1 | size_raw | suite-std | math_stats_spatial | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.21x | P1 2x-5x size_raw gap (2.21x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | math_stats_spatial | `tky-wasm-cm` vs `moonbit-wasm-gc` | 4.28x | P1 2x-5x speed gap (4.281x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | cred_i18n_obs | `tky-native` vs `rust-native` | 3.48x | P1 2x-5x speed gap (3.479x vs rust-native) |
| P1 | size_raw | suite-std | cred_i18n_obs | `tky-native` vs `rust-native` | 3.38x | P1 2x-5x size_raw gap (3.376x vs rust-native) |
| P1 | size_stripped | suite-std | cred_i18n_obs | `tky-native` vs `rust-native` | 4.22x | P1 2x-5x size_stripped gap (4.218x vs rust-native) |
| P1 | speed | suite-std | cred_i18n_obs | `tky-native` vs `go-native` | 3.25x | P1 2x-5x speed gap (3.254x vs go-native) |
| P1 | size_raw | suite-std | cred_i18n_obs | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.14x | P1 2x-5x size_raw gap (2.141x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | text_unicode_glob_regex | `tky-native` vs `go-native` | 3.48x | P1 2x-5x speed gap (3.483x vs go-native) |
| P1 | speed | suite-std | text_unicode_glob_regex | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 3.69x | P1 2x-5x speed gap (3.685x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | parser_highlight | `tky-native` vs `rust-native` | 3.63x | P1 2x-5x speed gap (3.629x vs rust-native) |
| P1 | speed | suite-std | serde_schema_formats | `tky-native` vs `rust-native` | 2.09x | P1 2x-5x speed gap (2.086x vs rust-native) |
| P1 | speed | suite-std | serde_schema_formats | `tky-native` vs `go-native` | 2.22x | P1 2x-5x speed gap (2.219x vs go-native) |
| P1 | speed | suite-std | serde_schema_formats | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.13x | P1 2x-5x speed gap (2.135x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | serde_schema_formats | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.78x | P1 2x-5x speed gap (2.777x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | serde_schema_formats_canonical | `tky-native` vs `rust-native` | 2.11x | P1 2x-5x speed gap (2.105x vs rust-native) |
| P1 | speed | suite-std | serde_schema_formats_canonical | `tky-native` vs `go-native` | 2.17x | P1 2x-5x speed gap (2.173x vs go-native) |
| P1 | speed | suite-std | serde_schema_formats_canonical | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.15x | P1 2x-5x speed gap (2.147x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.81x | P1 2x-5x speed gap (2.811x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | binary_codecs | `tky-native` vs `rust-native` | 4.16x | P1 2x-5x speed gap (4.156x vs rust-native) |
| P1 | speed | suite-std | binary_codecs | `tky-native` vs `go-native` | 2.76x | P1 2x-5x speed gap (2.757x vs go-native) |
| P1 | speed | suite-std | binary_codecs | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 4.87x | P1 2x-5x speed gap (4.868x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-std | binary_codecs | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.25x | P1 2x-5x size_raw gap (2.249x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | value_parsers | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.24x | P1 2x-5x speed gap (2.237x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `rust-native` | 2.82x | P1 2x-5x speed gap (2.816x vs rust-native) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 3.91x | P1 2x-5x speed gap (3.912x vs moonbit-native) |
| P1 | size_raw | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 2.08x | P1 2x-5x size_raw gap (2.077x vs blood-native) |
| P1 | size_stripped | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 2.69x | P1 2x-5x size_stripped gap (2.685x vs blood-native) |
| P1 | size_stripped | suite-ui | heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | 2.37x | P1 2x-5x size_stripped gap (2.37x vs rust-native) |

## Pending FAIRNESS_AUDIT_NEEDED

None.

## 4-Axis Fairness Reverse-Audit Details

_Parity policy: strict `algorithm_equivalence` for `suite-core` / `suite-mono`; practical `idiomatic_stdlib_parity` (`semantic_equivalence`) for `suite-std` / `suite-parallel` / `suite-ui`._

| Workload | Pair | Category | Ratio | Status | impl_alloc_copy | api_buffering | algorithm_equivalence / idiomatic_stdlib_parity | build_opt_strip_flags | Note |
| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `go-native` | speed | 0.71x | verified_fair | verified_clean (identical recursive fib(38), trial-division primes, and rolling mod loop; no extra allocations) | verified_clean (single stdout checksum line) | verified_equal (bit-exact checksum 872746227152) | verified_parity (go build -trimpath -ldflags=-s -w vs tky --release --backend c) | Clang -O3 thin-LTO native recursion vs Go goroutine stack-growth checks on fib(38) (tky=99.92ms vs go-native=134.83ms, 0.741x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w1_pure_cpu | `tky-native` vs `blood-native` | speed | 0.76x | verified_fair | verified_clean (zero heap allocs; tight while loops) | verified_clean (single stdout line) | verified_equal (fib 38 + trial-div primes 500k + 1M mod LCG) | verified_max (--release --opt 3 --lto thin; no extra march/unchecked flag in Blood 0.0.22) | Blood 0.0.22 beats tky on w2/w3/w4/w5; w1 0.795x is genuine codegen delta (Rust 82.47ms < tky 100.13ms < Blood 125.93ms). |
| w1_pure_cpu | `tky-native` vs `js-node` | speed | 0.36x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=99.92ms vs js-node=267.3ms, 0.374x). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w2_adt_memory | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | speed | 0.76x | verified_fair | verified_clean (200,000-node recursive binary ADT Tree build, transform, and fold; Perceus RC with in-place reuse vs MoonBit native runtime) | verified_clean (single stdout checksum line) | verified_equal (identical split (n-1)/2, seed transitions, even/odd depth transforms, and fold; bit-exact checksum=397279225400) | verified_parity (moon build --target native --release vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi Perceus RC in-place ADT reuse + LLVM 23 ThinLTO legitimately beats MoonBit native runtime on w2_adt_memory. |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w2_adt_memory | `tky-native` vs `js-node` | speed | 0.19x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=24.53ms vs js-node=60.42ms, 0.406x). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w3_buffer_scan | `tky-native` vs `js-node` | speed | 0.14x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=16.25ms vs js-node=52.66ms, 0.309x). |
| w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.75x | verified_fair | verified_clean (1,000,000-element i64 buffer fill, in-place transform, and weighted fold; MutableArray vs Vec<i64>.with_capacity) | verified_clean (single stdout checksum line) | verified_equal (identical 3-pass 1M-element buffer scan; bit-exact checksum=808221520636) | verified_parity (blood build --release --opt 3 --lto thin --target wasm32-wasip1 vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm-CM LLVM 23 + wasm-opt -O3 legitimately outperforms Blood 0.0.22 wasm32-wasip1 on w3_buffer_scan. |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w4_effect_handlers | `tky-native` vs `js-node` | speed | 0.05x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=1.18ms vs js-node=26.08ms, 0.045x). |
| w5_simd_math | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `rust-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w5_simd_math | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w5_simd_math | `tky-native` vs `js-node` | speed | 0.10x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.74ms vs js-node=35.47ms, 0.105x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksum=872746227152) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_raw | 0.05x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w1_pure_cpu__dev | `tky-native` vs `moonbit-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_stripped | 0.30x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | speed | 0.71x | verified_fair | verified_clean (Option<Box<Node>> binary tree build/transform/fold in suites/suite-core/rust/src/main.rs vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (cargo build dev profile vs tky build --dev) | Post-6gaps dev profile (16.11 ms) beats Rust cargo build --dev (18.18 ms, ratio=0.886x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksum=397279225400) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_raw | 0.05x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | speed | 0.70x | verified_fair | verified_clean (enum Tree build/transform/fold in suites/suite-core/moonbit/lib/core.mbt vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (moon build --target native --debug vs tky build --dev) | Post-6gaps dev profile (15.05 ms) vs MoonBit native --debug (16.76 ms, ratio=0.898x); pre-audited for borderline jitter. |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_stripped | 0.30x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin; Rust links std panic/formatting runtime (~448 KB raw), Tky links slim Zig tky_rt (~170 KB raw). | Tky smaller binary reflects slimmer C/Zig runtime vs Rust stdlib; algorithm and release flags are equivalent. |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | speed | 0.42x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; MutableArray/Array vs FixedArray[Particle]; no extraneous copies) | verified_clean (single stdout checksum line) | verified_equal (identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 3 flat AoS struct storage + LLVM 23 ThinLTO (12.61 ms) beats MoonBit native C runtime (22.87 ms, ratio=0.551x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_aos_struct_scan | `tky-native` vs `js-node` | speed | 0.07x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=109.38ms vs js-node=143.39ms, 0.763x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.25x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; flat linear-memory AoS vs Wasm-GC FixedArray[Particle]) | verified_clean (single stdout/invoke checksum) | verified_equal (identical algorithm and bit-exact checksum=290840730132) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 3 flat linear-memory AoS (75,788 B, 30.83 ms) avoids Wasm-GC boxed struct indirection (9,029 B, 111.69 ms, ratio=0.276x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.83x | verified_fair | verified_clean (Vec::with_capacity of Copy Particle structs with direct indexed updates in suites/suite-mono/blood/main.blood vs MutableArray Particle in suites/suite-mono/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (250,000 Particle structs x 12 passes, identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs blood build --release --opt 3 --lto thin --target wasm32-wasip1, both on Wasmtime 50.0.1) | Post-6gaps flat linear-memory AoS tky-wasm-cm (10.34 ms) beats Blood wasm32-wasip1 (13.35 ms, ratio=0.775x) on Wasmtime 50.0.1. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (1,000,000 U8/F32 elements x 4 stencil passes; MutableArray U8/F32 vs Uint8Array/Float32Array) | verified_clean (single stdout checksum line) | verified_equal (identical stencil math and bit-exact checksum=975099413608) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | Stage 1 narrow packed arrays + LLVM 23 AOT (29.00 ms) beat Node v26.15.1 V8 startup+JIT over typed arrays (76.74 ms, ratio=0.378x). |
| mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `rust-wasm32-wasip2` | speed | 0.82x | verified_fair | verified_clean (identical packed narrow array layout and loop structure) | verified_clean (single stdout checksum line) | verified_equal (narrow I8/F32 array scan workload, identical algorithm and bit-exact checksum) | verified_parity (tky --release --target wasm-cm + wasm-opt -O3 vs rustc --target wasm32-wasip2 opt-level=3 lto=thin + wasm-opt -O3) | Narrow-array tky-wasm-cm (15.83 ms) beats rust-wasm32-wasip2 (19.17 ms, ratio=0.826x) on Wasmtime 52.0.1. |
| mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.68x | verified_fair | verified_clean (FixedArray[Byte]/FixedArray[Float] in suites/suite-mono/moonbit/lib/mono.mbt vs flat linear-memory MutableArray U8/F32 in suites/suite-mono/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (1,000,000 U8/F32 elements x 4 stencil passes each, checksum=975099413608) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs moon build --target wasm-gc --release, both on Wasmtime 50.0.1) | Post-6gaps linear-memory narrow packed arrays in tky-wasm-cm beat MoonBit Wasm-GC FixedArray[Byte]/FixedArray[Float] (ratio=0.653x) on Wasmtime 50.0.1. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | speed | 0.55x | verified_fair | verified_clean (200,000 elements; MutableArray.withCapacity + push vs Array(capacity=) + push; equivalent allocations) | verified_clean (single stdout checksum line) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2 generic HOF/closure monomorphization + LLVM 23 ThinLTO (4.84 ms) beats MoonBit native (8.83 ms, ratio=0.548x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_hof_pipeline | `tky-native` vs `js-node` | speed | 0.08x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=19.67ms vs js-node=67.76ms, 0.29x). |
| mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.45x | verified_fair | verified_clean (200,000 elements; linear-memory Array/MutableArray vs Wasm-GC Array with identical capacity hints) | verified_clean (single stdout/invoke checksum) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2 monomorphized HOF pipeline in linear memory (75,788 B, 12.36 ms) beats MoonBit wasm-gc (9,029 B, 25.67 ms, ratio=0.481x). |
| fiber_spawn_join | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_raw | 0.18x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_stripped | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| parallel_map_chunked | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_raw | 0.18x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_stripped | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| work_stealing_scale | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| work_stealing_scale | `tky-native` vs `go-native` | size_raw | 0.18x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| work_stealing_scale | `tky-native` vs `go-native` | size_stripped | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| rpc_pubsub | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Rust tokio::sync::broadcast) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Rust tokio::sync::broadcast::channel. |
| rpc_pubsub | `tky-native` vs `go-native` | size_raw | 0.18x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Go SPSC chan int) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Go single buffered SPSC chan int. |
| rpc_pubsub | `tky-native` vs `go-native` | size_stripped | 0.28x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Go SPSC chan int) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Go single buffered SPSC chan int. |
| concurrent_sync_pool | `tky-native` vs `rust-native` | size_raw | 0.34x | verified_fair | verified_clean (std/concurrent + std/pool vs Rust tokio + dashmap + AtomicI64) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (64-stripe concurrent map, 256 atomic counters, bounded pool/queue, bit-exact checksum) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release --backend llvm + thinlto) | Rust tokio + dashmap static binary is 1.02 MB raw vs slim tky native binary 343 KB (ratio=0.336x). |
| concurrent_sync_pool | `tky-native` vs `rust-native` | size_stripped | 0.48x | verified_fair | verified_clean (std/concurrent + std/pool vs Rust tokio + dashmap + AtomicI64) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (64-stripe concurrent map, 256 atomic counters, bounded pool/queue, bit-exact checksum) | verified_parity_strip_checked (stripped rustc opt-level=3 lto=thin vs stripped tky release binary) | Rust tokio + dashmap static binary is 721 KB stripped vs slim tky native binary 343 KB (ratio=0.476x). |
| concurrent_sync_pool | `tky-native` vs `go-native` | size_raw | 0.14x | verified_fair | verified_clean (std/concurrent + std/pool vs Go sync.Mutex striped map + sync/atomic) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (64-stripe concurrent map, 256 atomic counters, bounded pool/queue, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC/scheduler embeds ~2.39 MB raw floor vs tky native binary 343 KB (ratio=0.144x). |
| concurrent_sync_pool | `tky-native` vs `go-native` | size_stripped | 0.22x | verified_fair | verified_clean (std/concurrent + std/pool vs Go sync.Mutex striped map + sync/atomic) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (64-stripe concurrent map, 256 atomic counters, bounded pool/queue, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC/scheduler embeds ~1.54 MB stripped floor vs tky native binary 343 KB (ratio=0.223x). |
| stream_pipeline | `tky-native` vs `rust-native` | size_raw | 0.36x | verified_fair | verified_clean (std/stream vs Rust tokio-stream + futures) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (lazy map/filter/flatMap/concat/merge stream pipeline, bit-exact checksum) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release --backend llvm + thinlto) | Rust tokio + futures + tokio-stream binary is 918 KB raw vs slim tky native binary 330 KB (ratio=0.360x). |
| stream_pipeline | `tky-native` vs `go-native` | size_raw | 0.14x | verified_fair | verified_clean (std/stream vs Go channels/goroutines) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (lazy map/filter/flatMap/concat/merge stream pipeline, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC embeds ~2.39 MB raw floor vs tky native binary 330 KB (ratio=0.138x). |
| stream_pipeline | `tky-native` vs `go-native` | size_stripped | 0.21x | verified_fair | verified_clean (std/stream vs Go channels/goroutines) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (lazy map/filter/flatMap/concat/merge stream pipeline, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC embeds ~1.54 MB stripped floor vs tky native binary 330 KB (ratio=0.214x). |
| stream_pipeline | `tky-native` vs `js-node` | speed | 0.13x | verified_fair | verified_clean (idiomatic std/stream vs idiomatic node:stream Readable.from + async generators) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (lazy map/filter/flatMap/concat/merge stream pipeline with BigInt mod arithmetic, bit-exact checksum) | verified_parity (Node v26.15.1 node:stream vs tky --release) | Node.js Readable.from async generator + BigInt stream pipeline takes 211.0 ms vs tky-native std/stream 28.7 ms (ratio=0.136x). |
| jsonrpc_rpc_dispatch | `tky-native` vs `go-native` | size_raw | 0.48x | verified_fair | verified_clean (std/jsonrpc + std/schema vs Go encoding/json dispatch) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON-RPC 2.0 router/dispatch/batch/error parity, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus encoding/json embeds 3.94 MB raw vs tky native binary 1.89 MB (ratio=0.480x). |
| std_sort | `tky-native` vs `rust-native` | size_raw | 0.48x | verified_fair | verified_clean (std/array sort APIs vs Rust slice::sort/sort_unstable) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release --backend llvm + thinlto) | Rust std binary is 477 KB raw vs slim tky native binary 228 KB (ratio=0.479x). |
| std_sort | `tky-native` vs `go-native` | size_raw | 0.09x | verified_fair | verified_clean (std/array sort APIs vs Go slices stdlib) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC embeds ~2.43 MB raw floor vs tky native binary 228 KB (ratio=0.094x). |
| std_sort | `tky-native` vs `go-native` | size_stripped | 0.15x | verified_fair | verified_clean (std/array sort APIs vs Go slices stdlib) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC embeds ~1.57 MB stripped floor vs tky native binary 228 KB (ratio=0.146x). |
| std_sort | `tky-native` vs `js-node` | speed | 0.38x | verified_fair | verified_clean (identical 5 distributions and bit-exact checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity (Node v26.15.1 vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) plus JS comparator dispatch yields 64.9 ms vs tky-native 25.2 ms (ratio=0.388x). |
| collections_core | `tky-native` vs `go-native` | size_raw | 0.22x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.035x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core | `tky-native` vs `go-native` | size_stripped | 0.34x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.054x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| graph_algo | `tky-native` vs `go-native` | size_raw | 0.18x | verified_fair | verified_clean (std/graph + std/sorted_map vs Go slices/maps) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Graph BFS/DFS/topo/Dijkstra/SCC, SortedMap, Trie autocomplete, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC embeds ~2.49 MB raw floor vs tky native binary 443 KB (ratio=0.178x). |
| graph_algo | `tky-native` vs `go-native` | size_stripped | 0.28x | verified_fair | verified_clean (std/graph + std/sorted_map vs Go slices/maps) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Graph BFS/DFS/topo/Dijkstra/SCC, SortedMap, Trie autocomplete, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC embeds ~1.61 MB stripped floor vs tky native binary 443 KB (ratio=0.275x). |
| graph_algo | `tky-native` vs `js-node` | speed | 0.43x | verified_fair | verified_clean (std/graph + std/sorted_map vs plain JS adjacency arrays and Uint8Array) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Graph BFS/DFS/topo/Dijkstra/SCC, ordered map, Trie autocomplete, bit-exact checksum) | verified_parity (Node v26.15.1 vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) dominates 21 ms native graph workload (42.8 ms vs 21.0 ms, ratio=0.49x). |
| math_stats_spatial | `tky-native` vs `go-native` | size_raw | 0.11x | verified_fair | verified_clean (std/math/spatial + std/math/stats vs Go math/slices) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Vec2/3/4 spatial ops and quantile/median/MAD/Hodges-Lehmann/normalCDF stats, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC embeds ~2.43 MB raw floor vs tky native binary 258 KB (ratio=0.106x). |
| math_stats_spatial | `tky-native` vs `go-native` | size_stripped | 0.17x | verified_fair | verified_clean (std/math/spatial + std/math/stats vs Go math/slices) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Vec2/3/4 spatial ops and quantile/median/MAD/Hodges-Lehmann/normalCDF stats, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC embeds ~1.56 MB stripped floor vs tky native binary 258 KB (ratio=0.165x). |
| math_stats_spatial | `tky-native` vs `js-node` | speed | 0.62x | verified_fair | verified_clean (std/math/spatial + std/math/stats vs JS typed math loops) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Vec2/3/4 spatial ops and quantile/median/MAD/Hodges-Lehmann/normalCDF stats, bit-exact checksum) | verified_parity (Node v26.15.1 vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) dominates 26 ms native math/stats workload (37.7 ms vs 25.8 ms, ratio=0.684x). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_raw | 0.18x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_raw | 0.18x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.128x). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_stripped | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.194x). |
| text_unicode_glob_regex | `tky-wasm-cm` vs `rust-wasm32-wasip2` | size_raw | 0.34x | verified_fair | verified_clean (identical text/unicode/glob/regex corpus and checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (regex, globset, Unicode NFD/NFC/graphemes/width, bit-exact checksum) | verified_parity (both wasm-opt -O3) | tky-wasm-cm raw (580 KB) is smaller than rust-wasm32-wasip2 (1.71 MB, ratio=0.338x) because Rust regex/unicode-normalization/globset crates embed larger DFA and UCD tables. |
| text_unicode_glob_regex | `tky-wasm-cm` vs `rust-wasm32-wasip2` | size_gzip | 0.31x | verified_fair | verified_clean (identical text/unicode/glob/regex corpus and checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (regex, globset, Unicode NFD/NFC/graphemes/width, bit-exact checksum) | verified_parity (both wasm-opt -O3 + std/compress gzip-9) | tky-wasm-cm Gzip-9 (159 KB) is smaller than rust-wasm32-wasip2 (507 KB, ratio=0.314x) because Rust regex/unicode-normalization/globset crates embed larger DFA and UCD tables. |
| text_unicode_glob_regex | `tky-wasm-cm` vs `rust-wasm32-wasip2` | size_brotli | 0.34x | verified_fair | verified_clean (identical text/unicode/glob/regex corpus and checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (regex, globset, Unicode NFD/NFC/graphemes/width, bit-exact checksum) | verified_parity (both wasm-opt -O3 + std/compress brotli-11) | tky-wasm-cm Brotli-11 (121 KB) is smaller than rust-wasm32-wasip2 (351 KB, ratio=0.343x) because Rust regex/unicode-normalization/globset crates embed larger DFA and UCD tables. |
| text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | size_raw | 0.32x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal_packaging_diff (Core Wasm JSPI module with 2-4 imports vs WASI P2 Component Model binary with 30-32 imports + ~75 KB WASI adapter) | verified_parity (both opt-level=3 / lto=thin / wasm-opt -O3 on Core Wasm; Binaryen #6728 blocks wasm-opt on Component Model binaries) | Packaging difference noted: tky-wasm-jspi is Core Wasm (JS host shim) optimized by wasm-opt -O3; rust-wasm32-wasip2 embeds WASI P2 adapter + std::fmt panic runtime. |
| text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | size_gzip | 0.31x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal_packaging_diff (Core Wasm JSPI module with 2-4 imports vs WASI P2 Component Model binary with 30-32 imports + ~75 KB WASI adapter) | verified_parity (both opt-level=3 / lto=thin / wasm-opt -O3 on Core Wasm; Binaryen #6728 blocks wasm-opt on Component Model binaries) | Packaging difference noted: tky-wasm-jspi is Core Wasm (JS host shim) optimized by wasm-opt -O3; rust-wasm32-wasip2 embeds WASI P2 adapter + std::fmt panic runtime. |
| text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | size_brotli | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal_packaging_diff (Core Wasm JSPI module with 2-4 imports vs WASI P2 Component Model binary with 30-32 imports + ~75 KB WASI adapter) | verified_parity (both opt-level=3 / lto=thin / wasm-opt -O3 on Core Wasm; Binaryen #6728 blocks wasm-opt on Component Model binaries) | Packaging difference noted: tky-wasm-jspi is Core Wasm (JS host shim) optimized by wasm-opt -O3; rust-wasm32-wasip2 embeds WASI P2 adapter + std::fmt panic runtime. |
| serde_schema_formats | `tky-native` vs `rust-native` | size_raw | 0.33x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| serde_schema_formats | `tky-native` vs `rust-native` | size_stripped | 0.44x | verified_fair | verified_clean (tky default unordered @json.stringify vs Rust serde_json preserve_order feature) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON/YAML/TOML/XML/CSV parse/encode + validation, preserve_order parity, bit-exact checksum) | verified_parity_strip_checked (stripped rustc opt-level=3 lto=thin vs stripped tky release binary) | Rust serde_json(preserve_order)/yaml/toml/xml/csv/regex binary is 2.94 MB stripped vs tky native binary 1.28 MB (ratio=0.437x). |
| serde_schema_formats | `tky-native` vs `go-native` | size_raw | 0.23x | verified_fair | verified_clean (tky default unordered @json.stringify vs Go encoding/json + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON/YAML/TOML/XML/CSV parse/encode + validation, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 5.52 MB raw vs tky native binary 1.28 MB (ratio=0.233x). |
| serde_schema_formats | `tky-native` vs `go-native` | size_stripped | 0.35x | verified_fair | verified_clean (tky default unordered @json.stringify vs Go encoding/json + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON/YAML/TOML/XML/CSV parse/encode + validation, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 3.70 MB stripped vs tky native binary 1.28 MB (ratio=0.347x). |
| serde_schema_formats_canonical | `tky-native` vs `rust-native` | size_raw | 0.33x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Rust default BTreeMap serde_json) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release --backend llvm + thinlto) | Rust serde_json(BTreeMap)/yaml/toml/xml/csv/regex binary is 3.88 MB raw vs tky native binary 1.28 MB (ratio=0.331x). |
| serde_schema_formats_canonical | `tky-native` vs `rust-native` | size_stripped | 0.44x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Rust default BTreeMap serde_json) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (stripped rustc opt-level=3 lto=thin vs stripped tky release binary) | Rust serde_json(BTreeMap)/yaml/toml/xml/csv/regex binary is 2.94 MB stripped vs tky native binary 1.28 MB (ratio=0.437x). |
| serde_schema_formats_canonical | `tky-native` vs `go-native` | size_raw | 0.23x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Go encoding/json sorted keys + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 5.52 MB raw vs tky native binary 1.28 MB (ratio=0.233x). |
| serde_schema_formats_canonical | `tky-native` vs `go-native` | size_stripped | 0.35x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Go encoding/json sorted keys + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 3.70 MB stripped vs tky native binary 1.28 MB (ratio=0.347x). |
| binary_codecs | `tky-native` vs `go-native` | size_raw | 0.26x | verified_fair | verified_clean (idiomatic std/binary, std/encoding, std/proto, std/plist, std/varint vs Go stdlib + google.golang.org/protobuf + howett.net/plist) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (base64/hex/varint/crc32/adler32/protobuf/plist codecs, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus protobuf/plist packages produce 3.35 MB raw vs slim tky native binary 877 KB (ratio=0.262x). |
| binary_codecs | `tky-native` vs `go-native` | size_stripped | 0.40x | verified_fair | verified_clean (idiomatic stdlib + ecosystem codecs with bit-exact checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (base64/hex/varint/crc32/adler32/protobuf/plist codecs, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime plus protobuf/plist packages produce 2.18 MB stripped vs slim tky native binary 877 KB (ratio=0.402x). |
| value_parsers | `tky-native` vs `go-native` | size_raw | 0.21x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.019x). |
| value_parsers | `tky-native` vs `go-native` | size_stripped | 0.31x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.03x). |
| sql_sqlite | `tky-native` vs `go-native` | size_raw | 0.31x | verified_fair | verified_clean (std/sql + std/sql_sqlite vs Go database/sql + modernc.org/sqlite) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (in-memory SQLite bulk tx insert, PK/composite lookup, join/aggregate, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go pure-Go modernc.org/sqlite transpiled engine plus Go runtime produces 10.34 MB raw vs tky native SQLite bridge 3.20 MB (ratio=0.309x). |
| sql_sqlite | `tky-native` vs `go-native` | size_stripped | 0.48x | verified_fair | verified_clean (std/sql + std/sql_sqlite vs Go database/sql + modernc.org/sqlite) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (in-memory SQLite bulk tx insert, PK/composite lookup, join/aggregate, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go pure-Go modernc.org/sqlite transpiled engine plus Go runtime produces 6.71 MB stripped vs tky native SQLite bridge 3.20 MB (ratio=0.477x). |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_stripped | 0.14x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.018x). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.028x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_raw | 0.15x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.135x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.234x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_raw | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_stripped | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `js-node` | speed | 0.13x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=8.86ms vs js-node=27.1ms, 0.327x). |
| wasm_boundary_arena | `tky-wasm-cm` vs `rust-wasm32-wasip2` | size_raw | 0.50x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (Wasm Component Model vs Wasm Component Model) | verified_parity (both opt-level=3 / lto=thin; Binaryen #6728 skips wasm-opt on both CM binaries) | Genuine 361bed60 CM-vs-CM size win (suite-core 60.2K->43.7K vs Rust 97.1K, collections 44.3K vs 92.7K, wasm_boundary 29.5K vs 78.9K, media_svg 29.8K vs 79.6K); note tky-wasm-cm still imports 47-49 functions vs Rust 30-32 (L3-P14). |
| collections_core__dev | `tky-native` vs `rust-native` | size_raw | 0.18x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.06x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core__dev | `tky-native` vs `go-native` | size_raw | 0.47x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.132x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| pokedex_ui | `tky-native` vs `nsh-native` | speed | 0.20x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>, no redundant to_ascii_lowercase, no 151-item clone on detail_switch) | verified_clean (single stdout summary block) | verified_parity_with_engine_diff (same 151-item dataset, 20 init renders, 200 search/type/detail ops, checksum 6328830141; NSH runs full Taffy headless layout + button press dispatch vs tky std/ui + WebDomStateLayer) | verified_fixed ([profile.release] opt-level=3, lto=thin) | 361bed60 cut tky pokedex_ui 68.26->57.79ms (init 19->5ms); NSH remains 169.28ms after prior Arc+LTO fix (0.341x). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_raw | 0.07x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_stripped | 0.09x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| pokedex_filter | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | verified_clean (tky @json.parseDoc vs Rust serde_json::from_str; forward note: Rust derives only id/name/types while tky decodes all 7 fields) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (standalone non-UI JSON parse and 200x query/type filter loop, bit-exact checksum=6328830141) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release --backend llvm + thinlto) | Standalone tky_filter binary (120 KB raw, no std/ui) is smaller than Rust serde_json binary (565 KB raw, ratio=0.213x). |
| pokedex_filter | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | verified_clean (tky @json.parseDoc vs Rust serde_json::from_str; forward note: Rust derives only id/name/types while tky decodes all 7 fields) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (standalone non-UI JSON parse and 200x query/type filter loop, bit-exact checksum=6328830141) | verified_parity_strip_checked (stripped rustc opt-level=3 lto=thin vs stripped tky release binary) | Standalone tky_filter binary (120 KB stripped, no std/ui) is smaller than Rust serde_json binary (447 KB stripped, ratio=0.269x). |

## Justified N/A Entries

| Suite | Workload | Target | Reason |
| --- | --- | --- | --- |
| suite-compile | minimal_hello | `nsh-native` | NSH is UI-only |
| suite-compile | minimal_hello | `rust-wasm32-unknown` | WASI hello uses wasip2 |
| suite-compile | minimal_hello | `js-node` | Script runtime has no AOT compilation or native binary size; tested via node --test |
| suite-compile | dag_12pkg | `nsh-native` | NSH is UI-only |
| suite-compile | dag_12pkg | `js-node` | Script runtime has no AOT compilation or native binary size; tested via node --test |
| suite-compile | dag_65pkg | `nsh-native` | NSH is UI-only |
| suite-compile | dag_65pkg | `js-node` | Script runtime has no AOT compilation or native binary size; tested via node --test |
| suite-compile | selfhost_tky | `rust-native` | Self-hosted compiler target is Tsukuyomi-specific |
| suite-compile | selfhost_tky | `blood-native` | Blood compiler DAG differs in scope |
| suite-compile | cli_fmt | `blood-native` | Blood 0.0.28 has no formatter subcommand (prints "formatting is not implemented yet") |
| suite-compile | cli_fmt | `js-node` | Thin external wrapper excluded per owner policy (msg_c2c6d2d0ffb8) |
| suite-compile | cli_check | `js-node` | No standalone built-in JS compiler check command |
| suite-compile | cli_prove | `moonbit-native` | moon prove requires external SMT solver (alt-ergo, cvc5, or z3) absent on host |
| suite-compile | cli_prove | `go-native` | Go toolchain has no built-in proof subcommand |
| suite-compile | cli_prove | `rust-native` | Rust toolchain has no built-in proof subcommand |
| suite-compile | cli_prove | `js-node` | Node.js has no built-in proof subcommand |
| suite-core | w1_pure_cpu | `nsh-native` | NSH is UI-only |
| suite-core | w1_pure_cpu__dev | `js-node` | Script runtime (Node V8) has no separate --dev vs --release AOT build profile |
| suite-core | w2_adt_memory | `nsh-native` | NSH is UI-only |
| suite-core | w2_adt_memory__dev | `js-node` | Script runtime (Node V8) has no separate --dev vs --release AOT build profile |
| suite-core | w3_buffer_scan | `nsh-native` | NSH is UI-only |
| suite-core | w4_effect_handlers | `nsh-native` | NSH is UI-only |
| suite-core | w5_simd_math | `nsh-native` | NSH is UI-only |
| suite-mono | mono_aos_struct_scan | `nsh-native` | NSH is UI-only |
| suite-mono | mono_narrow_array_i8_f32 | `nsh-native` | NSH is UI-only |
| suite-mono | mono_generic_hof_pipeline | `nsh-native` | NSH is UI-only |
| suite-parallel | fiber_spawn_join | `tky-wasm-jspi` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | fiber_spawn_join | `tky-wasm-cm` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | fiber_spawn_join | `blood-wasm` | Blood 0.0.28 wasm32-wasip1 runs inline with width()==1 |
| suite-parallel | fiber_spawn_join | `moonbit-native` | No multi-threaded stdlib task/fiber scheduler in MoonBit |
| suite-parallel | fiber_spawn_join | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | fiber_spawn_join | `js-node` | Single-threaded JS event loop without equivalent lightweight goroutine/fiber runtime |
| suite-parallel | parallel_map_chunked | `moonbit-native` | No multi-threaded stdlib parallel map in MoonBit |
| suite-parallel | parallel_map_chunked | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | parallel_map_chunked | `js-node` | Single-threaded JS main thread without stdlib parallel map |
| suite-parallel | work_stealing_scale | `moonbit-native` | No multi-threaded work-stealing pool in MoonBit |
| suite-parallel | work_stealing_scale | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | work_stealing_scale | `js-node` | Single-threaded JS main thread without work-stealing pool |
| suite-parallel | rpc_pubsub | `blood-native` | Blood 0.0.28 lacks multi-subscriber topic PubSub with bounded backpressure streams |
| suite-parallel | rpc_pubsub | `moonbit-native` | No stdlib channel/pubsub primitive in MoonBit |
| suite-parallel | rpc_pubsub | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | concurrent_sync_pool | `tky-wasm-jspi` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | concurrent_sync_pool | `tky-wasm-cm` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | concurrent_sync_pool | `blood-native` | Blood 0.0.28 lacks striped concurrent map and bounded resource pool stdlib |
| suite-parallel | concurrent_sync_pool | `blood-wasm` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | concurrent_sync_pool | `moonbit-native` | No multi-threaded stdlib concurrent map or resource pool in MoonBit |
| suite-parallel | concurrent_sync_pool | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | concurrent_sync_pool | `js-node` | Single-threaded JS event loop without shared-memory striped concurrent map |
| suite-parallel | stream_pipeline | `tky-wasm-jspi` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | stream_pipeline | `tky-wasm-cm` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | stream_pipeline | `blood-native` | Blood 0.0.28 lacks lazy chunked async stream pipelines with parallel mapPar |
| suite-parallel | stream_pipeline | `blood-wasm` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | stream_pipeline | `moonbit-native` | No multi-threaded async stream pipeline stdlib in MoonBit |
| suite-parallel | stream_pipeline | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | jsonrpc_rpc_dispatch | `blood-native` | Blood 0.0.28 lacks stdlib JSON-RPC 2.0 framing and typed RPC middleware router |
| suite-parallel | jsonrpc_rpc_dispatch | `blood-wasm` | Blood 0.0.28 lacks stdlib JSON-RPC 2.0 framing and typed RPC middleware router |
| suite-parallel | jsonrpc_rpc_dispatch | `moonbit-native` | No stdlib JSON-RPC 2.0 framing or typed RPC middleware router in MoonBit |
| suite-parallel | jsonrpc_rpc_dispatch | `moonbit-wasm-gc` | No stdlib JSON-RPC 2.0 framing or typed RPC middleware router in MoonBit |
| suite-parallel | http_router_event_loop | `tky-wasm-cm` | std/crypto_backend/backend_wasm_cm.tky lacks SHA-1 (op=11) required by @http.wsComputeAcceptKey |
| suite-parallel | http_router_event_loop | `tky-wasm-jspi` | Wasm JSPI crypto backend omits SHA-1 (op=11) required by @http.wsComputeAcceptKey |
| suite-parallel | http_router_event_loop | `js-node` | Node.js built-ins lack Sans-IO parametric HTTP router/middleware, RFC 6265 cookie codec, RFC 9110 Accept negotiation, SSE/WebSocket frame codecs, and HTTP/2 DoS guard without third-party packages |
| suite-parallel | http_router_event_loop | `blood-native` | Blood 0.0.28 lacks stdlib HTTP router, cookie, SSE, WebSocket, and HTTP/2 guard equivalents |
| suite-parallel | http_router_event_loop | `blood-wasm` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | http_router_event_loop | `moonbit-native` | No stdlib Sans-IO HTTP router, cookie, SSE, WebSocket, or HTTP/2 guard equivalents in MoonBit |
| suite-parallel | http_router_event_loop | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-std | collections_core__dev | `js-node` | Script runtime (Node V8) has no separate --dev vs --release AOT build profile |
| suite-std | graph_algo | `blood-native` | Blood 0.0.28 stdlib lacks graph, ordered tree map, and trie data structures |
| suite-std | graph_algo | `blood-wasm` | Blood 0.0.28 stdlib lacks graph, ordered tree map, and trie data structures |
| suite-std | math_stats_spatial | `blood-native` | Blood 0.0.28 stdlib lacks spatial vector types, erfc, and non-parametric inference functions |
| suite-std | math_stats_spatial | `blood-wasm` | Blood 0.0.28 stdlib lacks spatial vector types, erfc, and non-parametric inference functions |
| suite-std | cred_i18n_obs | `tky-wasm-cm` | std/crypto_backend/backend_wasm_cm.tky intentionally traps fail-closed on Ed25519 (op=6..8) and HMAC-SHA512 (op=4) to preserve the 17-import WASI 0.2 invariant |
| suite-std | cred_i18n_obs | `moonbit-native` | MoonBit core lacks Ed25519/HMAC-SHA512/X.509 crypto, BCP 47/CLDR plural rules, Prometheus exposition, and W3C Trace Context stdlib |
| suite-std | cred_i18n_obs | `moonbit-wasm-gc` | MoonBit core lacks Ed25519/HMAC-SHA512/X.509 crypto, BCP 47/CLDR plural rules, Prometheus exposition, and W3C Trace Context stdlib |
| suite-std | cred_i18n_obs | `blood-native` | Blood 0.0.28 lacks equivalent crypto/JWT/X.509, i18n, metrics, and tracing stdlib packages |
| suite-std | cred_i18n_obs | `blood-wasm` | Blood 0.0.28 lacks equivalent crypto/JWT/X.509, i18n, metrics, and tracing stdlib packages |
| suite-std | text_unicode_glob_regex | `moonbit-native` | No built-in stdlib regex engine without third-party packages |
| suite-std | text_unicode_glob_regex | `moonbit-wasm-gc` | No built-in stdlib regex engine without third-party packages |
| suite-std | text_unicode_glob_regex | `blood-native` | No built-in stdlib regex engine in Blood 0.0.28; regex CLI covered via bgrep |
| suite-std | text_unicode_glob_regex | `blood-wasm` | No built-in stdlib regex engine in Blood 0.0.28 |
| suite-std | parser_highlight | `tky-wasm-jspi` | std/highlight Tree-sitter bridge is native-only without external web-tree-sitter or WIT host plug |
| suite-std | parser_highlight | `tky-wasm-cm` | std/highlight Tree-sitter bridge is native-only without external web-tree-sitter or WIT host plug |
| suite-std | parser_highlight | `rust-wasm32-wasip2` | Native-only parity with tky-native Tree-sitter bridge |
| suite-std | parser_highlight | `go-native` | No combined parser combinator, GFM Markdown, and syntax-highlighting stdlib peer |
| suite-std | parser_highlight | `js-node` | No combined parser combinator, GFM Markdown, and syntax-highlighting stdlib peer |
| suite-std | parser_highlight | `moonbit-native` | No combined parser combinator, GFM Markdown, and syntax-highlighting stdlib peer |
| suite-std | parser_highlight | `moonbit-wasm-gc` | No combined parser combinator, GFM Markdown, and syntax-highlighting stdlib peer |
| suite-std | parser_highlight | `blood-native` | No combined parser combinator, GFM Markdown, and syntax-highlighting stdlib peer |
| suite-std | parser_highlight | `blood-wasm` | No combined parser combinator, GFM Markdown, and syntax-highlighting stdlib peer |
| suite-std | serde_schema_formats | `moonbit-native` | No complete built-in stdlib YAML, TOML, XML, CSV, and schema validation without third-party packages |
| suite-std | serde_schema_formats | `moonbit-wasm-gc` | No complete built-in stdlib YAML, TOML, XML, CSV, and schema validation without third-party packages |
| suite-std | serde_schema_formats | `blood-native` | JSON CLI covered via bjq; no built-in YAML/TOML/XML/CSV parsers in Blood 0.0.28 std |
| suite-std | serde_schema_formats | `js-node` | No complete built-in stdlib YAML, TOML, XML, CSV, and schema validation without third-party packages |
| suite-std | serde_schema_formats_canonical | `moonbit-native` | No complete built-in stdlib YAML, TOML, XML, CSV, and schema validation without third-party packages |
| suite-std | serde_schema_formats_canonical | `moonbit-wasm-gc` | No complete built-in stdlib YAML, TOML, XML, CSV, and schema validation without third-party packages |
| suite-std | serde_schema_formats_canonical | `blood-native` | JSON CLI covered via bjq; no built-in YAML/TOML/XML/CSV parsers in Blood 0.0.28 std |
| suite-std | serde_schema_formats_canonical | `js-node` | No complete built-in stdlib YAML, TOML, XML, CSV, and schema validation without third-party packages |
| suite-std | binary_codecs | `js-node` | No built-in Protobuf v3 wire, varint, and XML/binary plist codecs without third-party packages |
| suite-std | binary_codecs | `moonbit-native` | No built-in Protobuf v3 wire, varint, and XML/binary plist codecs without third-party packages |
| suite-std | binary_codecs | `moonbit-wasm-gc` | No built-in Protobuf v3 wire, varint, and XML/binary plist codecs without third-party packages |
| suite-std | binary_codecs | `blood-native` | No built-in Protobuf v3 wire, varint, and XML/binary plist codecs without third-party packages |
| suite-std | binary_codecs | `blood-wasm` | No built-in Protobuf v3 wire, varint, and XML/binary plist codecs without third-party packages |
| suite-std | value_parsers | `js-node` | No built-in stdlib covering SemVer ranges, IPv4/IPv6 CIDR, MIME multipart, Vixie cron, prefixed UUIDv4, and BigDecimal arithmetic without third-party packages |
| suite-std | value_parsers | `moonbit-native` | No built-in stdlib covering SemVer ranges, IPv4/IPv6 CIDR, MIME multipart, Vixie cron, prefixed UUIDv4, and BigDecimal arithmetic without third-party packages |
| suite-std | value_parsers | `moonbit-wasm-gc` | No built-in stdlib covering SemVer ranges, IPv4/IPv6 CIDR, MIME multipart, Vixie cron, prefixed UUIDv4, and BigDecimal arithmetic without third-party packages |
| suite-std | value_parsers | `blood-native` | No built-in stdlib covering SemVer ranges, IPv4/IPv6 CIDR, MIME multipart, Vixie cron, prefixed UUIDv4, and BigDecimal arithmetic without third-party packages |
| suite-std | value_parsers | `blood-wasm` | No built-in stdlib covering SemVer ranges, IPv4/IPv6 CIDR, MIME multipart, Vixie cron, prefixed UUIDv4, and BigDecimal arithmetic without third-party packages |
| suite-std | crypto_compress | `tky-wasm-cm` | std/crypto wasm-cm traps on SHA-512/HMAC-SHA512/Ed25519 and std/compress requires a WIT component plug |
| suite-std | crypto_compress | `tky-wasm-jspi` | std/crypto wasm-jspi HKDF-Expand requires external @noble/hashes npm dependency |
| suite-std | crypto_compress | `rust-wasm32-wasip2` | aws-lc-rs and native C zstd are native-only |
| suite-std | crypto_compress | `js-node` | Node.js built-ins cover node:crypto and node:zlib but lack built-in TAR and ZIP archive codecs (std/archive) without third-party packages |
| suite-std | crypto_compress | `moonbit-native` | No built-in crypto, compression, and TAR/ZIP archive stdlib without third-party packages |
| suite-std | crypto_compress | `moonbit-wasm-gc` | No built-in crypto, compression, and TAR/ZIP archive stdlib without third-party packages |
| suite-std | crypto_compress | `blood-native` | No built-in crypto, compression, and TAR/ZIP archive stdlib without third-party packages |
| suite-std | crypto_compress | `blood-wasm` | No built-in crypto, compression, and TAR/ZIP archive stdlib without third-party packages |
| suite-std | sql_sqlite | `tky-wasm-jspi` | SQLite benchmark is native-only |
| suite-std | sql_sqlite | `tky-wasm-cm` | SQLite benchmark is native-only |
| suite-std | sql_sqlite | `rust-wasm32-wasip2` | SQLite benchmark is native-only |
| suite-std | sql_sqlite | `moonbit-wasm-gc` | SQLite benchmark is native-only |
| suite-std | sql_sqlite | `blood-wasm` | SQLite benchmark is native-only |
| suite-std | sql_sqlite | `moonbit-native` | No built-in SQLite stdlib |
| suite-std | sql_sqlite | `blood-native` | No built-in SQLite stdlib |
| suite-std | cli_tgrep | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tfd | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tdu | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tjq | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tawk | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-ui | pokedex_ui | `rust-native` | Rust reactive UI framework peer is nsh-native; pure filter is pokedex_filter |
| suite-ui | pokedex_ui | `blood-native` | No equivalent 151-item reactive Pokédex app in Blood 0.0.28 |
| suite-ui | pokedex_ui | `go-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_ui | `moonbit-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_ui | `moonbit-wasm-gc` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_ui | `js-node` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_filter | `nsh-native` | Pure filter peer; NSH covered by pokedex_ui |
| suite-ui | pokedex_filter | `blood-native` | No equivalent JSON Pokédex filter benchmark in Blood 0.0.28 |
| suite-ui | pokedex_filter | `go-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_filter | `moonbit-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_filter | `js-node` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | heavy_ui_plot_editor_term | `nsh-native` | NSH 0.6.0 lacks CanvasOp/diff/VT100 modules |
| suite-ui | heavy_ui_plot_editor_term | `go-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | heavy_ui_plot_editor_term | `moonbit-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | heavy_ui_plot_editor_term | `js-node` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | media_svg_canvas | `nsh-native` | NSH 0.6.0 lacks SVG sanitizer and offscreen CanvasOp |
| suite-ui | media_svg_canvas | `go-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | media_svg_canvas | `moonbit-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | media_svg_canvas | `js-node` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | ui_markup_base_core | `nsh-native` | NSH 0.6.0 lacks HTML/Markdown sanitizer and ui_base_core calendar/OKLCH/datagrid math |
| suite-ui | ui_markup_base_core | `go-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | ui_markup_base_core | `moonbit-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | ui_markup_base_core | `js-node` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |

