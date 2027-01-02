# Tsukuyomi Benchmark Run Report (`20270102T112037Z-eba487fc`)

- **Run ID**: `20270102T112037Z-eba487fc`
- **Timestamp**: 2027-01-02T11:28:06Z
- **Execution Mode**: `local`
- **Suites**: `suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`, `suite-std`, `suite-ui`
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel 6.18.71, load `0.59, 2.33, 3.11`)
- **CPU Pin**: `off`
- **Single-host ABBA integrity**: All metrics in this report originate exclusively from `nixos`.
- **Tsukuyomi**: `tky 0.3.0` (commit `eba487fc75def84a4e5f0ce8cedfaec66a4ab0f7`)
- **Go**: `go version go1.27.5 linux/amd64` | **MoonBit**: `moon 0.1.20261218 (6ec65ea 2026-12-18)` | **Blood**: `blood 0.0.28 (#de7e0ab5, store vintage #b6a0044a)` | **Rust**: `rustc 1.98.0 (88d9e12ae 2026-08-18)` | **Cargo**: `cargo 1.98.0 (797e8a9bc 2026-08-05)` | **Node**: `v26.15.1` | **NSH**: `0.6.0 (Cargo.lock)`
- **Wasm tools**: `wasm-opt version 133` | `wasm-tools 1.264.0` | `LLD 23.1.8` | `wasmtime 52.0.1`
- **Compression / Strip**: `GNU strip (GNU Binutils) 2.46.1` | `std/compress (gzip-9)` | `std/compress (brotli-11)` | zstd (`std/compress`)
- **Benchmark Repo Commit**: `a9ea4e11f5617eb913ff1ca7280ee0ad6a9c09d4`
- **Rounds**: 5 ABBA rounds (warmup 1)

## Quality, Fairness & Cleanup Gates

| Gate | Status | Details |
| --- | --- | --- |
| Bit-exact checksums | PASS | 0 failure(s) |
| Perceus RC leaks (`TKY_RT_STATS=1`) | PASS | 0 failure(s) |
| Staging cleanup & lock release | PASS | `cleanupVerified=true` |
| 4-axis fairness reverse-audit | PASS | 171 verified / 0 pending |
| Inferiority triage counts | INFO | P0=92 (CRITICAL >=10x: 37), P1=123 |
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

> Highlights all non-JSPI workloads, compile metrics, and CLI commands where Tsukuyomi is **>= 1.50x slower** than the fastest comparable peer (sorted by ratio descending; **P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x). Summary: Native release **16**, Wasm-CM **7**, `--dev` **1**, Compile/CLI **9**, Parallel scaling **0**.

### 1. Native Release Runtime (`tky-native`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | suite-parallel | rpc_pubsub | 29.31 | `go-native` | 2.14 | **13.70x** |
| **P0** | suite-ui | media_svg_canvas | 141.68 | `rust-native` | 22.13 | **6.40x** |
| **P0** | suite-parallel | concurrent_sync_pool | 22.24 | `go-native` | 3.99 | **5.57x** |
| P1 | suite-parallel | stream_pipeline | 27.25 | `rust-native` | 5.61 | **4.86x** |
| P1 | suite-std | collections_core | 34.29 | `blood-native` | 7.39 | **4.64x** |
| P1 | suite-ui | ui_markup_base_core | 112.15 | `rust-native` | 27.88 | **4.02x** |
| P1 | suite-parallel | jsonrpc_rpc_dispatch | 12.62 | `rust-native` | 3.36 | **3.76x** |
| P1 | suite-std | binary_codecs | 52.44 | `rust-native` | 15.06 | **3.48x** |
| P1 | suite-std | graph_algo | 17.05 | `go-native` | 5.23 | **3.26x** |
| P1 | suite-std | cred_i18n_obs | 31.10 | `rust-native` | 12.04 | **2.58x** |
| P1 | suite-parallel | http_router_event_loop | 40.33 | `go-native` | 18.31 | **2.20x** |
| P1 | suite-std | parser_highlight | 67.17 | `rust-native` | 30.64 | **2.19x** |
| P1 | suite-ui | heavy_ui_plot_editor_term | 38.97 | `rust-native` | 18.00 | **2.17x** |
| Watch | suite-std | text_unicode_glob_regex | 27.39 | `rust-native` | 15.79 | **1.73x** |
| Watch | suite-std | std_sort | 17.03 | `rust-native` | 9.87 | **1.73x** |
| Watch | suite-std | math_stats_spatial | 6.43 | `moonbit-native` | 3.75 | **1.71x** |

### 2. Wasm-CM Runtime (`tky-wasm-cm`)

| Severity | Suite | Workload | `tky-wasm-cm` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| P1 | suite-std | graph_algo | 29.23 | `rust-wasm32-wasip2` | 6.71 | **4.36x** |
| P1 | suite-std | binary_codecs | 66.27 | `rust-wasm32-wasip2` | 15.62 | **4.24x** |
| P1 | suite-std | collections_core | 47.10 | `blood-wasm` | 11.80 | **3.99x** |
| P1 | suite-std | std_sort | 26.46 | `rust-wasm32-wasip2` | 12.41 | **2.13x** |
| Watch | suite-std | math_stats_spatial | 11.98 | `rust-wasm32-wasip2` | 6.58 | **1.82x** |
| Watch | suite-std | text_unicode_glob_regex | 49.40 | `rust-wasm32-wasip2` | 27.25 | **1.81x** |
| Watch | suite-std | value_parsers | 34.35 | `rust-wasm32-wasip2` | 19.35 | **1.78x** |

### 3. --dev Runtime (`tky-native` `__dev`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | suite-std | collections_core__dev | 113.65 | `go-native` | 21.49 | **5.29x** |

### 4. Parallel Scaling, Compile (`suite-compile`), & CLI Commands (`cli_commands`)

| Severity | Source | Workload | Metric | Target | Current ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 856.09 | `js-node` | 68.75 | **12.45x** |
| P1 | `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 230.42 | `js-node` | 66.42 | **3.47x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 6.52 | `go-native` | 2.20 | **2.96x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 4.96 | `go-native` | 1.74 | **2.85x** |
| P1 | `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 455.97 | `rust-native` | 176.58 | **2.58x** |
| Watch | `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 141.24 | `rust-native` | 76.08 | **1.86x** |
| Watch | `cli_commands` | dag_12pkg | `check (cold)` | `tky-native` | 65.40 | `blood-native` | 39.94 | **1.64x** |
| Watch | `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.54 | `blood-native` | 2.85 | **1.59x** |
| Watch | `cli_commands` | dag_65pkg | `check (warm)` | `tky-native` | 5.76 | `blood-native` | 3.83 | **1.50x** |

### Separated Structural Noise (JSPI Startup Floor & Wasm-GC Size)

- **`tky-wasm-jspi` (Node.js 26.09–46.76 ms startup floor)**: **18** workload(s) >= 1.50x separated from runtime gaps (median 27.10–221.31 ms; ratio 1.63x–9.81x). Node.js process/JSPI startup dominates short workloads; see `tky-wasm-cm` above for pure Wasm execution speed.
- **Wasm-GC binary size & JSPI RSS baseline differences**: **148** Wasm `size_*` finding(s) (P0=71, P1=71) are tracked separately in `Binary & Wasm Artifact Sizes` / `Unresolved P0/P1 Findings` below because host-GC Wasm (`moonbit-wasm-gc` ~369 B) vs linear-memory runtime bundling is structural and should not obscure execution-speed gaps.

<details>
<summary>Separated `tky-wasm-jspi` runtime rows (18 items)</summary>

| Suite | Workload | `tky-wasm-jspi` ms | Fastest Wasm Peer | Peer ms | Ratio |
| --- | --- | ---: | --- | ---: | ---: |
| suite-std | binary_codecs | 153.31 | `rust-wasm32-wasip2` | 15.62 | 9.81x |
| suite-std | graph_algo | 65.19 | `rust-wasm32-wasip2` | 6.71 | 9.72x |
| suite-core | w4_effect_handlers | 27.10 | `moonbit-wasm-gc` | 2.88 | 9.41x |
| suite-std | collections_core | 96.80 | `blood-wasm` | 11.80 | 8.20x |
| suite-std | cred_i18n_obs | 149.88 | `rust-wasm32-wasip2` | 19.08 | 7.86x |
| suite-std | math_stats_spatial | 41.54 | `rust-wasm32-wasip2` | 6.58 | 6.31x |
| suite-core | w5_simd_math | 31.31 | `moonbit-wasm-gc` | 5.77 | 5.43x |
| suite-std | value_parsers | 98.33 | `rust-wasm32-wasip2` | 19.35 | 5.08x |
| suite-std | std_sort | 56.51 | `rust-wasm32-wasip2` | 12.41 | 4.55x |
| suite-mono | mono_generic_hof_pipeline | 33.34 | `blood-wasm` | 8.23 | 4.05x |
| suite-mono | mono_aos_struct_scan | 44.66 | `rust-wasm32-wasip2` | 12.33 | 3.62x |
| suite-core | w3_buffer_scan | 37.88 | `moonbit-wasm-gc` | 10.95 | 3.46x |
| suite-std | text_unicode_glob_regex | 92.78 | `rust-wasm32-wasip2` | 27.25 | 3.40x |
| suite-core | w2_adt_memory | 41.71 | `moonbit-wasm-gc` | 13.70 | 3.04x |
| suite-mono | mono_narrow_array_i8_f32 | 43.08 | `blood-wasm` | 15.06 | 2.86x |
| suite-core | w1_pure_cpu | 158.56 | `rust-wasm32-wasip2` | 93.35 | 1.70x |
| suite-std | serde_schema_formats_canonical | 221.31 | `rust-wasm32-wasip2` | 131.95 | 1.68x |
| suite-std | serde_schema_formats | 218.48 | `rust-wasm32-wasip2` | 134.29 | 1.63x |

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
| Staging directory | `/tmp/tky-bench-auto-20270102T112037Z-eba487fc` |
| Exclusive lock path | `/tmp/tky-nixos-bench-exclusive.lock` |
| Staging removed | `true` |
| Remaining `/tmp/tky-bench-*` | (empty) |
| Residual processes | `0` |
| Lock released | `true` |
| `cleanupVerified` | `true` |

## Compile & Artifact Sizes (`suite-compile`)

| Workload | Target | Cold Release ms | Warm Leaf ms | Warm Root ms | Cold Dev ms | Warm Leaf Dev ms | Check ms | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Check |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| minimal_hello | `tky-native` | 253.77 | - | - | 141.24 | - | - | 34,800 | 34,784 | - | - | - | ok |
| minimal_hello | `tky-wasm-jspi` | 200.00 | - | - | - | - | - | 18,118 | - | 6,572 | 7,104 | 6,215 | ok |
| minimal_hello | `tky-wasm-cm` | 182.32 | - | - | - | - | - | 22,129 | - | 8,928 | 9,468 | 8,371 | ok |
| minimal_hello | `rust-native` | 1375.30 | - | - | 76.08 | - | - | 429,712 | 336,384 | - | - | - | ok |
| minimal_hello | `rust-wasm32-wasip2` | 193.61 | - | - | - | - | - | 58,093 | - | 20,562 | 22,731 | 18,816 | ok |
| minimal_hello | `go-native` | 1389.14 | - | - | 1013.60 | - | - | 2,337,716 | 1,507,488 | - | - | - | ok |
| minimal_hello | `moonbit-native` | 959.50 | - | - | 785.40 | - | - | 304,944 | 174,576 | - | - | - | ok |
| minimal_hello | `moonbit-wasm-gc` | 657.13 | - | - | - | - | - | 369 | - | 333 | 320 | 292 | ok |
| minimal_hello | `blood-native` | 595.19 | - | - | 240.75 | - | - | 98,360 | 98,352 | - | - | - | ok |
| minimal_hello | `blood-wasm` | 3342.27 | - | - | - | - | - | 2,959 | - | 1,547 | 1,574 | 1,457 | ok |
| dag_12pkg | `tky-native` | 314.62 | 119.12 | 50.87 | 214.71 | 60.72 | 65.64 | 75,272 | 75,256 | - | - | - | ok |
| dag_12pkg | `rust-native` | 1472.63 | 1382.76 | - | - | - | - | 468,936 | 373,048 | - | - | - | ok |
| dag_12pkg | `go-native` | 1413.49 | - | - | 1010.53 | - | - | 2,433,484 | 1,568,928 | - | - | - | ok |
| dag_12pkg | `moonbit-native` | 1378.89 | - | - | - | - | - | 346,224 | 211,568 | - | - | - | ok |
| dag_12pkg | `moonbit-wasm-gc` | 721.40 | - | - | - | - | - | 14,069 | - | 6,162 | 6,557 | 5,866 | ok |
| dag_12pkg | `blood-native` | 730.95 | - | - | - | - | - | 161,536 | 161,528 | - | - | - | ok |
| dag_12pkg | `blood-wasm` | 3478.67 | - | - | - | - | - | 52,176 | - | 15,266 | 16,923 | 14,252 | ok |
| dag_65pkg | `tky-native` | 1184.66 | 274.54 | 249.50 | 637.97 | 229.69 | 461.40 | 947,960 | 947,944 | - | - | - | ok |
| dag_65pkg | `rust-native` | 1789.62 | 1510.93 | - | - | - | - | 1,367,992 | 1,267,752 | - | - | - | ok |
| dag_65pkg | `go-native` | 1558.88 | - | - | 1106.41 | - | - | 2,797,423 | 1,872,032 | - | - | - | ok |
| dag_65pkg | `moonbit-native` | 7112.00 | - | - | - | - | - | 1,728,904 | 1,595,888 | - | - | - | ok |
| dag_65pkg | `moonbit-wasm-gc` | 851.68 | - | - | - | - | - | 110,183 | - | 22,685 | 32,363 | 14,832 | ok |
| dag_65pkg | `blood-native` | 1331.54 | - | - | - | - | - | 317,568 | 317,560 | - | - | - | ok |
| dag_65pkg | `blood-wasm` | 3993.08 | - | - | - | - | - | 185,121 | - | 29,128 | 38,885 | 21,798 | ok |
| selfhost_tky | `tky-native` | - | - | - | - | - | - | 96,872,552 | 96,872,552 | - | - | - | ok |
| selfhost_tky | `tky-wasm-cm` | - | - | - | - | - | - | 66,900,017 | - | 8,423,682 | 14,858,494 | 7,995,763 | ok |

## Basic CLI Commands (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold ms | Warm ms | Check | Note |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 6.52 | 4.96 | ok |  |
| dag_12pkg | `check` | `tky-native` | `tky check` | 65.40 | 4.54 | ok |  |
| dag_12pkg | `test` | `tky-native` | `tky test` | 230.42 | 9.46 | ok |  |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 53.27 | 5.02 | ok |  |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.20 | 1.74 | ok |  |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1674.58 | 23.90 | ok |  |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 850.89 | 70.42 | ok |  |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 140.77 | 12.08 | ok |  |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 322.63 | 99.22 | ok |  |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 17.43 | 2.51 | ok |  |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 611.12 | 25.74 | ok |  |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1212.95 | 65.11 | ok |  |
| dag_12pkg | `check` | `blood-native` | `blood check` | 39.94 | 2.85 | ok |  |
| dag_12pkg | `test` | `blood-native` | `blood test` | 311.22 | 84.15 | ok |  |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 111.76 | 105.10 | ok |  |
| dag_12pkg | `test` | `js-node` | `node --test` | 66.42 | 63.91 | ok |  |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 11.21 | 5.93 | ok |  |
| dag_65pkg | `check` | `tky-native` | `tky check` | 455.97 | 5.76 | ok |  |
| dag_65pkg | `test` | `tky-native` | `tky test` | 856.09 | 8.78 | ok |  |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 186.26 | 6.19 | ok |  |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.18 | 8.74 | ok |  |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1796.02 | 32.02 | ok |  |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 821.94 | 80.14 | ok |  |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 176.58 | 16.96 | ok |  |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1319.50 | 484.88 | ok |  |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 90.87 | 4.46 | ok |  |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 758.72 | 51.08 | ok |  |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3145.13 | 142.59 | ok |  |
| dag_65pkg | `check` | `blood-native` | `blood check` | 233.91 | 3.83 | ok |  |
| dag_65pkg | `test` | `blood-native` | `blood test` | 838.36 | 112.63 | ok |  |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 294.79 | 282.01 | ok |  |
| dag_65pkg | `test` | `js-node` | `node --test` | 68.75 | 70.16 | ok |  |

## Representative --dev vs --release Runtime Overhead

| Suite | Workload | Target | Release ms | Dev ms | Dev/Release |
| --- | --- | --- | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 96.38 | 141.05 | 1.46x |
| suite-core | w1_pure_cpu | `rust-native` | 82.39 | 155.70 | 1.89x |
| suite-core | w1_pure_cpu | `go-native` | 134.93 | 147.92 | 1.10x |
| suite-core | w1_pure_cpu | `moonbit-native` | 83.10 | 138.46 | 1.67x |
| suite-core | w1_pure_cpu | `blood-native` | 124.59 | 157.17 | 1.26x |
| suite-core | w2_adt_memory | `tky-native` | 12.29 | 12.26 | 1.00x |
| suite-core | w2_adt_memory | `rust-native` | 11.92 | 18.86 | 1.58x |
| suite-core | w2_adt_memory | `go-native` | 9.22 | 14.64 | 1.59x |
| suite-core | w2_adt_memory | `moonbit-native` | 15.03 | 16.75 | 1.11x |
| suite-core | w2_adt_memory | `blood-native` | 12.04 | 14.70 | 1.22x |
| suite-std | collections_core | `tky-native` | 34.29 | 113.65 | 3.31x |
| suite-std | collections_core | `rust-native` | 11.81 | 53.59 | 4.54x |
| suite-std | collections_core | `go-native` | 12.04 | 21.49 | 1.78x |
| suite-std | collections_core | `moonbit-native` | 20.26 | 38.06 | 1.88x |
| suite-std | collections_core | `blood-native` | 7.39 | 26.45 | 3.58x |

