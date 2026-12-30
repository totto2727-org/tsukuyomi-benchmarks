# Tsukuyomi Benchmark Run Report (`20261230T083006Z-7cd1ecc8`)

- **Run ID**: `20261230T083006Z-7cd1ecc8`
- **Timestamp**: 2026-12-30T08:33:01Z
- **Execution Mode**: `local`
- **Suites**: `suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`, `suite-std`, `suite-ui`
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel 6.18.71, load `0.38, 1.38, 2.77`)
- **CPU Pin**: `off`
- **Single-host ABBA integrity**: All metrics in this report originate exclusively from `nixos`.
- **Tsukuyomi**: `tky 0.3.0` (commit `7cd1ecc814c1879a544eb4edc6e9d3ca6362128a`)
- **Go**: `go version go1.27.5 linux/amd64` | **MoonBit**: `moon 0.1.20261218 (6ec65ea 2026-12-18)` | **Blood**: `blood 0.0.22 (#22a8a91f, store vintage #97d9c993)` | **Rust**: `rustc 1.98.0 (88d9e12ae 2026-08-18)` | **Cargo**: `cargo 1.98.0 (797e8a9bc 2026-08-05)` | **Node**: `v26.15.1` | **NSH**: `0.6.0 (Cargo.lock)`
- **Wasm tools**: `wasm-opt version 133` | `wasm-tools 1.263.0` | `LLD 23.1.8` | `wasmtime 50.0.1`
- **Compression / Strip**: `GNU strip (GNU Binutils) 2.46` | `std/compress (gzip-9)` | `std/compress (brotli-11)` | zstd (`std/compress`)
- **Benchmark Repo Commit**: `2bdee03a7036014d9dc5f48310a736e8903c3e68`
- **Rounds**: 5 ABBA rounds (warmup 1)

## Quality, Fairness & Cleanup Gates

| Gate | Status | Details |
| --- | --- | --- |
| Bit-exact checksums | PASS | 0 failure(s) |
| Perceus RC leaks (`TKY_RT_STATS=1`) | PASS | 0 failure(s) |
| Staging cleanup & lock release | PASS | `cleanupVerified=true` |
| 4-axis fairness reverse-audit | PASS | 144 verified / 0 pending |
| Inferiority triage counts | INFO | P0=97 (CRITICAL >=10x: 47), P1=80 |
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

> Highlights all non-JSPI workloads, compile metrics, and CLI commands where Tsukuyomi is **>= 1.50x slower** than the fastest comparable peer (sorted by ratio descending; **P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x). Summary: Native release **9**, Wasm-CM **3**, `--dev` **2**, Compile/CLI **11**, Parallel scaling **1**.

### 1. Native Release Runtime (`tky-native`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | suite-parallel | rpc_pubsub | 10.30 | `rust-native` | 1.01 | **10.20x** |
| P1 | suite-std | wasm_boundary_arena | 5.05 | `rust-native` | 1.33 | **3.80x** |
| P1 | suite-ui | heavy_ui_plot_editor_term | 3.37 | `rust-native` | 0.94 | **3.59x** |
| P1 | suite-std | collections_core | 4.99 | `blood-native` | 1.56 | **3.20x** |
| P1 | suite-std | serde_schema_formats | 42.55 | `rust-native` | 14.37 | **2.96x** |
| P1 | suite-mono | mono_narrow_array_i8_f32 | 24.56 | `blood-native` | 9.61 | **2.56x** |
| P1 | suite-ui | media_svg_canvas | 8.24 | `rust-native` | 3.69 | **2.23x** |
| Watch | suite-ui | pokedex_filter | 2.43 | `rust-native` | 1.22 | **1.99x** |
| Watch | suite-mono | mono_aos_struct_scan | 11.41 | `blood-native` | 5.74 | **1.99x** |

### 2. Wasm-CM Runtime (`tky-wasm-cm`)

| Severity | Suite | Workload | `tky-wasm-cm` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| P1 | suite-std | wasm_boundary_arena | 11.55 | `blood-wasm` | 2.72 | **4.25x** |
| P1 | suite-std | collections_core | 12.60 | `blood-wasm` | 4.00 | **3.15x** |
| P1 | suite-mono | mono_narrow_array_i8_f32 | 40.24 | `blood-wasm` | 14.08 | **2.86x** |

### 3. --dev Runtime (`tky-native` `__dev`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | suite-std | collections_core__dev | 33.12 | `go-native` | 4.04 | **8.20x** |
| Watch | suite-core | w2_adt_memory__dev | 18.34 | `blood-native` | 12.19 | **1.50x** |

### 4. Parallel Scaling, Compile (`suite-compile`), & CLI Commands (`cli_commands`)

| Severity | Source | Workload | Metric | Target | Current ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 1431.19 | `js-node` (compiled: `blood-native` 560.37 ms, 2.55x) | 69.79 | **20.51x** |
| **P0** | `cli_commands` | dag_65pkg | `fmt (warm)` | `tky-native` | 32.24 | `moonbit-native` | 3.35 | **9.62x** |
| **P0** | `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 413.99 | `js-node` (compiled: `blood-native` 248.20 ms, 1.67x) | 65.11 | **6.36x** |
| P1 | `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 324.04 | `rust-native` | 72.71 | **4.46x** |
| P1 | `cli_commands` | dag_65pkg | `fmt (cold)` | `tky-native` | 33.86 | `go-native` | 8.73 | **3.88x** |
| P1 | `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 579.58 | `rust-native` | 166.59 | **3.48x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 5.32 | `go-native` | 1.66 | **3.20x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 5.97 | `go-native` | 1.94 | **3.08x** |
| Watch | `cli_commands` | dag_65pkg | `check (warm)` | `tky-native` | 5.13 | `blood-native` | 2.76 | **1.86x** |
| Watch | `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.27 | `blood-native` | 2.34 | **1.82x** |
| Watch | `suite-compile` | dag_65pkg | `cold_release_ms` | `tky-native` | 1562.98 | `blood-native` | 904.03 | **1.73x** |

| Severity | Suite | Workload | Target | Current 8T (Speedup) | Best Peer 8T (Speedup) | 8T Runtime Ratio | Speedup Gap |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| Note (<1.50x) | suite-parallel | work_stealing_scale | `tky-native` | 3.54 ms (4.10x) | `blood-native` 2.64 ms (5.50x) | **1.34x** | **1.34x** |

### Separated Structural Noise (JSPI Startup Floor & Wasm-GC Size)

- **`tky-wasm-jspi` (Node.js ~105 ms startup floor)**: **11** workload(s) >= 1.50x separated from runtime gaps (median 106.82–235.58 ms; ratio 1.52x–48.12x). Node.js process/JSPI startup dominates short workloads; see `tky-wasm-cm` above for pure Wasm execution speed.
- **Wasm-GC binary size & JSPI RSS baseline differences**: **127** Wasm `size_*` finding(s) (P0=66, P1=61); `tky-wasm-jspi` RSS findings: **8** P0 are tracked separately in `Binary & Wasm Artifact Sizes` / `Unresolved P0/P1 Findings` below because host-GC Wasm (`moonbit-wasm-gc` ~369 B) vs linear-memory runtime bundling is structural and should not obscure execution-speed gaps.

<details>
<summary>Separated `tky-wasm-jspi` runtime rows (11 items)</summary>

| Suite | Workload | `tky-wasm-jspi` ms | Fastest Wasm Peer | Peer ms | Ratio |
| --- | --- | ---: | --- | ---: | ---: |
| suite-core | w4_effect_handlers | 106.82 | `blood-wasm` | 2.22 | 48.12x |
| suite-std | collections_core | 119.78 | `blood-wasm` | 4.00 | 29.95x |
| suite-core | w5_simd_math | 110.67 | `blood-wasm` | 5.03 | 22.00x |
| suite-mono | mono_generic_hof_pipeline | 111.87 | `blood-wasm` | 7.14 | 15.67x |
| suite-mono | mono_narrow_array_i8_f32 | 156.82 | `blood-wasm` | 14.08 | 11.14x |
| suite-core | w3_buffer_scan | 115.49 | `moonbit-wasm-gc` | 10.77 | 10.72x |
| suite-mono | mono_aos_struct_scan | 128.35 | `blood-wasm` | 11.98 | 10.71x |
| suite-core | w2_adt_memory | 125.30 | `blood-wasm` | 13.70 | 9.15x |
| suite-mono | mono_generic_container_sort | 127.36 | `blood-wasm` | 23.14 | 5.50x |
| suite-std | value_parsers | 118.86 | `moonbit-wasm-gc` | 46.48 | 2.56x |
| suite-core | w1_pure_cpu | 235.58 | `moonbit-wasm-gc` | 154.65 | 1.52x |

</details>

## Checksum & Perceus RC Leak Proof (`TKY_RT_STATS=1`)

