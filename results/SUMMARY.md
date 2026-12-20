# Benchmark Summary (`tsukuyomi-benchmarks`)

- Generated: `2026-12-20T20:11:45.945Z`
- Iterations: `5` (warmup: `1`)
- Host: `darwin arm64 27.2.0` — Apple M1 Pro (10 cores)
- Node (ALL JS/Wasm): `v26.15.1`
- Rust: `rustc 1.97.1 (8bab26f4f 2026-07-14)`
- Go: `go version go1.26.10 darwin/arm64`
- GHC: `The Glorious Glasgow Haskell Compilation System, version 9.10.3`
- MoonBit: `moon 0.1.20261012 (748b63c 2026-10-12) ~/.moon/bin/moon`
- Tsukuyomi CLI: `tky 0.2.0`
- Binaryen wasm-opt: `wasm-opt version 129`
- Tsukuyomi commit: `a82c7d75ae82d222cd797f0badc7e3414945503a`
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
| MoonBit (native --release)                  |         302.59 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (wasm --release, Node)              |          12.12 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (wasm-gc --release, Node)           |           7.51 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (js --release, Node)                |          24.42 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| TypeScript (plain, Node)                    |           10.1 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| TypeScript (effect@4.1.5, Node)             |           9.53 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native C11 --release)            |         213.03 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native Cranelift)                |         228.41 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm-jspi --release, Node)       |          80.94 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |          80.94 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |

## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)

| Target                                      |                            `w1_pure_cpu` |                          `w2_adt_memory` |                         `w3_buffer_scan` |                  `w4_effect_concurrency` |
| ------------------------------------------- | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: |
| Rust (native --release)                     |   141.17 / 140.31 / 142.16 ms (1.86 MiB) |     23.96 / 23.75 / 25.32 ms (26.45 MiB) |        12.26 / 12.1 / 12.9 ms (9.52 MiB) |          5.48 / 5.3 / 5.71 ms (3.02 MiB) |
| Go (native -trimpath -ldflags="-s -w")      |   150.26 / 150.08 / 150.78 ms (4.45 MiB) |     18.13 / 17.39 / 18.65 ms (15.56 MiB) |      14.91 / 14.1 / 16.37 ms (12.75 MiB) |         5.61 / 5.25 / 6.07 ms (4.84 MiB) |
| Haskell (GHC -O2)                           |  244.33 / 235.12 / 246.91 ms (57.05 MiB) |      34.8 / 34.62 / 35.06 ms (71.16 MiB) |     34.56 / 33.57 / 36.47 ms (66.06 MiB) |     22.17 / 21.79 / 23.15 ms (57.23 MiB) |
| MoonBit (native --release)                  |   139.82 / 139.49 / 141.58 ms (2.09 MiB) |      14.31 / 14.2 / 14.45 ms (14.25 MiB) |      12.76 / 11.95 / 15.23 ms (9.72 MiB) |         4.82 / 4.56 / 5.42 ms (2.13 MiB) |
| MoonBit (wasm --release, Node)              |    182.06 / 178.85 / 185.7 ms (76.2 MiB) |     80.98 / 80.27 / 81.79 ms (88.56 MiB) |      80.81 / 80.06 / 81.84 ms (83.8 MiB) |     57.08 / 56.72 / 61.31 ms (73.02 MiB) |
| MoonBit (wasm-gc --release, Node)           |  180.91 / 176.82 / 190.23 ms (75.66 MiB) |    72.04 / 70.48 / 73.58 ms (107.47 MiB) |      67.59 / 66.5 / 71.22 ms (83.55 MiB) |      57.15 / 56.41 / 59.94 ms (73.3 MiB) |
| MoonBit (js --release, Node)                |   820.45 / 817.95 / 824.41 ms (81.5 MiB) |  105.14 / 100.12 / 107.1 ms (149.52 MiB) |  162.9 / 162.15 / 169.52 ms (196.25 MiB) |     61.03 / 60.06 / 62.36 ms (74.81 MiB) |
| TypeScript (plain, Node)                    |  438.44 / 438.01 / 442.07 ms (59.67 MiB) |    81.33 / 80.79 / 83.49 ms (139.17 MiB) |   106.7 / 104.47 / 107.25 ms (67.78 MiB) |     39.99 / 38.92 / 42.14 ms (55.59 MiB) |
| TypeScript (effect@4.1.5, Node)             | 545.37 / 541.31 / 550.24 ms (113.39 MiB) | 175.45 / 172.43 / 176.06 ms (160.36 MiB) |  208.61 / 207.78 / 217.5 ms (104.72 MiB) |   146.1 / 144.21 / 148.37 ms (95.59 MiB) |
| Tsukuyomi (native C11 --release)            |   220.19 / 219.48 / 232.24 ms (2.08 MiB) |     44.84 / 43.88 / 46.75 ms (57.48 MiB) |        34.78 / 34.07 / 35 ms (32.66 MiB) |         5.83 / 5.46 / 7.33 ms (3.42 MiB) |
| Tsukuyomi (native Cranelift)                |   347.11 / 346.77 / 357.82 ms (2.08 MiB) |      49.43 / 47.29 / 51.78 ms (57.5 MiB) |      32.13 / 31.1 / 32.54 ms (32.63 MiB) |          5.82 / 5.78 / 5.9 ms (3.44 MiB) |
| Tsukuyomi (wasm-jspi --release, Node)       |   375.25 / 373.4 / 384.63 ms (96.22 MiB) | 183.04 / 179.86 / 184.96 ms (139.31 MiB) | 183.99 / 180.86 / 186.16 ms (126.92 MiB) |     147.63 / 144.74 / 149.23 ms (97 MiB) |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |  556.89 / 551.81 / 561.9 ms (152.91 MiB) | 358.58 / 355.16 / 362.61 ms (195.97 MiB) | 442.86 / 427.51 / 450.15 ms (253.86 MiB) | 323.66 / 322.03 / 329.28 ms (155.69 MiB) |

