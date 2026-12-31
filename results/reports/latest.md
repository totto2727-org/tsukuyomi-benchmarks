# Tsukuyomi Benchmark Run Report (`20261231T002934Z-85d8d339`)

- **Run ID**: `20261231T002934Z-85d8d339`
- **Timestamp**: 2026-12-31T00:32:21Z
- **Execution Mode**: `local`
- **Suites**: `suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`, `suite-std`, `suite-ui`
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel 6.18.71, load `0.19, 1.32, 2.05`)
- **CPU Pin**: `off`
- **Single-host ABBA integrity**: All metrics in this report originate exclusively from `nixos`.
- **Tsukuyomi**: `tky 0.3.0` (commit `85d8d339be63134703f27b08e2eb894ec26d56a4`)
- **Go**: `go version go1.27.5 linux/amd64` | **MoonBit**: `moon 0.1.20261218 (6ec65ea 2026-12-18)` | **Blood**: `blood 0.0.22 (#22a8a91f, store vintage #97d9c993)` | **Rust**: `rustc 1.98.0 (88d9e12ae 2026-08-18)` | **Cargo**: `cargo 1.98.0 (797e8a9bc 2026-08-05)` | **Node**: `v26.15.1` | **NSH**: `0.6.0 (Cargo.lock)`
- **Wasm tools**: `wasm-opt version 133` | `wasm-tools 1.263.0` | `LLD 23.1.8` | `wasmtime 50.0.1`
- **Compression / Strip**: `GNU strip (GNU Binutils) 2.46` | `std/compress (gzip-9)` | `std/compress (brotli-11)` | zstd (`std/compress`)
- **Benchmark Repo Commit**: `96890b0d4ecd6d64202333f46f317b2a44e024ee`
- **Rounds**: 5 ABBA rounds (warmup 1)

## Quality, Fairness & Cleanup Gates

| Gate | Status | Details |
| --- | --- | --- |
| Bit-exact checksums | PASS | 0 failure(s) |
| Perceus RC leaks (`TKY_RT_STATS=1`) | PASS | 0 failure(s) |
| Staging cleanup & lock release | PASS | `cleanupVerified=true` |
| 4-axis fairness reverse-audit | PASS | 152 verified / 0 pending |
| Inferiority triage counts | INFO | P0=74 (CRITICAL >=10x: 40), P1=75 |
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

> Highlights all non-JSPI workloads, compile metrics, and CLI commands where Tsukuyomi is **>= 1.50x slower** than the fastest comparable peer (sorted by ratio descending; **P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x). Summary: Native release **5**, Wasm-CM **1**, `--dev` **1**, Compile/CLI **11**, Parallel scaling **0**.

### 1. Native Release Runtime (`tky-native`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| P1 | suite-std | collections_core | 5.19 | `blood-native` | 2.24 | **2.32x** |
| P1 | suite-ui | heavy_ui_plot_editor_term | 4.23 | `rust-native` | 1.96 | **2.16x** |
| Watch | suite-parallel | rpc_pubsub | 2.36 | `blood-native` | 1.45 | **1.63x** |
| Watch | suite-ui | pokedex_filter | 3.50 | `rust-native` | 2.23 | **1.57x** |
| Watch | suite-core | w2_adt_memory | 13.44 | `go-native` | 8.88 | **1.51x** |

### 2. Wasm-CM Runtime (`tky-wasm-cm`)

| Severity | Suite | Workload | `tky-wasm-cm` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| P1 | suite-std | collections_core | 9.38 | `blood-wasm` | 4.58 | **2.05x** |

### 3. --dev Runtime (`tky-native` `__dev`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| P1 | suite-std | collections_core__dev | 15.78 | `go-native` | 4.98 | **3.17x** |

### 4. Parallel Scaling, Compile (`suite-compile`), & CLI Commands (`cli_commands`)

| Severity | Source | Workload | Metric | Target | Current ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 1324.71 | `js-node` (compiled: `blood-native` 563.33 ms, 2.35x) | 68.36 | **19.38x** |
| **P0** | `cli_commands` | dag_65pkg | `fmt (warm)` | `tky-native` | 30.62 | `moonbit-native` | 4.26 | **7.19x** |
| **P0** | `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 414.68 | `js-node` (compiled: `blood-native` 244.64 ms, 1.70x) | 64.65 | **6.41x** |
| **P0** | `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 904.07 | `rust-native` | 169.75 | **5.33x** |
| P1 | `cli_commands` | dag_65pkg | `fmt (cold)` | `tky-native` | 31.34 | `go-native` | 9.56 | **3.28x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 5.11 | `go-native` | 1.86 | **2.75x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 6.27 | `go-native` | 2.57 | **2.44x** |
| P1 | `suite-compile` | dag_65pkg | `cold_release_ms` | `tky-native` | 1254.88 | `blood-native` | 572.96 | **2.19x** |
| P1 | `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 163.06 | `rust-native` | 78.02 | **2.09x** |
| Watch | `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.35 | `blood-native` | 2.69 | **1.62x** |
| Watch | `cli_commands` | dag_65pkg | `check (warm)` | `tky-native` | 5.82 | `blood-native` | 3.67 | **1.59x** |

### Separated Structural Noise (JSPI Startup Floor & Wasm-GC Size)

- **`tky-wasm-jspi` (Node.js ~105 ms startup floor)**: **9** workload(s) >= 1.50x separated from runtime gaps (median 26.09–46.76 ms; ratio 1.94x–9.92x). Node.js process/JSPI startup dominates short workloads; see `tky-wasm-cm` above for pure Wasm execution speed.
- **Wasm-GC binary size & JSPI RSS baseline differences**: **127** Wasm `size_*` finding(s) (P0=67, P1=60) are tracked separately in `Binary & Wasm Artifact Sizes` / `Unresolved P0/P1 Findings` below because host-GC Wasm (`moonbit-wasm-gc` ~369 B) vs linear-memory runtime bundling is structural and should not obscure execution-speed gaps.

<details>
<summary>Separated `tky-wasm-jspi` runtime rows (9 items)</summary>

| Suite | Workload | `tky-wasm-jspi` ms | Fastest Wasm Peer | Peer ms | Ratio |
| --- | --- | ---: | --- | ---: | ---: |
| suite-core | w4_effect_handlers | 26.09 | `blood-wasm` | 2.63 | 9.92x |
| suite-std | collections_core | 41.53 | `blood-wasm` | 4.58 | 9.07x |
| suite-core | w5_simd_math | 30.72 | `blood-wasm` | 5.47 | 5.62x |
| suite-mono | mono_generic_hof_pipeline | 33.20 | `blood-wasm` | 8.38 | 3.96x |
| suite-mono | mono_aos_struct_scan | 43.32 | `blood-wasm` | 13.00 | 3.33x |
| suite-core | w3_buffer_scan | 34.95 | `moonbit-wasm-gc` | 11.40 | 3.07x |
| suite-mono | mono_narrow_array_i8_f32 | 42.98 | `blood-wasm` | 15.00 | 2.87x |
| suite-core | w2_adt_memory | 44.05 | `blood-wasm` | 15.38 | 2.86x |
| suite-mono | mono_generic_container_sort | 46.76 | `blood-wasm` | 24.09 | 1.94x |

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
| Staging directory | `/tmp/tky-bench-auto-20261231T002934Z-85d8d339` |
| Exclusive lock path | `/tmp/tky-nixos-bench-exclusive.lock` |
| Staging removed | `true` |
| Remaining `/tmp/tky-bench-*` | (empty) |
| Residual processes | `0` |
| Lock released | `true` |
| `cleanupVerified` | `true` |

## Compile & Artifact Sizes (`suite-compile`)

| Workload | Target | Cold Release ms | Warm Leaf ms | Warm Root ms | Cold Dev ms | Warm Leaf Dev ms | Check ms | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Check |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| minimal_hello | `tky-native` | 254.02 | - | - | 163.06 | - | - | 33,744 | 33,728 | - | - | - | ok |
| minimal_hello | `tky-wasm-jspi` | 147.66 | - | - | - | - | - | 17,767 | - | 7,287 | 7,661 | 6,853 | ok |
| minimal_hello | `tky-wasm-cm` | 138.97 | - | - | - | - | - | 32,666 | - | 11,529 | 12,087 | 10,812 | ok |
| minimal_hello | `rust-native` | 1357.43 | - | - | 78.02 | - | - | 429,712 | 336,384 | - | - | - | ok |
| minimal_hello | `go-native` | 1364.84 | - | - | 983.66 | - | - | 2,337,804 | 1,507,488 | - | - | - | ok |
| minimal_hello | `moonbit-native` | 960.36 | - | - | 845.42 | - | - | 304,376 | 174,576 | - | - | - | ok |
| minimal_hello | `moonbit-wasm-gc` | 647.47 | - | - | - | - | - | 369 | - | 333 | 320 | 292 | ok |
| minimal_hello | `blood-native` | 199.24 | - | - | 188.83 | - | - | 80,336 | 80,336 | - | - | - | ok |
| minimal_hello | `blood-wasm` | 203.70 | - | - | - | - | - | 4,506 | - | 2,082 | 2,123 | 1,950 | ok |
| dag_12pkg | `tky-native` | 314.42 | 92.86 | 54.75 | 228.18 | 62.20 | 112.32 | 73,520 | 73,504 | - | - | - | ok |
| dag_12pkg | `rust-native` | 1477.93 | 1377.02 | - | - | - | - | 468,936 | 373,048 | - | - | - | ok |
| dag_12pkg | `go-native` | 1393.67 | - | - | 997.14 | - | - | 2,433,484 | 1,568,928 | - | - | - | ok |
| dag_12pkg | `moonbit-native` | 1368.07 | - | - | - | - | - | 345,864 | 211,568 | - | - | - | ok |
| dag_12pkg | `moonbit-wasm-gc` | 715.06 | - | - | - | - | - | 14,069 | - | 6,162 | 6,557 | 5,866 | ok |
| dag_12pkg | `blood-native` | 227.92 | - | - | - | - | - | 135,120 | 135,120 | - | - | - | ok |
| dag_12pkg | `blood-wasm` | 274.62 | - | - | - | - | - | 45,353 | - | 13,937 | 15,297 | 12,875 | ok |
| dag_65pkg | `tky-native` | 1254.88 | 319.92 | 282.38 | 848.52 | 303.47 | 904.94 | 946,064 | 946,048 | - | - | - | ok |
| dag_65pkg | `rust-native` | 1768.81 | 1506.07 | - | - | - | - | 1,367,992 | 1,267,752 | - | - | - | ok |
| dag_65pkg | `go-native` | 1485.66 | - | - | 1089.00 | - | - | 2,797,423 | 1,872,032 | - | - | - | ok |
| dag_65pkg | `moonbit-native` | 7128.36 | - | - | - | - | - | 1,728,544 | 1,595,888 | - | - | - | ok |
| dag_65pkg | `moonbit-wasm-gc` | 838.32 | - | - | - | - | - | 110,183 | - | 22,685 | 32,363 | 14,832 | ok |
| dag_65pkg | `blood-native` | 572.96 | - | - | - | - | - | 294,928 | 294,928 | - | - | - | ok |
| dag_65pkg | `blood-wasm` | 613.47 | - | - | - | - | - | 209,876 | - | 26,461 | 38,408 | 21,503 | ok |