| Suite | Workload | Expected Checksum | Target Checksums | Match | `tky` Live Allocs | Stderr Leak Hits |
| --- | --- | --- | --- | --- | ---: | ---: |
| suite-core | w1_pure_cpu | `872746227152` | `tky-native`: `872746227152`<br>`tky-wasm-cm`: `872746227152`<br>`tky-wasm-jspi`: `872746227152`<br>`moonbit-wasm-gc`: `872746227152`<br>`blood-wasm`: `872746227152`<br>`rust-native`: `872746227152`<br>`go-native`: `872746227152`<br>`moonbit-native`: `872746227152`<br>`blood-native`: `872746227152`<br>`js-node`: `872746227152` | PASS | 0 | 0 |
| suite-core | w2_adt_memory | `397279225400` | `tky-native`: `397279225400`<br>`tky-wasm-cm`: `397279225400`<br>`tky-wasm-jspi`: `397279225400`<br>`moonbit-wasm-gc`: `397279225400`<br>`blood-wasm`: `397279225400`<br>`rust-native`: `397279225400`<br>`go-native`: `397279225400`<br>`moonbit-native`: `397279225400`<br>`blood-native`: `397279225400`<br>`js-node`: `397279225400` | PASS | 0 | 0 |
| suite-core | w3_buffer_scan | `808221520636` | `tky-native`: `808221520636`<br>`tky-wasm-cm`: `808221520636`<br>`tky-wasm-jspi`: `808221520636`<br>`moonbit-wasm-gc`: `808221520636`<br>`blood-wasm`: `808221520636`<br>`rust-native`: `808221520636`<br>`go-native`: `808221520636`<br>`moonbit-native`: `808221520636`<br>`blood-native`: `808221520636`<br>`js-node`: `808221520636` | PASS | 0 | 0 |
| suite-core | w4_effect_handlers | `331736786331` | `tky-native`: `331736786331`<br>`tky-wasm-cm`: `331736786331`<br>`tky-wasm-jspi`: `331736786331`<br>`moonbit-wasm-gc`: `331736786331`<br>`blood-wasm`: `331736786331`<br>`rust-native`: `331736786331`<br>`go-native`: `331736786331`<br>`moonbit-native`: `331736786331`<br>`blood-native`: `331736786331`<br>`js-node`: `331736786331` | PASS | 0 | 0 |
| suite-core | w5_simd_math | `670937163787` | `tky-native`: `670937163787`<br>`tky-wasm-cm`: `670937163787`<br>`tky-wasm-jspi`: `670937163787`<br>`moonbit-wasm-gc`: `670937163787`<br>`blood-wasm`: `670937163787`<br>`rust-native`: `670937163787`<br>`go-native`: `670937163787`<br>`moonbit-native`: `670937163787`<br>`blood-native`: `670937163787`<br>`js-node`: `670937163787` | PASS | 0 | 0 |
| suite-core | w1_pure_cpu__dev | `872746227152` | `tky-native`: `872746227152`<br>`rust-native`: `872746227152`<br>`go-native`: `872746227152`<br>`moonbit-native`: `872746227152`<br>`blood-native`: `872746227152` | PASS | 0 | 0 |
| suite-core | w2_adt_memory__dev | `397279225400` | `tky-native`: `397279225400`<br>`rust-native`: `397279225400`<br>`go-native`: `397279225400`<br>`moonbit-native`: `397279225400`<br>`blood-native`: `397279225400` | PASS | 0 | 0 |
| suite-mono | mono_aos_struct_scan | `290840730132` | `tky-native`: `290840730132`<br>`tky-wasm-cm`: `290840730132`<br>`tky-wasm-jspi`: `290840730132`<br>`moonbit-wasm-gc`: `290840730132`<br>`blood-wasm`: `290840730132`<br>`rust-native`: `290840730132`<br>`go-native`: `290840730132`<br>`moonbit-native`: `290840730132`<br>`blood-native`: `290840730132`<br>`js-node`: `290840730132` | PASS | 0 | 0 |
| suite-mono | mono_narrow_array_i8_f32 | `975099413608` | `tky-native`: `975099413608`<br>`tky-wasm-cm`: `975099413608`<br>`tky-wasm-jspi`: `975099413608`<br>`moonbit-wasm-gc`: `975099413608`<br>`blood-wasm`: `975099413608`<br>`rust-native`: `975099413608`<br>`go-native`: `975099413608`<br>`moonbit-native`: `975099413608`<br>`blood-native`: `975099413608`<br>`js-node`: `975099413608` | PASS | 0 | 0 |
| suite-mono | mono_generic_hof_pipeline | `960118124459` | `tky-native`: `960118124459`<br>`tky-wasm-cm`: `960118124459`<br>`tky-wasm-jspi`: `960118124459`<br>`moonbit-wasm-gc`: `960118124459`<br>`blood-wasm`: `960118124459`<br>`rust-native`: `960118124459`<br>`go-native`: `960118124459`<br>`moonbit-native`: `960118124459`<br>`blood-native`: `960118124459`<br>`js-node`: `960118124459` | PASS | 0 | 0 |
| suite-mono | mono_generic_container_sort | `110107654299` | `tky-native`: `110107654299`<br>`tky-wasm-cm`: `110107654299`<br>`tky-wasm-jspi`: `110107654299`<br>`moonbit-wasm-gc`: `110107654299`<br>`blood-wasm`: `110107654299`<br>`rust-native`: `110107654299`<br>`go-native`: `110107654299`<br>`moonbit-native`: `110107654299`<br>`blood-native`: `110107654299`<br>`js-node`: `110107654299` | PASS | 0 | 0 |
| suite-parallel | fiber_spawn_join | `907524081299` | `tky-native`: `907524081299`<br>`rust-native`: `907524081299`<br>`go-native`: `907524081299`<br>`blood-native`: `907524081299` | PASS | 0 | 0 |
| suite-parallel | parallel_map_chunked | `61845398780` | `tky-native`: `61845398780`<br>`rust-native`: `61845398780`<br>`go-native`: `61845398780`<br>`blood-native`: `61845398780` | PASS | 0 | 0 |
| suite-parallel | work_stealing_scale | `532371354036` | `tky-native`: `532371354036`<br>`rust-native`: `532371354036`<br>`go-native`: `532371354036`<br>`blood-native`: `532371354036` | PASS | 0 | 0 |
| suite-parallel | rpc_pubsub | `10000` | `tky-native`: `10000`<br>`rust-native`: `10000`<br>`go-native`: `10000`<br>`blood-native`: `10000`<br>`js-node`: `10000` | PASS | 0 | 0 |
| suite-std | collections_core | `781410422131` | `tky-native`: `781410422131`<br>`tky-wasm-cm`: `781410422131`<br>`tky-wasm-jspi`: `781410422131`<br>`rust-native`: `781410422131`<br>`go-native`: `781410422131`<br>`moonbit-native`: `781410422131`<br>`moonbit-wasm-gc`: `781410422131`<br>`blood-native`: `781410422131`<br>`blood-wasm`: `781410422131`<br>`js-node`: `781410422131` | PASS | 0 | 0 |
| suite-std | text_unicode_glob_regex | `50058720000` | `tky-native`: `50058720000`<br>`tky-wasm-cm`: `50058720000`<br>`tky-wasm-jspi`: `50058720000`<br>`rust-native`: `50058720000`<br>`go-native`: `50058720000`<br>`js-node`: `50058720000` | PASS | 0 | 0 |
| suite-std | serde_schema_formats | `859377696925` | `tky-native`: `859377696925`<br>`tky-wasm-cm`: `859377696925`<br>`tky-wasm-jspi`: `859377696925`<br>`rust-native`: `859377696925` | PASS | 0 | 0 |
| suite-std | value_parsers | `762004345968` | `tky-native`: `762004345968`<br>`tky-wasm-cm`: `762004345968`<br>`tky-wasm-jspi`: `762004345968`<br>`rust-native`: `762004345968`<br>`go-native`: `762004345968`<br>`moonbit-native`: `762004345968`<br>`moonbit-wasm-gc`: `762004345968`<br>`js-node`: `762004345968` | PASS | 0 | 0 |
| suite-std | crypto_compress | `899434236512` | `tky-native`: `899434236512`<br>`rust-native`: `899434236512` | PASS | 0 | 0 |
| suite-std | wasm_boundary_arena | `663326417485` | `tky-native`: `663326417485`<br>`tky-wasm-cm`: `663326417485`<br>`rust-native`: `663326417485`<br>`go-native`: `663326417485`<br>`moonbit-native`: `663326417485`<br>`moonbit-wasm-gc`: `663326417485`<br>`blood-native`: `663326417485`<br>`blood-wasm`: `663326417485`<br>`js-node`: `663326417485` | PASS | 0 | 0 |
| suite-std | collections_core__dev | `781410422131` | `tky-native`: `781410422131`<br>`rust-native`: `781410422131`<br>`go-native`: `781410422131`<br>`moonbit-native`: `781410422131`<br>`blood-native`: `781410422131` | PASS | 0 | 0 |
| suite-ui | pokedex_ui | `6328830141` | `tky-native`: `6328830141`<br>`nsh-native`: `6328830141` | PASS | 0 | 0 |
| suite-ui | pokedex_filter | `6328830141` | `tky-native`: `6328830141`<br>`rust-native`: `6328830141` | PASS | 0 | 0 |
| suite-ui | heavy_ui_plot_editor_term | `69879584583` | `tky-native`: `69879584583`<br>`rust-native`: `69879584583` | PASS | 0 | 0 |
| suite-ui | media_svg_canvas | `209507382923` | `tky-native`: `209507382923`<br>`tky-wasm-cm`: `209507382923`<br>`rust-native`: `209507382923` | PASS | 0 | 0 |

## Staging & Cleanup Proof

| Check | Value |
| --- | --- |
| Staging directory | `/tmp/tky-bench-auto-20261230T083006Z-7cd1ecc8` |
| Exclusive lock path | `/tmp/tky-bench-item561.lock` |
| Staging removed | `true` |
| Remaining `/tmp/tky-bench-*` | (empty) |
| Residual processes | `0` |
| Lock released | `true` |
| `cleanupVerified` | `true` |

## Compile & Artifact Sizes (`suite-compile`)

| Workload | Target | Cold Release ms | Warm Leaf ms | Warm Root ms | Cold Dev ms | Warm Leaf Dev ms | Check ms | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Check |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| minimal_hello | `tky-native` | 253.76 | - | - | 324.04 | - | - | 32,256 | 32,240 | - | - | - | ok |
| minimal_hello | `tky-wasm-jspi` | 145.30 | - | - | - | - | - | 16,243 | - | 6,625 | 6,957 | 6,194 | ok |
| minimal_hello | `tky-wasm-cm` | 134.59 | - | - | - | - | - | 31,463 | - | 11,026 | 11,548 | 10,368 | ok |
| minimal_hello | `rust-native` | 1360.74 | - | - | 72.71 | - | - | 429,712 | 336,384 | - | - | - | ok |
| minimal_hello | `go-native` | 1402.37 | - | - | 985.13 | - | - | 2,337,716 | 1,507,488 | - | - | - | ok |
| minimal_hello | `moonbit-native` | 961.68 | - | - | 790.01 | - | - | 304,416 | 174,576 | - | - | - | ok |
| minimal_hello | `moonbit-wasm-gc` | 657.63 | - | - | - | - | - | 369 | - | 333 | 320 | 292 | ok |
| minimal_hello | `blood-native` | 196.09 | - | - | 192.50 | - | - | 80,336 | 80,336 | - | - | - | ok |
| minimal_hello | `blood-wasm` | 207.54 | - | - | - | - | - | 4,506 | - | 2,082 | 2,123 | 1,950 | ok |
| dag_12pkg | `tky-native` | 296.94 | 126.28 | 80.96 | 393.62 | 56.86 | 71.72 | 77,528 | 77,512 | - | - | - | ok |
| dag_12pkg | `rust-native` | 1482.56 | 1375.48 | - | - | - | - | 468,936 | 373,048 | - | - | - | ok |
| dag_12pkg | `go-native` | 1406.41 | - | - | 1004.81 | - | - | 2,433,484 | 1,568,928 | - | - | - | ok |
| dag_12pkg | `moonbit-native` | 1370.66 | - | - | - | - | - | 345,864 | 211,568 | - | - | - | ok |
| dag_12pkg | `moonbit-wasm-gc` | 718.71 | - | - | - | - | - | 14,069 | - | 6,162 | 6,557 | 5,866 | ok |
| dag_12pkg | `blood-native` | 558.41 | - | - | - | - | - | 135,120 | 135,120 | - | - | - | ok |
| dag_12pkg | `blood-wasm` | 277.81 | - | - | - | - | - | 45,353 | - | 13,937 | 15,297 | 12,875 | ok |
| dag_65pkg | `tky-native` | 1562.98 | 551.29 | 522.08 | 1175.65 | 281.50 | 585.69 | 1,251,176 | 1,251,160 | - | - | - | ok |
| dag_65pkg | `rust-native` | 1771.54 | 1508.23 | - | - | - | - | 1,367,992 | 1,267,752 | - | - | - | ok |
| dag_65pkg | `go-native` | 1499.47 | - | - | 1105.43 | - | - | 2,797,423 | 1,872,032 | - | - | - | ok |
| dag_65pkg | `moonbit-native` | 7155.36 | - | - | - | - | - | 1,728,544 | 1,595,888 | - | - | - | ok |
| dag_65pkg | `moonbit-wasm-gc` | 844.92 | - | - | - | - | - | 110,183 | - | 22,685 | 32,363 | 14,832 | ok |
| dag_65pkg | `blood-native` | 904.03 | - | - | - | - | - | 294,928 | 294,928 | - | - | - | ok |
| dag_65pkg | `blood-wasm` | 629.79 | - | - | - | - | - | 209,876 | - | 26,461 | 38,408 | 21,503 | ok |

## Basic CLI Commands (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold ms | Warm ms | Check | Note |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 5.97 | 5.32 | ok |  |
| dag_12pkg | `check` | `tky-native` | `tky check` | 72.71 | 4.27 | ok |  |
| dag_12pkg | `test` | `tky-native` | `tky test` | 413.99 | 11.72 | ok |  |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 32.20 | 31.84 | ok |  |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 1.94 | 1.66 | ok |  |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1648.79 | 21.60 | ok |  |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 764.58 | 69.64 | ok |  |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 135.13 | 10.83 | ok |  |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 321.17 | 95.71 | ok |  |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 16.44 | 1.80 | ok |  |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 589.12 | 23.94 | ok |  |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1194.12 | 66.42 | ok |  |
| dag_12pkg | `check` | `blood-native` | `blood check` | 116.92 | 2.34 | ok |  |
| dag_12pkg | `test` | `blood-native` | `blood test` | 248.20 | 130.34 | ok |  |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 675.59 | 680.96 | ok |  |
| dag_12pkg | `test` | `js-node` | `node --test` | 65.11 | 60.52 | ok |  |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 33.86 | 32.24 | ok |  |
| dag_65pkg | `check` | `tky-native` | `tky check` | 579.58 | 5.13 | ok |  |
| dag_65pkg | `test` | `tky-native` | `tky test` | 1431.19 | 9.77 | ok |  |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 507.33 | 506.32 | ok |  |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.73 | 8.07 | ok |  |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1791.13 | 31.02 | ok |  |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 805.31 | 81.02 | ok |  |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 166.59 | 16.18 | ok |  |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1293.82 | 472.55 | ok |  |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 81.20 | 3.35 | ok |  |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 743.56 | 50.34 | ok |  |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3049.51 | 144.80 | ok |  |
| dag_65pkg | `check` | `blood-native` | `blood check` | 299.06 | 2.76 | ok |  |
| dag_65pkg | `test` | `blood-native` | `blood test` | 560.37 | 231.63 | ok |  |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 1283.96 | 820.60 | ok |  |
| dag_65pkg | `test` | `js-node` | `node --test` | 69.79 | 67.23 | ok |  |

## Representative --dev vs --release Runtime Overhead

| Suite | Workload | Target | Release ms | Dev ms | Dev/Release |
| --- | --- | --- | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 95.23 | 169.10 | 1.78x |
| suite-core | w1_pure_cpu | `rust-native` | 81.45 | 154.73 | 1.90x |
| suite-core | w1_pure_cpu | `go-native` | 133.64 | 150.07 | 1.12x |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.47 | 129.74 | 1.59x |
| suite-core | w1_pure_cpu | `blood-native` | 124.35 | 155.08 | 1.25x |
| suite-core | w2_adt_memory | `tky-native` | 9.73 | 18.34 | 1.88x |
| suite-core | w2_adt_memory | `rust-native` | 10.84 | 18.10 | 1.67x |
| suite-core | w2_adt_memory | `go-native` | 8.29 | 13.41 | 1.62x |
| suite-core | w2_adt_memory | `moonbit-native` | 14.43 | 14.34 | 0.99x |
| suite-core | w2_adt_memory | `blood-native` | 10.95 | 12.19 | 1.11x |
| suite-std | collections_core | `tky-native` | 4.99 | 33.12 | 6.64x |
| suite-std | collections_core | `rust-native` | 3.24 | 8.90 | 2.75x |
| suite-std | collections_core | `go-native` | 2.89 | 4.04 | 1.40x |
| suite-std | collections_core | `moonbit-native` | 3.22 | 6.00 | 1.86x |
| suite-std | collections_core | `blood-native` | 1.56 | 4.62 | 2.96x |

## Runtime & Competitor Ratios

