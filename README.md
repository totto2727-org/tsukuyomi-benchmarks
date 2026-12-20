# `tsukuyomi-benchmarks`

Reproducible runtime benchmark suite, multi-package compiler DAG generator, and compatibility matrix comparing **Tsukuyomi (`tky`)**, **Rust**, **Haskell (GHC)**, **MoonBit**, and **TypeScript (plain & `effect@4.1.5`)**.

See [REFERENCES.md](./REFERENCES.md) for pinned external commit SHAs, checksums, and observed local toolchain versions, and [COMPATIBILITY.md](./COMPATIBILITY.md) for the 12-topic feature/design comparison matrix across Tsukuyomi, Effect TS (`effect@4.1.5`), and MoonBit.

## Repository Structure

```text
tsukuyomi-benchmarks/
├── COMPATIBILITY.md          # 12-topic compatibility & design matrix (HEAD vs WIP branches)
├── REFERENCES.md             # Pinned SHAs, checksums, Nixpkgs rev, and toolchain versions
├── README.md                 # Suite overview, workloads, canonical checksums, and usage
├── flake.nix / flake.lock    # Nix devShell (ghc 9.10.3, nodejs v24.22.3, just 1.51.0, git)
├── package.json / bun.lock   # Pins effect@4.1.5 and typescript@6.0.3
├── rust/                     # Rust native release benchmark (Cargo.toml, src/main.rs)
├── haskell/                  # GHC 9.10.3 native benchmark (Main.hs)
├── moonbit/                  # MoonBit multi-target benchmark (moon.mod, bench/, cmd/, run_*.mjs)
├── tsukuyomi/                # Tsukuyomi multi-backend benchmark (tky.mod, workloads/, cmd/, run_wasm_js.mjs)
├── typescript/               # TypeScript plain & effect@4.1.5 benchmarks (src/, dist/)
├── compiler_bench/
│   ├── generate.mjs          # Deterministic 12-package layered diamond DAG generator
│   └── workspaces/           # Gitignored generated MoonBit & Tsukuyomi workspaces
└── scripts/
    └── run_benchmarks.mjs    # Benchmark runner harness (see Usage below)
```

> **Host Node Requirement**: Host `node` (`v26.15.1`) is used for **all** JS/Wasm targets (including V8 JSPI + `effect@4.1.5` wrappers for Tsukuyomi Wasm). `nix develop` supplies `ghc` (`9.10.3`), `nodejs` (`v24.22.3`), `just` (`1.51.0`), and `git`.

## Benchmark Targets (12 Configurations)

| # | Target | Directory | Backend / Runtime | Entrypoint / Runner |
| --- | --- | --- | --- | --- |
| 1 | Rust native | `rust/` | `rustc 1.97.1` (`--release`) | `rust/target/release/<bin> [w1\|w2\|w3\|w4\|all]` |
| 2 | Haskell native | `haskell/` | `ghc 9.10.3` (via `nix develop`) | `haskell/_build/bench [w1\|w2\|w3\|w4\|all]` |
| 3 | MoonBit native | `moonbit/` | `moon 0.1.20261012` (`--release --target native`) | `moonbit/_build/native/release/build/cmd/cli/cli.exe` |
| 4 | MoonBit linear Wasm | `moonbit/` | `--release --target wasm` + Node `v26.15.1` | `node moonbit/run_wasm.mjs <wasm> [mode]` |
| 5 | MoonBit Wasm-GC | `moonbit/` | `--release --target wasm-gc` + Node `v26.15.1` | `node moonbit/run_wasm.mjs <wasm> [mode]` |
| 6 | MoonBit JS (ESM) | `moonbit/` | `--release --target js` + Node `v26.15.1` | `node moonbit/run_js.mjs [mode]` |
| 7 | Tsukuyomi C11 native | `tsukuyomi/` | C11 backend (`clang 21.0.0`, `-O2`) | `tsukuyomi/_build/tsukuyomi_bench [mode]` |
| 8 | Tsukuyomi Cranelift | `tsukuyomi/` | Cranelift backend (`tky-cranelift-emit`) | `tsukuyomi/_build/tsukuyomi_bench_cranelift [mode]` |
| 9 | Tsukuyomi Wasm (standalone) | `tsukuyomi/` | Zero-LLVM linear Wasm via generated `.mjs` (Node `v26.15.1`) | `node tsukuyomi/_build/wasm/tsukuyomi_bench.mjs [mode]` |
| 10 | Tsukuyomi Wasm + JSPI + Effect | `tsukuyomi/` | Zero-LLVM linear Wasm + V8 JSPI + `effect@4.1.5` + `SlabView` (Node `v26.15.1`) | `node tsukuyomi/run_wasm_js.mjs [mode]` |
| 11 | TypeScript (plain) | `typescript/` | `tsc` (`typescript@6.0.3`) + Node `v26.15.1` | `node typescript/dist/plain.js [mode]` |
| 12 | TypeScript (`effect@4.1.5`) | `typescript/` | `tsc` (`typescript@6.0.3`) + `effect@4.1.5` + Node `v26.15.1` | `node typescript/dist/effect_bench.js [mode]` |

