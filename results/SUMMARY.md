# Benchmark Summary (`tsukuyomi-benchmarks`)

- Generated: `2026-12-20T23:05:11.674Z`
- Iterations: `5` (warmup: `1`)
- Host: `darwin arm64 27.2.0` — Apple M1 Pro (10 cores)
- Node (ALL JS/Wasm): `v26.15.1`
- Rust: `rustc 1.97.1 (8bab26f4f 2026-07-14)`
- Go: `go version go1.26.10 darwin/arm64`
- GHC: `The Glorious Glasgow Haskell Compilation System, version 9.10.3`
- MoonBit: `moon 0.1.20261012 (748b63c 2026-10-12) ~/.moon/bin/moon`
- Tsukuyomi CLI: `tky 0.2.0`
- Binaryen wasm-opt: `wasm-opt version 129`
- Tsukuyomi commit: `f67a4f4d6a99bf07e82196bcf79034be9f96b644`
- Tsukuyomi compiler Wasm: `/Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi/_build/wasm/tky.wasm`

## Charts

![Native Runtime Comparison](./charts/native-runtime.svg)

![Wasm and JS Runtime Comparison](./charts/wasm-js-runtime.svg)

![Compiler Throughput Comparison](./charts/compiler-throughput.svg)

## Checksum Verification (52/52 Passed, 0 Perceus RC Leaks)

| Target                                      | Artifact (KiB) | `w1_pure_cpu`       | `w2_adt_memory`     | `w3_buffer_scan`    | `w4_effect_concurrency` |
| ------------------------------------------- | -------------: | ------------------- | ------------------- | ------------------- | ----------------------- |
| Rust (native --release)                     |          467.7 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Go (native -trimpath -ldflags="-s -w")      |        1668.67 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Haskell (GHC -O2)                           |       12539.76 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (native --release)                  |         305.74 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (wasm --release, Node)              |          12.12 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (wasm-gc --release, Node)           |           7.51 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (js --release, Node)                |          24.42 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| TypeScript (plain, Node)                    |           10.1 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| TypeScript (effect@4.1.5, Node)             |           9.53 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native C11 --release)            |         228.66 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native Cranelift)                |         228.51 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm-jspi --release, Node)       |          87.31 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |          87.31 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |

## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)

| Target                                      |                            `w1_pure_cpu` |                          `w2_adt_memory` |                         `w3_buffer_scan` |                  `w4_effect_concurrency` |
| ------------------------------------------- | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: |
| Rust (native --release)                     |   144.28 / 140.23 / 146.06 ms (1.88 MiB) |      24.6 / 24.32 / 24.95 ms (26.47 MiB) |      12.77 / 12.57 / 13.57 ms (9.53 MiB) |         5.57 / 5.45 / 5.68 ms (3.03 MiB) |
| Go (native -trimpath -ldflags="-s -w")      |   150.22 / 149.87 / 153.79 ms (4.47 MiB) |      17.91 / 17.67 / 18.07 ms (15.7 MiB) |     14.48 / 14.24 / 15.71 ms (12.84 MiB) |         5.69 / 5.62 / 5.87 ms (4.92 MiB) |
| Haskell (GHC -O2)                           |  236.02 / 235.28 / 236.88 ms (57.09 MiB) |     35.03 / 34.52 / 35.41 ms (70.23 MiB) |     35.16 / 34.74 / 35.84 ms (66.11 MiB) |      22.09 / 21.9 / 23.07 ms (57.28 MiB) |
| MoonBit (native --release)                  |    139.73 / 139.1 / 140.69 ms (2.11 MiB) |     14.27 / 14.15 / 14.58 ms (14.27 MiB) |      11.59 / 11.18 / 12.04 ms (9.73 MiB) |         4.63 / 4.53 / 4.78 ms (2.14 MiB) |
| MoonBit (wasm --release, Node)              |  180.27 / 178.14 / 182.99 ms (76.11 MiB) |     82.54 / 81.05 / 82.73 ms (88.06 MiB) |        81.36 / 80.51 / 81.91 ms (84 MiB) |     58.04 / 56.69 / 59.06 ms (73.27 MiB) |
| MoonBit (wasm-gc --release, Node)           |  181.33 / 179.32 / 184.05 ms (76.05 MiB) |    74.14 / 71.72 / 77.18 ms (107.42 MiB) |     69.82 / 66.95 / 70.66 ms (83.58 MiB) |     58.95 / 56.23 / 60.67 ms (73.27 MiB) |
| MoonBit (js --release, Node)                |   821.6 / 818.73 / 829.13 ms (81.53 MiB) | 105.04 / 103.82 / 106.63 ms (149.95 MiB) | 163.53 / 161.75 / 166.29 ms (196.67 MiB) |     62.32 / 61.52 / 63.06 ms (75.08 MiB) |
| TypeScript (plain, Node)                    |   443.85 / 441.52 / 450.5 ms (59.73 MiB) |    80.59 / 76.97 / 82.83 ms (137.61 MiB) |   106.3 / 105.57 / 107.39 ms (67.69 MiB) |      37.93 / 36.88 / 38.01 ms (55.5 MiB) |
| TypeScript (effect@4.1.5, Node)             |  548.9 / 546.26 / 557.31 ms (113.31 MiB) | 176.12 / 173.78 / 180.29 ms (161.17 MiB) |   208.1 / 206.18 / 210.44 ms (103.8 MiB) |  147.07 / 145.59 / 149.38 ms (96.14 MiB) |
| Tsukuyomi (native C11 --release)            |   164.66 / 162.92 / 165.34 ms (2.08 MiB) |      30.1 / 29.69 / 31.02 ms (39.05 MiB) |     15.92 / 15.65 / 16.17 ms (17.36 MiB) |         6.33 / 5.72 / 6.92 ms (3.45 MiB) |
| Tsukuyomi (native Cranelift)                |   307.87 / 306.62 / 310.22 ms (2.09 MiB) |     35.62 / 35.53 / 37.78 ms (39.08 MiB) |      18.52 / 18.2 / 20.71 ms (17.41 MiB) |            5.63 / 5.56 / 6 ms (3.47 MiB) |
| Tsukuyomi (wasm-jspi --release, Node)       |     270.09 / 267 / 271.17 ms (58.97 MiB) |     64.84 / 62.36 / 65.13 ms (89.81 MiB) |     55.39 / 54.51 / 56.66 ms (74.05 MiB) |     40.88 / 40.77 / 42.37 ms (60.33 MiB) |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) | 400.17 / 393.77 / 412.46 ms (110.13 MiB) | 192.66 / 190.53 / 198.27 ms (139.72 MiB) |  280.77 / 276.9 / 307.54 ms (235.03 MiB) | 169.28 / 167.38 / 174.72 ms (111.09 MiB) |