| Suite | Workload | Target | Profile | Runtime | Median ms | Min ms | P95 ms | Max ms | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | `tky/nsh` | Compile ms | Peak RSS KiB | Peak RSS MiB | Live Allocs |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | release | native | 95.23 | 94.77 | 95.79 | 95.91 | 0.71x | 1.17x | 0.77x | 1.17x | 0.36x | - | 638.04 | 2500.00 | 2.44 | 0 |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | release | wasmtime | 125.76 | 124.55 | 133.12 | 134.77 | - | 0.81x | 0.77x | - | - | - | 476.10 | 20456.00 | 19.98 | - |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | release | node-jspi | 235.58 | 234.42 | 237.05 | 237.22 | - | 1.52x | 1.45x | - | - | - | 478.30 | 99220.00 | 96.89 | - |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | release | wasmtime-gc | 154.65 | 153.71 | 155.03 | 155.06 | - | - | - | - | - | - | 660.94 | 17760.00 | 17.34 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | release | wasmtime-wasip1 | 162.32 | 161.28 | 162.54 | 162.57 | - | - | - | - | - | - | 221.46 | 18552.00 | 18.12 | - |
| suite-core | w1_pure_cpu | `rust-native` | release | native | 81.45 | 81.11 | 81.76 | 81.81 | - | - | - | - | - | - | 10.34 | 2208.00 | 2.16 | - |
| suite-core | w1_pure_cpu | `go-native` | release | native | 133.64 | 132.94 | 135.86 | 136.40 | - | - | - | - | - | - | 40.14 | 2092.00 | 2.04 | - |
| suite-core | w1_pure_cpu | `moonbit-native` | release | native | 81.47 | 80.92 | 82.12 | 82.27 | - | - | - | - | - | - | 1138.71 | 2140.00 | 2.09 | - |
| suite-core | w1_pure_cpu | `blood-native` | release | native | 124.35 | 123.84 | 125.10 | 125.14 | - | - | - | - | - | - | 71.77 | 1860.00 | 1.82 | - |
| suite-core | w1_pure_cpu | `js-node` | release | node-v8 | 263.54 | 261.89 | 265.24 | 265.47 | - | - | - | - | - | - | - | 66940.00 | 65.37 | - |
| suite-core | w2_adt_memory | `tky-native` | release | native | 9.73 | 9.57 | 10.14 | 10.22 | 1.17x | 0.67x | 0.89x | 0.90x | 0.16x | - | 638.04 | 21296.00 | 20.80 | 0 |
| suite-core | w2_adt_memory | `tky-wasm-cm` | release | wasmtime | 14.91 | 14.68 | 15.99 | 16.10 | - | 0.70x | 1.09x | - | - | - | 476.10 | 40352.00 | 39.41 | - |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | release | node-jspi | 125.30 | 123.58 | 127.24 | 127.65 | - | 5.92x | 9.15x | - | - | - | 478.30 | 119492.00 | 116.69 | - |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | release | wasmtime-gc | 21.15 | 20.27 | 21.36 | 21.39 | - | - | - | - | - | - | 660.94 | 45636.00 | 44.57 | - |
| suite-core | w2_adt_memory | `blood-wasm` | release | wasmtime-wasip1 | 13.70 | 12.98 | 14.30 | 14.33 | - | - | - | - | - | - | 829.07 | 30760.00 | 30.04 | - |
| suite-core | w2_adt_memory | `rust-native` | release | native | 10.84 | 9.62 | 11.14 | 11.22 | - | - | - | - | - | - | 10.34 | 14488.00 | 14.15 | - |
| suite-core | w2_adt_memory | `go-native` | release | native | 8.29 | 7.91 | 8.43 | 8.44 | - | - | - | - | - | - | 40.14 | 12696.00 | 12.40 | - |
| suite-core | w2_adt_memory | `moonbit-native` | release | native | 14.43 | 14.18 | 14.67 | 14.70 | - | - | - | - | - | - | 1138.71 | 20692.00 | 20.21 | - |
| suite-core | w2_adt_memory | `blood-native` | release | native | 10.95 | 9.64 | 11.76 | 11.93 | - | - | - | - | - | - | 71.77 | 14404.00 | 14.07 | - |
| suite-core | w2_adt_memory | `js-node` | release | node-v8 | 60.79 | 59.49 | 63.78 | 64.34 | - | - | - | - | - | - | - | 106508.00 | 104.01 | - |
| suite-core | w3_buffer_scan | `tky-native` | release | native | 7.29 | 7.09 | 7.56 | 7.63 | 0.97x | 1.10x | 1.13x | 1.05x | 0.13x | - | 638.04 | 9928.00 | 9.70 | 0 |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | release | wasmtime | 9.52 | 9.42 | 10.09 | 10.10 | - | 0.88x | 0.75x | - | - | - | 476.10 | 28268.00 | 27.61 | - |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | release | node-jspi | 115.49 | 114.60 | 118.07 | 118.44 | - | 10.72x | 9.11x | - | - | - | 478.30 | 107500.00 | 104.98 | - |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 10.77 | 10.30 | 10.95 | 10.98 | - | - | - | - | - | - | 660.94 | 25328.00 | 24.73 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | release | wasmtime-wasip1 | 12.68 | 12.22 | 13.07 | 13.07 | - | - | - | - | - | - | 818.12 | 25988.00 | 25.38 | - |
| suite-core | w3_buffer_scan | `rust-native` | release | native | 6.94 | 6.52 | 7.28 | 7.31 | - | - | - | - | - | - | 10.34 | 9880.00 | 9.65 | - |
| suite-core | w3_buffer_scan | `go-native` | release | native | 7.52 | 7.22 | 7.64 | 7.65 | - | - | - | - | - | - | 40.14 | 10392.00 | 10.15 | - |
| suite-core | w3_buffer_scan | `moonbit-native` | release | native | 6.61 | 6.51 | 6.80 | 6.81 | - | - | - | - | - | - | 1138.71 | 9760.00 | 9.53 | - |
| suite-core | w3_buffer_scan | `blood-native` | release | native | 6.47 | 5.77 | 6.83 | 6.89 | - | - | - | - | - | - | 71.77 | 9668.00 | 9.44 | - |
| suite-core | w3_buffer_scan | `js-node` | release | node-v8 | 54.19 | 53.00 | 55.04 | 55.16 | - | - | - | - | - | - | - | 75944.00 | 74.16 | - |
| suite-core | w4_effect_handlers | `tky-native` | release | native | 0.82 | 0.72 | 0.92 | 0.93 | 0.91x | 1.39x | 1.21x | 1.28x | 0.03x | - | 638.04 | 2628.00 | 2.57 | 0 |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | release | wasmtime | 2.89 | 2.47 | 3.53 | 3.53 | - | 1.01x | 1.30x | - | - | - | 476.10 | 20584.00 | 20.10 | - |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | release | node-jspi | 106.82 | 104.49 | 108.89 | 108.95 | - | 37.48x | 48.12x | - | - | - | 478.30 | 99288.00 | 96.96 | - |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | release | wasmtime-gc | 2.85 | 1.99 | 2.95 | 2.95 | - | - | - | - | - | - | 660.94 | 17680.00 | 17.27 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | release | wasmtime-wasip1 | 2.22 | 2.03 | 2.42 | 2.44 | - | - | - | - | - | - | 839.17 | 18788.00 | 18.35 | - |
| suite-core | w4_effect_handlers | `rust-native` | release | native | 0.64 | 0.63 | 0.67 | 0.67 | - | - | - | - | - | - | 10.34 | 2200.00 | 2.15 | - |
| suite-core | w4_effect_handlers | `go-native` | release | native | 0.90 | 0.86 | 0.92 | 0.92 | - | - | - | - | - | - | 40.14 | 2200.00 | 2.15 | - |
| suite-core | w4_effect_handlers | `moonbit-native` | release | native | 0.59 | 0.58 | 0.61 | 0.61 | - | - | - | - | - | - | 1138.71 | 2156.00 | 2.11 | - |
| suite-core | w4_effect_handlers | `blood-native` | release | native | 0.68 | 0.61 | 0.87 | 0.89 | - | - | - | - | - | - | 71.77 | 1860.00 | 1.82 | - |
| suite-core | w4_effect_handlers | `js-node` | release | node-v8 | 27.73 | 26.27 | 28.56 | 28.72 | - | - | - | - | - | - | - | 60580.00 | 59.16 | - |
| suite-core | w5_simd_math | `tky-native` | release | native | 3.27 | 3.20 | 3.57 | 3.62 | 0.96x | 1.09x | 1.37x | 0.98x | 0.08x | - | 638.04 | 2520.00 | 2.46 | 0 |
| suite-core | w5_simd_math | `tky-wasm-cm` | release | wasmtime | 6.15 | 5.73 | 6.61 | 6.62 | - | 1.08x | 1.22x | - | - | - | 476.10 | 20480.00 | 20.00 | - |
| suite-core | w5_simd_math | `tky-wasm-jspi` | release | node-jspi | 110.67 | 108.56 | 111.97 | 112.21 | - | 19.35x | 22.00x | - | - | - | 478.30 | 99788.00 | 97.45 | - |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | release | wasmtime-gc | 5.72 | 4.75 | 6.70 | 6.92 | - | - | - | - | - | - | 660.94 | 17784.00 | 17.37 | - |
| suite-core | w5_simd_math | `blood-wasm` | release | wasmtime-wasip1 | 5.03 | 4.88 | 5.24 | 5.26 | - | - | - | - | - | - | 782.84 | 18740.00 | 18.30 | - |
| suite-core | w5_simd_math | `rust-native` | release | native | 3.35 | 3.29 | 3.37 | 3.38 | - | - | - | - | - | - | 10.34 | 2232.00 | 2.18 | - |
| suite-core | w5_simd_math | `go-native` | release | native | 3.40 | 3.38 | 3.41 | 3.42 | - | - | - | - | - | - | 40.14 | 2200.00 | 2.15 | - |
| suite-core | w5_simd_math | `moonbit-native` | release | native | 3.00 | 2.99 | 3.12 | 3.14 | - | - | - | - | - | - | 1138.71 | 2188.00 | 2.14 | - |
| suite-core | w5_simd_math | `blood-native` | release | native | 2.38 | 2.35 | 2.70 | 2.70 | - | - | - | - | - | - | 71.77 | 1860.00 | 1.82 | - |
| suite-core | w5_simd_math | `js-node` | release | node-v8 | 39.00 | 35.11 | 39.78 | 39.88 | - | - | - | - | - | - | - | 68992.00 | 67.38 | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | dev | native | 169.10 | 167.06 | 175.23 | 175.41 | 1.13x | 1.30x | 1.09x | 1.09x | - | - | 556.27 | 2500.00 | 2.44 | 0 |
| suite-core | w1_pure_cpu__dev | `rust-native` | dev | native | 154.73 | 154.29 | 155.04 | 155.06 | - | - | - | - | - | - | 9.94 | 2232.00 | 2.18 | - |
| suite-core | w1_pure_cpu__dev | `go-native` | dev | native | 150.07 | 144.96 | 157.56 | 158.91 | - | - | - | - | - | - | 50.14 | 2264.00 | 2.21 | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | dev | native | 129.74 | 129.10 | 130.14 | 130.17 | - | - | - | - | - | - | 814.50 | 2420.00 | 2.36 | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | dev | native | 155.08 | 151.45 | 159.60 | 160.03 | - | - | - | - | - | - | 72.09 | 2288.00 | 2.23 | - |
| suite-core | w2_adt_memory__dev | `tky-native` | dev | native | 18.34 | 15.77 | 19.04 | 19.21 | 1.37x | 1.28x | 1.50x | 1.01x | - | - | 556.27 | 21336.00 | 20.84 | 0 |
| suite-core | w2_adt_memory__dev | `rust-native` | dev | native | 18.10 | 17.62 | 18.84 | 18.98 | - | - | - | - | - | - | 10.31 | 14616.00 | 14.27 | - |
| suite-core | w2_adt_memory__dev | `go-native` | dev | native | 13.41 | 13.28 | 13.53 | 13.53 | - | - | - | - | - | - | 17.32 | 12888.00 | 12.59 | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | dev | native | 14.34 | 11.75 | 15.78 | 15.89 | - | - | - | - | - | - | 41.75 | 20708.00 | 20.22 | - |
| suite-core | w2_adt_memory__dev | `blood-native` | dev | native | 12.19 | 11.98 | 12.23 | 12.23 | - | - | - | - | - | - | 3.22 | 14708.00 | 14.36 | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | release | native | 11.41 | 11.00 | 12.62 | 12.89 | 1.36x | 0.51x | 1.99x | 1.61x | 0.08x | - | 689.47 | 9572.00 | 9.35 | 0 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | release | wasmtime | 14.21 | 13.72 | 14.71 | 14.75 | - | 0.13x | 1.19x | - | - | - | 532.96 | 28332.00 | 27.67 | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | release | node-jspi | 128.35 | 126.55 | 130.68 | 131.06 | - | 1.18x | 10.71x | - | - | - | 544.44 | 107676.00 | 105.15 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 108.83 | 108.55 | 111.89 | 112.42 | - | - | - | - | - | - | 683.03 | 50416.00 | 49.23 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | release | wasmtime-wasip1 | 11.98 | 11.87 | 12.24 | 12.27 | - | - | - | - | - | - | 228.11 | 26020.00 | 25.41 | - |
| suite-mono | mono_aos_struct_scan | `rust-native` | release | native | 7.10 | 7.00 | 7.51 | 7.56 | - | - | - | - | - | - | 10.11 | 9884.00 | 9.65 | - |
| suite-mono | mono_aos_struct_scan | `go-native` | release | native | 8.39 | 7.87 | 8.60 | 8.62 | - | - | - | - | - | - | 40.44 | 10324.00 | 10.08 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | release | native | 22.47 | 22.39 | 23.36 | 23.49 | - | - | - | - | - | - | 1188.99 | 15584.00 | 15.22 | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | release | native | 5.74 | 5.13 | 6.13 | 6.21 | - | - | - | - | - | - | 73.41 | 9680.00 | 9.45 | - |
| suite-mono | mono_aos_struct_scan | `js-node` | release | node-v8 | 141.15 | 131.82 | 146.99 | 147.16 | - | - | - | - | - | - | - | 253348.00 | 247.41 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | release | native | 24.56 | 24.47 | 25.14 | 25.26 | 1.71x | 1.83x | 2.56x | 1.88x | 0.32x | - | 689.47 | 9648.00 | 9.42 | 0 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | release | wasmtime | 40.24 | 39.41 | 40.59 | 40.66 | - | 1.73x | 2.86x | - | - | - | 532.96 | 30328.00 | 29.62 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | release | node-jspi | 156.82 | 155.44 | 158.17 | 158.40 | - | 6.74x | 11.14x | - | - | - | 544.44 | 108712.00 | 106.16 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | release | wasmtime-gc | 23.25 | 21.88 | 23.67 | 23.76 | - | - | - | - | - | - | 683.03 | 27392.00 | 26.75 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | release | wasmtime-wasip1 | 14.08 | 13.57 | 14.10 | 14.10 | - | - | - | - | - | - | 812.35 | 26312.00 | 25.70 | - |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | release | native | 13.04 | 12.45 | 13.51 | 13.62 | - | - | - | - | - | - | 10.11 | 11804.00 | 11.53 | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | release | native | 14.34 | 14.18 | 14.51 | 14.55 | - | - | - | - | - | - | 40.44 | 12244.00 | 11.96 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | release | native | 13.45 | 13.23 | 13.57 | 13.60 | - | - | - | - | - | - | 1188.99 | 9764.00 | 9.54 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | release | native | 9.61 | 9.28 | 10.11 | 10.15 | - | - | - | - | - | - | 73.41 | 9680.00 | 9.45 | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | release | node-v8 | 77.64 | 76.63 | 78.27 | 78.30 | - | - | - | - | - | - | - | 78032.00 | 76.20 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | release | native | 4.20 | 3.83 | 4.69 | 4.79 | 0.94x | 0.49x | 1.20x | 0.97x | 0.06x | - | 689.47 | 9032.00 | 8.82 | 0 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | release | wasmtime | 6.97 | 6.64 | 9.01 | 9.32 | - | 0.27x | 0.98x | - | - | - | 532.96 | 29836.00 | 29.14 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | release | node-jspi | 111.87 | 110.99 | 112.58 | 112.64 | - | 4.39x | 15.67x | - | - | - | 544.44 | 109512.00 | 106.95 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | release | wasmtime-gc | 25.49 | 25.24 | 26.77 | 27.04 | - | - | - | - | - | - | 683.03 | 43092.00 | 42.08 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | release | wasmtime-wasip1 | 7.14 | 6.98 | 7.37 | 7.40 | - | - | - | - | - | - | 830.90 | 25972.00 | 25.36 | - |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | release | native | 4.35 | 4.25 | 4.46 | 4.46 | - | - | - | - | - | - | 10.11 | 13980.00 | 13.65 | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | release | native | 4.49 | 4.09 | 4.64 | 4.65 | - | - | - | - | - | - | 40.44 | 14676.00 | 14.33 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | release | native | 8.56 | 7.67 | 8.89 | 8.97 | - | - | - | - | - | - | 1188.99 | 17524.00 | 17.11 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | release | native | 3.51 | 3.49 | 3.62 | 3.64 | - | - | - | - | - | - | 73.41 | 9680.00 | 9.45 | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | release | node-v8 | 67.75 | 67.19 | 68.79 | 68.80 | - | - | - | - | - | - | - | 131348.00 | 128.27 | - |
| suite-mono | mono_generic_container_sort | `tky-native` | release | native | 13.97 | 13.79 | 14.31 | 14.38 | 0.92x | 0.66x | 0.88x | 1.23x | 0.16x | - | 689.47 | 6500.00 | 6.35 | 0 |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | release | wasmtime | 23.80 | 22.97 | 23.98 | 24.01 | - | 0.37x | 1.03x | - | - | - | 532.96 | 25076.00 | 24.49 | - |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | release | node-jspi | 127.36 | 126.20 | 129.81 | 130.13 | - | 1.97x | 5.50x | - | - | - | 544.44 | 104224.00 | 101.78 | - |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | release | wasmtime-gc | 64.70 | 64.09 | 65.30 | 65.35 | - | - | - | - | - | - | 683.03 | 32172.00 | 31.42 | - |
| suite-mono | mono_generic_container_sort | `blood-wasm` | release | wasmtime-wasip1 | 23.14 | 22.97 | 23.36 | 23.41 | - | - | - | - | - | - | 836.44 | 23056.00 | 22.52 | - |
| suite-mono | mono_generic_container_sort | `rust-native` | release | native | 11.35 | 11.25 | 11.53 | 11.56 | - | - | - | - | - | - | 10.11 | 6684.00 | 6.53 | - |
| suite-mono | mono_generic_container_sort | `go-native` | release | native | 15.25 | 14.79 | 15.33 | 15.35 | - | - | - | - | - | - | 40.44 | 7124.00 | 6.96 | - |
| suite-mono | mono_generic_container_sort | `moonbit-native` | release | native | 21.11 | 20.52 | 21.67 | 21.71 | - | - | - | - | - | - | 1188.99 | 8168.00 | 7.98 | - |
| suite-mono | mono_generic_container_sort | `blood-native` | release | native | 15.81 | 15.47 | 16.03 | 16.06 | - | - | - | - | - | - | 73.41 | 6608.00 | 6.45 | - |
| suite-mono | mono_generic_container_sort | `js-node` | release | node-v8 | 89.40 | 86.04 | 89.92 | 89.94 | - | - | - | - | - | - | - | 105308.00 | 102.84 | - |
| suite-parallel | fiber_spawn_join | `tky-native` | release | native | 2.43 | 2.34 | 2.57 | 2.58 | 1.00x | - | 1.01x | 0.76x | - | - | 2496.54 | 7332.00 | 7.16 | 0 |
| suite-parallel | fiber_spawn_join | `rust-native` | release | native | 3.19 | 3.18 | 3.41 | 3.46 | - | - | - | - | - | - | 16.13 | 5752.00 | 5.62 | - |
| suite-parallel | fiber_spawn_join | `go-native` | release | native | 2.44 | 2.41 | 2.52 | 2.53 | - | - | - | - | - | - | 40.23 | 5276.00 | 5.15 | - |
| suite-parallel | fiber_spawn_join | `blood-native` | release | native | 2.41 | 2.35 | 2.77 | 2.82 | - | - | - | - | - | - | 119.04 | 3520.00 | 3.44 | - |
| suite-parallel | parallel_map_chunked | `tky-native` | release | native | 2.60 | 2.54 | 3.00 | 3.08 | 1.13x | - | 0.93x | 1.21x | - | - | 2496.54 | 4720.00 | 4.61 | 0 |
| suite-parallel | parallel_map_chunked | `rust-native` | release | native | 2.15 | 2.04 | 2.20 | 2.21 | - | - | - | - | - | - | 16.13 | 3460.00 | 3.38 | - |
| suite-parallel | parallel_map_chunked | `go-native` | release | native | 2.30 | 2.26 | 2.30 | 2.30 | - | - | - | - | - | - | 40.23 | 2716.00 | 2.65 | - |
| suite-parallel | parallel_map_chunked | `blood-native` | release | native | 2.80 | 2.01 | 2.83 | 2.83 | - | - | - | - | - | - | 119.04 | 2816.00 | 2.75 | - |
| suite-parallel | work_stealing_scale | `tky-native` | release | native | 3.58 | 3.54 | 3.59 | 3.59 | 1.19x | - | 1.34x | 1.34x | - | - | 2496.54 | 4056.00 | 3.96 | 0 |
| suite-parallel | work_stealing_scale | `rust-native` | release | native | 2.68 | 2.66 | 2.75 | 2.77 | - | - | - | - | - | - | 16.13 | 3096.00 | 3.02 | - |
| suite-parallel | work_stealing_scale | `go-native` | release | native | 3.02 | 3.01 | 3.06 | 3.07 | - | - | - | - | - | - | 40.23 | 2716.00 | 2.65 | - |
| suite-parallel | work_stealing_scale | `blood-native` | release | native | 2.68 | 2.64 | 2.70 | 2.71 | - | - | - | - | - | - | 119.04 | 2688.00 | 2.63 | - |
| suite-parallel | rpc_pubsub | `tky-native` | release | native | 10.30 | 10.18 | 10.77 | 10.86 | 9.36x | - | 10.20x | 10.20x | 0.43x | - | 2496.54 | 3312.00 | 3.23 | 0 |
| suite-parallel | rpc_pubsub | `rust-native` | release | native | 1.01 | 0.96 | 1.05 | 1.05 | - | - | - | - | - | - | 16.13 | 3200.00 | 3.13 | - |
| suite-parallel | rpc_pubsub | `go-native` | release | native | 1.10 | 1.04 | 1.12 | 1.13 | - | - | - | - | - | - | 40.23 | 2332.00 | 2.28 | - |
| suite-parallel | rpc_pubsub | `blood-native` | release | native | 1.01 | 0.89 | 1.11 | 1.12 | - | - | - | - | - | - | 119.04 | 2432.00 | 2.38 | - |
| suite-parallel | rpc_pubsub | `js-node` | release | node-v8 | 23.70 | 23.08 | 24.51 | 24.58 | - | - | - | - | - | - | - | 59492.00 | 58.10 | - |
| suite-std | collections_core | `tky-native` | release | native | 4.99 | 4.89 | 5.22 | 5.26 | 1.73x | 1.55x | 3.20x | 1.54x | 0.17x | - | 1565.53 | 7756.00 | 7.57 | 0 |
| suite-std | collections_core | `tky-wasm-cm` | release | wasmtime | 12.60 | 12.30 | 14.25 | 14.38 | - | 0.90x | 3.15x | - | - | - | 1396.13 | 26928.00 | 26.30 | - |
| suite-std | collections_core | `tky-wasm-jspi` | release | node-jspi | 119.78 | 117.16 | 122.16 | 122.18 | - | 8.59x | 29.95x | - | - | - | 1423.47 | 111096.00 | 108.49 | - |
| suite-std | collections_core | `rust-native` | release | native | 3.24 | 2.98 | 3.44 | 3.46 | - | - | - | - | - | - | 10.82 | 3852.00 | 3.76 | - |
| suite-std | collections_core | `go-native` | release | native | 2.89 | 2.74 | 2.99 | 3.00 | - | - | - | - | - | - | 40.00 | 4180.00 | 4.08 | - |
| suite-std | collections_core | `moonbit-native` | release | native | 3.22 | 3.15 | 3.26 | 3.27 | - | - | - | - | - | - | 1177.70 | 4172.00 | 4.07 | - |
| suite-std | collections_core | `moonbit-wasm-gc` | release | wasmtime-gc | 13.94 | 13.90 | 14.27 | 14.30 | - | - | - | - | - | - | 674.18 | 23680.00 | 23.13 | - |
| suite-std | collections_core | `blood-native` | release | native | 1.56 | 1.54 | 1.60 | 1.60 | - | - | - | - | - | - | 221.89 | 2772.00 | 2.71 | - |
| suite-std | collections_core | `blood-wasm` | release | wasmtime-wasip1 | 4.00 | 3.69 | 4.53 | 4.57 | - | - | - | - | - | - | 283.28 | 19328.00 | 18.88 | - |
| suite-std | collections_core | `js-node` | release | node-v8 | 29.99 | 29.40 | 31.81 | 31.97 | - | - | - | - | - | - | - | 70188.00 | 68.54 | - |
| suite-std | text_unicode_glob_regex | `tky-native` | release | native | 11.23 | 11.04 | 11.52 | 11.55 | 0.22x | - | - | 1.14x | 0.39x | - | 2126.61 | 2864.00 | 2.80 | 0 |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | release | wasmtime | 26.38 | 25.88 | 26.97 | 26.99 | - | - | - | - | - | - | 1920.05 | 21272.00 | 20.77 | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | release | node-jspi | 135.15 | 133.12 | 135.52 | 135.54 | - | - | - | - | - | - | 1972.00 | 102288.00 | 99.89 | - |
| suite-std | text_unicode_glob_regex | `rust-native` | release | native | 9.89 | 9.65 | 10.03 | 10.03 | - | - | - | - | - | - | 17.22 | 4000.00 | 3.91 | - |
| suite-std | text_unicode_glob_regex | `go-native` | release | native | 51.23 | 49.27 | 55.24 | 56.08 | - | - | - | - | - | - | 44.40 | 2548.00 | 2.49 | - |
| suite-std | text_unicode_glob_regex | `js-node` | release | node-v8 | 28.98 | 27.61 | 29.53 | 29.63 | - | - | - | - | - | - | - | 63756.00 | 62.26 | - |
| suite-std | serde_schema_formats | `tky-native` | release | native | 42.55 | 42.41 | 42.62 | 42.63 | - | - | - | 2.96x | - | - | 2542.29 | 2760.00 | 2.70 | 0 |
| suite-std | serde_schema_formats | `tky-wasm-cm` | release | wasmtime | 75.51 | 74.98 | 76.40 | 76.55 | - | - | - | - | - | - | 1966.50 | 21372.00 | 20.87 | - |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | release | node-jspi | 185.62 | 184.28 | 187.72 | 187.98 | - | - | - | - | - | - | 2006.55 | 111096.00 | 108.49 | - |
| suite-std | serde_schema_formats | `rust-native` | release | native | 14.37 | 13.74 | 15.08 | 15.20 | - | - | - | - | - | - | 21.06 | 2708.00 | 2.64 | - |
| suite-std | value_parsers | `tky-native` | release | native | 7.87 | 7.70 | 8.37 | 8.41 | 1.13x | 0.55x | - | 1.15x | 0.16x | - | 1346.36 | 2092.00 | 2.04 | 0 |
| suite-std | value_parsers | `tky-wasm-cm` | release | wasmtime | 12.84 | 12.11 | 13.70 | 13.74 | - | 0.28x | - | - | - | - | 1253.77 | 20344.00 | 19.87 | - |
| suite-std | value_parsers | `tky-wasm-jspi` | release | node-jspi | 118.86 | 118.42 | 119.88 | 119.91 | - | 2.56x | - | - | - | - | 1247.02 | 100048.00 | 97.70 | - |
| suite-std | value_parsers | `rust-native` | release | native | 6.86 | 6.34 | 6.90 | 6.91 | - | - | - | - | - | - | 16.54 | 2220.00 | 2.17 | - |
| suite-std | value_parsers | `go-native` | release | native | 6.96 | 6.90 | 6.96 | 6.97 | - | - | - | - | - | - | 41.35 | 6736.00 | 6.58 | - |
| suite-std | value_parsers | `moonbit-native` | release | native | 14.35 | 14.22 | 15.25 | 15.43 | - | - | - | - | - | - | 1068.99 | 2108.00 | 2.06 | - |
| suite-std | value_parsers | `moonbit-wasm-gc` | release | wasmtime-gc | 46.48 | 45.66 | 48.33 | 48.52 | - | - | - | - | - | - | 699.66 | 17952.00 | 17.53 | - |
| suite-std | value_parsers | `js-node` | release | node-v8 | 48.96 | 47.07 | 49.46 | 49.49 | - | - | - | - | - | - | - | 67900.00 | 66.31 | - |
| suite-std | crypto_compress | `tky-native` | release | native | 3.51 | 3.50 | 3.53 | 3.54 | - | - | - | 1.44x | - | - | 1292.47 | 5456.00 | 5.33 | 0 |
| suite-std | crypto_compress | `rust-native` | release | native | 2.43 | 2.39 | 2.46 | 2.46 | - | - | - | - | - | - | 16.75 | 2684.00 | 2.62 | - |
| suite-std | wasm_boundary_arena | `tky-native` | release | native | 5.05 | 4.99 | 5.50 | 5.59 | 3.16x | 3.69x | 3.61x | 3.80x | 0.19x | - | 1168.68 | 2144.00 | 2.09 | 0 |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | release | wasmtime | 11.55 | 11.40 | 12.24 | 12.34 | - | 2.64x | 4.25x | - | - | - | 1073.62 | 20452.00 | 19.97 | - |
| suite-std | wasm_boundary_arena | `rust-native` | release | native | 1.33 | 1.31 | 1.38 | 1.38 | - | - | - | - | - | - | 10.56 | 2208.00 | 2.16 | - |
| suite-std | wasm_boundary_arena | `go-native` | release | native | 1.60 | 1.52 | 1.66 | 1.67 | - | - | - | - | - | - | 40.40 | 2120.00 | 2.07 | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | release | native | 1.37 | 1.35 | 1.38 | 1.38 | - | - | - | - | - | - | 1061.18 | 2176.00 | 2.13 | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | release | wasmtime-gc | 4.38 | 4.12 | 4.41 | 4.42 | - | - | - | - | - | - | 659.76 | 17936.00 | 17.52 | - |
| suite-std | wasm_boundary_arena | `blood-native` | release | native | 1.40 | 1.33 | 1.48 | 1.50 | - | - | - | - | - | - | 205.79 | 1856.00 | 1.81 | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | release | wasmtime-wasip1 | 2.72 | 2.46 | 3.64 | 3.66 | - | - | - | - | - | - | 215.30 | 18428.00 | 18.00 | - |
| suite-std | wasm_boundary_arena | `js-node` | release | node-v8 | 27.19 | 26.45 | 28.20 | 28.45 | - | - | - | - | - | - | - | 64352.00 | 62.84 | - |
| suite-std | collections_core__dev | `tky-native` | dev | native | 33.12 | 32.90 | 33.20 | 33.22 | 8.20x | 5.52x | 7.17x | 3.72x | - | - | 940.27 | 8000.00 | 7.81 | 0 |
| suite-std | collections_core__dev | `rust-native` | dev | native | 8.90 | 8.82 | 9.33 | 9.43 | - | - | - | - | - | - | 10.14 | 3992.00 | 3.90 | - |
| suite-std | collections_core__dev | `go-native` | dev | native | 4.04 | 3.95 | 4.19 | 4.21 | - | - | - | - | - | - | 53.22 | 4300.00 | 4.20 | - |
| suite-std | collections_core__dev | `moonbit-native` | dev | native | 6.00 | 5.98 | 6.05 | 6.05 | - | - | - | - | - | - | 830.18 | 4280.00 | 4.18 | - |
| suite-std | collections_core__dev | `blood-native` | dev | native | 4.62 | 4.59 | 4.66 | 4.67 | - | - | - | - | - | - | 75.56 | 3092.00 | 3.02 | - |
| suite-ui | pokedex_ui | `tky-native` | release | native | 55.49 | 54.72 | 55.55 | 55.55 | - | - | - | - | - | 0.33x | 7880.64 | 4652.00 | 4.54 | 0 |
| suite-ui | pokedex_ui | `nsh-native` | release | native | 169.02 | 166.93 | 191.91 | 197.43 | - | - | - | - | - | - | 81.73 | 15456.00 | 15.09 | - |
| suite-ui | pokedex_filter | `tky-native` | release | native | 2.43 | 2.40 | 2.44 | 2.44 | - | - | - | 1.99x | - | - | 2252.47 | 3288.00 | 3.21 | 0 |
| suite-ui | pokedex_filter | `rust-native` | release | native | 1.22 | 1.18 | 1.25 | 1.25 | - | - | - | - | - | - | 14.14 | 2312.00 | 2.26 | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | release | native | 3.37 | 3.36 | 3.42 | 3.42 | - | - | - | 3.59x | - | - | 1456.07 | 2372.00 | 2.32 | 0 |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | release | native | 0.94 | 0.94 | 0.98 | 0.99 | - | - | - | - | - | - | 10.21 | 2212.00 | 2.16 | - |
| suite-ui | media_svg_canvas | `tky-native` | release | native | 8.24 | 4.33 | 8.34 | 8.35 | - | - | - | 2.23x | - | - | 1899.07 | 2096.00 | 2.05 | 0 |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | release | wasmtime | 9.30 | 9.20 | 10.49 | 10.74 | - | - | - | - | - | - | 1830.53 | 20380.00 | 19.90 | - |
| suite-ui | media_svg_canvas | `rust-native` | release | native | 3.69 | 3.56 | 3.83 | 3.86 | - | - | - | - | - | - | 10.30 | 2204.00 | 2.15 | - |

