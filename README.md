# tsukuyomi-benchmarks

Pure-Tsukuyomi (`.tky`) Native and Wasm benchmark harness comparing **Tsukuyomi** against **Blood (`0.0.22`)**, **Rust** (`--release`, `lto = "thin"`), **Go**, **MoonBit**, **JS (Node)**, and **NSH (`longbridge/nsh 0.6.0`)** for UI.

## Latest Benchmark Results

Start here to browse the latest official measurements (`20261230T083006Z-7cd1ecc8`, 2026-12-30).

### Quick Navigation

| What you want to see | Link | Notes |
| --- | --- | --- |
| **Latest full report** | [results/reports/latest.md](results/reports/latest.md) | All 6 suites, embedded charts, full tables, checksums, Perceus RC leak proof, and triage |
| **Competitor speed gaps** | [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) | All non-JSPI items `>= 1.50x` slower than fastest peer; self-trends in [LATEST_COMPARISON.md](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers) |
| **Latest run-to-run diff** | [results/LATEST_COMPARISON.md](results/LATEST_COMPARISON.md) | `28de69fa` -> `7cd1ecc8`: **1.62x** `tky-*` runtime geomean speedup (54 paired rows) |
| **Latest SVG charts** | [results/charts/](results/charts/) | All 7 auto-generated SVG charts (GitHub light/dark safe) |
| **Latest raw JSON data** | [results/latest.json](results/latest.json) | Canonical v2 schema JSON with per-round samples and metadata |
| **Fairness & N/A policy** | [COMPARISONS.md](COMPARISONS.md) | Peer selection and justified N/A matrix |
| **External revisions** | [REFERENCES.md](REFERENCES.md) | Pinned competitor toolchains and sources |

### Run Metadata & Verification Gates

- **Run ID**: `20261230T083006Z-7cd1ecc8` (`2026-12-30T08:33:01Z`)
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x86_64, kernel `6.18.71`, load `0.38, 1.38, 2.77`)
- **Protocol**: 5 ABBA rounds (warmup 1), `cpuPin: off`, single-host integrity verified
- **Tsukuyomi**: `tky 0.3.0` (`7cd1ecc814c1879a544eb4edc6e9d3ca6362128a`)
- **Competitors**: `rustc 1.98.0` / `cargo 1.98.0` · `go1.27.5` · `moon 0.1.20261218` · `blood 0.0.22` · `Node v26.15.1` · `NSH 0.6.0`
- **Wasm & Compression**: `wasm-opt 133` · `wasm-tools 1.263.0` · `LLD 23.1.8` · `wasmtime 50.0.1` · `std/compress` (`gzip-9`, `brotli-11`, `zstd`)
- **Quality Gates**: Bit-exact checksums **PASS** (0 failures) · Perceus RC leaks (`TKY_RT_STATS=1`) **PASS** (0 leaks) · Cleanup **PASS** (`cleanupVerified=true`) · 4-axis fairness audit **PASS** (144 verified / 0 pending)

### Competitor Speed Gaps (Tsukuyomi Slower Than Peers)

