# tsukuyomi-benchmarks

Pure-Tsukuyomi (`.tky`) Native and Wasm benchmark harness comparing **Tsukuyomi** against **Blood (`0.0.28`)**, **Rust** (`--release`, `lto = "thin"`), **Go**, **MoonBit**, **JS (Node)**, and **NSH (`longbridge/nsh 0.6.0`)** for UI.

## Latest Benchmark Results

Start here to browse the latest official measurements (`20270102T112037Z-eba487fc`, 2027-01-02).

### Quick Navigation

| What you want to see | Link | Notes |
| --- | --- | --- |
| **Latest full report** | [results/reports/latest.md](results/reports/latest.md) | All 6 suites, embedded charts, full tables, checksums, Perceus RC leak proof, and triage |
| **Competitor speed gaps** | [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) | All non-JSPI items `>= 1.50x` slower than fastest peer; self-trends in [LATEST_COMPARISON.md](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers) |
| **Latest run-to-run diff** | [results/LATEST_COMPARISON.md](results/LATEST_COMPARISON.md) | `56d107e1` -> `eba487fc` (L2 RC owned-arg0, MCatch fast, OrdHeap, UTF-8 & stdlib fast paths): **`1.33x`** geomean / **`1.06x`** median runtime speedup (109 improvements); native binary size **-29.76%**, Wasm **-14.20%**; P0 `122 -> 92 (-30)`; `heavy_ui_plot_editor_term` **9.06x**, `jsonrpc_rpc_dispatch` **4.96x**, `text_unicode_glob_regex` **4.46x**, `math_stats_spatial` **3.66x**, `collections_core` **2.48x** |
| **Latest SVG charts** | [results/charts/](results/charts/) | All 7 auto-generated SVG charts (GitHub light/dark safe) |
| **Latest raw JSON data** | [results/latest.json](results/latest.json) | Canonical v2 schema JSON with per-round samples and metadata |
| **Fairness & N/A policy** | [COMPARISONS.md](COMPARISONS.md) | Peer selection and justified N/A matrix |
| **External revisions** | [REFERENCES.md](REFERENCES.md) | Pinned competitor toolchains and sources |

### Run Metadata & Verification Gates

- **Run ID**: `20270102T112037Z-eba487fc` (`2027-01-02T11:28:06Z`)
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel `6.18.71`, load `0.59, 2.33, 3.11`)
- **Protocol**: 5 ABBA rounds (warmup 1), `cpuPin: off`, single-host integrity verified
- **Tsukuyomi**: `tky 0.3.0` (`eba487fc75def84a4e5f0ce8cedfaec66a4ab0f7`)
- **Competitors**: `rustc 1.98.0` / `cargo 1.98.0` (incl. `wasm32-wasip2`) · `go1.27.5` · `moon 0.1.20261218` · `blood 0.0.28` · `Node v26.15.1` · `NSH 0.6.0`
- **Wasm & Compression**: `wasm-opt 133` · `wasm-tools 1.264.0` · `LLD 23.1.8` · `wasmtime 52.0.1` · `std/compress` (`gzip-9`, `brotli-11`, `zstd`)
- **Quality Gates**: Bit-exact checksums **PASS** (0 failures across 51 workloads) · Perceus RC leaks (`TKY_RT_STATS=1`) **PASS** (0 leaks) · Cleanup **PASS** (`cleanupVerified=true`) · 4-axis fairness audit **PASS** (171 verified / 0 pending)

### Competitor Speed Gaps (Tsukuyomi Slower Than Peers)

Summary of non-JSPI items in `20270102T112037Z-eba487fc` that are **>= 1.50x slower** than the fastest comparable peer (**P0** `>= 5.00x`, **P1** `>= 2.00x`, **Watch** `1.50x–1.99x`). Full tables live in [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) and run-to-run self-trends (`prev -> curr`) in [results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers).

