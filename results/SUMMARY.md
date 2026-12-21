# Benchmark Summary (`tsukuyomi-benchmarks`)

- Generated: `2026-12-21T03:32:20.458Z`
- Iterations: `5` (warmup: `1`)
- Host: `darwin arm64 27.2.0` — Apple M1 Pro (10 cores)
- Node (ALL JS/Wasm): `v26.15.1`
- Rust: `rustc 1.97.1 (8bab26f4f 2026-07-14)`
- Go: `go version go1.26.10 darwin/arm64`
- GHC: `The Glorious Glasgow Haskell Compilation System, version 9.10.3`
- MoonBit: `moon 0.1.20261012 (748b63c 2026-10-12) ~/.moon/bin/moon`
- Tsukuyomi CLI: `tky 0.2.0`
- Binaryen wasm-opt: `wasm-opt version 129`
- Tsukuyomi commit: `20f69a205b5eb6a4bbd3bf6ce651b5372adf3bae`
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
| Tsukuyomi (native C11 --release)            |         231.39 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native Cranelift)                |         230.09 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm-jspi --release, Node)       |           58.1 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |           58.1 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |

## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)

| Target                                      |                            `w1_pure_cpu` |                          `w2_adt_memory` |                         `w3_buffer_scan` |                  `w4_effect_concurrency` |
| ------------------------------------------- | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: |
| Rust (native --release)                     |   140.49 / 139.85 / 144.44 ms (1.86 MiB) |     23.79 / 23.41 / 24.08 ms (26.45 MiB) |      12.95 / 12.62 / 13.85 ms (9.52 MiB) |         6.14 / 5.79 / 6.22 ms (3.03 MiB) |
| Go (native -trimpath -ldflags="-s -w")      |   152.41 / 149.81 / 153.68 ms (4.45 MiB) |      17.31 / 17.2 / 17.44 ms (15.58 MiB) |       14.1 / 13.9 / 14.43 ms (12.75 MiB) |         5.12 / 5.09 / 5.29 ms (4.75 MiB) |
| Haskell (GHC -O2)                           |  245.88 / 235.62 / 250.46 ms (57.06 MiB) |     37.64 / 36.52 / 38.89 ms (71.16 MiB) |     24.46 / 24.06 / 38.13 ms (66.05 MiB) |     24.49 / 23.86 / 24.62 ms (57.23 MiB) |
| MoonBit (native --release)                  |    138.86 / 138.2 / 142.43 ms (2.09 MiB) |     13.92 / 13.74 / 14.16 ms (14.25 MiB) |      11.27 / 11.08 / 11.38 ms (9.72 MiB) |         4.61 / 4.41 / 4.74 ms (2.13 MiB) |
| MoonBit (wasm --release, Node)              |  176.66 / 176.09 / 178.68 ms (75.98 MiB) |     80.92 / 79.85 / 83.64 ms (88.55 MiB) |     80.58 / 78.69 / 81.52 ms (83.58 MiB) |      56.51 / 55.99 / 57.78 ms (73.2 MiB) |
| MoonBit (wasm-gc --release, Node)           |   178.3 / 177.28 / 185.03 ms (75.67 MiB) |    72.88 / 72.44 / 73.93 ms (107.09 MiB) |        67.79 / 66.76 / 71.57 ms (84 MiB) |        55.84 / 55.11 / 56.21 ms (73 MiB) |
| MoonBit (js --release, Node)                |  806.28 / 804.12 / 817.03 ms (81.28 MiB) | 100.42 / 100.06 / 102.57 ms (149.55 MiB) | 155.74 / 154.26 / 157.01 ms (196.23 MiB) |     63.01 / 62.52 / 63.83 ms (74.88 MiB) |
| TypeScript (plain, Node)                    |   440.88 / 436.85 / 454.85 ms (59.7 MiB) |    77.27 / 75.13 / 78.06 ms (137.66 MiB) |  103.46 / 102.93 / 104.37 ms (67.67 MiB) |      36.42 / 35.9 / 36.82 ms (55.47 MiB) |
| TypeScript (effect@4.1.5, Node)             |  540.7 / 536.65 / 543.68 ms (113.22 MiB) |  171.37 / 166.2 / 172.71 ms (160.59 MiB) |  203.42 / 201.6 / 205.27 ms (104.19 MiB) |  142.61 / 141.52 / 146.14 ms (95.25 MiB) |
| Tsukuyomi (native C11 --release)            |   170.72 / 170.38 / 173.16 ms (2.14 MiB) |     29.75 / 28.72 / 30.51 ms (39.09 MiB) |     15.41 / 15.08 / 15.96 ms (17.44 MiB) |          5.86 / 5.71 / 6.29 ms (3.5 MiB) |
| Tsukuyomi (native Cranelift)                |    305.4 / 304.86 / 307.36 ms (2.16 MiB) |     34.66 / 34.38 / 34.72 ms (39.09 MiB) |     17.61 / 17.23 / 17.89 ms (17.44 MiB) |          5.59 / 5.37 / 5.81 ms (3.5 MiB) |
| Tsukuyomi (wasm-jspi --release, Node)       |   306.5 / 305.41 / 307.97 ms (58.33 MiB) |     63.95 / 63.26 / 66.23 ms (89.31 MiB) |     55.82 / 53.73 / 57.09 ms (73.72 MiB) |      41.74 / 40.97 / 42.68 ms (59.3 MiB) |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) | 434.99 / 429.98 / 442.52 ms (108.83 MiB) | 187.29 / 186.11 / 192.49 ms (139.67 MiB) |    275.59 / 268.57 / 280 ms (235.41 MiB) | 166.64 / 163.91 / 168.17 ms (111.58 MiB) |