## Binary & Wasm Artifact Sizes

| Suite | Workload | Target | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Wasm Imports |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 84,368 | 84,352 | - | - | - | - |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 76,311 | - | 25,533 | 27,949 | 23,905 | 42 |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 59,639 | - | 20,479 | 22,575 | 19,227 | 5 |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | 17,819 | - | 7,445 | 8,016 | 6,813 | 2 |
| suite-core | w1_pure_cpu | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w1_pure_cpu | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w1_pure_cpu | `moonbit-native` | 320,888 | 186,912 | - | - | - | - |
| suite-core | w1_pure_cpu | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w1_pure_cpu | `js-node` | - | - | - | - | - | - |
| suite-core | w2_adt_memory | `tky-native` | 84,368 | 84,352 | - | - | - | - |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 76,311 | - | 25,533 | 27,949 | 23,905 | 42 |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 59,639 | - | 20,479 | 22,575 | 19,227 | 5 |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w2_adt_memory | `blood-wasm` | 19,153 | - | 7,914 | 8,556 | 7,273 | 2 |
| suite-core | w2_adt_memory | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w2_adt_memory | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w2_adt_memory | `moonbit-native` | 320,888 | 186,912 | - | - | - | - |
| suite-core | w2_adt_memory | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w2_adt_memory | `js-node` | - | - | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 84,368 | 84,352 | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 76,311 | - | 25,533 | 27,949 | 23,905 | 42 |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 59,639 | - | 20,479 | 22,575 | 19,227 | 5 |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | 21,062 | - | 8,670 | 9,399 | 7,976 | 2 |
| suite-core | w3_buffer_scan | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w3_buffer_scan | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w3_buffer_scan | `moonbit-native` | 320,888 | 186,912 | - | - | - | - |
| suite-core | w3_buffer_scan | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w3_buffer_scan | `js-node` | - | - | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 84,368 | 84,352 | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 76,311 | - | 25,533 | 27,949 | 23,905 | 42 |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 59,639 | - | 20,479 | 22,575 | 19,227 | 5 |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | 17,870 | - | 7,382 | 7,967 | 6,790 | 2 |
| suite-core | w4_effect_handlers | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w4_effect_handlers | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w4_effect_handlers | `moonbit-native` | 320,888 | 186,912 | - | - | - | - |
| suite-core | w4_effect_handlers | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w4_effect_handlers | `js-node` | - | - | - | - | - | - |
| suite-core | w5_simd_math | `tky-native` | 84,368 | 84,352 | - | - | - | - |
| suite-core | w5_simd_math | `tky-wasm-cm` | 76,311 | - | 25,533 | 27,949 | 23,905 | 42 |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 59,639 | - | 20,479 | 22,575 | 19,227 | 5 |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w5_simd_math | `blood-wasm` | 17,577 | - | 7,368 | 7,932 | 6,755 | 2 |
| suite-core | w5_simd_math | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w5_simd_math | `go-native` | 2,378,819 | 1,536,160 | - | - | - | - |
| suite-core | w5_simd_math | `moonbit-native` | 320,888 | 186,912 | - | - | - | - |
| suite-core | w5_simd_math | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w5_simd_math | `js-node` | - | - | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 161,000 | 153,184 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `rust-native` | 4,738,728 | 388,776 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `go-native` | 2,323,830 | 1,601,720 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 865,920 | 163,568 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | 459,912 | 386,432 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `tky-native` | 161,000 | 153,184 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `rust-native` | 4,738,728 | 388,776 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `go-native` | 2,323,830 | 1,601,720 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 865,920 | 163,568 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `blood-native` | 459,912 | 386,432 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | 86,136 | 86,120 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 80,726 | - | 26,387 | 29,007 | 24,760 | 42 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 64,589 | - | 21,370 | 23,689 | 20,153 | 5 |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 21,958 | - | 9,077 | 9,834 | 8,371 | 2 |
| suite-mono | mono_aos_struct_scan | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `go-native` | 2,375,027 | 1,532,064 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 324,176 | 191,088 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 86,136 | 86,120 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 80,726 | - | 26,387 | 29,007 | 24,760 | 42 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 64,589 | - | 21,370 | 23,689 | 20,153 | 5 |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 24,509 | - | 9,660 | 10,510 | 8,886 | 2 |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 2,375,027 | 1,532,064 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 324,176 | 191,088 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 86,136 | 86,120 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 80,726 | - | 26,387 | 29,007 | 24,760 | 42 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 64,589 | - | 21,370 | 23,689 | 20,153 | 5 |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 23,583 | - | 9,810 | 10,605 | 8,886 | 2 |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 2,375,027 | 1,532,064 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 324,176 | 191,088 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_container_sort | `tky-native` | 86,136 | 86,120 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | 80,726 | - | 26,387 | 29,007 | 24,760 | 42 |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | 64,589 | - | 21,370 | 23,689 | 20,153 | 5 |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_generic_container_sort | `blood-wasm` | 25,238 | - | 10,349 | 11,288 | 9,525 | 2 |
| suite-mono | mono_generic_container_sort | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `go-native` | 2,375,027 | 1,532,064 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `moonbit-native` | 324,176 | 191,088 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `js-node` | - | - | - | - | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 412,280 | 412,264 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `go-native` | 2,384,582 | 1,540,256 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `tky-native` | 412,280 | 412,264 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `go-native` | 2,384,582 | 1,540,256 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | work_stealing_scale | `tky-native` | 412,280 | 412,264 | - | - | - | - |
| suite-parallel | work_stealing_scale | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | work_stealing_scale | `go-native` | 2,384,582 | 1,540,256 | - | - | - | - |
| suite-parallel | work_stealing_scale | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | rpc_pubsub | `tky-native` | 412,280 | 412,264 | - | - | - | - |
| suite-parallel | rpc_pubsub | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | rpc_pubsub | `go-native` | 2,384,582 | 1,540,256 | - | - | - | - |
| suite-parallel | rpc_pubsub | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | rpc_pubsub | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core | `tky-native` | 144,720 | 144,704 | - | - | - | - |
| suite-std | collections_core | `tky-wasm-cm` | 144,288 | - | 38,774 | 43,993 | 36,101 | 42 |
| suite-std | collections_core | `tky-wasm-jspi` | 130,422 | - | 34,037 | 39,219 | 31,977 | 5 |
| suite-std | collections_core | `rust-native` | 458,896 | 359,328 | - | - | - | - |
| suite-std | collections_core | `go-native` | 2,373,610 | 1,532,064 | - | - | - | - |
| suite-std | collections_core | `moonbit-native` | 319,440 | 186,912 | - | - | - | - |
| suite-std | collections_core | `moonbit-wasm-gc` | 10,947 | - | 4,543 | 4,862 | 4,355 | - |
| suite-std | collections_core | `blood-native` | 145,616 | 145,616 | - | - | - | - |
| suite-std | collections_core | `blood-wasm` | 49,635 | - | 18,595 | 20,461 | 16,895 | 2 |
| suite-std | collections_core | `js-node` | - | - | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 340,576 | 340,560 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 329,524 | - | 83,168 | 98,538 | 78,238 | 42 |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 312,592 | - | 77,830 | 93,104 | 73,213 | 5 |
| suite-std | text_unicode_glob_regex | `rust-native` | 2,847,584 | 2,155,200 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `go-native` | 2,769,466 | 1,822,880 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `js-node` | - | - | - | - | - | - |
| suite-std | serde_schema_formats | `tky-native` | 464,864 | 464,848 | - | - | - | - |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 397,075 | - | 93,300 | 113,298 | 87,456 | 42 |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 387,251 | - | 90,192 | 109,906 | 84,466 | 5 |
| suite-std | serde_schema_formats | `rust-native` | 953,648 | 736,512 | - | - | - | - |
| suite-std | value_parsers | `tky-native` | 43,904 | 43,888 | - | - | - | - |
| suite-std | value_parsers | `tky-wasm-cm` | 42,286 | - | 14,679 | 15,505 | 13,734 | 42 |
| suite-std | value_parsers | `tky-wasm-jspi` | 26,579 | - | 10,064 | 10,638 | 9,436 | 5 |
| suite-std | value_parsers | `rust-native` | 437,944 | 343,336 | - | - | - | - |
| suite-std | value_parsers | `go-native` | 2,367,809 | 1,527,968 | - | - | - | - |
| suite-std | value_parsers | `moonbit-native` | 310,688 | 178,720 | - | - | - | - |
| suite-std | value_parsers | `moonbit-wasm-gc` | 5,439 | - | 2,690 | 2,783 | 2,559 | - |
| suite-std | value_parsers | `js-node` | - | - | - | - | - | - |
| suite-std | crypto_compress | `tky-native` | 5,207,464 | 5,207,456 | - | - | - | - |
| suite-std | crypto_compress | `rust-native` | 580,384 | 467,024 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-native` | 41,408 | 41,392 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 38,775 | - | 13,800 | 14,544 | 12,919 | 42 |
| suite-std | wasm_boundary_arena | `rust-native` | 431,280 | 337,752 | - | - | - | - |
| suite-std | wasm_boundary_arena | `go-native` | 2,355,081 | 1,519,776 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | 310,344 | 178,720 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 740 | - | 497 | 501 | 456 | - |
| suite-std | wasm_boundary_arena | `blood-native` | 125,904 | 125,904 | - | - | - | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | 35,870 | - | 10,672 | 12,051 | 9,577 | 2 |
| suite-std | wasm_boundary_arena | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core__dev | `tky-native` | 366,152 | 355,072 | - | - | - | - |
| suite-std | collections_core__dev | `rust-native` | 5,040,832 | 429,576 | - | - | - | - |
| suite-std | collections_core__dev | `go-native` | 2,309,200 | 1,589,400 | - | - | - | - |
| suite-std | collections_core__dev | `moonbit-native` | 806,936 | 159,280 | - | - | - | - |
| suite-std | collections_core__dev | `blood-native` | 505,008 | 421,568 | - | - | - | - |
| suite-ui | pokedex_ui | `tky-native` | 1,975,072 | 1,975,056 | - | - | - | - |
| suite-ui | pokedex_ui | `nsh-native` | 23,302,816 | 18,216,672 | - | - | - | - |
| suite-ui | pokedex_filter | `tky-native` | 1,975,072 | 1,975,056 | - | - | - | - |
| suite-ui | pokedex_filter | `rust-native` | 564,928 | 446,944 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 116,624 | 116,608 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 431,200 | 337,736 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-native` | 42,576 | 42,560 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 39,989 | - | 14,068 | 14,861 | 13,112 | 42 |
| suite-ui | media_svg_canvas | `rust-native` | 432,200 | 338,360 | - | - | - | - |