## Speedup & Comparison Ratios (Median ms)

Values show `Nx faster (subject/baseline)` when Tsukuyomi is faster, or `Nx slower (subject/baseline)` otherwise.

| Comparison                          |        `w1_pure_cpu` |      `w2_adt_memory` |      `w3_buffer_scan` | `w4_effect_concurrency` |
| ----------------------------------- | -------------------: | -------------------: | --------------------: | ----------------------: |
| tsukuyomi-native-c vs `ts-plain`    | 2.70x faster (0.37x) | 2.68x faster (0.37x) |  6.68x faster (0.15x) |    5.99x faster (0.17x) |
| tsukuyomi-native-c vs `ts-effect`   | 3.33x faster (0.30x) | 5.85x faster (0.17x) | 13.07x faster (0.08x) |   23.23x faster (0.04x) |
| tsukuyomi-native-c vs `go-native`   | 1.10x slower (1.10x) | 1.68x slower (1.68x) |  1.10x slower (1.10x) |    1.11x slower (1.11x) |
| tsukuyomi-native-c vs `rust-native` | 1.14x slower (1.14x) | 1.22x slower (1.22x) |  1.25x slower (1.25x) |    1.14x slower (1.14x) |
| tsukuyomi-wasm vs `ts-plain`        | 1.64x faster (0.61x) | 1.24x faster (0.80x) |  1.92x faster (0.52x) |    1.08x slower (1.08x) |
| tsukuyomi-wasm vs `ts-effect`       | 2.03x faster (0.49x) | 2.72x faster (0.37x) |  3.76x faster (0.27x) |    3.60x faster (0.28x) |
| tsukuyomi-wasm vs `go-native`       | 1.80x slower (1.80x) | 3.62x slower (3.62x) |  3.83x slower (3.83x) |    7.18x slower (7.18x) |
| tsukuyomi-wasm vs `rust-native`     | 1.87x slower (1.87x) | 2.64x slower (2.64x) |  4.34x slower (4.34x) |    7.34x slower (7.34x) |

## Compiler Benchmarks — 12-Package DAG (Native vs Native)

| Target                           | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                               |
| -------------------------------- | --------: | -------------: | --------------: | -------------: | -------------: | --------------------------------------------------------- |
| MoonBit (native --release)       |    988.77 |           93.2 |          721.65 |            128 |         343.96 | 35 files, 1289.77 KiB (hit_rate: unsupported)             |
| Tsukuyomi (native C11 --release) |   3282.26 |         167.02 |         3263.12 |            116 |         266.98 | 100 files, 604.11 KiB (inc 93/94 (0.9894), hit 94/94 (1)) |
| Tsukuyomi (native Cranelift)     |   2715.39 |         166.45 |         2684.37 |         109.84 |         330.42 | 101 files, 783.23 KiB (inc 93/94 (0.9894), hit 94/94 (1)) |

## Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)

| Target                                    | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                               |
| ----------------------------------------- | --------: | -------------: | --------------: | -------------: | -------------: | --------------------------------------------------------- |
| MoonBit (wasm --release)                  |    235.16 |          58.58 |           85.76 |          21.61 |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)              |
| MoonBit (wasm-gc --release)               |    223.63 |           57.3 |           81.19 |          21.86 |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)              |
| Tsukuyomi (wasm-jspi --emit-js --release) |   2664.27 |         171.17 |         2638.36 |          88.25 |          86.06 | 101 files, 112.31 KiB (inc 93/94 (0.9894), hit 94/94 (1)) |

DAG parity verified: `--leaf-salt 0` = `888820047737`, `--leaf-salt 1` = `652584373618`.