## Basic CLI Commands (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold ms | Warm ms | Check | Note |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 6.27 | 5.11 | ok |  |
| dag_12pkg | `check` | `tky-native` | `tky check` | 112.11 | 4.35 | ok |  |
| dag_12pkg | `test` | `tky-native` | `tky test` | 414.68 | 11.13 | ok |  |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 34.96 | 34.77 | ok |  |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.57 | 1.86 | ok |  |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1652.79 | 21.63 | ok |  |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 771.06 | 67.74 | ok |  |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 135.25 | 11.34 | ok |  |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 321.85 | 95.41 | ok |  |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 16.90 | 2.33 | ok |  |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 595.22 | 24.35 | ok |  |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1210.02 | 66.55 | ok |  |
| dag_12pkg | `check` | `blood-native` | `blood check` | 114.87 | 2.69 | ok |  |
| dag_12pkg | `test` | `blood-native` | `blood test` | 244.64 | 131.69 | ok |  |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 688.30 | 660.42 | ok |  |
| dag_12pkg | `test` | `js-node` | `node --test` | 64.65 | 62.56 | ok |  |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 31.34 | 30.62 | ok |  |
| dag_65pkg | `check` | `tky-native` | `tky check` | 904.07 | 5.82 | ok |  |
| dag_65pkg | `test` | `tky-native` | `tky test` | 1324.71 | 9.74 | ok |  |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 551.14 | 552.41 | ok |  |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 9.56 | 8.03 | ok |  |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1799.24 | 31.02 | ok |  |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 799.48 | 78.89 | ok |  |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 169.75 | 17.06 | ok |  |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1313.37 | 473.47 | ok |  |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 83.38 | 4.26 | ok |  |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 742.25 | 51.11 | ok |  |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3049.78 | 142.55 | ok |  |
| dag_65pkg | `check` | `blood-native` | `blood check` | 308.09 | 3.67 | ok |  |
| dag_65pkg | `test` | `blood-native` | `blood test` | 563.33 | 234.70 | ok |  |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 1291.08 | 1209.77 | ok |  |
| dag_65pkg | `test` | `js-node` | `node --test` | 68.36 | 66.16 | ok |  |

## Representative --dev vs --release Runtime Overhead

| Suite | Workload | Target | Release ms | Dev ms | Dev/Release |
| --- | --- | --- | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 99.29 | 132.13 | 1.33x |
| suite-core | w1_pure_cpu | `rust-native` | 81.84 | 154.97 | 1.89x |
| suite-core | w1_pure_cpu | `go-native` | 132.47 | 153.43 | 1.16x |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.66 | 129.92 | 1.59x |
| suite-core | w1_pure_cpu | `blood-native` | 124.65 | 157.39 | 1.26x |
| suite-core | w2_adt_memory | `tky-native` | 13.44 | 15.06 | 1.12x |
| suite-core | w2_adt_memory | `rust-native` | 11.30 | 17.73 | 1.57x |
| suite-core | w2_adt_memory | `go-native` | 8.88 | 14.21 | 1.60x |
| suite-core | w2_adt_memory | `moonbit-native` | 14.64 | 16.40 | 1.12x |
| suite-core | w2_adt_memory | `blood-native` | 11.52 | 14.44 | 1.25x |
| suite-std | collections_core | `tky-native` | 5.19 | 15.78 | 3.04x |
| suite-std | collections_core | `rust-native` | 4.49 | 10.09 | 2.25x |
| suite-std | collections_core | `go-native` | 3.47 | 4.98 | 1.44x |
| suite-std | collections_core | `moonbit-native` | 3.83 | 6.83 | 1.78x |
| suite-std | collections_core | `blood-native` | 2.24 | 5.63 | 2.51x |

## Runtime & Competitor Ratios

