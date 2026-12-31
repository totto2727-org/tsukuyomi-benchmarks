# tsukuyomi-benchmarks

Pure-Tsukuyomi (`.tky`) Native and Wasm benchmark harness comparing **Tsukuyomi** against **Blood (`0.0.22`)**, **Rust** (`--release`, `lto = "thin"`), **Go**, **MoonBit**, **JS (Node)**, and **NSH (`longbridge/nsh 0.6.0`)** for UI.

## Latest Benchmark Results

Start here to browse the latest official measurements (`20261231T002934Z-85d8d339`, 2026-12-31).

### Quick Navigation

| What you want to see | Link | Notes |
| --- | --- | --- |
| **Latest full report** | [results/reports/latest.md](results/reports/latest.md) | All 6 suites, embedded charts, full tables, checksums, Perceus RC leak proof, and triage |
| **Competitor speed gaps** | [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) | All non-JSPI items `>= 1.50x` slower than fastest peer; self-trends in [LATEST_COMPARISON.md](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers) |
| **Latest run-to-run diff** | [results/LATEST_COMPARISON.md](results/LATEST_COMPARISON.md) | `7cd1ecc8` -> `85d8d339`: **1.43x** `tky-*` runtime geomean speedup (54 paired rows) |
| **Latest SVG charts** | [results/charts/](results/charts/) | All 7 auto-generated SVG charts (GitHub light/dark safe) |
| **Latest raw JSON data** | [results/latest.json](results/latest.json) | Canonical v2 schema JSON with per-round samples and metadata |
| **Fairness & N/A policy** | [COMPARISONS.md](COMPARISONS.md) | Peer selection and justified N/A matrix |
| **External revisions** | [REFERENCES.md](REFERENCES.md) | Pinned competitor toolchains and sources |

### Run Metadata & Verification Gates

- **Run ID**: `20261231T002934Z-85d8d339` (`2026-12-31T00:32:21Z`)
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel `6.18.71`, load `0.19, 1.32, 2.05`)
- **Protocol**: 5 ABBA rounds (warmup 1), `cpuPin: off`, single-host integrity verified
- **Tsukuyomi**: `tky 0.3.0` (`85d8d339be63134703f27b08e2eb894ec26d56a4`)
- **Competitors**: `rustc 1.98.0` / `cargo 1.98.0` · `go1.27.5` · `moon 0.1.20261218` · `blood 0.0.22` · `Node v26.15.1` · `NSH 0.6.0`
- **Wasm & Compression**: `wasm-opt 133` · `wasm-tools 1.263.0` · `LLD 23.1.8` · `wasmtime 50.0.1` · `std/compress` (`gzip-9`, `brotli-11`, `zstd`)
- **Quality Gates**: Bit-exact checksums **PASS** (0 failures) · Perceus RC leaks (`TKY_RT_STATS=1`) **PASS** (0 leaks) · Cleanup **PASS** (`cleanupVerified=true`) · 4-axis fairness audit **PASS** (152 verified / 0 pending)

### Competitor Speed Gaps (Tsukuyomi Slower Than Peers)

Summary of non-JSPI items in `20261231T002934Z-85d8d339` that are **>= 1.50x slower** than the fastest comparable peer (**P0** `>= 5.00x`, **P1** `>= 2.00x`, **Watch** `1.50x–1.99x`). Full tables live in [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) and run-to-run self-trends (`prev -> curr`) in [results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers).

| Category | Count | Headline Gaps (vs fastest comparable peer) |
| --- | ---: | --- |
| **Native release (`tky-native`)** | 5 | `collections_core` **2.32x** (P1, `blood-native`) · `heavy_ui_plot_editor_term` **2.16x** (P1, `rust-native`) · `rpc_pubsub` **1.63x** (Watch, `blood-native`, improved 4.36x) · `pokedex_filter` **1.57x** (Watch, `rust-native`) · `w2_adt_memory` **1.51x** (Watch, `go-native`) |
| **Wasm-CM (`tky-wasm-cm`)** | 1 | `collections_core` **2.05x** (P1, `blood-wasm`, improved 1.34x) |
| **`--dev` runtime (`tky-native`)** | 1 | `collections_core__dev` **3.17x** (P1, `go-native`, improved 2.10x) |
| **Compile, CLI & 8T scaling** | 11 + 0 | `dag_65pkg` `test (cold)` **19.38x** vs `js-node` (**2.35x** vs `blood-native`), `fmt (warm)` **7.19x**, `check (cold)` **5.33x**, `fmt (cold)` **3.28x**, `cold_release_ms` **2.19x**, `check (warm)` **1.59x** · `dag_12pkg` `test (cold)` **6.41x** vs `js-node` (**1.70x** vs `blood-native`), `fmt (warm)` **2.75x**, `fmt (cold)` **2.44x**, `check (warm)` **1.62x** · `minimal_hello` `cold_dev_ms` **2.09x** · `work_stealing_scale` 8T **4.70x** (0 scaling gaps; beats `rust-native` **4.67x** and `blood-native` **4.68x**) |

