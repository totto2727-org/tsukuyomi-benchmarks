# tsukuyomi-benchmarks

Pure-Tsukuyomi (`.tky`) Native and Wasm benchmark harness comparing **Tsukuyomi** against **Blood (`0.0.28`)**, **Rust** (`--release`, `lto = "thin"`), **Go**, **MoonBit**, **JS (Node)**, and **NSH (`longbridge/nsh 0.6.0`)** for UI.

## Latest Benchmark Results

Start here to browse the latest official measurements (`20261231T091820Z-f438fb49`, 2026-12-31).

### Quick Navigation

| What you want to see | Link | Notes |
| --- | --- | --- |
| **Latest full report** | [results/reports/latest.md](results/reports/latest.md) | All 6 suites, embedded charts, full tables, checksums, Perceus RC leak proof, and triage |
| **Competitor speed gaps** | [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) | All non-JSPI items `>= 1.50x` slower than fastest peer; self-trends in [LATEST_COMPARISON.md](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers) |
| **Latest run-to-run diff** | [results/LATEST_COMPARISON.md](results/LATEST_COMPARISON.md) | `85d8d339` -> `f438fb49`: **1.01x** `tky-*` runtime geomean speedup (54 paired rows); Blood `0.0.22` -> `0.0.28` |
| **Latest SVG charts** | [results/charts/](results/charts/) | All 7 auto-generated SVG charts (GitHub light/dark safe) |
| **Latest raw JSON data** | [results/latest.json](results/latest.json) | Canonical v2 schema JSON with per-round samples and metadata |
| **Fairness & N/A policy** | [COMPARISONS.md](COMPARISONS.md) | Peer selection and justified N/A matrix |
| **External revisions** | [REFERENCES.md](REFERENCES.md) | Pinned competitor toolchains and sources |

### Run Metadata & Verification Gates

- **Run ID**: `20261231T091820Z-f438fb49` (`2026-12-31T09:21:12Z`)
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel `6.18.71`, load `3.94, 3.26, 3.34`)
- **Protocol**: 5 ABBA rounds (warmup 1), `cpuPin: off`, single-host integrity verified
- **Tsukuyomi**: `tky 0.3.0` (`f438fb49129a467c3168cb9c48f33331287d0d4f`)
- **Competitors**: `rustc 1.98.0` / `cargo 1.98.0` · `go1.27.5` · `moon 0.1.20261218` · `blood 0.0.28` · `Node v26.15.1` · `NSH 0.6.0`
- **Wasm & Compression**: `wasm-opt 133` · `wasm-tools 1.263.0` · `LLD 23.1.8` · `wasmtime 52.0.1` · `std/compress` (`gzip-9`, `brotli-11`, `zstd`)
- **Quality Gates**: Bit-exact checksums **PASS** (0 failures) · Perceus RC leaks (`TKY_RT_STATS=1`) **PASS** (0 leaks) · Cleanup **PASS** (`cleanupVerified=true`) · 4-axis fairness audit **PASS** (149 verified / 0 pending)

### Competitor Speed Gaps (Tsukuyomi Slower Than Peers)

Summary of non-JSPI items in `20261231T091820Z-f438fb49` that are **>= 1.50x slower** than the fastest comparable peer (**P0** `>= 5.00x`, **P1** `>= 2.00x`, **Watch** `1.50x–1.99x`). Full tables live in [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) and run-to-run self-trends (`prev -> curr`) in [results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers).

| Category | Count | Headline Gaps (vs fastest comparable peer) |
| --- | ---: | --- |
| **Native release (`tky-native`)** | 5 | `collections_core` **2.39x** (P1, `blood-native`) · `heavy_ui_plot_editor_term` **2.32x** (P1, `rust-native`, improved 1.06x) · `rpc_pubsub` **1.65x** (Watch, `blood-native`) · `pokedex_filter` **1.54x** (Watch, `rust-native`, improved 1.16x) · `serde_schema_formats` **1.50x** (Watch, `rust-native`, regressed 0.88x) |
| **Wasm-CM (`tky-wasm-cm`)** | 1 | `collections_core` **2.20x** (P1, `blood-wasm`) |
| **`--dev` runtime (`tky-native`)** | 1 | `collections_core__dev` **3.21x** (P1, `go-native`, improved 1.04x) |
| **Compile, CLI & 8T scaling** | 11 + 0 | `dag_65pkg` `test (cold)` **15.41x** vs `js-node` (**1.39x** vs `blood-native`), `fmt (warm)` **7.59x**, `fmt (cold)` **4.07x**, `check (cold)` **3.34x**, `prove (cold)` **2.12x**, `prove (warm)` **2.00x** · `dag_12pkg` `test (cold)` **3.76x** vs `js-node` (faster than all compiled peers), `fmt (warm)` **3.04x**, `fmt (cold)` **2.92x**, `check (cold)` **1.89x** · `minimal_hello` `cold_dev_ms` **2.32x** · `work_stealing_scale` 8T **4.63x** (0 scaling gaps; `rust-native` **4.75x**, `blood-native` **4.73x**, `go-native` **4.80x**) |