## Speedup & Comparison Ratios (Median ms)

Values show `Nx faster (subject/baseline)` when Tsukuyomi is faster, or `Nx slower (subject/baseline)` otherwise.

| Comparison                          |        `w1_pure_cpu` |      `w2_adt_memory` |      `w3_buffer_scan` | `w4_effect_concurrency` |
| ----------------------------------- | -------------------: | -------------------: | --------------------: | ----------------------: |
| tsukuyomi-native-c vs `ts-plain`    | 2.58x faster (0.39x) | 2.60x faster (0.39x) |  6.71x faster (0.15x) |    6.22x faster (0.16x) |
| tsukuyomi-native-c vs `ts-effect`   | 3.17x faster (0.32x) | 5.76x faster (0.17x) | 13.20x faster (0.08x) |   24.34x faster (0.04x) |
| tsukuyomi-native-c vs `go-native`   | 1.12x slower (1.12x) | 1.72x slower (1.72x) |  1.09x slower (1.09x) |    1.14x slower (1.14x) |
| tsukuyomi-native-c vs `rust-native` | 1.22x slower (1.22x) | 1.25x slower (1.25x) |  1.19x slower (1.19x) |    1.05x faster (0.95x) |
| tsukuyomi-wasm vs `ts-plain`        | 1.44x faster (0.70x) | 1.21x faster (0.83x) |  1.85x faster (0.54x) |    1.15x slower (1.15x) |
| tsukuyomi-wasm vs `ts-effect`       | 1.76x faster (0.57x) | 2.68x faster (0.37x) |  3.64x faster (0.27x) |    3.42x faster (0.29x) |
| tsukuyomi-wasm vs `go-native`       | 2.01x slower (2.01x) | 3.69x slower (3.69x) |  3.96x slower (3.96x) |    8.15x slower (8.15x) |
| tsukuyomi-wasm vs `rust-native`     | 2.18x slower (2.18x) | 2.69x slower (2.69x) |  4.31x slower (4.31x) |    6.80x slower (6.80x) |

## Compiler Benchmarks — 12-Package DAG (Native vs Native)

| Target                           | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) |  Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                                                                      |
| -------------------------------- | --------: | -------------: | --------------: | -------------: | -----------------: | -------------: | -------------------------------------------------------------------------------- |
| MoonBit (native --release)       |    637.91 |          80.59 |          462.98 |          71.76 |                n/a |         324.66 | 35 files, 1182.17 KiB (hit_rate: unsupported)                                    |
| Tsukuyomi (native Cranelift dev) |    548.68 |          40.86 |           77.01 |          18.66 | 66.09 (0 compiled) |         331.87 | 48 files, 896.19 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (native C11 dev)       |    612.42 |          42.69 |          110.74 |          18.03 | 64.48 (0 compiled) |         307.07 | 47 files, 503.7 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled))  |
| Tsukuyomi (native C11 --release) |    678.95 |          57.53 |          129.16 |          18.18 | 64.55 (0 compiled) |         271.38 | 47 files, 417.48 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |

## Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)

| Target                                    | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) |   Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                                                                      |
| ----------------------------------------- | --------: | -------------: | --------------: | -------------: | ------------------: | -------------: | -------------------------------------------------------------------------------- |
| MoonBit (wasm --release)                  |    211.31 |          58.56 |           81.37 |          20.53 |                 n/a |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)                                     |
| MoonBit (wasm-gc --release)               |    207.56 |          57.28 |           75.83 |          20.73 |                 n/a |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)                                     |
| Tsukuyomi (wasm-jspi dev)                 |    437.63 |          20.92 |           42.68 |          17.32 |  39.46 (0 compiled) |         131.05 | 47 files, 227.43 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (wasm-jspi --emit-js --release) |    550.76 |          23.25 |          160.28 |          18.02 | 150.29 (0 compiled) |          81.68 | 47 files, 178.18 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |

## Compiler Phase Breakdown (`timingsMs`, median run)

| Target                                    | Phase        | `discover_cache` | `frontend` | `mir_opt` | `codegen_emit` | `wasm_opt` | `link` | `total` | Packages           |
| ----------------------------------------- | ------------ | ---------------: | ---------: | --------: | -------------: | ---------: | -----: | ------: | ------------------ |
| Tsukuyomi (native Cranelift dev)          | Cold         |              413 |         21 |        29 |             27 |          0 |     47 |     540 | 0/12 (12 compiled) |
| Tsukuyomi (native Cranelift dev)          | 1-Leaf Inc   |                9 |          3 |         2 |              7 |          0 |     45 |      66 | 11/12 (1 compiled) |
| Tsukuyomi (native Cranelift dev)          | Cache Hit    |                9 |          0 |         0 |              0 |          0 |      0 |       9 | 12/12 (0 compiled) |
| Tsukuyomi (native Cranelift dev)          | Cross-WT Hit |                9 |          2 |         0 |              0 |          0 |     46 |      57 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 dev)                | Cold         |              366 |         20 |        29 |             10 |          0 |    176 |     604 | 0/12 (12 compiled) |
| Tsukuyomi (native C11 dev)                | 1-Leaf Inc   |                9 |          3 |         2 |              1 |          0 |     87 |     102 | 11/12 (1 compiled) |
| Tsukuyomi (native C11 dev)                | Cache Hit    |                9 |          0 |         0 |              0 |          0 |      0 |       9 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 dev)                | Cross-WT Hit |               10 |          1 |         0 |              0 |          0 |     45 |      56 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 --release)          | Cold         |              364 |         20 |        29 |             10 |          0 |    244 |     670 | 0/12 (12 compiled) |
| Tsukuyomi (native C11 --release)          | 1-Leaf Inc   |                9 |          3 |         2 |              1 |          0 |    105 |     120 | 11/12 (1 compiled) |
| Tsukuyomi (native C11 --release)          | Cache Hit    |               10 |          0 |         0 |              0 |          0 |      0 |      10 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 --release)          | Cross-WT Hit |                9 |          2 |         0 |              0 |          0 |     44 |      55 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cold         |              362 |         20 |        34 |             10 |          0 |      0 |     428 | 0/12 (12 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | 1-Leaf Inc   |                9 |          2 |        12 |             10 |          0 |      0 |      34 | 11/12 (1 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cache Hit    |                9 |          0 |         0 |              0 |          0 |      0 |       9 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cross-WT Hit |                9 |          1 |        10 |             10 |          0 |      0 |      31 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cold         |              363 |         20 |        35 |              9 |        111 |      0 |     541 | 0/12 (12 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | 1-Leaf Inc   |                9 |          2 |        12 |             10 |        117 |      0 |     151 | 11/12 (1 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cache Hit    |                9 |          0 |         0 |              0 |          0 |      0 |       9 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cross-WT Hit |                9 |          2 |         9 |              9 |        111 |      0 |     141 | 12/12 (0 compiled) |

DAG parity verified: `--leaf-salt 0` = `888820047737`, `--leaf-salt 1` = `652584373618`.