## Runtime & Competitor Ratios

| Suite | Workload | Target | Profile | Runtime | Median ms | Min ms | P95 ms | Max ms | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | `tky/nsh` | Compile ms | Peak RSS KiB | Peak RSS MiB | Live Allocs |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | release | native | 96.38 | 96.23 | 105.09 | 107.25 | 0.71x | 1.16x | 0.77x | 1.17x | 0.36x | - | 696.90 | 2396.00 | 2.34 | 0 |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | release | wasmtime | 126.27 | 125.32 | 136.80 | 139.30 | - | 0.95x | 0.85x | 1.35x | - | - | 637.54 | 20544.00 | 20.06 | - |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | release | node-jspi | 158.56 | 152.84 | 160.92 | 161.50 | - | 1.20x | 1.06x | 1.70x | - | - | 614.97 | 65692.00 | 64.15 | - |
| suite-core | w1_pure_cpu | `rust-wasm32-wasip2` | release | wasmtime | 93.35 | 92.12 | 93.86 | 93.88 | - | - | - | - | - | - | 9.95 | 20396.00 | 19.92 | - |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | release | wasmtime-gc | 132.65 | 131.78 | 133.68 | 133.89 | - | - | - | - | - | - | 673.20 | 18324.00 | 17.89 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | release | wasmtime-wasip1 | 149.00 | 148.20 | 149.37 | 149.45 | - | - | - | - | - | - | 3310.21 | 19068.00 | 18.62 | - |
| suite-core | w1_pure_cpu | `rust-native` | release | native | 82.39 | 82.07 | 83.59 | 83.81 | - | - | - | - | - | - | 11.96 | 2280.00 | 2.23 | - |
| suite-core | w1_pure_cpu | `go-native` | release | native | 134.93 | 132.75 | 136.63 | 136.72 | - | - | - | - | - | - | 52.09 | 2200.00 | 2.15 | - |
| suite-core | w1_pure_cpu | `moonbit-native` | release | native | 83.10 | 82.56 | 83.29 | 83.33 | - | - | - | - | - | - | 1122.65 | 2336.00 | 2.28 | - |
| suite-core | w1_pure_cpu | `blood-native` | release | native | 124.59 | 124.28 | 125.29 | 125.44 | - | - | - | - | - | - | 702.47 | 2008.00 | 1.96 | - |
| suite-core | w1_pure_cpu | `js-node` | release | node-v8 | 266.93 | 265.16 | 267.54 | 267.66 | - | - | - | - | - | - | - | 66876.00 | 65.31 | - |
| suite-core | w2_adt_memory | `tky-native` | release | native | 12.29 | 11.05 | 13.41 | 13.46 | 1.33x | 0.82x | 1.02x | 1.03x | 0.20x | - | 696.90 | 20976.00 | 20.48 | 0 |
| suite-core | w2_adt_memory | `tky-wasm-cm` | release | wasmtime | 16.93 | 14.50 | 17.28 | 17.29 | - | 1.24x | 1.19x | 1.19x | - | - | 637.54 | 39300.00 | 38.38 | - |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | release | node-jspi | 41.71 | 41.24 | 42.26 | 42.26 | - | 3.04x | 2.93x | 2.92x | - | - | 614.97 | 84784.00 | 82.80 | - |
| suite-core | w2_adt_memory | `rust-wasm32-wasip2` | release | wasmtime | 14.28 | 12.57 | 14.56 | 14.58 | - | - | - | - | - | - | 9.95 | 32772.00 | 32.00 | - |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | release | wasmtime-gc | 13.70 | 13.19 | 14.52 | 14.70 | - | - | - | - | - | - | 673.20 | 36428.00 | 35.57 | - |
| suite-core | w2_adt_memory | `blood-wasm` | release | wasmtime-wasip1 | 14.24 | 13.95 | 15.59 | 15.61 | - | - | - | - | - | - | 141.11 | 31012.00 | 30.29 | - |
| suite-core | w2_adt_memory | `rust-native` | release | native | 11.92 | 10.00 | 12.27 | 12.34 | - | - | - | - | - | - | 11.96 | 14472.00 | 14.13 | - |
| suite-core | w2_adt_memory | `go-native` | release | native | 9.22 | 8.70 | 10.42 | 10.54 | - | - | - | - | - | - | 52.09 | 12696.00 | 12.40 | - |
| suite-core | w2_adt_memory | `moonbit-native` | release | native | 15.03 | 14.57 | 16.22 | 16.28 | - | - | - | - | - | - | 1122.65 | 20720.00 | 20.23 | - |
| suite-core | w2_adt_memory | `blood-native` | release | native | 12.04 | 11.57 | 13.21 | 13.45 | - | - | - | - | - | - | 702.47 | 14424.00 | 14.09 | - |
| suite-core | w2_adt_memory | `js-node` | release | node-v8 | 62.35 | 61.29 | 62.97 | 63.04 | - | - | - | - | - | - | - | 106476.00 | 103.98 | - |
| suite-core | w3_buffer_scan | `tky-native` | release | native | 7.96 | 7.48 | 8.56 | 8.68 | 0.97x | 1.09x | 1.12x | 1.05x | 0.14x | - | 696.90 | 9992.00 | 9.76 | 0 |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | release | wasmtime | 10.55 | 9.96 | 11.41 | 11.56 | - | 0.96x | 0.76x | 0.94x | - | - | 637.54 | 28208.00 | 27.55 | - |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | release | node-jspi | 37.88 | 35.27 | 38.69 | 38.88 | - | 3.46x | 2.72x | 3.37x | - | - | 614.97 | 73364.00 | 71.64 | - |
| suite-core | w3_buffer_scan | `rust-wasm32-wasip2` | release | wasmtime | 11.23 | 10.04 | 11.77 | 11.89 | - | - | - | - | - | - | 9.95 | 28104.00 | 27.45 | - |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 10.95 | 10.77 | 11.38 | 11.47 | - | - | - | - | - | - | 673.20 | 25500.00 | 24.90 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | release | wasmtime-wasip1 | 13.93 | 13.37 | 14.31 | 14.35 | - | - | - | - | - | - | 136.65 | 26276.00 | 25.66 | - |
| suite-core | w3_buffer_scan | `rust-native` | release | native | 7.55 | 7.50 | 8.00 | 8.02 | - | - | - | - | - | - | 11.96 | 9880.00 | 9.65 | - |
| suite-core | w3_buffer_scan | `go-native` | release | native | 8.23 | 7.91 | 8.40 | 8.42 | - | - | - | - | - | - | 52.09 | 10392.00 | 10.15 | - |
| suite-core | w3_buffer_scan | `moonbit-native` | release | native | 7.31 | 6.72 | 7.38 | 7.39 | - | - | - | - | - | - | 1122.65 | 9848.00 | 9.62 | - |
| suite-core | w3_buffer_scan | `blood-native` | release | native | 7.08 | 6.91 | 7.94 | 8.00 | - | - | - | - | - | - | 702.47 | 9816.00 | 9.59 | - |
| suite-core | w3_buffer_scan | `js-node` | release | node-v8 | 55.77 | 55.10 | 56.33 | 56.40 | - | - | - | - | - | - | - | 76132.00 | 74.35 | - |
| suite-core | w4_effect_handlers | `tky-native` | release | native | 1.40 | 1.34 | 2.55 | 2.78 | 0.85x | 1.04x | 1.02x | 1.02x | 0.05x | - | 696.90 | 2516.00 | 2.46 | 0 |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | release | wasmtime | 3.60 | 3.35 | 4.53 | 4.65 | - | 1.25x | 1.21x | 0.91x | - | - | 637.54 | 20908.00 | 20.42 | - |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | release | node-jspi | 27.10 | 26.26 | 29.88 | 30.50 | - | 9.41x | 9.12x | 6.84x | - | - | 614.97 | 64504.00 | 62.99 | - |
| suite-core | w4_effect_handlers | `rust-wasm32-wasip2` | release | wasmtime | 3.96 | 3.30 | 4.29 | 4.33 | - | - | - | - | - | - | 9.95 | 20524.00 | 20.04 | - |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | release | wasmtime-gc | 2.88 | 2.81 | 2.94 | 2.95 | - | - | - | - | - | - | 673.20 | 18160.00 | 17.73 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | release | wasmtime-wasip1 | 2.97 | 2.87 | 3.30 | 3.30 | - | - | - | - | - | - | 112.06 | 19192.00 | 18.74 | - |
| suite-core | w4_effect_handlers | `rust-native` | release | native | 1.37 | 1.35 | 1.42 | 1.43 | - | - | - | - | - | - | 11.96 | 2228.00 | 2.18 | - |
| suite-core | w4_effect_handlers | `go-native` | release | native | 1.64 | 1.61 | 1.68 | 1.68 | - | - | - | - | - | - | 52.09 | 2200.00 | 2.15 | - |
| suite-core | w4_effect_handlers | `moonbit-native` | release | native | 1.34 | 1.30 | 1.39 | 1.40 | - | - | - | - | - | - | 1122.65 | 2312.00 | 2.26 | - |
| suite-core | w4_effect_handlers | `blood-native` | release | native | 1.37 | 1.33 | 2.37 | 2.40 | - | - | - | - | - | - | 702.47 | 1944.00 | 1.90 | - |
| suite-core | w4_effect_handlers | `js-node` | release | node-v8 | 28.87 | 28.15 | 29.36 | 29.42 | - | - | - | - | - | - | - | 61480.00 | 60.04 | - |
| suite-core | w5_simd_math | `tky-native` | release | native | 4.15 | 3.85 | 4.63 | 4.73 | 1.00x | 1.10x | 1.28x | 1.01x | 0.11x | - | 696.90 | 2344.00 | 2.29 | 0 |
| suite-core | w5_simd_math | `tky-wasm-cm` | release | wasmtime | 6.66 | 6.49 | 7.79 | 7.89 | - | 1.15x | 1.09x | 0.99x | - | - | 637.54 | 20632.00 | 20.15 | - |
| suite-core | w5_simd_math | `tky-wasm-jspi` | release | node-jspi | 31.31 | 30.22 | 33.79 | 33.93 | - | 5.43x | 5.12x | 4.65x | - | - | 614.97 | 65228.00 | 63.70 | - |
| suite-core | w5_simd_math | `rust-wasm32-wasip2` | release | wasmtime | 6.73 | 5.97 | 7.12 | 7.14 | - | - | - | - | - | - | 9.95 | 20496.00 | 20.02 | - |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | release | wasmtime-gc | 5.77 | 5.57 | 5.78 | 5.78 | - | - | - | - | - | - | 673.20 | 18112.00 | 17.69 | - |
| suite-core | w5_simd_math | `blood-wasm` | release | wasmtime-wasip1 | 6.11 | 5.60 | 6.61 | 6.74 | - | - | - | - | - | - | 131.83 | 18896.00 | 18.45 | - |
| suite-core | w5_simd_math | `rust-native` | release | native | 4.09 | 4.08 | 4.13 | 4.13 | - | - | - | - | - | - | 11.96 | 2232.00 | 2.18 | - |
| suite-core | w5_simd_math | `go-native` | release | native | 4.13 | 4.11 | 4.19 | 4.20 | - | - | - | - | - | - | 52.09 | 2200.00 | 2.15 | - |
| suite-core | w5_simd_math | `moonbit-native` | release | native | 3.78 | 3.76 | 3.81 | 3.82 | - | - | - | - | - | - | 1122.65 | 2208.00 | 2.16 | - |
| suite-core | w5_simd_math | `blood-native` | release | native | 3.25 | 3.04 | 3.95 | 3.97 | - | - | - | - | - | - | 702.47 | 2072.00 | 2.02 | - |
| suite-core | w5_simd_math | `js-node` | release | node-v8 | 39.49 | 39.18 | 40.48 | 40.66 | - | - | - | - | - | - | - | 69296.00 | 67.67 | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | dev | native | 141.05 | 136.75 | 142.02 | 142.09 | 0.95x | 1.02x | 0.90x | 0.91x | - | - | 472.91 | 2440.00 | 2.38 | 0 |
| suite-core | w1_pure_cpu__dev | `rust-native` | dev | native | 155.70 | 155.00 | 156.41 | 156.50 | - | - | - | - | - | - | 10.82 | 2296.00 | 2.24 | - |
| suite-core | w1_pure_cpu__dev | `go-native` | dev | native | 147.92 | 147.13 | 151.05 | 151.50 | - | - | - | - | - | - | 59.72 | 2264.00 | 2.21 | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | dev | native | 138.46 | 130.18 | 140.69 | 141.24 | - | - | - | - | - | - | 825.72 | 2472.00 | 2.41 | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | dev | native | 157.17 | 153.67 | 160.11 | 160.36 | - | - | - | - | - | - | 153.64 | 2236.00 | 2.18 | - |
| suite-core | w2_adt_memory__dev | `tky-native` | dev | native | 12.26 | 11.26 | 15.42 | 15.67 | 0.84x | 0.73x | 0.83x | 0.65x | - | - | 472.91 | 20916.00 | 20.43 | 0 |
| suite-core | w2_adt_memory__dev | `rust-native` | dev | native | 18.86 | 17.35 | 19.74 | 19.90 | - | - | - | - | - | - | 10.88 | 14584.00 | 14.24 | - |
| suite-core | w2_adt_memory__dev | `go-native` | dev | native | 14.64 | 14.04 | 15.12 | 15.12 | - | - | - | - | - | - | 18.51 | 12760.00 | 12.46 | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | dev | native | 16.75 | 12.90 | 17.92 | 17.97 | - | - | - | - | - | - | 41.56 | 20812.00 | 20.32 | - |
| suite-core | w2_adt_memory__dev | `blood-native` | dev | native | 14.70 | 12.95 | 15.88 | 15.96 | - | - | - | - | - | - | 16.59 | 14656.00 | 14.31 | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | release | native | 9.49 | 9.09 | 10.36 | 10.55 | 1.04x | 0.41x | 1.37x | 1.11x | 0.07x | - | 492.39 | 9572.00 | 9.35 | 0 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | release | wasmtime | 10.61 | 10.34 | 11.61 | 11.66 | - | 0.24x | 0.81x | 0.86x | - | - | 441.52 | 28512.00 | 27.84 | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | release | node-jspi | 44.66 | 44.47 | 50.19 | 50.56 | - | 1.01x | 3.43x | 3.62x | - | - | 416.70 | 73944.00 | 72.21 | - |
| suite-mono | mono_aos_struct_scan | `rust-wasm32-wasip2` | release | wasmtime | 12.33 | 11.96 | 12.99 | 13.04 | - | - | - | - | - | - | 9.91 | 28116.00 | 27.46 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 44.15 | 43.47 | 45.67 | 45.98 | - | - | - | - | - | - | 671.81 | 83164.00 | 81.21 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | release | wasmtime-wasip1 | 13.02 | 12.25 | 13.71 | 13.86 | - | - | - | - | - | - | 128.90 | 26388.00 | 25.77 | - |
| suite-mono | mono_aos_struct_scan | `rust-native` | release | native | 8.56 | 8.34 | 9.18 | 9.30 | - | - | - | - | - | - | 11.73 | 9880.00 | 9.65 | - |
| suite-mono | mono_aos_struct_scan | `go-native` | release | native | 9.15 | 8.94 | 9.62 | 9.62 | - | - | - | - | - | - | 53.02 | 10320.00 | 10.08 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | release | native | 23.19 | 22.34 | 23.60 | 23.66 | - | - | - | - | - | - | 1167.48 | 15624.00 | 15.26 | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | release | native | 6.93 | 6.45 | 7.87 | 7.92 | - | - | - | - | - | - | 593.15 | 9880.00 | 9.65 | - |
| suite-mono | mono_aos_struct_scan | `js-node` | release | node-v8 | 144.51 | 141.03 | 147.97 | 148.15 | - | - | - | - | - | - | - | 254232.00 | 248.27 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | release | native | 12.72 | 12.06 | 13.74 | 13.83 | 0.84x | 0.92x | 1.22x | 0.90x | 0.16x | - | 492.39 | 9592.00 | 9.37 | 0 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | release | wasmtime | 15.77 | 15.24 | 18.60 | 19.03 | - | 0.67x | 1.05x | 0.85x | - | - | 441.52 | 30240.00 | 29.53 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | release | node-jspi | 43.08 | 42.38 | 45.08 | 45.32 | - | 1.84x | 2.86x | 2.31x | - | - | 416.70 | 76004.00 | 74.22 | - |
| suite-mono | mono_narrow_array_i8_f32 | `rust-wasm32-wasip2` | release | wasmtime | 18.64 | 18.18 | 20.33 | 20.57 | - | - | - | - | - | - | 9.91 | 29512.00 | 28.82 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | release | wasmtime-gc | 23.40 | 23.09 | 23.47 | 23.48 | - | - | - | - | - | - | 671.81 | 27484.00 | 26.84 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | release | wasmtime-wasip1 | 15.06 | 14.65 | 15.30 | 15.31 | - | - | - | - | - | - | 127.44 | 26348.00 | 25.73 | - |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | release | native | 14.10 | 13.63 | 14.28 | 14.32 | - | - | - | - | - | - | 11.73 | 11800.00 | 11.52 | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | release | native | 15.06 | 14.98 | 15.26 | 15.27 | - | - | - | - | - | - | 53.02 | 12240.00 | 11.95 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | release | native | 13.81 | 13.70 | 14.04 | 14.06 | - | - | - | - | - | - | 1167.48 | 9832.00 | 9.60 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | release | native | 10.40 | 9.94 | 11.94 | 12.05 | - | - | - | - | - | - | 593.15 | 9820.00 | 9.59 | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | release | node-v8 | 79.05 | 78.22 | 80.48 | 80.74 | - | - | - | - | - | - | - | 78144.00 | 76.31 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | release | native | 5.40 | 5.09 | 6.06 | 6.12 | 0.94x | 0.58x | 1.13x | 1.03x | 0.08x | - | 492.39 | 8976.00 | 8.77 | 0 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | release | wasmtime | 8.02 | 7.49 | 9.00 | 9.07 | - | 0.44x | 0.97x | 0.94x | - | - | 441.52 | 29900.00 | 29.20 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | release | node-jspi | 33.34 | 32.22 | 35.21 | 35.34 | - | 1.83x | 4.05x | 3.91x | - | - | 416.70 | 75256.00 | 73.49 | - |
| suite-mono | mono_generic_hof_pipeline | `rust-wasm32-wasip2` | release | wasmtime | 8.52 | 7.50 | 9.12 | 9.23 | - | - | - | - | - | - | 9.91 | 32252.00 | 31.50 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | release | wasmtime-gc | 18.20 | 17.93 | 19.89 | 20.10 | - | - | - | - | - | - | 671.81 | 33456.00 | 32.67 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | release | wasmtime-wasip1 | 8.23 | 7.63 | 8.79 | 8.89 | - | - | - | - | - | - | 162.54 | 26512.00 | 25.89 | - |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | release | native | 5.25 | 5.14 | 5.54 | 5.56 | - | - | - | - | - | - | 11.73 | 13976.00 | 13.65 | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | release | native | 5.73 | 5.39 | 5.78 | 5.80 | - | - | - | - | - | - | 53.02 | 14672.00 | 14.33 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | release | native | 9.33 | 9.24 | 9.77 | 9.79 | - | - | - | - | - | - | 1167.48 | 17544.00 | 17.13 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | release | native | 4.78 | 4.47 | 5.42 | 5.47 | - | - | - | - | - | - | 593.15 | 9820.00 | 9.59 | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | release | node-v8 | 69.74 | 65.93 | 71.07 | 71.14 | - | - | - | - | - | - | - | 132068.00 | 128.97 | - |
| suite-parallel | fiber_spawn_join | `tky-native` | release | native | 3.37 | 3.21 | 3.49 | 3.50 | 1.05x | - | 1.08x | 0.86x | - | - | 2398.77 | 7492.00 | 7.32 | 0 |
| suite-parallel | fiber_spawn_join | `rust-native` | release | native | 3.93 | 3.89 | 4.02 | 4.04 | - | - | - | - | - | - | 20.46 | 5964.00 | 5.82 | - |
| suite-parallel | fiber_spawn_join | `go-native` | release | native | 3.22 | 3.10 | 3.23 | 3.23 | - | - | - | - | - | - | 50.75 | 5156.00 | 5.04 | - |
| suite-parallel | fiber_spawn_join | `blood-native` | release | native | 3.11 | 3.06 | 3.31 | 3.33 | - | - | - | - | - | - | 1350.53 | 3812.00 | 3.72 | - |
| suite-parallel | parallel_map_chunked | `tky-native` | release | native | 2.87 | 2.82 | 3.20 | 3.28 | 0.96x | - | 1.03x | 1.03x | - | - | 2398.77 | 3200.00 | 3.13 | 0 |
| suite-parallel | parallel_map_chunked | `rust-native` | release | native | 2.79 | 2.77 | 2.88 | 2.89 | - | - | - | - | - | - | 20.46 | 3584.00 | 3.50 | - |
| suite-parallel | parallel_map_chunked | `go-native` | release | native | 2.99 | 2.98 | 3.10 | 3.12 | - | - | - | - | - | - | 50.75 | 2724.00 | 2.66 | - |
| suite-parallel | parallel_map_chunked | `blood-native` | release | native | 2.80 | 2.70 | 3.52 | 3.52 | - | - | - | - | - | - | 1350.53 | 2976.00 | 2.91 | - |
| suite-parallel | work_stealing_scale | `tky-native` | release | native | 3.44 | 3.39 | 3.49 | 3.50 | 0.91x | - | 1.03x | 1.01x | - | - | 2398.77 | 3120.00 | 3.05 | 0 |
| suite-parallel | work_stealing_scale | `rust-native` | release | native | 3.40 | 3.36 | 3.47 | 3.49 | - | - | - | - | - | - | 20.46 | 3340.00 | 3.26 | - |
| suite-parallel | work_stealing_scale | `go-native` | release | native | 3.76 | 3.72 | 3.81 | 3.81 | - | - | - | - | - | - | 50.75 | 2852.00 | 2.79 | - |
| suite-parallel | work_stealing_scale | `blood-native` | release | native | 3.33 | 3.31 | 3.38 | 3.38 | - | - | - | - | - | - | 1350.53 | 2848.00 | 2.78 | - |
| suite-parallel | rpc_pubsub | `tky-native` | release | native | 29.31 | 28.45 | 30.87 | 31.04 | 13.70x | - | - | 9.55x | 0.68x | - | 2398.77 | 4788.00 | 4.68 | 0 |
| suite-parallel | rpc_pubsub | `rust-native` | release | native | 3.07 | 2.91 | 3.18 | 3.21 | - | - | - | - | - | - | 20.46 | 3552.00 | 3.47 | - |
| suite-parallel | rpc_pubsub | `go-native` | release | native | 2.14 | 2.06 | 3.35 | 3.35 | - | - | - | - | - | - | 50.75 | 2340.00 | 2.29 | - |
| suite-parallel | rpc_pubsub | `js-node` | release | node-v8 | 43.08 | 42.20 | 43.92 | 44.07 | - | - | - | - | - | - | - | 75672.00 | 73.90 | - |
| suite-parallel | concurrent_sync_pool | `tky-native` | release | native | 22.24 | 22.13 | 22.49 | 22.54 | 5.57x | - | - | 5.33x | - | - | 1874.69 | 5876.00 | 5.74 | 0 |
| suite-parallel | concurrent_sync_pool | `rust-native` | release | native | 4.17 | 4.15 | 4.25 | 4.25 | - | - | - | - | - | - | 17.78 | 4112.00 | 4.02 | - |
| suite-parallel | concurrent_sync_pool | `go-native` | release | native | 3.99 | 3.84 | 4.06 | 4.07 | - | - | - | - | - | - | 52.18 | 5084.00 | 4.96 | - |
| suite-parallel | stream_pipeline | `tky-native` | release | native | 27.25 | 26.92 | 28.54 | 28.73 | 3.34x | - | - | 4.86x | 0.13x | - | 1797.71 | 4696.00 | 4.59 | 0 |
| suite-parallel | stream_pipeline | `rust-native` | release | native | 5.61 | 5.42 | 5.84 | 5.86 | - | - | - | - | - | - | 16.48 | 3584.00 | 3.50 | - |
| suite-parallel | stream_pipeline | `go-native` | release | native | 8.16 | 7.90 | 10.23 | 10.44 | - | - | - | - | - | - | 49.40 | 4064.00 | 3.97 | - |
| suite-parallel | stream_pipeline | `js-node` | release | node-v8 | 212.26 | 208.21 | 220.98 | 221.86 | - | - | - | - | - | - | - | 85172.00 | 83.18 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | release | native | 12.62 | 12.40 | 13.52 | 13.67 | 1.68x | - | - | 3.76x | 0.38x | - | 5614.53 | 4692.00 | 4.58 | 0 |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | release | wasmtime | 23.01 | 21.96 | 23.12 | 23.12 | - | - | - | - | - | - | 5702.09 | 25768.00 | 25.16 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `rust-native` | release | native | 3.36 | 3.28 | 3.58 | 3.63 | - | - | - | - | - | - | 19.48 | 2644.00 | 2.58 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `go-native` | release | native | 7.49 | 7.16 | 8.88 | 8.94 | - | - | - | - | - | - | 64.92 | 7632.00 | 7.45 | - |
| suite-parallel | jsonrpc_rpc_dispatch | `js-node` | release | node-v8 | 33.29 | 32.26 | 35.97 | 36.48 | - | - | - | - | - | - | - | 66456.00 | 64.90 | - |
| suite-parallel | http_router_event_loop | `tky-native` | release | native | 40.33 | 40.11 | 41.29 | 41.37 | 2.20x | - | - | 2.15x | - | - | 5570.47 | 5600.00 | 5.47 | 0 |
| suite-parallel | http_router_event_loop | `rust-native` | release | native | 18.72 | 18.38 | 19.67 | 19.86 | - | - | - | - | - | - | 27.51 | 2868.00 | 2.80 | - |
| suite-parallel | http_router_event_loop | `go-native` | release | native | 18.31 | 18.14 | 18.82 | 18.92 | - | - | - | - | - | - | 158.47 | 13052.00 | 12.75 | - |
| suite-std | std_sort | `tky-native` | release | native | 17.03 | 16.70 | 19.54 | 20.08 | 1.07x | 1.04x | 1.48x | 1.73x | 0.27x | - | 562.37 | 4160.00 | 4.06 | 0 |
| suite-std | std_sort | `tky-wasm-cm` | release | wasmtime | 26.46 | 24.76 | 27.12 | 27.19 | - | 0.80x | 1.48x | 2.13x | - | - | 514.49 | 24460.00 | 23.89 | - |
| suite-std | std_sort | `tky-wasm-jspi` | release | node-jspi | 56.51 | 55.16 | 57.29 | 57.30 | - | 1.72x | 3.16x | 4.55x | - | - | 509.26 | 71092.00 | 69.43 | - |
| suite-std | std_sort | `rust-native` | release | native | 9.87 | 8.24 | 10.57 | 10.73 | - | - | - | - | - | - | 13.01 | 4260.00 | 4.16 | - |
| suite-std | std_sort | `rust-wasm32-wasip2` | release | wasmtime | 12.41 | 12.01 | 12.57 | 12.60 | - | - | - | - | - | - | 10.86 | 21848.00 | 21.34 | - |
| suite-std | std_sort | `go-native` | release | native | 15.85 | 15.75 | 16.35 | 16.37 | - | - | - | - | - | - | 62.32 | 6388.00 | 6.24 | - |
| suite-std | std_sort | `moonbit-native` | release | native | 16.39 | 16.13 | 17.48 | 17.75 | - | - | - | - | - | - | 1383.33 | 3472.00 | 3.39 | - |
| suite-std | std_sort | `moonbit-wasm-gc` | release | wasmtime-gc | 32.91 | 32.63 | 39.09 | 40.59 | - | - | - | - | - | - | 677.63 | 25204.00 | 24.61 | - |
| suite-std | std_sort | `blood-native` | release | native | 11.50 | 11.29 | 13.00 | 13.37 | - | - | - | - | - | - | 865.79 | 2916.00 | 2.85 | - |
| suite-std | std_sort | `blood-wasm` | release | wasmtime-wasip1 | 17.88 | 16.47 | 18.62 | 18.63 | - | - | - | - | - | - | 513.09 | 19644.00 | 19.18 | - |
| suite-std | std_sort | `js-node` | release | node-v8 | 63.45 | 63.17 | 70.51 | 72.17 | - | - | - | - | - | - | - | 78072.00 | 76.24 | - |
| suite-std | collections_core | `tky-native` | release | native | 34.29 | 33.65 | 35.71 | 35.99 | 2.85x | 1.69x | 4.64x | 2.90x | 0.62x | - | 1931.20 | 6624.00 | 6.47 | 0 |
| suite-std | collections_core | `tky-wasm-cm` | release | wasmtime | 47.10 | 46.35 | 47.81 | 47.83 | - | 1.81x | 3.99x | 3.38x | - | - | 2035.17 | 26732.00 | 26.11 | - |
| suite-std | collections_core | `tky-wasm-jspi` | release | node-jspi | 96.80 | 95.44 | 98.04 | 98.32 | - | 3.72x | 8.20x | 6.94x | - | - | 2009.55 | 77460.00 | 75.64 | - |
| suite-std | collections_core | `rust-native` | release | native | 11.81 | 9.89 | 12.06 | 12.10 | - | - | - | - | - | - | 18.84 | 3840.00 | 3.75 | - |
| suite-std | collections_core | `rust-wasm32-wasip2` | release | wasmtime | 13.94 | 13.62 | 15.06 | 15.33 | - | - | - | - | - | - | 11.75 | 21472.00 | 20.97 | - |
| suite-std | collections_core | `go-native` | release | native | 12.04 | 11.89 | 12.35 | 12.41 | - | - | - | - | - | - | 57.06 | 6764.00 | 6.61 | - |
| suite-std | collections_core | `moonbit-native` | release | native | 20.26 | 20.07 | 20.56 | 20.57 | - | - | - | - | - | - | 1523.82 | 4140.00 | 4.04 | - |
| suite-std | collections_core | `moonbit-wasm-gc` | release | wasmtime-gc | 25.99 | 25.63 | 26.63 | 26.74 | - | - | - | - | - | - | 706.77 | 26352.00 | 25.73 | - |
| suite-std | collections_core | `blood-native` | release | native | 7.39 | 6.74 | 8.18 | 8.27 | - | - | - | - | - | - | 729.11 | 3144.00 | 3.07 | - |
| suite-std | collections_core | `blood-wasm` | release | wasmtime-wasip1 | 11.80 | 11.30 | 14.04 | 14.10 | - | - | - | - | - | - | 343.53 | 19904.00 | 19.44 | - |
| suite-std | collections_core | `js-node` | release | node-v8 | 55.28 | 52.32 | 56.09 | 56.25 | - | - | - | - | - | - | - | 81392.00 | 79.48 | - |
| suite-std | graph_algo | `tky-native` | release | native | 17.05 | 16.87 | 19.96 | 20.68 | 3.26x | 2.99x | - | 2.86x | 0.41x | - | 2038.86 | 4916.00 | 4.80 | 0 |
| suite-std | graph_algo | `tky-wasm-cm` | release | wasmtime | 29.23 | 27.86 | 30.67 | 30.84 | - | 3.06x | - | 4.36x | - | - | 2061.60 | 24304.00 | 23.73 | - |
| suite-std | graph_algo | `tky-wasm-jspi` | release | node-jspi | 65.19 | 63.22 | 67.43 | 67.45 | - | 6.83x | - | 9.72x | - | - | 2231.87 | 76664.00 | 74.87 | - |
| suite-std | graph_algo | `rust-native` | release | native | 5.97 | 3.84 | 6.13 | 6.14 | - | - | - | - | - | - | 20.13 | 3836.00 | 3.75 | - |
| suite-std | graph_algo | `rust-wasm32-wasip2` | release | wasmtime | 6.71 | 6.56 | 6.82 | 6.85 | - | - | - | - | - | - | 13.69 | 21556.00 | 21.05 | - |
| suite-std | graph_algo | `go-native` | release | native | 5.23 | 5.15 | 5.34 | 5.36 | - | - | - | - | - | - | 73.72 | 4832.00 | 4.72 | - |
| suite-std | graph_algo | `moonbit-native` | release | native | 5.70 | 5.61 | 7.20 | 7.53 | - | - | - | - | - | - | 1586.97 | 3008.00 | 2.94 | - |
| suite-std | graph_algo | `moonbit-wasm-gc` | release | wasmtime-gc | 9.54 | 9.52 | 12.76 | 12.93 | - | - | - | - | - | - | 697.98 | 21064.00 | 20.57 | - |
| suite-std | graph_algo | `js-node` | release | node-v8 | 41.60 | 40.97 | 43.42 | 43.48 | - | - | - | - | - | - | - | 73468.00 | 71.75 | - |
| suite-std | math_stats_spatial | `tky-native` | release | native | 6.43 | 5.81 | 8.21 | 8.56 | 1.41x | 1.71x | - | 1.09x | 0.17x | - | 1856.11 | 2868.00 | 2.80 | 0 |
| suite-std | math_stats_spatial | `tky-wasm-cm` | release | wasmtime | 11.98 | 10.31 | 13.59 | 13.63 | - | 1.52x | - | 1.82x | - | - | 2001.77 | 21020.00 | 20.53 | - |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | release | node-jspi | 41.54 | 41.20 | 44.95 | 44.98 | - | 5.27x | - | 6.31x | - | - | 1824.25 | 75952.00 | 74.17 | - |
| suite-std | math_stats_spatial | `rust-native` | release | native | 5.90 | 3.63 | 6.06 | 6.07 | - | - | - | - | - | - | 19.58 | 2304.00 | 2.25 | - |
| suite-std | math_stats_spatial | `rust-wasm32-wasip2` | release | wasmtime | 6.58 | 6.46 | 6.74 | 6.76 | - | - | - | - | - | - | 12.34 | 20224.00 | 19.75 | - |
| suite-std | math_stats_spatial | `go-native` | release | native | 4.56 | 4.48 | 4.67 | 4.69 | - | - | - | - | - | - | 63.09 | 3564.00 | 3.48 | - |
| suite-std | math_stats_spatial | `moonbit-native` | release | native | 3.75 | 3.73 | 4.00 | 4.04 | - | - | - | - | - | - | 1294.99 | 2272.00 | 2.22 | - |
| suite-std | math_stats_spatial | `moonbit-wasm-gc` | release | wasmtime-gc | 7.88 | 7.77 | 10.02 | 10.03 | - | - | - | - | - | - | 674.67 | 18380.00 | 17.95 | - |
| suite-std | math_stats_spatial | `js-node` | release | node-v8 | 37.14 | 36.13 | 38.52 | 38.70 | - | - | - | - | - | - | - | 70312.00 | 68.66 | - |
| suite-std | cred_i18n_obs | `tky-native` | release | native | 31.10 | 29.01 | 31.38 | 31.41 | 2.40x | - | - | 2.58x | 0.41x | - | 3718.25 | 5564.00 | 5.43 | 0 |
| suite-std | cred_i18n_obs | `tky-wasm-jspi` | release | node-jspi | 149.88 | 149.09 | 163.41 | 165.95 | - | - | - | 7.86x | - | - | 3624.51 | 96364.00 | 94.11 | - |
| suite-std | cred_i18n_obs | `rust-native` | release | native | 12.04 | 9.67 | 12.25 | 12.30 | - | - | - | - | - | - | 44.64 | 3168.00 | 3.09 | - |
| suite-std | cred_i18n_obs | `rust-wasm32-wasip2` | release | wasmtime | 19.08 | 18.99 | 19.38 | 19.44 | - | - | - | - | - | - | 31.53 | 21456.00 | 20.95 | - |
| suite-std | cred_i18n_obs | `go-native` | release | native | 12.94 | 12.38 | 15.39 | 15.47 | - | - | - | - | - | - | 141.84 | 10996.00 | 10.74 | - |
| suite-std | cred_i18n_obs | `js-node` | release | node-v8 | 76.67 | 76.37 | 79.83 | 80.60 | - | - | - | - | - | - | - | 77532.00 | 75.71 | - |
| suite-std | text_unicode_glob_regex | `tky-native` | release | native | 27.39 | 27.06 | 29.50 | 29.99 | 0.80x | - | - | 1.73x | 0.29x | - | 2596.77 | 2824.00 | 2.76 | 0 |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | release | wasmtime | 49.40 | 49.25 | 52.37 | 52.43 | - | - | - | 1.81x | - | - | 2588.10 | 22120.00 | 21.60 | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | release | node-jspi | 92.78 | 90.95 | 94.47 | 94.57 | - | - | - | 3.40x | - | - | 2500.76 | 72612.00 | 70.91 | - |
| suite-std | text_unicode_glob_regex | `rust-native` | release | native | 15.79 | 13.94 | 16.83 | 16.98 | - | - | - | - | - | - | 22.29 | 4452.00 | 4.35 | - |
| suite-std | text_unicode_glob_regex | `rust-wasm32-wasip2` | release | wasmtime | 27.25 | 26.64 | 27.88 | 27.97 | - | - | - | - | - | - | 15.23 | 23824.00 | 23.27 | - |
| suite-std | text_unicode_glob_regex | `go-native` | release | native | 34.38 | 33.43 | 36.29 | 36.36 | - | - | - | - | - | - | 62.28 | 8296.00 | 8.10 | - |
| suite-std | text_unicode_glob_regex | `js-node` | release | node-v8 | 94.43 | 92.72 | 96.61 | 96.83 | - | - | - | - | - | - | - | 77176.00 | 75.37 | - |
| suite-std | parser_highlight | `tky-native` | release | native | 67.17 | 66.35 | 69.08 | 69.54 | - | - | - | 2.19x | - | - | 2302.52 | 8040.00 | 7.85 | 0 |
| suite-std | parser_highlight | `rust-native` | release | native | 30.64 | 29.59 | 31.53 | 31.57 | - | - | - | - | - | - | 27.42 | 6680.00 | 6.52 | - |
| suite-std | serde_schema_formats | `tky-native` | release | native | 96.30 | 93.39 | 96.35 | 96.35 | 1.14x | - | - | 1.08x | - | - | 3563.48 | 3288.00 | 3.21 | 0 |
| suite-std | serde_schema_formats | `tky-wasm-cm` | release | wasmtime | 149.11 | 144.70 | 150.51 | 150.61 | - | - | - | 1.11x | - | - | 3569.11 | 23768.00 | 23.21 | - |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | release | node-jspi | 218.48 | 216.05 | 243.35 | 246.45 | - | - | - | 1.63x | - | - | 3436.59 | 82800.00 | 80.86 | - |
| suite-std | serde_schema_formats | `rust-native` | release | native | 89.56 | 88.95 | 89.96 | 90.02 | - | - | - | - | - | - | 5894.08 | 4516.00 | 4.41 | - |
| suite-std | serde_schema_formats | `rust-wasm32-wasip2` | release | wasmtime | 134.29 | 131.07 | 135.36 | 135.52 | - | - | - | - | - | - | 3931.63 | 25284.00 | 24.69 | - |
| suite-std | serde_schema_formats | `go-native` | release | native | 84.22 | 82.77 | 85.72 | 85.93 | - | - | - | - | - | - | 88.14 | 11040.00 | 10.78 | - |
| suite-std | serde_schema_formats_canonical | `tky-native` | release | native | 96.12 | 93.52 | 96.62 | 96.70 | 1.12x | - | - | 1.07x | - | - | 220.06 | 3288.00 | 3.21 | 0 |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | release | wasmtime | 147.40 | 146.32 | 150.87 | 150.92 | - | - | - | 1.12x | - | - | 245.33 | 23780.00 | 23.22 | - |
| suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` | release | node-jspi | 221.31 | 218.86 | 222.40 | 222.65 | - | - | - | 1.68x | - | - | 233.51 | 85056.00 | 83.06 | - |
| suite-std | serde_schema_formats_canonical | `rust-native` | release | native | 90.04 | 89.00 | 91.06 | 91.12 | - | - | - | - | - | - | 25.02 | 4340.00 | 4.24 | - |
| suite-std | serde_schema_formats_canonical | `rust-wasm32-wasip2` | release | wasmtime | 131.95 | 130.36 | 134.49 | 134.69 | - | - | - | - | - | - | 22.40 | 25220.00 | 24.63 | - |
| suite-std | serde_schema_formats_canonical | `go-native` | release | native | 85.57 | 83.86 | 86.39 | 86.57 | - | - | - | - | - | - | 67.38 | 11044.00 | 10.79 | - |
| suite-std | binary_codecs | `tky-native` | release | native | 52.44 | 51.56 | 53.21 | 53.28 | 2.29x | - | - | 3.48x | - | - | 1795.96 | 3260.00 | 3.18 | 0 |
| suite-std | binary_codecs | `tky-wasm-cm` | release | wasmtime | 66.27 | 64.79 | 69.11 | 69.13 | - | - | - | 4.24x | - | - | 2583.19 | 22292.00 | 21.77 | - |
| suite-std | binary_codecs | `tky-wasm-jspi` | release | node-jspi | 153.31 | 151.61 | 157.94 | 158.52 | - | - | - | 9.81x | - | - | 2401.24 | 79064.00 | 77.21 | - |
| suite-std | binary_codecs | `rust-native` | release | native | 15.06 | 11.64 | 15.39 | 15.46 | - | - | - | - | - | - | 28.44 | 2672.00 | 2.61 | - |
| suite-std | binary_codecs | `rust-wasm32-wasip2` | release | wasmtime | 15.62 | 15.57 | 17.14 | 17.16 | - | - | - | - | - | - | 20.49 | 20880.00 | 20.39 | - |
| suite-std | binary_codecs | `go-native` | release | native | 22.89 | 22.24 | 23.80 | 24.03 | - | - | - | - | - | - | 69.90 | 8592.00 | 8.39 | - |
| suite-std | value_parsers | `tky-native` | release | native | 21.78 | 20.98 | 22.25 | 22.27 | 1.42x | - | - | 1.38x | - | - | 2813.83 | 3548.00 | 3.46 | 0 |
| suite-std | value_parsers | `tky-wasm-cm` | release | wasmtime | 34.35 | 33.99 | 39.27 | 39.31 | - | - | - | 1.78x | - | - | 2934.76 | 22632.00 | 22.10 | - |
| suite-std | value_parsers | `tky-wasm-jspi` | release | node-jspi | 98.33 | 95.20 | 100.71 | 101.20 | - | - | - | 5.08x | - | - | 2456.80 | 87460.00 | 85.41 | - |
| suite-std | value_parsers | `rust-native` | release | native | 15.78 | 12.62 | 16.42 | 16.55 | - | - | - | - | - | - | 37.92 | 3956.00 | 3.86 | - |
| suite-std | value_parsers | `rust-wasm32-wasip2` | release | wasmtime | 19.35 | 19.10 | 19.91 | 19.93 | - | - | - | - | - | - | 29.16 | 21600.00 | 21.09 | - |
| suite-std | value_parsers | `go-native` | release | native | 15.31 | 15.00 | 15.71 | 15.73 | - | - | - | - | - | - | 118.13 | 11444.00 | 11.18 | - |
| suite-std | crypto_compress | `tky-native` | release | native | 27.46 | 25.98 | 29.88 | 30.46 | 0.77x | - | - | 1.39x | - | - | 2986.32 | 8588.00 | 8.39 | 0 |
| suite-std | crypto_compress | `rust-native` | release | native | 19.79 | 18.06 | 23.12 | 23.18 | - | - | - | - | - | - | 34.01 | 17056.00 | 16.66 | - |
| suite-std | crypto_compress | `go-native` | release | native | 35.77 | 33.23 | 36.42 | 36.54 | - | - | - | - | - | - | 136.01 | 45212.00 | 44.15 | - |
| suite-std | sql_sqlite | `tky-native` | release | native | 28.51 | 28.28 | 32.99 | 34.07 | 0.73x | - | - | 1.25x | 0.41x | - | 2284.63 | 5800.00 | 5.66 | 0 |
| suite-std | sql_sqlite | `rust-native` | release | native | 22.85 | 22.76 | 23.78 | 23.87 | - | - | - | - | - | - | 21.94 | 4660.00 | 4.55 | - |
| suite-std | sql_sqlite | `go-native` | release | native | 39.02 | 38.30 | 42.81 | 42.90 | - | - | - | - | - | - | 145.16 | 11164.00 | 10.90 | - |
| suite-std | sql_sqlite | `js-node` | release | node-v8 | 68.95 | 65.49 | 70.18 | 70.45 | - | - | - | - | - | - | - | 60944.00 | 59.52 | - |
| suite-std | wasm_boundary_arena | `tky-native` | release | native | 4.15 | 3.93 | 7.95 | 8.86 | 0.93x | 1.02x | 0.89x | 0.98x | 0.13x | - | 430.04 | 2036.00 | 1.99 | 0 |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | release | wasmtime | 6.17 | 6.07 | 7.78 | 8.18 | - | 0.86x | 1.08x | 1.02x | - | - | 374.56 | 20592.00 | 20.11 | - |
| suite-std | wasm_boundary_arena | `rust-native` | release | native | 4.23 | 4.09 | 4.46 | 4.51 | - | - | - | - | - | - | 14.86 | 2272.00 | 2.22 | - |
| suite-std | wasm_boundary_arena | `rust-wasm32-wasip2` | release | wasmtime | 6.05 | 6.03 | 6.19 | 6.22 | - | - | - | - | - | - | 13.19 | 20544.00 | 20.06 | - |
| suite-std | wasm_boundary_arena | `go-native` | release | native | 4.47 | 4.22 | 4.70 | 4.73 | - | - | - | - | - | - | 52.36 | 2120.00 | 2.07 | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | release | native | 4.07 | 4.02 | 4.34 | 4.40 | - | - | - | - | - | - | 1066.88 | 2348.00 | 2.29 | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | release | wasmtime-gc | 7.19 | 7.07 | 7.45 | 7.50 | - | - | - | - | - | - | 681.85 | 18200.00 | 17.77 | - |
| suite-std | wasm_boundary_arena | `blood-native` | release | native | 4.66 | 3.98 | 5.94 | 6.22 | - | - | - | - | - | - | 495.94 | 2056.00 | 2.01 | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | release | wasmtime-wasip1 | 5.73 | 5.51 | 10.71 | 10.72 | - | - | - | - | - | - | 175.76 | 19252.00 | 18.80 | - |
| suite-std | wasm_boundary_arena | `js-node` | release | node-v8 | 31.28 | 30.22 | 34.28 | 34.34 | - | - | - | - | - | - | - | 64292.00 | 62.79 | - |
| suite-std | collections_core__dev | `tky-native` | dev | native | 113.65 | 112.02 | 117.65 | 118.40 | 5.29x | 2.99x | 4.30x | 2.12x | - | - | 1709.78 | 7388.00 | 7.21 | 0 |
| suite-std | collections_core__dev | `rust-native` | dev | native | 53.59 | 52.31 | 55.48 | 55.89 | - | - | - | - | - | - | 15.35 | 4048.00 | 3.95 | - |
| suite-std | collections_core__dev | `go-native` | dev | native | 21.49 | 21.23 | 22.18 | 22.29 | - | - | - | - | - | - | 67.17 | 7084.00 | 6.92 | - |
| suite-std | collections_core__dev | `moonbit-native` | dev | native | 38.06 | 36.88 | 38.30 | 38.31 | - | - | - | - | - | - | 866.46 | 4264.00 | 4.16 | - |
| suite-std | collections_core__dev | `blood-native` | dev | native | 26.45 | 25.87 | 27.73 | 27.97 | - | - | - | - | - | - | 351.88 | 3348.00 | 3.27 | - |
| suite-std | cli_tgrep | `tky-native` | release | native | 6.51 | 6.24 | 8.00 | 8.13 | - | - | 1.07x | - | - | - | 5687.19 | 9256.00 | 9.04 | 0 |
| suite-std | cli_tgrep | `blood-native` | release | native | 6.06 | 5.08 | 6.83 | 6.87 | - | - | - | - | - | - | - | 7100.00 | 6.93 | - |
| suite-std | cli_tfd | `tky-native` | release | native | 4.97 | 4.95 | 5.19 | 5.20 | - | - | 1.18x | - | - | - | 6829.69 | 5808.00 | 5.67 | 0 |
| suite-std | cli_tfd | `blood-native` | release | native | 4.20 | 4.07 | 4.45 | 4.50 | - | - | - | - | - | - | - | 5100.00 | 4.98 | - |
| suite-std | cli_tdu | `tky-native` | release | native | 4.36 | 4.30 | 4.58 | 4.59 | - | - | 1.02x | - | - | - | 4839.73 | 5368.00 | 5.24 | 0 |
| suite-std | cli_tdu | `blood-native` | release | native | 4.27 | 4.10 | 4.52 | 4.55 | - | - | - | - | - | - | - | 4020.00 | 3.93 | - |
| suite-std | cli_tjq | `tky-native` | release | native | 5.01 | 4.94 | 5.51 | 5.57 | - | - | 1.08x | - | - | - | 7350.79 | 7760.00 | 7.58 | 0 |
| suite-std | cli_tjq | `blood-native` | release | native | 4.62 | 4.27 | 5.26 | 5.38 | - | - | - | - | - | - | - | 5084.00 | 4.96 | - |
| suite-std | cli_tawk | `tky-native` | release | native | 4.19 | 4.11 | 4.27 | 4.27 | - | - | 1.09x | - | - | - | 5530.14 | 5376.00 | 5.25 | 0 |
| suite-std | cli_tawk | `blood-native` | release | native | 3.83 | 3.78 | 4.33 | 4.43 | - | - | - | - | - | - | - | 3744.00 | 3.66 | - |
| suite-ui | pokedex_ui | `tky-native` | release | native | 36.27 | 33.81 | 37.04 | 37.14 | - | - | - | - | - | 0.21x | 5470.20 | 3964.00 | 3.87 | 0 |
| suite-ui | pokedex_ui | `nsh-native` | release | native | 175.74 | 171.31 | 176.71 | 176.84 | - | - | - | - | - | - | 88.64 | 15696.00 | 15.33 | - |
| suite-ui | pokedex_filter | `tky-native` | release | native | 4.85 | 4.76 | 4.89 | 4.89 | - | - | - | 1.22x | - | - | 947.90 | 2296.00 | 2.24 | 0 |
| suite-ui | pokedex_filter | `rust-native` | release | native | 3.96 | 3.87 | 3.97 | 3.98 | - | - | - | - | - | - | 17.72 | 2400.00 | 2.34 | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | release | native | 38.97 | 38.47 | 42.96 | 43.14 | - | - | - | 2.17x | - | - | 4876.83 | 3732.00 | 3.64 | 0 |
| suite-ui | heavy_ui_plot_editor_term | `tky-wasm-cm` | release | wasmtime | 92.89 | 91.78 | 93.53 | 93.59 | - | - | - | - | - | - | 4658.40 | 23664.00 | 23.11 | - |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | release | native | 18.00 | 14.42 | 18.58 | 18.65 | - | - | - | - | - | - | 22.11 | 2432.00 | 2.38 | - |
| suite-ui | media_svg_canvas | `tky-native` | release | native | 141.68 | 135.16 | 155.28 | 157.17 | - | - | - | 6.40x | - | - | 5338.84 | 4036.00 | 3.94 | 0 |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | release | wasmtime | 196.95 | 195.69 | 200.94 | 201.88 | - | - | - | - | - | - | 5384.96 | 23604.00 | 23.05 | - |
| suite-ui | media_svg_canvas | `rust-native` | release | native | 22.13 | 18.51 | 23.17 | 23.22 | - | - | - | - | - | - | 20.62 | 3388.00 | 3.31 | - |
| suite-ui | ui_markup_base_core | `tky-native` | release | native | 112.15 | 109.38 | 113.10 | 113.13 | - | - | - | 4.02x | - | - | 4250.79 | 4316.00 | 4.21 | 0 |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | release | wasmtime | 152.96 | 151.18 | 154.53 | 154.87 | - | - | - | - | - | - | 5077.72 | 24440.00 | 23.87 | - |
| suite-ui | ui_markup_base_core | `rust-native` | release | native | 27.88 | 23.78 | 28.63 | 28.63 | - | - | - | - | - | - | 25.11 | 3800.00 | 3.71 | - |

## Binary & Wasm Artifact Sizes

| Suite | Workload | Target | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Wasm Imports |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 88,320 | 88,304 | - | - | - | - |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 81,565 | - | 25,748 | 29,192 | 24,114 | 42 |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 65,035 | - | 21,254 | 23,987 | 20,001 | 5 |
| suite-core | w1_pure_cpu | `rust-wasm32-wasip2` | 74,588 | - | 27,091 | 29,692 | 24,963 | 32 |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | 20,529 | - | 8,256 | 9,068 | 7,595 | 2 |
| suite-core | w1_pure_cpu | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w1_pure_cpu | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w1_pure_cpu | `moonbit-native` | 321,416 | 186,912 | - | - | - | - |
| suite-core | w1_pure_cpu | `blood-native` | 149,984 | 149,976 | - | - | - | - |
| suite-core | w1_pure_cpu | `js-node` | - | - | - | - | - | - |
| suite-core | w2_adt_memory | `tky-native` | 88,320 | 88,304 | - | - | - | - |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 81,565 | - | 25,748 | 29,192 | 24,114 | 42 |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 65,035 | - | 21,254 | 23,987 | 20,001 | 5 |
| suite-core | w2_adt_memory | `rust-wasm32-wasip2` | 74,588 | - | 27,091 | 29,692 | 24,963 | 32 |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w2_adt_memory | `blood-wasm` | 21,675 | - | 8,698 | 9,577 | 8,044 | 2 |
| suite-core | w2_adt_memory | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w2_adt_memory | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w2_adt_memory | `moonbit-native` | 321,416 | 186,912 | - | - | - | - |
| suite-core | w2_adt_memory | `blood-native` | 149,984 | 149,976 | - | - | - | - |
| suite-core | w2_adt_memory | `js-node` | - | - | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 88,320 | 88,304 | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 81,565 | - | 25,748 | 29,192 | 24,114 | 42 |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 65,035 | - | 21,254 | 23,987 | 20,001 | 5 |
| suite-core | w3_buffer_scan | `rust-wasm32-wasip2` | 74,588 | - | 27,091 | 29,692 | 24,963 | 32 |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | 21,263 | - | 8,615 | 9,455 | 7,963 | 2 |
| suite-core | w3_buffer_scan | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w3_buffer_scan | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w3_buffer_scan | `moonbit-native` | 321,416 | 186,912 | - | - | - | - |
| suite-core | w3_buffer_scan | `blood-native` | 149,984 | 149,976 | - | - | - | - |
| suite-core | w3_buffer_scan | `js-node` | - | - | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 88,320 | 88,304 | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 81,565 | - | 25,748 | 29,192 | 24,114 | 42 |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 65,035 | - | 21,254 | 23,987 | 20,001 | 5 |
| suite-core | w4_effect_handlers | `rust-wasm32-wasip2` | 74,588 | - | 27,091 | 29,692 | 24,963 | 32 |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | 20,618 | - | 8,244 | 9,062 | 7,627 | 2 |
| suite-core | w4_effect_handlers | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w4_effect_handlers | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w4_effect_handlers | `moonbit-native` | 321,416 | 186,912 | - | - | - | - |
| suite-core | w4_effect_handlers | `blood-native` | 149,984 | 149,976 | - | - | - | - |
| suite-core | w4_effect_handlers | `js-node` | - | - | - | - | - | - |
| suite-core | w5_simd_math | `tky-native` | 88,320 | 88,304 | - | - | - | - |
| suite-core | w5_simd_math | `tky-wasm-cm` | 81,565 | - | 25,748 | 29,192 | 24,114 | 42 |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 65,035 | - | 21,254 | 23,987 | 20,001 | 5 |
| suite-core | w5_simd_math | `rust-wasm32-wasip2` | 74,588 | - | 27,091 | 29,692 | 24,963 | 32 |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w5_simd_math | `blood-wasm` | 20,556 | - | 8,308 | 9,121 | 7,651 | 2 |
| suite-core | w5_simd_math | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w5_simd_math | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w5_simd_math | `moonbit-native` | 321,416 | 186,912 | - | - | - | - |
| suite-core | w5_simd_math | `blood-native` | 149,984 | 149,976 | - | - | - | - |
| suite-core | w5_simd_math | `js-node` | - | - | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 104,456 | 97,472 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `rust-native` | 4,738,760 | 388,776 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `go-native` | 2,323,846 | 1,601,720 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 866,440 | 163,568 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | 406,760 | 321,752 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `tky-native` | 104,456 | 97,472 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `rust-native` | 4,738,760 | 388,776 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `go-native` | 2,323,846 | 1,601,720 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 866,440 | 163,568 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `blood-native` | 406,760 | 321,752 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | 86,312 | 86,296 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 76,898 | - | 25,194 | 28,433 | 23,749 | 42 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 68,658 | - | 21,965 | 24,807 | 20,665 | 5 |
| suite-mono | mono_aos_struct_scan | `rust-wasm32-wasip2` | 76,328 | - | 27,329 | 30,006 | 25,157 | 32 |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 8,015 | - | 3,529 | 3,694 | 3,377 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 22,139 | - | 8,998 | 9,883 | 8,352 | 2 |
| suite-mono | mono_aos_struct_scan | `rust-native` | 443,424 | 347,360 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `go-native` | 2,368,443 | 1,527,968 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 320,216 | 186,960 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | 153,616 | 153,608 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 86,312 | 86,296 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 76,898 | - | 25,194 | 28,433 | 23,749 | 42 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 68,658 | - | 21,965 | 24,807 | 20,665 | 5 |
| suite-mono | mono_narrow_array_i8_f32 | `rust-wasm32-wasip2` | 76,328 | - | 27,329 | 30,006 | 25,157 | 32 |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 8,015 | - | 3,529 | 3,694 | 3,377 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 25,715 | - | 9,413 | 10,423 | 8,692 | 2 |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 443,424 | 347,360 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 2,368,443 | 1,527,968 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 320,216 | 186,960 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 153,616 | 153,608 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 86,312 | 86,296 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 76,898 | - | 25,194 | 28,433 | 23,749 | 42 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 68,658 | - | 21,965 | 24,807 | 20,665 | 5 |
| suite-mono | mono_generic_hof_pipeline | `rust-wasm32-wasip2` | 76,328 | - | 27,329 | 30,006 | 25,157 | 32 |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 8,015 | - | 3,529 | 3,694 | 3,377 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 22,637 | - | 9,125 | 10,048 | 8,439 | 2 |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 443,424 | 347,360 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 2,368,443 | 1,527,968 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 320,216 | 186,960 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 153,616 | 153,608 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | - | - | - | - | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 428,144 | 428,128 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `rust-native` | 1,132,392 | 789,344 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `go-native` | 2,397,297 | 1,548,448 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `blood-native` | 485,040 | 485,040 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `tky-native` | 428,144 | 428,128 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `rust-native` | 1,132,392 | 789,344 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `go-native` | 2,397,297 | 1,548,448 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `blood-native` | 485,040 | 485,040 | - | - | - | - |
| suite-parallel | work_stealing_scale | `tky-native` | 428,144 | 428,128 | - | - | - | - |
| suite-parallel | work_stealing_scale | `rust-native` | 1,132,392 | 789,344 | - | - | - | - |
| suite-parallel | work_stealing_scale | `go-native` | 2,397,297 | 1,548,448 | - | - | - | - |
| suite-parallel | work_stealing_scale | `blood-native` | 485,040 | 485,040 | - | - | - | - |
| suite-parallel | rpc_pubsub | `tky-native` | 428,144 | 428,128 | - | - | - | - |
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
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | 1,198,088 | 1,198,072 | - | - | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | 1,442,465 | - | 217,579 | 353,000 | 202,939 | 36 |
| suite-parallel | jsonrpc_rpc_dispatch | `rust-native` | 757,296 | 591,888 | - | - | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `go-native` | 3,938,650 | 2,588,832 | - | - | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `js-node` | - | - | - | - | - | - |
| suite-parallel | http_router_event_loop | `tky-native` | 4,306,192 | 4,306,184 | - | - | - | - |
| suite-parallel | http_router_event_loop | `rust-native` | 1,011,192 | 806,232 | - | - | - | - |
| suite-parallel | http_router_event_loop | `go-native` | 6,284,002 | 4,227,335 | - | - | - | - |
| suite-std | std_sort | `tky-native` | 141,048 | 141,032 | - | - | - | - |
| suite-std | std_sort | `tky-wasm-cm` | 142,190 | - | 32,827 | 39,868 | 30,657 | 36 |
| suite-std | std_sort | `tky-wasm-jspi` | 138,207 | - | 29,965 | 36,548 | 28,068 | 3 |
| suite-std | std_sort | `rust-native` | 476,832 | 375,520 | - | - | - | - |
| suite-std | std_sort | `rust-wasm32-wasip2` | 95,652 | - | 32,719 | 36,361 | 30,026 | 30 |
| suite-std | std_sort | `go-native` | 2,430,177 | 1,568,928 | - | - | - | - |
| suite-std | std_sort | `moonbit-native` | 337,168 | 203,296 | - | - | - | - |
| suite-std | std_sort | `moonbit-wasm-gc` | 21,662 | - | 7,569 | 8,314 | 7,123 | - |
| suite-std | std_sort | `blood-native` | 225,952 | 225,944 | - | - | - | - |
| suite-std | std_sort | `blood-wasm` | 96,188 | - | 34,398 | 38,550 | 31,779 | 2 |
| suite-std | std_sort | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core | `tky-native` | 339,408 | 339,392 | - | - | - | - |
| suite-std | collections_core | `tky-wasm-cm` | 361,833 | - | 77,396 | 101,206 | 72,590 | 36 |
| suite-std | collections_core | `tky-wasm-jspi` | 330,762 | - | 70,801 | 93,609 | 66,530 | 3 |
| suite-std | collections_core | `rust-native` | 491,952 | 382,416 | - | - | - | - |
| suite-std | collections_core | `rust-wasm32-wasip2` | 94,086 | - | 31,670 | 35,048 | 29,075 | 32 |
| suite-std | collections_core | `go-native` | 2,409,761 | 1,556,640 | - | - | - | - |
| suite-std | collections_core | `moonbit-native` | 364,376 | 227,888 | - | - | - | - |
| suite-std | collections_core | `moonbit-wasm-gc` | 33,391 | - | 13,086 | 14,319 | 12,298 | - |
| suite-std | collections_core | `blood-native` | 199,944 | 199,936 | - | - | - | - |
| suite-std | collections_core | `blood-wasm` | 78,389 | - | 27,264 | 30,589 | 25,262 | 2 |
| suite-std | collections_core | `js-node` | - | - | - | - | - | - |
| suite-std | graph_algo | `tky-native` | 442,320 | 442,304 | - | - | - | - |
| suite-std | graph_algo | `tky-wasm-cm` | 510,266 | - | 91,974 | 130,324 | 86,150 | 36 |
| suite-std | graph_algo | `tky-wasm-jspi` | 505,205 | - | 88,753 | 128,374 | 83,071 | 3 |
| suite-std | graph_algo | `rust-native` | 559,928 | 442,240 | - | - | - | - |
| suite-std | graph_algo | `rust-wasm32-wasip2` | 151,228 | - | 47,605 | 54,918 | 44,012 | 30 |
| suite-std | graph_algo | `go-native` | 2,490,842 | 1,609,888 | - | - | - | - |
| suite-std | graph_algo | `moonbit-native` | 374,136 | 236,064 | - | - | - | - |
| suite-std | graph_algo | `moonbit-wasm-gc` | 39,536 | - | 13,837 | 15,468 | 13,083 | - |
| suite-std | graph_algo | `js-node` | - | - | - | - | - | - |
| suite-std | math_stats_spatial | `tky-native` | 217,352 | 217,336 | - | - | - | - |
| suite-std | math_stats_spatial | `tky-wasm-cm` | 165,082 | - | 43,868 | 50,771 | 40,983 | 36 |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | 153,000 | - | 41,685 | 48,395 | 39,061 | 3 |
| suite-std | math_stats_spatial | `rust-native` | 473,360 | 374,784 | - | - | - | - |
| suite-std | math_stats_spatial | `rust-wasm32-wasip2` | 88,318 | - | 30,103 | 33,248 | 27,669 | 30 |
| suite-std | math_stats_spatial | `go-native` | 2,428,633 | 1,560,736 | - | - | - | - |
| suite-std | math_stats_spatial | `moonbit-native` | 341,056 | 207,392 | - | - | - | - |
| suite-std | math_stats_spatial | `moonbit-wasm-gc` | 18,038 | - | 7,401 | 7,946 | 7,037 | - |
| suite-std | math_stats_spatial | `js-node` | - | - | - | - | - | - |
| suite-std | cred_i18n_obs | `tky-native` | 4,076,424 | 4,076,416 | - | - | - | - |
| suite-std | cred_i18n_obs | `tky-wasm-jspi` | 1,464,196 | - | 246,425 | 386,831 | 228,686 | 5 |
| suite-std | cred_i18n_obs | `rust-native` | 1,334,512 | 1,068,288 | - | - | - | - |
| suite-std | cred_i18n_obs | `rust-wasm32-wasip2` | 659,315 | - | 207,664 | 246,272 | 194,698 | 32 |
| suite-std | cred_i18n_obs | `go-native` | 5,863,949 | 3,911,943 | - | - | - | - |
| suite-std | cred_i18n_obs | `js-node` | - | - | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 530,600 | 530,584 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 500,371 | - | 118,519 | 145,785 | 111,086 | 36 |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 488,518 | - | 117,733 | 145,307 | 110,333 | 3 |
| suite-std | text_unicode_glob_regex | `rust-native` | 3,090,024 | 2,377,200 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `rust-wasm32-wasip2` | 1,520,732 | - | 350,063 | 476,082 | 326,839 | 32 |
| suite-std | text_unicode_glob_regex | `go-native` | 3,109,860 | 2,101,408 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `js-node` | - | - | - | - | - | - |
| suite-std | parser_highlight | `tky-native` | 4,219,224 | 4,219,216 | - | - | - | - |
| suite-std | parser_highlight | `rust-native` | 2,244,808 | 1,933,152 | - | - | - | - |
| suite-std | serde_schema_formats | `tky-native` | 1,202,624 | 1,202,608 | - | - | - | - |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 1,332,666 | - | 246,658 | 350,936 | 231,387 | 42 |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 1,263,945 | - | 241,969 | 345,766 | 226,622 | 5 |
| suite-std | serde_schema_formats | `rust-native` | 3,889,000 | 2,943,216 | - | - | - | - |
| suite-std | serde_schema_formats | `rust-wasm32-wasip2` | 1,955,663 | - | 446,500 | 610,722 | 419,605 | 32 |
| suite-std | serde_schema_formats | `go-native` | 5,517,914 | 3,698,848 | - | - | - | - |
| suite-std | serde_schema_formats_canonical | `tky-native` | 1,202,624 | 1,202,608 | - | - | - | - |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | 1,332,666 | - | 246,658 | 350,936 | 231,387 | 42 |
| suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` | 1,263,945 | - | 241,969 | 345,766 | 226,622 | 5 |
| suite-std | serde_schema_formats_canonical | `rust-native` | 3,883,080 | 2,940,824 | - | - | - | - |
| suite-std | serde_schema_formats_canonical | `rust-wasm32-wasip2` | 1,959,002 | - | 447,363 | 611,072 | 420,622 | 32 |
| suite-std | serde_schema_formats_canonical | `go-native` | 5,517,914 | 3,698,848 | - | - | - | - |
| suite-std | binary_codecs | `tky-native` | 743,280 | 743,264 | - | - | - | - |
| suite-std | binary_codecs | `tky-wasm-cm` | 747,902 | - | 151,066 | 190,137 | 142,006 | 36 |
| suite-std | binary_codecs | `tky-wasm-jspi` | 674,623 | - | 150,825 | 187,674 | 141,170 | 3 |
| suite-std | binary_codecs | `rust-native` | 811,872 | 656,152 | - | - | - | - |
| suite-std | binary_codecs | `rust-wasm32-wasip2` | 335,370 | - | 112,390 | 128,549 | 106,445 | 32 |
| suite-std | binary_codecs | `go-native` | 3,350,161 | 2,183,328 | - | - | - | - |
| suite-std | value_parsers | `tky-native` | 907,984 | 907,968 | - | - | - | - |
| suite-std | value_parsers | `tky-wasm-cm` | 864,022 | - | 178,466 | 224,846 | 167,106 | 36 |
| suite-std | value_parsers | `tky-wasm-jspi` | 761,478 | - | 176,030 | 215,862 | 164,038 | 3 |
| suite-std | value_parsers | `rust-native` | 1,284,560 | 1,073,008 | - | - | - | - |
| suite-std | value_parsers | `rust-wasm32-wasip2` | 734,262 | - | 231,260 | 272,465 | 215,346 | 32 |
| suite-std | value_parsers | `go-native` | 4,464,770 | 2,969,863 | - | - | - | - |
| suite-std | crypto_compress | `tky-native` | 5,202,344 | 5,202,336 | - | - | - | - |
| suite-std | crypto_compress | `rust-native` | 5,644,792 | 5,177,912 | - | - | - | - |
| suite-std | crypto_compress | `go-native` | 7,927,815 | 5,447,943 | - | - | - | - |
| suite-std | sql_sqlite | `tky-native` | 2,954,944 | 2,954,936 | - | - | - | - |
| suite-std | sql_sqlite | `rust-native` | 2,427,176 | 2,212,784 | - | - | - | - |
| suite-std | sql_sqlite | `go-native` | 10,339,903 | 6,709,511 | - | - | - | - |
| suite-std | sql_sqlite | `js-node` | - | - | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-native` | 45,552 | 45,536 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 31,873 | - | 11,562 | 12,404 | 10,895 | 36 |
| suite-std | wasm_boundary_arena | `rust-native` | 431,280 | 337,752 | - | - | - | - |
| suite-std | wasm_boundary_arena | `rust-wasm32-wasip2` | 59,601 | - | 21,048 | 23,256 | 19,207 | 30 |
| suite-std | wasm_boundary_arena | `go-native` | 2,355,081 | 1,519,776 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | 310,880 | 178,720 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 740 | - | 497 | 501 | 456 | - |
| suite-std | wasm_boundary_arena | `blood-native` | 134,144 | 134,136 | - | - | - | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | 21,395 | - | 8,505 | 9,319 | 7,819 | 2 |
| suite-std | wasm_boundary_arena | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core__dev | `tky-native` | 901,208 | 881,464 | - | - | - | - |
| suite-std | collections_core__dev | `rust-native` | 6,126,672 | 579,864 | - | - | - | - |
| suite-std | collections_core__dev | `go-native` | 2,352,741 | 1,622,168 | - | - | - | - |
| suite-std | collections_core__dev | `moonbit-native` | 1,160,160 | 217,456 | - | - | - | - |
| suite-std | collections_core__dev | `blood-native` | 535,512 | 405,712 | - | - | - | - |
| suite-std | cli_tgrep | `tky-native` | 4,604,320 | 4,604,312 | - | - | - | - |
| suite-std | cli_tgrep | `blood-native` | 4,451,248 | 4,451,248 | - | - | - | - |
| suite-std | cli_tfd | `tky-native` | 2,282,608 | 2,282,592 | - | - | - | - |
| suite-std | cli_tfd | `blood-native` | 1,801,160 | 1,801,160 | - | - | - | - |
| suite-std | cli_tdu | `tky-native` | 1,959,408 | 1,959,392 | - | - | - | - |
| suite-std | cli_tdu | `blood-native` | 1,469,432 | 1,469,432 | - | - | - | - |
| suite-std | cli_tjq | `tky-native` | 3,359,656 | 3,359,640 | - | - | - | - |
| suite-std | cli_tjq | `blood-native` | 3,533,512 | 3,533,512 | - | - | - | - |
| suite-std | cli_tawk | `tky-native` | 2,658,664 | 2,658,648 | - | - | - | - |
| suite-std | cli_tawk | `blood-native` | 1,489,752 | 1,489,752 | - | - | - | - |
| suite-ui | pokedex_ui | `tky-native` | 1,630,608 | 1,630,592 | - | - | - | - |
| suite-ui | pokedex_ui | `nsh-native` | 23,308,408 | 18,222,304 | - | - | - | - |
| suite-ui | pokedex_filter | `tky-native` | 120,248 | 120,232 | - | - | - | - |
| suite-ui | pokedex_filter | `rust-native` | 564,928 | 446,944 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 1,129,840 | 1,129,824 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-wasm-cm` | 1,155,094 | - | 209,522 | 283,573 | 194,522 | 36 |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 618,944 | 492,904 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-native` | 1,104,472 | 1,104,456 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 1,127,287 | - | 189,510 | 272,138 | 175,699 | 36 |
| suite-ui | media_svg_canvas | `rust-native` | 792,744 | 647,736 | - | - | - | - |
| suite-ui | ui_markup_base_core | `tky-native` | 1,556,560 | 1,556,544 | - | - | - | - |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | 1,473,163 | - | 264,509 | 387,445 | 246,977 | 36 |
| suite-ui | ui_markup_base_core | `rust-native` | 1,064,168 | 894,584 | - | - | - | - |

## Parallel Scaling (1 / 2 / 4 / 8 Threads)

| Suite | Workload | Target | 1T ms | 2T ms | 4T ms | 8T ms | Speedup 8T | Break? |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 15.52 | 8.37 | 5.01 | 3.43 | 4.52x | no |
| suite-parallel | work_stealing_scale | `rust-native` | 15.03 | 8.27 | 4.91 | 3.36 | 4.47x | no |
| suite-parallel | work_stealing_scale | `go-native` | 17.10 | 9.45 | 5.56 | 3.74 | 4.57x | no |
| suite-parallel | work_stealing_scale | `blood-native` | 14.93 | 8.30 | 4.95 | 3.34 | 4.47x | no |

## Unresolved P0 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 33.21x | CRITICAL >=10x size_raw regression (33.211x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.53x | CRITICAL >=10x size_gzip regression (20.529x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.04x | CRITICAL >=10x size_brotli regression (18.036x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 26.48x | CRITICAL >=10x size_raw regression (26.48x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.87x | CRITICAL >=10x size_gzip regression (16.868x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.96x | CRITICAL >=10x size_brotli regression (14.96x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 33.21x | CRITICAL >=10x size_raw regression (33.211x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.53x | CRITICAL >=10x size_gzip regression (20.529x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.04x | CRITICAL >=10x size_brotli regression (18.036x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 26.48x | CRITICAL >=10x size_raw regression (26.48x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.87x | CRITICAL >=10x size_gzip regression (16.868x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.96x | CRITICAL >=10x size_brotli regression (14.96x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 33.21x | CRITICAL >=10x size_raw regression (33.211x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.53x | CRITICAL >=10x size_gzip regression (20.529x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.04x | CRITICAL >=10x size_brotli regression (18.036x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 26.48x | CRITICAL >=10x size_raw regression (26.48x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.87x | CRITICAL >=10x size_gzip regression (16.868x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.96x | CRITICAL >=10x size_brotli regression (14.96x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 33.21x | CRITICAL >=10x size_raw regression (33.211x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.53x | CRITICAL >=10x size_gzip regression (20.529x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.04x | CRITICAL >=10x size_brotli regression (18.036x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 6.84x | P0 >=5x speed regression (6.843x vs rust-wasm32-wasip2) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 9.41x | P0 >=5x speed regression (9.41x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 26.48x | CRITICAL >=10x size_raw regression (26.48x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.87x | CRITICAL >=10x size_gzip regression (16.868x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.96x | CRITICAL >=10x size_brotli regression (14.96x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 9.13x | P0 >=5x speed regression (9.125x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 33.21x | CRITICAL >=10x size_raw regression (33.211x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.53x | CRITICAL >=10x size_gzip regression (20.529x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.04x | CRITICAL >=10x size_brotli regression (18.036x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.43x | P0 >=5x speed regression (5.426x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 26.48x | CRITICAL >=10x size_raw regression (26.48x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.87x | CRITICAL >=10x size_gzip regression (16.868x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.96x | CRITICAL >=10x size_brotli regression (14.96x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 5.12x | P0 >=5x speed regression (5.124x vs blood-wasm) |
| P0 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.59x | P0 >=5x size_raw regression (9.594x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.70x | P0 >=5x size_gzip regression (7.697x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.03x | P0 >=5x size_brotli regression (7.033x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.57x | P0 >=5x size_raw regression (8.566x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.72x | P0 >=5x size_gzip regression (6.715x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.12x | P0 >=5x size_brotli regression (6.119x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.59x | P0 >=5x size_raw regression (9.594x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.70x | P0 >=5x size_gzip regression (7.697x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.03x | P0 >=5x size_brotli regression (7.033x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.57x | P0 >=5x size_raw regression (8.566x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.72x | P0 >=5x size_gzip regression (6.715x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.12x | P0 >=5x size_brotli regression (6.119x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.59x | P0 >=5x size_raw regression (9.594x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.70x | P0 >=5x size_gzip regression (7.697x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.03x | P0 >=5x size_brotli regression (7.033x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.57x | P0 >=5x size_raw regression (8.566x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.72x | P0 >=5x size_gzip regression (6.715x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.12x | P0 >=5x size_brotli regression (6.119x vs moonbit-wasm-gc) |
| P0 | speed | suite-parallel | rpc_pubsub | `tky-native` vs `rust-native` | 9.55x | P0 >=5x speed regression (9.547x vs rust-native) |
| P0 CRITICAL >=10x | speed | suite-parallel | rpc_pubsub | `tky-native` vs `go-native` | 13.70x | CRITICAL >=10x speed regression (13.696x vs go-native) |
| P0 | speed | suite-parallel | concurrent_sync_pool | `tky-native` vs `rust-native` | 5.33x | P0 >=5x speed regression (5.333x vs rust-native) |
| P0 | speed | suite-parallel | concurrent_sync_pool | `tky-native` vs `go-native` | 5.57x | P0 >=5x speed regression (5.574x vs go-native) |
| P0 | size_stripped | suite-parallel | http_router_event_loop | `tky-native` vs `rust-native` | 5.34x | P0 >=5x size_stripped regression (5.341x vs rust-native) |
| P0 | size_raw | suite-std | std_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.56x | P0 >=5x size_raw regression (6.564x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | std_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.38x | P0 >=5x size_raw regression (6.38x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.84x | CRITICAL >=10x size_raw regression (10.836x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.07x | P0 >=5x size_gzip regression (7.068x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.90x | P0 >=5x size_brotli regression (5.903x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 6.94x | P0 >=5x speed regression (6.944x vs rust-wasm32-wasip2) |
| P0 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 9.91x | P0 >=5x size_raw regression (9.906x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.54x | P0 >=5x size_gzip regression (6.537x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.41x | P0 >=5x size_brotli regression (5.41x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 8.20x | P0 >=5x speed regression (8.203x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 12.91x | CRITICAL >=10x size_raw regression (12.906x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.43x | P0 >=5x size_gzip regression (8.425x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.59x | P0 >=5x size_brotli regression (6.585x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | graph_algo | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 9.72x | P0 >=5x speed regression (9.715x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.83x | P0 >=5x speed regression (6.833x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 12.78x | CRITICAL >=10x size_raw regression (12.778x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.30x | P0 >=5x size_gzip regression (8.299x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | graph_algo | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.35x | P0 >=5x size_brotli regression (6.35x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | math_stats_spatial | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.15x | P0 >=5x size_raw regression (9.152x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | math_stats_spatial | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.39x | P0 >=5x size_gzip regression (6.39x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | math_stats_spatial | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.82x | P0 >=5x size_brotli regression (5.824x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 6.31x | P0 >=5x speed regression (6.313x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.27x | P0 >=5x speed regression (5.272x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.48x | P0 >=5x size_raw regression (8.482x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.09x | P0 >=5x size_gzip regression (6.09x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | math_stats_spatial | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.55x | P0 >=5x size_brotli regression (5.551x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | cred_i18n_obs | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 7.86x | P0 >=5x speed regression (7.855x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | binary_codecs | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 9.82x | P0 >=5x speed regression (9.815x vs rust-wasm32-wasip2) |
| P0 | speed | suite-std | value_parsers | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 5.08x | P0 >=5x speed regression (5.082x vs rust-wasm32-wasip2) |
| P0 CRITICAL >=10x | size_raw | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 43.07x | CRITICAL >=10x size_raw regression (43.072x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 24.76x | CRITICAL >=10x size_gzip regression (24.758x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 23.89x | CRITICAL >=10x size_brotli regression (23.893x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core__dev | `tky-native` vs `go-native` | 5.29x | P0 >=5x speed regression (5.289x vs go-native) |
| P0 | speed | suite-ui | media_svg_canvas | `tky-native` vs `rust-native` | 6.40x | P0 >=5x speed regression (6.402x vs rust-native) |

## Unresolved P1 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.97x | P1 2x-5x size_raw gap (3.973x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.22x | P1 2x-5x size_gzip gap (3.219x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.18x | P1 2x-5x size_brotli gap (3.175x vs blood-wasm) |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 3.17x | P1 2x-5x size_raw gap (3.168x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.65x | P1 2x-5x size_gzip gap (2.645x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.63x | P1 2x-5x size_brotli gap (2.633x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.76x | P1 2x-5x size_raw gap (3.763x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.05x | P1 2x-5x size_gzip gap (3.048x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.00x | P1 2x-5x size_brotli gap (2.998x vs blood-wasm) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.92x | P1 2x-5x speed gap (2.921x vs rust-wasm32-wasip2) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.05x | P1 2x-5x speed gap (3.045x vs moonbit-wasm-gc) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.93x | P1 2x-5x speed gap (2.929x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 3.00x | P1 2x-5x size_raw gap (3x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.51x | P1 2x-5x size_gzip gap (2.505x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.49x | P1 2x-5x size_brotli gap (2.486x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.84x | P1 2x-5x size_raw gap (3.836x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.09x | P1 2x-5x size_gzip gap (3.087x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.03x | P1 2x-5x size_brotli gap (3.028x vs blood-wasm) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.37x | P1 2x-5x speed gap (3.373x vs rust-wasm32-wasip2) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.46x | P1 2x-5x speed gap (3.459x vs moonbit-wasm-gc) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.72x | P1 2x-5x speed gap (2.719x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.06x | P1 2x-5x size_raw gap (3.059x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.54x | P1 2x-5x size_gzip gap (2.537x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.51x | P1 2x-5x size_brotli gap (2.512x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.96x | P1 2x-5x size_raw gap (3.956x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.22x | P1 2x-5x size_gzip gap (3.221x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.16x | P1 2x-5x size_brotli gap (3.162x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 3.15x | P1 2x-5x size_raw gap (3.154x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.65x | P1 2x-5x size_gzip gap (2.647x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.62x | P1 2x-5x size_brotli gap (2.622x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.97x | P1 2x-5x size_raw gap (3.968x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.20x | P1 2x-5x size_gzip gap (3.201x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.15x | P1 2x-5x size_brotli gap (3.152x vs blood-wasm) |
| P1 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 4.65x | P1 2x-5x speed gap (4.652x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 3.16x | P1 2x-5x size_raw gap (3.164x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.63x | P1 2x-5x size_gzip gap (2.63x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.61x | P1 2x-5x size_brotli gap (2.614x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.47x | P1 2x-5x size_raw gap (3.473x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 2.88x | P1 2x-5x size_gzip gap (2.877x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 2.84x | P1 2x-5x size_brotli gap (2.844x vs blood-wasm) |
| P1 | speed | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.62x | P1 2x-5x speed gap (3.622x vs rust-wasm32-wasip2) |
| P1 | speed | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.43x | P1 2x-5x speed gap (3.43x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.10x | P1 2x-5x size_raw gap (3.101x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.51x | P1 2x-5x size_gzip gap (2.51x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.47x | P1 2x-5x size_brotli gap (2.474x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.99x | P1 2x-5x size_raw gap (2.99x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.73x | P1 2x-5x size_gzip gap (2.728x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.73x | P1 2x-5x size_brotli gap (2.732x vs blood-wasm) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.31x | P1 2x-5x speed gap (2.311x vs rust-wasm32-wasip2) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.86x | P1 2x-5x speed gap (2.861x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.67x | P1 2x-5x size_raw gap (2.67x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.38x | P1 2x-5x size_gzip gap (2.38x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.38x | P1 2x-5x size_brotli gap (2.377x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 3.40x | P1 2x-5x size_raw gap (3.397x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.83x | P1 2x-5x size_gzip gap (2.83x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.81x | P1 2x-5x size_brotli gap (2.814x vs blood-wasm) |
| P1 | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.91x | P1 2x-5x speed gap (3.913x vs rust-wasm32-wasip2) |
| P1 | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 4.05x | P1 2x-5x speed gap (4.051x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 3.03x | P1 2x-5x size_raw gap (3.033x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.47x | P1 2x-5x size_gzip gap (2.469x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.45x | P1 2x-5x size_brotli gap (2.449x vs blood-wasm) |
| P1 | speed | suite-parallel | stream_pipeline | `tky-native` vs `rust-native` | 4.86x | P1 2x-5x speed gap (4.857x vs rust-native) |
| P1 | speed | suite-parallel | stream_pipeline | `tky-native` vs `go-native` | 3.34x | P1 2x-5x speed gap (3.339x vs go-native) |
| P1 | speed | suite-parallel | jsonrpc_rpc_dispatch | `tky-native` vs `rust-native` | 3.76x | P1 2x-5x speed gap (3.756x vs rust-native) |
| P1 | size_stripped | suite-parallel | jsonrpc_rpc_dispatch | `tky-native` vs `rust-native` | 2.02x | P1 2x-5x size_stripped gap (2.024x vs rust-native) |
| P1 | speed | suite-parallel | http_router_event_loop | `tky-native` vs `rust-native` | 2.15x | P1 2x-5x speed gap (2.154x vs rust-native) |
| P1 | size_raw | suite-parallel | http_router_event_loop | `tky-native` vs `rust-native` | 4.26x | P1 2x-5x size_raw gap (4.259x vs rust-native) |
| P1 | speed | suite-parallel | http_router_event_loop | `tky-native` vs `go-native` | 2.20x | P1 2x-5x speed gap (2.203x vs go-native) |
| P1 | speed | suite-std | std_sort | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.13x | P1 2x-5x speed gap (2.132x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | std_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 4.80x | P1 2x-5x size_gzip gap (4.795x vs moonbit-wasm-gc) |
| P1 | size_brotli | suite-std | std_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 4.30x | P1 2x-5x size_brotli gap (4.304x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | std_sort | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 4.55x | P1 2x-5x speed gap (4.554x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | std_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.40x | P1 2x-5x size_gzip gap (4.396x vs moonbit-wasm-gc) |
| P1 | size_brotli | suite-std | std_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.94x | P1 2x-5x size_brotli gap (3.94x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | std_sort | `tky-wasm-jspi` vs `blood-wasm` | 3.16x | P1 2x-5x speed gap (3.161x vs blood-wasm) |
| P1 | speed | suite-std | collections_core | `tky-native` vs `rust-native` | 2.90x | P1 2x-5x speed gap (2.903x vs rust-native) |
| P1 | speed | suite-std | collections_core | `tky-native` vs `go-native` | 2.85x | P1 2x-5x speed gap (2.848x vs go-native) |
| P1 | speed | suite-std | collections_core | `tky-native` vs `blood-native` | 4.64x | P1 2x-5x speed gap (4.64x vs blood-native) |
| P1 | speed | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 3.38x | P1 2x-5x speed gap (3.379x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 3.85x | P1 2x-5x size_raw gap (3.846x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.89x | P1 2x-5x size_gzip gap (2.888x vs rust-wasm32-wasip2) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.50x | P1 2x-5x size_brotli gap (2.497x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 3.99x | P1 2x-5x speed gap (3.992x vs blood-wasm) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 4.62x | P1 2x-5x size_raw gap (4.616x vs blood-wasm) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 3.31x | P1 2x-5x size_gzip gap (3.309x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.87x | P1 2x-5x size_brotli gap (2.873x vs blood-wasm) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.52x | P1 2x-5x size_raw gap (3.516x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.67x | P1 2x-5x size_gzip gap (2.671x vs rust-wasm32-wasip2) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.29x | P1 2x-5x size_brotli gap (2.288x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.73x | P1 2x-5x speed gap (3.725x vs moonbit-wasm-gc) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 4.22x | P1 2x-5x size_raw gap (4.219x vs blood-wasm) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 3.06x | P1 2x-5x size_gzip gap (3.06x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 2.63x | P1 2x-5x size_brotli gap (2.634x vs blood-wasm) |
| P1 | speed | suite-std | graph_algo | `tky-native` vs `rust-native` | 2.86x | P1 2x-5x speed gap (2.856x vs rust-native) |
| P1 | speed | suite-std | graph_algo | `tky-native` vs `go-native` | 3.26x | P1 2x-5x speed gap (3.26x vs go-native) |
| P1 | speed | suite-std | graph_algo | `tky-native` vs `moonbit-native` | 2.99x | P1 2x-5x speed gap (2.991x vs moonbit-native) |
| P1 | speed | suite-std | graph_algo | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 4.36x | P1 2x-5x speed gap (4.356x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-std | graph_algo | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 3.37x | P1 2x-5x size_raw gap (3.374x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | graph_algo | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.37x | P1 2x-5x size_gzip gap (2.373x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | graph_algo | `tky-wasm-cm` vs `moonbit-wasm-gc` | 3.06x | P1 2x-5x speed gap (3.064x vs moonbit-wasm-gc) |
| P1 | size_raw | suite-std | graph_algo | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.34x | P1 2x-5x size_raw gap (3.341x vs rust-wasm32-wasip2) |
| P1 | size_gzip | suite-std | graph_algo | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.34x | P1 2x-5x size_gzip gap (2.338x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | cred_i18n_obs | `tky-native` vs `rust-native` | 2.58x | P1 2x-5x speed gap (2.583x vs rust-native) |
| P1 | size_raw | suite-std | cred_i18n_obs | `tky-native` vs `rust-native` | 3.06x | P1 2x-5x size_raw gap (3.055x vs rust-native) |
| P1 | size_stripped | suite-std | cred_i18n_obs | `tky-native` vs `rust-native` | 3.82x | P1 2x-5x size_stripped gap (3.816x vs rust-native) |
| P1 | speed | suite-std | cred_i18n_obs | `tky-native` vs `go-native` | 2.40x | P1 2x-5x speed gap (2.403x vs go-native) |
| P1 | size_raw | suite-std | cred_i18n_obs | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.22x | P1 2x-5x size_raw gap (2.221x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 3.41x | P1 2x-5x speed gap (3.405x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | parser_highlight | `tky-native` vs `rust-native` | 2.19x | P1 2x-5x speed gap (2.192x vs rust-native) |
| P1 | size_stripped | suite-std | parser_highlight | `tky-native` vs `rust-native` | 2.18x | P1 2x-5x size_stripped gap (2.183x vs rust-native) |
| P1 | speed | suite-std | binary_codecs | `tky-native` vs `rust-native` | 3.48x | P1 2x-5x speed gap (3.482x vs rust-native) |
| P1 | speed | suite-std | binary_codecs | `tky-native` vs `go-native` | 2.29x | P1 2x-5x speed gap (2.291x vs go-native) |
| P1 | speed | suite-std | binary_codecs | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 4.24x | P1 2x-5x speed gap (4.243x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-std | binary_codecs | `tky-wasm-cm` vs `rust-wasm32-wasip2` | 2.23x | P1 2x-5x size_raw gap (2.23x vs rust-wasm32-wasip2) |
| P1 | size_raw | suite-std | binary_codecs | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | 2.01x | P1 2x-5x size_raw gap (2.012x vs rust-wasm32-wasip2) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `rust-native` | 2.12x | P1 2x-5x speed gap (2.121x vs rust-native) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 2.99x | P1 2x-5x speed gap (2.986x vs moonbit-native) |
| P1 | size_stripped | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 4.05x | P1 2x-5x size_stripped gap (4.054x vs moonbit-native) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 4.30x | P1 2x-5x speed gap (4.297x vs blood-native) |
| P1 | size_stripped | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 2.17x | P1 2x-5x size_stripped gap (2.173x vs blood-native) |
| P1 | speed | suite-ui | heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | 2.17x | P1 2x-5x speed gap (2.165x vs rust-native) |
| P1 | size_stripped | suite-ui | heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | 2.29x | P1 2x-5x size_stripped gap (2.292x vs rust-native) |
| P1 | speed | suite-ui | ui_markup_base_core | `tky-native` vs `rust-native` | 4.02x | P1 2x-5x speed gap (4.023x vs rust-native) |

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
| w1_pure_cpu | `tky-native` vs `blood-native` | speed | 0.77x | verified_fair | verified_clean (zero heap allocs; tight while loops) | verified_clean (single stdout line) | verified_equal (fib 38 + trial-div primes 500k + 1M mod LCG) | verified_max (--release --opt 3 --lto thin; no extra march/unchecked flag in Blood 0.0.22) | Blood 0.0.22 beats tky on w2/w3/w4/w5; w1 0.795x is genuine codegen delta (Rust 82.47ms < tky 100.13ms < Blood 125.93ms). |
| w1_pure_cpu | `tky-native` vs `js-node` | speed | 0.36x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=99.92ms vs js-node=267.3ms, 0.374x). |
| w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | speed | 0.85x | verified_fair | verified_clean (identical algorithms & bit-exact checksums) | verified_clean (single stdout line) | verified_equal (identical workload & checksum) | verified_parity (release optimization on both targets) | Wasmtime 50.0.1 Component Model vs Blood wasm32-wasip1 on fib(38)+primes (borderline <0.85x jitter guard). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w2_adt_memory | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | speed | 0.82x | verified_fair | verified_clean (200,000-node recursive binary ADT Tree build, transform, and fold; Perceus RC with in-place reuse vs MoonBit native runtime) | verified_clean (single stdout checksum line) | verified_equal (identical split (n-1)/2, seed transitions, even/odd depth transforms, and fold; bit-exact checksum=397279225400) | verified_parity (moon build --target native --release vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi Perceus RC in-place ADT reuse + LLVM 23 ThinLTO legitimately beats MoonBit native runtime on w2_adt_memory. |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w2_adt_memory | `tky-native` vs `js-node` | speed | 0.20x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=24.53ms vs js-node=60.42ms, 0.406x). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w3_buffer_scan | `tky-native` vs `js-node` | speed | 0.14x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=16.25ms vs js-node=52.66ms, 0.309x). |
| w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.76x | verified_fair | verified_clean (1,000,000-element i64 buffer fill, in-place transform, and weighted fold; MutableArray vs Vec<i64>.with_capacity) | verified_clean (single stdout checksum line) | verified_equal (identical 3-pass 1M-element buffer scan; bit-exact checksum=808221520636) | verified_parity (blood build --release --opt 3 --lto thin --target wasm32-wasip1 vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm-CM LLVM 23 + wasm-opt -O3 legitimately outperforms Blood 0.0.22 wasm32-wasip1 on w3_buffer_scan. |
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
| w5_simd_math | `tky-native` vs `js-node` | speed | 0.11x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.74ms vs js-node=35.47ms, 0.105x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksum=872746227152) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_raw | 0.05x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w1_pure_cpu__dev | `tky-native` vs `moonbit-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_stripped | 0.30x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | speed | 0.65x | verified_fair | verified_clean (Option<Box<Node>> binary tree build/transform/fold in suites/suite-core/rust/src/main.rs vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (cargo build dev profile vs tky build --dev) | Post-6gaps dev profile (16.11 ms) beats Rust cargo build --dev (18.18 ms, ratio=0.886x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksum=397279225400) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | speed | 0.84x | verified_fair | verified_clean (pointer-linked *node tree with go:noinline bbI64 in suites/suite-core/go/main.go vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (go build -gcflags=all=-N -l vs tky build --dev) | Pre-audited dev pair: tky-native --dev vs go-native -gcflags=all=-N -l in suites/suite-core/go/main.go. |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_raw | 0.05x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | speed | 0.73x | verified_fair | verified_clean (enum Tree build/transform/fold in suites/suite-core/moonbit/lib/core.mbt vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (moon build --target native --debug vs tky build --dev) | Post-6gaps dev profile (15.05 ms) vs MoonBit native --debug (16.76 ms, ratio=0.898x); pre-audited for borderline jitter. |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | speed | 0.83x | verified_fair | verified_clean (enum Tree with move in suites/suite-core/blood/main.blood vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (blood build --dev vs tky build --dev) | Pre-audited dev pair: tky-native --dev vs blood-native --dev in suites/suite-core/blood/main.blood. |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_stripped | 0.30x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin; Rust links std panic/formatting runtime (~448 KB raw), Tky links slim Zig tky_rt (~170 KB raw). | Tky smaller binary reflects slimmer C/Zig runtime vs Rust stdlib; algorithm and release flags are equivalent. |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | speed | 0.41x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; MutableArray/Array vs FixedArray[Particle]; no extraneous copies) | verified_clean (single stdout checksum line) | verified_equal (identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 3 flat AoS struct storage + LLVM 23 ThinLTO (12.61 ms) beats MoonBit native C runtime (22.87 ms, ratio=0.551x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_aos_struct_scan | `tky-native` vs `js-node` | speed | 0.07x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=109.38ms vs js-node=143.39ms, 0.763x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.24x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; flat linear-memory AoS vs Wasm-GC FixedArray[Particle]) | verified_clean (single stdout/invoke checksum) | verified_equal (identical algorithm and bit-exact checksum=290840730132) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 3 flat linear-memory AoS (75,788 B, 30.83 ms) avoids Wasm-GC boxed struct indirection (9,029 B, 111.69 ms, ratio=0.276x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.82x | verified_fair | verified_clean (Vec::with_capacity of Copy Particle structs with direct indexed updates in suites/suite-mono/blood/main.blood vs MutableArray Particle in suites/suite-mono/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (250,000 Particle structs x 12 passes, identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs blood build --release --opt 3 --lto thin --target wasm32-wasip1, both on Wasmtime 50.0.1) | Post-6gaps flat linear-memory AoS tky-wasm-cm (10.34 ms) beats Blood wasm32-wasip1 (13.35 ms, ratio=0.775x) on Wasmtime 50.0.1. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | speed | 0.85x | verified_fair | verified_clean (direct []uint8/[]float32 stencil loops with go:noinline bbInt barrier in suites/suite-mono/go/main.go vs MutableArray U8/F32 in suites/suite-mono/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (1,000,000 U8/F32 elements x 4 stencil passes each, checksum=975099413608) | verified_parity (tky --release LLVM 23 ThinLTO vs go build -trimpath -ldflags=-s -w) | Post-6gaps narrow packed arrays + LLVM 23 ThinLTO (12.20 ms) beat Go native slices (14.94 ms, ratio=0.817x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (1,000,000 U8/F32 elements x 4 stencil passes; MutableArray U8/F32 vs Uint8Array/Float32Array) | verified_clean (single stdout checksum line) | verified_equal (identical stencil math and bit-exact checksum=975099413608) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | Stage 1 narrow packed arrays + LLVM 23 AOT (29.00 ms) beat Node v26.15.1 V8 startup+JIT over typed arrays (76.74 ms, ratio=0.378x). |
| mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `rust-wasm32-wasip2` | speed | 0.85x | verified_fair | verified_clean (identical packed narrow array layout and loop structure) | verified_clean (single stdout checksum line) | verified_equal (narrow I8/F32 array scan workload, identical algorithm and bit-exact checksum) | verified_parity (tky --release --target wasm-cm + wasm-opt -O3 vs rustc --target wasm32-wasip2 opt-level=3 lto=thin + wasm-opt -O3) | Narrow-array tky-wasm-cm (15.83 ms) beats rust-wasm32-wasip2 (19.17 ms, ratio=0.826x) on Wasmtime 52.0.1. |
| mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.67x | verified_fair | verified_clean (FixedArray[Byte]/FixedArray[Float] in suites/suite-mono/moonbit/lib/mono.mbt vs flat linear-memory MutableArray U8/F32 in suites/suite-mono/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (1,000,000 U8/F32 elements x 4 stencil passes each, checksum=975099413608) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs moon build --target wasm-gc --release, both on Wasmtime 50.0.1) | Post-6gaps linear-memory narrow packed arrays in tky-wasm-cm beat MoonBit Wasm-GC FixedArray[Byte]/FixedArray[Float] (ratio=0.653x) on Wasmtime 50.0.1. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | speed | 0.58x | verified_fair | verified_clean (200,000 elements; MutableArray.withCapacity + push vs Array(capacity=) + push; equivalent allocations) | verified_clean (single stdout checksum line) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2 generic HOF/closure monomorphization + LLVM 23 ThinLTO (4.84 ms) beats MoonBit native (8.83 ms, ratio=0.548x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_hof_pipeline | `tky-native` vs `js-node` | speed | 0.08x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=19.67ms vs js-node=67.76ms, 0.29x). |
| mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.44x | verified_fair | verified_clean (200,000 elements; linear-memory Array/MutableArray vs Wasm-GC Array with identical capacity hints) | verified_clean (single stdout/invoke checksum) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2 monomorphized HOF pipeline in linear memory (75,788 B, 12.36 ms) beats MoonBit wasm-gc (9,029 B, 25.67 ms, ratio=0.481x). |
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
| jsonrpc_rpc_dispatch | `tky-native` vs `go-native` | size_raw | 0.30x | verified_fair | verified_clean (std/jsonrpc + std/schema vs Go encoding/json dispatch) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON-RPC 2.0 router/dispatch/batch/error parity, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus encoding/json embeds 3.94 MB raw vs tky native binary 1.89 MB (ratio=0.480x). |
| jsonrpc_rpc_dispatch | `tky-native` vs `go-native` | size_stripped | 0.46x | verified_fair | verified_clean (std/jsonrpc + std/schema vs Go encoding/json dispatch) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON-RPC 2.0 router/dispatch/batch/error parity, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky --release --backend llvm + thinlto) | Go static runtime plus encoding/json embeds 2.59 MB stripped vs L2 tky native binary 1.20 MB stripped (ratio=0.463x). |
| jsonrpc_rpc_dispatch | `tky-native` vs `js-node` | speed | 0.38x | verified_fair | verified_clean (std/jsonrpc + std/schema vs Node Buffer framing + JSON.parse/stringify dispatch) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON-RPC 2.0 framing, router/dispatch, batch/error parity, bit-exact checksum 883983772366) | verified_parity (Node v26.15.1 vs tky --release --backend llvm + thinlto) | L2 RC/MCatch/JSON fast paths reduce tky-native to ~11.7 ms vs Node v26.15.1 V8 cold CLI startup (~22-26 ms) plus JS JSON-RPC framing/dispatch at 33.4 ms (ratio=0.350x). |
| std_sort | `tky-native` vs `rust-native` | size_raw | 0.30x | verified_fair | verified_clean (std/array sort APIs vs Rust slice::sort/sort_unstable) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release --backend llvm + thinlto) | Rust std binary is 477 KB raw vs slim tky native binary 228 KB (ratio=0.479x). |
| std_sort | `tky-native` vs `rust-native` | size_stripped | 0.38x | verified_fair | verified_clean (std/array sort APIs vs Rust slice::sort/sort_unstable) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity_strip_checked (stripped rustc opt-level=3 lto=thin vs stripped tky release binary) | Rust std binary is 376 KB stripped vs slim tky native binary 228 KB (ratio=0.608x). |
| std_sort | `tky-native` vs `go-native` | size_raw | 0.06x | verified_fair | verified_clean (std/array sort APIs vs Go slices stdlib) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC embeds ~2.43 MB raw floor vs tky native binary 228 KB (ratio=0.094x). |
| std_sort | `tky-native` vs `go-native` | size_stripped | 0.09x | verified_fair | verified_clean (std/array sort APIs vs Go slices stdlib) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC embeds ~1.57 MB stripped floor vs tky native binary 228 KB (ratio=0.146x). |
| std_sort | `tky-native` vs `moonbit-native` | size_raw | 0.42x | verified_fair | verified_clean (std/array sort APIs vs MoonBit Array::sort/sort_by) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum 261672473511) | verified_parity_strip_checked (moon build --target native --release vs tky --release --backend llvm + thinlto) | MoonBit native C runtime/GC embeds 341 KB raw vs L2 slim tky native binary 141 KB raw (ratio=0.414x). |
| std_sort | `tky-native` vs `js-node` | speed | 0.27x | verified_fair | verified_clean (identical 5 distributions and bit-exact checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum) | verified_parity (Node v26.15.1 vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) plus JS comparator dispatch yields 64.9 ms vs tky-native 25.2 ms (ratio=0.388x). |
| std_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.80x | verified_fair | verified_clean (std/array sort APIs vs MoonBit Array::sort/sort_by) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (sort/sortBy/stableSortBy across 5 distributions plus binary search, bit-exact checksum 261672473511) | verified_parity (tky --release --target wasm-cm + LLVM opt vs moon build --target wasm-gc --release, both executed on Wasmtime 52.0.1) | L2 RC/array specialization speeds up tky-wasm-cm linear-memory sort on Wasmtime 52.0.1 to ~24.6 ms vs moonbit-wasm-gc at 32.9 ms (ratio=0.749x). |
| collections_core | `tky-native` vs `go-native` | size_raw | 0.14x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.035x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core | `tky-native` vs `go-native` | size_stripped | 0.22x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.054x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core | `tky-native` vs `js-node` | speed | 0.62x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=17.71ms vs js-node=33.54ms, 0.528x). |
| graph_algo | `tky-native` vs `go-native` | size_raw | 0.18x | verified_fair | verified_clean (std/graph + std/sorted_map vs Go slices/maps) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Graph BFS/DFS/topo/Dijkstra/SCC, SortedMap, Trie autocomplete, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC embeds ~2.49 MB raw floor vs tky native binary 443 KB (ratio=0.178x). |
| graph_algo | `tky-native` vs `go-native` | size_stripped | 0.28x | verified_fair | verified_clean (std/graph + std/sorted_map vs Go slices/maps) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Graph BFS/DFS/topo/Dijkstra/SCC, SortedMap, Trie autocomplete, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC embeds ~1.61 MB stripped floor vs tky native binary 443 KB (ratio=0.275x). |
| graph_algo | `tky-native` vs `js-node` | speed | 0.41x | verified_fair | verified_clean (std/graph + std/sorted_map vs plain JS adjacency arrays and Uint8Array) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Graph BFS/DFS/topo/Dijkstra/SCC, ordered map, Trie autocomplete, bit-exact checksum) | verified_parity (Node v26.15.1 vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) dominates 21 ms native graph workload (42.8 ms vs 21.0 ms, ratio=0.49x). |
| math_stats_spatial | `tky-native` vs `rust-native` | size_raw | 0.46x | verified_fair | verified_clean (std/math/spatial + std/math/stats vs Rust glam + libm) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Vec2/3/4 spatial ops and stats, bit-exact checksum) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release) | Rust std + glam + libm binary is 473 KB raw vs slim tky native binary 258 KB (ratio=0.544x). |
| math_stats_spatial | `tky-native` vs `go-native` | size_raw | 0.09x | verified_fair | verified_clean (std/math/spatial + std/math/stats vs Go math/slices) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Vec2/3/4 spatial ops and quantile/median/MAD/Hodges-Lehmann/normalCDF stats, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime/GC embeds ~2.43 MB raw floor vs tky native binary 258 KB (ratio=0.106x). |
| math_stats_spatial | `tky-native` vs `go-native` | size_stripped | 0.14x | verified_fair | verified_clean (std/math/spatial + std/math/stats vs Go math/slices) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Vec2/3/4 spatial ops and quantile/median/MAD/Hodges-Lehmann/normalCDF stats, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime/GC embeds ~1.56 MB stripped floor vs tky native binary 258 KB (ratio=0.165x). |
| math_stats_spatial | `tky-native` vs `js-node` | speed | 0.17x | verified_fair | verified_clean (std/math/spatial + std/math/stats vs JS typed math loops) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (Vec2/3/4 spatial ops and quantile/median/MAD/Hodges-Lehmann/normalCDF stats, bit-exact checksum) | verified_parity (Node v26.15.1 vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) dominates 26 ms native math/stats workload (37.7 ms vs 25.8 ms, ratio=0.684x). |
| cred_i18n_obs | `tky-native` vs `js-node` | speed | 0.41x | verified_fair | verified_clean (std/cred, std/i18n, std/metrics, std/otel vs Node node:crypto and Intl APIs) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JWT/JWKS/X.509, BCP 47/CLDR plurals, metrics, W3C trace context, bit-exact checksum) | verified_parity (Node v26.15.1 standard execution vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) plus Intl/crypto overhead exceeds native tky (ratio~0.59x). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_raw | 0.17x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_stripped | 0.22x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | speed | 0.80x | verified_fair | verified_clean (4 regexes and 1 glob precompiled once outside loops; 50,000 hit+miss iterations per regex and 20,000 for glob) | verified_clean (single stdout checksum line) | verified_equal (identical ASCII/Unicode regex patterns, glob src/**/*.tky, inputs, iteration counts; bit-exact checksum=50058720000) | verified_parity (go build -trimpath -ldflags=-s -w on go1.27.5 vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi native DFA/prefilter std/regex + dedicated std/glob legitimately outperforms Go stdlib regexp (NFA/RE2) and regex-emulated glob. |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_raw | 0.17x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.128x). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.194x). |
| text_unicode_glob_regex | `tky-native` vs `js-node` | speed | 0.29x | verified_fair | verified_clean (4 precompiled Unicode RegExp literals + 1 compiled glob RegExp; identical 50,000 x 4 + 20,000 loops) | verified_clean (single stdout checksum line) | verified_equal (identical patterns, inputs, iteration counts, and modular sum; bit-exact checksum=50058720000) | verified_parity (Node v26.15.1 V8 default vs tky build --release LLVM 23 ThinLTO) | Native AOT binary + fast std/regex outperforms Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup. |
| text_unicode_glob_regex | `tky-wasm-cm` vs `rust-wasm32-wasip2` | size_raw | 0.33x | verified_fair | verified_clean (identical text/unicode/glob/regex corpus and checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (regex, globset, Unicode NFD/NFC/graphemes/width, bit-exact checksum) | verified_parity (both wasm-opt -O3) | tky-wasm-cm raw (580 KB) is smaller than rust-wasm32-wasip2 (1.71 MB, ratio=0.338x) because Rust regex/unicode-normalization/globset crates embed larger DFA and UCD tables. |
| text_unicode_glob_regex | `tky-wasm-cm` vs `rust-wasm32-wasip2` | size_gzip | 0.31x | verified_fair | verified_clean (identical text/unicode/glob/regex corpus and checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (regex, globset, Unicode NFD/NFC/graphemes/width, bit-exact checksum) | verified_parity (both wasm-opt -O3 + std/compress gzip-9) | tky-wasm-cm Gzip-9 (159 KB) is smaller than rust-wasm32-wasip2 (507 KB, ratio=0.314x) because Rust regex/unicode-normalization/globset crates embed larger DFA and UCD tables. |
| text_unicode_glob_regex | `tky-wasm-cm` vs `rust-wasm32-wasip2` | size_brotli | 0.34x | verified_fair | verified_clean (identical text/unicode/glob/regex corpus and checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (regex, globset, Unicode NFD/NFC/graphemes/width, bit-exact checksum) | verified_parity (both wasm-opt -O3 + std/compress brotli-11) | tky-wasm-cm Brotli-11 (121 KB) is smaller than rust-wasm32-wasip2 (351 KB, ratio=0.343x) because Rust regex/unicode-normalization/globset crates embed larger DFA and UCD tables. |
| text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | size_raw | 0.32x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal_packaging_diff (Core Wasm JSPI module with 2-4 imports vs WASI P2 Component Model binary with 30-32 imports + ~75 KB WASI adapter) | verified_parity (both opt-level=3 / lto=thin / wasm-opt -O3 on Core Wasm; Binaryen #6728 blocks wasm-opt on Component Model binaries) | Packaging difference noted: tky-wasm-jspi is Core Wasm (JS host shim) optimized by wasm-opt -O3; rust-wasm32-wasip2 embeds WASI P2 adapter + std::fmt panic runtime. |
| text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | size_gzip | 0.31x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal_packaging_diff (Core Wasm JSPI module with 2-4 imports vs WASI P2 Component Model binary with 30-32 imports + ~75 KB WASI adapter) | verified_parity (both opt-level=3 / lto=thin / wasm-opt -O3 on Core Wasm; Binaryen #6728 blocks wasm-opt on Component Model binaries) | Packaging difference noted: tky-wasm-jspi is Core Wasm (JS host shim) optimized by wasm-opt -O3; rust-wasm32-wasip2 embeds WASI P2 adapter + std::fmt panic runtime. |
| text_unicode_glob_regex | `tky-wasm-jspi` vs `rust-wasm32-wasip2` | size_brotli | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal_packaging_diff (Core Wasm JSPI module with 2-4 imports vs WASI P2 Component Model binary with 30-32 imports + ~75 KB WASI adapter) | verified_parity (both opt-level=3 / lto=thin / wasm-opt -O3 on Core Wasm; Binaryen #6728 blocks wasm-opt on Component Model binaries) | Packaging difference noted: tky-wasm-jspi is Core Wasm (JS host shim) optimized by wasm-opt -O3; rust-wasm32-wasip2 embeds WASI P2 adapter + std::fmt panic runtime. |
| serde_schema_formats | `tky-native` vs `rust-native` | size_raw | 0.31x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| serde_schema_formats | `tky-native` vs `rust-native` | size_stripped | 0.41x | verified_fair | verified_clean (tky default unordered @json.stringify vs Rust serde_json preserve_order feature) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON/YAML/TOML/XML/CSV parse/encode + validation, preserve_order parity, bit-exact checksum) | verified_parity_strip_checked (stripped rustc opt-level=3 lto=thin vs stripped tky release binary) | Rust serde_json(preserve_order)/yaml/toml/xml/csv/regex binary is 2.94 MB stripped vs tky native binary 1.28 MB (ratio=0.437x). |
| serde_schema_formats | `tky-native` vs `go-native` | size_raw | 0.22x | verified_fair | verified_clean (tky default unordered @json.stringify vs Go encoding/json + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON/YAML/TOML/XML/CSV parse/encode + validation, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 5.52 MB raw vs tky native binary 1.28 MB (ratio=0.233x). |
| serde_schema_formats | `tky-native` vs `go-native` | size_stripped | 0.33x | verified_fair | verified_clean (tky default unordered @json.stringify vs Go encoding/json + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (JSON/YAML/TOML/XML/CSV parse/encode + validation, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 3.70 MB stripped vs tky native binary 1.28 MB (ratio=0.347x). |
| serde_schema_formats_canonical | `tky-native` vs `rust-native` | size_raw | 0.31x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Rust default BTreeMap serde_json) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (rustc opt-level=3 lto=thin vs tky --release --backend llvm + thinlto) | Rust serde_json(BTreeMap)/yaml/toml/xml/csv/regex binary is 3.88 MB raw vs tky native binary 1.28 MB (ratio=0.331x). |
| serde_schema_formats_canonical | `tky-native` vs `rust-native` | size_stripped | 0.41x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Rust default BTreeMap serde_json) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (stripped rustc opt-level=3 lto=thin vs stripped tky release binary) | Rust serde_json(BTreeMap)/yaml/toml/xml/csv/regex binary is 2.94 MB stripped vs tky native binary 1.28 MB (ratio=0.437x). |
| serde_schema_formats_canonical | `tky-native` vs `go-native` | size_raw | 0.22x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Go encoding/json sorted keys + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 5.52 MB raw vs tky native binary 1.28 MB (ratio=0.233x). |
| serde_schema_formats_canonical | `tky-native` vs `go-native` | size_stripped | 0.33x | verified_fair | verified_clean (tky --canonical @json.stringifyCanonical vs Go encoding/json sorted keys + yaml.v3 + go-toml/v2) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (canonical sorted-key JSON + YAML/TOML/XML/CSV + validation, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime plus yaml.v3 and go-toml/v2 embeds 3.70 MB stripped vs tky native binary 1.28 MB (ratio=0.347x). |
| binary_codecs | `tky-native` vs `go-native` | size_raw | 0.22x | verified_fair | verified_clean (idiomatic std/binary, std/encoding, std/proto, std/plist, std/varint vs Go stdlib + google.golang.org/protobuf + howett.net/plist) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (base64/hex/varint/crc32/adler32/protobuf/plist codecs, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go static runtime plus protobuf/plist packages produce 3.35 MB raw vs slim tky native binary 877 KB (ratio=0.262x). |
| binary_codecs | `tky-native` vs `go-native` | size_stripped | 0.34x | verified_fair | verified_clean (idiomatic stdlib + ecosystem codecs with bit-exact checksums) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (base64/hex/varint/crc32/adler32/protobuf/plist codecs, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go static runtime plus protobuf/plist packages produce 2.18 MB stripped vs slim tky native binary 877 KB (ratio=0.402x). |
| value_parsers | `tky-native` vs `go-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.019x). |
| value_parsers | `tky-native` vs `go-native` | size_stripped | 0.31x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.03x). |
| sql_sqlite | `tky-native` vs `go-native` | size_raw | 0.29x | verified_fair | verified_clean (std/sql + std/sql_sqlite vs Go database/sql + modernc.org/sqlite) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (in-memory SQLite bulk tx insert, PK/composite lookup, join/aggregate, bit-exact checksum) | verified_parity_strip_checked (go build -trimpath vs tky --release --backend llvm + thinlto) | Go pure-Go modernc.org/sqlite transpiled engine plus Go runtime produces 10.34 MB raw vs tky native SQLite bridge 3.20 MB (ratio=0.309x). |
| sql_sqlite | `tky-native` vs `go-native` | size_stripped | 0.44x | verified_fair | verified_clean (std/sql + std/sql_sqlite vs Go database/sql + modernc.org/sqlite) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (in-memory SQLite bulk tx insert, PK/composite lookup, join/aggregate, bit-exact checksum) | verified_parity_strip_checked (go build -ldflags=-s -w vs stripped tky release binary) | Go pure-Go modernc.org/sqlite transpiled engine plus Go runtime produces 6.71 MB stripped vs tky native SQLite bridge 3.20 MB (ratio=0.477x). |
| sql_sqlite | `tky-native` vs `js-node` | speed | 0.41x | verified_fair | verified_clean (std/sql + std/sql_sqlite vs Node built-in node:sqlite) | verified_clean (single stdout checksum line) | idiomatic_stdlib_parity (in-memory SQLite bulk tx insert, PK/composite lookup, join/aggregate, bit-exact checksum) | verified_parity (Node v26.15.1 node:sqlite vs tky --release) | Node v26.15.1 V8 cold CLI startup (~22-26 ms) accounts for the gap vs native tky (65.3 ms vs 46.6 ms, ratio=0.714x). |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_stripped | 0.14x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.018x). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.028x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_raw | 0.15x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.135x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.234x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_raw | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_stripped | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `js-node` | speed | 0.13x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=8.86ms vs js-node=27.1ms, 0.327x). |
| collections_core__dev | `tky-native` vs `rust-native` | size_raw | 0.15x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.06x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core__dev | `tky-native` vs `go-native` | size_raw | 0.38x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.132x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| pokedex_ui | `tky-native` vs `nsh-native` | speed | 0.21x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>, no redundant to_ascii_lowercase, no 151-item clone on detail_switch) | verified_clean (single stdout summary block) | verified_parity_with_engine_diff (same 151-item dataset, 20 init renders, 200 search/type/detail ops, checksum 6328830141; NSH runs full Taffy headless layout + button press dispatch vs tky std/ui + WebDomStateLayer) | verified_fixed ([profile.release] opt-level=3, lto=thin) | 361bed60 cut tky pokedex_ui 68.26->57.79ms (init 19->5ms); NSH remains 169.28ms after prior Arc+LTO fix (0.341x). |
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