| Suite | Workload | Target | Profile | Runtime | Median ms | Min ms | P95 ms | Max ms | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | `tky/nsh` | Compile ms | Peak RSS KiB | Peak RSS MiB | Live Allocs |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | release | native | 99.29 | 98.99 | 104.45 | 105.58 | 0.75x | 1.22x | 0.80x | 1.21x | 0.37x | - | 714.10 | 2352.00 | 2.30 | 0 |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | release | wasmtime | 127.68 | 126.41 | 132.12 | 132.57 | - | 0.82x | 0.78x | - | - | - | 581.16 | 20568.00 | 20.09 | - |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | release | node-jspi | 153.23 | 152.91 | 155.21 | 155.65 | - | 0.99x | 0.94x | - | - | - | 554.16 | 65240.00 | 63.71 | - |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | release | wasmtime-gc | 155.04 | 154.24 | 155.42 | 155.47 | - | - | - | - | - | - | 664.29 | 17820.00 | 17.40 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | release | wasmtime-wasip1 | 162.70 | 159.59 | 163.81 | 164.05 | - | - | - | - | - | - | 218.60 | 18592.00 | 18.16 | - |
| suite-core | w1_pure_cpu | `rust-native` | release | native | 81.84 | 81.68 | 81.97 | 81.99 | - | - | - | - | - | - | 10.52 | 2216.00 | 2.16 | - |
| suite-core | w1_pure_cpu | `go-native` | release | native | 132.47 | 130.45 | 134.67 | 135.00 | - | - | - | - | - | - | 38.58 | 2136.00 | 2.09 | - |
| suite-core | w1_pure_cpu | `moonbit-native` | release | native | 81.66 | 81.45 | 82.06 | 82.16 | - | - | - | - | - | - | 1143.20 | 2188.00 | 2.14 | - |
| suite-core | w1_pure_cpu | `blood-native` | release | native | 124.65 | 124.41 | 125.75 | 125.96 | - | - | - | - | - | - | 72.28 | 1860.00 | 1.82 | - |
| suite-core | w1_pure_cpu | `js-node` | release | node-v8 | 264.92 | 263.80 | 266.73 | 267.12 | - | - | - | - | - | - | - | 66912.00 | 65.34 | - |
| suite-core | w2_adt_memory | `tky-native` | release | native | 13.44 | 13.32 | 15.01 | 15.04 | 1.51x | 0.92x | 1.17x | 1.19x | 0.22x | - | 714.10 | 23184.00 | 22.64 | 0 |
| suite-core | w2_adt_memory | `tky-wasm-cm` | release | wasmtime | 15.18 | 13.91 | 16.81 | 16.84 | - | 0.68x | 0.99x | - | - | - | 581.16 | 38956.00 | 38.04 | - |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | release | node-jspi | 44.05 | 42.09 | 45.19 | 45.21 | - | 1.97x | 2.86x | - | - | - | 554.16 | 84404.00 | 82.43 | - |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | release | wasmtime-gc | 22.36 | 22.01 | 23.16 | 23.22 | - | - | - | - | - | - | 664.29 | 45548.00 | 44.48 | - |
| suite-core | w2_adt_memory | `blood-wasm` | release | wasmtime-wasip1 | 15.38 | 14.13 | 16.56 | 16.85 | - | - | - | - | - | - | 820.88 | 30872.00 | 30.15 | - |
| suite-core | w2_adt_memory | `rust-native` | release | native | 11.30 | 10.88 | 11.39 | 11.40 | - | - | - | - | - | - | 10.52 | 14488.00 | 14.15 | - |
| suite-core | w2_adt_memory | `go-native` | release | native | 8.88 | 8.74 | 8.98 | 9.00 | - | - | - | - | - | - | 38.58 | 12632.00 | 12.34 | - |
| suite-core | w2_adt_memory | `moonbit-native` | release | native | 14.64 | 11.85 | 16.08 | 16.33 | - | - | - | - | - | - | 1143.20 | 20684.00 | 20.20 | - |
| suite-core | w2_adt_memory | `blood-native` | release | native | 11.52 | 9.93 | 11.88 | 11.92 | - | - | - | - | - | - | 72.28 | 14404.00 | 14.07 | - |
| suite-core | w2_adt_memory | `js-node` | release | node-v8 | 61.81 | 59.98 | 64.99 | 65.64 | - | - | - | - | - | - | - | 106732.00 | 104.23 | - |
| suite-core | w3_buffer_scan | `tky-native` | release | native | 7.74 | 7.61 | 8.65 | 8.76 | 0.96x | 1.06x | 1.13x | 1.01x | 0.14x | - | 714.10 | 9984.00 | 9.75 | 0 |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | release | wasmtime | 10.38 | 10.01 | 10.75 | 10.79 | - | 0.91x | 0.77x | - | - | - | 581.16 | 28328.00 | 27.66 | - |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | release | node-jspi | 34.95 | 34.68 | 37.37 | 37.72 | - | 3.07x | 2.59x | - | - | - | 554.16 | 72652.00 | 70.95 | - |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 11.40 | 10.94 | 12.06 | 12.17 | - | - | - | - | - | - | 664.29 | 25208.00 | 24.62 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | release | wasmtime-wasip1 | 13.52 | 13.27 | 13.59 | 13.61 | - | - | - | - | - | - | 833.70 | 26040.00 | 25.43 | - |
| suite-core | w3_buffer_scan | `rust-native` | release | native | 7.63 | 7.26 | 7.71 | 7.72 | - | - | - | - | - | - | 10.52 | 9884.00 | 9.65 | - |
| suite-core | w3_buffer_scan | `go-native` | release | native | 8.03 | 7.77 | 8.25 | 8.29 | - | - | - | - | - | - | 38.58 | 10328.00 | 10.09 | - |
| suite-core | w3_buffer_scan | `moonbit-native` | release | native | 7.30 | 7.07 | 7.75 | 7.80 | - | - | - | - | - | - | 1143.20 | 9792.00 | 9.56 | - |
| suite-core | w3_buffer_scan | `blood-native` | release | native | 6.85 | 6.83 | 7.82 | 7.84 | - | - | - | - | - | - | 72.28 | 9604.00 | 9.38 | - |
| suite-core | w3_buffer_scan | `js-node` | release | node-v8 | 54.99 | 54.59 | 55.47 | 55.54 | - | - | - | - | - | - | - | 76020.00 | 74.24 | - |
| suite-core | w4_effect_handlers | `tky-native` | release | native | 1.13 | 1.08 | 1.69 | 1.82 | 0.83x | 1.01x | 1.02x | 1.01x | 0.04x | - | 714.10 | 2484.00 | 2.43 | 0 |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | release | wasmtime | 3.30 | 3.00 | 3.56 | 3.58 | - | 1.07x | 1.25x | - | - | - | 581.16 | 20560.00 | 20.08 | - |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | release | node-jspi | 26.09 | 25.50 | 30.14 | 30.79 | - | 8.44x | 9.92x | - | - | - | 554.16 | 63640.00 | 62.15 | - |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | release | wasmtime-gc | 3.09 | 2.53 | 3.32 | 3.37 | - | - | - | - | - | - | 664.29 | 17748.00 | 17.33 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | release | wasmtime-wasip1 | 2.63 | 2.50 | 2.94 | 2.95 | - | - | - | - | - | - | 806.28 | 18448.00 | 18.02 | - |
| suite-core | w4_effect_handlers | `rust-native` | release | native | 1.12 | 1.11 | 1.12 | 1.12 | - | - | - | - | - | - | 10.52 | 2240.00 | 2.19 | - |
| suite-core | w4_effect_handlers | `go-native` | release | native | 1.36 | 1.35 | 1.41 | 1.42 | - | - | - | - | - | - | 38.58 | 2136.00 | 2.09 | - |
| suite-core | w4_effect_handlers | `moonbit-native` | release | native | 1.12 | 1.05 | 1.28 | 1.29 | - | - | - | - | - | - | 1143.20 | 2188.00 | 2.14 | - |
| suite-core | w4_effect_handlers | `blood-native` | release | native | 1.11 | 1.08 | 1.75 | 1.83 | - | - | - | - | - | - | 72.28 | 1860.00 | 1.82 | - |
| suite-core | w4_effect_handlers | `js-node` | release | node-v8 | 28.55 | 28.04 | 29.32 | 29.45 | - | - | - | - | - | - | - | 61152.00 | 59.72 | - |
| suite-core | w5_simd_math | `tky-native` | release | native | 3.64 | 3.55 | 4.31 | 4.48 | 0.95x | 1.04x | 1.27x | 0.97x | 0.09x | - | 714.10 | 2356.00 | 2.30 | 0 |
| suite-core | w5_simd_math | `tky-wasm-cm` | release | wasmtime | 6.70 | 6.18 | 6.91 | 6.94 | - | 1.11x | 1.22x | - | - | - | 581.16 | 20168.00 | 19.70 | - |
| suite-core | w5_simd_math | `tky-wasm-jspi` | release | node-jspi | 30.72 | 29.41 | 30.85 | 30.86 | - | 5.10x | 5.62x | - | - | - | 554.16 | 64940.00 | 63.42 | - |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | release | wasmtime-gc | 6.02 | 5.31 | 6.25 | 6.28 | - | - | - | - | - | - | 664.29 | 17612.00 | 17.20 | - |
| suite-core | w5_simd_math | `blood-wasm` | release | wasmtime-wasip1 | 5.47 | 5.20 | 5.81 | 5.84 | - | - | - | - | - | - | 810.26 | 18648.00 | 18.21 | - |
| suite-core | w5_simd_math | `rust-native` | release | native | 3.75 | 3.64 | 3.86 | 3.87 | - | - | - | - | - | - | 10.52 | 2232.00 | 2.18 | - |
| suite-core | w5_simd_math | `go-native` | release | native | 3.85 | 3.82 | 3.91 | 3.92 | - | - | - | - | - | - | 38.58 | 2136.00 | 2.09 | - |
| suite-core | w5_simd_math | `moonbit-native` | release | native | 3.50 | 3.47 | 3.57 | 3.58 | - | - | - | - | - | - | 1143.20 | 2156.00 | 2.11 | - |
| suite-core | w5_simd_math | `blood-native` | release | native | 2.87 | 2.82 | 3.75 | 3.79 | - | - | - | - | - | - | 72.28 | 1860.00 | 1.82 | - |
| suite-core | w5_simd_math | `js-node` | release | node-v8 | 39.35 | 38.26 | 39.90 | 39.93 | - | - | - | - | - | - | - | 69148.00 | 67.53 | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | dev | native | 132.13 | 132.00 | 132.99 | 133.02 | 0.86x | 1.02x | 0.84x | 0.85x | - | - | 498.24 | 2340.00 | 2.29 | 0 |
| suite-core | w1_pure_cpu__dev | `rust-native` | dev | native | 154.97 | 154.32 | 156.44 | 156.62 | - | - | - | - | - | - | 10.41 | 2200.00 | 2.15 | - |
| suite-core | w1_pure_cpu__dev | `go-native` | dev | native | 153.43 | 149.22 | 156.31 | 156.83 | - | - | - | - | - | - | 50.72 | 2264.00 | 2.21 | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | dev | native | 129.92 | 129.29 | 138.14 | 139.97 | - | - | - | - | - | - | 826.91 | 2380.00 | 2.32 | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | dev | native | 157.39 | 152.63 | 158.83 | 159.02 | - | - | - | - | - | - | 73.09 | 2292.00 | 2.24 | - |
| suite-core | w2_adt_memory__dev | `tky-native` | dev | native | 15.06 | 11.74 | 16.33 | 16.54 | 1.06x | 0.92x | 1.04x | 0.85x | - | - | 498.24 | 23260.00 | 22.71 | 0 |
| suite-core | w2_adt_memory__dev | `rust-native` | dev | native | 17.73 | 16.82 | 18.20 | 18.29 | - | - | - | - | - | - | 10.81 | 14632.00 | 14.29 | - |
| suite-core | w2_adt_memory__dev | `go-native` | dev | native | 14.21 | 13.84 | 14.40 | 14.41 | - | - | - | - | - | - | 15.29 | 12760.00 | 12.46 | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | dev | native | 16.40 | 14.67 | 17.25 | 17.31 | - | - | - | - | - | - | 41.68 | 20704.00 | 20.22 | - |
| suite-core | w2_adt_memory__dev | `blood-native` | dev | native | 14.44 | 13.30 | 14.97 | 15.00 | - | - | - | - | - | - | 3.35 | 14708.00 | 14.36 | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | release | native | 9.04 | 8.97 | 10.16 | 10.40 | 1.02x | 0.39x | 1.34x | 1.10x | 0.06x | - | 574.88 | 9576.00 | 9.35 | 0 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | release | wasmtime | 10.15 | 9.54 | 11.19 | 11.23 | - | 0.09x | 0.78x | - | - | - | 454.65 | 28212.00 | 27.55 | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | release | node-jspi | 43.32 | 42.63 | 46.33 | 46.39 | - | 0.39x | 3.33x | - | - | - | 408.34 | 73424.00 | 71.70 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 110.92 | 109.51 | 112.67 | 113.01 | - | - | - | - | - | - | 679.19 | 50608.00 | 49.42 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | release | wasmtime-wasip1 | 13.00 | 12.65 | 13.70 | 13.86 | - | - | - | - | - | - | 220.10 | 26228.00 | 25.61 | - |
| suite-mono | mono_aos_struct_scan | `rust-native` | release | native | 8.20 | 8.10 | 8.35 | 8.38 | - | - | - | - | - | - | 10.82 | 9884.00 | 9.65 | - |
| suite-mono | mono_aos_struct_scan | `go-native` | release | native | 8.82 | 8.41 | 9.14 | 9.16 | - | - | - | - | - | - | 38.97 | 10388.00 | 10.14 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | release | native | 23.17 | 23.07 | 23.52 | 23.57 | - | - | - | - | - | - | 1188.84 | 15568.00 | 15.20 | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | release | native | 6.73 | 6.55 | 7.10 | 7.11 | - | - | - | - | - | - | 74.35 | 9616.00 | 9.39 | - |
| suite-mono | mono_aos_struct_scan | `js-node` | release | node-v8 | 140.12 | 139.12 | 163.19 | 166.57 | - | - | - | - | - | - | - | 278664.00 | 272.13 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | release | native | 12.38 | 11.82 | 13.20 | 13.39 | 0.84x | 0.88x | 1.17x | 0.92x | 0.16x | - | 574.88 | 9612.00 | 9.39 | 0 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | release | wasmtime | 15.67 | 14.96 | 16.81 | 16.84 | - | 0.65x | 1.04x | - | - | - | 454.65 | 30220.00 | 29.51 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | release | node-jspi | 42.98 | 41.10 | 44.22 | 44.51 | - | 1.78x | 2.87x | - | - | - | 408.34 | 75808.00 | 74.03 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | release | wasmtime-gc | 24.14 | 23.10 | 25.58 | 25.90 | - | - | - | - | - | - | 679.19 | 27364.00 | 26.72 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | release | wasmtime-wasip1 | 15.00 | 14.20 | 15.07 | 15.08 | - | - | - | - | - | - | 800.21 | 26032.00 | 25.42 | - |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | release | native | 13.52 | 13.16 | 13.77 | 13.83 | - | - | - | - | - | - | 10.82 | 11804.00 | 11.53 | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | release | native | 14.73 | 14.58 | 14.96 | 14.98 | - | - | - | - | - | - | 38.97 | 12308.00 | 12.02 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | release | native | 14.12 | 13.94 | 14.17 | 14.18 | - | - | - | - | - | - | 1188.84 | 9764.00 | 9.54 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | release | native | 10.57 | 9.99 | 11.30 | 11.33 | - | - | - | - | - | - | 74.35 | 9616.00 | 9.39 | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | release | node-v8 | 77.79 | 77.17 | 78.77 | 78.91 | - | - | - | - | - | - | - | 78296.00 | 76.46 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | release | native | 5.14 | 4.76 | 5.92 | 6.11 | 0.99x | 0.56x | 1.18x | 1.05x | 0.07x | - | 574.88 | 8988.00 | 8.78 | 0 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | release | wasmtime | 7.84 | 7.13 | 8.84 | 8.84 | - | 0.30x | 0.94x | - | - | - | 454.65 | 29820.00 | 29.12 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | release | node-jspi | 33.20 | 31.81 | 35.46 | 36.00 | - | 1.25x | 3.96x | - | - | - | 408.34 | 75016.00 | 73.26 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | release | wasmtime-gc | 26.53 | 25.56 | 27.03 | 27.05 | - | - | - | - | - | - | 679.19 | 43272.00 | 42.26 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | release | wasmtime-wasip1 | 8.38 | 7.87 | 8.54 | 8.55 | - | - | - | - | - | - | 822.54 | 26236.00 | 25.62 | - |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | release | native | 4.89 | 4.34 | 5.14 | 5.16 | - | - | - | - | - | - | 10.82 | 13980.00 | 13.65 | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | release | native | 5.21 | 5.08 | 5.40 | 5.43 | - | - | - | - | - | - | 38.97 | 14740.00 | 14.39 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | release | native | 9.14 | 8.93 | 9.49 | 9.50 | - | - | - | - | - | - | 1188.84 | 17528.00 | 17.12 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | release | native | 4.37 | 3.78 | 5.05 | 5.08 | - | - | - | - | - | - | 74.35 | 9680.00 | 9.45 | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | release | node-v8 | 68.66 | 68.10 | 69.10 | 69.21 | - | - | - | - | - | - | - | 132232.00 | 129.13 | - |
| suite-mono | mono_generic_container_sort | `tky-native` | release | native | 14.84 | 14.31 | 15.34 | 15.44 | 0.96x | 0.69x | 0.93x | 1.25x | 0.17x | - | 574.88 | 6376.00 | 6.23 | 0 |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | release | wasmtime | 23.04 | 22.96 | 24.17 | 24.24 | - | 0.35x | 0.96x | - | - | - | 454.65 | 25092.00 | 24.50 | - |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | release | node-jspi | 46.76 | 46.44 | 49.75 | 50.28 | - | 0.71x | 1.94x | - | - | - | 408.34 | 70380.00 | 68.73 | - |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | release | wasmtime-gc | 66.09 | 65.20 | 66.59 | 66.61 | - | - | - | - | - | - | 679.19 | 31876.00 | 31.13 | - |
| suite-mono | mono_generic_container_sort | `blood-wasm` | release | wasmtime-wasip1 | 24.09 | 23.43 | 24.44 | 24.52 | - | - | - | - | - | - | 829.55 | 22704.00 | 22.17 | - |
| suite-mono | mono_generic_container_sort | `rust-native` | release | native | 11.83 | 11.76 | 11.88 | 11.89 | - | - | - | - | - | - | 10.82 | 6684.00 | 6.53 | - |
| suite-mono | mono_generic_container_sort | `go-native` | release | native | 15.53 | 15.23 | 15.67 | 15.69 | - | - | - | - | - | - | 38.97 | 7188.00 | 7.02 | - |
| suite-mono | mono_generic_container_sort | `moonbit-native` | release | native | 21.49 | 21.13 | 21.62 | 21.63 | - | - | - | - | - | - | 1188.84 | 8148.00 | 7.96 | - |
| suite-mono | mono_generic_container_sort | `blood-native` | release | native | 16.03 | 15.86 | 16.95 | 16.96 | - | - | - | - | - | - | 74.35 | 6608.00 | 6.45 | - |
| suite-mono | mono_generic_container_sort | `js-node` | release | node-v8 | 88.82 | 85.82 | 90.97 | 91.00 | - | - | - | - | - | - | - | 106276.00 | 103.79 | - |
| suite-parallel | fiber_spawn_join | `tky-native` | release | native | 3.45 | 3.14 | 3.47 | 3.47 | 1.19x | - | 1.21x | 0.93x | - | - | 2271.71 | 7868.00 | 7.68 | 0 |
| suite-parallel | fiber_spawn_join | `rust-native` | release | native | 3.72 | 3.64 | 3.81 | 3.82 | - | - | - | - | - | - | 16.47 | 5688.00 | 5.55 | - |
| suite-parallel | fiber_spawn_join | `go-native` | release | native | 2.90 | 2.85 | 2.97 | 2.97 | - | - | - | - | - | - | 39.02 | 5084.00 | 4.96 | - |
| suite-parallel | fiber_spawn_join | `blood-native` | release | native | 2.86 | 2.74 | 3.14 | 3.16 | - | - | - | - | - | - | 118.52 | 3712.00 | 3.63 | - |
| suite-parallel | parallel_map_chunked | `tky-native` | release | native | 2.62 | 2.55 | 3.07 | 3.09 | 0.95x | - | 0.99x | 1.03x | - | - | 2271.71 | 3132.00 | 3.06 | 0 |
| suite-parallel | parallel_map_chunked | `rust-native` | release | native | 2.55 | 2.51 | 2.62 | 2.62 | - | - | - | - | - | - | 16.47 | 3436.00 | 3.36 | - |
| suite-parallel | parallel_map_chunked | `go-native` | release | native | 2.76 | 2.74 | 3.40 | 3.54 | - | - | - | - | - | - | 39.02 | 2652.00 | 2.59 | - |
| suite-parallel | parallel_map_chunked | `blood-native` | release | native | 2.65 | 2.47 | 3.42 | 3.45 | - | - | - | - | - | - | 118.52 | 2816.00 | 2.75 | - |
| suite-parallel | work_stealing_scale | `tky-native` | release | native | 3.21 | 3.19 | 3.26 | 3.27 | 0.90x | - | 1.02x | 1.01x | - | - | 2271.71 | 3068.00 | 3.00 | 0 |
| suite-parallel | work_stealing_scale | `rust-native` | release | native | 3.18 | 3.14 | 3.21 | 3.22 | - | - | - | - | - | - | 16.47 | 3100.00 | 3.03 | - |
| suite-parallel | work_stealing_scale | `go-native` | release | native | 3.56 | 3.53 | 3.57 | 3.57 | - | - | - | - | - | - | 39.02 | 2780.00 | 2.71 | - |
| suite-parallel | work_stealing_scale | `blood-native` | release | native | 3.16 | 3.12 | 3.19 | 3.20 | - | - | - | - | - | - | 118.52 | 2688.00 | 2.63 | - |
| suite-parallel | rpc_pubsub | `tky-native` | release | native | 2.36 | 2.28 | 3.14 | 3.32 | 1.48x | - | 1.63x | 1.52x | 0.10x | - | 2271.71 | 2860.00 | 2.79 | 0 |
| suite-parallel | rpc_pubsub | `rust-native` | release | native | 1.55 | 1.44 | 1.62 | 1.63 | - | - | - | - | - | - | 16.47 | 3296.00 | 3.22 | - |
| suite-parallel | rpc_pubsub | `go-native` | release | native | 1.59 | 1.56 | 2.26 | 2.40 | - | - | - | - | - | - | 39.02 | 2268.00 | 2.21 | - |
| suite-parallel | rpc_pubsub | `blood-native` | release | native | 1.45 | 1.40 | 1.98 | 2.00 | - | - | - | - | - | - | 118.52 | 2484.00 | 2.43 | - |
| suite-parallel | rpc_pubsub | `js-node` | release | node-v8 | 24.02 | 23.24 | 24.50 | 24.54 | - | - | - | - | - | - | - | 59588.00 | 58.19 | - |
| suite-std | collections_core | `tky-native` | release | native | 5.19 | 5.04 | 6.03 | 6.23 | 1.50x | 1.36x | 2.32x | 1.16x | 0.16x | - | 1968.27 | 4688.00 | 4.58 | 0 |
| suite-std | collections_core | `tky-wasm-cm` | release | wasmtime | 9.38 | 8.93 | 10.61 | 10.63 | - | 0.65x | 2.05x | - | - | - | 1890.99 | 23828.00 | 23.27 | - |
| suite-std | collections_core | `tky-wasm-jspi` | release | node-jspi | 41.53 | 39.74 | 43.18 | 43.43 | - | 2.88x | 9.07x | - | - | - | 1875.12 | 78556.00 | 76.71 | - |
| suite-std | collections_core | `rust-native` | release | native | 4.49 | 3.49 | 4.93 | 4.96 | - | - | - | - | - | - | 11.58 | 3948.00 | 3.86 | - |
| suite-std | collections_core | `go-native` | release | native | 3.47 | 3.35 | 3.56 | 3.56 | - | - | - | - | - | - | 38.32 | 4180.00 | 4.08 | - |
| suite-std | collections_core | `moonbit-native` | release | native | 3.83 | 3.78 | 4.02 | 4.06 | - | - | - | - | - | - | 1169.13 | 4068.00 | 3.97 | - |
| suite-std | collections_core | `moonbit-wasm-gc` | release | wasmtime-gc | 14.41 | 14.16 | 14.57 | 14.60 | - | - | - | - | - | - | 668.88 | 23700.00 | 23.14 | - |
| suite-std | collections_core | `blood-native` | release | native | 2.24 | 2.21 | 2.56 | 2.63 | - | - | - | - | - | - | 233.67 | 2772.00 | 2.71 | - |
| suite-std | collections_core | `blood-wasm` | release | wasmtime-wasip1 | 4.58 | 4.41 | 6.26 | 6.36 | - | - | - | - | - | - | 282.25 | 19464.00 | 19.01 | - |
| suite-std | collections_core | `js-node` | release | node-v8 | 32.26 | 30.08 | 33.49 | 33.70 | - | - | - | - | - | - | - | 70344.00 | 68.70 | - |
| suite-std | text_unicode_glob_regex | `tky-native` | release | native | 11.64 | 11.38 | 11.85 | 11.89 | 0.23x | - | - | 1.04x | 0.38x | - | 2226.10 | 2824.00 | 2.76 | 0 |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | release | wasmtime | 26.74 | 26.38 | 28.38 | 28.46 | - | - | - | - | - | - | 2170.49 | 21400.00 | 20.90 | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | release | node-jspi | 52.42 | 51.52 | 56.03 | 56.04 | - | - | - | - | - | - | 2135.89 | 70120.00 | 68.48 | - |
| suite-std | text_unicode_glob_regex | `rust-native` | release | native | 11.18 | 10.39 | 11.74 | 11.84 | - | - | - | - | - | - | 19.10 | 4040.00 | 3.95 | - |
| suite-std | text_unicode_glob_regex | `go-native` | release | native | 50.31 | 50.07 | 52.24 | 52.52 | - | - | - | - | - | - | 43.03 | 2548.00 | 2.49 | - |
| suite-std | text_unicode_glob_regex | `js-node` | release | node-v8 | 30.41 | 30.25 | 32.41 | 32.71 | - | - | - | - | - | - | - | 63672.00 | 62.18 | - |
| suite-std | serde_schema_formats | `tky-native` | release | native | 21.29 | 20.96 | 22.13 | 22.33 | - | - | - | 1.28x | - | - | 2377.33 | 2520.00 | 2.46 | 0 |
| suite-std | serde_schema_formats | `tky-wasm-cm` | release | wasmtime | 39.86 | 39.01 | 42.16 | 42.25 | - | - | - | - | - | - | 2223.45 | 21388.00 | 20.89 | - |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | release | node-jspi | 75.73 | 75.19 | 77.38 | 77.55 | - | - | - | - | - | - | 2218.03 | 77076.00 | 75.27 | - |
| suite-std | serde_schema_formats | `rust-native` | release | native | 16.67 | 14.91 | 17.38 | 17.55 | - | - | - | - | - | - | 27.10 | 2688.00 | 2.63 | - |
| suite-std | value_parsers | `tky-native` | release | native | 8.53 | 8.47 | 10.54 | 11.00 | 1.09x | 0.56x | - | 1.00x | 0.17x | - | 1678.38 | 2024.00 | 1.98 | 0 |
| suite-std | value_parsers | `tky-wasm-cm` | release | wasmtime | 15.16 | 14.45 | 16.41 | 16.44 | - | 0.32x | - | - | - | - | 1569.67 | 20008.00 | 19.54 | - |
| suite-std | value_parsers | `tky-wasm-jspi` | release | node-jspi | 39.26 | 38.78 | 42.12 | 42.73 | - | 0.82x | - | - | - | - | 1757.81 | 66352.00 | 64.80 | - |
| suite-std | value_parsers | `rust-native` | release | native | 8.56 | 7.27 | 9.10 | 9.20 | - | - | - | - | - | - | 16.97 | 2240.00 | 2.19 | - |
| suite-std | value_parsers | `go-native` | release | native | 7.84 | 7.65 | 7.99 | 7.99 | - | - | - | - | - | - | 41.13 | 7120.00 | 6.95 | - |
| suite-std | value_parsers | `moonbit-native` | release | native | 15.35 | 15.22 | 15.83 | 15.88 | - | - | - | - | - | - | 1077.22 | 2156.00 | 2.11 | - |
| suite-std | value_parsers | `moonbit-wasm-gc` | release | wasmtime-gc | 48.08 | 46.18 | 49.33 | 49.45 | - | - | - | - | - | - | 678.39 | 18056.00 | 17.63 | - |
| suite-std | value_parsers | `js-node` | release | node-v8 | 49.73 | 45.75 | 51.91 | 51.93 | - | - | - | - | - | - | - | 68276.00 | 66.68 | - |
| suite-std | crypto_compress | `tky-native` | release | native | 4.38 | 4.32 | 4.51 | 4.52 | - | - | - | 1.32x | - | - | 1556.09 | 5356.00 | 5.23 | 0 |
| suite-std | crypto_compress | `rust-native` | release | native | 3.33 | 3.27 | 3.34 | 3.35 | - | - | - | - | - | - | 19.53 | 2712.00 | 2.65 | - |
| suite-std | wasm_boundary_arena | `tky-native` | release | native | 2.29 | 2.23 | 3.87 | 4.26 | 0.90x | 1.00x | 1.00x | 1.00x | 0.08x | - | 529.89 | 2020.00 | 1.97 | 0 |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | release | wasmtime | 4.29 | 4.26 | 4.75 | 4.85 | - | 0.81x | 1.11x | - | - | - | 438.76 | 20316.00 | 19.84 | - |
| suite-std | wasm_boundary_arena | `rust-native` | release | native | 2.30 | 2.21 | 2.31 | 2.31 | - | - | - | - | - | - | 11.31 | 2208.00 | 2.16 | - |
| suite-std | wasm_boundary_arena | `go-native` | release | native | 2.55 | 2.51 | 2.57 | 2.57 | - | - | - | - | - | - | 40.06 | 2120.00 | 2.07 | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | release | native | 2.30 | 2.27 | 2.39 | 2.40 | - | - | - | - | - | - | 1069.70 | 2176.00 | 2.13 | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | release | wasmtime-gc | 5.32 | 5.19 | 5.41 | 5.41 | - | - | - | - | - | - | 662.20 | 17896.00 | 17.48 | - |
| suite-std | wasm_boundary_arena | `blood-native` | release | native | 2.29 | 2.27 | 2.40 | 2.41 | - | - | - | - | - | - | 203.70 | 1856.00 | 1.81 | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | release | wasmtime-wasip1 | 3.85 | 3.63 | 5.66 | 5.67 | - | - | - | - | - | - | 215.72 | 18620.00 | 18.18 | - |
| suite-std | wasm_boundary_arena | `js-node` | release | node-v8 | 28.27 | 27.96 | 29.11 | 29.22 | - | - | - | - | - | - | - | 64176.00 | 62.67 | - |
| suite-std | collections_core__dev | `tky-native` | dev | native | 15.78 | 15.73 | 15.84 | 15.85 | 3.17x | 2.31x | 2.80x | 1.56x | - | - | 1404.22 | 4972.00 | 4.86 | 0 |
| suite-std | collections_core__dev | `rust-native` | dev | native | 10.09 | 9.79 | 10.41 | 10.47 | - | - | - | - | - | - | 11.11 | 3976.00 | 3.88 | - |
| suite-std | collections_core__dev | `go-native` | dev | native | 4.98 | 4.89 | 5.40 | 5.49 | - | - | - | - | - | - | 52.43 | 4300.00 | 4.20 | - |
| suite-std | collections_core__dev | `moonbit-native` | dev | native | 6.83 | 6.78 | 7.02 | 7.04 | - | - | - | - | - | - | 828.96 | 4204.00 | 4.11 | - |
| suite-std | collections_core__dev | `blood-native` | dev | native | 5.63 | 5.55 | 5.68 | 5.69 | - | - | - | - | - | - | 75.46 | 3040.00 | 2.97 | - |
| suite-ui | pokedex_ui | `tky-native` | release | native | 59.55 | 58.99 | 60.24 | 60.35 | - | - | - | - | - | 0.35x | 6942.78 | 4500.00 | 4.39 | 0 |
| suite-ui | pokedex_ui | `nsh-native` | release | native | 170.78 | 169.28 | 171.80 | 172.01 | - | - | - | - | - | - | 80.88 | 15344.00 | 14.98 | - |
| suite-ui | pokedex_filter | `tky-native` | release | native | 3.50 | 3.44 | 3.55 | 3.56 | - | - | - | 1.57x | - | - | 557.01 | 3120.00 | 3.05 | 0 |
| suite-ui | pokedex_filter | `rust-native` | release | native | 2.23 | 2.21 | 2.27 | 2.27 | - | - | - | - | - | - | 15.94 | 2320.00 | 2.27 | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | release | native | 4.23 | 4.22 | 4.28 | 4.28 | - | - | - | 2.16x | - | - | 1579.80 | 2172.00 | 2.12 | 0 |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | release | native | 1.96 | 1.95 | 2.00 | 2.01 | - | - | - | - | - | - | 11.17 | 2216.00 | 2.16 | - |
| suite-ui | media_svg_canvas | `tky-native` | release | native | 5.48 | 5.44 | 5.58 | 5.58 | - | - | - | 1.13x | - | - | 2343.00 | 1972.00 | 1.93 | 0 |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | release | wasmtime | 10.57 | 10.45 | 10.72 | 10.73 | - | - | - | - | - | - | 2266.09 | 20140.00 | 19.67 | - |
| suite-ui | media_svg_canvas | `rust-native` | release | native | 4.87 | 4.75 | 4.89 | 4.90 | - | - | - | - | - | - | 12.13 | 2216.00 | 2.16 | - |

