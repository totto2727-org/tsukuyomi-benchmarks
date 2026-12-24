# tsukuyomi-benchmarks

Reproducible runtime benchmarks, a 12-package compiler DAG suite, and SVG comparison charts for Tsukuyomi (`tky 0.2.0`), Rust, Go, Haskell, MoonBit, and TypeScript.

See [results/SUMMARY.md](./results/SUMMARY.md) for the full idle-CPU multi-iteration report, [COMPATIBILITY.md](./COMPATIBILITY.md) for the canonical compatibility pointer, and [REFERENCES.md](./REFERENCES.md) for pinned revisions.

## Usage

See the [comparison ledger](COMPARISONS.md) for the full sweep, eligibility checks and cache policy.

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
- Builds Tsukuyomi targets with `tky build --release` (C11 `-O3`), `tky build --backend c` (C11 dev), and `tky build --target wasm-jspi --emit-js --release` (Binaryen `wasm-opt -O3`).
- Verifies identical 64-bit checksums for `w1_pure_cpu`, `w2_adt_memory`, `w3_buffer_scan`, and `w4_effect_concurrency`.
- Enforces zero Perceus reference-counting leaks on all Tsukuyomi native and Wasm runs.
- Benchmarks `TKY_CACHE_DIR`-isolated cold, 1-leaf incremental, cache-hit, and cross-worktree cache-hit builds on a 12-package diamond DAG across 4 Tsukuyomi modes and 3 MoonBit modes, recording `tky build --build-stats` JSON and `timingsMs` phase breakdowns.
- Generates light/dark SVG comparison charts directly from `results/latest.json` via `scripts/charts.ts`.
- Links to the canonical 2-tier, 514-entry compatibility matrix in `totto2727-org/tsukuyomi-lang`.

## Benchmark results

Recorded on Apple M1 Pro (10 cores, `darwin arm64 27.2.0`) with 5 timed iterations and 1 warmup against `tsukuyomi-lang@f73442b1f3c50aab10cb060ba71ca17426f8af44`, `longbridge/nsh@554163758e30d2f62f814096a6327937dcb4fe49` (`v0.6.0`), `node v26.15.1`, `rustc 1.97.1`, `go1.26.10`, `ghc 9.10.3`, `moon 0.1.20261012`, and `wasm-opt version 129`.
All 52/52 runtime checksums, 80/80 HTTP concurrency/protocol points, 65-package DAG checksums, Pokédex checksums, and 7/7 CLI utility parity checks passed with 0 Perceus RC leaks.
See [results/SUMMARY.md](./results/SUMMARY.md) for all full tables, min/p95/p99 timings, peak RSS, Item 327 bottleneck analysis, and raw checksums.

![Native Runtime Comparison](./results/charts/native-runtime.svg)

![Wasm and JS Runtime Comparison](./results/charts/wasm-js-runtime.svg)

![Compiler Throughput Comparison](./results/charts/compiler-throughput.svg)

### Expanded Suites (Suites 1–4)

- **Suite 1 — Pokédex UI (`longbridge/nsh` v0.6.0 vs Tsukuyomi)**: Identical 151-item PokéAPI dataset (`6328830141`). Tsukuyomi Native (`1.30 ms` init, `0.09 ms` search, `0.02 ms` detail switch, `5.81 MiB` RSS, `2.15 s` Cranelift cold) vs `longbridge/nsh` v0.6.0 Rust (`4.38 ms` init, `0.48 ms` search, `0.25 ms` detail switch, `15.84 MiB` RSS, `38.6 s` dev cold).
- **Suite 2 — Bidirectional HTTP (`127.0.0.1`, Keep-Alive, `c = 1, 8, 32, 128`, `HTTP/1.1` & `HTTPS/H2`)**: Tsukuyomi `std/http_server` reaches `66,097 req/s` (`HTTP/1.1`, `c=128`, `10.0 MiB` RSS) and `37,867 req/s` (`HTTPS/H2`, `c=32`, `9.7 MiB` RSS); Tsukuyomi `std/http_tls` (`rustls` + HTTP/2) reaches `50,000 req/s` (`HTTP/1.1`, `80x` reuse) and `24,615 req/s` (`HTTPS/H2`, `160x` reuse).
- **Suite 3 — Real-World & Large-Scale 65-Package (`27,339` LOC) Compilation**: On 65 100%-reachable packages (zero dead code), Tsukuyomi Cranelift dev builds in `2,355 ms` cold / `236 ms` 1-leaf inc (`3.35x` faster cold and `32.2x` faster 1-leaf inc than MoonBit Native `7,883 ms` / `7,599 ms`).
- **Suite 4 — 5 Pure-`.tky` CLI Utilities vs Reference Tools**: `tgrep` (`15.30 ms` vs `rg` `14.29 ms`), `tfd` (`6.62 ms` vs `fd` `11.01 ms`, **1.66x faster**), `tdu` (`6.25 ms` vs `du` `4.75 ms`), `tjq` (`55.28 ms` vs `jq` `28.95 ms`), `tawk` (`169.96 ms` vs `awk` `29.44 ms` / `gawk` `20.58 ms`), 100% output parity verified.

