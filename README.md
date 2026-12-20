# tsukuyomi-benchmarks

Reproducible runtime benchmarks, a 12-package compiler DAG suite, and SVG comparison charts for Tsukuyomi (`tky 0.2.0`), Rust, Go, Haskell, MoonBit, and TypeScript.

See [results/SUMMARY.md](./results/SUMMARY.md) for the full idle-CPU multi-iteration report, [COMPATIBILITY.md](./COMPATIBILITY.md) for the canonical compatibility pointer, and [REFERENCES.md](./REFERENCES.md) for pinned revisions.

## Usage

Run one smoke iteration across all available runtime targets without modifying saved reports:

```bash
vp run test
```

Expected result:

```text
Verified 52/52 runtime checksums across 13 targets with 0 Perceus RC leaks.
```

Regenerate all three SVG charts from `results/latest.json`:

```bash
vp run charts
```

Expected result:

```text
Wrote chart <repo>/results/charts/native-runtime.svg
Wrote chart <repo>/results/charts/wasm-js-runtime.svg
Wrote chart <repo>/results/charts/compiler-throughput.svg
```

Generate the 12-package compiler DAG workspaces for MoonBit and Tsukuyomi:

```bash
node compiler_bench/generate.ts --target both --leaf-salt 0
```

Expected result:

```text
moonbit: <repo>/compiler_bench/workspaces/moonbit (updated 24 files: ...)
tsukuyomi: <repo>/compiler_bench/workspaces/tsukuyomi (updated 24 files: ...)
```

## Key features

- Compares 13 runtime targets across Rust, Go, Haskell, MoonBit, TypeScript (plain and `effect@4.1.5`), and Tsukuyomi.
- Uses fair release flags: `tky build --release` (C11 `-O3`), `tky build --backend cranelift`, and `tky build --target wasm-jspi --emit-js --release` (Binaryen `wasm-opt -O3`).
- Verifies identical 64-bit checksums for `w1_pure_cpu`, `w2_adt_memory`, `w3_buffer_scan`, and `w4_effect_concurrency`.
- Enforces zero Perceus reference-counting leaks on all Tsukuyomi native and Wasm runs.
- Benchmarks cold, 1-leaf incremental, and cache-hit builds on a 12-package diamond DAG, recording `tky build --build-stats` JSON.
- Generates light/dark SVG comparison charts directly from `results/latest.json` via `scripts/charts.ts`.
- Links to the canonical 2-tier, 514-entry compatibility matrix in `totto2727-org/tsukuyomi-lang`.

## Benchmark results

Recorded on Apple M1 Pro (10 cores, `darwin arm64 27.2.0`) with 5 timed iterations and 1 warmup against `tsukuyomi-lang@f67a4f4d6a99bf07e82196bcf79034be9f96b644`, `node v26.15.1`, `rustc 1.97.1`, `go1.26.10`, `ghc 9.10.3`, `moon 0.1.20261012`, and `wasm-opt version 129`.
All 52/52 runtime checksums passed with 0 Perceus RC leaks.
See [results/SUMMARY.md](./results/SUMMARY.md) for min/p95 timings, peak RSS, and raw checksums.

![Native Runtime Comparison](./results/charts/native-runtime.svg)

![Wasm and JS Runtime Comparison](./results/charts/wasm-js-runtime.svg)

![Compiler Throughput Comparison](./results/charts/compiler-throughput.svg)

### Runtime medians (ms)