| Category | Count | Headline Gaps (vs fastest comparable peer) |
| --- | ---: | --- |
| **Native release (`tky-native`)** | 16 | `rpc_pubsub` **13.70x** (P0, `go-native`) · `media_svg_canvas` **6.40x** (P0, `rust-native`) · `concurrent_sync_pool` **5.57x** (P0, `go-native`) · `stream_pipeline` **4.86x** (P1, `rust-native`) · `collections_core` **4.64x** (P1, `blood-native`) · `ui_markup_base_core` **4.02x** (P1, `rust-native`) · `jsonrpc_rpc_dispatch` **3.76x** (P1, `rust-native`) · `binary_codecs` **3.48x** (P1, `rust-native`) · `graph_algo` **3.26x** (P1, `go-native`) · `cred_i18n_obs` **2.58x** (P1, `rust-native`) |
| **Wasm-CM (`tky-wasm-cm`)** | 7 | `graph_algo` **4.36x** (P1, `rust-wasm32-wasip2`) · `binary_codecs` **4.24x** (P1, `rust-wasm32-wasip2`) · `collections_core` **3.99x** (P1, `blood-wasm`) · `std_sort` **2.13x** (P1, `rust-wasm32-wasip2`) · `math_stats_spatial` **1.82x** (Watch, `rust-wasm32-wasip2`) · `text_unicode_glob_regex` **1.81x** (Watch, `rust-wasm32-wasip2`) · `value_parsers` **1.78x** (Watch, `rust-wasm32-wasip2`) |
| **`--dev` runtime (`tky-native`)** | 1 | `collections_core__dev` **5.29x** (P0, `go-native`) |
| **Compile, CLI & 8T scaling** | 9 + 0 | `dag_65pkg` `test (cold)` **12.45x** vs `js-node` (faster than `rust`/`moonbit`; **1.02x** vs `blood-native`), `check (cold)` **2.58x** vs `rust-native`, `check (warm)` **1.50x** vs `blood-native` · `dag_12pkg` `test (cold)` **3.47x** vs `js-node`, `fmt (cold)` **2.96x**, `fmt (warm)` **2.85x**, `check (cold)` **1.64x**, `check (warm)` **1.59x** · `minimal_hello` `cold_dev_ms` **1.86x** · `work_stealing_scale` 8T **4.52x** (0 scaling gaps; `rust-native` **4.47x**, `blood-native` **4.47x**, `go-native` **4.57x**) |

_Structural noise separated: 18 `tky-wasm-jspi` rows (`27.10–221.31 ms`, `1.63x–9.81x`; Node.js `26.09–46.76 ms` startup floor) and 148 Wasm `size_*` findings (P0=71, P1=71; host-GC Wasm-GC vs linear memory)._

---

### 1. Native Runtime: Core & Monomorphization

![Native Runtime: Core & Monomorphization](results/charts/native-core-mono-runtime.svg)

| Suite | Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `suite-core` | `w1_pure_cpu` | 96.38 ms | 82.39 ms | 134.93 ms | 83.10 ms | 124.59 ms | 266.93 ms | **1.17x** |
| `suite-core` | `w2_adt_memory` | 12.29 ms | 11.92 ms | 9.22 ms | 15.03 ms | 12.04 ms | 62.35 ms | **1.03x** |
| `suite-core` | `w3_buffer_scan` | 7.96 ms | 7.55 ms | 8.23 ms | 7.31 ms | 7.08 ms | 55.77 ms | **1.05x** |
| `suite-core` | `w4_effect_handlers` | 1.40 ms | 1.37 ms | 1.64 ms | 1.34 ms | 1.37 ms | 28.87 ms | **1.02x** |
| `suite-core` | `w5_simd_math` | 4.15 ms | 4.09 ms | 4.13 ms | 3.78 ms | 3.25 ms | 39.49 ms | **1.01x** |
| `suite-mono` | `mono_aos_struct_scan` | 9.49 ms | 8.56 ms | 9.15 ms | 23.19 ms | 6.93 ms | 144.51 ms | **1.11x** |
| `suite-mono` | `mono_narrow_array_i8_f32` | 12.72 ms | 14.10 ms | 15.06 ms | 13.81 ms | 10.40 ms | 79.05 ms | **0.90x** |
| `suite-mono` | `mono_generic_hof_pipeline` | 5.40 ms | 5.25 ms | 5.73 ms | 9.33 ms | 4.78 ms | 69.74 ms | **1.03x** |

### 2. Native Runtime: Standard Library

![Native Runtime: Standard Library](results/charts/native-std-runtime.svg)

| Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `std_sort` | 17.03 ms | 9.87 ms | 15.85 ms | 16.39 ms | 11.50 ms | 63.45 ms | **1.73x** |
| `collections_core` | 34.29 ms | 11.81 ms | 12.04 ms | 20.26 ms | 7.39 ms | 55.28 ms | **2.90x** |
| `graph_algo` | 17.05 ms | 5.97 ms | 5.23 ms | 5.70 ms | - | 41.60 ms | **2.86x** |
| `math_stats_spatial` | 6.43 ms | 5.90 ms | 4.56 ms | 3.75 ms | - | 37.14 ms | **1.09x** |
| `cred_i18n_obs` | 31.10 ms | 12.04 ms | 12.94 ms | - | - | 76.67 ms | **2.58x** |
| `text_unicode_glob_regex` | 27.39 ms | 15.79 ms | 34.38 ms | - | - | 94.43 ms | **1.73x** |
| `parser_highlight` | 67.17 ms | 30.64 ms | - | - | - | - | **2.19x** |
| `serde_schema_formats` | 96.30 ms | 89.56 ms | 84.22 ms | - | - | - | **1.08x** |
| `serde_schema_formats_canonical` | 96.12 ms | 90.04 ms | 85.57 ms | - | - | - | **1.07x** |
| `binary_codecs` | 52.44 ms | 15.06 ms | 22.89 ms | - | - | - | **3.48x** |
| `value_parsers` | 21.78 ms | 15.78 ms | 15.31 ms | - | - | - | **1.38x** |
| `crypto_compress` | 27.46 ms | 19.79 ms | 35.77 ms | - | - | - | **1.39x** |
| `sql_sqlite` | 28.51 ms | 22.85 ms | 39.02 ms | - | - | 68.95 ms | **1.25x** |
| `wasm_boundary_arena` | 4.15 ms | 4.23 ms | 4.47 ms | 4.07 ms | 4.66 ms | 31.28 ms | **0.98x** |

### 3. WebAssembly Runtime & Binary Size

![WebAssembly & Node.js Runtime Comparison](results/charts/wasm-runtime.svg)

![WebAssembly Binary Sizes: Raw & Brotli-11](results/charts/wasm-size.svg)

Key WebAssembly highlights (`tky-wasm-cm` vs peers; full breakdown in [results/reports/latest.md](results/reports/latest.md)):

| Workload | `tky-wasm-cm` | `tky-wasm-jspi` | `rust-wasm32-wasip2` | `moonbit-wasm-gc` | `blood-wasm` | `js-node` | `cm / Node` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `w1_pure_cpu` | 126.27 ms | 158.56 ms | 93.35 ms | 132.65 ms | 149.00 ms | 266.93 ms | **0.47x** |
| `w2_adt_memory` | 16.93 ms | 41.71 ms | 14.28 ms | 13.70 ms | 14.24 ms | 62.35 ms | **0.27x** |
| `w3_buffer_scan` | 10.55 ms | 37.88 ms | 11.23 ms | 10.95 ms | 13.93 ms | 55.77 ms | **0.19x** |
| `w4_effect_handlers` | 3.60 ms | 27.10 ms | 3.96 ms | 2.88 ms | 2.97 ms | 28.87 ms | **0.12x** |
| `mono_aos_struct_scan` | 10.61 ms | 44.66 ms | 12.33 ms | 44.15 ms | 13.02 ms | 144.51 ms | **0.07x** |
| `std_sort` | 26.46 ms | 56.51 ms | 12.41 ms | 32.91 ms | 17.88 ms | 63.45 ms | **0.42x** |
| `collections_core` | 47.10 ms | 96.80 ms | 13.94 ms | 25.99 ms | 11.80 ms | 55.28 ms | **0.85x** |
| `graph_algo` | 29.23 ms | 65.19 ms | 6.71 ms | 9.54 ms | - | 41.60 ms | **0.70x** |
| `math_stats_spatial` | 11.98 ms | 41.54 ms | 6.58 ms | 7.88 ms | - | 37.14 ms | **0.32x** |
| `text_unicode_glob_regex` | 49.40 ms | 92.78 ms | 27.25 ms | - | - | 94.43 ms | **0.52x** |
| `serde_schema_formats` | 149.11 ms | 218.48 ms | 134.29 ms | - | - | - | - |
| `serde_schema_formats_canonical` | 147.40 ms | 221.31 ms | 131.95 ms | - | - | - | - |
| `binary_codecs` | 66.27 ms | 153.31 ms | 15.62 ms | - | - | - | - |
| `value_parsers` | 34.35 ms | 98.33 ms | 19.35 ms | - | - | - | - |

Notable Wasm binary sizes (raw / Brotli-11): `minimal_hello` `tky-wasm-jspi` **17.7 KiB / 6.1 KiB**, `tky-wasm-cm` **21.6 KiB / 8.2 KiB**, `rust-wasm32-wasip2` **56.7 KiB / 18.4 KiB**, `moonbit-wasm-gc` **369 B / 292 B**, `blood-wasm` **2.9 KiB / 1.4 KiB**; `suite-core` shared binary `tky-wasm-cm` **79.7 KiB / 23.5 KiB**, `tky-wasm-jspi` **63.5 KiB / 19.5 KiB**.

