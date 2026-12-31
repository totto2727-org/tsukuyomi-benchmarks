# Tsukuyomi Benchmark Run Report (`20261231T091820Z-f438fb49`)

- **Run ID**: `20261231T091820Z-f438fb49`
- **Timestamp**: 2026-12-31T09:21:12Z
- **Execution Mode**: `local`
- **Suites**: `suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`, `suite-std`, `suite-ui`
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel 6.18.71, load `3.94, 3.26, 3.34`)
- **CPU Pin**: `off`
- **Single-host ABBA integrity**: All metrics in this report originate exclusively from `nixos`.
- **Tsukuyomi**: `tky 0.3.0` (commit `f438fb49129a467c3168cb9c48f33331287d0d4f`)
- **Go**: `go version go1.27.5 linux/amd64` | **MoonBit**: `moon 0.1.20261218 (6ec65ea 2026-12-18)` | **Blood**: `blood 0.0.28 (#de7e0ab5, store vintage #b6a0044a)` | **Rust**: `rustc 1.98.0 (88d9e12ae 2026-08-18)` | **Cargo**: `cargo 1.98.0 (797e8a9bc 2026-08-05)` | **Node**: `v26.15.1` | **NSH**: `0.6.0 (Cargo.lock)`
- **Wasm tools**: `wasm-opt version 133` | `wasm-tools 1.263.0` | `LLD 23.1.8` | `wasmtime 52.0.1`
- **Compression / Strip**: `GNU strip (GNU Binutils) 2.46.1` | `std/compress (gzip-9)` | `std/compress (brotli-11)` | zstd (`std/compress`)
- **Benchmark Repo Commit**: `24c855a23ea3f714884d136416e85ea248c9232f`
- **Rounds**: 5 ABBA rounds (warmup 1)

## Quality, Fairness & Cleanup Gates

| Gate | Status | Details |
| --- | --- | --- |
| Bit-exact checksums | PASS | 0 failure(s) |
| Perceus RC leaks (`TKY_RT_STATS=1`) | PASS | 0 failure(s) |
| Staging cleanup & lock release | PASS | `cleanupVerified=true` |
| 4-axis fairness reverse-audit | PASS | 149 verified / 0 pending |
| Inferiority triage counts | INFO | P0=74 (CRITICAL >=10x: 40), P1=79 |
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
| P1 | suite-std | collections_core | 5.11 | `blood-native` | 2.14 | **2.39x** |
| P1 | suite-ui | heavy_ui_plot_editor_term | 3.99 | `rust-native` | 1.72 | **2.32x** |
| Watch | suite-parallel | rpc_pubsub | 2.43 | `blood-native` | 1.47 | **1.65x** |
| Watch | suite-ui | pokedex_filter | 3.03 | `rust-native` | 1.97 | **1.54x** |
| Watch | suite-std | serde_schema_formats | 24.28 | `rust-native` | 16.18 | **1.50x** |

### 2. Wasm-CM Runtime (`tky-wasm-cm`)

| Severity | Suite | Workload | `tky-wasm-cm` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| P1 | suite-std | collections_core | 10.19 | `blood-wasm` | 4.63 | **2.20x** |

### 3. --dev Runtime (`tky-native` `__dev`)

| Severity | Suite | Workload | `tky-native` ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | ---: | --- | ---: | ---: |
| P1 | suite-std | collections_core__dev | 15.23 | `go-native` | 4.74 | **3.21x** |

### 4. Parallel Scaling, Compile (`suite-compile`), & CLI Commands (`cli_commands`)