| Target                                      | Artifact (KiB) | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |
| ------------------------------------------- | -------------: | ------------: | --------------: | ---------------: | ----------------------: |
| Rust (native --release)                     |          467.7 |        144.28 |            24.6 |            12.77 |                    5.57 |
| Go (native -trimpath -ldflags="-s -w")      |        1668.67 |        150.22 |           17.91 |            14.48 |                    5.69 |
| Haskell (GHC -O2)                           |       12539.76 |        236.02 |           35.03 |            35.16 |                   22.09 |
| MoonBit (native --release)                  |         305.74 |        139.73 |           14.27 |            11.59 |                    4.63 |
| MoonBit (wasm --release, Node)              |          12.12 |        180.27 |           82.54 |            81.36 |                   58.04 |
| MoonBit (wasm-gc --release, Node)           |           7.51 |        181.33 |           74.14 |            69.82 |                   58.95 |
| MoonBit (js --release, Node)                |          24.42 |         821.6 |          105.04 |           163.53 |                   62.32 |
| TypeScript (plain, Node)                    |           10.1 |        443.85 |           80.59 |            106.3 |                   37.93 |
| TypeScript (effect@4.1.5, Node)             |           9.53 |         548.9 |          176.12 |            208.1 |                  147.07 |
| Tsukuyomi (native C11 --release)            |         228.66 |        164.66 |            30.1 |            15.92 |                    6.33 |
| Tsukuyomi (native Cranelift)                |         228.51 |        307.87 |           35.62 |            18.52 |                    5.63 |
| Tsukuyomi (wasm-jspi --release, Node)       |          87.31 |        270.09 |           64.84 |            55.39 |                   40.88 |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |          87.31 |        400.17 |          192.66 |           280.77 |                  169.28 |

### Tsukuyomi comparison ratios (median ms)

| Comparison                            |        `w1_pure_cpu` |      `w2_adt_memory` |      `w3_buffer_scan` | `w4_effect_concurrency` |
| ------------------------------------- | -------------------: | -------------------: | --------------------: | ----------------------: |
| `tsukuyomi-native-c` vs `ts-plain`    | 2.70x faster (0.37x) | 2.68x faster (0.37x) |  6.68x faster (0.15x) |    5.99x faster (0.17x) |
| `tsukuyomi-native-c` vs `ts-effect`   | 3.33x faster (0.30x) | 5.85x faster (0.17x) | 13.07x faster (0.08x) |   23.23x faster (0.04x) |
| `tsukuyomi-native-c` vs `go-native`   | 1.10x slower (1.10x) | 1.68x slower (1.68x) |  1.10x slower (1.10x) |    1.11x slower (1.11x) |
| `tsukuyomi-native-c` vs `rust-native` | 1.14x slower (1.14x) | 1.22x slower (1.22x) |  1.25x slower (1.25x) |    1.14x slower (1.14x) |
| `tsukuyomi-wasm` vs `ts-plain`        | 1.64x faster (0.61x) | 1.24x faster (0.80x) |  1.92x faster (0.52x) |    1.08x slower (1.08x) |
| `tsukuyomi-wasm` vs `ts-effect`       | 2.03x faster (0.49x) | 2.72x faster (0.37x) |  3.76x faster (0.27x) |    3.60x faster (0.28x) |
| `tsukuyomi-wasm` vs `go-native`       | 1.80x slower (1.80x) | 3.62x slower (3.62x) |  3.83x slower (3.83x) |    7.18x slower (7.18x) |
| `tsukuyomi-wasm` vs `rust-native`     | 1.87x slower (1.87x) | 2.64x slower (2.64x) |  4.34x slower (4.34x) |    7.34x slower (7.34x) |

`tsukuyomi-wasm` now executes standalone with zero `effect` import (native Promise + `WebAssembly.promising` wrapper).
`tsukuyomi-wasm-js` loads `effect/*` subpaths (without `@effect/platform-node`) and runs JS `BigInt64Array` `SlabView` fill and transform passes for `w3_buffer_scan`.

### Compiler throughput (12-package DAG, ms)

| Target                                    | Cold (ms) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                   |
| ----------------------------------------- | --------: | --------------: | -------------: | -------------: | --------------------------------------------- |
| MoonBit (native --release)                |    988.77 |          721.65 |            128 |         343.96 | 35 files, 1289.77 KiB (hit_rate: unsupported) |
| Tsukuyomi (native C11 --release)          |   3282.26 |         3263.12 |            116 |         266.98 | 100 files, 604.11 KiB (inc 93/94, hit 94/94)  |
| Tsukuyomi (native Cranelift)              |   2715.39 |         2684.37 |         109.84 |         330.42 | 101 files, 783.23 KiB (inc 93/94, hit 94/94)  |
| MoonBit (wasm --release)                  |    235.16 |           85.76 |          21.61 |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)  |
| MoonBit (wasm-gc --release)               |    223.63 |           81.19 |          21.86 |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)  |
| Tsukuyomi (wasm-jspi --emit-js --release) |   2664.27 |         2638.36 |          88.25 |          86.06 | 101 files, 112.31 KiB (inc 93/94, hit 94/94)  |