### 4. Compile Times & Native Binary Size

![Compile & Developer-Loop Timings (suite-compile)](results/charts/compile-times.svg)

![Native Binary Sizes: Raw & Stripped](results/charts/native-binary-size.svg)

| Workload | Target | Cold Release | Warm Leaf | Warm Root | Check | Stripped Size |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `minimal_hello` | `tky-native` | 253.77 ms | - | - | - | **34.0 KiB** |
| `minimal_hello` | `rust-native` | 1,375.30 ms | - | - | - | 328.5 KiB |
| `minimal_hello` | `go-native` | 1,389.14 ms | - | - | - | 1.44 MiB |
| `minimal_hello` | `moonbit-native` | 959.50 ms | - | - | - | 170.5 KiB |
| `minimal_hello` | `blood-native` | 595.19 ms | - | - | - | 96.0 KiB |
| `dag_12pkg` | `tky-native` | 314.62 ms | 119.12 ms | 50.87 ms | 65.64 ms | **73.5 KiB** |
| `dag_12pkg` | `rust-native` | 1,472.63 ms | 1,382.76 ms | - | - | 364.3 KiB |
| `dag_12pkg` | `go-native` | 1,413.49 ms | - | - | - | 1.50 MiB |
| `dag_12pkg` | `moonbit-native` | 1,378.89 ms | - | - | - | 206.6 KiB |
| `dag_12pkg` | `blood-native` | 730.95 ms | - | - | - | 157.7 KiB |
| `dag_65pkg` | `tky-native` | 1,184.66 ms | 274.54 ms | 249.50 ms | 461.40 ms | **925.7 KiB** |
| `dag_65pkg` | `rust-native` | 1,789.62 ms | 1,510.93 ms | - | - | 1.21 MiB |
| `dag_65pkg` | `go-native` | 1,558.88 ms | - | - | - | 1.79 MiB |
| `dag_65pkg` | `moonbit-native` | 7,112.00 ms | - | - | - | 1.52 MiB |
| `dag_65pkg` | `blood-native` | 1,331.54 ms | - | - | - | 310.1 KiB |

### 5. Parallel Scaling & UI

![Parallel Scaling (suite-parallel) & UI Benchmarks (suite-ui)](results/charts/parallel-and-ui.svg)

| Category | Workload | `tky-native` | Peer Comparison |
| --- | --- | ---: | --- |
| Scaling (`1T -> 8T`) | `work_stealing_scale` | 15.52 -> 3.43 ms (**4.52x**) | Rust **4.47x** (15.03 -> 3.36 ms) · Go **4.57x** (17.10 -> 3.74 ms) · Blood **4.47x** (14.93 -> 3.34 ms) |
| Parallel runtime | `fiber_spawn_join` | **3.37 ms** | Rust 3.93 ms (**0.86x**) · Go 3.22 ms · Blood 3.11 ms |
| Parallel runtime | `rpc_pubsub` | 29.31 ms | Rust 3.07 ms · Go 2.14 ms · Node.js 43.08 ms |
| Parallel runtime | `concurrent_sync_pool` | 22.24 ms | Rust 4.17 ms · Go 3.99 ms |
| Parallel runtime | `stream_pipeline` | 27.25 ms | Rust 5.61 ms · Go 8.16 ms · Node.js 212.26 ms |
| Parallel runtime | `jsonrpc_rpc_dispatch` | 12.62 ms | Rust 3.36 ms · Go 7.49 ms · Node.js 33.29 ms |
| Parallel runtime | `http_router_event_loop` | 40.33 ms | Rust 18.72 ms · Go 18.31 ms |
| UI (runtime / size) | `pokedex_ui` | **36.27 ms / 1.56 MiB** | NSH (Rust UI) 175.74 ms / 17.38 MiB stripped (**0.21x runtime, 11.2x smaller**) |
| UI filter (non-UI) | `pokedex_filter` | 4.85 ms / 117.4 KiB | Rust 3.96 ms / 436.5 KiB stripped (**1.22x runtime, 3.7x smaller**) |
| UI heavy / media / markup | `heavy_ui_plot_editor_term` / `media_svg_canvas` / `ui_markup_base_core` | 38.97 / 141.68 / 112.15 ms | Rust 18.00 / 22.13 / 27.88 ms |

