# Benchmark Summary (`tsukuyomi-benchmarks`)

- Generated: `2026-12-21T10:38:04.074Z`
- Iterations: `5` (warmup: `1`)
- Host: `darwin arm64 27.2.0` — Apple M1 Pro (10 cores)
- Node (ALL JS/Wasm): `v26.15.1`
- Rust: `rustc 1.97.1 (8bab26f4f 2026-07-14)`
- Go: `go version go1.26.10 darwin/arm64`
- GHC: `The Glorious Glasgow Haskell Compilation System, version 9.10.3`
- MoonBit: `moon 0.1.20261012 (748b63c 2026-10-12) ~/.moon/bin/moon`
- Tsukuyomi CLI: `tky 0.2.0`
- Binaryen wasm-opt: `wasm-opt version 129`
- Tsukuyomi commit: `f73442b1f3c50aab10cb060ba71ca17426f8af44`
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
| Tsukuyomi (native C11 --release)            |         290.02 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native Cranelift)                |         269.85 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm-jspi --release, Node)       |          64.34 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |          64.34 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |

## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)

| Target                                      |                            `w1_pure_cpu` |                          `w2_adt_memory` |                         `w3_buffer_scan` |                  `w4_effect_concurrency` |
| ------------------------------------------- | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: | ---------------------------------------: |
| Rust (native --release)                     |   144.32 / 140.73 / 150.94 ms (1.86 MiB) |     23.79 / 23.58 / 24.29 ms (26.45 MiB) |      12.35 / 12.03 / 12.51 ms (9.52 MiB) |         5.34 / 5.25 / 5.88 ms (3.02 MiB) |
| Go (native -trimpath -ldflags="-s -w")      |   149.42 / 149.14 / 150.21 ms (4.42 MiB) |      17.24 / 17.11 / 17.34 ms (15.5 MiB) |         14.03 / 14 / 14.12 ms (12.7 MiB) |          5.37 / 5.2 / 5.68 ms (4.86 MiB) |
| Haskell (GHC -O2)                           |  243.14 / 235.79 / 250.41 ms (57.05 MiB) |      39.71 / 24.94 / 40.1 ms (71.16 MiB) |     34.73 / 24.28 / 38.48 ms (66.06 MiB) |     24.28 / 19.64 / 24.85 ms (57.23 MiB) |
| MoonBit (native --release)                  |   143.01 / 138.35 / 143.21 ms (2.09 MiB) |         14.7 / 14.18 / 15 ms (14.25 MiB) |      11.22 / 11.04 / 12.16 ms (9.72 MiB) |         4.42 / 4.35 / 4.61 ms (2.13 MiB) |
| MoonBit (wasm --release, Node)              |   176.97 / 176.12 / 183.67 ms (75.7 MiB) |     80.33 / 79.56 / 82.24 ms (88.27 MiB) |     80.27 / 79.27 / 81.76 ms (83.81 MiB) |     56.36 / 55.62 / 57.36 ms (72.98 MiB) |
| MoonBit (wasm-gc --release, Node)           |    176.8 / 175.36 / 177.46 ms (75.7 MiB) |     73.48 / 71.84 / 73.88 ms (107.5 MiB) |     67.35 / 65.91 / 68.27 ms (84.06 MiB) |     57.33 / 55.41 / 57.45 ms (73.17 MiB) |
| MoonBit (js --release, Node)                |   807.9 / 802.17 / 824.69 ms (81.36 MiB) | 101.18 / 100.73 / 102.95 ms (149.92 MiB) | 156.23 / 154.44 / 160.24 ms (195.89 MiB) |     62.18 / 60.03 / 64.27 ms (75.11 MiB) |
| TypeScript (plain, Node)                    |  436.55 / 435.87 / 446.93 ms (59.69 MiB) |    77.08 / 76.74 / 84.08 ms (138.14 MiB) |   104.69 / 103.78 / 105.1 ms (67.73 MiB) |      36.71 / 35.75 / 39.26 ms (55.5 MiB) |
| TypeScript (effect@4.1.5, Node)             | 538.57 / 538.02 / 540.74 ms (113.36 MiB) | 172.28 / 169.25 / 174.92 ms (160.45 MiB) |  205.14 / 202.25 / 205.9 ms (104.05 MiB) |   143.1 / 141.66 / 149.87 ms (95.52 MiB) |
| Tsukuyomi (native C11 --release)            |   172.09 / 170.42 / 179.09 ms (2.16 MiB) |     29.65 / 29.53 / 30.64 ms (39.13 MiB) |     15.18 / 14.78 / 15.37 ms (17.44 MiB) |           5.74 / 5.5 / 6.29 ms (3.5 MiB) |
| Tsukuyomi (native Cranelift)                |   306.11 / 305.83 / 307.68 ms (2.16 MiB) |     35.78 / 35.59 / 37.45 ms (39.11 MiB) |     17.64 / 17.53 / 18.03 ms (17.42 MiB) |           5.45 / 5.3 / 5.74 ms (3.5 MiB) |
| Tsukuyomi (wasm-jspi --release, Node)       |  255.93 / 252.82 / 259.11 ms (58.56 MiB) |     65.57 / 63.37 / 67.33 ms (89.47 MiB) |     52.49 / 51.95 / 54.38 ms (73.84 MiB) |      40.82 / 39.61 / 43.71 ms (59.5 MiB) |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) | 375.67 / 371.91 / 378.02 ms (108.83 MiB) | 186.49 / 186.13 / 189.61 ms (138.73 MiB) | 276.16 / 270.63 / 279.26 ms (235.63 MiB) | 164.27 / 162.31 / 166.14 ms (112.22 MiB) |