## Prerequisites

- **Node.js 24 or later**: Executes the TypeScript CLI tools and all JavaScript and WebAssembly targets.
- **Vite+ (`vp`)**: Installs locked dependencies and runs project tasks.
- **Language toolchains (optional per target)**: Nix (`nix develop .#ci` supplies `ghc`, `go`, `just`, `git`, and `nixfmt`), Rust (`cargo` and `rustc`), MoonBit (`moon` and `moonrun`), a local Tsukuyomi checkout (`TKY_ROOT` with `_build/bin/tky` and `_build/wasm/tky.wasm`), and Binaryen `wasm-opt` for Tsukuyomi `--release` Wasm optimization.

## Setup

### Install

```bash
vp install --frozen-lockfile
```

### Nix flake

```nix
{
	inputs.tsukuyomi-benchmarks.url = "github:totto2727-org/tsukuyomi-benchmarks";
}
```

Enter the pinned shell locally with `nix develop` or `nix develop .#ci`.

## API

### `scripts/run-benchmarks.ts`

Runs the runtime suite and compiler DAG suite, verifies canonical checksums, and writes `results/latest.json`, `results/SUMMARY.md`, and `results/charts/*.svg`.

```bash
node scripts/run-benchmarks.ts [--iterations <n>] [--warmup <n>] [--rebuild] [--skip-runtime] [--skip-compiler] [--no-write] [--require-all]
```

### `scripts/charts.ts`

Generates `native-runtime.svg`, `wasm-js-runtime.svg`, and `compiler-throughput.svg` from a benchmark JSON report.

```bash
node scripts/charts.ts [--input <path>] [--out-dir <path>]
```

### `compiler_bench/generate.ts`

Generates matching 12-package MoonBit and Tsukuyomi workspaces (`p00_base` through `p11_app`). Only `p11_app` changes when `--leaf-salt` changes.

```bash
node compiler_bench/generate.ts [--target moonbit|tsukuyomi|both] [--leaf-salt <int>] [--out-dir <path>]
```

### Canonical checksums

All 13 runtime targets must print these exact 64-bit checksums:

```text
w1_pure_cpu=872746227152
w2_adt_memory=397279225400
w3_buffer_scan=808221520636
w4_effect_concurrency=758682580898
dag_checksum(--leaf-salt 0)=888820047737
dag_checksum(--leaf-salt 1)=652584373618
```

### Benchmark targets (13 configurations)

```text
1.  rust-native                  rust/target/release/tsukuyomi-bench
2.  go-native                    go/_build/bench
3.  haskell-native               haskell/_build/bench (+RTS -N)
4.  moonbit-native               moonbit/_build/native/release/build/cmd/cli/cli.exe
5.  moonbit-wasm                 node moonbit/run-wasm.ts <wasm> [mode]
6.  moonbit-wasm-gc              node moonbit/run-wasm.ts <wasm> [mode]
7.  moonbit-js                   node moonbit/run-js.ts [mode]
8.  ts-plain                     node typescript/dist/plain.js [mode]
9.  ts-effect                    node typescript/dist/effect-bench.js [mode]
10. tsukuyomi-native-c           tky build --release -> tsukuyomi/_build/tsukuyomi_bench [mode]
11. tsukuyomi-native-cranelift   tky build --backend cranelift -> tsukuyomi/_build/tsukuyomi_bench_cranelift [mode]
12. tsukuyomi-wasm               tky build --target wasm-jspi --emit-js --release -> node tsukuyomi/_build/wasm/tsukuyomi_bench.mjs [mode]
13. tsukuyomi-wasm-js            node tsukuyomi/run-wasm-js.ts [mode]
```

## Development

For repository structure, maintainer commands, and coding rules, see [AGENTS.md](./AGENTS.md).

## License

[MIT](./LICENSE).

_This README was generated from the [write-readme skill](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-readme/SKILL.md) and [README template](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-readme/assets/template.md.jinja)._