_Structural noise separated: 9 `tky-wasm-jspi` rows (`26.88–48.50 ms`, `2.02x–9.74x`; effect-free JSPI direct-run on Node.js without `effect` import), 129 Wasm `size_*` findings (P0=67, P1=62; host-GC Wasm-GC vs linear memory), and 0 JSPI `rss` findings._

---

### 1. Native Runtime: Core & Monomorphization

![Native Runtime: Core & Monomorphization](results/charts/native-core-mono-runtime.svg)

| Suite | Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `suite-core` | `w1_pure_cpu` | 100.05 ms | 82.34 ms | 135.58 ms | 81.91 ms | 124.81 ms | 265.13 ms | **1.22x** |
| `suite-core` | `w2_adt_memory` | 11.48 ms | 10.35 ms | 8.71 ms | 15.74 ms | 12.03 ms | 61.48 ms | **1.11x** |
| `suite-core` | `w3_buffer_scan` | 7.85 ms | 7.45 ms | 8.17 ms | 7.56 ms | 6.85 ms | 55.58 ms | **1.05x** |
| `suite-core` | `w4_effect_handlers` | 1.17 ms | 1.21 ms | 1.42 ms | 1.12 ms | 1.11 ms | 28.51 ms | **0.97x** |
| `suite-core` | `w5_simd_math` | 3.70 ms | 4.00 ms | 3.92 ms | 3.54 ms | 2.89 ms | 39.87 ms | **0.93x** |
| `suite-mono` | `mono_aos_struct_scan` | 9.29 ms | 8.13 ms | 9.13 ms | 23.18 ms | 6.69 ms | 147.42 ms | **1.14x** |
| `suite-mono` | `mono_narrow_array_i8_f32` | 12.31 ms | 13.96 ms | 14.85 ms | 14.07 ms | 10.43 ms | 78.93 ms | **0.88x** |
| `suite-mono` | `mono_generic_hof_pipeline` | 4.97 ms | 5.13 ms | 5.16 ms | 9.17 ms | 4.61 ms | 69.04 ms | **0.97x** |
| `suite-mono` | `mono_generic_container_sort` | 14.99 ms | 12.62 ms | 15.76 ms | 21.76 ms | 16.88 ms | 90.16 ms | **1.19x** |

### 2. Native Runtime: Standard Library

![Native Runtime: Standard Library](results/charts/native-std-runtime.svg)

| Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `collections_core` | 5.11 ms | 4.48 ms | 3.47 ms | 3.79 ms | 2.14 ms | 31.04 ms | **1.14x** |
| `text_unicode_glob_regex` | 11.52 ms | 11.02 ms | 50.95 ms | - | - | 29.55 ms | **1.05x** |
| `serde_schema_formats` | 24.28 ms | 16.18 ms | - | - | - | - | **1.50x** |
| `value_parsers` | 8.83 ms | 8.04 ms | 7.69 ms | 15.48 ms | - | 50.01 ms | **1.10x** |
| `crypto_compress` | 4.19 ms | 3.06 ms | - | - | - | - | **1.37x** |
| `wasm_boundary_arena` | 1.98 ms | 2.06 ms | 2.30 ms | 2.02 ms | 1.92 ms | 28.19 ms | **0.96x** |

### 3. WebAssembly Runtime & Binary Size

![WebAssembly & Node.js Runtime Comparison](results/charts/wasm-runtime.svg)

![WebAssembly Binary Sizes: Raw & Brotli-11](results/charts/wasm-size.svg)

Key WebAssembly highlights (`tky-wasm-cm` vs peers; full breakdown in [results/reports/latest.md](results/reports/latest.md)):

| Workload | `tky-wasm-cm` | `tky-wasm-jspi` | `moonbit-wasm-gc` | `blood-wasm` | `js-node` | `cm / Node` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `w1_pure_cpu` | 129.25 ms | 155.33 ms | 132.98 ms | 148.91 ms | 265.13 ms | **0.49x** |
| `w2_adt_memory` | 14.91 ms | 42.74 ms | 15.06 ms | 15.16 ms | 61.48 ms | **0.24x** |
| `w3_buffer_scan` | 10.50 ms | 35.49 ms | 11.53 ms | 13.93 ms | 55.58 ms | **0.19x** |
| `w4_effect_handlers` | 3.34 ms | 26.88 ms | 3.00 ms | 2.76 ms | 28.51 ms | **0.12x** |
| `mono_aos_struct_scan` | 11.00 ms | 46.11 ms | 44.32 ms | 12.98 ms | 147.42 ms | **0.07x** |
| `collections_core` | 10.19 ms | 39.46 ms | 8.61 ms | 4.63 ms | 31.04 ms | **0.33x** |
| `text_unicode_glob_regex` | 24.42 ms | 55.81 ms | - | - | 29.55 ms | **0.83x** |
| `value_parsers` | 14.19 ms | 38.76 ms | 46.02 ms | - | 50.01 ms | **0.28x** |