## Speedup & Comparison Ratios (Median ms)

Values show `Nx faster (subject/baseline)` when Tsukuyomi is faster, or `Nx slower (subject/baseline)` otherwise.

| Comparison                          |        `w1_pure_cpu` |      `w2_adt_memory` |      `w3_buffer_scan` | `w4_effect_concurrency` |
| ----------------------------------- | -------------------: | -------------------: | --------------------: | ----------------------: |
| tsukuyomi-native-c vs `ts-plain`    | 2.54x faster (0.39x) | 2.60x faster (0.38x) |  6.90x faster (0.14x) |    6.40x faster (0.16x) |
| tsukuyomi-native-c vs `ts-effect`   | 3.13x faster (0.32x) | 5.81x faster (0.17x) | 13.51x faster (0.07x) |   24.93x faster (0.04x) |
| tsukuyomi-native-c vs `go-native`   | 1.15x slower (1.15x) | 1.72x slower (1.72x) |  1.08x slower (1.08x) |    1.07x slower (1.07x) |
| tsukuyomi-native-c vs `rust-native` | 1.19x slower (1.19x) | 1.25x slower (1.25x) |  1.23x slower (1.23x) |    1.07x slower (1.07x) |
| tsukuyomi-wasm vs `ts-plain`        | 1.71x faster (0.59x) | 1.18x faster (0.85x) |  1.99x faster (0.50x) |    1.11x slower (1.11x) |
| tsukuyomi-wasm vs `ts-effect`       | 2.10x faster (0.48x) | 2.63x faster (0.38x) |  3.91x faster (0.26x) |    3.51x faster (0.29x) |
| tsukuyomi-wasm vs `go-native`       | 1.71x slower (1.71x) | 3.80x slower (3.80x) |  3.74x slower (3.74x) |    7.60x slower (7.60x) |
| tsukuyomi-wasm vs `rust-native`     | 1.77x slower (1.77x) | 2.76x slower (2.76x) |  4.25x slower (4.25x) |    7.64x slower (7.64x) |

## Compiler Benchmarks — 12-Package DAG (Native vs Native)

| Target                           | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) |  Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                                                                      |
| -------------------------------- | --------: | -------------: | --------------: | -------------: | -----------------: | -------------: | -------------------------------------------------------------------------------- |
| MoonBit (native --release)       |    640.41 |          80.88 |          462.03 |          75.28 |                n/a |         324.66 | 35 files, 1182.17 KiB (hit_rate: unsupported)                                    |
| Tsukuyomi (native Cranelift dev) |    587.92 |          40.97 |           82.85 |          23.87 | 70.04 (0 compiled) |         353.98 | 49 files, 940.55 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (native C11 dev)       |    652.58 |          42.77 |          117.09 |           22.6 | 69.91 (0 compiled) |         329.16 | 47 files, 525.87 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (native C11 --release) |   1613.68 |         115.02 |           139.2 |          23.54 | 70.77 (0 compiled) |          295.6 | 50 files, 685.46 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |

## Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)

| Target                                    | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) |  Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                                                                      |
| ----------------------------------------- | --------: | -------------: | --------------: | -------------: | -----------------: | -------------: | -------------------------------------------------------------------------------- |
| MoonBit (wasm --release)                  |    214.61 |          58.56 |           82.87 |          21.03 |                n/a |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)                                     |
| MoonBit (wasm-gc --release)               |    209.81 |          57.28 |           78.93 |          21.32 |                n/a |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)                                     |
| Tsukuyomi (wasm-jspi dev)                 |    510.07 |          23.31 |           81.96 |          16.05 | 79.68 (0 compiled) |         132.31 | 47 files, 228.78 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (wasm-jspi --emit-js --release) |    625.03 |           23.3 |           192.4 |          15.79 |   190 (0 compiled) |          85.81 | 47 files, 182.41 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |

## Compiler Phase Breakdown (`timingsMs`, median run)