## Binary & Wasm Artifact Sizes

| Suite | Workload | Target | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Wasm Imports |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 86,424 | 86,408 | - | - | - | - |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 85,041 | - | 26,544 | 29,220 | 24,941 | 42 |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 61,219 | - | 21,163 | 23,297 | 19,914 | 5 |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | 17,819 | - | 7,445 | 8,016 | 6,813 | 2 |
| suite-core | w1_pure_cpu | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w1_pure_cpu | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w1_pure_cpu | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w1_pure_cpu | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w1_pure_cpu | `js-node` | - | - | - | - | - | - |
| suite-core | w2_adt_memory | `tky-native` | 86,424 | 86,408 | - | - | - | - |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 85,041 | - | 26,544 | 29,220 | 24,941 | 42 |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 61,219 | - | 21,163 | 23,297 | 19,914 | 5 |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w2_adt_memory | `blood-wasm` | 19,153 | - | 7,914 | 8,556 | 7,273 | 2 |
| suite-core | w2_adt_memory | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w2_adt_memory | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w2_adt_memory | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w2_adt_memory | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w2_adt_memory | `js-node` | - | - | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 86,424 | 86,408 | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 85,041 | - | 26,544 | 29,220 | 24,941 | 42 |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 61,219 | - | 21,163 | 23,297 | 19,914 | 5 |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | 21,062 | - | 8,670 | 9,399 | 7,976 | 2 |
| suite-core | w3_buffer_scan | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w3_buffer_scan | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w3_buffer_scan | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w3_buffer_scan | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w3_buffer_scan | `js-node` | - | - | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 86,424 | 86,408 | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 85,041 | - | 26,544 | 29,220 | 24,941 | 42 |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 61,219 | - | 21,163 | 23,297 | 19,914 | 5 |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | 17,870 | - | 7,382 | 7,967 | 6,790 | 2 |
| suite-core | w4_effect_handlers | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w4_effect_handlers | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w4_effect_handlers | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w4_effect_handlers | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w4_effect_handlers | `js-node` | - | - | - | - | - | - |
| suite-core | w5_simd_math | `tky-native` | 86,424 | 86,408 | - | - | - | - |
| suite-core | w5_simd_math | `tky-wasm-cm` | 85,041 | - | 26,544 | 29,220 | 24,941 | 42 |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 61,219 | - | 21,163 | 23,297 | 19,914 | 5 |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w5_simd_math | `blood-wasm` | 17,577 | - | 7,368 | 7,932 | 6,755 | 2 |
| suite-core | w5_simd_math | `rust-native` | 444,280 | 346,512 | - | - | - | - |
| suite-core | w5_simd_math | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w5_simd_math | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w5_simd_math | `blood-native` | 129,104 | 129,104 | - | - | - | - |
| suite-core | w5_simd_math | `js-node` | - | - | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 95,496 | 88,424 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `rust-native` | 4,738,712 | 388,776 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `go-native` | 2,323,942 | 1,601,592 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 865,808 | 163,568 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | 459,912 | 386,432 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `tky-native` | 95,496 | 88,424 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `rust-native` | 4,738,712 | 388,776 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `go-native` | 2,323,942 | 1,601,592 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 865,808 | 163,568 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `blood-native` | 459,912 | 386,432 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | 93,280 | 93,264 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 90,588 | - | 28,161 | 31,213 | 26,418 | 42 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 71,409 | - | 23,703 | 26,320 | 22,275 | 5 |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 21,958 | - | 9,077 | 9,834 | 8,371 | 2 |
| suite-mono | mono_aos_struct_scan | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 93,280 | 93,264 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 90,588 | - | 28,161 | 31,213 | 26,418 | 42 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 71,409 | - | 23,703 | 26,320 | 22,275 | 5 |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 24,509 | - | 9,660 | 10,510 | 8,886 | 2 |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 93,280 | 93,264 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 90,588 | - | 28,161 | 31,213 | 26,418 | 42 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 71,409 | - | 23,703 | 26,320 | 22,275 | 5 |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 23,583 | - | 9,810 | 10,605 | 8,886 | 2 |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_container_sort | `tky-native` | 93,280 | 93,264 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | 90,588 | - | 28,161 | 31,213 | 26,418 | 42 |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | 71,409 | - | 23,703 | 26,320 | 22,275 | 5 |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_generic_container_sort | `blood-wasm` | 25,238 | - | 10,349 | 11,288 | 9,525 | 2 |
| suite-mono | mono_generic_container_sort | `rust-native` | 447,272 | 350,864 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `blood-native` | 141,264 | 141,264 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `js-node` | - | - | - | - | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 369,656 | 369,640 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `tky-native` | 369,656 | 369,640 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | work_stealing_scale | `tky-native` | 369,656 | 369,640 | - | - | - | - |
| suite-parallel | work_stealing_scale | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | work_stealing_scale | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | work_stealing_scale | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | rpc_pubsub | `tky-native` | 369,656 | 369,640 | - | - | - | - |
| suite-parallel | rpc_pubsub | `rust-native` | 980,120 | 692,816 | - | - | - | - |
| suite-parallel | rpc_pubsub | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | rpc_pubsub | `blood-native` | 454,624 | 454,616 | - | - | - | - |
| suite-parallel | rpc_pubsub | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core | `tky-native` | 153,624 | 153,608 | - | - | - | - |
| suite-std | collections_core | `tky-wasm-cm` | 153,923 | - | 39,043 | 44,772 | 36,551 | 42 |
| suite-std | collections_core | `tky-wasm-jspi` | 137,703 | - | 34,953 | 40,379 | 32,883 | 5 |
| suite-std | collections_core | `rust-native` | 458,896 | 359,328 | - | - | - | - |
| suite-std | collections_core | `go-native` | 2,373,618 | 1,532,064 | - | - | - | - |
| suite-std | collections_core | `moonbit-native` | 319,400 | 186,912 | - | - | - | - |
| suite-std | collections_core | `moonbit-wasm-gc` | 10,947 | - | 4,543 | 4,862 | 4,355 | - |
| suite-std | collections_core | `blood-native` | 145,616 | 145,616 | - | - | - | - |
| suite-std | collections_core | `blood-wasm` | 49,635 | - | 18,595 | 20,461 | 16,895 | 2 |
| suite-std | collections_core | `js-node` | - | - | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 344,336 | 344,320 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 329,947 | - | 80,959 | 95,859 | 76,134 | 42 |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 315,732 | - | 78,639 | 93,885 | 73,915 | 5 |
| suite-std | text_unicode_glob_regex | `rust-native` | 2,847,584 | 2,155,200 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `go-native` | 2,765,362 | 1,818,784 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `js-node` | - | - | - | - | - | - |
| suite-std | serde_schema_formats | `tky-native` | 425,400 | 425,384 | - | - | - | - |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 465,982 | - | 93,796 | 121,894 | 87,950 | 42 |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 454,414 | - | 93,388 | 120,681 | 87,870 | 5 |
| suite-std | serde_schema_formats | `rust-native` | 953,648 | 736,512 | - | - | - | - |
| suite-std | value_parsers | `tky-native` | 46,272 | 46,256 | - | - | - | - |
| suite-std | value_parsers | `tky-wasm-cm` | 43,040 | - | 15,056 | 15,922 | 14,115 | 42 |
| suite-std | value_parsers | `tky-wasm-jspi` | 29,007 | - | 11,132 | 11,783 | 10,457 | 5 |
| suite-std | value_parsers | `rust-native` | 437,944 | 343,336 | - | - | - | - |
| suite-std | value_parsers | `go-native` | 2,367,769 | 1,527,968 | - | - | - | - |
| suite-std | value_parsers | `moonbit-native` | 310,648 | 178,720 | - | - | - | - |
| suite-std | value_parsers | `moonbit-wasm-gc` | 5,439 | - | 2,690 | 2,783 | 2,559 | - |
| suite-std | value_parsers | `js-node` | - | - | - | - | - | - |
| suite-std | crypto_compress | `tky-native` | 5,209,752 | 5,209,744 | - | - | - | - |
| suite-std | crypto_compress | `rust-native` | 580,384 | 467,024 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-native` | 43,504 | 43,488 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 40,781 | - | 14,002 | 14,761 | 13,142 | 42 |
| suite-std | wasm_boundary_arena | `rust-native` | 431,280 | 337,752 | - | - | - | - |
| suite-std | wasm_boundary_arena | `go-native` | 2,355,049 | 1,519,776 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | 310,312 | 178,720 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 740 | - | 497 | 501 | 456 | - |
| suite-std | wasm_boundary_arena | `blood-native` | 125,904 | 125,904 | - | - | - | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | 35,870 | - | 10,672 | 12,051 | 9,577 | 2 |
| suite-std | wasm_boundary_arena | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core__dev | `tky-native` | 262,520 | 252,168 | - | - | - | - |
| suite-std | collections_core__dev | `rust-native` | 5,040,816 | 429,576 | - | - | - | - |
| suite-std | collections_core__dev | `go-native` | 2,309,096 | 1,589,272 | - | - | - | - |
| suite-std | collections_core__dev | `moonbit-native` | 806,832 | 159,280 | - | - | - | - |
| suite-std | collections_core__dev | `blood-native` | 505,008 | 421,568 | - | - | - | - |
| suite-ui | pokedex_ui | `tky-native` | 1,964,072 | 1,964,056 | - | - | - | - |
| suite-ui | pokedex_ui | `nsh-native` | 23,302,816 | 18,216,672 | - | - | - | - |
| suite-ui | pokedex_filter | `tky-native` | 1,964,072 | 1,964,056 | - | - | - | - |
| suite-ui | pokedex_filter | `rust-native` | 564,928 | 446,944 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 122,128 | 122,112 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 431,200 | 337,736 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-native` | 45,040 | 45,024 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 40,977 | - | 14,637 | 15,461 | 13,673 | 42 |
| suite-ui | media_svg_canvas | `rust-native` | 432,200 | 338,360 | - | - | - | - |