| Severity | Source | Workload | Metric | Target | Current ms | Fastest Peer | Peer ms | Ratio |
| --- | --- | --- | --- | --- | ---: | --- | ---: | ---: |
| **P0** | `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 1097.45 | `js-node` | 71.23 | **15.41x** |
| **P0** | `cli_commands` | dag_65pkg | `fmt (warm)` | `tky-native` | 33.32 | `moonbit-native` | 4.39 | **7.59x** |
| P1 | `cli_commands` | dag_65pkg | `fmt (cold)` | `tky-native` | 34.95 | `go-native` | 8.59 | **4.07x** |
| P1 | `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 250.43 | `js-node` | 66.69 | **3.76x** |
| P1 | `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 584.39 | `rust-native` | 174.77 | **3.34x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 5.75 | `go-native` | 1.89 | **3.04x** |
| P1 | `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 6.45 | `go-native` | 2.21 | **2.92x** |
| P1 | `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 146.29 | `rust-native` | 63.14 | **2.32x** |
| P1 | `cli_commands` | dag_65pkg | `prove (cold)` | `tky-native` | 617.98 | `blood-native` | 290.87 | **2.12x** |
| P1 | `cli_commands` | dag_65pkg | `prove (warm)` | `tky-native` | 577.81 | `blood-native` | 288.34 | **2.00x** |
| Watch | `cli_commands` | dag_12pkg | `check (cold)` | `tky-native` | 73.37 | `blood-native` | 38.84 | **1.89x** |

### Separated Structural Noise (JSPI Startup Floor & Wasm-GC Size)

- **`tky-wasm-jspi` (Node.js ~105 ms startup floor)**: **9** workload(s) >= 1.50x separated from runtime gaps (median 26.88–48.50 ms; ratio 2.02x–9.74x). Node.js process/JSPI startup dominates short workloads; see `tky-wasm-cm` above for pure Wasm execution speed.
- **Wasm-GC binary size & JSPI RSS baseline differences**: **129** Wasm `size_*` finding(s) (P0=67, P1=62) are tracked separately in `Binary & Wasm Artifact Sizes` / `Unresolved P0/P1 Findings` below because host-GC Wasm (`moonbit-wasm-gc` ~369 B) vs linear-memory runtime bundling is structural and should not obscure execution-speed gaps.

<details>
<summary>Separated `tky-wasm-jspi` runtime rows (9 items)</summary>

| Suite | Workload | `tky-wasm-jspi` ms | Fastest Wasm Peer | Peer ms | Ratio |
| --- | --- | ---: | --- | ---: | ---: |
| suite-core | w4_effect_handlers | 26.88 | `blood-wasm` | 2.76 | 9.74x |
| suite-std | collections_core | 39.46 | `blood-wasm` | 4.63 | 8.52x |
| suite-core | w5_simd_math | 30.60 | `blood-wasm` | 5.79 | 5.28x |
| suite-mono | mono_generic_hof_pipeline | 33.97 | `blood-wasm` | 7.85 | 4.33x |
| suite-mono | mono_aos_struct_scan | 46.11 | `blood-wasm` | 12.98 | 3.55x |
| suite-core | w3_buffer_scan | 35.49 | `moonbit-wasm-gc` | 11.53 | 3.08x |
| suite-mono | mono_narrow_array_i8_f32 | 42.45 | `blood-wasm` | 14.79 | 2.87x |
| suite-core | w2_adt_memory | 42.74 | `moonbit-wasm-gc` | 15.06 | 2.84x |
| suite-mono | mono_generic_container_sort | 48.50 | `blood-wasm` | 24.03 | 2.02x |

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
| Staging directory | `/tmp/tky-bench-auto-20261231T091820Z-f438fb49` |
| Exclusive lock path | `/tmp/tky-nixos-bench-exclusive.lock` |
| Staging removed | `true` |
| Remaining `/tmp/tky-bench-*` | (empty) |
| Residual processes | `0` |
| Lock released | `true` |
| `cleanupVerified` | `true` |

## Compile & Artifact Sizes (`suite-compile`)

| Workload | Target | Cold Release ms | Warm Leaf ms | Warm Root ms | Cold Dev ms | Warm Leaf Dev ms | Check ms | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Check |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| minimal_hello | `tky-native` | 259.09 | - | - | 146.29 | - | - | 34,600 | 34,584 | - | - | - | ok |
| minimal_hello | `tky-wasm-jspi` | 151.23 | - | - | - | - | - | 17,905 | - | 7,394 | 7,770 | 7,007 | ok |
| minimal_hello | `tky-wasm-cm` | 140.59 | - | - | - | - | - | 32,863 | - | 11,673 | 12,246 | 10,926 | ok |
| minimal_hello | `rust-native` | 1357.52 | - | - | 63.14 | - | - | 430,280 | 336,944 | - | - | - | ok |
| minimal_hello | `go-native` | 1382.61 | - | - | 997.34 | - | - | 2,337,804 | 1,507,488 | - | - | - | ok |
| minimal_hello | `moonbit-native` | 967.66 | - | - | 796.00 | - | - | 304,376 | 174,576 | - | - | - | ok |
| minimal_hello | `moonbit-wasm-gc` | 650.58 | - | - | - | - | - | 369 | - | 333 | 320 | 292 | ok |
| minimal_hello | `blood-native` | 627.88 | - | - | 228.20 | - | - | 99,656 | 99,648 | - | - | - | ok |
| minimal_hello | `blood-wasm` | 3321.60 | - | - | - | - | - | 2,974 | - | 1,550 | 1,576 | 1,462 | ok |
| dag_12pkg | `tky-native` | 325.50 | 93.84 | 54.91 | 235.10 | 63.65 | 73.16 | 75,192 | 75,176 | - | - | - | ok |
| dag_12pkg | `rust-native` | 1462.95 | 1362.20 | - | - | - | - | 469,496 | 373,608 | - | - | - | ok |
| dag_12pkg | `go-native` | 1402.95 | - | - | 995.80 | - | - | 2,433,484 | 1,568,928 | - | - | - | ok |
| dag_12pkg | `moonbit-native` | 1362.35 | - | - | - | - | - | 345,864 | 211,568 | - | - | - | ok |
| dag_12pkg | `moonbit-wasm-gc` | 729.09 | - | - | - | - | - | 14,069 | - | 6,162 | 6,557 | 5,866 | ok |
| dag_12pkg | `blood-native` | 741.47 | - | - | - | - | - | 163,136 | 163,128 | - | - | - | ok |
| dag_12pkg | `blood-wasm` | 3403.81 | - | - | - | - | - | 52,093 | - | 15,308 | 17,033 | 14,287 | ok |
| dag_65pkg | `tky-native` | 1256.30 | 313.69 | 281.48 | 862.72 | 301.41 | 589.27 | 947,832 | 947,816 | - | - | - | ok |
| dag_65pkg | `rust-native` | 1763.66 | 1495.16 | - | - | - | - | 1,368,560 | 1,268,312 | - | - | - | ok |
| dag_65pkg | `go-native` | 1565.40 | - | - | 1083.96 | - | - | 2,797,423 | 1,872,032 | - | - | - | ok |
| dag_65pkg | `moonbit-native` | 7240.72 | - | - | - | - | - | 1,728,544 | 1,595,888 | - | - | - | ok |
| dag_65pkg | `moonbit-wasm-gc` | 844.92 | - | - | - | - | - | 110,183 | - | 22,685 | 32,363 | 14,832 | ok |
| dag_65pkg | `blood-native` | 1317.64 | - | - | - | - | - | 318,912 | 318,904 | - | - | - | ok |
| dag_65pkg | `blood-wasm` | 3967.96 | - | - | - | - | - | 185,140 | - | 29,145 | 38,901 | 21,868 | ok |

## Basic CLI Commands (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold ms | Warm ms | Check | Note |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 6.45 | 5.75 | ok |  |
| dag_12pkg | `check` | `tky-native` | `tky check` | 73.37 | 4.57 | ok |  |
| dag_12pkg | `test` | `tky-native` | `tky test` | 250.43 | 9.40 | ok |  |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 35.89 | 35.99 | ok |  |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.21 | 1.89 | ok |  |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1662.50 | 23.09 | ok |  |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 783.35 | 68.97 | ok |  |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 138.54 | 11.85 | ok |  |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 302.18 | 98.51 | ok |  |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 17.77 | 2.47 | ok |  |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 597.96 | 24.84 | ok |  |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1206.77 | 67.61 | ok |  |
| dag_12pkg | `check` | `blood-native` | `blood check` | 38.84 | 3.12 | ok |  |
| dag_12pkg | `test` | `blood-native` | `blood test` | 313.06 | 84.98 | ok |  |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 114.05 | 106.94 | ok |  |
| dag_12pkg | `test` | `js-node` | `node --test` | 66.69 | 63.52 | ok |  |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 34.95 | 33.32 | ok |  |
| dag_65pkg | `check` | `tky-native` | `tky check` | 584.39 | 5.77 | ok |  |
| dag_65pkg | `test` | `tky-native` | `tky test` | 1097.45 | 8.67 | ok |  |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 617.98 | 577.81 | ok |  |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.59 | 8.84 | ok |  |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1800.77 | 31.14 | ok |  |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 812.95 | 80.77 | ok |  |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 174.77 | 16.89 | ok |  |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1220.74 | 478.92 | ok |  |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 84.25 | 4.39 | ok |  |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 755.89 | 52.75 | ok |  |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3073.12 | 143.26 | ok |  |
| dag_65pkg | `check` | `blood-native` | `blood check` | 244.70 | 3.87 | ok |  |
| dag_65pkg | `test` | `blood-native` | `blood test` | 787.14 | 114.61 | ok |  |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 290.87 | 288.34 | ok |  |
| dag_65pkg | `test` | `js-node` | `node --test` | 71.23 | 65.94 | ok |  |

## Representative --dev vs --release Runtime Overhead

| Suite | Workload | Target | Release ms | Dev ms | Dev/Release |
| --- | --- | --- | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 100.05 | 140.62 | 1.41x |
| suite-core | w1_pure_cpu | `rust-native` | 82.34 | 156.15 | 1.90x |
| suite-core | w1_pure_cpu | `go-native` | 135.58 | 149.03 | 1.10x |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.91 | 130.78 | 1.60x |
| suite-core | w1_pure_cpu | `blood-native` | 124.81 | 154.92 | 1.24x |
| suite-core | w2_adt_memory | `tky-native` | 11.48 | 12.05 | 1.05x |
| suite-core | w2_adt_memory | `rust-native` | 10.35 | 17.84 | 1.72x |
| suite-core | w2_adt_memory | `go-native` | 8.71 | 14.29 | 1.64x |
| suite-core | w2_adt_memory | `moonbit-native` | 15.74 | 16.96 | 1.08x |
| suite-core | w2_adt_memory | `blood-native` | 12.03 | 13.57 | 1.13x |
| suite-std | collections_core | `tky-native` | 5.11 | 15.23 | 2.98x |
| suite-std | collections_core | `rust-native` | 4.48 | 9.63 | 2.15x |
| suite-std | collections_core | `go-native` | 3.47 | 4.74 | 1.37x |
| suite-std | collections_core | `moonbit-native` | 3.79 | 6.61 | 1.74x |
| suite-std | collections_core | `blood-native` | 2.14 | 5.29 | 2.47x |

## Runtime & Competitor Ratios

| Suite | Workload | Target | Profile | Runtime | Median ms | Min ms | P95 ms | Max ms | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | `tky/nsh` | Compile ms | Peak RSS KiB | Peak RSS MiB | Live Allocs |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | release | native | 100.05 | 99.07 | 102.56 | 102.98 | 0.74x | 1.22x | 0.80x | 1.22x | 0.38x | - | 725.08 | 2328.00 | 2.27 | 0 |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | release | wasmtime | 129.25 | 128.92 | 131.79 | 132.23 | - | 0.97x | 0.87x | - | - | - | 591.29 | 21556.00 | 21.05 | - |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | release | node-jspi | 155.33 | 153.94 | 157.56 | 157.64 | - | 1.17x | 1.04x | - | - | - | 560.99 | 65352.00 | 63.82 | - |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | release | wasmtime-gc | 132.98 | 131.37 | 133.27 | 133.33 | - | - | - | - | - | - | 682.40 | 18868.00 | 18.43 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | release | wasmtime-wasip1 | 148.91 | 147.77 | 149.37 | 149.44 | - | - | - | - | - | - | 3314.08 | 19820.00 | 19.36 | - |
| suite-core | w1_pure_cpu | `rust-native` | release | native | 82.34 | 81.26 | 83.18 | 83.28 | - | - | - | - | - | - | 10.87 | 2264.00 | 2.21 | - |
| suite-core | w1_pure_cpu | `go-native` | release | native | 135.58 | 133.90 | 141.81 | 143.05 | - | - | - | - | - | - | 38.41 | 2136.00 | 2.09 | - |
| suite-core | w1_pure_cpu | `moonbit-native` | release | native | 81.91 | 81.72 | 82.76 | 82.92 | - | - | - | - | - | - | 1139.27 | 2164.00 | 2.11 | - |
| suite-core | w1_pure_cpu | `blood-native` | release | native | 124.81 | 123.99 | 126.22 | 126.44 | - | - | - | - | - | - | 720.96 | 1884.00 | 1.84 | - |
| suite-core | w1_pure_cpu | `js-node` | release | node-v8 | 265.13 | 264.62 | 267.22 | 267.67 | - | - | - | - | - | - | - | 67460.00 | 65.88 | - |
| suite-core | w2_adt_memory | `tky-native` | release | native | 11.48 | 9.32 | 12.75 | 12.79 | 1.32x | 0.73x | 0.95x | 1.11x | 0.19x | - | 725.08 | 20956.00 | 20.46 | 0 |
| suite-core | w2_adt_memory | `tky-wasm-cm` | release | wasmtime | 14.91 | 14.45 | 17.20 | 17.34 | - | 0.99x | 0.98x | - | - | - | 591.29 | 40308.00 | 39.36 | - |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | release | node-jspi | 42.74 | 41.77 | 44.89 | 45.15 | - | 2.84x | 2.82x | - | - | - | 560.99 | 84620.00 | 82.64 | - |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | release | wasmtime-gc | 15.06 | 14.44 | 15.26 | 15.28 | - | - | - | - | - | - | 682.40 | 37336.00 | 36.46 | - |
| suite-core | w2_adt_memory | `blood-wasm` | release | wasmtime-wasip1 | 15.16 | 14.08 | 15.52 | 15.60 | - | - | - | - | - | - | 141.59 | 31776.00 | 31.03 | - |
| suite-core | w2_adt_memory | `rust-native` | release | native | 10.35 | 9.95 | 12.37 | 12.62 | - | - | - | - | - | - | 10.87 | 14496.00 | 14.16 | - |
| suite-core | w2_adt_memory | `go-native` | release | native | 8.71 | 8.63 | 9.39 | 9.41 | - | - | - | - | - | - | 38.41 | 12632.00 | 12.34 | - |
| suite-core | w2_adt_memory | `moonbit-native` | release | native | 15.74 | 14.41 | 16.19 | 16.20 | - | - | - | - | - | - | 1139.27 | 20616.00 | 20.13 | - |
| suite-core | w2_adt_memory | `blood-native` | release | native | 12.03 | 10.96 | 13.18 | 13.42 | - | - | - | - | - | - | 720.96 | 14424.00 | 14.09 | - |
| suite-core | w2_adt_memory | `js-node` | release | node-v8 | 61.48 | 58.14 | 62.33 | 62.44 | - | - | - | - | - | - | - | 106592.00 | 104.09 | - |
| suite-core | w3_buffer_scan | `tky-native` | release | native | 7.85 | 7.73 | 8.31 | 8.40 | 0.96x | 1.04x | 1.15x | 1.05x | 0.14x | - | 725.08 | 10000.00 | 9.77 | 0 |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | release | wasmtime | 10.50 | 10.20 | 11.01 | 11.08 | - | 0.91x | 0.75x | - | - | - | 591.29 | 29268.00 | 28.58 | - |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | release | node-jspi | 35.49 | 34.75 | 36.20 | 36.28 | - | 3.08x | 2.55x | - | - | - | 560.99 | 72768.00 | 71.06 | - |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 11.53 | 11.37 | 11.81 | 11.85 | - | - | - | - | - | - | 682.40 | 26216.00 | 25.60 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | release | wasmtime-wasip1 | 13.93 | 13.85 | 14.08 | 14.10 | - | - | - | - | - | - | 141.94 | 27156.00 | 26.52 | - |
| suite-core | w3_buffer_scan | `rust-native` | release | native | 7.45 | 7.32 | 7.76 | 7.78 | - | - | - | - | - | - | 10.87 | 9860.00 | 9.63 | - |
| suite-core | w3_buffer_scan | `go-native` | release | native | 8.17 | 8.03 | 8.37 | 8.41 | - | - | - | - | - | - | 38.41 | 10200.00 | 9.96 | - |
| suite-core | w3_buffer_scan | `moonbit-native` | release | native | 7.56 | 7.25 | 7.81 | 7.88 | - | - | - | - | - | - | 1139.27 | 9696.00 | 9.47 | - |
| suite-core | w3_buffer_scan | `blood-native` | release | native | 6.85 | 6.71 | 8.12 | 8.18 | - | - | - | - | - | - | 720.96 | 9680.00 | 9.45 | - |
| suite-core | w3_buffer_scan | `js-node` | release | node-v8 | 55.58 | 55.16 | 55.74 | 55.76 | - | - | - | - | - | - | - | 75848.00 | 74.07 | - |
| suite-core | w4_effect_handlers | `tky-native` | release | native | 1.17 | 1.12 | 1.55 | 1.65 | 0.82x | 1.04x | 1.05x | 0.97x | 0.04x | - | 725.08 | 2448.00 | 2.39 | 0 |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | release | wasmtime | 3.34 | 3.08 | 3.80 | 3.80 | - | 1.11x | 1.21x | - | - | - | 591.29 | 21600.00 | 21.09 | - |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | release | node-jspi | 26.88 | 25.91 | 27.09 | 27.12 | - | 8.96x | 9.74x | - | - | - | 560.99 | 63632.00 | 62.14 | - |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | release | wasmtime-gc | 3.00 | 2.61 | 3.34 | 3.36 | - | - | - | - | - | - | 682.40 | 19136.00 | 18.69 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | release | wasmtime-wasip1 | 2.76 | 2.62 | 2.99 | 2.99 | - | - | - | - | - | - | 113.95 | 19948.00 | 19.48 | - |
| suite-core | w4_effect_handlers | `rust-native` | release | native | 1.21 | 1.15 | 1.23 | 1.23 | - | - | - | - | - | - | 10.87 | 2276.00 | 2.22 | - |
| suite-core | w4_effect_handlers | `go-native` | release | native | 1.42 | 1.40 | 1.60 | 1.64 | - | - | - | - | - | - | 38.41 | 2136.00 | 2.09 | - |
| suite-core | w4_effect_handlers | `moonbit-native` | release | native | 1.12 | 1.10 | 1.15 | 1.15 | - | - | - | - | - | - | 1139.27 | 2180.00 | 2.13 | - |
| suite-core | w4_effect_handlers | `blood-native` | release | native | 1.11 | 1.10 | 1.81 | 1.85 | - | - | - | - | - | - | 720.96 | 1936.00 | 1.89 | - |
| suite-core | w4_effect_handlers | `js-node` | release | node-v8 | 28.51 | 27.06 | 28.96 | 28.98 | - | - | - | - | - | - | - | 61376.00 | 59.94 | - |
| suite-core | w5_simd_math | `tky-native` | release | native | 3.70 | 3.62 | 4.23 | 4.33 | 0.94x | 1.05x | 1.28x | 0.93x | 0.09x | - | 725.08 | 2348.00 | 2.29 | 0 |
| suite-core | w5_simd_math | `tky-wasm-cm` | release | wasmtime | 6.77 | 6.25 | 7.06 | 7.07 | - | 1.13x | 1.17x | - | - | - | 591.29 | 21244.00 | 20.75 | - |
| suite-core | w5_simd_math | `tky-wasm-jspi` | release | node-jspi | 30.60 | 30.20 | 31.24 | 31.36 | - | 5.09x | 5.28x | - | - | - | 560.99 | 64784.00 | 63.27 | - |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | release | wasmtime-gc | 6.01 | 5.37 | 6.43 | 6.51 | - | - | - | - | - | - | 682.40 | 19108.00 | 18.66 | - |
| suite-core | w5_simd_math | `blood-wasm` | release | wasmtime-wasip1 | 5.79 | 5.50 | 5.94 | 5.95 | - | - | - | - | - | - | 135.09 | 19968.00 | 19.50 | - |
| suite-core | w5_simd_math | `rust-native` | release | native | 4.00 | 3.88 | 4.10 | 4.11 | - | - | - | - | - | - | 10.87 | 2196.00 | 2.14 | - |
| suite-core | w5_simd_math | `go-native` | release | native | 3.92 | 3.69 | 4.03 | 4.05 | - | - | - | - | - | - | 38.41 | 2136.00 | 2.09 | - |
| suite-core | w5_simd_math | `moonbit-native` | release | native | 3.54 | 3.51 | 3.79 | 3.85 | - | - | - | - | - | - | 1139.27 | 2152.00 | 2.10 | - |
| suite-core | w5_simd_math | `blood-native` | release | native | 2.89 | 2.85 | 3.88 | 3.91 | - | - | - | - | - | - | 720.96 | 1936.00 | 1.89 | - |
| suite-core | w5_simd_math | `js-node` | release | node-v8 | 39.87 | 37.98 | 40.05 | 40.08 | - | - | - | - | - | - | - | 69124.00 | 67.50 | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | dev | native | 140.62 | 134.42 | 142.49 | 142.76 | 0.94x | 1.08x | 0.91x | 0.90x | - | - | 503.71 | 2332.00 | 2.28 | 0 |
| suite-core | w1_pure_cpu__dev | `rust-native` | dev | native | 156.15 | 156.05 | 157.20 | 157.40 | - | - | - | - | - | - | 10.58 | 2160.00 | 2.11 | - |
| suite-core | w1_pure_cpu__dev | `go-native` | dev | native | 149.03 | 145.83 | 152.65 | 153.11 | - | - | - | - | - | - | 50.00 | 2264.00 | 2.21 | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | dev | native | 130.78 | 130.28 | 133.11 | 133.64 | - | - | - | - | - | - | 829.90 | 2292.00 | 2.24 | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | dev | native | 154.92 | 153.12 | 158.57 | 158.99 | - | - | - | - | - | - | 154.18 | 2112.00 | 2.06 | - |
| suite-core | w2_adt_memory__dev | `tky-native` | dev | native | 12.05 | 11.01 | 14.14 | 14.55 | 0.84x | 0.71x | 0.89x | 0.68x | - | - | 503.71 | 21008.00 | 20.52 | 0 |
| suite-core | w2_adt_memory__dev | `rust-native` | dev | native | 17.84 | 16.91 | 18.36 | 18.48 | - | - | - | - | - | - | 10.93 | 14640.00 | 14.30 | - |
| suite-core | w2_adt_memory__dev | `go-native` | dev | native | 14.29 | 13.73 | 15.53 | 15.59 | - | - | - | - | - | - | 14.91 | 12768.00 | 12.47 | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | dev | native | 16.96 | 12.85 | 19.38 | 19.87 | - | - | - | - | - | - | 41.05 | 20784.00 | 20.30 | - |
| suite-core | w2_adt_memory__dev | `blood-native` | dev | native | 13.57 | 12.99 | 14.49 | 14.57 | - | - | - | - | - | - | 16.90 | 14644.00 | 14.30 | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | release | native | 9.29 | 8.84 | 10.01 | 10.18 | 1.02x | 0.40x | 1.39x | 1.14x | 0.06x | - | 568.50 | 9580.00 | 9.36 | 0 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | release | wasmtime | 11.00 | 10.39 | 11.89 | 12.07 | - | 0.25x | 0.85x | - | - | - | 437.70 | 29004.00 | 28.32 | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | release | node-jspi | 46.11 | 42.56 | 50.54 | 51.30 | - | 1.04x | 3.55x | - | - | - | 390.12 | 73536.00 | 71.81 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | release | wasmtime-gc | 44.32 | 43.19 | 45.20 | 45.36 | - | - | - | - | - | - | 714.09 | 84048.00 | 82.08 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | release | wasmtime-wasip1 | 12.98 | 12.10 | 13.74 | 13.85 | - | - | - | - | - | - | 133.18 | 26976.00 | 26.34 | - |
| suite-mono | mono_aos_struct_scan | `rust-native` | release | native | 8.13 | 7.82 | 8.86 | 8.96 | - | - | - | - | - | - | 11.05 | 9848.00 | 9.62 | - |
| suite-mono | mono_aos_struct_scan | `go-native` | release | native | 9.13 | 9.00 | 9.49 | 9.56 | - | - | - | - | - | - | 38.97 | 10324.00 | 10.08 | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | release | native | 23.18 | 22.50 | 23.69 | 23.76 | - | - | - | - | - | - | 1186.23 | 15572.00 | 15.21 | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | release | native | 6.69 | 6.53 | 7.73 | 7.79 | - | - | - | - | - | - | 606.06 | 9700.00 | 9.47 | - |
| suite-mono | mono_aos_struct_scan | `js-node` | release | node-v8 | 147.42 | 137.86 | 155.41 | 157.27 | - | - | - | - | - | - | - | 278988.00 | 272.45 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | release | native | 12.31 | 11.88 | 13.18 | 13.38 | 0.83x | 0.87x | 1.18x | 0.88x | 0.16x | - | 568.50 | 9600.00 | 9.38 | 0 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | release | wasmtime | 15.66 | 15.16 | 16.54 | 16.58 | - | 0.66x | 1.06x | - | - | - | 437.70 | 31464.00 | 30.73 | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | release | node-jspi | 42.45 | 41.64 | 47.45 | 48.08 | - | 1.79x | 2.87x | - | - | - | 390.12 | 75996.00 | 74.21 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | release | wasmtime-gc | 23.73 | 22.44 | 24.23 | 24.27 | - | - | - | - | - | - | 714.09 | 28320.00 | 27.66 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | release | wasmtime-wasip1 | 14.79 | 14.24 | 14.87 | 14.88 | - | - | - | - | - | - | 129.46 | 27064.00 | 26.43 | - |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | release | native | 13.96 | 13.85 | 14.18 | 14.23 | - | - | - | - | - | - | 11.05 | 11816.00 | 11.54 | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | release | native | 14.85 | 14.67 | 14.95 | 14.95 | - | - | - | - | - | - | 38.97 | 12244.00 | 11.96 | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | release | native | 14.07 | 13.71 | 14.29 | 14.30 | - | - | - | - | - | - | 1186.23 | 9776.00 | 9.55 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | release | native | 10.43 | 10.11 | 11.33 | 11.38 | - | - | - | - | - | - | 606.06 | 9700.00 | 9.47 | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | release | node-v8 | 78.93 | 77.23 | 79.96 | 80.21 | - | - | - | - | - | - | - | 78396.00 | 76.56 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | release | native | 4.97 | 4.76 | 5.59 | 5.73 | 0.96x | 0.54x | 1.08x | 0.97x | 0.07x | - | 568.50 | 8984.00 | 8.77 | 0 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | release | wasmtime | 7.96 | 7.55 | 8.47 | 8.51 | - | 0.40x | 1.01x | - | - | - | 437.70 | 30968.00 | 30.24 | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | release | node-jspi | 33.97 | 31.33 | 34.70 | 34.72 | - | 1.72x | 4.33x | - | - | - | 390.12 | 75572.00 | 73.80 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | release | wasmtime-gc | 19.71 | 18.04 | 20.94 | 21.02 | - | - | - | - | - | - | 714.09 | 34128.00 | 33.33 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | release | wasmtime-wasip1 | 7.85 | 7.53 | 8.02 | 8.03 | - | - | - | - | - | - | 164.37 | 27272.00 | 26.63 | - |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | release | native | 5.13 | 4.81 | 5.49 | 5.53 | - | - | - | - | - | - | 11.05 | 13992.00 | 13.66 | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | release | native | 5.16 | 4.92 | 5.48 | 5.51 | - | - | - | - | - | - | 38.97 | 14676.00 | 14.33 | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | release | native | 9.17 | 8.80 | 9.46 | 9.48 | - | - | - | - | - | - | 1186.23 | 17492.00 | 17.08 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | release | native | 4.61 | 4.42 | 4.85 | 4.86 | - | - | - | - | - | - | 606.06 | 9752.00 | 9.52 | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | release | node-v8 | 69.04 | 68.68 | 70.38 | 70.43 | - | - | - | - | - | - | - | 131944.00 | 128.85 | - |
| suite-mono | mono_generic_container_sort | `tky-native` | release | native | 14.99 | 14.58 | 15.88 | 16.04 | 0.95x | 0.69x | 0.89x | 1.19x | 0.17x | - | 568.50 | 6380.00 | 6.23 | 0 |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | release | wasmtime | 23.07 | 22.45 | 24.57 | 24.58 | - | 0.38x | 0.96x | - | - | - | 437.70 | 26248.00 | 25.63 | - |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | release | node-jspi | 48.50 | 47.03 | 48.84 | 48.92 | - | 0.80x | 2.02x | - | - | - | 390.12 | 70344.00 | 68.70 | - |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | release | wasmtime-gc | 60.74 | 59.93 | 61.76 | 61.91 | - | - | - | - | - | - | 714.09 | 28960.00 | 28.28 | - |
| suite-mono | mono_generic_container_sort | `blood-wasm` | release | wasmtime-wasip1 | 24.03 | 23.63 | 24.42 | 24.43 | - | - | - | - | - | - | 160.10 | 24136.00 | 23.57 | - |
| suite-mono | mono_generic_container_sort | `rust-native` | release | native | 12.62 | 12.34 | 12.75 | 12.75 | - | - | - | - | - | - | 11.05 | 6696.00 | 6.54 | - |
| suite-mono | mono_generic_container_sort | `go-native` | release | native | 15.76 | 15.57 | 15.98 | 16.04 | - | - | - | - | - | - | 38.97 | 7124.00 | 6.96 | - |
| suite-mono | mono_generic_container_sort | `moonbit-native` | release | native | 21.76 | 21.35 | 22.48 | 22.56 | - | - | - | - | - | - | 1186.23 | 8156.00 | 7.96 | - |
| suite-mono | mono_generic_container_sort | `blood-native` | release | native | 16.88 | 16.35 | 18.10 | 18.26 | - | - | - | - | - | - | 606.06 | 6612.00 | 6.46 | - |
| suite-mono | mono_generic_container_sort | `js-node` | release | node-v8 | 90.16 | 89.51 | 91.48 | 91.67 | - | - | - | - | - | - | - | 105272.00 | 102.80 | - |
| suite-parallel | fiber_spawn_join | `tky-native` | release | native | 3.20 | 3.07 | 3.41 | 3.41 | 1.08x | - | 1.07x | 0.85x | - | - | 2262.24 | 7300.00 | 7.13 | 0 |
| suite-parallel | fiber_spawn_join | `rust-native` | release | native | 3.78 | 3.49 | 3.89 | 3.91 | - | - | - | - | - | - | 14.86 | 5764.00 | 5.63 | - |
| suite-parallel | fiber_spawn_join | `go-native` | release | native | 2.96 | 2.78 | 3.07 | 3.08 | - | - | - | - | - | - | 37.56 | 5724.00 | 5.59 | - |
| suite-parallel | fiber_spawn_join | `blood-native` | release | native | 3.00 | 2.88 | 3.18 | 3.19 | - | - | - | - | - | - | 1346.30 | 3672.00 | 3.59 | - |
| suite-parallel | parallel_map_chunked | `tky-native` | release | native | 2.73 | 2.63 | 3.12 | 3.12 | 0.97x | - | 1.08x | 1.04x | - | - | 2262.24 | 3076.00 | 3.00 | 0 |
| suite-parallel | parallel_map_chunked | `rust-native` | release | native | 2.62 | 2.58 | 2.69 | 2.70 | - | - | - | - | - | - | 14.86 | 3512.00 | 3.43 | - |
| suite-parallel | parallel_map_chunked | `go-native` | release | native | 2.81 | 2.79 | 2.97 | 3.01 | - | - | - | - | - | - | 37.56 | 2780.00 | 2.71 | - |
| suite-parallel | parallel_map_chunked | `blood-native` | release | native | 2.52 | 2.46 | 3.32 | 3.32 | - | - | - | - | - | - | 1346.30 | 2904.00 | 2.84 | - |
| suite-parallel | work_stealing_scale | `tky-native` | release | native | 3.23 | 3.22 | 3.28 | 3.29 | 0.90x | - | 1.02x | 0.99x | - | - | 2262.24 | 2928.00 | 2.86 | 0 |
| suite-parallel | work_stealing_scale | `rust-native` | release | native | 3.25 | 3.22 | 3.31 | 3.32 | - | - | - | - | - | - | 14.86 | 3396.00 | 3.32 | - |
| suite-parallel | work_stealing_scale | `go-native` | release | native | 3.59 | 3.52 | 3.61 | 3.61 | - | - | - | - | - | - | 37.56 | 2652.00 | 2.59 | - |
| suite-parallel | work_stealing_scale | `blood-native` | release | native | 3.17 | 3.14 | 3.21 | 3.21 | - | - | - | - | - | - | 1346.30 | 2776.00 | 2.71 | - |
| suite-parallel | rpc_pubsub | `tky-native` | release | native | 2.43 | 2.37 | 2.85 | 2.94 | 1.54x | - | 1.65x | 1.55x | 0.10x | - | 2262.24 | 2624.00 | 2.56 | 0 |
| suite-parallel | rpc_pubsub | `rust-native` | release | native | 1.57 | 1.53 | 2.10 | 2.23 | - | - | - | - | - | - | 14.86 | 3240.00 | 3.16 | - |
| suite-parallel | rpc_pubsub | `go-native` | release | native | 1.58 | 1.52 | 1.68 | 1.69 | - | - | - | - | - | - | 37.56 | 2268.00 | 2.21 | - |
| suite-parallel | rpc_pubsub | `blood-native` | release | native | 1.47 | 1.43 | 2.48 | 2.65 | - | - | - | - | - | - | 1346.30 | 2488.00 | 2.43 | - |
| suite-parallel | rpc_pubsub | `js-node` | release | node-v8 | 23.94 | 23.27 | 24.83 | 24.89 | - | - | - | - | - | - | - | 59588.00 | 58.19 | - |
| suite-std | collections_core | `tky-native` | release | native | 5.11 | 5.06 | 5.81 | 5.97 | 1.47x | 1.35x | 2.39x | 1.14x | 0.16x | - | 1811.65 | 4312.00 | 4.21 | 0 |
| suite-std | collections_core | `tky-wasm-cm` | release | wasmtime | 10.19 | 9.04 | 10.50 | 10.58 | - | 1.18x | 2.20x | - | - | - | 1678.85 | 24696.00 | 24.12 | - |
| suite-std | collections_core | `tky-wasm-jspi` | release | node-jspi | 39.46 | 39.02 | 42.30 | 42.81 | - | 4.58x | 8.52x | - | - | - | 1677.32 | 77048.00 | 75.24 | - |
| suite-std | collections_core | `rust-native` | release | native | 4.48 | 3.57 | 4.68 | 4.69 | - | - | - | - | - | - | 13.03 | 3868.00 | 3.78 | - |
| suite-std | collections_core | `go-native` | release | native | 3.47 | 3.41 | 3.60 | 3.62 | - | - | - | - | - | - | 39.26 | 4244.00 | 4.14 | - |
| suite-std | collections_core | `moonbit-native` | release | native | 3.79 | 3.68 | 3.96 | 3.98 | - | - | - | - | - | - | 1173.59 | 4128.00 | 4.03 | - |
| suite-std | collections_core | `moonbit-wasm-gc` | release | wasmtime-gc | 8.61 | 8.49 | 8.81 | 8.85 | - | - | - | - | - | - | 673.78 | 24888.00 | 24.30 | - |
| suite-std | collections_core | `blood-native` | release | native | 2.14 | 2.13 | 2.18 | 2.18 | - | - | - | - | - | - | 584.40 | 2788.00 | 2.72 | - |
| suite-std | collections_core | `blood-wasm` | release | wasmtime-wasip1 | 4.63 | 4.56 | 5.94 | 5.97 | - | - | - | - | - | - | 249.38 | 20316.00 | 19.84 | - |
| suite-std | collections_core | `js-node` | release | node-v8 | 31.04 | 29.96 | 34.28 | 35.01 | - | - | - | - | - | - | - | 70800.00 | 69.14 | - |
| suite-std | text_unicode_glob_regex | `tky-native` | release | native | 11.52 | 11.32 | 11.92 | 12.01 | 0.23x | - | - | 1.05x | 0.39x | - | 2085.13 | 2644.00 | 2.58 | 0 |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | release | wasmtime | 24.42 | 23.42 | 24.94 | 24.94 | - | - | - | - | - | - | 2043.27 | 22364.00 | 21.84 | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | release | node-jspi | 55.81 | 51.96 | 56.85 | 57.07 | - | - | - | - | - | - | 1968.05 | 70168.00 | 68.52 | - |
| suite-std | text_unicode_glob_regex | `rust-native` | release | native | 11.02 | 10.44 | 11.26 | 11.31 | - | - | - | - | - | - | 15.49 | 4032.00 | 3.94 | - |
| suite-std | text_unicode_glob_regex | `go-native` | release | native | 50.95 | 50.66 | 51.69 | 51.75 | - | - | - | - | - | - | 42.94 | 2656.00 | 2.59 | - |
| suite-std | text_unicode_glob_regex | `js-node` | release | node-v8 | 29.55 | 29.37 | 30.60 | 30.84 | - | - | - | - | - | - | - | 63664.00 | 62.17 | - |
| suite-std | serde_schema_formats | `tky-native` | release | native | 24.28 | 24.01 | 24.33 | 24.34 | - | - | - | 1.50x | - | - | 2229.12 | 2380.00 | 2.32 | 0 |
| suite-std | serde_schema_formats | `tky-wasm-cm` | release | wasmtime | 44.70 | 42.84 | 45.46 | 45.55 | - | - | - | - | - | - | 2081.04 | 22388.00 | 21.86 | - |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | release | node-jspi | 78.90 | 78.06 | 82.13 | 82.78 | - | - | - | - | - | - | 2098.24 | 78036.00 | 76.21 | - |
| suite-std | serde_schema_formats | `rust-native` | release | native | 16.18 | 14.60 | 16.50 | 16.54 | - | - | - | - | - | - | 18.75 | 2696.00 | 2.63 | - |
| suite-std | value_parsers | `tky-native` | release | native | 8.83 | 8.42 | 9.78 | 9.82 | 1.15x | 0.57x | - | 1.10x | 0.18x | - | 1448.85 | 2024.00 | 1.98 | 0 |
| suite-std | value_parsers | `tky-wasm-cm` | release | wasmtime | 14.19 | 13.37 | 15.06 | 15.08 | - | 0.31x | - | - | - | - | 1340.23 | 21408.00 | 20.91 | - |
| suite-std | value_parsers | `tky-wasm-jspi` | release | node-jspi | 38.76 | 37.91 | 40.34 | 40.72 | - | 0.84x | - | - | - | - | 1473.41 | 65684.00 | 64.14 | - |
| suite-std | value_parsers | `rust-native` | release | native | 8.04 | 7.14 | 8.67 | 8.78 | - | - | - | - | - | - | 16.65 | 2232.00 | 2.18 | - |
| suite-std | value_parsers | `go-native` | release | native | 7.69 | 7.59 | 7.69 | 7.69 | - | - | - | - | - | - | 39.54 | 7248.00 | 7.08 | - |
| suite-std | value_parsers | `moonbit-native` | release | native | 15.48 | 15.16 | 15.60 | 15.62 | - | - | - | - | - | - | 1082.95 | 2140.00 | 2.09 | - |
| suite-std | value_parsers | `moonbit-wasm-gc` | release | wasmtime-gc | 46.02 | 45.88 | 47.24 | 47.26 | - | - | - | - | - | - | 661.40 | 18904.00 | 18.46 | - |
| suite-std | value_parsers | `js-node` | release | node-v8 | 50.01 | 45.57 | 51.25 | 51.46 | - | - | - | - | - | - | - | 68408.00 | 66.80 | - |
| suite-std | crypto_compress | `tky-native` | release | native | 4.19 | 4.08 | 4.24 | 4.24 | - | - | - | 1.37x | - | - | 1442.00 | 5476.00 | 5.35 | 0 |
| suite-std | crypto_compress | `rust-native` | release | native | 3.06 | 2.98 | 3.10 | 3.10 | - | - | - | - | - | - | 16.50 | 2732.00 | 2.67 | - |
| suite-std | wasm_boundary_arena | `tky-native` | release | native | 1.98 | 1.96 | 3.39 | 3.74 | 0.86x | 0.98x | 1.03x | 0.96x | 0.07x | - | 463.55 | 1972.00 | 1.93 | 0 |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | release | wasmtime | 4.21 | 3.90 | 4.48 | 4.54 | - | 0.84x | 1.21x | - | - | - | 365.18 | 21564.00 | 21.06 | - |
| suite-std | wasm_boundary_arena | `rust-native` | release | native | 2.06 | 2.03 | 2.08 | 2.08 | - | - | - | - | - | - | 11.00 | 2240.00 | 2.19 | - |
| suite-std | wasm_boundary_arena | `go-native` | release | native | 2.30 | 2.18 | 2.36 | 2.36 | - | - | - | - | - | - | 38.95 | 2120.00 | 2.07 | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | release | native | 2.02 | 1.97 | 2.05 | 2.05 | - | - | - | - | - | - | 1082.70 | 2144.00 | 2.09 | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | release | wasmtime-gc | 5.01 | 4.85 | 5.11 | 5.11 | - | - | - | - | - | - | 678.91 | 18900.00 | 18.46 | - |
| suite-std | wasm_boundary_arena | `blood-native` | release | native | 1.92 | 1.91 | 2.41 | 2.51 | - | - | - | - | - | - | 492.29 | 1920.00 | 1.88 | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | release | wasmtime-wasip1 | 3.48 | 3.26 | 5.30 | 5.40 | - | - | - | - | - | - | 139.04 | 19792.00 | 19.33 | - |
| suite-std | wasm_boundary_arena | `js-node` | release | node-v8 | 28.19 | 27.28 | 28.74 | 28.86 | - | - | - | - | - | - | - | 64192.00 | 62.69 | - |
| suite-std | collections_core__dev | `tky-native` | dev | native | 15.23 | 15.03 | 15.54 | 15.61 | 3.21x | 2.30x | 2.88x | 1.58x | - | - | 1307.88 | 4488.00 | 4.38 | 0 |
| suite-std | collections_core__dev | `rust-native` | dev | native | 9.63 | 9.58 | 9.85 | 9.87 | - | - | - | - | - | - | 10.77 | 3984.00 | 3.89 | - |
| suite-std | collections_core__dev | `go-native` | dev | native | 4.74 | 4.59 | 4.77 | 4.77 | - | - | - | - | - | - | 50.59 | 4236.00 | 4.14 | - |
| suite-std | collections_core__dev | `moonbit-native` | dev | native | 6.61 | 6.50 | 6.76 | 6.79 | - | - | - | - | - | - | 820.42 | 4188.00 | 4.09 | - |
| suite-std | collections_core__dev | `blood-native` | dev | native | 5.29 | 5.14 | 5.32 | 5.33 | - | - | - | - | - | - | 255.90 | 3016.00 | 2.95 | - |
| suite-ui | pokedex_ui | `tky-native` | release | native | 54.35 | 54.02 | 55.18 | 55.30 | - | - | - | - | - | 0.32x | 7006.00 | 4572.00 | 4.46 | 0 |
| suite-ui | pokedex_ui | `nsh-native` | release | native | 169.46 | 167.05 | 170.75 | 171.00 | - | - | - | - | - | - | 81.63 | 15516.00 | 15.15 | - |
| suite-ui | pokedex_filter | `tky-native` | release | native | 3.03 | 3.01 | 3.04 | 3.05 | - | - | - | 1.54x | - | - | 415.90 | 2996.00 | 2.93 | 0 |
| suite-ui | pokedex_filter | `rust-native` | release | native | 1.97 | 1.96 | 2.02 | 2.02 | - | - | - | - | - | - | 16.21 | 2392.00 | 2.34 | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | release | native | 3.99 | 3.95 | 4.00 | 4.00 | - | - | - | 2.32x | - | - | 1591.33 | 2100.00 | 2.05 | 0 |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | release | native | 1.72 | 1.71 | 1.78 | 1.79 | - | - | - | - | - | - | 10.89 | 2192.00 | 2.14 | - |
| suite-ui | media_svg_canvas | `tky-native` | release | native | 5.05 | 4.99 | 5.20 | 5.24 | - | - | - | 1.04x | - | - | 2248.08 | 1972.00 | 1.93 | 0 |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | release | wasmtime | 10.18 | 10.01 | 10.24 | 10.24 | - | - | - | - | - | - | 2179.12 | 21500.00 | 21.00 | - |
| suite-ui | media_svg_canvas | `rust-native` | release | native | 4.84 | 4.79 | 4.87 | 4.88 | - | - | - | - | - | - | 11.65 | 2272.00 | 2.22 | - |

## Binary & Wasm Artifact Sizes

| Suite | Workload | Target | Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Wasm Imports |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| suite-core | w1_pure_cpu | `tky-native` | 88,080 | 88,064 | - | - | - | - |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 85,203 | - | 26,694 | 29,362 | 25,079 | 42 |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 61,323 | - | 21,267 | 23,396 | 20,014 | 5 |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w1_pure_cpu | `blood-wasm` | 20,548 | - | 8,277 | 9,082 | 7,644 | 2 |
| suite-core | w1_pure_cpu | `rust-native` | 444,840 | 347,072 | - | - | - | - |
| suite-core | w1_pure_cpu | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w1_pure_cpu | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w1_pure_cpu | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w1_pure_cpu | `js-node` | - | - | - | - | - | - |
| suite-core | w2_adt_memory | `tky-native` | 88,080 | 88,064 | - | - | - | - |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 85,203 | - | 26,694 | 29,362 | 25,079 | 42 |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 61,323 | - | 21,267 | 23,396 | 20,014 | 5 |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w2_adt_memory | `blood-wasm` | 21,694 | - | 8,718 | 9,593 | 8,009 | 2 |
| suite-core | w2_adt_memory | `rust-native` | 444,840 | 347,072 | - | - | - | - |
| suite-core | w2_adt_memory | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w2_adt_memory | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w2_adt_memory | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w2_adt_memory | `js-node` | - | - | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 88,080 | 88,064 | - | - | - | - |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 85,203 | - | 26,694 | 29,362 | 25,079 | 42 |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 61,323 | - | 21,267 | 23,396 | 20,014 | 5 |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w3_buffer_scan | `blood-wasm` | 21,282 | - | 8,628 | 9,467 | 8,005 | 2 |
| suite-core | w3_buffer_scan | `rust-native` | 444,840 | 347,072 | - | - | - | - |
| suite-core | w3_buffer_scan | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w3_buffer_scan | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w3_buffer_scan | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w3_buffer_scan | `js-node` | - | - | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 88,080 | 88,064 | - | - | - | - |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 85,203 | - | 26,694 | 29,362 | 25,079 | 42 |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 61,323 | - | 21,267 | 23,396 | 20,014 | 5 |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w4_effect_handlers | `blood-wasm` | 20,637 | - | 8,259 | 9,074 | 7,623 | 2 |
| suite-core | w4_effect_handlers | `rust-native` | 444,840 | 347,072 | - | - | - | - |
| suite-core | w4_effect_handlers | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w4_effect_handlers | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w4_effect_handlers | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w4_effect_handlers | `js-node` | - | - | - | - | - | - |
| suite-core | w5_simd_math | `tky-native` | 88,080 | 88,064 | - | - | - | - |
| suite-core | w5_simd_math | `tky-wasm-cm` | 85,203 | - | 26,694 | 29,362 | 25,079 | 42 |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 61,323 | - | 21,267 | 23,396 | 20,014 | 5 |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 2,456 | - | 1,399 | 1,422 | 1,337 | - |
| suite-core | w5_simd_math | `blood-wasm` | 20,575 | - | 8,319 | 9,134 | 7,684 | 2 |
| suite-core | w5_simd_math | `rust-native` | 444,840 | 347,072 | - | - | - | - |
| suite-core | w5_simd_math | `go-native` | 2,378,747 | 1,536,160 | - | - | - | - |
| suite-core | w5_simd_math | `moonbit-native` | 320,848 | 186,912 | - | - | - | - |
| suite-core | w5_simd_math | `blood-native` | 151,136 | 151,128 | - | - | - | - |
| suite-core | w5_simd_math | `js-node` | - | - | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 97,320 | 90,224 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `rust-native` | 4,739,288 | 389,352 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `go-native` | 2,323,958 | 1,601,592 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 865,800 | 163,568 | - | - | - | - |
| suite-core | w1_pure_cpu__dev | `blood-native` | 406,720 | 321,744 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `tky-native` | 97,320 | 90,224 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `rust-native` | 4,739,288 | 389,352 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `go-native` | 2,323,958 | 1,601,592 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 865,800 | 163,568 | - | - | - | - |
| suite-core | w2_adt_memory__dev | `blood-native` | 406,720 | 321,744 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-native` | 94,952 | 94,936 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 90,754 | - | 28,291 | 31,348 | 26,500 | 42 |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 71,517 | - | 23,813 | 26,433 | 22,451 | 5 |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 22,162 | - | 9,021 | 9,894 | 8,403 | 2 |
| suite-mono | mono_aos_struct_scan | `rust-native` | 447,840 | 351,424 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `blood-native` | 160,488 | 160,480 | - | - | - | - |
| suite-mono | mono_aos_struct_scan | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 94,952 | 94,936 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 90,754 | - | 28,291 | 31,348 | 26,500 | 42 |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 71,517 | - | 23,813 | 26,433 | 22,451 | 5 |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 25,734 | - | 9,427 | 10,434 | 8,749 | 2 |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 447,840 | 351,424 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 160,488 | 160,480 | - | - | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 94,952 | 94,936 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 90,754 | - | 28,291 | 31,348 | 26,500 | 42 |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 71,517 | - | 23,813 | 26,433 | 22,451 | 5 |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 22,646 | - | 9,129 | 10,043 | 8,449 | 2 |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 447,840 | 351,424 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 160,488 | 160,480 | - | - | - | - |
| suite-mono | mono_generic_hof_pipeline | `js-node` | - | - | - | - | - | - |
| suite-mono | mono_generic_container_sort | `tky-native` | 94,952 | 94,936 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | 90,754 | - | 28,291 | 31,348 | 26,500 | 42 |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | 71,517 | - | 23,813 | 26,433 | 22,451 | 5 |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | 9,029 | - | 3,992 | 4,198 | 3,827 | - |
| suite-mono | mono_generic_container_sort | `blood-wasm` | 24,580 | - | 9,865 | 10,855 | 9,136 | 2 |
| suite-mono | mono_generic_container_sort | `rust-native` | 447,840 | 351,424 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `go-native` | 2,375,067 | 1,532,064 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `moonbit-native` | 324,136 | 191,088 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `blood-native` | 160,488 | 160,480 | - | - | - | - |
| suite-mono | mono_generic_container_sort | `js-node` | - | - | - | - | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 378,112 | 378,096 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `rust-native` | 980,784 | 693,472 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | fiber_spawn_join | `blood-native` | 487,536 | 487,536 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `tky-native` | 378,112 | 378,096 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `rust-native` | 980,784 | 693,472 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | parallel_map_chunked | `blood-native` | 487,536 | 487,536 | - | - | - | - |
| suite-parallel | work_stealing_scale | `tky-native` | 378,112 | 378,096 | - | - | - | - |
| suite-parallel | work_stealing_scale | `rust-native` | 980,784 | 693,472 | - | - | - | - |
| suite-parallel | work_stealing_scale | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | work_stealing_scale | `blood-native` | 487,536 | 487,536 | - | - | - | - |
| suite-parallel | rpc_pubsub | `tky-native` | 378,112 | 378,096 | - | - | - | - |
| suite-parallel | rpc_pubsub | `rust-native` | 980,784 | 693,472 | - | - | - | - |
| suite-parallel | rpc_pubsub | `go-native` | 2,384,542 | 1,540,256 | - | - | - | - |
| suite-parallel | rpc_pubsub | `blood-native` | 487,536 | 487,536 | - | - | - | - |
| suite-parallel | rpc_pubsub | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core | `tky-native` | 146,720 | 146,704 | - | - | - | - |
| suite-std | collections_core | `tky-wasm-cm` | 143,007 | - | 37,478 | 42,752 | 34,972 | 42 |
| suite-std | collections_core | `tky-wasm-jspi` | 128,900 | - | 33,469 | 38,463 | 31,555 | 5 |
| suite-std | collections_core | `rust-native` | 459,480 | 359,904 | - | - | - | - |
| suite-std | collections_core | `go-native` | 2,373,618 | 1,532,064 | - | - | - | - |
| suite-std | collections_core | `moonbit-native` | 319,400 | 186,912 | - | - | - | - |
| suite-std | collections_core | `moonbit-wasm-gc` | 10,947 | - | 4,543 | 4,862 | 4,355 | - |
| suite-std | collections_core | `blood-native` | 162,536 | 162,528 | - | - | - | - |
| suite-std | collections_core | `blood-wasm` | 44,020 | - | 16,674 | 18,468 | 15,436 | 2 |
| suite-std | collections_core | `js-node` | - | - | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 346,064 | 346,048 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 329,976 | - | 81,052 | 96,167 | 76,064 | 42 |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 315,846 | - | 78,776 | 94,109 | 74,054 | 5 |
| suite-std | text_unicode_glob_regex | `rust-native` | 2,848,160 | 2,155,776 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `go-native` | 2,765,362 | 1,818,784 | - | - | - | - |
| suite-std | text_unicode_glob_regex | `js-node` | - | - | - | - | - | - |
| suite-std | serde_schema_formats | `tky-native` | 413,656 | 413,640 | - | - | - | - |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 450,885 | - | 91,951 | 118,287 | 86,374 | 42 |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 442,399 | - | 91,356 | 117,246 | 86,091 | 5 |
| suite-std | serde_schema_formats | `rust-native` | 954,248 | 737,104 | - | - | - | - |
| suite-std | value_parsers | `tky-native` | 48,144 | 48,128 | - | - | - | - |
| suite-std | value_parsers | `tky-wasm-cm` | 43,224 | - | 15,206 | 16,085 | 14,241 | 42 |
| suite-std | value_parsers | `tky-wasm-jspi` | 29,129 | - | 11,222 | 11,883 | 10,530 | 5 |
| suite-std | value_parsers | `rust-native` | 438,512 | 343,896 | - | - | - | - |
| suite-std | value_parsers | `go-native` | 2,367,769 | 1,527,968 | - | - | - | - |
| suite-std | value_parsers | `moonbit-native` | 310,648 | 178,720 | - | - | - | - |
| suite-std | value_parsers | `moonbit-wasm-gc` | 5,439 | - | 2,690 | 2,783 | 2,559 | - |
| suite-std | value_parsers | `js-node` | - | - | - | - | - | - |
| suite-std | crypto_compress | `tky-native` | 5,211,384 | 5,211,376 | - | - | - | - |
| suite-std | crypto_compress | `rust-native` | 582,624 | 468,616 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-native` | 45,376 | 45,360 | - | - | - | - |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 40,966 | - | 14,150 | 14,924 | 13,214 | 42 |
| suite-std | wasm_boundary_arena | `rust-native` | 431,840 | 338,312 | - | - | - | - |
| suite-std | wasm_boundary_arena | `go-native` | 2,355,049 | 1,519,776 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-native` | 310,304 | 178,720 | - | - | - | - |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 740 | - | 497 | 501 | 456 | - |
| suite-std | wasm_boundary_arena | `blood-native` | 135,424 | 135,416 | - | - | - | - |
| suite-std | wasm_boundary_arena | `blood-wasm` | 21,427 | - | 8,521 | 9,340 | 7,858 | 2 |
| suite-std | wasm_boundary_arena | `js-node` | - | - | - | - | - | - |
| suite-std | collections_core__dev | `tky-native` | 241,608 | 231,344 | - | - | - | - |
| suite-std | collections_core__dev | `rust-native` | 5,041,392 | 430,152 | - | - | - | - |
| suite-std | collections_core__dev | `go-native` | 2,309,320 | 1,589,272 | - | - | - | - |
| suite-std | collections_core__dev | `moonbit-native` | 806,816 | 159,280 | - | - | - | - |
| suite-std | collections_core__dev | `blood-native` | 437,232 | 342,944 | - | - | - | - |
| suite-ui | pokedex_ui | `tky-native` | 2,007,896 | 2,007,880 | - | - | - | - |
| suite-ui | pokedex_ui | `nsh-native` | 23,311,440 | 18,190,424 | - | - | - | - |
| suite-ui | pokedex_filter | `tky-native` | 2,007,896 | 2,007,880 | - | - | - | - |
| suite-ui | pokedex_filter | `rust-native` | 565,528 | 447,536 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 123,888 | 123,872 | - | - | - | - |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 431,768 | 338,296 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-native` | 46,896 | 46,880 | - | - | - | - |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 41,159 | - | 14,784 | 15,609 | 13,763 | 42 |
| suite-ui | media_svg_canvas | `rust-native` | 432,760 | 338,920 | - | - | - | - |

## Parallel Scaling (1 / 2 / 4 / 8 Threads)

| Suite | Workload | Target | 1T ms | 2T ms | 4T ms | 8T ms | Speedup 8T | Break? |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 14.99 | 8.17 | 4.79 | 3.24 | 4.63x | no |
| suite-parallel | work_stealing_scale | `rust-native` | 15.12 | 8.10 | 4.74 | 3.18 | 4.75x | no |
| suite-parallel | work_stealing_scale | `go-native` | 16.89 | 9.23 | 5.44 | 3.52 | 4.80x | no |
| suite-parallel | work_stealing_scale | `blood-native` | 14.80 | 8.07 | 4.74 | 3.13 | 4.73x | no |

## Unresolved P0 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.69x | CRITICAL >=10x size_raw regression (34.692x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.65x | CRITICAL >=10x size_gzip regression (20.648x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.76x | CRITICAL >=10x size_brotli regression (18.758x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.97x | CRITICAL >=10x size_raw regression (24.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.45x | CRITICAL >=10x size_gzip regression (16.453x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.97x | CRITICAL >=10x size_brotli regression (14.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.69x | CRITICAL >=10x size_raw regression (34.692x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.65x | CRITICAL >=10x size_gzip regression (20.648x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.76x | CRITICAL >=10x size_brotli regression (18.758x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.97x | CRITICAL >=10x size_raw regression (24.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.45x | CRITICAL >=10x size_gzip regression (16.453x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.97x | CRITICAL >=10x size_brotli regression (14.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.69x | CRITICAL >=10x size_raw regression (34.692x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.65x | CRITICAL >=10x size_gzip regression (20.648x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.76x | CRITICAL >=10x size_brotli regression (18.758x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.97x | CRITICAL >=10x size_raw regression (24.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.45x | CRITICAL >=10x size_gzip regression (16.453x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.97x | CRITICAL >=10x size_brotli regression (14.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.69x | CRITICAL >=10x size_raw regression (34.692x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.65x | CRITICAL >=10x size_gzip regression (20.648x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.76x | CRITICAL >=10x size_brotli regression (18.758x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 8.96x | P0 >=5x speed regression (8.96x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.97x | CRITICAL >=10x size_raw regression (24.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.45x | CRITICAL >=10x size_gzip regression (16.453x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.97x | CRITICAL >=10x size_brotli regression (14.969x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 9.74x | P0 >=5x speed regression (9.739x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 34.69x | CRITICAL >=10x size_raw regression (34.692x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 20.65x | CRITICAL >=10x size_gzip regression (20.648x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `moonbit-wasm-gc` | 18.76x | CRITICAL >=10x size_brotli regression (18.758x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.09x | P0 >=5x speed regression (5.092x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 24.97x | CRITICAL >=10x size_raw regression (24.969x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 16.45x | CRITICAL >=10x size_gzip regression (16.453x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 14.97x | CRITICAL >=10x size_brotli regression (14.969x vs moonbit-wasm-gc) |
| P0 | speed | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 5.29x | P0 >=5x speed regression (5.285x vs blood-wasm) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.05x | CRITICAL >=10x size_raw regression (10.051x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.47x | P0 >=5x size_gzip regression (7.467x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.92x | P0 >=5x size_brotli regression (6.924x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.92x | P0 >=5x size_raw regression (7.921x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.30x | P0 >=5x size_gzip regression (6.297x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.87x | P0 >=5x size_brotli regression (5.866x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.05x | CRITICAL >=10x size_raw regression (10.051x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.47x | P0 >=5x size_gzip regression (7.467x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.92x | P0 >=5x size_brotli regression (6.924x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.92x | P0 >=5x size_raw regression (7.921x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.30x | P0 >=5x size_gzip regression (6.297x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.87x | P0 >=5x size_brotli regression (5.866x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.05x | CRITICAL >=10x size_raw regression (10.051x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.47x | P0 >=5x size_gzip regression (7.467x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.92x | P0 >=5x size_brotli regression (6.924x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.92x | P0 >=5x size_raw regression (7.921x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.30x | P0 >=5x size_gzip regression (6.297x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.87x | P0 >=5x size_brotli regression (5.866x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 10.05x | CRITICAL >=10x size_raw regression (10.051x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.47x | P0 >=5x size_gzip regression (7.467x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | 6.92x | P0 >=5x size_brotli regression (6.924x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.92x | P0 >=5x size_raw regression (7.921x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 6.30x | P0 >=5x size_gzip regression (6.297x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.87x | P0 >=5x size_brotli regression (5.866x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 13.06x | CRITICAL >=10x size_raw regression (13.064x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.79x | P0 >=5x size_gzip regression (8.793x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `moonbit-wasm-gc` | 8.03x | P0 >=5x size_brotli regression (8.03x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 11.78x | CRITICAL >=10x size_raw regression (11.775x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.91x | P0 >=5x size_gzip regression (7.911x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 7.25x | P0 >=5x size_brotli regression (7.246x vs moonbit-wasm-gc) |
| P0 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 8.52x | P0 >=5x speed regression (8.523x vs blood-wasm) |
| P0 | size_raw | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 7.95x | P0 >=5x size_raw regression (7.947x vs moonbit-wasm-gc) |
| P0 | size_gzip | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.78x | P0 >=5x size_gzip regression (5.78x vs moonbit-wasm-gc) |
| P0 | size_brotli | suite-std | value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | 5.57x | P0 >=5x size_brotli regression (5.565x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 5.36x | P0 >=5x size_raw regression (5.356x vs moonbit-wasm-gc) |
| P0 | size_raw | suite-std | crypto_compress | `tky-native` vs `rust-native` | 8.95x | P0 >=5x size_raw regression (8.945x vs rust-native) |
| P0 CRITICAL >=10x | size_stripped | suite-std | crypto_compress | `tky-native` vs `rust-native` | 11.12x | CRITICAL >=10x size_stripped regression (11.121x vs rust-native) |
| P0 CRITICAL >=10x | size_raw | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 55.36x | CRITICAL >=10x size_raw regression (55.359x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_gzip | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 29.79x | CRITICAL >=10x size_gzip regression (29.788x vs moonbit-wasm-gc) |
| P0 CRITICAL >=10x | size_brotli | suite-std | wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | 28.98x | CRITICAL >=10x size_brotli regression (28.978x vs moonbit-wasm-gc) |

## Unresolved P1 Findings

| Severity | Category | Suite | Workload | Target vs Competitor | Ratio | Reason |
| --- | --- | --- | --- | --- | ---: | --- |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 4.15x | P1 2x-5x size_raw gap (4.147x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.23x | P1 2x-5x size_gzip gap (3.233x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-cm` vs `blood-wasm` | 3.28x | P1 2x-5x size_brotli gap (3.281x vs blood-wasm) |
| P1 | size_raw | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.98x | P1 2x-5x size_raw gap (2.984x vs blood-wasm) |
| P1 | size_gzip | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.58x | P1 2x-5x size_gzip gap (2.576x vs blood-wasm) |
| P1 | size_brotli | suite-core | w1_pure_cpu | `tky-wasm-jspi` vs `blood-wasm` | 2.62x | P1 2x-5x size_brotli gap (2.618x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.93x | P1 2x-5x size_raw gap (3.927x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.06x | P1 2x-5x size_gzip gap (3.061x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-cm` vs `blood-wasm` | 3.13x | P1 2x-5x size_brotli gap (3.131x vs blood-wasm) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 2.84x | P1 2x-5x speed gap (2.838x vs moonbit-wasm-gc) |
| P1 | speed | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.82x | P1 2x-5x speed gap (2.819x vs blood-wasm) |
| P1 | size_raw | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.83x | P1 2x-5x size_raw gap (2.827x vs blood-wasm) |
| P1 | size_gzip | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.44x | P1 2x-5x size_gzip gap (2.439x vs blood-wasm) |
| P1 | size_brotli | suite-core | w2_adt_memory | `tky-wasm-jspi` vs `blood-wasm` | 2.50x | P1 2x-5x size_brotli gap (2.499x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 4.00x | P1 2x-5x size_raw gap (4.004x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.10x | P1 2x-5x size_gzip gap (3.102x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | 3.13x | P1 2x-5x size_brotli gap (3.133x vs blood-wasm) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 3.08x | P1 2x-5x speed gap (3.078x vs moonbit-wasm-gc) |
| P1 | speed | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.55x | P1 2x-5x speed gap (2.548x vs blood-wasm) |
| P1 | size_raw | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.88x | P1 2x-5x size_raw gap (2.881x vs blood-wasm) |
| P1 | size_gzip | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.47x | P1 2x-5x size_gzip gap (2.471x vs blood-wasm) |
| P1 | size_brotli | suite-core | w3_buffer_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.50x | P1 2x-5x size_brotli gap (2.5x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 4.13x | P1 2x-5x size_raw gap (4.129x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.24x | P1 2x-5x size_gzip gap (3.236x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-cm` vs `blood-wasm` | 3.29x | P1 2x-5x size_brotli gap (3.29x vs blood-wasm) |
| P1 | size_raw | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.97x | P1 2x-5x size_raw gap (2.972x vs blood-wasm) |
| P1 | size_gzip | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.58x | P1 2x-5x size_gzip gap (2.578x vs blood-wasm) |
| P1 | size_brotli | suite-core | w4_effect_handlers | `tky-wasm-jspi` vs `blood-wasm` | 2.63x | P1 2x-5x size_brotli gap (2.625x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 4.14x | P1 2x-5x size_raw gap (4.141x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.22x | P1 2x-5x size_gzip gap (3.215x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-cm` vs `blood-wasm` | 3.26x | P1 2x-5x size_brotli gap (3.264x vs blood-wasm) |
| P1 | size_raw | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.98x | P1 2x-5x size_raw gap (2.98x vs blood-wasm) |
| P1 | size_gzip | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.56x | P1 2x-5x size_gzip gap (2.561x vs blood-wasm) |
| P1 | size_brotli | suite-core | w5_simd_math | `tky-wasm-jspi` vs `blood-wasm` | 2.61x | P1 2x-5x size_brotli gap (2.605x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 4.10x | P1 2x-5x size_raw gap (4.095x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.17x | P1 2x-5x size_gzip gap (3.168x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | 3.15x | P1 2x-5x size_brotli gap (3.154x vs blood-wasm) |
| P1 | speed | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.55x | P1 2x-5x speed gap (3.552x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 3.23x | P1 2x-5x size_raw gap (3.227x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.67x | P1 2x-5x size_gzip gap (2.672x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` vs `blood-wasm` | 2.67x | P1 2x-5x size_brotli gap (2.672x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 3.53x | P1 2x-5x size_raw gap (3.527x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 3.00x | P1 2x-5x size_gzip gap (3.004x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `blood-wasm` | 3.03x | P1 2x-5x size_brotli gap (3.029x vs blood-wasm) |
| P1 | speed | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.87x | P1 2x-5x speed gap (2.87x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.78x | P1 2x-5x size_raw gap (2.779x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.53x | P1 2x-5x size_gzip gap (2.533x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` vs `blood-wasm` | 2.57x | P1 2x-5x size_brotli gap (2.566x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 4.01x | P1 2x-5x size_raw gap (4.008x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 3.12x | P1 2x-5x size_gzip gap (3.121x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` vs `blood-wasm` | 3.14x | P1 2x-5x size_brotli gap (3.136x vs blood-wasm) |
| P1 | speed | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 4.33x | P1 2x-5x speed gap (4.327x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 3.16x | P1 2x-5x size_raw gap (3.158x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.63x | P1 2x-5x size_gzip gap (2.632x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` vs `blood-wasm` | 2.66x | P1 2x-5x size_brotli gap (2.657x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 3.69x | P1 2x-5x size_raw gap (3.692x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 2.89x | P1 2x-5x size_gzip gap (2.888x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-cm` vs `blood-wasm` | 2.90x | P1 2x-5x size_brotli gap (2.901x vs blood-wasm) |
| P1 | speed | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.02x | P1 2x-5x speed gap (2.018x vs blood-wasm) |
| P1 | size_raw | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.91x | P1 2x-5x size_raw gap (2.91x vs blood-wasm) |
| P1 | size_gzip | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.44x | P1 2x-5x size_gzip gap (2.435x vs blood-wasm) |
| P1 | size_brotli | suite-mono | mono_generic_container_sort | `tky-wasm-jspi` vs `blood-wasm` | 2.46x | P1 2x-5x size_brotli gap (2.457x vs blood-wasm) |
| P1 | speed | suite-std | collections_core | `tky-native` vs `blood-native` | 2.39x | P1 2x-5x speed gap (2.388x vs blood-native) |
| P1 | speed | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.20x | P1 2x-5x speed gap (2.201x vs blood-wasm) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 3.25x | P1 2x-5x size_raw gap (3.249x vs blood-wasm) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.32x | P1 2x-5x size_gzip gap (2.315x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-cm` vs `blood-wasm` | 2.27x | P1 2x-5x size_brotli gap (2.266x vs blood-wasm) |
| P1 | speed | suite-std | collections_core | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.58x | P1 2x-5x speed gap (4.583x vs moonbit-wasm-gc) |
| P1 | size_raw | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 2.93x | P1 2x-5x size_raw gap (2.928x vs blood-wasm) |
| P1 | size_gzip | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 2.08x | P1 2x-5x size_gzip gap (2.083x vs blood-wasm) |
| P1 | size_brotli | suite-std | collections_core | `tky-wasm-jspi` vs `blood-wasm` | 2.04x | P1 2x-5x size_brotli gap (2.044x vs blood-wasm) |
| P1 | size_gzip | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.27x | P1 2x-5x size_gzip gap (4.27x vs moonbit-wasm-gc) |
| P1 | size_brotli | suite-std | value_parsers | `tky-wasm-jspi` vs `moonbit-wasm-gc` | 4.12x | P1 2x-5x size_brotli gap (4.115x vs moonbit-wasm-gc) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `go-native` | 3.21x | P1 2x-5x speed gap (3.213x vs go-native) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `moonbit-native` | 2.30x | P1 2x-5x speed gap (2.304x vs moonbit-native) |
| P1 | speed | suite-std | collections_core__dev | `tky-native` vs `blood-native` | 2.88x | P1 2x-5x speed gap (2.879x vs blood-native) |
| P1 | size_raw | suite-ui | pokedex_filter | `tky-native` vs `rust-native` | 3.55x | P1 2x-5x size_raw gap (3.55x vs rust-native) |
| P1 | size_stripped | suite-ui | pokedex_filter | `tky-native` vs `rust-native` | 4.49x | P1 2x-5x size_stripped gap (4.487x vs rust-native) |
| P1 | speed | suite-ui | heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | 2.32x | P1 2x-5x speed gap (2.32x vs rust-native) |

## Pending FAIRNESS_AUDIT_NEEDED

None.

## 4-Axis Fairness Reverse-Audit Details

| Workload | Pair | Category | Ratio | Status | impl_alloc_copy | api_buffering | algorithm_equivalence | build_opt_strip_flags | Note |
| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w1_pure_cpu | `tky-native` vs `go-native` | speed | 0.74x | verified_fair | verified_clean (identical recursive fib(38), trial-division primes, and rolling mod loop; no extra allocations) | verified_clean (single stdout checksum line) | verified_equal (bit-exact checksum 872746227152) | verified_parity (go build -trimpath -ldflags=-s -w vs tky --release --backend c) | Clang -O3 thin-LTO native recursion vs Go goroutine stack-growth checks on fib(38) (tky=99.92ms vs go-native=134.83ms, 0.741x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w1_pure_cpu | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w1_pure_cpu | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w1_pure_cpu | `tky-native` vs `blood-native` | speed | 0.80x | verified_fair | verified_clean (zero heap allocs; tight while loops) | verified_clean (single stdout line) | verified_equal (fib 38 + trial-div primes 500k + 1M mod LCG) | verified_max (--release --opt 3 --lto thin; no extra march/unchecked flag in Blood 0.0.22) | Blood 0.0.22 beats tky on w2/w3/w4/w5; w1 0.795x is genuine codegen delta (Rust 82.47ms < tky 100.13ms < Blood 125.93ms). |
| w1_pure_cpu | `tky-native` vs `js-node` | speed | 0.38x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=99.92ms vs js-node=267.3ms, 0.374x). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w2_adt_memory | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w2_adt_memory | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | speed | 0.73x | verified_fair | verified_clean (200,000-node recursive binary ADT Tree build, transform, and fold; Perceus RC with in-place reuse vs MoonBit native runtime) | verified_clean (single stdout checksum line) | verified_equal (identical split (n-1)/2, seed transitions, even/odd depth transforms, and fold; bit-exact checksum=397279225400) | verified_parity (moon build --target native --release vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi Perceus RC in-place ADT reuse + LLVM 23 ThinLTO legitimately beats MoonBit native runtime on w2_adt_memory. |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w2_adt_memory | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w2_adt_memory | `tky-native` vs `js-node` | speed | 0.19x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=24.53ms vs js-node=60.42ms, 0.406x). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w3_buffer_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w3_buffer_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w3_buffer_scan | `tky-native` vs `js-node` | speed | 0.14x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=16.25ms vs js-node=52.66ms, 0.309x). |
| w3_buffer_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.75x | verified_fair | verified_clean (1,000,000-element i64 buffer fill, in-place transform, and weighted fold; MutableArray vs Vec<i64>.with_capacity) | verified_clean (single stdout checksum line) | verified_equal (identical 3-pass 1M-element buffer scan; bit-exact checksum=808221520636) | verified_parity (blood build --release --opt 3 --lto thin --target wasm32-wasip1 vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi Wasm-CM LLVM 23 + wasm-opt -O3 legitimately outperforms Blood 0.0.22 wasm32-wasip1 on w3_buffer_scan. |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w4_effect_handlers | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w4_effect_handlers | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w4_effect_handlers | `tky-native` vs `js-node` | speed | 0.04x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=1.18ms vs js-node=26.08ms, 0.045x). |
| w5_simd_math | `tky-native` vs `rust-native` | size_raw | 0.20x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `rust-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| w5_simd_math | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.033x). |
| w5_simd_math | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.051x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_raw | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.242x). |
| w5_simd_math | `tky-native` vs `moonbit-native` | size_stripped | 0.47x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.415x). |
| w5_simd_math | `tky-native` vs `js-node` | speed | 0.09x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.74ms vs js-node=35.47ms, 0.105x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w1_pure_cpu__dev | `tky-native` vs `rust-native` | size_stripped | 0.23x | verified_fair | verified_clean (identical workload algorithms & checksum=872746227152) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w1_pure_cpu__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w1_pure_cpu__dev | `tky-native` vs `moonbit-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_raw | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w1_pure_cpu__dev | `tky-native` vs `blood-native` | size_stripped | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | speed | 0.68x | verified_fair | verified_clean (Option<Box<Node>> binary tree build/transform/fold in suites/suite-core/rust/src/main.rs vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (cargo build dev profile vs tky build --dev) | Post-6gaps dev profile (16.11 ms) beats Rust cargo build --dev (18.18 ms, ratio=0.886x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.064x). |
| w2_adt_memory__dev | `tky-native` vs `rust-native` | size_stripped | 0.23x | verified_fair | verified_clean (identical workload algorithms & checksum=397279225400) | verified_clean (single stdout line) | verified_equal (same native workload under dev/debug profile) | verified_parity_strip_checked (cargo build debug + GNU strip 2.46.1 vs tky build LLVM 23 dev + GNU strip 2.46.1) | Rust debug binary retains larger std/panic/fmt runtime even after strip (389,352 B) vs slim tky LLVM 23 dev binary (155,520 B, ratio=0.399x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | speed | 0.84x | verified_fair | verified_clean (pointer-linked *node tree with go:noinline bbI64 in suites/suite-core/go/main.go vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (go build -gcflags=all=-N -l vs tky build --dev) | Pre-audited dev pair: tky-native --dev vs go-native -gcflags=all=-N -l in suites/suite-core/go/main.go. |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.131x). |
| w2_adt_memory__dev | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.169x). |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | speed | 0.71x | verified_fair | verified_clean (enum Tree build/transform/fold in suites/suite-core/moonbit/lib/core.mbt vs Perceus ADT Tree in suites/suite-core/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (200,000-node binary tree build/transform/fold, checksum=397279225400) | verified_parity (moon build --target native --debug vs tky build --dev) | Post-6gaps dev profile (15.05 ms) vs MoonBit native --debug (16.76 ms, ratio=0.898x); pre-audited for borderline jitter. |
| w2_adt_memory__dev | `tky-native` vs `moonbit-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.353x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_raw | 0.24x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.301x). |
| w2_adt_memory__dev | `tky-native` vs `blood-native` | size_stripped | 0.28x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.401x). |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin; Rust links std panic/formatting runtime (~448 KB raw), Tky links slim Zig tky_rt (~170 KB raw). | Tky smaller binary reflects slimmer C/Zig runtime vs Rust stdlib; algorithm and release flags are equivalent. |
| mono_aos_struct_scan | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line. | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_aos_struct_scan | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | speed | 0.40x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; MutableArray/Array vs FixedArray[Particle]; no extraneous copies) | verified_clean (single stdout checksum line) | verified_equal (identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 3 flat AoS struct storage + LLVM 23 ThinLTO (12.61 ms) beats MoonBit native C runtime (22.87 ms, ratio=0.551x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_aos_struct_scan | `tky-native` vs `moonbit-native` | size_stripped | 0.50x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=290840730132) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=290840730132) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_aos_struct_scan | `tky-native` vs `js-node` | speed | 0.06x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=109.38ms vs js-node=143.39ms, 0.763x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.25x | verified_fair | verified_clean (250,000 Particle structs x 12 passes; flat linear-memory AoS vs Wasm-GC FixedArray[Particle]) | verified_clean (single stdout/invoke checksum) | verified_equal (identical algorithm and bit-exact checksum=290840730132) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 3 flat linear-memory AoS (75,788 B, 30.83 ms) avoids Wasm-GC boxed struct indirection (9,029 B, 111.69 ms, ratio=0.276x). |
| mono_aos_struct_scan | `tky-wasm-cm` vs `blood-wasm` | speed | 0.85x | verified_fair | verified_clean (Vec::with_capacity of Copy Particle structs with direct indexed updates in suites/suite-mono/blood/main.blood vs MutableArray Particle in suites/suite-mono/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (250,000 Particle structs x 12 passes, identical LCG seed, reflection/gravity passes, exact dyadic floats, checksum=290840730132) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs blood build --release --opt 3 --lto thin --target wasm32-wasip1, both on Wasmtime 50.0.1) | Post-6gaps flat linear-memory AoS tky-wasm-cm (10.34 ms) beats Blood wasm32-wasip1 (13.35 ms, ratio=0.775x) on Wasmtime 50.0.1. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_narrow_array_i8_f32 | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer). | Direct array element reads/writes; single stdout checksum line. | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | speed | 0.83x | verified_fair | verified_clean (direct []uint8/[]float32 stencil loops with go:noinline bbInt barrier in suites/suite-mono/go/main.go vs MutableArray U8/F32 in suites/suite-mono/tky/main.tky) | verified_clean (single stdout checksum line) | verified_equal (1,000,000 U8/F32 elements x 4 stencil passes each, checksum=975099413608) | verified_parity (tky --release LLVM 23 ThinLTO vs go build -trimpath -ldflags=-s -w) | Post-6gaps narrow packed arrays + LLVM 23 ThinLTO (12.20 ms) beat Go native slices (14.94 ms, ratio=0.817x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `moonbit-native` | size_stripped | 0.50x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=975099413608) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=975099413608) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_narrow_array_i8_f32 | `tky-native` vs `js-node` | speed | 0.16x | verified_fair | verified_clean (1,000,000 U8/F32 elements x 4 stencil passes; MutableArray U8/F32 vs Uint8Array/Float32Array) | verified_clean (single stdout checksum line) | verified_equal (identical stencil math and bit-exact checksum=975099413608) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | Stage 1 narrow packed arrays + LLVM 23 AOT (29.00 ms) beat Node v26.15.1 V8 startup+JIT over typed arrays (76.74 ms, ratio=0.378x). |
| mono_narrow_array_i8_f32 | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.66x | verified_fair | verified_clean (FixedArray[Byte]/FixedArray[Float] in suites/suite-mono/moonbit/lib/mono.mbt vs flat linear-memory MutableArray U8/F32 in suites/suite-mono/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (1,000,000 U8/F32 elements x 4 stencil passes each, checksum=975099413608) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs moon build --target wasm-gc --release, both on Wasmtime 50.0.1) | Post-6gaps linear-memory narrow packed arrays in tky-wasm-cm beat MoonBit Wasm-GC FixedArray[Byte]/FixedArray[Float] (ratio=0.653x) on Wasmtime 50.0.1. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_hof_pipeline | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements). | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_hof_pipeline | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | speed | 0.54x | verified_fair | verified_clean (200,000 elements; MutableArray.withCapacity + push vs Array(capacity=) + push; equivalent allocations) | verified_clean (single stdout checksum line) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2 generic HOF/closure monomorphization + LLVM 23 ThinLTO (4.84 ms) beats MoonBit native (8.83 ms, ratio=0.548x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_hof_pipeline | `tky-native` vs `moonbit-native` | size_stripped | 0.50x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=960118124459) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=960118124459) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_hof_pipeline | `tky-native` vs `js-node` | speed | 0.07x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=19.67ms vs js-node=67.76ms, 0.29x). |
| mono_generic_hof_pipeline | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.40x | verified_fair | verified_clean (200,000 elements; linear-memory Array/MutableArray vs Wasm-GC Array with identical capacity hints) | verified_clean (single stdout/invoke checksum) | verified_equal (identical myMap/myFilter/myFold pipeline and bit-exact checksum=960118124459) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2 monomorphized HOF pipeline in linear memory (75,788 B, 12.36 ms) beats MoonBit wasm-gc (9,029 B, 25.67 ms, ratio=0.481x). |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_raw | 0.21x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort. | No stdlib sort; explicit user-supplied comparator and generic binary search. | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin. | Tky smaller binary reflects slimmer runtime vs Rust stdlib. |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_stripped | 0.27x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort. | No stdlib sort; explicit user-supplied comparator and generic binary search. | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B. | Verified fair under identical strip flags. |
| mono_generic_container_sort | `tky-native` vs `go-native` | size_raw | 0.04x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.072x). |
| mono_generic_container_sort | `tky-native` vs `go-native` | size_stripped | 0.06x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.111x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | speed | 0.69x | verified_fair | verified_clean (100,000 Item structs; top-down generic merge sort + aux buffer + binary search) | verified_clean (single stdout checksum line) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO) | Stage 2/3 monomorphized comparator + flat AoS merge sort + LLVM 23 ThinLTO (15.13 ms) beats MoonBit native (21.32 ms, ratio=0.71x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | size_raw | 0.29x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=110107654299) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=110107654299) | verified_parity (moon build --target native --release vs tky --release LLVM 23 ThinLTO 83,520 B raw) | Tsukuyomi LLVM 23 ThinLTO emits a slimmer native runtime (83,520 B raw) than moonbit-native (324,192 B raw, ratio=0.258x). |
| mono_generic_container_sort | `tky-native` vs `moonbit-native` | size_stripped | 0.50x | verified_fair | verified_clean (single suite-mono binary containing all 4 workloads; identical algorithms & checksum=110107654299) | verified_clean (single stdout line; no extra I/O buffering) | verified_equal (identical workload specs and bit-exact checksum=110107654299) | verified_parity_strip_checked (same GNU strip 2.46.1: moonbit-native 191,088 B vs tky 83,504 B) | Verified fair under identical GNU strip 2.46.1 flags (ratio=0.437x). |
| mono_generic_container_sort | `tky-native` vs `js-node` | speed | 0.17x | verified_fair | verified_clean (100,000 Item objects/structs; top-down generic merge sort + aux buffer + binary search) | verified_clean (single stdout checksum line) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release LLVM 23 ThinLTO) | AOT LLVM 23 flat AoS merge sort (15.13 ms) beats Node v26.15.1 V8 heap-object merge sort + BigInt mod combine (86.15 ms, ratio=0.176x). |
| mono_generic_container_sort | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.38x | verified_fair | verified_clean (100,000 Item structs; linear-memory AoS merge sort vs Wasm-GC FixedArray[Item] merge sort) | verified_clean (single stdout/invoke checksum) | verified_equal (identical LCG items, comparator, merge sort, 100,000 queries, checksum=110107654299) | verified_parity (moon build --target wasm-gc --release vs tky --release --target wasm-cm, both on Wasmtime 50.0.1) | Stage 2/3 linear-memory AoS merge sort (75,788 B, 45.78 ms) beats MoonBit wasm-gc (9,029 B, 65.64 ms, ratio=0.697x). |
| mono_generic_container_sort | `tky-wasm-jspi` vs `moonbit-wasm-gc` | speed | 0.80x | verified_fair | verified_clean (FixedArray[Item] merge sort + binary search in suites/suite-mono/moonbit/lib/mono.mbt vs flat linear-memory AoS in suites/suite-mono/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (100,000 Item structs, top-down generic merge sort + aux buffer + 100,000 binary search queries, checksum=110107654299) | verified_parity (tky build --release --target wasm-jspi direct-run on Node v26.15.1 vs moon build --target wasm-gc --release on Wasmtime 50.0.1) | Effect-free JSPI direct-run linear-memory AoS merge sort beats MoonBit Wasm-GC FixedArray[Item] merge sort (ratio=0.726x). |
| fiber_spawn_join | `tky-native` vs `rust-native` | size_raw | 0.39x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| fiber_spawn_join | `tky-native` vs `go-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| parallel_map_chunked | `tky-native` vs `rust-native` | size_raw | 0.39x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| parallel_map_chunked | `tky-native` vs `go-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| work_stealing_scale | `tky-native` vs `rust-native` | size_raw | 0.39x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| work_stealing_scale | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). |
| work_stealing_scale | `tky-native` vs `go-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). |
| rpc_pubsub | `tky-native` vs `rust-native` | size_raw | 0.39x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Rust tokio::sync::broadcast) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Rust tokio::sync::broadcast::channel. |
| rpc_pubsub | `tky-native` vs `go-native` | size_raw | 0.16x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Go SPSC chan int) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.076x). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Go single buffered SPSC chan int. |
| rpc_pubsub | `tky-native` vs `go-native` | size_stripped | 0.25x | verified_fair | structural_diff_documented (same checksums; Tky topic PubSub with bounded/sliding/dropping strategy abstraction vs Go SPSC chan int) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.118x). Structural parity note: Tky std/pubsub provides topic PubSub fan-out and bounded/sliding/dropping strategy abstraction vs Go single buffered SPSC chan int. |
| rpc_pubsub | `tky-native` vs `js-node` | speed | 0.10x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=3.93ms vs js-node=22.51ms, 0.175x). |
| collections_core | `tky-native` vs `rust-native` | size_raw | 0.32x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core | `tky-native` vs `rust-native` | size_stripped | 0.41x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core | `tky-native` vs `go-native` | size_raw | 0.06x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.035x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core | `tky-native` vs `go-native` | size_stripped | 0.10x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.054x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core | `tky-native` vs `moonbit-native` | size_raw | 0.46x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.259x). |
| collections_core | `tky-native` vs `js-node` | speed | 0.17x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=17.71ms vs js-node=33.54ms, 0.528x). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_raw | 0.12x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `rust-native` | size_stripped | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | speed | 0.23x | verified_fair | verified_clean (4 regexes and 1 glob precompiled once outside loops; 50,000 hit+miss iterations per regex and 20,000 for glob) | verified_clean (single stdout checksum line) | verified_equal (identical ASCII/Unicode regex patterns, glob src/**/*.tky, inputs, iteration counts; bit-exact checksum=50058720000) | verified_parity (go build -trimpath -ldflags=-s -w on go1.27.5 vs tky build --release LLVM 23 ThinLTO) | Tsukuyomi native DFA/prefilter std/regex + dedicated std/glob legitimately outperforms Go stdlib regexp (NFA/RE2) and regex-emulated glob. |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_raw | 0.13x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.128x). |
| text_unicode_glob_regex | `tky-native` vs `go-native` | size_stripped | 0.19x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.194x). |
| text_unicode_glob_regex | `tky-native` vs `js-node` | speed | 0.39x | verified_fair | verified_clean (4 precompiled Unicode RegExp literals + 1 compiled glob RegExp; identical 50,000 x 4 + 20,000 loops) | verified_clean (single stdout checksum line) | verified_equal (identical patterns, inputs, iteration counts, and modular sum; bit-exact checksum=50058720000) | verified_parity (Node v26.15.1 V8 default vs tky build --release LLVM 23 ThinLTO) | Native AOT binary + fast std/regex outperforms Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup. |
| serde_schema_formats | `tky-native` vs `rust-native` | size_raw | 0.43x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `rust-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `rust-native` | size_stripped | 0.14x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| value_parsers | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.019x). |
| value_parsers | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.03x). |
| value_parsers | `tky-native` vs `moonbit-native` | size_raw | 0.16x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.148x). |
| value_parsers | `tky-native` vs `moonbit-native` | size_stripped | 0.27x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.257x). |
| value_parsers | `tky-native` vs `js-node` | speed | 0.18x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=10.07ms vs js-node=47.1ms, 0.214x). |
| value_parsers | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.31x | verified_fair | verified_clean (50,000 UUID parse+format, 50,000 RFC 3986 percent-encode, and 50,000 epoch-ms datetime add iterations) | verified_clean (single stdout/invoke checksum) | verified_equal (identical inputs, iteration counts, and modular accumulation; bit-exact checksum=762004345968) | verified_parity (moon build --target wasm-gc --release vs tky build --target wasm-cm --release + wasm-opt -O3, both on Wasmtime 50.0.1) | Tsukuyomi UTF-8 linear-memory std/uuid, std/url, and std/datetime legitimately outperform MoonBit Wasm-GC UTF-16 StringBuilder allocations. |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `rust-native` | size_stripped | 0.13x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_raw | 0.02x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.018x). |
| wasm_boundary_arena | `tky-native` vs `go-native` | size_stripped | 0.03x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.028x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_raw | 0.15x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.135x). |
| wasm_boundary_arena | `tky-native` vs `moonbit-native` | size_stripped | 0.25x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.234x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_raw | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `blood-native` | size_stripped | 0.34x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Blood 0.0.22 --release --opt 3 --lto thin / --dev vs tky --backend c release / dev) | Blood 0.0.22 runtime/scheduler embeds ~220-515 KB release or 1.02-1.06 MB raw / 675-712 KB stripped dev vs slim tky_rt (ratio=0.19x). |
| wasm_boundary_arena | `tky-native` vs `js-node` | speed | 0.07x | verified_fair | verified_clean (scalar loops and Float32Array/Float64Array/ring-buffer JS; no extraneous copies or allocations) | verified_clean (single stdout checksum line) | verified_equal (identical algorithm and bit-exact checksum) | verified_parity (Node.js v26.15.1 V8 standard execution vs tky --release --backend c) | Node v26.15.1 V8 cold CLI startup (~22-26ms) + JIT warmup dominates short workloads (tky=8.86ms vs js-node=27.1ms, 0.327x). |
| wasm_boundary_arena | `tky-wasm-cm` vs `moonbit-wasm-gc` | speed | 0.84x | verified_fair | verified_clean (FixedArray[Byte] direct LE shifts in suites/suite-std/wasm_boundary/moonbit/lib/arena.mbt vs @bytes.Bytes + @check_plugin.arenaValidBytes/arenaDeclCount in suites/suite-std/wasm_boundary/tky/main.tky) | verified_clean (single stdout/invoke checksum line) | verified_equal (96-byte TKAR arena header validated 200,000 times with identical version/offset checks and decl count accumulation, checksum=663326417485) | verified_parity (tky build --release --target wasm-cm + wasm-opt -O3 vs moon build --target wasm-gc --release, both on Wasmtime 50.0.1) | Post-6gaps tky-wasm-cm (4.27 ms) beats MoonBit Wasm-GC (5.25 ms, ratio=0.813x) on Wasmtime 50.0.1. |
| collections_core__dev | `tky-native` vs `rust-native` | size_raw | 0.05x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Rust mutable VecDeque/BinaryHeap) | verified_clean (single stdout line) | verified_equal (dev/debug build profile comparison) | verified_parity (cargo build debug vs tky build --backend c without --release) | Rust unstripped debug ELF embeds DWARF debug info (~4.74-5.04 MB raw) vs tky C dev binary (~305 KB raw, ratio=0.06x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Rust mutable in-place VecDeque/BinaryHeap (with_capacity). |
| collections_core__dev | `tky-native` vs `go-native` | size_raw | 0.11x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.132x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core__dev | `tky-native` vs `go-native` | size_stripped | 0.15x | verified_fair | structural_diff_documented (same checksums; Tky persistent immutable Deque/Heap vs Go mutable ring-buffer slice deque and container/heap) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Go build -trimpath raw and -ldflags=-s -w stripped vs slim Zig tky_rt + --gc-sections) | Go static runtime/GC/scheduler embeds ~1.52-1.82 MB stripped / 2.31-2.77 MB raw floor vs slim tky_rt (ratio=0.17x). Structural parity note: Tky uses persistent immutable @deque.Deque/@heap.Heap vs Go mutable in-place ring-buffer slice deque and container/heap min-heap. |
| collections_core__dev | `tky-native` vs `moonbit-native` | size_raw | 0.30x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (moon build --target native --release / --debug vs tky --backend c release / dev) | MoonBit native C runtime/GC floor (~179-187 KB stripped / 310-321 KB raw release; 807-866 KB raw debug) vs slim tky_rt (ratio=0.377x). |
| pokedex_ui | `tky-native` vs `nsh-native` | speed | 0.32x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>, no redundant to_ascii_lowercase, no 151-item clone on detail_switch) | verified_clean (single stdout summary block) | verified_parity_with_engine_diff (same 151-item dataset, 20 init renders, 200 search/type/detail ops, checksum 6328830141; NSH runs full Taffy headless layout + button press dispatch vs tky std/ui + WebDomStateLayer) | verified_fixed ([profile.release] opt-level=3, lto=thin) | 361bed60 cut tky pokedex_ui 68.26->57.79ms (init 19->5ms); NSH remains 169.28ms after prior Arc+LTO fix (0.341x). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_raw | 0.09x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| pokedex_ui | `tky-native` vs `nsh-native` | size_stripped | 0.11x | verified_fair | verified_fixed (Arc<Vec<Pokemon>>) | verified_clean | verified_parity_with_engine_diff (nsh-core+nsh-engine+nsh-testing Taffy/font/a11y stack vs tky std/ui+ui_web) | verified_fixed ([profile.release] opt-level=3, lto=thin; stripped comparison 2.30 MB vs 18.22 MB) | 361bed60 shrunk tky pokedex_ui 3.25->2.30 MB raw (-29.3%); NSH 0.6.0 carries full headless engine (18.22 MB stripped). |
| heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | size_raw | 0.29x | verified_fair | structural_diff_documented (same checksums; Tky full VT parser + diff segment arrays vs Rust minimal zero-allocation byte loops) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky runs full stateful VT parser (@ui_term.vtParserFeed) and inline diff segment array construction (@ui_editor.computeInlineDiff) vs Rust minimal zero-allocation byte loops. |
| heavy_ui_plot_editor_term | `tky-native` vs `rust-native` | size_stripped | 0.37x | verified_fair | structural_diff_documented (same checksums; Tky full VT parser + diff segment arrays vs Rust minimal zero-allocation byte loops) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). Structural parity note: Tky runs full stateful VT parser (@ui_term.vtParserFeed) and inline diff segment array construction (@ui_editor.computeInlineDiff) vs Rust minimal zero-allocation byte loops. |
| media_svg_canvas | `tky-native` vs `rust-native` | size_raw | 0.11x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |
| media_svg_canvas | `tky-native` vs `rust-native` | size_stripped | 0.14x | verified_fair | verified_clean (identical workload algorithms & checksums) | verified_clean (single stdout line) | verified_equal (same native workload) | verified_parity_strip_checked (Rust opt-level=3, lto=thin; even stripped-to-stripped tky is 0.124x-0.291x due to 361bed60 slim Zig tky_rt + --gc-sections + auto-strip vs Rust std ~336 KB stripped floor) | Genuine 361bed60 O1-B size win (minimal_hello 740K->33.9K, core 821K->77.6K, parallel 839K->181.4K, parsers 780K->45.9K). |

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
| suite-mono | mono_generic_container_sort | `nsh-native` | NSH is UI-only |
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
| suite-parallel | rpc_pubsub | `moonbit-native` | No stdlib channel/pubsub primitive in MoonBit |
| suite-parallel | rpc_pubsub | `moonbit-wasm-gc` | Single-threaded Wasm host without multi-threaded work-stealing pool |
| suite-std | collections_core__dev | `js-node` | Script runtime (Node V8) has no separate --dev vs --release AOT build profile |
| suite-std | text_unicode_glob_regex | `moonbit-native` | No built-in stdlib regex engine without third-party packages |
| suite-std | text_unicode_glob_regex | `moonbit-wasm-gc` | No built-in stdlib regex engine without third-party packages |
| suite-std | text_unicode_glob_regex | `blood-native` | No built-in stdlib regex engine in Blood 0.0.28; regex CLI covered via bgrep |
| suite-std | text_unicode_glob_regex | `blood-wasm` | No built-in stdlib regex engine in Blood 0.0.28 |
| suite-std | serde_schema_formats | `go-native` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | serde_schema_formats | `moonbit-native` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | serde_schema_formats | `moonbit-wasm-gc` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | serde_schema_formats | `blood-native` | JSON CLI covered via bjq; no built-in XML/TOML parsers in Blood 0.0.28 std |
| suite-std | serde_schema_formats | `js-node` | No complete built-in stdlib TOML and XML parser without third-party packages |
| suite-std | value_parsers | `blood-native` | No equivalent value parser suite in Blood 0.0.28 std |
| suite-std | value_parsers | `blood-wasm` | No equivalent value parser suite in Blood 0.0.28 std |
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