---

## Six Suites

The catalog covers **51 workloads** across six suites. `suite-core` and `suite-mono` enforce strict `algorithm_equivalence`; `suite-std`, `suite-parallel`, and `suite-ui` follow practical `idiomatic_stdlib_parity` (`semantic_equivalence`) as documented in [COMPARISONS.md](COMPARISONS.md).

| Suite | Path | Scope |
| --- | --- | --- |
| `suite-compile` | `suites/suite-compile/` | Minimal hello size/compile baselines, 12-pkg & 65-pkg DAG generators (pure `.tky` via `runner/dag`), CLI command timings (`fmt`/`check`/`test`/`prove`), self-host `cmd/tky` & `tky.wasm` |
| `suite-core` | `suites/suite-core/` | `w1_pure_cpu`, `w2_adt_memory`, `w3_buffer_scan`, `w4_effect_handlers`, `w5_simd_math` (plus `__dev` baselines) |
| `suite-mono` | `suites/suite-mono/` | `mono_aos_struct_scan`, `mono_narrow_array_i8_f32`, `mono_generic_hof_pipeline` |
| `suite-parallel` | `suites/suite-parallel/` | Fibers, `parallelism.map`, work-stealing `1/2/4/8T` scaling, bounded multi-topic `rpc_pubsub`, `concurrent_sync_pool`, `stream_pipeline`, `jsonrpc_rpc_dispatch`, `http_router_event_loop` |
| `suite-std` | `suites/suite-std/` | `std_sort`, `collections_core`, `graph_algo` (incl. SortedMap/Trie), `math_stats_spatial`, `cred_i18n_obs`, `text_unicode_glob_regex`, `parser_highlight`, `serde_schema_formats[_canonical]`, `binary_codecs`, `value_parsers` (incl. cron/multipart), `crypto_compress` (round-trip), `sql_sqlite`, CLI comparisons, `wasm_boundary_arena` |
| `suite-ui` | `suites/suite-ui/` | Pokédex (`nsh_app` vs `tky_app` vs `rust_app`), `heavy_ui_plot_editor_term`, `media_svg_canvas`, `ui_markup_base_core` |

## Pure-Tsukuyomi Runner (`tky-bench`)

Build the native runner binary from the repository root:

```sh
tky build --release runner/cli -o _build/tky-bench
```

Regenerate SVG charts and refresh the single-run report from any saved v2 JSON:

```sh
_build/tky-bench charts \
  --report results/latest.json \
  --out-dir results/charts \
  --update-report results/reports/latest.md
```

Run benchmarks locally, in `--tsukuyomi-only` mode, or over SSH:

```sh
# Local Tsukuyomi-only run with automatic comparison against the latest same-CPU saved run
_build/tky-bench run \
  --tsukuyomi-only \
  --suites suite-core \
  --rounds 5 \
  --warmup 1 \
  --tky-bin <path/to/tky> \
  --prev results/latest.json

# Remote SSH execution with atomic lock, isolated staging, cleanup verification, gates, and submit
_build/tky-bench run \
  --host <user@host> \
  --suites suite-mono \
  --rounds 5 \
  --warmup 1 \
  --tky-bin <path/to/tky> \
  --tky-commit <sha> \
  --prev results/latest.json \
  --submit
```

Subcommands:

- `run` — execute suites (`--host`, `--suites`, `--filter`, `--rounds`, `--warmup`, `--timeout-ms`, `--cpu-pin <off|auto|cpulist>`, `--effect-entry`, `--tsukuyomi-only`, `--prev`, `--compare-mode <significant|strict>`, `--strict`, `--all-highlights`, `--out-dir`, `--tky-bin`, `--tky-commit`, `--blood-bin`, `--fairness-manifest`, `--lock-path`, `--lock-poll-ms`, `--no-wait-lock`, `--allow-cpu-mismatch`, `--submit`, `--dry-run`, `--no-write`). `--submit` automatically regenerates `results/charts/*.svg`.
- `charts` — render pure-Tsukuyomi SVG charts from a saved JSON report (`--report`, `--out-dir`, `--update-report`).
- `compare` — diff any two saved v1/v2 JSON reports (`--prev`, `--curr`, `--out`, `--compare-mode <significant|strict>`, `--strict`, `--all-highlights`, `--allow-cpu-mismatch`, `--submit`).
- `triage` — run bidirectional triage and fail-closed gates (`--report`, `--fairness-manifest`, `--out`).
- `generate-dag` — generate 12-package and 65-package multi-language DAG workspaces (`--out`, `--salt`).
- `blood` — inspect reference CLI mappings and `blood/releases.json` (`list`, `manifest`, `resolve`).