> Note: Tsukuyomi native/Cranelift binaries also accept `TKY_WORKERS=N` to control the M:N fiber scheduler worker thread count.

## Workloads & Canonical Checksums

Every target implements the same four workloads using prime modulus `1_000_000_000_039` (and `1_000_000_007` inside `w3` element transforms) and prints `<workload>=<checksum>`:

| Workload | Name | Description | Canonical Checksum |
| --- | --- | --- | --- |
| `w1` | `w1_pure_cpu` | Recursive `fib(38)`, trial-division prime count up to `500_000`, and `1_000_000`-iteration modular hash loop | `872746227152` |
| `w2` | `w2_adt_memory` | Allocate 200,000-node binary ADT tree, depth-dependent functional transform, and full tree fold | `397279225400` |
| `w3` | `w3_buffer_scan` | Initialize, transform in-place, and weighted-reduce a `1_000_000`-element 64-bit integer buffer (`IBSL v1` zero-copy `SlabView` for Tsukuyomi Wasm) | `808221520636` |
| `w4` | `w4_effect_concurrency` | 64 concurrent tasks with DI config (`multiplier=37`, `bias=13`), scoped acquire/release tracking (`64`/`64`), typed rejection every 5th task, and deterministic fold | `758682580898` |

## Compiler DAG Benchmark Generator (`compiler_bench/generate.mjs`)

Generates matching 12-package layered diamond DAG workspaces (`p00_base` through `p11_app`, ~2,200 total LOC across both languages) for cold-build and 1-leaf-package incremental rebuild timing:

- **Packages**: `p00_base`, `p01_math`, `p02_types`, `p03_codec`, `p04_graph`, `p05_filter`, `p06_fold`, `p07_rules`, `p08_plan`, `p09_eval`, `p10_report`, `p11_app` (`is-main` / `is_main`).
- **Features**: ADTs (`pub(all) type` / `pub(all) enum`), exhaustive pattern matching, pure 64-bit modular arithmetic (mod `1_000_000_000_039`, no overflow), bounded recursion (no loops required in Tsukuyomi), strict zero-unused compliance, and MoonBit `moon.mod` / `moon.pkg` manifests (compatible with `moon 0.1.20261012`).
- **Incremental Safety**: Files are written only when missing or modified, so changing `--leaf-salt` updates **only** `p11_app/main.mbt` and `p11_app/main.tky` without touching other packages' contents or mtimes.

### Flags

```sh
node compiler_bench/generate.mjs [--target moonbit|tsukuyomi|both] [--leaf-salt <int>] [--out-dir <path>]
```

- `--target`: `moonbit`, `tsukuyomi`, or `both` (default: `both`).
- `--leaf-salt`: integer salt injected **solely** into `p11_app` (default: `0`).
- `--out-dir`: output directory (default: `compiler_bench/workspaces`, gitignored).

### Canonical DAG Checksums

Verified bit-for-bit across Tsukuyomi (`C`, `Cranelift`, `wasm`) and MoonBit (`native`, `wasm` via `moonrun`, `wasm-gc` via Node `v26.15.1`):

- `--leaf-salt 0`: `dag_checksum=888820047737`
- `--leaf-salt 1`: `dag_checksum=652584373618`

### Manual Verification Commands

```sh
# Generate workspaces
node compiler_bench/generate.mjs --target both --leaf-salt 0

# MoonBit (native, linear wasm, wasm-gc)
(cd compiler_bench/workspaces/moonbit \
  && moon build --release --target native \
  && moon build --release --target wasm \
  && moon build --release --target wasm-gc)

# Tsukuyomi (C11, Cranelift, Wasm) — requires the 5 TKY_* env vars
export TKY_RT_INCLUDE_DIR=../tsukuyomi/crates/tky-runtime/csrc
export TKY_RT_LIB_PATH=../tsukuyomi/target/release/libtky_rt.a
export TKY_STD_DIR=../tsukuyomi/std
export TKY_CRANELIFT_EMIT_BIN=../tsukuyomi/target/release/tky-cranelift-emit
export TKY_NODE="$(command -v node)"
../tsukuyomi/_build/bin/tky build compiler_bench/workspaces/tsukuyomi
../tsukuyomi/_build/bin/tky build --backend cranelift compiler_bench/workspaces/tsukuyomi
../tsukuyomi/_build/bin/tky build --target wasm compiler_bench/workspaces/tsukuyomi
```

## Running the Benchmark Suite (`scripts/run_benchmarks.mjs`)

Once the harness script `scripts/run_benchmarks.mjs` is present in the workspace, run the full or partial suite with:

```sh
# Quick smoke run (1 iteration)
node scripts/run_benchmarks.mjs --iterations 1

# Run only compiler DAG benchmarks (skip runtime workloads)
node scripts/run_benchmarks.mjs --skip-runtime

# Run only runtime workloads (skip compiler DAG builds)
node scripts/run_benchmarks.mjs --skip-compiler
```