## Speedup & Comparison Ratios (Median ms)

Values show `Nx faster (subject/baseline)` when Tsukuyomi is faster, or `Nx slower (subject/baseline)` otherwise.

| Comparison                          |        `w1_pure_cpu` |        `w2_adt_memory` |       `w3_buffer_scan` | `w4_effect_concurrency` |
| ----------------------------------- | -------------------: | ---------------------: | ---------------------: | ----------------------: |
| tsukuyomi-native-c vs `ts-plain`    | 1.99x faster (0.50x) |   1.81x faster (0.55x) |   3.07x faster (0.33x) |    6.86x faster (0.15x) |
| tsukuyomi-native-c vs `ts-effect`   | 2.48x faster (0.40x) |   3.91x faster (0.26x) |   6.00x faster (0.17x) |   25.06x faster (0.04x) |
| tsukuyomi-native-c vs `go-native`   | 1.47x slower (1.47x) |   2.47x slower (2.47x) |   2.33x slower (2.33x) |    1.04x slower (1.04x) |
| tsukuyomi-native-c vs `rust-native` | 1.56x slower (1.56x) |   1.87x slower (1.87x) |   2.84x slower (2.84x) |    1.06x slower (1.06x) |
| tsukuyomi-wasm vs `ts-plain`        | 1.17x faster (0.86x) |   2.25x slower (2.25x) |   1.72x slower (1.72x) |    3.69x slower (3.69x) |
| tsukuyomi-wasm vs `ts-effect`       | 1.45x faster (0.69x) |   1.04x slower (1.04x) |   1.13x faster (0.88x) |    1.01x slower (1.01x) |
| tsukuyomi-wasm vs `go-native`       | 2.50x slower (2.50x) | 10.10x slower (10.10x) | 12.34x slower (12.34x) |  26.32x slower (26.32x) |
| tsukuyomi-wasm vs `rust-native`     | 2.66x slower (2.66x) |   7.64x slower (7.64x) | 15.01x slower (15.01x) |  26.94x slower (26.94x) |

## Compiler Benchmarks — 12-Package DAG (Native vs Native)

| Target                           | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                               |
| -------------------------------- | --------: | -------------: | --------------: | -------------: | -------------: | --------------------------------------------------------- |
| MoonBit (native --release)       |    650.04 |          80.14 |          475.98 |          74.61 |         324.66 | 35 files, 1182.17 KiB (hit_rate: unsupported)             |
| Tsukuyomi (native C11 --release) |    3104.4 |         170.55 |         3089.86 |         169.77 |         252.29 | 100 files, 593.91 KiB (inc 93/94 (0.9894), hit 94/94 (1)) |
| Tsukuyomi (native Cranelift)     |   2679.38 |         170.06 |         2673.41 |         168.21 |         314.22 | 101 files, 743.18 KiB (inc 93/94 (0.9894), hit 94/94 (1)) |

## Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)

| Target                                    | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                               |
| ----------------------------------------- | --------: | -------------: | --------------: | -------------: | -------------: | --------------------------------------------------------- |
| MoonBit (wasm --release)                  |    222.17 |          58.56 |           91.06 |          21.92 |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)              |
| MoonBit (wasm-gc --release)               |    223.46 |          57.25 |           80.33 |          21.81 |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)              |
| Tsukuyomi (wasm-jspi --emit-js --release) |   2712.57 |         174.28 |         2721.88 |         170.34 |          85.11 | 101 files, 111.37 KiB (inc 93/94 (0.9894), hit 94/94 (1)) |

DAG parity verified: `--leaf-salt 0` = `888820047737`, `--leaf-salt 1` = `652584373618`.