![Pokédex UI Comparison](./results/charts/nsh-vs-tsukuyomi-pokedex.svg)

![HTTP Server Concurrency Scaling](./results/charts/http-server-concurrency-scaling.svg)

![HTTP Client Concurrency Scaling](./results/charts/http-client-h1-h2-concurrency-scaling.svg)

![Real-World App Compilation Speed](./results/charts/realworld-app-compile.svg)

![Large-Scale 65-Package DAG Compilation Scaling](./results/charts/large-dag-compile-scaling.svg)

![Pure-.tky CLI Tools vs Reference Tools](./results/charts/cli-tools-vs-reference.svg)

### Runtime medians (ms)

| Target                                      | Artifact (KiB) | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |
| ------------------------------------------- | -------------: | ------------: | --------------: | ---------------: | ----------------------: |
| Rust (native --release)                     |          467.7 |        140.49 |           23.79 |            12.95 |                    6.14 |
| Go (native -trimpath -ldflags="-s -w")      |        1668.67 |        152.41 |           17.31 |             14.1 |                    5.12 |
| Haskell (GHC -O2)                           |       12539.76 |        245.88 |           37.64 |            24.46 |                   24.49 |
| MoonBit (native --release)                  |         302.59 |        138.86 |           13.92 |            11.27 |                    4.61 |
| MoonBit (wasm --release, Node)              |          12.12 |        176.66 |           80.92 |            80.58 |                   56.51 |
| MoonBit (wasm-gc --release, Node)           |           7.51 |         178.3 |           72.88 |            67.79 |                   55.84 |
| MoonBit (js --release, Node)                |          24.42 |        806.28 |          100.42 |           155.74 |                   63.01 |
| TypeScript (plain, Node)                    |           10.1 |        440.88 |           77.27 |           103.46 |                   36.42 |
| TypeScript (effect@4.1.5, Node)             |           9.53 |         540.7 |          171.37 |           203.42 |                  142.61 |
| Tsukuyomi (native C11 --release)            |         231.39 |        170.72 |           29.75 |            15.41 |                    5.86 |
| Tsukuyomi (native Cranelift)                |         230.09 |         305.4 |           34.66 |            17.61 |                    5.59 |
| Tsukuyomi (wasm-jspi --release, Node)       |           58.1 |         306.5 |           63.95 |            55.82 |                   41.74 |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |           58.1 |        434.99 |          187.29 |           275.59 |                  166.64 |

### Tsukuyomi comparison ratios (median ms)

