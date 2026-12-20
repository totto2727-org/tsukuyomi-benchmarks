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

Recorded on Apple M1 Pro (10 cores, `darwin arm64 27.2.0`) with 5 timed iterations and 1 warmup against `tsukuyomi-lang@a82c7d75ae82d222cd797f0badc7e3414945503a`, `node v26.15.1`, `rustc 1.97.1`, `go1.26.10`, `ghc 9.10.3`, `moon 0.1.20261012`, and `wasm-opt version 129`.
All 52/52 runtime checksums passed with 0 Perceus RC leaks.
See [results/SUMMARY.md](./results/SUMMARY.md) for min/p95 timings, peak RSS, and raw checksums.

![Native Runtime Comparison](./results/charts/native-runtime.svg)

![Wasm and JS Runtime Comparison](./results/charts/wasm-js-runtime.svg)

![Compiler Throughput Comparison](./results/charts/compiler-throughput.svg)

### Runtime medians (ms)

| Target                                      | Artifact (KiB) | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |
| ------------------------------------------- | -------------: | ------------: | --------------: | ---------------: | ----------------------: |
| Rust (native --release)                     |          467.7 |        141.17 |           23.96 |            12.26 |                    5.48 |
| Go (native -trimpath -ldflags="-s -w")      |        1668.67 |        150.26 |           18.13 |            14.91 |                    5.61 |
| Haskell (GHC -O2)                           |       12539.76 |        244.33 |            34.8 |            34.56 |                   22.17 |
| MoonBit (native --release)                  |         302.59 |        139.82 |           14.31 |            12.76 |                    4.82 |
| MoonBit (wasm --release, Node)              |          12.12 |        182.06 |           80.98 |            80.81 |                   57.08 |
| MoonBit (wasm-gc --release, Node)           |           7.51 |        180.91 |           72.04 |            67.59 |                   57.15 |
| MoonBit (js --release, Node)                |          24.42 |        820.45 |          105.14 |            162.9 |                   61.03 |
| TypeScript (plain, Node)                    |           10.1 |        438.44 |           81.33 |            106.7 |                   39.99 |
| TypeScript (effect@4.1.5, Node)             |           9.53 |        545.37 |          175.45 |           208.61 |                   146.1 |
| Tsukuyomi (native C11 --release)            |         213.03 |        220.19 |           44.84 |            34.78 |                    5.83 |
| Tsukuyomi (native Cranelift)                |         228.41 |        347.11 |           49.43 |            32.13 |                    5.82 |
| Tsukuyomi (wasm-jspi --release, Node)       |          80.94 |        375.25 |          183.04 |           183.99 |                  147.63 |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |          80.94 |        556.89 |          358.58 |           442.86 |                  323.66 |

### Tsukuyomi comparison ratios (median ms)

| Comparison                            |        `w1_pure_cpu` |        `w2_adt_memory` |       `w3_buffer_scan` | `w4_effect_concurrency` |
| ------------------------------------- | -------------------: | ---------------------: | ---------------------: | ----------------------: |
| `tsukuyomi-native-c` vs `ts-plain`    | 1.99x faster (0.50x) |   1.81x faster (0.55x) |   3.07x faster (0.33x) |    6.86x faster (0.15x) |
| `tsukuyomi-native-c` vs `ts-effect`   | 2.48x faster (0.40x) |   3.91x faster (0.26x) |   6.00x faster (0.17x) |   25.06x faster (0.04x) |
| `tsukuyomi-native-c` vs `go-native`   | 1.47x slower (1.47x) |   2.47x slower (2.47x) |   2.33x slower (2.33x) |    1.04x slower (1.04x) |
| `tsukuyomi-native-c` vs `rust-native` | 1.56x slower (1.56x) |   1.87x slower (1.87x) |   2.84x slower (2.84x) |    1.06x slower (1.06x) |
| `tsukuyomi-wasm` vs `ts-plain`        | 1.17x faster (0.86x) |   2.25x slower (2.25x) |   1.72x slower (1.72x) |    3.69x slower (3.69x) |
| `tsukuyomi-wasm` vs `ts-effect`       | 1.45x faster (0.69x) |   1.04x slower (1.04x) |   1.13x faster (0.88x) |    1.01x slower (1.01x) |
| `tsukuyomi-wasm` vs `go-native`       | 2.50x slower (2.50x) | 10.10x slower (10.10x) | 12.34x slower (12.34x) |  26.32x slower (26.32x) |
| `tsukuyomi-wasm` vs `rust-native`     | 2.66x slower (2.66x) |   7.64x slower (7.64x) | 15.01x slower (15.01x) |  26.94x slower (26.94x) |

`tsukuyomi-wasm` and `tsukuyomi-wasm-js` include Node ESM startup cost for `effect@4.1.5` on each process invocation (`~103 ms` to import the generated wrapper).
`tsukuyomi-wasm-js` also loads `@effect/platform-node` and runs JS `BigInt64Array` fill and transform passes for `w3_buffer_scan`.

### Compiler throughput (12-package DAG, ms)

| Target                                    | Cold (ms) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                   |
| ----------------------------------------- | --------: | --------------: | -------------: | -------------: | --------------------------------------------- |
| MoonBit (native --release)                |    650.04 |          475.98 |          74.61 |         324.66 | 35 files, 1182.17 KiB (hit_rate: unsupported) |
| Tsukuyomi (native C11 --release)          |    3104.4 |         3089.86 |         169.77 |         252.29 | 100 files, 593.91 KiB (inc 93/94, hit 94/94)  |
| Tsukuyomi (native Cranelift)              |   2679.38 |         2673.41 |         168.21 |         314.22 | 101 files, 743.18 KiB (inc 93/94, hit 94/94)  |
| MoonBit (wasm --release)                  |    222.17 |           91.06 |          21.92 |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)  |
| MoonBit (wasm-gc --release)               |    223.46 |           80.33 |          21.81 |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)  |
| Tsukuyomi (wasm-jspi --emit-js --release) |   2712.57 |         2721.88 |         170.34 |          85.11 | 101 files, 111.37 KiB (inc 93/94, hit 94/94)  |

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