_Structural noise separated: 9 `tky-wasm-jspi` rows (`26.09–46.76 ms`, `1.94x–9.92x`; effect-free JSPI direct-run on Node.js without `effect` import, down from `106.82–235.58 ms`), 127 Wasm `size_*` findings (P0=67, P1=60; host-GC Wasm-GC vs linear memory), and 0 JSPI `rss` findings (down from 8)._

---

### 1. Native Runtime: Core & Monomorphization

![Native Runtime: Core & Monomorphization](results/charts/native-core-mono-runtime.svg)

| Suite | Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `suite-core` | `w1_pure_cpu` | 99.29 ms | 81.84 ms | 132.47 ms | 81.66 ms | 124.65 ms | 264.92 ms | **1.21x** |
| `suite-core` | `w2_adt_memory` | 13.44 ms | 11.30 ms | 8.88 ms | 14.64 ms | 11.52 ms | 61.81 ms | **1.19x** |
| `suite-core` | `w3_buffer_scan` | 7.74 ms | 7.63 ms | 8.03 ms | 7.30 ms | 6.85 ms | 54.99 ms | **1.01x** |
| `suite-core` | `w4_effect_handlers` | 1.13 ms | 1.12 ms | 1.36 ms | 1.12 ms | 1.11 ms | 28.55 ms | **1.01x** |
| `suite-core` | `w5_simd_math` | 3.64 ms | 3.75 ms | 3.85 ms | 3.50 ms | 2.87 ms | 39.35 ms | **0.97x** |
| `suite-mono` | `mono_aos_struct_scan` | 9.04 ms | 8.20 ms | 8.82 ms | 23.17 ms | 6.73 ms | 140.12 ms | **1.10x** |
| `suite-mono` | `mono_narrow_array_i8_f32` | 12.38 ms | 13.52 ms | 14.73 ms | 14.12 ms | 10.57 ms | 77.79 ms | **0.92x** |
| `suite-mono` | `mono_generic_hof_pipeline` | 5.14 ms | 4.89 ms | 5.21 ms | 9.14 ms | 4.37 ms | 68.66 ms | **1.05x** |
| `suite-mono` | `mono_generic_container_sort` | 14.84 ms | 11.83 ms | 15.53 ms | 21.49 ms | 16.03 ms | 88.82 ms | **1.25x** |

### 2. Native Runtime: Standard Library

![Native Runtime: Standard Library](results/charts/native-std-runtime.svg)

| Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `collections_core` | 5.19 ms | 4.49 ms | 3.47 ms | 3.83 ms | 2.24 ms | 32.26 ms | **1.16x** |
| `text_unicode_glob_regex` | 11.64 ms | 11.18 ms | 50.31 ms | - | - | 30.41 ms | **1.04x** |
| `serde_schema_formats` | 21.29 ms | 16.67 ms | - | - | - | - | **1.28x** |
| `value_parsers` | 8.53 ms | 8.56 ms | 7.84 ms | 15.35 ms | - | 49.73 ms | **1.00x** |
| `crypto_compress` | 4.38 ms | 3.33 ms | - | - | - | - | **1.32x** |
| `wasm_boundary_arena` | 2.29 ms | 2.30 ms | 2.55 ms | 2.30 ms | 2.29 ms | 28.27 ms | **1.00x** |

### 3. WebAssembly Runtime & Binary Size

![WebAssembly & Node.js Runtime Comparison](results/charts/wasm-runtime.svg)

![WebAssembly Binary Sizes: Raw & Brotli-11](results/charts/wasm-size.svg)

Key WebAssembly highlights (`tky-wasm-cm` vs peers; full breakdown in [results/reports/latest.md](results/reports/latest.md)):

| Workload | `tky-wasm-cm` | `tky-wasm-jspi` | `moonbit-wasm-gc` | `blood-wasm` | `js-node` | `cm / Node` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `w1_pure_cpu` | 127.68 ms | 153.23 ms | 155.04 ms | 162.70 ms | 264.92 ms | **0.48x** |
| `w2_adt_memory` | 15.18 ms | 44.05 ms | 22.36 ms | 15.38 ms | 61.81 ms | **0.25x** |
| `w3_buffer_scan` | 10.38 ms | 34.95 ms | 11.40 ms | 13.52 ms | 54.99 ms | **0.19x** |
| `w4_effect_handlers` | 3.30 ms | 26.09 ms | 3.09 ms | 2.63 ms | 28.55 ms | **0.12x** |
| `mono_aos_struct_scan` | 10.15 ms | 43.32 ms | 110.92 ms | 13.00 ms | 140.12 ms | **0.07x** |
| `collections_core` | 9.38 ms | 41.53 ms | 14.41 ms | 4.58 ms | 32.26 ms | **0.29x** |
| `text_unicode_glob_regex` | 26.74 ms | 52.42 ms | - | - | 30.41 ms | **0.88x** |
| `value_parsers` | 15.16 ms | 39.26 ms | 48.08 ms | - | 49.73 ms | **0.30x** |