| Comparison                            |        `w1_pure_cpu` |      `w2_adt_memory` |      `w3_buffer_scan` | `w4_effect_concurrency` |
| ------------------------------------- | -------------------: | -------------------: | --------------------: | ----------------------: |
| `tsukuyomi-native-c` vs `ts-plain`    | 2.58x faster (0.39x) | 2.60x faster (0.39x) |  6.71x faster (0.15x) |    6.22x faster (0.16x) |
| `tsukuyomi-native-c` vs `ts-effect`   | 3.17x faster (0.32x) | 5.76x faster (0.17x) | 13.20x faster (0.08x) |   24.34x faster (0.04x) |
| `tsukuyomi-native-c` vs `go-native`   | 1.12x slower (1.12x) | 1.72x slower (1.72x) |  1.09x slower (1.09x) |    1.14x slower (1.14x) |
| `tsukuyomi-native-c` vs `rust-native` | 1.22x slower (1.22x) | 1.25x slower (1.25x) |  1.19x slower (1.19x) |    1.05x faster (0.95x) |
| `tsukuyomi-wasm` vs `ts-plain`        | 1.44x faster (0.70x) | 1.21x faster (0.83x) |  1.85x faster (0.54x) |    1.15x slower (1.15x) |
| `tsukuyomi-wasm` vs `ts-effect`       | 1.76x faster (0.57x) | 2.68x faster (0.37x) |  3.64x faster (0.27x) |    3.42x faster (0.29x) |
| `tsukuyomi-wasm` vs `go-native`       | 2.01x slower (2.01x) | 3.69x slower (3.69x) |  3.96x slower (3.96x) |    8.15x slower (8.15x) |
| `tsukuyomi-wasm` vs `rust-native`     | 2.18x slower (2.18x) | 2.69x slower (2.69x) |  4.31x slower (4.31x) |    6.80x slower (6.80x) |

`tsukuyomi-wasm` now executes standalone with zero `effect` import (native Promise + `WebAssembly.promising` wrapper).
`tsukuyomi-wasm-js` loads `effect/*` subpaths (without `@effect/platform-node`) and runs JS `BigInt64Array` `SlabView` fill and transform passes for `w3_buffer_scan`.

### Compiler throughput (12-package DAG, ms)

| Target                                    | Cold (ms) | 1-Leaf Inc (ms) | Cache Hit (ms) |   Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                                                                      |
| ----------------------------------------- | --------: | --------------: | -------------: | ------------------: | -------------: | -------------------------------------------------------------------------------- |
| MoonBit (native --release)                |    637.91 |          462.98 |          71.76 |                 n/a |         324.66 | 35 files, 1182.17 KiB (hit_rate: unsupported)                                    |
| Tsukuyomi (native Cranelift dev)          |    548.68 |           77.01 |          18.66 |  66.09 (0 compiled) |         331.87 | 48 files, 896.19 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (native C11 dev)                |    612.42 |          110.74 |          18.03 |  64.48 (0 compiled) |         307.07 | 47 files, 503.7 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled))  |
| Tsukuyomi (native C11 --release)          |    678.95 |          129.16 |          18.18 |  64.55 (0 compiled) |         271.38 | 47 files, 417.48 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| MoonBit (wasm --release)                  |    211.31 |           81.37 |          20.53 |                 n/a |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)                                     |
| MoonBit (wasm-gc --release)               |    207.56 |           75.83 |          20.73 |                 n/a |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)                                     |
| Tsukuyomi (wasm-jspi dev)                 |    437.63 |           42.68 |          17.32 |  39.46 (0 compiled) |         131.05 | 47 files, 227.43 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (wasm-jspi --emit-js --release) |    550.76 |          160.28 |          18.02 | 150.29 (0 compiled) |          81.68 | 47 files, 178.18 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |

Each `Cold` iteration wipes both `TKY_CACHE_DIR` and `_build/`, keeping `TKY_CACHE_DIR` warm through `1-Leaf Inc`, `Cache Hit`, and `Cross-WT Hit` (a fresh worktree copy with no `_build/` directory).

#### Before (`f67a4f4`) vs After (`20f69a2`) compiler summary & `--timings` breakdown

