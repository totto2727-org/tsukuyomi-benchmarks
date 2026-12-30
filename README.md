# tsukuyomi-benchmarks

Pure-Tsukuyomi (`.tky`) Native and Wasm benchmark harness comparing **Tsukuyomi** against **Blood (`0.0.22`)**, **Rust** (`--release`, `lto = "thin"`), **Go**, **MoonBit**, **JS (Node)**, and **NSH (`longbridge/nsh 0.6.0`)** for UI.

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

- `run` — execute suites (`--host`, `--suites`, `--filter`, `--rounds`, `--warmup`, `--timeout-ms`, `--cpu-pin <off|auto|cpulist>`, `--effect-entry`, `--tsukuyomi-only`, `--prev`, `--compare-mode <significant|strict>`, `--strict`, `--all-highlights`, `--out-dir`, `--tky-bin`, `--tky-commit`, `--blood-bin`, `--fairness-manifest`, `--lock-path`, `--lock-poll-ms`, `--no-wait-lock`, `--allow-cpu-mismatch`, `--submit`, `--dry-run`, `--no-write`).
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
| `results/runs/<runId>.json` | Structured v2 run JSON with cleanup proof, gate status, and pipeline metadata |
| `results/reports/<runId>.md` | Standalone single-run report |
| `results/comparisons/<prevId>-vs-<currId>.md` | Separate previous-run comparison report |
| `results/latest.json` | Submitted latest run JSON (`--submit` when all gates pass) |
| `results/reports/latest.md` | Submitted latest single-run report (`--submit`) |
| `results/comparisons/latest.md` | Submitted latest comparison report (`--submit`) |
| `results/LATEST_COMPARISON.md` | Top-level submitted latest comparison report (`--submit`) |
| `results/fairness-audits.json` | Canonical 4-axis `verified_fair` manifest reused by gate checks |