## Parallel Scaling (1 / 2 / 4 / 8 Threads)

| Suite | Workload | Target | 1T ms | 2T ms | 4T ms | 8T ms | Speedup 8T | Break? |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 14.98 | 8.13 | 4.78 | 3.19 | 4.70x | no |
| suite-parallel | work_stealing_scale | `rust-native` | 14.76 | 8.10 | 4.70 | 3.16 | 4.67x | no |
| suite-parallel | work_stealing_scale | `go-native` | 16.90 | 9.21 | 5.36 | 3.52 | 4.80x | no |
| suite-parallel | work_stealing_scale | `blood-native` | 14.79 | 8.09 | 4.74 | 3.16 | 4.68x | no |

## Unresolved P0 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.63x | CRITICAL >=10x size_raw regression (34.626x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.55x | CRITICAL >=10x size_gzip regression (20.549x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.65x | CRITICAL >=10x size_brotli regression (18.654x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.93x | CRITICAL >=10x size_raw regression (24.926x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.38x | CRITICAL >=10x size_gzip regression (16.383x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.90x | CRITICAL >=10x size_brotli regression (14.895x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.63x | CRITICAL >=10x size_raw regression (34.626x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.55x | CRITICAL >=10x size_gzip regression (20.549x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.65x | CRITICAL >=10x size_brotli regression (18.654x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.93x | CRITICAL >=10x size_raw regression (24.926x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.38x | CRITICAL >=10x size_gzip regression (16.383x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.90x | CRITICAL >=10x size_brotli regression (14.895x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.63x | CRITICAL >=10x size_raw regression (34.626x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.55x | CRITICAL >=10x size_gzip regression (20.549x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.65x | CRITICAL >=10x size_brotli regression (18.654x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.93x | CRITICAL >=10x size_raw regression (24.926x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.38x | CRITICAL >=10x size_gzip regression (16.383x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.90x | CRITICAL >=10x size_brotli regression (14.895x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.63x | CRITICAL >=10x size_raw regression (34.626x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.55x | CRITICAL >=10x size_gzip regression (20.549x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.65x | CRITICAL >=10x size_brotli regression (18.654x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.44x | P0 >=5x speed regression (8.443x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.93x | CRITICAL >=10x size_raw regression (24.926x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.38x | CRITICAL >=10x size_gzip regression (16.383x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.90x | CRITICAL >=10x size_brotli regression (14.895x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 9.92x | P0 >=5x speed regression (9.92x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.63x | CRITICAL >=10x size_raw regression (34.626x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.55x | CRITICAL >=10x size_gzip regression (20.549x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.65x | CRITICAL >=10x size_brotli regression (18.654x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.10x | P0 >=5x speed regression (5.103x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.93x | CRITICAL >=10x size_raw regression (24.926x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.38x | CRITICAL >=10x size_gzip regression (16.383x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.90x | CRITICAL >=10x size_brotli regression (14.895x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 5.62x | P0 >=5x speed regression (5.616x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.03x | CRITICAL >=10x size_raw regression (10.033x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.44x | P0 >=5x size_gzip regression (7.435x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.90x | P0 >=5x size_brotli regression (6.903x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.91x | P0 >=5x size_raw regression (7.909x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.27x | P0 >=5x size_gzip regression (6.27x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.82x | P0 >=5x size_brotli regression (5.82x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.03x | CRITICAL >=10x size_raw regression (10.033x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.44x | P0 >=5x size_gzip regression (7.435x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.90x | P0 >=5x size_brotli regression (6.903x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.91x | P0 >=5x size_raw regression (7.909x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.27x | P0 >=5x size_gzip regression (6.27x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.82x | P0 >=5x size_brotli regression (5.82x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.03x | CRITICAL >=10x size_raw regression (10.033x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.44x | P0 >=5x size_gzip regression (7.435x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.90x | P0 >=5x size_brotli regression (6.903x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.91x | P0 >=5x size_raw regression (7.909x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.27x | P0 >=5x size_gzip regression (6.27x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.82x | P0 >=5x size_brotli regression (5.82x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.03x | CRITICAL >=10x size_raw regression (10.033x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.44x | P0 >=5x size_gzip regression (7.435x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.90x | P0 >=5x size_brotli regression (6.903x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.91x | P0 >=5x size_raw regression (7.909x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.27x | P0 >=5x size_gzip regression (6.27x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.82x | P0 >=5x size_brotli regression (5.82x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 14.06x | CRITICAL >=10x size_raw regression (14.061x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 9.21x | P0 >=5x size_gzip regression (9.209x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.39x | P0 >=5x size_brotli regression (8.393x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 12.58x | CRITICAL >=10x size_raw regression (12.579x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.31x | P0 >=5x size_gzip regression (8.305x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.55x | P0 >=5x size_brotli regression (7.551x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 9.07x | P0 >=5x speed regression (9.068x vs blood-wasm) |
| P0 | size_raw | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.91x | P0 >=5x size_raw regression (7.913x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.72x | P0 >=5x size_gzip regression (5.721x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.52x | P0 >=5x size_brotli regression (5.516x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.33x | P0 >=5x size_raw regression (5.333x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | crypto_compress | `tky-native` vs `rust-native` | 8.98x | P0 >=5x size_raw regression (8.976x vs rust-native) |
| P0 CRITICAL >=10x | size_stripped | suite-std | crypto_compress | `tky-native` vs `rust-native` | 11.16x | CRITICAL >=10x size_stripped regression (11.155x vs rust-native) |
| P0 CRITICAL >=10x | size_raw | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 55.11x | CRITICAL >=10x size_raw regression (55.109x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 29.46x | CRITICAL >=10x size_gzip regression (29.463x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 28.82x | CRITICAL >=10x size_brotli regression (28.82x vs moonbit-wasm-gc) |

## Unresolved P1 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 4.77x | P1 2x-5x size_raw gap (4.772x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.65x | P1 2x-5x size_gzip gap (3.645x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.66x | P1 2x-5x size_brotli gap (3.661x vs blood-wasm) |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 3.44x | P1 2x-5x size_raw gap (3.436x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.91x | P1 2x-5x size_gzip gap (2.906x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.92x | P1 2x-5x size_brotli gap (2.923x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 4.44x | P1 2x-5x size_raw gap (4.44x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.42x | P1 2x-5x size_gzip gap (3.415x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.43x | P1 2x-5x size_brotli gap (3.429x vs blood-wasm) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.86x | P1 2x-5x speed gap (2.864x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 3.20x | P1 2x-5x size_raw gap (3.196x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.72x | P1 2x-5x size_gzip gap (2.723x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.74x | P1 2x-5x size_brotli gap (2.738x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 4.04x | P1 2x-5x size_raw gap (4.038x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.11x | P1 2x-5x size_gzip gap (3.109x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.13x | P1 2x-5x size_brotli gap (3.127x vs blood-wasm) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.07x | P1 2x-5x speed gap (3.066x vs moonbit-wasm-gc) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.59x | P1 2x-5x speed gap (2.585x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.91x | P1 2x-5x size_raw gap (2.907x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.48x | P1 2x-5x size_gzip gap (2.479x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.50x | P1 2x-5x size_brotli gap (2.497x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 4.76x | P1 2x-5x size_raw gap (4.759x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.67x | P1 2x-5x size_gzip gap (3.668x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.67x | P1 2x-5x size_brotli gap (3.673x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 3.43x | P1 2x-5x size_raw gap (3.426x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.92x | P1 2x-5x size_gzip gap (2.924x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.93x | P1 2x-5x size_brotli gap (2.933x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 4.84x | P1 2x-5x size_raw gap (4.838x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.68x | P1 2x-5x size_gzip gap (3.684x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.69x | P1 2x-5x size_brotli gap (3.692x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 3.48x | P1 2x-5x size_raw gap (3.483x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.94x | P1 2x-5x size_gzip gap (2.937x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.95x | P1 2x-5x size_brotli gap (2.948x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 4.13x | P1 2x-5x size_raw gap (4.126x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.17x | P1 2x-5x size_gzip gap (3.174x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.16x | P1 2x-5x size_brotli gap (3.156x vs blood-wasm) |
| P1 | speed | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.33x | P1 2x-5x speed gap (3.332x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.25x | P1 2x-5x size_raw gap (3.252x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.68x | P1 2x-5x size_gzip gap (2.676x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.66x | P1 2x-5x size_brotli gap (2.661x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 3.70x | P1 2x-5x size_raw gap (3.696x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.97x | P1 2x-5x size_gzip gap (2.97x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 2.97x | P1 2x-5x size_brotli gap (2.973x vs blood-wasm) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.87x | P1 2x-5x speed gap (2.865x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.91x | P1 2x-5x size_raw gap (2.914x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.50x | P1 2x-5x size_gzip gap (2.504x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.51x | P1 2x-5x size_brotli gap (2.507x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 3.84x | P1 2x-5x size_raw gap (3.841x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.94x | P1 2x-5x size_gzip gap (2.943x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 2.97x | P1 2x-5x size_brotli gap (2.973x vs blood-wasm) |
| P1 | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 3.96x | P1 2x-5x speed gap (3.962x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 3.03x | P1 2x-5x size_raw gap (3.028x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.48x | P1 2x-5x size_gzip gap (2.482x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.51x | P1 2x-5x size_brotli gap (2.507x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 3.59x | P1 2x-5x size_raw gap (3.589x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 2.77x | P1 2x-5x size_gzip gap (2.765x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 2.77x | P1 2x-5x size_brotli gap (2.774x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.83x | P1 2x-5x size_raw gap (2.829x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.33x | P1 2x-5x size_gzip gap (2.332x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.34x | P1 2x-5x size_brotli gap (2.339x vs blood-wasm) |
| P1 | speed | suite-std | collections_core | `tky-native` vs `blood-native` | 2.32x | P1 2x-5x speed gap (2.317x vs blood-native) |
| P1 | speed | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.05x | P1 2x-5x speed gap (2.048x vs blood-wasm) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 3.10x | P1 2x-5x size_raw gap (3.101x vs blood-wasm) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.19x | P1 2x-5x size_gzip gap (2.188x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.16x | P1 2x-5x size_brotli gap (2.163x vs blood-wasm) |
| P1 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 2.88x | P1 2x-5x speed gap (2.882x vs moonbit-wasm-gc) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 2.77x | P1 2x-5x size_raw gap (2.774x vs blood-wasm) |
| P1 | size_gzip | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.23x | P1 2x-5x size_gzip gap (4.234x vs moonbit-wasm-gc) |
| P1 | size_brotli | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.09x | P1 2x-5x size_brotli gap (4.086x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `go-native` | 3.17x | P1 2x-5x speed gap (3.169x vs go-native) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 2.31x | P1 2x-5x speed gap (2.31x vs moonbit-native) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 2.80x | P1 2x-5x speed gap (2.803x vs blood-native) |
| P1 | size_raw | suite-ui | pokedex_filter | `tky-native` vs `rust-native` | 3.48x | P1 2x-5x size_raw gap (3.477x vs rust-native) |
| P1 | size_stripped | suite-ui | pokedex_filter | `tky-native` vs `rust-native` | 4.39x | P1 2x-5x size_stripped gap (4.394x vs rust-native) |
| P1 | speed | suite-ui | heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | 2.16x | P1 2x-5x speed gap (2.158x vs rust-native) |

## Pending FAIRNESS_AUDIT_NEEDED

None.

## 4-Axis Fairness Reverse-Audit Details

| Workload | Pair | Category | Ratio | Status | impl_alloc_copy | api_buffering | algorithm_equivalence | build_opt_strip_flags | Note |
| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `go-native` | speed | 0.75x | verified_fair | verified_clean (identical recursive fib(38), trial-division primes, and rolling mod loop; no extra allocations) | verified_clean (single stdout checksum line) | verified_equal (bit-exact checksum 872746227152) | verified_parity (go build -trimpath -ldflags=-s -w vs tky --release --backend c) | Clang -O3 thin-LTO native recursion vs Go goroutine stack-growth checks on fib(38) (tky=99.92ms vs go-native=134.83ms, 0.741x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w1_pure_cpu | `tky-native` vs `blood-native` | speed | 0.80x | verified_fair | verified_clean (zero heap allocs; tight while loops) | verified_clean (single stdout line) | verified_equal (fib 38 + trial-div primes 500k + 1M mod LCG) | verified_max (--release --opt 3 --lto thin; no extra march/unchecked flag in Blood 0.0.22) | Blood 0.0.22 beats tky on w2/w3/w4/w5; w1 0.795x is genuine codegen delta (Rust 82.47ms < tky 100.13ms < Blood 125.93ms). |
| w1_pure_cpu | `tky-native` vs `js-node` | speed | 0.38x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=99.92ms vs js-node=267.3ms, 0.374x). |
| w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.82x | verified_fair | verified_clean (identical algorithms & bit-exact checksums) | verified_clean (single stdout line) | verified_equal (identical workload & checksum) | verified_parity (release optimization on both targets) | Wasmtime 50.0.1 Component Model vs MoonBit wasm-gc on fib(38)+primes (borderline <0.85x jitter guard). |
| w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | speed | 0.79x | verified_fair | verified_clean (identical algorithms & bit-exact checksums) | verified_clean (single stdout line) | verified_equal (identical workload & checksum) | verified_parity (release optimization on both targets) | Wasmtime 50.0.1 Component Model vs Blood wasm32-wasip1 on fib(38)+primes (borderline <0.85x jitter guard). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w2_adt_memory | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w2_adt_memory | `tky-native` vs `js-node` | speed | 0.22x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=24.53ms vs js-node=60.42ms, 0.406x). |
| w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.68x | verified_fair | verified_clean (200,000-node recursive binary ADT Tree; Wasm linear-memory Perceus RC vs Wasm-GC boxed enum allocations) | verified_clean (single stdout/invoke checksum) | verified_equal (identical recursive Tree build/transform/fold; bit-exact checksum=397279225400) | verified_parity (moon build --target wasm-gc --release vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm linear-memory Perceus RC reuse outperforms MoonBit Wasm-GC ADT allocation on w2_adt_memory. |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w3_buffer_scan | `tky-native` vs `js-node` | speed | 0.14x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=16.25ms vs js-node=52.66ms, 0.309x). |
| w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.77x | verified_fair | verified_clean (1,000,000-element i64 buffer fill, in-place transform, and weighted fold; MutableArray vs Vec<i64>.with_capacity) | verified_clean (single stdout checksum line) | verified_equal (identical 3-pass 1M-element buffer scan; bit-exact checksum=808221520636) | verified_parity (blood build --release --opt 3 --lto thin --target wasm32-wasip1 vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm-CM LLVM 23 + wasm-opt -O3 legitimately outperforms Blood 0.0.22 wasm32-wasip1 on w3_buffer_scan. |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w4_effect_handlers | `tky-native` vs `js-node` | speed | 0.04x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=1.18ms vs js-node=26.08ms, 0.045x). |
| w5_simd_math | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w5_simd_math | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_raw | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_stripped | 0.46x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w5_simd_math | `tky-native` vs `js-node` | speed | 0.09x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.74ms vs js-node=35.47ms, 0.105x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_stripped | 0.23x | verified_fair | verified_clean (identical workload algorithms & checksum=872746227152) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w1_pure_cpu__dev | `tky-native` vs `moonbit-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | speed | 0.84x | verified_fair | verified_clean (scalar recursive fib, trial-division prime count, and modular loop in suites/suite-core/blood/main.blood vs suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (fib 38, count_primes 500000, 1M modular loop, checksum=872746227152) | verified_parity (blood build --dev vs tky build --dev) | Post-6gaps dev profile (132.74 ms) beats Blood --dev (154.77 ms, ratio=0.858x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_raw | 0.21x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_stripped | 0.23x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | speed | 0.85x | verified_fair | verified_clean (Option<Box<Node>> binary tree build/transform/fold in suites/suite-core/rust/src/main.rs vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (cargo build dev profile vs tky build --dev) | Post-6gaps dev profile (16.11 ms) beats Rust cargo build --dev (18.18 ms, ratio=0.886x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_stripped | 0.23x | verified_fair | verified_clean (identical workload algorithms & checksum=397279225400) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_raw | 0.21x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_stripped | 0.23x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin; Rust links std panic/formatting runtime (~448 KB raw), Tky links slim Zig tky_rt (~170 KB raw). | Tky smaller binary reflects slimmer C/Zig runtime vs Rust stdlib; algorithm and release flags are equivalent. |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | speed | 0.39x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; MutableArray/Array vs FixedArray[Particle]; no extraneous copies) | verified_clean (single stdout checksum line) | verified_equal (identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 3 flat AoS struct storage + LLVM 23 ThinLTO (12.61 ms) beats MoonBit native C runtime (22.87 ms, ratio=0.551x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.49x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_aos_struct_scan | `tky-native` vs `js-node` | speed | 0.07x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=109.38ms vs js-node=143.39ms, 0.763x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.09x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; flat linear-memory AoS vs Wasm-GC FixedArray[Particle]) | verified_clean (single stdout/invoke checksum) | verified_equal (identical algorithm and bit-exact checksum=290840730132) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 3 flat linear-memory AoS (75,788 B, 30.83 ms) avoids Wasm-GC boxed struct indirection (9,029 B, 111.69 ms, ratio=0.276x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.78x | verified_fair | verified_clean (Vec::with_capacity of Copy Particle structs with direct indexed updates in suites/suite-mono/blood/main.blood vs MutableArray Particle in suites/suite-mono/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (250,000 Particle structs x 12 passes, identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs blood build --release --opt 3 --lto thin --target wasm32-wasip1, both on Wasmtime 50.0.1) | Post-6gaps flat linear-memory AoS tky-wasm-cm (10.34 ms) beats Blood wasm32-wasip1 (13.35 ms, ratio=0.775x) on Wasmtime 50.0.1. |
| mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | speed | 0.39x | verified_fair | verified_clean (flat linear-memory AoS vs Wasm-GC FixedArray[Particle] in suites/suite-mono/moonbit/lib/mono.mbt; no extraneous copies) | verified_clean (single stdout/invoke checksum line) | verified_equal (250,000 Particle structs x 12 passes, identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (tky build --release --target wasm-jspi direct-run on Node v26.15.1 vs moon build --target wasm-gc --release on Wasmtime 50.0.1) | Effect-free JSPI direct-run linear-memory AoS (44.83 ms on Node v26.15.1) beats MoonBit Wasm-GC boxed struct indirection (110.60 ms on Wasmtime 50.0.1, ratio=0.405x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | speed | 0.84x | verified_fair | verified_clean (direct []uint8/[]float32 stencil loops with go:noinline bbInt barrier in suites/suite-mono/go/main.go vs MutableArray U8/F32 in suites/suite-mono/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (1,000,000 U8/F32 elements x 4 stencil passes each, checksum=975099413608) | verified_parity (tky --release LLVM 23 ThinLTO vs go build -trimpath -ldflags=-s -w) | Post-6gaps narrow packed arrays + LLVM 23 ThinLTO (12.20 ms) beat Go native slices (14.94 ms, ratio=0.817x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_stripped | 0.49x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (1,000,000 U8/F32 elements x 4 stencil passes; MutableArray U8/F32 vs Uint8Array/Float32Array) | verified_clean (single stdout checksum line) | verified_equal (identical stencil math and bit-exact checksum=975099413608) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | Stage 1 narrow packed arrays + LLVM 23 AOT (29.00 ms) beat Node v26.15.1 V8 startup+JIT over typed arrays (76.74 ms, ratio=0.378x). |
| mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.65x | verified_fair | verified_clean (FixedArray[Byte]/FixedArray[Float] in suites/suite-mono/moonbit/lib/mono.mbt vs flat linear-memory MutableArray U8/F32 in suites/suite-mono/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (1,000,000 U8/F32 elements x 4 stencil passes each, checksum=975099413608) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs moon build --target wasm-gc --release, both on Wasmtime 50.0.1) | Post-6gaps linear-memory narrow packed arrays in tky-wasm-cm beat MoonBit Wasm-GC FixedArray[Byte]/FixedArray[Float] (ratio=0.653x) on Wasmtime 50.0.1. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | speed | 0.56x | verified_fair | verified_clean (200,000 elements; MutableArray.withCapacity + push vs Array(capacity=) + push; equivalent allocations) | verified_clean (single stdout checksum line) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2 generic HOF/closure monomorphization + LLVM 23 ThinLTO (4.84 ms) beats MoonBit native (8.83 ms, ratio=0.548x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_stripped | 0.49x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_hof_pipeline | `tky-native` vs `js-node` | speed | 0.08x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=19.67ms vs js-node=67.76ms, 0.29x). |
| mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.30x | verified_fair | verified_clean (200,000 elements; linear-memory Array/MutableArray vs Wasm-GC Array with identical capacity hints) | verified_clean (single stdout/invoke checksum) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2 monomorphized HOF pipeline in linear memory (75,788 B, 12.36 ms) beats MoonBit wasm-gc (9,029 B, 25.67 ms, ratio=0.481x). |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort. | No stdlib sort; explicit user-supplied comparator and generic binary search. | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort. | No stdlib sort; explicit user-supplied comparator and generic binary search. | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_container_sort | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_container_sort | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | speed | 0.69x | verified_fair | verified_clean (100,000 Item structs; top-down generic merge sort + aux buffer + binary search) | verified_clean (single stdout checksum line) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2/3 monomorphized comparator + flat AoS merge sort + LLVM 23 ThinLTO (15.13 ms) beats MoonBit native (21.32 ms, ratio=0.71x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=110107654299) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=110107654299) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | size_stripped | 0.49x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=110107654299) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=110107654299) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_container_sort | `tky-native` vs `js-node` | speed | 0.17x | verified_fair | verified_clean (100,000 Item objects/structs; top-down generic merge sort + aux buffer + binary search) | verified_clean (single stdout checksum line) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | AOT LLVM 23 flat AoS merge sort (15.13 ms) beats Node v26.15.1 V8 heap-object merge sort + BigInt mod combine (86.15 ms, ratio=0.176x). |
| mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.35x | verified_fair | verified_clean (100,000 Item structs; linear-memory AoS merge sort vs Wasm-GC FixedArray[Item] merge sort) | verified_clean (single stdout/invoke checksum) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2/3 linear-memory AoS merge sort (75,788 B, 45.78 ms) beats MoonBit wasm-gc (9,029 B, 65.64 ms, ratio=0.697x). |
| mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | speed | 0.71x | verified_fair | verified_clean (FixedArray[Item] merge sort + binary search in suites/suite-mono/moonbit/lib/mono.mbt vs flat linear-memory AoS in suites/suite-mono/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (100,000 Item structs, top-down generic merge sort + aux buffer + 100,000 binary search queries, checksum=110107654299) | verified_parity (tky build --release --target wasm-jspi direct-run on Node v26.15.1 vs moon build --target wasm-gc --release on Wasmtime 50.0.1) | Effect-free JSPI direct-run linear-memory AoS merge sort beats MoonBit Wasm-GC FixedArray[Item] merge sort (ratio=0.726x). |
| fiber_spawn_join | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| parallel_map_chunked | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| work_stealing_scale | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| work_stealing_scale | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| work_stealing_scale | `tky-native` vs `go-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| rpc_pubsub | `tky-native` vs `rust-native` | size_raw | 0.38x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Rust tokio::sync::broadcast) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Rust tokio::sync::broadcast::channel. |
| rpc_pubsub | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Go SPSC chan int) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Go single buffered SPSC chan int. |
| rpc_pubsub | `tky-native` vs `go-native` | size_stripped | 0.24x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Go SPSC chan int) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Go single buffered SPSC chan int. |
| rpc_pubsub | `tky-native` vs `js-node` | speed | 0.10x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.93ms vs js-node=22.51ms, 0.175x). |
| collections_core | `tky-native` vs `rust-native` | size_raw | 0.34x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core | `tky-native` vs `rust-native` | size_stripped | 0.43x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core | `tky-native` vs `go-native` | size_raw | 0.07x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.035x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core | `tky-native` vs `go-native` | size_stripped | 0.10x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.054x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core | `tky-native` vs `moonbit-native` | size_raw | 0.48x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.259x). |
| collections_core | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=17.71ms vs js-node=33.54ms, 0.528x). |
| collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.65x | verified_fair | verified_clean (pre-sized map, deque, min-heap, graph, and RNG loops in both suites/suite-std/collections/{tky,moonbit}) | verified_clean (single stdout/invoke checksum) | verified_equal (identical operations, capacities, and bit-exact checksum parity) | verified_parity (moon build --target wasm-gc --release vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm-CM linear-memory collections outperform MoonBit Wasm-GC boxed collections on collections_core. |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_stripped | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | speed | 0.23x | verified_fair | verified_clean (4 regexes and 1 glob precompiled once outside loops; 50,000 hit+miss iterations per regex and 20,000 for glob) | verified_clean (single stdout checksum line) | verified_equal (identical ASCII/Unicode regex patterns, glob src/**/*.tky, inputs, iteration counts; bit-exact checksum=50058720000) | verified_parity (go build -trimpath -ldflags=-s -w on go1.27.5 vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi native DFA/prefilter std/regex + dedicated std/glob legitimately outperforms Go stdlib regexp (NFA/RE2) and regex-emulated glob. |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_raw | 0.13x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.128x). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_stripped | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.194x). |
| text_unicode_glob_regex | `tky-native` vs `js-node` | speed | 0.38x | verified_fair | verified_clean (4 precompiled Unicode RegExp literals + 1 compiled glob RegExp; identical 50,000 x 4 + 20,000 loops) | verified_clean (single stdout checksum line) | verified_equal (identical patterns, inputs, iteration counts, and modular sum; bit-exact checksum=50058720000) | verified_parity (Node v26.15.1 V8 default vs tky build --release LLVM 23 ThinLTO) | Native AOT binary + fast std/regex outperforms Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup. |
| serde_schema_formats | `tky-native` vs `rust-native` | size_raw | 0.45x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `rust-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `rust-native` | size_stripped | 0.14x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.019x). |
| value_parsers | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.03x). |
| value_parsers | `tky-native` vs `moonbit-native` | size_raw | 0.15x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.148x). |
| value_parsers | `tky-native` vs `moonbit-native` | size_stripped | 0.26x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.257x). |
| value_parsers | `tky-native` vs `js-node` | speed | 0.17x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=10.07ms vs js-node=47.1ms, 0.214x). |
| value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.32x | verified_fair | verified_clean (50,000 UUID parse+format, 50,000 RFC 3986 percent-encode, and 50,000 epoch-ms datetime add iterations) | verified_clean (single stdout/invoke checksum) | verified_equal (identical inputs, iteration counts, and modular accumulation; bit-exact checksum=762004345968) | verified_parity (moon build --target wasm-gc --release vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi UTF-8 linear-memory std/uuid, std/url, and std/datetime legitimately outperform MoonBit Wasm-GC UTF-16 StringBuilder allocations. |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_raw | 0.10x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_stripped | 0.13x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.018x). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.028x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_raw | 0.14x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.135x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_stripped | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.234x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_raw | 0.35x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_stripped | 0.35x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `js-node` | speed | 0.08x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=8.86ms vs js-node=27.1ms, 0.327x). |
| wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.81x | verified_fair | verified_clean (FixedArray[Byte] direct LE shifts in suites/suite-std/wasm_boundary/moonbit/lib/arena.mbt vs @bytes.Bytes + @check_plugin.arenaValidBytes/arenaDeclCount in suites/suite-std/wasm_boundary/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (96-byte TKAR arena header validated 200,000 times with identical version/offset checks and decl count accumulation, checksum=663326417485) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs moon build --target wasm-gc --release, both on Wasmtime 50.0.1) | Post-6gaps tky-wasm-cm (4.27 ms) beats MoonBit Wasm-GC (5.25 ms, ratio=0.813x) on Wasmtime 50.0.1. |
| collections_core__dev | `tky-native` vs `rust-native` | size_raw | 0.05x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.06x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core__dev | `tky-native` vs `go-native` | size_raw | 0.11x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.132x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core__dev | `tky-native` vs `go-native` | size_stripped | 0.16x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.17x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core__dev | `tky-native` vs `moonbit-native` | size_raw | 0.33x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.377x). |
| pokedex_ui | `tky-native` vs `nsh-native` | speed | 0.35x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>, no redundant to_ascii_lowercase, no 151-item clone on detail_switch) | verified_clean (single stdout summary block) | verified_parity_with_engine_diff (same 151-item dataset, 20 init renders, 200 search/type/detail ops, checksum 6328830141; NSH runs full Taffy headless layout + button press dispatch vs tky std/ui + WebDomStateLayer) | verified_fixed ([profile.release] opt-level=3, lto=thin) | 361bed60 cut tky pokedex_ui 68.26->57.79ms (init 19->5ms); NSH remains 169.28ms after prior Arc+LTO fix (0.341x). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_raw | 0.08x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_stripped | 0.11x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | size_raw | 0.28x | verified_fair | structural_diff_documented (same checksums; Tky full VT parser + diff segment arrays vs Rust minimal zero-allocation byte loops) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky runs full stateful VT parser (@ui_term.vtParserFeed) and inline diff segment array construction (@ui_editor.computeInlineDiff) vs Rust minimal zero-allocation byte loops. |
| heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | size_stripped | 0.36x | verified_fair | structural_diff_documented (same checksums; Tky full VT parser + diff segment arrays vs Rust minimal zero-allocation byte loops) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky runs full stateful VT parser (@ui_term.vtParserFeed) and inline diff segment array construction (@ui_editor.computeInlineDiff) vs Rust minimal zero-allocation byte loops. |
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