| Target                                    | Packages |               Cold: Before -> After |          1-Leaf Inc: Before -> After |        Cache Hit: Before -> After |           Cross-WT Hit |
| ----------------------------------------- | -------- | ----------------------------------: | -----------------------------------: | --------------------------------: | ---------------------: |
| Tsukuyomi (native Cranelift dev)          | 94 -> 12 | 2715.39 -> 548.68 ms (4.95x faster) |  2684.37 -> 77.01 ms (34.86x faster) | 109.84 -> 18.66 ms (5.89x faster) |  66.09 ms (0 compiled) |
| Tsukuyomi (native C11 --release)          | 94 -> 12 | 3282.26 -> 678.95 ms (4.83x faster) | 3263.12 -> 129.16 ms (25.26x faster) |    116 -> 18.18 ms (6.38x faster) |  64.55 ms (0 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | 94 -> 12 | 2664.27 -> 550.76 ms (4.84x faster) | 2638.36 -> 160.28 ms (16.46x faster) |  88.25 -> 18.02 ms (4.90x faster) | 150.29 ms (0 compiled) |

Median-run `timingsMs` at `20f69a2` (in ms; `Cold` includes first-time compiler binary content hashing under `discover_cache` after wiping `TKY_CACHE_DIR`, which drops to `9-10 ms` on warm cache):

| Target                                    | Phase                  | `discover_cache` |     `frontend` |        `mir_opt` |   `codegen_emit` |          `wasm_opt` |             `link` |             `total` |
| ----------------------------------------- | ---------------------- | ---------------: | -------------: | ---------------: | ---------------: | ------------------: | -----------------: | ------------------: |
| Tsukuyomi (native Cranelift dev)          | Cold / Inc / Hit / XWT |  413 / 9 / 9 / 9 | 21 / 3 / 0 / 2 |   29 / 2 / 0 / 0 |   27 / 7 / 0 / 0 |       0 / 0 / 0 / 0 |   47 / 45 / 0 / 46 |   540 / 66 / 9 / 57 |
| Tsukuyomi (native C11 dev)                | Cold / Inc / Hit / XWT | 366 / 9 / 9 / 10 | 20 / 3 / 0 / 1 |   29 / 2 / 0 / 0 |   10 / 1 / 0 / 0 |       0 / 0 / 0 / 0 |  176 / 87 / 0 / 45 |  604 / 102 / 9 / 56 |
| Tsukuyomi (native C11 --release)          | Cold / Inc / Hit / XWT | 364 / 9 / 10 / 9 | 20 / 3 / 0 / 2 |   29 / 2 / 0 / 0 |   10 / 1 / 0 / 0 |       0 / 0 / 0 / 0 | 244 / 105 / 0 / 44 | 670 / 120 / 10 / 55 |
| Tsukuyomi (wasm-jspi dev)                 | Cold / Inc / Hit / XWT |  362 / 9 / 9 / 9 | 20 / 2 / 0 / 1 | 34 / 12 / 0 / 10 | 10 / 10 / 0 / 10 |       0 / 0 / 0 / 0 |      0 / 0 / 0 / 0 |   428 / 34 / 9 / 31 |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cold / Inc / Hit / XWT |  363 / 9 / 9 / 9 | 20 / 2 / 0 / 2 |  35 / 12 / 0 / 9 |   9 / 10 / 0 / 9 | 111 / 117 / 0 / 111 |      0 / 0 / 0 / 0 | 541 / 151 / 9 / 141 |

## Prerequisites

- **Node.js 24 or later**: Executes the TypeScript CLI tools and all JavaScript and WebAssembly targets.
- **Vite+ (`vp`)**: Installs locked dependencies and runs project tasks.
- **Language toolchains (optional per target)**: Nix (`nix develop .#ci` supplies `ghc`, `go`, `just`, `git`, and `nixfmt`), Rust (`cargo` and `rustc`), MoonBit (`moon` and `moonrun`), a local Tsukuyomi 0.3.0 checkout (`TKY_ROOT` with `_build/bin/tky` and `_build/wasm/tky.wasm`), and Binaryen `wasm-opt` for Tsukuyomi `--release` Wasm optimization.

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
11. tsukuyomi-native-c-dev       tky build --backend c -> tsukuyomi/_build/tsukuyomi_bench_c_dev [mode]
12. tsukuyomi-wasm               tky build --target wasm-jspi --emit-js --release -> node tsukuyomi/_build/wasm/tsukuyomi_bench.mjs [mode]
13. tsukuyomi-wasm-js            node tsukuyomi/run-wasm-js.ts [mode]
```

## Development

For repository structure, maintainer commands, and coding rules, see [AGENTS.md](./AGENTS.md).

## License

[MIT](./LICENSE).

_This README was generated from the [write-readme skill](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-readme/SKILL.md) and [README template](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-readme/assets/template.md.jinja)._
