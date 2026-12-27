# tsukuyomi-benchmarks v2

Release-only Native and Wasm benchmark harness comparing **Tsukuyomi** against **Blood (`0.0.22`)**, **Rust** (`--release`, `lto = "thin"`), and **NSH (`longbridge/nsh 0.6.0`)** for UI.

## Five Suites

| Suite                | Path                     | Scope                                                                                                                                 |
| -------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Suite A — Compile    | `suites/suite-compile/`  | Minimal hello size/compile baselines, 12-pkg & 65-pkg DAG generators, self-host `cmd/tky` & `tky.wasm`                                |
| Suite B — Core       | `suites/suite-core/`     | `w1_pure_cpu`, `w2_adt_memory`, `w3_buffer_scan`, `w4_effect_handlers`, `w5_simd_math`                                                |
| Suite C — Parallel   | `suites/suite-parallel/` | Fibers, `parallelism.map`, work-stealing `1/2/4/8T`, PubSub, HTTP/1.1 & HTTP/2 loopback (`rust_http`)                                 |
| Suite D — `std/`     | `suites/suite-std/`      | Collections, text/glob/regex, serde/schema/xml/toml, value parsers, crypto/compress, CLI tools vs Blood `0.0.22`, Wasm boundary arena |
| Suite E — UI & Media | `suites/suite-ui/`       | Pokédex (`nsh_app` vs `tky_app` vs `rust_app`), heavy UI (`ui_editor`/`ui_term`/`ui_plot`), SVG/media                                 |

## Retired Legacy Targets

Removed in v2: Go, Haskell, MoonBit, TypeScript (plain & Effect), UltraLang, Cranelift, `-O0` dev builds, duplicate legacy directories, Python scripts (`*.py`), and custom `.mjs` helpers.

## First-Class Artifact Size & Bidirectional Triage

- **Native `--release`**: `size_bytes_raw` and `size_bytes_stripped`.
- **Wasm `--release`**: `size_bytes_raw`, `size_bytes_gzip` (`gzip -9`), `size_bytes_brotli` (`brotli -q 11`), and `wasm_imports_count`.
- **Inferiority flags**: `P0` (`>= 5x`, `CRITICAL >=10x` at `>= 10x`, parallel scaling break, `live_allocations != 0` Perceus RC leak, RSS `>= 5x`), `P1` (`2x <= ratio < 5x`).
- **Superiority reverse-audit (`FAIRNESS_AUDIT_NEEDED`)**: `ratio <= 0.5x` (speed or same-condition size) or tight compute kernel `< 0.85x`, with mandatory 4-axis audit (`impl_alloc_copy`, `api_buffering`, `algorithm_equivalence`, `build_opt_strip_flags`).

## Single-Host ABBA Integrity

Never mix numbers from different physical CPUs (`nixos` vs `nixos-server`) in the same ratio or scorecard. Every report records exact `hostname`, `cpu_model`, `logical_cpus`, and `load_avg_before`.

## One-Command Automated Pipeline (`bench:run`)

Run the full isolated ABBA pipeline locally or over SSH in one command:

```sh
# Remote SSH execution (nixos) with automatic lock, staging, cleanup, gates, single report, and separate comparison report
pnpm bench:run -- \
  --host totto2727@192.168.10.213 \
  --suites suite-mono \
  --rounds 5 \
  --warmup 1 \
  --tky-bin /nix/store/fi4s4vrgjdx3agj5b4p5snyfvvwjhkas-tsukuyomi-0.3.0/bin/tky \
  --tky-commit 361bed60e3198890402b1afb3b98e569201aa42b \
  --prev results/monomorphization-361bed60.json \
  --submit

# Local execution (auto-selects latest matching saved run as --prev)
pnpm bench:run -- --suites suite-core --rounds 5 --warmup 1
```

Key pipeline options: `--host <user@host>`, `--suites <csv>`, `--rounds <n>`, `--warmup <n>`, `--tky-bin <path>`, `--tky-commit <sha>`, `--blood-bin <path>`, `--prev <path>`, `--fairness-manifest <path>` (default `results/fairness-audits.json`), `--submit`, `--allow-cpu-mismatch`, `--no-wait-lock`, `--lock-path <path>`, `--lock-poll-ms <ms>`.

- **Exclusive Lock & Cleanup**: Acquires atomic directory lock `/tmp/tky-nixos-bench-exclusive.lock` (waits 30s intervals if held by a live PID, fails closed with `--no-wait-lock`), stages under `/tmp/tky-bench-auto-<runId>`, traps `EXIT`/`INT`/`TERM`/`HUP`, and independently verifies `/tmp/tky-bench-*` empty, lock released, and 0 residual processes (`cleanupVerified: true`).
- **Fail-Closed Gates**: Enforces bit-exact checksum parity across all targets, Perceus RC leak freedom (`TKY_RT_STATS=1`, `live_allocations == 0`, 0 `PERCEUS RC LEAK` stderr hits), verified cleanup, and 0 pending `FAIRNESS_AUDIT_NEEDED` items before allowing `--submit`.
- **Artifact Compression**: Native records raw and stripped bytes; Wasm records raw, zstd (`node:zlib` `zstdCompressSync`), gzip (`gzip -9` or `node:zlib`), brotli (`brotli -q 11` or `node:zlib`), and Wasm import count.

## Standalone Previous-Run Comparison (`bench:compare`)

Generate a separate diff report between any two saved benchmark JSON files (v2 or legacy v1):

```sh
pnpm bench:compare -- \
  --prev results/nixos-baseline-f403e071.json \
  --curr results/nixos-final-361bed60.json \
  --out results/comparisons/nixos-baseline-f403e071-vs-nixos-final-361bed60.md
```

Pass `--allow-cpu-mismatch` only when intentionally comparing different physical CPUs (emits a prominent warning banner); otherwise CPU model mismatches fail closed.

## Output Layout

| Path                                          | Contents                                                                      |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `results/runs/<runId>.json`                   | Structured v2 run JSON with cleanup proof, gate status, and pipeline metadata |
| `results/reports/<runId>.md`                  | Standalone single-run report (never mixed with previous-run diffs)            |
| `results/comparisons/<prevId>-vs-<currId>.md` | Separate previous-run comparison report                                       |
| `results/latest.json`                         | Submitted latest run JSON (`--submit` when all gates pass)                    |
| `results/reports/latest.md`                   | Submitted latest single-run report (`--submit`)                               |
| `results/comparisons/latest.md`               | Submitted latest comparison report (`--submit`)                               |
| `results/LATEST_COMPARISON.md`                | Top-level submitted latest comparison report (`--submit`)                     |
| `results/fairness-audits.json`                | Canonical 4-axis `verified_fair` manifest reused by gate checks               |

## Integration Policy

Fast-forward push directly to `origin/main` with **no PR** after Phase 2 verification completes. See [MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md).