Summary of non-JSPI items in `20261230T083006Z-7cd1ecc8` that are **>= 1.50x slower** than the fastest comparable peer (**P0** `>= 5.00x`, **P1** `>= 2.00x`, **Watch** `1.50x–1.99x`). Full tables live in [results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers](results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers) and run-to-run self-trends (`prev -> curr`) in [results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers](results/LATEST_COMPARISON.md#competitor-speed-gaps-current-run-vs-faster-peers).

| Category | Count | Headline Gaps (vs fastest comparable peer) |
| --- | ---: | --- |
| **Native release (`tky-native`)** | 9 | `rpc_pubsub` **10.20x** (P0, `rust-native`, regressed 0.36x) · `wasm_boundary_arena` **3.80x** (P1, `rust-native`) · `heavy_ui_plot_editor_term` **3.59x** (P1, `rust-native`) · `collections_core` **3.20x** (P1, `blood-native`) · `serde_schema_formats` **2.96x** (P1, `rust-native`) · `mono_narrow_array_i8_f32` **2.56x** (P1, `blood-native`) · `media_svg_canvas` **2.23x** (P1, `rust-native`) · `pokedex_filter` **1.99x** (Watch) · `mono_aos_struct_scan` **1.99x** (Watch) |
| **Wasm-CM (`tky-wasm-cm`)** | 3 | `wasm_boundary_arena` **4.25x** (P1, `blood-wasm`) · `collections_core` **3.15x** (P1, `blood-wasm`) · `mono_narrow_array_i8_f32` **2.86x** (P1, `blood-wasm`) |
| **`--dev` runtime (`tky-native`)** | 2 | `collections_core__dev` **8.20x** (P0, `go-native`) · `w2_adt_memory__dev` **1.50x** (Watch, `blood-native`) |
| **Compile, CLI & 8T scaling** | 11 + 1 | `dag_65pkg` `test (cold)` **20.51x** vs `js-node` (**2.55x** vs `blood-native`), `fmt (warm)` **9.62x**, `check (cold)` **3.48x**, `cold_release_ms` **1.73x** · `minimal_hello` `cold_dev_ms` **4.46x** · `dag_12pkg` `test (cold)` **6.36x** vs `js-node` (**1.67x** vs `blood-native`) · `work_stealing_scale` 8T **4.10x** vs `blood-native` **5.50x** (**1.34x** gap) |

_Structural noise separated: 11 `tky-wasm-jspi` rows (`106.82–235.58 ms`, `1.52x–48.12x`; Node.js ~105 ms startup floor), 127 Wasm `size_*` findings (P0=66, P1=61; host-GC Wasm-GC vs linear memory), and 8 JSPI `rss` findings._

---

### 1. Native Runtime: Core & Monomorphization

![Native Runtime: Core & Monomorphization](results/charts/native-core-mono-runtime.svg)

| Suite | Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `suite-core` | `w1_pure_cpu` | 95.23 ms | 81.45 ms | 133.64 ms | 81.47 ms | 124.35 ms | 263.54 ms | **1.17x** |
| `suite-core` | `w2_adt_memory` | 9.73 ms | 10.84 ms | 8.29 ms | 14.43 ms | 10.95 ms | 60.79 ms | **0.90x** |
| `suite-core` | `w3_buffer_scan` | 7.29 ms | 6.94 ms | 7.52 ms | 6.61 ms | 6.47 ms | 54.19 ms | **1.05x** |
| `suite-core` | `w4_effect_handlers` | 0.82 ms | 0.64 ms | 0.90 ms | 0.59 ms | 0.68 ms | 27.73 ms | **1.28x** |
| `suite-core` | `w5_simd_math` | 3.27 ms | 3.35 ms | 3.40 ms | 3.00 ms | 2.38 ms | 39.00 ms | **0.98x** |
| `suite-mono` | `mono_aos_struct_scan` | 11.41 ms | 7.10 ms | 8.39 ms | 22.47 ms | 5.74 ms | 141.15 ms | **1.61x** |
| `suite-mono` | `mono_narrow_array_i8_f32` | 24.56 ms | 13.04 ms | 14.34 ms | 13.45 ms | 9.61 ms | 77.64 ms | **1.88x** |
| `suite-mono` | `mono_generic_hof_pipeline` | 4.20 ms | 4.35 ms | 4.49 ms | 8.56 ms | 3.51 ms | 67.75 ms | **0.97x** |
| `suite-mono` | `mono_generic_container_sort` | 13.97 ms | 11.35 ms | 15.25 ms | 21.11 ms | 15.81 ms | 89.40 ms | **1.23x** |

### 2. Native Runtime: Standard Library

![Native Runtime: Standard Library](results/charts/native-std-runtime.svg)

| Workload | `tky-native` | `rust-native` | `go-native` | `moonbit-native` | `blood-native` | `js-node` | `tky / rust` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `collections_core` | 4.99 ms | 3.24 ms | 2.89 ms | 3.22 ms | 1.56 ms | 29.99 ms | **1.54x** |
| `text_unicode_glob_regex` | 11.23 ms | 9.89 ms | 51.23 ms | - | - | 28.98 ms | **1.14x** |
| `serde_schema_formats` | 42.55 ms | 14.37 ms | - | - | - | - | **2.96x** |
| `value_parsers` | 7.87 ms | 6.86 ms | 6.96 ms | 14.35 ms | - | 48.96 ms | **1.15x** |
| `crypto_compress` | 3.51 ms | 2.43 ms | - | - | - | - | **1.44x** |
| `wasm_boundary_arena` | 5.05 ms | 1.33 ms | 1.60 ms | 1.37 ms | 1.40 ms | 27.19 ms | **3.80x** |

### 3. WebAssembly Runtime & Binary Size

![WebAssembly & Node.js Runtime Comparison](results/charts/wasm-runtime.svg)

![WebAssembly Binary Sizes: Raw & Brotli-11](results/charts/wasm-size.svg)

Key WebAssembly highlights (`tky-wasm-cm` vs peers; full breakdown in [results/reports/latest.md](results/reports/latest.md)):

| Workload | `tky-wasm-cm` | `tky-wasm-jspi` | `moonbit-wasm-gc` | `blood-wasm` | `js-node` | `cm / Node` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `w1_pure_cpu` | 125.76 ms | 235.58 ms | 154.65 ms | 162.32 ms | 263.54 ms | **0.48x** |
| `w2_adt_memory` | 14.91 ms | 125.30 ms | 21.15 ms | 13.70 ms | 60.79 ms | **0.25x** |
| `w3_buffer_scan` | 9.52 ms | 115.49 ms | 10.77 ms | 12.68 ms | 54.19 ms | **0.18x** |
| `w4_effect_handlers` | 2.89 ms | 106.82 ms | 2.85 ms | 2.22 ms | 27.73 ms | **0.10x** |
| `mono_aos_struct_scan` | 14.21 ms | 128.35 ms | 108.83 ms | 11.98 ms | 141.15 ms | **0.10x** |
| `collections_core` | 12.60 ms | 119.78 ms | 13.94 ms | 4.00 ms | 29.99 ms | **0.42x** |
| `text_unicode_glob_regex` | 26.38 ms | 135.15 ms | - | - | 28.98 ms | **0.91x** |
| `value_parsers` | 12.84 ms | 118.86 ms | 46.48 ms | - | 48.96 ms | **0.26x** |

Notable Wasm binary sizes (raw / Brotli-11): `minimal_hello` `tky-wasm-jspi` **15.9 KiB / 6.0 KiB**, `tky-wasm-cm` **30.7 KiB / 10.1 KiB**, `moonbit-wasm-gc` **369 B / 292 B**, `blood-wasm` **4.4 KiB / 1.9 KiB**; `suite-core` shared binary `tky-wasm-cm` **74.5 KiB / 23.3 KiB**, `tky-wasm-jspi` **58.2 KiB / 18.8 KiB**.

### 4. Compile Times & Native Binary Size

![Compile & Developer-Loop Timings (suite-compile)](results/charts/compile-times.svg)

![Native Binary Sizes: Raw & Stripped](results/charts/native-binary-size.svg)

| Workload | Target | Cold Release | Warm Leaf | Warm Root | Check | Stripped Size |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `minimal_hello` | `tky-native` | 253.76 ms | - | - | - | **31.5 KiB** |
| `minimal_hello` | `rust-native` | 1,360.74 ms | - | - | - | 328.5 KiB |
| `minimal_hello` | `go-native` | 1,402.37 ms | - | - | - | 1.44 MiB |
| `minimal_hello` | `moonbit-native` | 961.68 ms | - | - | - | 170.5 KiB |
| `minimal_hello` | `blood-native` | 196.09 ms | - | - | - | 78.5 KiB |
| `dag_12pkg` | `tky-native` | 296.94 ms | 126.28 ms | 80.96 ms | 71.72 ms | **75.7 KiB** |
| `dag_12pkg` | `rust-native` | 1,482.56 ms | 1,375.48 ms | - | - | 364.3 KiB |
| `dag_12pkg` | `go-native` | 1,406.41 ms | - | - | - | 1.50 MiB |
| `dag_12pkg` | `moonbit-native` | 1,370.66 ms | - | - | - | 206.6 KiB |
| `dag_12pkg` | `blood-native` | 558.41 ms | - | - | - | 132.0 KiB |
| `dag_65pkg` | `tky-native` | 1,562.98 ms | 551.29 ms | 522.08 ms | 585.69 ms | **1.19 MiB** |
| `dag_65pkg` | `rust-native` | 1,771.54 ms | 1,508.23 ms | - | - | 1.21 MiB |
| `dag_65pkg` | `go-native` | 1,499.47 ms | - | - | - | 1.79 MiB |
| `dag_65pkg` | `moonbit-native` | 7,155.36 ms | - | - | - | 1.52 MiB |
| `dag_65pkg` | `blood-native` | 904.03 ms | - | - | - | 288.0 KiB |

### 5. Parallel Scaling & UI

![Parallel Scaling (suite-parallel) & UI Benchmarks (suite-ui)](results/charts/parallel-and-ui.svg)

| Category | Workload | `tky-native` | Peer Comparison |
| --- | --- | ---: | --- |
| Scaling (`1T -> 8T`) | `work_stealing_scale` | 14.53 -> 3.54 ms (**4.10x**) | Rust **5.35x** (14.29 -> 2.67 ms) · Go **5.49x** (16.37 -> 2.98 ms) · Blood **5.50x** (14.51 -> 2.64 ms) |
| Parallel runtime | `fiber_spawn_join` | **2.43 ms** | Rust 3.19 ms (**0.76x**) · Go 2.44 ms · Blood 2.41 ms |
| Parallel runtime | `rpc_pubsub` | 10.30 ms | Rust 1.01 ms · Go 1.10 ms · Blood 1.01 ms · Node.js 23.70 ms |
| UI (runtime / size) | `pokedex_ui` | **55.49 ms / 1.88 MiB** | NSH (Rust UI) 169.02 ms / 17.37 MiB stripped (**0.33x runtime, 9.2x smaller**) |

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
