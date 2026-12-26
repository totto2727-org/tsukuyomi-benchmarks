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

## Integration Policy

Fast-forward push directly to `origin/main` with **no PR** after Phase 2 verification completes. See [MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md).