Notable Wasm binary sizes (raw / Brotli-11): `minimal_hello` `tky-wasm-jspi` **17.4 KiB / 6.7 KiB**, `tky-wasm-cm` **31.9 KiB / 10.6 KiB**, `moonbit-wasm-gc` **369 B / 292 B**, `blood-wasm` **4.4 KiB / 1.9 KiB**; `suite-core` shared binary `tky-wasm-cm` **83.0 KiB / 24.4 KiB**, `tky-wasm-jspi` **59.8 KiB / 19.4 KiB**.

### 4. Compile Times & Native Binary Size

![Compile & Developer-Loop Timings (suite-compile)](results/charts/compile-times.svg)

![Native Binary Sizes: Raw & Stripped](results/charts/native-binary-size.svg)

| Workload | Target | Cold Release | Warm Leaf | Warm Root | Check | Stripped Size |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `minimal_hello` | `tky-native` | 254.02 ms | - | - | - | **32.9 KiB** |
| `minimal_hello` | `rust-native` | 1,357.43 ms | - | - | - | 328.5 KiB |
| `minimal_hello` | `go-native` | 1,364.84 ms | - | - | - | 1.44 MiB |
| `minimal_hello` | `moonbit-native` | 960.36 ms | - | - | - | 170.5 KiB |
| `minimal_hello` | `blood-native` | 199.24 ms | - | - | - | 78.5 KiB |
| `dag_12pkg` | `tky-native` | 314.42 ms | 92.86 ms | 54.75 ms | 112.32 ms | **71.8 KiB** |
| `dag_12pkg` | `rust-native` | 1,477.93 ms | 1,377.02 ms | - | - | 364.3 KiB |
| `dag_12pkg` | `go-native` | 1,393.67 ms | - | - | - | 1.50 MiB |
| `dag_12pkg` | `moonbit-native` | 1,368.07 ms | - | - | - | 206.6 KiB |
| `dag_12pkg` | `blood-native` | 227.92 ms | - | - | - | 132.0 KiB |
| `dag_65pkg` | `tky-native` | 1,254.88 ms | 319.92 ms | 282.38 ms | 904.94 ms | **923.9 KiB** |
| `dag_65pkg` | `rust-native` | 1,768.81 ms | 1,506.07 ms | - | - | 1.21 MiB |
| `dag_65pkg` | `go-native` | 1,485.66 ms | - | - | - | 1.79 MiB |
| `dag_65pkg` | `moonbit-native` | 7,128.36 ms | - | - | - | 1.52 MiB |
| `dag_65pkg` | `blood-native` | 572.96 ms | - | - | - | 288.0 KiB |

### 5. Parallel Scaling & UI

![Parallel Scaling (suite-parallel) & UI Benchmarks (suite-ui)](results/charts/parallel-and-ui.svg)

| Category | Workload | `tky-native` | Peer Comparison |
| --- | --- | ---: | --- |
| Scaling (`1T -> 8T`) | `work_stealing_scale` | 14.98 -> 3.19 ms (**4.70x**) | Rust **4.67x** (14.76 -> 3.16 ms) · Go **4.80x** (16.90 -> 3.52 ms) · Blood **4.68x** (14.79 -> 3.16 ms) |
| Parallel runtime | `fiber_spawn_join` | **3.45 ms** | Rust 3.72 ms (**0.93x**) · Go 2.90 ms · Blood 2.86 ms |
| Parallel runtime | `rpc_pubsub` | 2.36 ms | Rust 1.55 ms · Go 1.59 ms · Blood 1.45 ms · Node.js 24.02 ms |
| UI (runtime / size) | `pokedex_ui` | **59.55 ms / 1.87 MiB** | NSH (Rust UI) 170.78 ms / 17.37 MiB stripped (**0.35x runtime, 9.3x smaller**) |

---

## Six Suites

| Suite | Path | Scope |
| --- | --- | --- |
| `suite-compile` | `suites/suite-compile/` | Minimal hello size/compile baselines, 12-pkg & 65-pkg DAG generators (pure `.tky` via `runner/dag`), CLI command timings (`fmt`/`check`/`test`/`prove`), self-host `cmd/tky` & `tky.wasm` |
| `suite-core` | `suites/suite-core/` | `w1_pure_cpu`, `w2_adt_memory`, `w3_buffer_scan`, `w4_effect_handlers`, `w5_simd_math` (plus `__dev` baselines) |
| `suite-mono` | `suites/suite-mono/` | `mono_aos_struct_scan`, `mono_narrow_array_i8_f32`, `mono_generic_hof_pipeline`, `mono_generic_container_sort` |
| `suite-parallel` | `suites/suite-parallel/` | Fibers, `parallelism.map`, work-stealing `1/2/4/8T` scaling, PubSub |
| `suite-std` | `suites/suite-std/` | Collections, text/glob/regex, serde/schema/xml/toml, value parsers, crypto/compress, CLI comparisons, Wasm boundary arena |
| `suite-ui` | `suites/suite-ui/` | Pokédex (`nsh_app` vs `tky_app` vs `rust_app`), heavy UI (`ui_editor`/`ui_term`/`ui_plot`), SVG/media |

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