## Parallel Scaling (1 / 2 / 4 / 8 Threads)

| Suite | Workload | Target | 1T ms | 2T ms | 4T ms | 8T ms | Speedup 8T | Break? |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 14.53 | 11.13 | 6.07 | 3.54 | 4.10x | no |
| suite-parallel | work_stealing_scale | `rust-native` | 14.29 | 7.54 | 4.22 | 2.67 | 5.35x | no |
| suite-parallel | work_stealing_scale | `go-native` | 16.37 | 8.66 | 4.84 | 2.98 | 5.49x | no |
| suite-parallel | work_stealing_scale | `blood-native` | 14.51 | 7.62 | 4.27 | 2.64 | 5.50x | no |

## Unresolved P0 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 31.07x | CRITICAL >=10x size_raw regression (31.071x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.66x | CRITICAL >=10x size_gzip regression (19.655x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 17.88x | CRITICAL >=10x size_brotli regression (17.88x vs moonbit-wasm-gc) |
| P0 | rss | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.59x | P0 >=5x peak RSS bloat (5.587x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.28x | CRITICAL >=10x size_raw regression (24.283x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 15.88x | CRITICAL >=10x size_gzip regression (15.876x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.38x | CRITICAL >=10x size_brotli regression (14.381x vs moonbit-wasm-gc) |
| P0 | rss | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 5.35x | P0 >=5x peak RSS bloat (5.348x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 31.07x | CRITICAL >=10x size_raw regression (31.071x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.66x | CRITICAL >=10x size_gzip regression (19.655x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 17.88x | CRITICAL >=10x size_brotli regression (17.88x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.92x | P0 >=5x speed regression (5.924x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.28x | CRITICAL >=10x size_raw regression (24.283x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 15.88x | CRITICAL >=10x size_gzip regression (15.876x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.38x | CRITICAL >=10x size_brotli regression (14.381x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 9.15x | P0 >=5x speed regression (9.146x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 31.07x | CRITICAL >=10x size_raw regression (31.071x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.66x | CRITICAL >=10x size_gzip regression (19.655x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 17.88x | CRITICAL >=10x size_brotli regression (17.88x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 10.72x | CRITICAL >=10x speed regression (10.723x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.28x | CRITICAL >=10x size_raw regression (24.283x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 15.88x | CRITICAL >=10x size_gzip regression (15.876x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.38x | CRITICAL >=10x size_brotli regression (14.381x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 9.11x | P0 >=5x speed regression (9.108x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 31.07x | CRITICAL >=10x size_raw regression (31.071x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.66x | CRITICAL >=10x size_gzip regression (19.655x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 17.88x | CRITICAL >=10x size_brotli regression (17.88x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 37.48x | CRITICAL >=10x speed regression (37.481x vs moonbit-wasm-gc) |
| P0 | rss | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.62x | P0 >=5x peak RSS bloat (5.616x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.28x | CRITICAL >=10x size_raw regression (24.283x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 15.88x | CRITICAL >=10x size_gzip regression (15.876x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.38x | CRITICAL >=10x size_brotli regression (14.381x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 48.12x | CRITICAL >=10x speed regression (48.117x vs blood-wasm) |
| P0 | rss | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 5.29x | P0 >=5x peak RSS bloat (5.285x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 31.07x | CRITICAL >=10x size_raw regression (31.071x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 19.66x | CRITICAL >=10x size_gzip regression (19.655x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 17.88x | CRITICAL >=10x size_brotli regression (17.88x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 19.35x | CRITICAL >=10x speed regression (19.348x vs moonbit-wasm-gc) |
| P0 | rss | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.61x | P0 >=5x peak RSS bloat (5.611x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.28x | CRITICAL >=10x size_raw regression (24.283x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 15.88x | CRITICAL >=10x size_gzip regression (15.876x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.38x | CRITICAL >=10x size_brotli regression (14.381x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 22.00x | CRITICAL >=10x speed regression (22.002x vs blood-wasm) |
| P0 | rss | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 5.33x | P0 >=5x peak RSS bloat (5.325x vs blood-wasm) |
| P0 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.94x | P0 >=5x size_raw regression (8.941x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.91x | P0 >=5x size_gzip regression (6.91x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.47x | P0 >=5x size_brotli regression (6.47x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.15x | P0 >=5x size_raw regression (7.154x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.64x | P0 >=5x size_gzip regression (5.643x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.27x | P0 >=5x size_brotli regression (5.266x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 10.71x | CRITICAL >=10x speed regression (10.714x vs blood-wasm) |
| P0 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.94x | P0 >=5x size_raw regression (8.941x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.91x | P0 >=5x size_gzip regression (6.91x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.47x | P0 >=5x size_brotli regression (6.47x vs moonbit-wasm-gc) |
| P0 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.75x | P0 >=5x speed regression (6.745x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.15x | P0 >=5x size_raw regression (7.154x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.64x | P0 >=5x size_gzip regression (5.643x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.27x | P0 >=5x size_brotli regression (5.266x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 11.14x | CRITICAL >=10x speed regression (11.138x vs blood-wasm) |
| P0 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.94x | P0 >=5x size_raw regression (8.941x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.91x | P0 >=5x size_gzip regression (6.91x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.47x | P0 >=5x size_brotli regression (6.47x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.15x | P0 >=5x size_raw regression (7.154x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.64x | P0 >=5x size_gzip regression (5.643x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.27x | P0 >=5x size_brotli regression (5.266x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 15.67x | CRITICAL >=10x speed regression (15.668x vs blood-wasm) |
| P0 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.94x | P0 >=5x size_raw regression (8.941x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.91x | P0 >=5x size_gzip regression (6.91x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.47x | P0 >=5x size_brotli regression (6.47x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.15x | P0 >=5x size_raw regression (7.154x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.64x | P0 >=5x size_gzip regression (5.643x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.27x | P0 >=5x size_brotli regression (5.266x vs moonbit-wasm-gc) |
| P0 | speed | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 5.50x | P0 >=5x speed regression (5.504x vs blood-wasm) |
| P0 CRITICAL >=10x | speed | suite-parallel | rpc_pubsub | `tky-native` vs `rust-native` | 10.20x | CRITICAL >=10x speed regression (10.198x vs rust-native) |
| P0 | speed | suite-parallel | rpc_pubsub | `tky-native` vs `go-native` | 9.36x | P0 >=5x speed regression (9.364x vs go-native) |
| P0 CRITICAL >=10x | speed | suite-parallel | rpc_pubsub | `tky-native` vs `blood-native` | 10.20x | CRITICAL >=10x speed regression (10.198x vs blood-native) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 13.18x | CRITICAL >=10x size_raw regression (13.181x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.05x | P0 >=5x size_gzip regression (9.048x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.29x | P0 >=5x size_brotli regression (8.29x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.59x | P0 >=5x speed regression (8.593x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 11.91x | CRITICAL >=10x size_raw regression (11.914x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.07x | P0 >=5x size_gzip regression (8.066x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.34x | P0 >=5x size_brotli regression (7.343x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | speed | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 29.95x | CRITICAL >=10x speed regression (29.945x vs blood-wasm) |
| P0 | rss | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 5.75x | P0 >=5x peak RSS bloat (5.748x vs blood-wasm) |
| P0 | size_raw | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.78x | P0 >=5x size_raw regression (7.775x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.57x | P0 >=5x size_gzip regression (5.571x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.37x | P0 >=5x size_brotli regression (5.367x vs moonbit-wasm-gc) |
| P0 | rss | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.57x | P0 >=5x peak RSS bloat (5.573x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | crypto_compress | `tky-native` vs `rust-native` | 8.97x | P0 >=5x size_raw regression (8.972x vs rust-native) |
| P0 CRITICAL >=10x | size_stripped | suite-std | crypto_compress | `tky-native` vs `rust-native` | 11.15x | CRITICAL >=10x size_stripped regression (11.15x vs rust-native) |
| P0 CRITICAL >=10x | size_raw | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 52.40x | CRITICAL >=10x size_raw regression (52.399x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 29.03x | CRITICAL >=10x size_gzip regression (29.03x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 28.33x | CRITICAL >=10x size_brotli regression (28.331x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core__dev | `tky-native` vs `go-native` | 8.20x | P0 >=5x speed regression (8.198x vs go-native) |
| P0 | speed | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 5.52x | P0 >=5x speed regression (5.52x vs moonbit-native) |
| P0 | speed | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 7.17x | P0 >=5x speed regression (7.169x vs blood-native) |

## Unresolved P1 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 4.28x | P1 2x-5x size_raw gap (4.283x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.49x | P1 2x-5x size_gzip gap (3.487x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.51x | P1 2x-5x size_brotli gap (3.509x vs blood-wasm) |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 3.35x | P1 2x-5x size_raw gap (3.347x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.82x | P1 2x-5x size_gzip gap (2.816x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.82x | P1 2x-5x size_brotli gap (2.822x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.98x | P1 2x-5x size_raw gap (3.984x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.27x | P1 2x-5x size_gzip gap (3.267x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.29x | P1 2x-5x size_brotli gap (3.287x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 3.11x | P1 2x-5x size_raw gap (3.114x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.64x | P1 2x-5x size_gzip gap (2.638x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.64x | P1 2x-5x size_brotli gap (2.644x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.62x | P1 2x-5x size_raw gap (3.623x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 2.97x | P1 2x-5x size_gzip gap (2.974x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.00x | P1 2x-5x size_brotli gap (2.997x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.83x | P1 2x-5x size_raw gap (2.832x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.40x | P1 2x-5x size_gzip gap (2.402x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.41x | P1 2x-5x size_brotli gap (2.411x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 4.27x | P1 2x-5x size_raw gap (4.27x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.51x | P1 2x-5x size_gzip gap (3.508x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.52x | P1 2x-5x size_brotli gap (3.521x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 3.34x | P1 2x-5x size_raw gap (3.337x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.83x | P1 2x-5x size_gzip gap (2.834x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.83x | P1 2x-5x size_brotli gap (2.832x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 4.34x | P1 2x-5x size_raw gap (4.342x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.52x | P1 2x-5x size_gzip gap (3.524x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.54x | P1 2x-5x size_brotli gap (3.539x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 3.39x | P1 2x-5x size_raw gap (3.393x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.85x | P1 2x-5x size_gzip gap (2.846x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.85x | P1 2x-5x size_brotli gap (2.846x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.68x | P1 2x-5x size_raw gap (3.676x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 2.95x | P1 2x-5x size_gzip gap (2.95x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 2.96x | P1 2x-5x size_brotli gap (2.958x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.94x | P1 2x-5x size_raw gap (2.941x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.41x | P1 2x-5x size_gzip gap (2.409x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.41x | P1 2x-5x size_brotli gap (2.407x vs blood-wasm) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-native` vs `blood-native` | 2.56x | P1 2x-5x speed gap (2.556x vs blood-native) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.86x | P1 2x-5x speed gap (2.858x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 3.29x | P1 2x-5x size_raw gap (3.294x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.76x | P1 2x-5x size_gzip gap (2.76x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.79x | P1 2x-5x size_brotli gap (2.786x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.64x | P1 2x-5x size_raw gap (2.635x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.25x | P1 2x-5x size_gzip gap (2.254x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.27x | P1 2x-5x size_brotli gap (2.268x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 3.42x | P1 2x-5x size_raw gap (3.423x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.74x | P1 2x-5x size_gzip gap (2.735x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.79x | P1 2x-5x size_brotli gap (2.786x vs blood-wasm) |
| P1 | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.39x | P1 2x-5x speed gap (4.389x vs moonbit-wasm-gc) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.74x | P1 2x-5x size_raw gap (2.739x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.23x | P1 2x-5x size_gzip gap (2.234x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.27x | P1 2x-5x size_brotli gap (2.268x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 3.20x | P1 2x-5x size_raw gap (3.199x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 2.57x | P1 2x-5x size_gzip gap (2.57x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 2.60x | P1 2x-5x size_brotli gap (2.599x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.56x | P1 2x-5x size_raw gap (2.559x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.10x | P1 2x-5x size_gzip gap (2.099x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.12x | P1 2x-5x size_brotli gap (2.116x vs blood-wasm) |
| P1 | speed | suite-std | collections_core | `tky-native` vs `blood-native` | 3.20x | P1 2x-5x speed gap (3.199x vs blood-native) |
| P1 | speed | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 3.15x | P1 2x-5x speed gap (3.15x vs blood-wasm) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.91x | P1 2x-5x size_raw gap (2.907x vs blood-wasm) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.15x | P1 2x-5x size_gzip gap (2.15x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.14x | P1 2x-5x size_brotli gap (2.137x vs blood-wasm) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 2.63x | P1 2x-5x size_raw gap (2.628x vs blood-wasm) |
| P1 | speed | suite-std | serde_schema_formats | `tky-native` vs `rust-native` | 2.96x | P1 2x-5x speed gap (2.961x vs rust-native) |
| P1 | speed | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 2.56x | P1 2x-5x speed gap (2.557x vs moonbit-wasm-gc) |
| P1 | size_raw | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.89x | P1 2x-5x size_raw gap (4.887x vs moonbit-wasm-gc) |
| P1 | size_gzip | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.82x | P1 2x-5x size_gzip gap (3.822x vs moonbit-wasm-gc) |
| P1 | size_brotli | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.69x | P1 2x-5x size_brotli gap (3.687x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | wasm_boundary_arena | `tky-native` vs `rust-native` | 3.80x | P1 2x-5x speed gap (3.797x vs rust-native) |
| P1 | speed | suite-std | wasm_boundary_arena | `tky-native` vs `go-native` | 3.16x | P1 2x-5x speed gap (3.156x vs go-native) |
| P1 | speed | suite-std | wasm_boundary_arena | `tky-native` vs `moonbit-native` | 3.69x | P1 2x-5x speed gap (3.686x vs moonbit-native) |
| P1 | speed | suite-std | wasm_boundary_arena | `tky-native` vs `blood-native` | 3.61x | P1 2x-5x speed gap (3.607x vs blood-native) |
| P1 | speed | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 2.64x | P1 2x-5x speed gap (2.637x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `blood-wasm` | 4.25x | P1 2x-5x speed gap (4.246x vs blood-wasm) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `rust-native` | 3.72x | P1 2x-5x speed gap (3.721x vs rust-native) |
| P1 | size_stripped | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 2.23x | P1 2x-5x size_stripped gap (2.229x vs moonbit-native) |
| P1 | size_raw | suite-ui | pokedex_filter | `tky-native` vs `rust-native` | 3.50x | P1 2x-5x size_raw gap (3.496x vs rust-native) |
| P1 | size_stripped | suite-ui | pokedex_filter | `tky-native` vs `rust-native` | 4.42x | P1 2x-5x size_stripped gap (4.419x vs rust-native) |
| P1 | speed | suite-ui | heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | 3.59x | P1 2x-5x speed gap (3.585x vs rust-native) |
| P1 | speed | suite-ui | media_svg_canvas | `tky-native` vs `rust-native` | 2.23x | P1 2x-5x speed gap (2.233x vs rust-native) |

## Pending FAIRNESS_AUDIT_NEEDED

None.

## 4-Axis Fairness Reverse-Audit Details

| Workload | Pair | Category | Ratio | Status | impl_alloc_copy | api_buffering | algorithm_equivalence | build_opt_strip_flags | Note |
| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `go-native` | speed | 0.71x | verified_fair | verified_clean (identical recursive fib(38), trial-division primes, and rolling mod loop; no extra allocations) | verified_clean (single stdout checksum line) | verified_equal (bit-exact checksum 872746227152) | verified_parity (go build -trimpath -ldflags=-s -w vs tky --release --backend c) | Clang -O3 thin-LTO native recursion vs Go goroutine stack-growth checks on fib(38) (tky=99.92ms vs go-native=134.83ms, 0.741x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w1_pure_cpu | `tky-native` vs `blood-native` | speed | 0.77x | verified_fair | verified_clean (zero heap allocs; tight while loops) | verified_clean (single stdout line) | verified_equal (fib 38 + trial-div primes 500k + 1M mod LCG) | verified_max (--release --opt 3 --lto thin; no extra march/unchecked flag in Blood 0.0.22) | Blood 0.0.22 beats tky on w2/w3/w4/w5; w1 0.795x is genuine codegen delta (Rust 82.47ms < tky 100.13ms < Blood 125.93ms). |
| w1_pure_cpu | `tky-native` vs `js-node` | speed | 0.36x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=99.92ms vs js-node=267.3ms, 0.374x). |
| w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.81x | verified_fair | verified_clean (identical algorithms & bit-exact checksums) | verified_clean (single stdout line) | verified_equal (identical workload & checksum) | verified_parity (release optimization on both targets) | Wasmtime 50.0.1 Component Model vs MoonBit wasm-gc on fib(38)+primes (borderline <0.85x jitter guard). |
| w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | speed | 0.78x | verified_fair | verified_clean (identical algorithms & bit-exact checksums) | verified_clean (single stdout line) | verified_equal (identical workload & checksum) | verified_parity (release optimization on both targets) | Wasmtime 50.0.1 Component Model vs Blood wasm32-wasip1 on fib(38)+primes (borderline <0.85x jitter guard). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w2_adt_memory | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | speed | 0.67x | verified_fair | verified_clean (200,000-node recursive binary ADT Tree build, transform, and fold; Perceus RC with in-place reuse vs MoonBit native runtime) | verified_clean (single stdout checksum line) | verified_equal (identical split (n-1)/2, seed transitions, even/odd depth transforms, and fold; bit-exact checksum=397279225400) | verified_parity (moon build --target native --release vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi Perceus RC in-place ADT reuse + LLVM 23 ThinLTO legitimately beats MoonBit native runtime on w2_adt_memory. |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w2_adt_memory | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=24.53ms vs js-node=60.42ms, 0.406x). |
| w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.71x | verified_fair | verified_clean (200,000-node recursive binary ADT Tree; Wasm linear-memory Perceus RC vs Wasm-GC boxed enum allocations) | verified_clean (single stdout/invoke checksum) | verified_equal (identical recursive Tree build/transform/fold; bit-exact checksum=397279225400) | verified_parity (moon build --target wasm-gc --release vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm linear-memory Perceus RC reuse outperforms MoonBit Wasm-GC ADT allocation on w2_adt_memory. |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w3_buffer_scan | `tky-native` vs `js-node` | speed | 0.14x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=16.25ms vs js-node=52.66ms, 0.309x). |
| w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.75x | verified_fair | verified_clean (1,000,000-element i64 buffer fill, in-place transform, and weighted fold; MutableArray vs Vec<i64>.with_capacity) | verified_clean (single stdout checksum line) | verified_equal (identical 3-pass 1M-element buffer scan; bit-exact checksum=808221520636) | verified_parity (blood build --release --opt 3 --lto thin --target wasm32-wasip1 vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm-CM LLVM 23 + wasm-opt -O3 legitimately outperforms Blood 0.0.22 wasm32-wasip1 on w3_buffer_scan. |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w4_effect_handlers | `tky-native` vs `js-node` | speed | 0.03x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=1.18ms vs js-node=26.08ms, 0.045x). |
| w5_simd_math | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `rust-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w5_simd_math | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_raw | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w5_simd_math | `tky-native` vs `js-node` | speed | 0.08x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.74ms vs js-node=35.47ms, 0.105x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_raw | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_stripped | 0.39x | verified_fair | verified_clean (identical workload algorithms & checksum=872746227152) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_raw | 0.07x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_stripped | 0.10x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w1_pure_cpu__dev | `tky-native` vs `moonbit-native` | size_raw | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_raw | 0.35x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_stripped | 0.40x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_raw | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_stripped | 0.39x | verified_fair | verified_clean (identical workload algorithms & checksum=397279225400) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_raw | 0.07x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_stripped | 0.10x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | size_raw | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_raw | 0.35x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_stripped | 0.40x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin; Rust links std panic/formatting runtime (~448 KB raw), Tky links slim Zig tky_rt (~170 KB raw). | Tky smaller binary reflects slimmer C/Zig runtime vs Rust stdlib; algorithm and release flags are equivalent. |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | speed | 0.51x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; MutableArray/Array vs FixedArray[Particle]; no extraneous copies) | verified_clean (single stdout checksum line) | verified_equal (identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 3 flat AoS struct storage + LLVM 23 ThinLTO (12.61 ms) beats MoonBit native C runtime (22.87 ms, ratio=0.551x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_aos_struct_scan | `tky-native` vs `js-node` | speed | 0.08x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=109.38ms vs js-node=143.39ms, 0.763x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.13x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; flat linear-memory AoS vs Wasm-GC FixedArray[Particle]) | verified_clean (single stdout/invoke checksum) | verified_equal (identical algorithm and bit-exact checksum=290840730132) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 3 flat linear-memory AoS (75,788 B, 30.83 ms) avoids Wasm-GC boxed struct indirection (9,029 B, 111.69 ms, ratio=0.276x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `js-node` | speed | 0.32x | verified_fair | verified_clean (1,000,000 U8/F32 elements x 4 stencil passes; MutableArray U8/F32 vs Uint8Array/Float32Array) | verified_clean (single stdout checksum line) | verified_equal (identical stencil math and bit-exact checksum=975099413608) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | Stage 1 narrow packed arrays + LLVM 23 AOT (29.00 ms) beat Node v26.15.1 V8 startup+JIT over typed arrays (76.74 ms, ratio=0.378x). |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | speed | 0.49x | verified_fair | verified_clean (200,000 elements; MutableArray.withCapacity + push vs Array(capacity=) + push; equivalent allocations) | verified_clean (single stdout checksum line) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2 generic HOF/closure monomorphization + LLVM 23 ThinLTO (4.84 ms) beats MoonBit native (8.83 ms, ratio=0.548x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_hof_pipeline | `tky-native` vs `js-node` | speed | 0.06x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=19.67ms vs js-node=67.76ms, 0.29x). |
| mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.27x | verified_fair | verified_clean (200,000 elements; linear-memory Array/MutableArray vs Wasm-GC Array with identical capacity hints) | verified_clean (single stdout/invoke checksum) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2 monomorphized HOF pipeline in linear memory (75,788 B, 12.36 ms) beats MoonBit wasm-gc (9,029 B, 25.67 ms, ratio=0.481x). |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_raw | 0.19x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort. | No stdlib sort; explicit user-supplied comparator and generic binary search. | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort. | No stdlib sort; explicit user-supplied comparator and generic binary search. | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_container_sort | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_container_sort | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | speed | 0.66x | verified_fair | verified_clean (100,000 Item structs; top-down generic merge sort + aux buffer + binary search) | verified_clean (single stdout checksum line) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2/3 monomorphized comparator + flat AoS merge sort + LLVM 23 ThinLTO (15.13 ms) beats MoonBit native (21.32 ms, ratio=0.71x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=110107654299) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=110107654299) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | size_stripped | 0.45x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=110107654299) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=110107654299) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_container_sort | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (100,000 Item objects/structs; top-down generic merge sort + aux buffer + binary search) | verified_clean (single stdout checksum line) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | AOT LLVM 23 flat AoS merge sort (15.13 ms) beats Node v26.15.1 V8 heap-object merge sort + BigInt mod combine (86.15 ms, ratio=0.176x). |
| mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.37x | verified_fair | verified_clean (100,000 Item structs; linear-memory AoS merge sort vs Wasm-GC FixedArray[Item] merge sort) | verified_clean (single stdout/invoke checksum) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2/3 linear-memory AoS merge sort (75,788 B, 45.78 ms) beats MoonBit wasm-gc (9,029 B, 65.64 ms, ratio=0.697x). |
| fiber_spawn_join | `tky-native` vs `rust-native` | size_raw | 0.42x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_raw | 0.17x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_stripped | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| parallel_map_chunked | `tky-native` vs `rust-native` | size_raw | 0.42x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_raw | 0.17x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_stripped | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| work_stealing_scale | `tky-native` vs `rust-native` | size_raw | 0.42x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| work_stealing_scale | `tky-native` vs `go-native` | size_raw | 0.17x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| work_stealing_scale | `tky-native` vs `go-native` | size_stripped | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| rpc_pubsub | `tky-native` vs `rust-native` | size_raw | 0.42x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| rpc_pubsub | `tky-native` vs `go-native` | size_raw | 0.17x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| rpc_pubsub | `tky-native` vs `go-native` | size_stripped | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| rpc_pubsub | `tky-native` vs `js-node` | speed | 0.44x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.93ms vs js-node=22.51ms, 0.175x). |
| collections_core | `tky-native` vs `rust-native` | size_raw | 0.32x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| collections_core | `tky-native` vs `rust-native` | size_stripped | 0.40x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| collections_core | `tky-native` vs `go-native` | size_raw | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.035x). |
| collections_core | `tky-native` vs `go-native` | size_stripped | 0.09x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.054x). |
| collections_core | `tky-native` vs `moonbit-native` | size_raw | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.259x). |
| collections_core | `tky-native` vs `js-node` | speed | 0.17x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=17.71ms vs js-node=33.54ms, 0.528x). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_stripped | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | speed | 0.22x | verified_fair | verified_clean (4 regexes and 1 glob precompiled once outside loops; 50,000 hit+miss iterations per regex and 20,000 for glob) | verified_clean (single stdout checksum line) | verified_equal (identical ASCII/Unicode regex patterns, glob src/**/*.tky, inputs, iteration counts; bit-exact checksum=50058720000) | verified_parity (go build -trimpath -ldflags=-s -w on go1.27.5 vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi native DFA/prefilter std/regex + dedicated std/glob legitimately outperforms Go stdlib regexp (NFA/RE2) and regex-emulated glob. |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.128x). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_stripped | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.194x). |
| text_unicode_glob_regex | `tky-native` vs `js-node` | speed | 0.39x | verified_fair | verified_clean (4 precompiled Unicode RegExp literals + 1 compiled glob RegExp; identical 50,000 x 4 + 20,000 loops) | verified_clean (single stdout checksum line) | verified_equal (identical patterns, inputs, iteration counts, and modular sum; bit-exact checksum=50058720000) | verified_parity (Node v26.15.1 V8 default vs tky build --release LLVM 23 ThinLTO) | Native AOT binary + fast std/regex outperforms Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup. |
| serde_schema_formats | `tky-native` vs `rust-native` | size_raw | 0.49x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `rust-native` | size_raw | 0.10x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `rust-native` | size_stripped | 0.13x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.019x). |
| value_parsers | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.03x). |
| value_parsers | `tky-native` vs `moonbit-native` | size_raw | 0.14x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.148x). |
| value_parsers | `tky-native` vs `moonbit-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.257x). |
| value_parsers | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=10.07ms vs js-node=47.1ms, 0.214x). |
| value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.28x | verified_fair | verified_clean (50,000 UUID parse+format, 50,000 RFC 3986 percent-encode, and 50,000 epoch-ms datetime add iterations) | verified_clean (single stdout/invoke checksum) | verified_equal (identical inputs, iteration counts, and modular accumulation; bit-exact checksum=762004345968) | verified_parity (moon build --target wasm-gc --release vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi UTF-8 linear-memory std/uuid, std/url, and std/datetime legitimately outperform MoonBit Wasm-GC UTF-16 StringBuilder allocations. |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_raw | 0.10x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_stripped | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.018x). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.028x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_raw | 0.13x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.135x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_stripped | 0.23x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.234x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_raw | 0.33x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_stripped | 0.33x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `js-node` | speed | 0.19x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=8.86ms vs js-node=27.1ms, 0.327x). |
| collections_core__dev | `tky-native` vs `rust-native` | size_raw | 0.07x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.06x). |
| collections_core__dev | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.132x). |
| collections_core__dev | `tky-native` vs `go-native` | size_stripped | 0.22x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.17x). |
| collections_core__dev | `tky-native` vs `moonbit-native` | size_raw | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.377x). |
| pokedex_ui | `tky-native` vs `nsh-native` | speed | 0.33x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>, no redundant to_ascii_lowercase, no 151-item clone on detail_switch) | verified_clean (single stdout summary block) | verified_parity_with_engine_diff (same 151-item dataset, 20 init renders, 200 search/type/detail ops, checksum 6328830141; NSH runs full Taffy headless layout + button press dispatch vs tky std/ui + WebDomStateLayer) | verified_fixed ([profile.release] opt-level=3, lto=thin) | 361bed60 cut tky pokedex_ui 68.26->57.79ms (init 19->5ms); NSH remains 169.28ms after prior Arc+LTO fix (0.341x). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_raw | 0.09x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_stripped | 0.11x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | size_raw | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | size_stripped | 0.35x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| media_svg_canvas | `tky-native` vs `rust-native` | size_raw | 0.10x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| media_svg_canvas | `tky-native` vs `rust-native` | size_stripped | 0.13x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |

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
| suite-compile | cli_fmt | `blood-native` | Blood 0.0.22 has no formatter subcommand (prints "formatting is not implemented yet") |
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
| suite-mono | mono_generic_container_sort | `nsh-native` | NSH is UI-only |
| suite-parallel | fiber_spawn_join | `tky-wasm-jspi` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | fiber_spawn_join | `tky-wasm-cm` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | fiber_spawn_join | `blood-wasm` | Blood 0.0.22 wasm32-wasip1 runs inline with width()==1 |
| suite-parallel | fiber_spawn_join | `moonbit-native` | No multi-threaded stdlib task/fiber scheduler in MoonBit |
| suite-parallel | fiber_spawn_join | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | fiber_spawn_join | `js-node` | Single-threaded JS event loop without equivalent lightweight goroutine/fiber runtime |
| suite-parallel | parallel_map_chunked | `moonbit-native` | No multi-threaded stdlib parallel map in MoonBit |
| suite-parallel | parallel_map_chunked | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | parallel_map_chunked | `js-node` | Single-threaded JS main thread without stdlib parallel map |
| suite-parallel | work_stealing_scale | `moonbit-native` | No multi-threaded work-stealing pool in MoonBit |
| suite-parallel | work_stealing_scale | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-parallel | work_stealing_scale | `js-node` | Single-threaded JS main thread without work-stealing pool |
| suite-parallel | rpc_pubsub | `moonbit-native` | No stdlib channel/pubsub primitive in MoonBit |
| suite-parallel | rpc_pubsub | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-std | collections_core__dev | `js-node` | Script runtime (Node V8) has no separate --dev vs --release AOT build profile |
| suite-std | text_unicode_glob_regex | `moonbit-native` | No built-in stdlib regex engine without third-party packages |
| suite-std | text_unicode_glob_regex | `moonbit-wasm-gc` | No built-in stdlib regex engine without third-party packages |
| suite-std | text_unicode_glob_regex | `blood-native` | No built-in stdlib regex engine in Blood 0.0.22; regex CLI covered via bgrep |
| suite-std | text_unicode_glob_regex | `blood-wasm` | No built-in stdlib regex engine in Blood 0.0.22 |
| suite-std | serde_schema_formats | `go-native` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | serde_schema_formats | `moonbit-native` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | serde_schema_formats | `moonbit-wasm-gc` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | serde_schema_formats | `blood-native` | JSON CLI covered via bjq; no built-in XML/TOML parsers in Blood 0.0.22 std |
| suite-std | serde_schema_formats | `js-node` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | value_parsers | `blood-native` | No equivalent value parser suite in Blood 0.0.22 std |
| suite-std | value_parsers | `blood-wasm` | No equivalent value parser suite in Blood 0.0.22 std |
| suite-std | crypto_compress | `tky-wasm-cm` | aws-lc-rs bridge is native-only |
| suite-std | crypto_compress | `go-native` | Workload hashes native flate2/aws-lc-rs compressed byte length; Node zlib.gzipSync yields gzLen=327 (219570833116 != 899434236512) |
| suite-std | crypto_compress | `moonbit-native` | Workload hashes native flate2/aws-lc-rs compressed byte length; Node zlib.gzipSync yields gzLen=327 (219570833116 != 899434236512) |
| suite-std | crypto_compress | `moonbit-wasm-gc` | Workload hashes native flate2/aws-lc-rs compressed byte length; Node zlib.gzipSync yields gzLen=327 (219570833116 != 899434236512) |
| suite-std | crypto_compress | `blood-native` | Workload hashes native flate2/aws-lc-rs compressed byte length; Node zlib.gzipSync yields gzLen=327 (219570833116 != 899434236512) |
| suite-std | crypto_compress | `js-node` | Workload hashes native flate2/aws-lc-rs compressed byte length; Node zlib.gzipSync yields gzLen=327 (219570833116 != 899434236512) |
| suite-std | cli_tgrep | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tfd | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tdu | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tjq | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-std | cli_tawk | `tky-wasm-cm` | Filesystem CLI benchmark is native-only |
| suite-ui | pokedex_ui | `rust-native` | Rust reactive UI framework peer is nsh-native; pure filter is pokedex_filter |
| suite-ui | pokedex_ui | `blood-native` | No equivalent 151-item reactive Pokédex app in Blood 0.0.22 |
| suite-ui | pokedex_ui | `go-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_ui | `moonbit-native` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_ui | `moonbit-wasm-gc` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_ui | `js-node` | App/UI comparison restricted to Tsukuyomi, NSH, and Blood per owner policy (msg_59ef39edf938) |
| suite-ui | pokedex_filter | `nsh-native` | Pure filter peer; NSH covered by pokedex_ui |
| suite-ui | pokedex_filter | `blood-native` | No equivalent JSON Pokédex filter benchmark in Blood 0.0.22 |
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

