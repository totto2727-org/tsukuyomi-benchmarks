# Benchmark Summary (`tsukuyomi-benchmarks`)

- Generated: `2026-12-20T12:45:40.381Z`
- Iterations: `1` (warmup: `0`)
- Host: `darwin arm64 27.2.0` — Apple M1 Pro (10 cores)
- Node (ALL JS/Wasm): `v26.15.1`
- Rust: `rustc 1.97.1 (8bab26f4f 2026-07-14)`
- MoonBit: `moon 0.1.20261012 (748b63c 2026-10-12) ~/.moon/bin/moon`
- Tsukuyomi commit: `a37251fce709ab9ede8f1a24d79e0dfebd8bafb2`

> **Smoke run notice**: Captured with `--iterations 1` to validate harness operation and checksum parity across all targets. Final multi-iteration timed sweep should be executed on an idle CPU after Tsukuyomi Items 270/271/273/274 complete.

## Checksum Verification (48/48 Passed)

| Target                                      | Artifact (KiB) | `w1_pure_cpu`       | `w2_adt_memory`     | `w3_buffer_scan`    | `w4_effect_concurrency` |
| ------------------------------------------- | -------------: | ------------------- | ------------------- | ------------------- | ----------------------- |
| Rust (native --release)                     |          468.3 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Haskell (GHC 9.10.3 -O2)                    |       12539.76 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (native --release)                  |         302.59 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (wasm --release, Node v26)          |          12.12 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (wasm-gc --release, Node v26)       |           7.51 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| MoonBit (js --release, Node v26)            |          24.42 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| TypeScript (plain, Node v26)                |           5.61 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| TypeScript (effect@4.1.5, Node v26)         |           6.06 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native C11 -O2)                  |         261.19 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native Cranelift)                |         276.95 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm standalone, Node v26)       |          109.2 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |          109.2 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |

## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)

| Target                                      |                              `w1_pure_cpu` |                          `w2_adt_memory` |                         `w3_buffer_scan` |                 `w4_effect_concurrency` |
| ------------------------------------------- | -----------------------------------------: | ---------------------------------------: | ---------------------------------------: | --------------------------------------: |
| Rust (native --release)                     |     148.65 / 148.65 / 148.65 ms (1.84 MiB) |     27.94 / 27.94 / 27.94 ms (26.44 MiB) |       13.69 / 13.69 / 13.69 ms (9.5 MiB) |     11.12 / 11.12 / 11.12 ms (3.02 MiB) |
| Haskell (GHC 9.10.3 -O2)                    |    269.29 / 269.29 / 269.29 ms (57.05 MiB) |     37.06 / 37.06 / 37.06 ms (70.19 MiB) |     36.44 / 36.44 / 36.44 ms (66.05 MiB) |    26.38 / 26.38 / 26.38 ms (57.23 MiB) |
| MoonBit (native --release)                  |     146.18 / 146.18 / 146.18 ms (2.09 MiB) |     15.04 / 15.04 / 15.04 ms (14.25 MiB) |      12.62 / 12.62 / 12.62 ms (9.72 MiB) |        5.61 / 5.61 / 5.61 ms (2.11 MiB) |
| MoonBit (wasm --release, Node v26)          |    186.47 / 186.47 / 186.47 ms (58.16 MiB) |     72.98 / 72.98 / 72.98 ms (70.69 MiB) |        73.3 / 73.3 / 73.3 ms (66.14 MiB) |    51.45 / 51.45 / 51.45 ms (55.45 MiB) |
| MoonBit (wasm-gc --release, Node v26)       |    173.33 / 173.33 / 173.33 ms (57.89 MiB) |      69.64 / 69.64 / 69.64 ms (89.7 MiB) |     58.57 / 58.57 / 58.57 ms (65.86 MiB) |    46.25 / 46.25 / 46.25 ms (55.22 MiB) |
| MoonBit (js --release, Node v26)            |    889.16 / 889.16 / 889.16 ms (62.95 MiB) | 103.84 / 103.84 / 103.84 ms (132.67 MiB) | 162.37 / 162.37 / 162.37 ms (175.52 MiB) |    50.55 / 50.55 / 50.55 ms (56.53 MiB) |
| TypeScript (plain, Node v26)                |     460.72 / 460.72 / 460.72 ms (59.7 MiB) |    94.71 / 94.71 / 94.71 ms (137.64 MiB) |  106.56 / 106.56 / 106.56 ms (67.28 MiB) |       49.8 / 49.8 / 49.8 ms (55.48 MiB) |
| TypeScript (effect@4.1.5, Node v26)         |   650.91 / 650.91 / 650.91 ms (112.58 MiB) | 210.59 / 210.59 / 210.59 ms (159.97 MiB) | 207.49 / 207.49 / 207.49 ms (103.56 MiB) | 165.73 / 165.73 / 165.73 ms (95.47 MiB) |
| Tsukuyomi (native C11 -O2)                  |  3117.62 / 3117.62 / 3117.62 ms (2.13 MiB) |  106.18 / 106.18 / 106.18 ms (45.22 MiB) |  170.55 / 170.55 / 170.55 ms (32.67 MiB) |           6.5 / 6.5 / 6.5 ms (4.22 MiB) |
| Tsukuyomi (native Cranelift)                |  4496.99 / 4496.99 / 4496.99 ms (2.13 MiB) |   118.68 / 118.68 / 118.68 ms (45.2 MiB) |  241.26 / 241.26 / 241.26 ms (32.66 MiB) |         7.19 / 7.19 / 7.19 ms (4.2 MiB) |
| Tsukuyomi (wasm standalone, Node v26)       | 7966.41 / 7966.41 / 7966.41 ms (98.44 MiB) | 362.41 / 362.41 / 362.41 ms (137.63 MiB) | 574.42 / 574.42 / 574.42 ms (125.22 MiB) | 175.64 / 175.64 / 175.64 ms (95.78 MiB) |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) | 7895.28 / 7895.28 / 7895.28 ms (98.55 MiB) | 350.19 / 350.19 / 350.19 ms (136.92 MiB) | 435.16 / 435.16 / 435.16 ms (218.61 MiB) | 178.95 / 178.95 / 178.95 ms (98.39 MiB) |

## Compiler Benchmarks — 12-Package DAG (Native vs Native)

| Target                       | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                    |
| ---------------------------- | --------: | -------------: | --------------: | -------------: | -------------: | ---------------------------------------------- |
| MoonBit (native --release)   |    785.61 |          81.11 |          547.51 |          57.63 |         324.66 | 35 files, 1182.17 KiB (hit_rate: unsupported)  |
| Tsukuyomi (native C11 -O2)   |   1926.08 |         144.41 |         1908.76 |        2032.85 |         442.04 | unsupported (2 files, 837.77 KiB in `_build`)  |
| Tsukuyomi (native Cranelift) |    289.83 |          40.88 |          267.13 |          269.5 |         472.48 | unsupported (3 files, 1099.61 KiB in `_build`) |

## Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)

| Target                         | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats                                   |
| ------------------------------ | --------: | -------------: | --------------: | -------------: | -------------: | --------------------------------------------- |
| MoonBit (wasm --release)       |    273.59 |           58.7 |          103.95 |          31.96 |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)  |
| MoonBit (wasm-gc --release)    |    278.36 |          57.48 |           101.1 |          24.96 |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)  |
| Tsukuyomi (wasm --target wasm) |     89.15 |          12.08 |           74.97 |          97.07 |         219.27 | unsupported (3 files, 234.48 KiB in `_build`) |

DAG parity verified: `--leaf-salt 0` = `888820047737`, `--leaf-salt 1` = `652584373618`.