Notable Wasm binary sizes (raw / Brotli-11): `minimal_hello` `tky-wasm-jspi` **17.5 KiB / 6.8 KiB**, `tky-wasm-cm` **32.1 KiB / 10.7 KiB**, `moonbit-wasm-gc` **369 B / 292 B**, `blood-wasm` **2.9 KiB / 1.4 KiB**; `suite-core` shared binary `tky-wasm-cm` **83.2 KiB / 24.5 KiB**, `tky-wasm-jspi` **59.9 KiB / 19.5 KiB**.

### 4. Compile Times & Native Binary Size

![Compile & Developer-Loop Timings (suite-compile)](results/charts/compile-times.svg)

![Native Binary Sizes: Raw & Stripped](results/charts/native-binary-size.svg)

| Workload | Target | Cold Release | Warm Leaf | Warm Root | Check | Stripped Size |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `minimal_hello` | `tky-native` | 259.09 ms | - | - | - | **33.8 KiB** |
| `minimal_hello` | `rust-native` | 1,357.52 ms | - | - | - | 329.0 KiB |
| `minimal_hello` | `go-native` | 1,382.61 ms | - | - | - | 1.44 MiB |
| `minimal_hello` | `moonbit-native` | 967.66 ms | - | - | - | 170.5 KiB |
| `minimal_hello` | `blood-native` | 627.88 ms | - | - | - | 97.3 KiB |
| `dag_12pkg` | `tky-native` | 325.50 ms | 93.84 ms | 54.91 ms | 73.16 ms | **73.4 KiB** |
| `dag_12pkg` | `rust-native` | 1,462.95 ms | 1,362.20 ms | - | - | 364.9 KiB |
| `dag_12pkg` | `go-native` | 1,402.95 ms | - | - | - | 1.50 MiB |
| `dag_12pkg` | `moonbit-native` | 1,362.35 ms | - | - | - | 206.6 KiB |
| `dag_12pkg` | `blood-native` | 741.47 ms | - | - | - | 159.3 KiB |
| `dag_65pkg` | `tky-native` | 1,256.30 ms | 313.69 ms | 281.48 ms | 589.27 ms | **925.6 KiB** |
| `dag_65pkg` | `rust-native` | 1,763.66 ms | 1,495.16 ms | - | - | 1.21 MiB |
| `dag_65pkg` | `go-native` | 1,565.40 ms | - | - | - | 1.79 MiB |
| `dag_65pkg` | `moonbit-native` | 7,240.72 ms | - | - | - | 1.52 MiB |
| `dag_65pkg` | `blood-native` | 1,317.64 ms | - | - | - | 311.4 KiB |

### 5. Parallel Scaling & UI

![Parallel Scaling (suite-parallel) & UI Benchmarks (suite-ui)](results/charts/parallel-and-ui.svg)

| Category | Workload | `tky-native` | Peer Comparison |
| --- | --- | ---: | --- |
| Scaling (`1T -> 8T`) | `work_stealing_scale` | 14.99 -> 3.24 ms (**4.63x**) | Rust **4.75x** (15.12 -> 3.18 ms) · Go **4.80x** (16.89 -> 3.52 ms) · Blood **4.73x** (14.80 -> 3.13 ms) |
| Parallel runtime | `fiber_spawn_join` | **3.20 ms** | Rust 3.78 ms (**0.85x**) · Go 2.96 ms · Blood 3.00 ms |
| Parallel runtime | `rpc_pubsub` | 2.43 ms | Rust 1.57 ms · Go 1.58 ms · Blood 1.47 ms · Node.js 23.94 ms |
| UI (runtime / size) | `pokedex_ui` | **54.35 ms / 1.91 MiB** | NSH (Rust UI) 169.46 ms / 17.35 MiB stripped (**0.32x runtime, 9.1x smaller**) |

---

## Six Suites

The catalog covers **50 workloads** across six suites. `suite-core` and `suite-mono` enforce strict `algorithm_equivalence`; `suite-std`, `suite-parallel`, and `suite-ui` follow practical `idiomatic_stdlib_parity` (`semantic_equivalence`) as documented in [COMPARISONS.md](COMPARISONS.md).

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