| Target                                    | Phase        | `discover_cache` | `frontend` | `mir_opt` | `codegen_emit` | `wasm_opt` | `link` | `total` | Packages           |
| ----------------------------------------- | ------------ | ---------------: | ---------: | --------: | -------------: | ---------: | -----: | ------: | ------------------ |
| Tsukuyomi (native Cranelift dev)          | Cold         |              449 |         23 |        31 |             27 |          0 |     47 |     579 | 0/12 (12 compiled) |
| Tsukuyomi (native Cranelift dev)          | 1-Leaf Inc   |               15 |          3 |         2 |              7 |          0 |     46 |      74 | 11/12 (1 compiled) |
| Tsukuyomi (native Cranelift dev)          | Cache Hit    |               15 |          0 |         0 |              0 |          0 |      0 |      15 | 12/12 (0 compiled) |
| Tsukuyomi (native Cranelift dev)          | Cross-WT Hit |               13 |          2 |         0 |              0 |          0 |     45 |      61 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 dev)                | Cold         |              398 |         24 |        31 |              9 |          0 |    179 |     644 | 0/12 (12 compiled) |
| Tsukuyomi (native C11 dev)                | 1-Leaf Inc   |               14 |          3 |         2 |              1 |          0 |     88 |     108 | 11/12 (1 compiled) |
| Tsukuyomi (native C11 dev)                | Cache Hit    |               14 |          0 |         0 |              0 |          0 |      0 |      14 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 dev)                | Cross-WT Hit |               14 |          1 |         0 |              0 |          0 |     44 |      60 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 --release)          | Cold         |             1295 |         23 |        31 |              9 |          0 |    244 |    1605 | 0/12 (12 compiled) |
| Tsukuyomi (native C11 --release)          | 1-Leaf Inc   |               14 |          3 |         2 |              1 |          0 |    109 |     130 | 11/12 (1 compiled) |
| Tsukuyomi (native C11 --release)          | Cache Hit    |               14 |          0 |         0 |              0 |          0 |      0 |      14 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 --release)          | Cross-WT Hit |               13 |          2 |         0 |              0 |          0 |     46 |      62 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cold         |              389 |         24 |        35 |             50 |          0 |      0 |     501 | 0/12 (12 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | 1-Leaf Inc   |                7 |          3 |        12 |             50 |          0 |      0 |      73 | 11/12 (1 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cache Hit    |                8 |          0 |         0 |              0 |          0 |      0 |       8 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cross-WT Hit |                8 |          1 |        11 |             50 |          0 |      0 |      71 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cold         |              388 |         23 |        35 |             51 |        117 |      0 |     616 | 0/12 (12 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | 1-Leaf Inc   |                7 |          4 |        12 |             50 |        109 |      0 |     183 | 11/12 (1 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cache Hit    |                7 |          0 |         0 |              0 |          0 |      0 |       7 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cross-WT Hit |                8 |          1 |        10 |             51 |        110 |      0 |     181 | 12/12 (0 compiled) |

DAG parity verified: `--leaf-salt 0` = `888820047737`, `--leaf-salt 1` = `652584373618`.

## Suite 1 — UI / App Comparison: `longbridge/nsh` (tag v0.6.0 @ `55416375`) vs Tsukuyomi Pokédex

Identical deterministic 151-item Gen-1 PokéAPI JSON dataset (`pokedex_bench/data/pokedex_151.json`), checksum `6328830141` verified across all targets with 0 Perceus RC leaks.

![Pokédex UI Comparison](./charts/nsh-vs-tsukuyomi-pokedex.svg)

| Target                                  | Init/SSR (ms) | Search Filter (ms / ops/s) | Type Filter (ms / ops/s) | Detail Switch (ms / ops/s) | Artifact (KiB) | Peak RSS (MiB) |  Dev Cold / Inc / Hit (ms) | Release Cold / Inc / Hit (ms) |
| --------------------------------------- | ------------: | -------------------------: | -----------------------: | -------------------------: | -------------: | -------------: | -------------------------: | ----------------------------: |
| Tsukuyomi Pokédex (C11 --release)       |           1.3 |             0.09 (11111/s) |            0.17 (5882/s) |             0.02 (50000/s) |        4348.27 |           5.81 |  2148.46 / 1015.69 / 98.12 |   12568.22 / 10107.08 / 97.43 |
| Tsukuyomi Pokédex (Wasm JSPI --release) |          2.45 |              0.18 (5556/s) |            0.28 (3571/s) |             0.03 (33333/s) |         457.59 |         189.25 |   1639.67 / 720.56 / 91.07 |      2508.03 / 1601.44 / 92.4 |
| longbridge/nsh v0.6.0 (Rust --release)  |          4.38 |              0.48 (2083/s) |            0.55 (1818/s) |              0.25 (4000/s) |       18766.17 |          15.84 | 38638.81 / 692.51 / 172.12 |   74626.77 / 1335.82 / 176.05 |

## Suite 2 — Bidirectional HTTP Networking Benchmarks (`127.0.0.1`, Keep-Alive, `c = 1, 8, 32, 128`, `HTTP/1.1` & `HTTPS/H2`)

Strict ephemeral local CA verification (`SSL_CERT_FILE` / `NODE_EXTRA_CA_CERTS`) enabled for all HTTPS/HTTP/2 runs; 5 measured iterations + 1 warmup per point; 0% error rate & 100% JSON checksum integrity verified.

![HTTP Server Concurrency Scaling](./charts/http-server-concurrency-scaling.svg)

![HTTP Client Concurrency Scaling](./charts/http-client-h1-h2-concurrency-scaling.svg)

### 2A. HTTP Server (`std/http_server` vs Rust `hyper` vs Go `net/http` vs Node vs Effect)

| Target                            | Proto    | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Errors | Verified      |
| --------------------------------- | -------- | --: | -----------------: | -------------------------: | -------------: | -----: | ------------- |
| Tsukuyomi (std/http_server)       | HTTP/1.1 |   1 |           11478.99 |          0.08 / 0.1 / 0.13 |            5.3 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTP/1.1 |   8 |           41572.24 |          0.18 / 0.26 / 0.5 |           5.75 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTP/1.1 |  32 |           59875.61 |         0.48 / 0.79 / 1.14 |           6.84 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTP/1.1 | 128 |           66097.27 |           1.7 / 3.4 / 3.61 |             10 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTPS/H2 |   1 |            9423.06 |          0.1 / 0.12 / 0.15 |           7.83 |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_server)       | HTTPS/H2 |   8 |           30890.15 |         0.22 / 0.32 / 2.05 |           8.58 |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_server)       | HTTPS/H2 |  32 |           37867.37 |            0.63 / 1.04 / 6 |           9.73 |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_server)       | HTTPS/H2 | 128 |           29870.32 |        2.2 / 25.02 / 26.28 |          12.52 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTP/1.1 |   1 |           22588.32 |         0.04 / 0.05 / 0.07 |           3.66 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTP/1.1 |   8 |           60671.17 |          0.12 / 0.19 / 0.4 |           4.05 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTP/1.1 |  32 |           73735.89 |             0.4 / 0.55 / 1 |              5 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTP/1.1 | 128 |           67782.37 |         1.56 / 3.23 / 3.74 |           8.47 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTPS/H2 |   1 |           14660.68 |          0.06 / 0.08 / 0.1 |           5.06 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTPS/H2 |   8 |           38038.18 |         0.16 / 0.26 / 2.33 |           5.98 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTPS/H2 |  32 |           38999.66 |         0.54 / 0.91 / 7.57 |           6.88 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTPS/H2 | 128 |           29986.04 |       2.05 / 26.41 / 27.42 |            9.2 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTP/1.1 |   1 |           17070.28 |          0.05 / 0.08 / 0.1 |          15.41 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTP/1.1 |   8 |           51550.45 |         0.14 / 0.24 / 0.44 |          18.05 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTP/1.1 |  32 |            60729.2 |         0.48 / 0.72 / 1.22 |          19.27 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTP/1.1 | 128 |           59729.26 |         1.84 / 3.82 / 4.37 |          21.09 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTPS/H2 |   1 |           10592.34 |         0.08 / 0.11 / 0.15 |           17.8 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTPS/H2 |   8 |           29559.26 |          0.2 / 0.33 / 2.27 |          20.73 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTPS/H2 |  32 |           30534.78 |         0.72 / 1.27 / 7.69 |          22.39 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTPS/H2 | 128 |           24809.52 |       2.55 / 30.54 / 32.33 |          24.28 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTP/1.1 |   1 |           14855.68 |         0.06 / 0.09 / 0.16 |          96.16 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTP/1.1 |   8 |           44713.41 |          0.16 / 0.26 / 0.5 |          99.52 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTP/1.1 |  32 |           50741.46 |         0.51 / 1.08 / 2.68 |         102.05 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTP/1.1 | 128 |           56008.44 |        1.38 / 3.74 / 22.56 |         113.25 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTPS/H2 |   1 |           11821.45 |         0.07 / 0.11 / 0.18 |          101.5 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTPS/H2 |   8 |           36086.79 |          0.17 / 0.26 / 2.7 |         114.47 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTPS/H2 |  32 |           37728.55 |         0.54 / 1.45 / 6.73 |         140.77 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTPS/H2 | 128 |           35021.35 |       2.21 / 15.27 / 16.22 |         177.13 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTP/1.1 |   1 |           15029.91 |         0.06 / 0.09 / 0.15 |         166.05 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTP/1.1 |   8 |           37127.28 |         0.19 / 0.35 / 0.59 |         184.67 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTP/1.1 |  32 |           41665.65 |          0.66 / 1.37 / 4.3 |         185.69 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTP/1.1 | 128 |           43745.73 |         1.4 / 3.64 / 34.58 |         190.59 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTPS/H2 |   1 |            7351.73 |         0.09 / 0.12 / 0.19 |         179.36 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTPS/H2 |   8 |           24165.05 |         0.21 / 0.32 / 2.67 |         196.95 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTPS/H2 |  32 |           27436.13 |          0.58 / 1.8 / 5.83 |         214.58 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTPS/H2 | 128 |           20979.36 |       2.53 / 21.42 / 22.07 |         230.16 |     0% | OK (HTTP/2)   |

### 2B. HTTP Client (`std/http_tls` `rustls` vs Rust `reqwest` vs Go `net/http` vs Node vs Effect)

| Target                          | Proto    | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Conns (Reuse) | Errors | Verified      |
| ------------------------------- | -------- | --: | -----------------: | -------------------------: | -------------: | ------------: | -----: | ------------- |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 |   1 |              11363 |                  0 / 1 / 1 |           5.39 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 |   8 |              40000 |                  0 / 1 / 1 |           6.67 |    16 (37.5x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 |  32 |              47619 |                  0 / 2 / 2 |           7.97 |      20 (50x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 | 128 |              50000 |                  0 / 7 / 7 |             12 |      20 (80x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 |   1 |               5000 |                  0 / 1 / 1 |           7.63 |      1 (250x) |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 |   8 |              13333 |                 0 / 1 / 28 |           9.09 |       8 (75x) |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 |  32 |              18867 |                  0 / 2 / 3 |          10.53 |     10 (100x) |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 | 128 |              24615 |                  0 / 9 / 9 |          14.39 |     10 (160x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTP/1.1 |   1 |           22272.71 |         0.04 / 0.05 / 0.07 |            4.7 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTP/1.1 |   8 |           61099.54 |         0.12 / 0.19 / 0.45 |           5.38 |       8 (75x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTP/1.1 |  32 |            72969.4 |          0.4 / 0.54 / 1.06 |            6.7 |   32 (31.25x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTP/1.1 | 128 |           71132.71 |         1.54 / 3.42 / 3.69 |          11.33 |   128 (12.5x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTPS/H2 |   1 |           14723.82 |         0.06 / 0.07 / 0.13 |            5.8 |      1 (250x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTPS/H2 |   8 |           37076.04 |         0.17 / 0.26 / 2.35 |           6.55 |       8 (75x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTPS/H2 |  32 |           36174.98 |         0.58 / 1.04 / 7.86 |           7.64 |   32 (31.25x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTPS/H2 | 128 |           28250.75 |       2.05 / 26.22 / 27.63 |          11.03 |   128 (12.5x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTP/1.1 |   1 |           18952.91 |         0.04 / 0.06 / 0.08 |          12.83 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTP/1.1 |   8 |           36801.16 |         0.17 / 0.35 / 0.92 |          16.47 |       8 (75x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTP/1.1 |  32 |           65013.69 |         0.43 / 0.86 / 1.47 |          18.44 |   37 (27.03x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTP/1.1 | 128 |           63131.21 |          1.6 / 4.14 / 6.33 |          23.77 |    186 (8.6x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTPS/H2 |   1 |           13285.06 |          0.06 / 0.08 / 0.1 |          14.81 |      1 (250x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTPS/H2 |   8 |           35460.47 |         0.12 / 0.23 / 4.27 |          20.31 |       8 (75x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTPS/H2 |  32 |           36022.51 |         0.33 / 1.07 / 9.93 |          22.23 |   32 (31.25x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTPS/H2 | 128 |           27177.97 |        2.03 / 27.71 / 28.3 |          32.53 |   128 (12.5x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTP/1.1 |   1 |            3086.06 |         0.21 / 0.47 / 1.32 |         143.39 |      2 (125x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTP/1.1 |   8 |             6344.6 |         0.88 / 2.28 / 8.78 |         171.41 |      15 (40x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTP/1.1 |  32 |            8326.31 |        2.87 / 6.67 / 15.27 |         185.58 |   56 (17.86x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTP/1.1 | 128 |            9236.52 |       9.32 / 29.91 / 38.46 |         214.41 |   255 (6.27x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTPS/H2 |   1 |            5089.36 |         0.13 / 0.24 / 0.33 |         118.34 |      1 (250x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTPS/H2 |   8 |           15904.54 |         0.32 / 0.74 / 7.51 |         133.16 |      1 (600x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTPS/H2 |  32 |           23153.17 |          0.94 / 2.09 / 9.5 |         140.13 |     1 (1000x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTPS/H2 | 128 |           29645.46 |       3.23 / 11.44 / 13.25 |         149.58 |     1 (1600x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTP/1.1 |   1 |            2412.19 |         0.29 / 0.56 / 1.47 |         172.63 |      2 (125x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTP/1.1 |   8 |            4430.14 |          1.4 / 2.8 / 10.19 |         223.55 |      15 (40x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTP/1.1 |  32 |            5620.94 |        4.78 / 8.96 / 18.78 |         234.75 |   55 (18.18x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTP/1.1 | 128 |            6385.84 |       15.78 / 39.2 / 49.21 |         237.11 |   255 (6.27x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTPS/H2 |   1 |             5325.6 |         0.13 / 0.22 / 0.31 |         155.47 |      1 (250x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTPS/H2 |   8 |           15547.55 |         0.33 / 0.68 / 7.15 |         170.88 |      1 (600x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTPS/H2 |  32 |           23388.92 |         0.93 / 2.12 / 8.54 |         170.09 |     1 (1000x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTPS/H2 | 128 |           29117.36 |       3.08 / 11.56 / 13.42 |         175.27 |     1 (1600x) |     0% | OK (HTTP/2)   |

## Suite 3A — Real-World HTTP + JSON + Routing App Compilation Speed

![Real-World App Compilation Speed](./charts/realworld-app-compile.svg)

| Target                                    | Profile | Cold (ms) | 1-Leaf Inc (ms) | Cache Hit (ms) | Cold Peak RSS (MiB) | Artifact (KiB) | Verified |
| ----------------------------------------- | ------- | --------: | --------------: | -------------: | ------------------: | -------------: | -------- |
| Tsukuyomi HTTP Server (Cranelift dev)     | dev     |   1404.38 |           965.3 |          80.93 |               85.95 |        9302.56 | OK       |
| Tsukuyomi HTTP Server (C11 --release)     | release |   7660.76 |          6340.5 |          80.86 |              185.27 |        9255.63 | OK       |
| MoonBit HTTP/JSON App (native --release)  | release |    519.99 |             342 |          43.45 |               73.75 |          302.2 | OK       |
| MoonBit HTTP/JSON App (wasm-gc --release) | release |     74.28 |           69.54 |          19.12 |               55.88 |           8.34 | OK       |
| Rust HTTP App (cargo dev)                 | dev     |  10384.12 |          430.58 |          91.12 |              453.53 |          19481 | OK       |
| Rust HTTP App (cargo --release)           | release |  14697.65 |         1730.92 |          91.15 |              512.81 |        6024.81 | OK       |
| Go HTTP App (go build)                    | release |   4437.61 |          607.45 |         494.06 |               307.5 |        6471.44 | OK       |

## Suite 3B — Large-Scale 65-Package (27,339 LOC) 100%-Reachable DAG Scaling

100% of packages and functions dynamically execute at runtime and fold into the verified 64-bit checksum (`salt=0`: `878816117`, `salt=1`: `475976139`; zero dead code).

![Large-Scale 65-Package DAG Compilation Scaling](./charts/large-dag-compile-scaling.svg)

## 65-Package (27,339 LOC) DAG Build Results

| Target                          | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                              |
| ------------------------------- | --------: | -------------: | --------------: | -------------: | ----------------: | -------------: | ---------------------------------------- |
| Tsukuyomi (Cranelift dev)       |   2354.83 |         728.83 |           236.3 |         131.62 |               n/a |       10452.48 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (C11 dev)             |   2387.94 |         754.86 |          234.91 |         129.73 |               n/a |       10452.48 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (C11 --release)       |    5261.2 |         114.84 |          225.76 |         130.15 |               n/a |        3403.52 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (wasm-jspi dev)       |   3267.49 |          88.19 |         1977.12 |         123.07 |               n/a |        3336.16 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (wasm-jspi --release) |   5444.07 |         246.73 |         4135.92 |         124.31 |               n/a |        1396.64 | 0 files, 0 KiB (100%)                    |
| MoonBit (native --release)      |   7882.61 |         529.58 |         7598.93 |          56.02 |               n/a |        2555.74 | unsupported (0 files, 0 KiB in `_build`) |
| MoonBit (wasm-gc --release)     |    444.03 |          95.92 |          205.56 |           29.9 |               n/a |         107.59 | unsupported (0 files, 0 KiB in `_build`) |
| Rust 65-crate (dev)             |     691.5 |         106.22 |          184.67 |          71.68 |               n/a |        1797.11 | unsupported (0 files, 0 KiB in `_build`) |
| Rust 65-crate (release)         |   1267.02 |          91.86 |          190.62 |          70.98 |               n/a |         959.13 | unsupported (0 files, 0 KiB in `_build`) |
| Go 65-pkg (go build)            |   2602.72 |         304.91 |          527.53 |         479.15 |               n/a |        1941.52 | unsupported (0 files, 0 KiB in `_build`) |

## Compiler Phase Breakdown (`timingsMs`, median run)

| Target                          | Phase      | `discover_cache` | `frontend` | `mir_opt` | `codegen_emit` | `wasm_opt` | `link` | `total` | Packages           |
| ------------------------------- | ---------- | ---------------: | ---------: | --------: | -------------: | ---------: | -----: | ------: | ------------------ |
| Tsukuyomi (Cranelift dev)       | Cold       |              564 |        452 |       587 |            659 |          0 |     61 |    2338 | 0/65 (65 compiled) |
| Tsukuyomi (Cranelift dev)       | 1-Leaf Inc |              122 |         39 |         2 |              0 |          0 |     63 |     229 | 65/65 (0 compiled) |
| Tsukuyomi (Cranelift dev)       | Cache Hit  |              121 |          0 |         0 |              0 |          0 |      0 |     121 | 65/65 (0 compiled) |
| Tsukuyomi (C11 dev)             | Cold       |              564 |        451 |       591 |            711 |          0 |     60 |    2393 | 0/65 (65 compiled) |
| Tsukuyomi (C11 dev)             | 1-Leaf Inc |              119 |         39 |         2 |              0 |          0 |     61 |     224 | 65/65 (0 compiled) |
| Tsukuyomi (C11 dev)             | Cache Hit  |              120 |          0 |         0 |              0 |          0 |      0 |     120 | 65/65 (0 compiled) |
| Tsukuyomi (C11 --release)       | Cold       |             1435 |        455 |       602 |            148 |          0 |   2591 |    5245 | 0/65 (65 compiled) |
| Tsukuyomi (C11 --release)       | 1-Leaf Inc |              121 |         40 |         2 |              0 |          0 |     52 |     217 | 65/65 (0 compiled) |
| Tsukuyomi (C11 --release)       | Cache Hit  |              124 |          0 |         0 |              0 |          0 |      0 |     124 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)       | Cold       |              506 |        453 |       657 |           1609 |          0 |      0 |    3241 | 0/65 (65 compiled) |
| Tsukuyomi (wasm-jspi dev)       | 1-Leaf Inc |              113 |         38 |       188 |           1620 |          0 |      0 |    1963 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)       | Cache Hit  |              114 |          0 |         0 |              0 |          0 |      0 |     114 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi --release) | Cold       |              503 |        452 |       646 |           1617 |       2259 |      0 |    5493 | 0/65 (65 compiled) |
| Tsukuyomi (wasm-jspi --release) | 1-Leaf Inc |              113 |         39 |       189 |           1609 |       2148 |      0 |    4102 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi --release) | Cache Hit  |              112 |          0 |         0 |              0 |          0 |      0 |     112 | 65/65 (0 compiled) |

### Item 327 Bottleneck Analysis (65 Reachable Packages)

- Cranelift dev 65-pkg cold (2354.83 ms): frontend=452 ms (19.33%), mir_opt=587 ms (25.11%), codegen_emit=659 ms (28.19%), link=61 ms (2.61%).
- Cranelift dev 65-pkg 1-leaf inc (236.3 ms): 65/65 cached (0 compiled), discover_cache=122 ms, frontend=39 ms, codegen_emit=0 ms, link=63 ms.
- C11 --release 65-pkg cold (5261.2 ms): frontend=455 ms (8.67%), mir_opt=602 ms (11.48%), codegen_emit=148 ms (2.82%), link=2591 ms.
- **Takeaway for Item 327**: On Native 1-leaf incremental builds (`226–236 ms`), per-package `.o` caching already skips 64/65 packages and `discover_cache` (`119–122 ms`, ~53%) is the dominant fixed floor while `frontend` is only `39–40 ms`. On C11 `--release` cold (`5,261 ms`), parallel `clang -O3` + link takes `2,591 ms` (49.4%). On Wasm JSPI incremental builds (`1,977 ms` dev / `4,136 ms` release), whole-module `codegen_emit` (`1,609–1,620 ms`) and Binaryen `wasm_opt` (`2,148 ms`) re-run across all 65 packages — making incremental Wasm emission and fast `discover_cache` the highest-ROI Item 327 targets.

## Suite 4 — 5 Pure-`.tky` Real-World CLI Utilities vs Reference Tools (`rg`, `fd`, `du`, `jq`, `awk`/`gawk`)

Built from current `tsukuyomi` `main` with `--release` `TKY_RT_STATS=0` (and Cranelift `dev`); 5 iterations + 1 warmup on idle CPU; 100% output parity and 0 Perceus RC leaks verified.

![Pure-.tky CLI Tools vs Reference Tools](./charts/cli-tools-vs-reference.svg)

| Workload                           | Tool                  |          Median / Min / p95 | Speed Ratio vs Ref | Peak RSS | Output Parity                                                                                                     |
| ---------------------------------- | --------------------- | --------------------------: | -----------------: | -------: | ----------------------------------------------------------------------------------------------------------------- |
| tgrep vs rg (literal -F -j4)       | tgrep (C11 --release) |      15.3 / 13.48 / 15.7 ms |   **1.07x slower** | 6.38 MiB | OK (2824 lines (475190 bytes))                                                                                    |
| tgrep vs rg (literal -F -j4)       | tgrep (Cranelift dev) |       16 / 15.25 / 16.48 ms |   **1.12x slower** | 6.25 MiB | OK (2824 lines (475190 bytes))                                                                                    |
| tgrep vs rg (literal -F -j4)       | rg (ripgrep)          |    14.29 / 13.65 / 16.51 ms |    **1.00x (ref)** | 4.95 MiB | OK (2824 lines (475190 bytes))                                                                                    |
| tgrep vs rg (regex -j4 -l)         | tgrep (C11 --release) |    18.99 / 14.75 / 19.79 ms |   **1.15x slower** | 5.47 MiB | OK (200 lines (21599 bytes))                                                                                      |
| tgrep vs rg (regex -j4 -l)         | tgrep (Cranelift dev) |       19.87 / 19 / 21.33 ms |   **1.20x slower** | 5.58 MiB | OK (200 lines (21599 bytes))                                                                                      |
| tgrep vs rg (regex -j4 -l)         | rg (ripgrep)          |    16.58 / 15.99 / 17.72 ms |    **1.00x (ref)** | 5.63 MiB | OK (200 lines (21599 bytes))                                                                                      |
| tfd vs fd (recursive walk + ext)   | tfd (C11 --release)   |        6.62 / 6.31 / 6.8 ms |   **1.66x faster** | 4.44 MiB | OK (140 lines (15039 bytes))                                                                                      |
| tfd vs fd (recursive walk + ext)   | tfd (Cranelift dev)   |       6.44 / 6.14 / 6.57 ms |   **1.71x faster** | 4.44 MiB | OK (140 lines (15039 bytes))                                                                                      |
| tfd vs fd (recursive walk + ext)   | fd                    |      11.01 / 9.71 / 11.7 ms |    **1.00x (ref)** |  8.5 MiB | OK (140 lines (15039 bytes))                                                                                      |
| tdu vs du (-k -s)                  | tdu (C11 --release)   |       6.25 / 5.79 / 6.35 ms |   **1.32x slower** | 4.17 MiB | OK (exact value = 3200 /Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi-benchmarks/_build/cli-datasets/corpus) |
| tdu vs du (-k -s)                  | tdu (Cranelift dev)   |        6.38 / 6.07 / 6.4 ms |   **1.34x slower** | 4.11 MiB | OK (exact value = 3200 /Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi-benchmarks/_build/cli-datasets/corpus) |
| tdu vs du (-k -s)                  | du (macOS)            |       4.75 / 4.58 / 5.15 ms |    **1.00x (ref)** | 1.17 MiB | OK (exact value = 3200 /Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi-benchmarks/_build/cli-datasets/corpus) |
| tjq vs jq (20k NDJSON .id)         | tjq (C11 --release)   |    55.28 / 55.21 / 56.13 ms |   **1.91x slower** | 6.89 MiB | OK (20000 lines (108893 bytes))                                                                                   |
| tjq vs jq (20k NDJSON .id)         | tjq (Cranelift dev)   |    91.47 / 90.35 / 91.83 ms |   **3.16x slower** | 6.92 MiB | OK (20000 lines (108893 bytes))                                                                                   |
| tjq vs jq (20k NDJSON .id)         | jq                    |       28.95 / 28.68 / 29 ms |    **1.00x (ref)** | 2.13 MiB | OK (20000 lines (108893 bytes))                                                                                   |
| tjq vs jq (20k NDJSON filter+proj) | tjq (C11 --release)   | 137.37 / 136.43 / 140.76 ms |   **3.86x slower** | 7.27 MiB | OK (6667 lines (162230 bytes))                                                                                    |
| tjq vs jq (20k NDJSON filter+proj) | tjq (Cranelift dev)   | 271.17 / 269.93 / 285.91 ms |   **7.62x slower** |  7.3 MiB | OK (6667 lines (162230 bytes))                                                                                    |
| tjq vs jq (20k NDJSON filter+proj) | jq                    |     35.6 / 35.39 / 36.29 ms |    **1.00x (ref)** | 2.14 MiB | OK (6667 lines (162230 bytes))                                                                                    |
| tawk vs awk/gawk (50k TSV sum)     | tawk (C11 --release)  |  169.96 / 169.3 / 170.95 ms |   **5.77x slower** |  6.7 MiB | OK (exact value = 249975000)                                                                                      |
| tawk vs awk/gawk (50k TSV sum)     | tawk (Cranelift dev)  | 256.61 / 256.14 / 257.56 ms |   **8.72x slower** | 6.73 MiB | OK (exact value = 249975000)                                                                                      |
| tawk vs awk/gawk (50k TSV sum)     | awk (macOS)           |     29.44 / 29.3 / 29.51 ms |    **1.00x (ref)** | 1.16 MiB | OK (exact value = 249975000)                                                                                      |
| tawk vs awk/gawk (50k TSV sum)     | gawk (GNU)            |     20.58 / 20.3 / 20.94 ms |   **1.43x faster** | 8.11 MiB | OK (exact value = 249975000)                                                                                      |