Declarative adapter manifests for `tky test --bench --adapter`:

```sh
tky test --bench --adapter suites/adapter-manifest.tky.json --record none runner/model
```

Use `suites/adapter-manifest.json` when external toolchains (`cargo`, `go`, `moon`, `blood`, `node`) are installed.

## Measurement, Locking, and 3-Tier Statistical Comparison

- **Native & Wasm sizes**: Native records `raw` and `stripped` bytes. Wasm records `raw`, `zstd` (level 19), `gzip` (level 9), and `brotli` (level 11) via `std/compress` plus `wasm-tools dump` import count.
- **Opt-in CPU Pinning (`--cpu-pin`)**: Defaults to `off` (no `taskset` wrapping; OS scheduler managed). Pass `--cpu-pin auto` (opt-in) on Linux to inspect `/sys/devices/system/cpu/cpu*/cpufreq/cpuinfo_max_freq` and, when multiple frequency clusters exist and `taskset` is available, pin only single-threaded workload suites (`suite-core`, `suite-mono`, `suite-std`, `suite-ui`) to the highest-frequency P-core cluster (no-op on uniform CPUs, non-Linux, or when `taskset` is absent), or pass `--cpu-pin <cpulist>` (e.g. `0-3`, `0-7`) for explicit manual pinning. Parallel/build targets (`suite-parallel`, `suite-compile`, `cli_commands`) are never pinned. Reports record `cpuPin` (`off`, `auto:<cpulist>`, or `manual:<cpulist>`).
- **Exclusive Lock & Cleanup**: Uses atomic non-recursive `@fs.mkdir` locking (`/tmp/tky-nixos-bench-exclusive.lock`) with `@sys.isPidAlive` stale recovery, `@sys.trapSignals` cleanup traps, isolated staging under `/tmp/tky-bench-auto-<runId>`, and independent cleanup verification (`cleanupVerified: true`).
- **Fail-Closed Gates**: Enforces bit-exact checksum parity, Perceus RC leak freedom (`TKY_RT_STATS=1`, `live_allocations == 0`, 0 `PERCEUS RC LEAK` stderr hits), verified cleanup, and 0 pending `FAIRNESS_AUDIT_NEEDED` items before `--submit`.
- **3-Tier Comparison (`std/math/stats`)**:
  - Default `--compare-mode significant`: Tier 1 correctness signals (crashes, checksum mismatch, RC leak) have zero tolerance. Tier 2 repeated samples use Mann-Whitney U (`p < 0.05`, `>= 3%`, `>= 2 * pooledMAD`; small sample `n=3..4`: `p <= 0.10`, `>= 5%`, `>= 2.5 * pooledMAD`) and place weak/high-variance shifts in `Inconclusive / High-Variance`. Tier 3 applies dual floors (size `>= 1%` and `>= 4 KiB`, RSS `>= 5%` and `>= 1 MiB`, compile `>= 5%` and `>= 50 ms`).
  - `--strict` / `--compare-mode strict`: reports all non-zero diffs including noise.

## Single-Host ABBA Integrity

Never mix numbers from different physical CPUs in the same ratio or scorecard. Every report records `hostname`, `cpu_model`, `logical_cpus`, and `load_avg_before`. Cross-CPU comparisons and `--tsukuyomi-only` merges fail closed unless `--allow-cpu-mismatch` is passed explicitly.

## Output Layout

| Path | Contents |
| --- | --- |
| `results/latest.json` | Submitted latest run JSON (`--submit` when all gates pass) |
| `results/reports/latest.md` | Canonical submitted latest single-run report with embedded charts (`--submit`) |
| `results/charts/*.svg` | Auto-generated pure-Tsukuyomi SVG comparison charts (`tky-bench charts` / `--submit`) |
| `results/LATEST_COMPARISON.md` | Top-level submitted latest comparison report (`--submit`) |
| `results/comparisons/latest.md` | Submitted latest comparison report (`--submit`) |
| `results/runs/<runId>.json` | Historical structured v2 run JSON with cleanup proof, gate status, and pipeline metadata |
| `results/reports/<runId>.md` | Historical standalone single-run report |
| `results/comparisons/<prevId>-vs-<currId>.md` | Historical previous-run comparison report |
| `results/fairness-audits.json` | Canonical 4-axis `verified_fair` manifest reused by gate checks |
