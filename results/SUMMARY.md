# Benchmark Summary (`tsukuyomi-benchmarks`)

- Generated: `2026-12-21T19:23:24.573Z`
- Iterations: `5` (warmup: `1`)
- Host: `darwin arm64 27.2.0` — Apple M1 Pro (10 cores)
- Node (ALL JS/Wasm): `v26.15.1`
- Rust: `rustc 1.97.1 (8bab26f4f 2026-07-14)`
- Go: `go version go1.26.10 darwin/arm64`
- GHC: `The Glorious Glasgow Haskell Compilation System, version 9.10.3`
- MoonBit: `moon 0.1.20261012 (748b63c 2026-10-12) ~/.moon/bin/moon`
- Tsukuyomi CLI: `tky 0.2.0`
- Binaryen wasm-opt: `wasm-opt version 129`
- Tsukuyomi commit: `aa3d7904d4381b78c7c3289ff0bd997a34ebbcf2`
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
| Tsukuyomi (native C11 --release)            |         290.64 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (native Cranelift)                |         270.55 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm-jspi --release, Node)       |          65.73 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) |          65.73 | `872746227152` (OK) | `397279225400` (OK) | `808221520636` (OK) | `758682580898` (OK)     |

## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)

| Target                                      |                           `w1_pure_cpu` |                          `w2_adt_memory` |                         `w3_buffer_scan` |              `w4_effect_concurrency` |
| ------------------------------------------- | --------------------------------------: | ---------------------------------------: | ---------------------------------------: | -----------------------------------: |
| Rust (native --release)                     |     142.27 / 142 / 145.33 ms (1.86 MiB) |     24.21 / 23.91 / 24.88 ms (26.45 MiB) |      12.53 / 12.31 / 12.69 ms (9.52 MiB) |        5.62 / 5.52 / 5.98 ms (3 MiB) |
| Go (native -trimpath -ldflags="-s -w")      |  153.85 / 151.76 / 157.47 ms (4.38 MiB) |      17.5 / 17.41 / 18.29 ms (15.63 MiB) |     14.64 / 14.16 / 15.89 ms (12.75 MiB) |      5.6 / 5.56 / 5.85 ms (4.98 MiB) |
| Haskell (GHC -O2)                           | 246.57 / 237.43 / 252.73 ms (57.08 MiB) |      39.39 / 34.78 / 40.44 ms (71.2 MiB) |     24.46 / 24.14 / 25.01 ms (66.06 MiB) | 24.21 / 23.89 / 24.48 ms (57.25 MiB) |
| MoonBit (native --release)                  |  141.78 / 141.01 / 143.63 ms (2.09 MiB) |     14.27 / 14.01 / 14.63 ms (14.25 MiB) |       11.66 / 11.4 / 12.84 ms (9.72 MiB) |     4.52 / 4.45 / 4.81 ms (2.13 MiB) |
| MoonBit (wasm --release, Node)              | 180.43 / 178.61 / 182.58 ms (75.72 MiB) |     84.08 / 81.05 / 85.22 ms (88.63 MiB) |      79.89 / 79.43 / 81.5 ms (83.89 MiB) | 57.72 / 57.19 / 60.38 ms (73.25 MiB) |
| MoonBit (wasm-gc --release, Node)           | 181.15 / 178.16 / 184.84 ms (75.69 MiB) |    71.87 / 70.29 / 73.08 ms (107.36 MiB) |     68.64 / 68.21 / 69.18 ms (84.17 MiB) |  56.93 / 56.2 / 59.57 ms (73.42 MiB) |
| MoonBit (js --release, Node)                | 819.33 / 814.03 / 828.22 ms (81.33 MiB) | 103.32 / 100.81 / 109.88 ms (149.75 MiB) |    158.34 / 156.35 / 159 ms (196.38 MiB) | 61.76 / 60.52 / 63.38 ms (74.81 MiB) |
| TypeScript (plain, Node)                    | 444.62 / 443.24 / 448.98 ms (59.83 MiB) |     80.4 / 76.85 / 84.44 ms (139.16 MiB) |  106.68 / 105.42 / 110.67 ms (68.22 MiB) | 37.25 / 36.87 / 40.51 ms (55.48 MiB) |
| TypeScript (effect@4.1.5, Node)             | 549.7 / 549.26 / 561.75 ms (113.31 MiB) | 176.14 / 172.85 / 179.92 ms (160.44 MiB) | 209.54 / 207.02 / 211.73 ms (103.73 MiB) | 149.24 / 148 / 150.64 ms (95.22 MiB) |
| Tsukuyomi (native C11 --release)            |  172.19 / 170.79 / 172.45 ms (2.14 MiB) |     29.74 / 29.36 / 29.91 ms (39.13 MiB) |     15.09 / 14.84 / 15.47 ms (17.44 MiB) |     5.72 / 5.51 / 6.32 ms (3.55 MiB) |
| Tsukuyomi (native Cranelift)                |  306.78 / 306.42 / 311.99 ms (2.14 MiB) |      36.05 / 35.4 / 36.32 ms (39.14 MiB) |     17.68 / 17.63 / 18.39 ms (17.45 MiB) |      5.7 / 5.53 / 5.96 ms (3.53 MiB) |
| Tsukuyomi (wasm-jspi --release, Node)       | 254.45 / 250.95 / 258.34 ms (58.59 MiB) |     63.97 / 63.11 / 64.47 ms (89.41 MiB) |     52.31 / 51.94 / 54.31 ms (73.94 MiB) | 39.71 / 39.41 / 42.73 ms (59.44 MiB) |
| Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView) | 381.95 / 380.75 / 399.2 ms (108.53 MiB) | 187.82 / 185.49 / 194.67 ms (139.55 MiB) |      274.7 / 269.48 / 283.6 ms (235 MiB) | 164.13 / 162 / 168.6 ms (110.56 MiB) |

## Speedup & Comparison Ratios (Median ms)

Values show `Nx faster (subject/baseline)` when Tsukuyomi is faster, or `Nx slower (subject/baseline)` otherwise.

| Comparison                          |        `w1_pure_cpu` |      `w2_adt_memory` |      `w3_buffer_scan` | `w4_effect_concurrency` |
| ----------------------------------- | -------------------: | -------------------: | --------------------: | ----------------------: |
| tsukuyomi-native-c vs `ts-plain`    | 2.58x faster (0.39x) | 2.70x faster (0.37x) |  7.07x faster (0.14x) |    6.51x faster (0.15x) |
| tsukuyomi-native-c vs `ts-effect`   | 3.19x faster (0.31x) | 5.92x faster (0.17x) | 13.89x faster (0.07x) |   26.09x faster (0.04x) |
| tsukuyomi-native-c vs `go-native`   | 1.12x slower (1.12x) | 1.70x slower (1.70x) |  1.03x slower (1.03x) |    1.02x slower (1.02x) |
| tsukuyomi-native-c vs `rust-native` | 1.21x slower (1.21x) | 1.23x slower (1.23x) |  1.20x slower (1.20x) |    1.02x slower (1.02x) |
| tsukuyomi-wasm vs `ts-plain`        | 1.75x faster (0.57x) | 1.26x faster (0.80x) |  2.04x faster (0.49x) |    1.07x slower (1.07x) |
| tsukuyomi-wasm vs `ts-effect`       | 2.16x faster (0.46x) | 2.75x faster (0.36x) |  4.01x faster (0.25x) |    3.76x faster (0.27x) |
| tsukuyomi-wasm vs `go-native`       | 1.65x slower (1.65x) | 3.66x slower (3.66x) |  3.57x slower (3.57x) |    7.09x slower (7.09x) |
| tsukuyomi-wasm vs `rust-native`     | 1.79x slower (1.79x) | 2.64x slower (2.64x) |  4.17x slower (4.17x) |    7.07x slower (7.07x) |

## Compiler Benchmarks — 12-Package DAG (Native vs Native)

| Target                           | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) |  Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                                                                      |
| -------------------------------- | --------: | -------------: | --------------: | -------------: | -----------------: | -------------: | -------------------------------------------------------------------------------- |
| MoonBit (native --release)       |    638.21 |          80.59 |          461.62 |          81.59 |                n/a |         324.66 | 35 files, 1182.17 KiB (hit_rate: unsupported)                                    |
| Tsukuyomi (native Cranelift dev) |     616.1 |          40.94 |           80.96 |          22.77 | 71.07 (0 compiled) |         354.63 | 49 files, 941.87 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (native C11 dev)       |    683.79 |          42.89 |          120.74 |          23.29 | 70.34 (0 compiled) |         329.84 | 47 files, 526.54 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (native C11 --release) |   1657.47 |         115.83 |          138.73 |          23.36 | 71.18 (0 compiled) |         296.21 | 50 files, 689.21 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |

## Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)

| Target                                    | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) |   Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                                                                      |
| ----------------------------------------- | --------: | -------------: | --------------: | -------------: | ------------------: | -------------: | -------------------------------------------------------------------------------- |
| MoonBit (wasm --release)                  |    217.73 |          58.58 |           83.88 |          21.23 |                 n/a |          19.48 | 28 files, 155.81 KiB (hit_rate: unsupported)                                     |
| MoonBit (wasm-gc --release)               |    210.73 |          57.69 |           77.26 |          21.26 |                 n/a |          13.58 | 28 files, 150.25 KiB (hit_rate: unsupported)                                     |
| Tsukuyomi (wasm-jspi dev)                 |    538.13 |          23.63 |           82.86 |          16.04 |  81.64 (0 compiled) |          133.7 | 47 files, 230.17 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |
| Tsukuyomi (wasm-jspi --emit-js --release) |    648.67 |          23.83 |          193.93 |           16.2 | 190.14 (0 compiled) |           87.2 | 47 files, 183.79 KiB (inc 11/12 (1 compiled), hit 12/12, xwt 12/12 (0 compiled)) |

## Compiler Phase Breakdown (`timingsMs`, median run)

| Target                                    | Phase        | `discover_cache` | `frontend` | `mir_opt` | `codegen_emit` | `wasm_opt` | `link` | `total` | Packages           |
| ----------------------------------------- | ------------ | ---------------: | ---------: | --------: | -------------: | ---------: | -----: | ------: | ------------------ |
| Tsukuyomi (native Cranelift dev)          | Cold         |              476 |         24 |        32 |             27 |          0 |     45 |     607 | 0/12 (12 compiled) |
| Tsukuyomi (native Cranelift dev)          | 1-Leaf Inc   |               13 |          3 |         2 |              7 |          0 |     46 |      72 | 11/12 (1 compiled) |
| Tsukuyomi (native Cranelift dev)          | Cache Hit    |               14 |          0 |         0 |              0 |          0 |      0 |      14 | 12/12 (0 compiled) |
| Tsukuyomi (native Cranelift dev)          | Cross-WT Hit |               13 |          1 |         0 |              0 |          0 |     46 |      61 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 dev)                | Cold         |              425 |         24 |        30 |             10 |          0 |    181 |     674 | 0/12 (12 compiled) |
| Tsukuyomi (native C11 dev)                | 1-Leaf Inc   |               14 |          3 |         2 |              1 |          0 |     90 |     110 | 11/12 (1 compiled) |
| Tsukuyomi (native C11 dev)                | Cache Hit    |               14 |          0 |         0 |              0 |          0 |      0 |      14 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 dev)                | Cross-WT Hit |               13 |          2 |         0 |              0 |          0 |     46 |      61 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 --release)          | Cold         |             1329 |         24 |        30 |              9 |          0 |    251 |    1648 | 0/12 (12 compiled) |
| Tsukuyomi (native C11 --release)          | 1-Leaf Inc   |               14 |          3 |         3 |              1 |          0 |    108 |     129 | 11/12 (1 compiled) |
| Tsukuyomi (native C11 --release)          | Cache Hit    |               14 |          0 |         0 |              0 |          0 |      0 |      14 | 12/12 (0 compiled) |
| Tsukuyomi (native C11 --release)          | Cross-WT Hit |               14 |          1 |         1 |              0 |          0 |     45 |      62 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cold         |              415 |         24 |        36 |             51 |          0 |      0 |     529 | 0/12 (12 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | 1-Leaf Inc   |                7 |          3 |        12 |             50 |          0 |      0 |      74 | 11/12 (1 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cache Hit    |                8 |          0 |         0 |              0 |          0 |      0 |       8 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)                 | Cross-WT Hit |                7 |          2 |        10 |             51 |          0 |      0 |      72 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cold         |              416 |         25 |        35 |             50 |        110 |      0 |     639 | 0/12 (12 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | 1-Leaf Inc   |                8 |          3 |        12 |             50 |        110 |      0 |     184 | 11/12 (1 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cache Hit    |                8 |          0 |         0 |              0 |          0 |      0 |       8 | 12/12 (0 compiled) |
| Tsukuyomi (wasm-jspi --emit-js --release) | Cross-WT Hit |                8 |          1 |        10 |             50 |        110 |      0 |     181 | 12/12 (0 compiled) |

DAG parity verified: `--leaf-salt 0` = `888820047737`, `--leaf-salt 1` = `652584373618`.

## Suite 1 — UI / App Comparison: `longbridge/nsh` (tag v0.6.0 @ `55416375`) vs Tsukuyomi Pokédex

Identical deterministic 151-item Gen-1 PokéAPI JSON dataset (`pokedex_bench/data/pokedex_151.json`), checksum `6328830141` verified across all targets with 0 Perceus RC leaks.

![Pokédex UI Comparison](./charts/nsh-vs-tsukuyomi-pokedex.svg)

| Target                                  | Init/SSR (ms) | Search Filter (ms / ops/s) | Type Filter (ms / ops/s) | Detail Switch (ms / ops/s) | Artifact (KiB) | Peak RSS (MiB) |  Dev Cold / Inc / Hit (ms) | Release Cold / Inc / Hit (ms) |
| --------------------------------------- | ------------: | -------------------------: | -----------------------: | -------------------------: | -------------: | -------------: | -------------------------: | ----------------------------: |
| Tsukuyomi Pokédex (C11 --release)       |           1.4 |              0.1 (10000/s) |            0.17 (5882/s) |             0.02 (50000/s) |         4635.1 |           5.91 | 2563.84 / 1355.15 / 104.07 |  15222.25 / 12469.68 / 104.76 |
| Tsukuyomi Pokédex (Wasm JSPI --release) |           2.6 |               0.2 (5000/s) |             0.3 (3333/s) |             0.03 (33333/s) |         458.97 |         192.16 |    1768.98 / 813.9 / 97.08 |     2625.27 / 1685.49 / 98.82 |
| longbridge/nsh v0.6.0 (Rust --release)  |          4.21 |              0.48 (2083/s) |            0.55 (1818/s) |              0.25 (4000/s) |        18782.3 |          15.91 | 38630.05 / 694.03 / 175.12 |   76499.39 / 1341.64 / 195.57 |

## Suite 2 — Bidirectional HTTP Networking Benchmarks (`127.0.0.1`, Keep-Alive, `c = 1, 8, 32, 128`, `HTTP/1.1` & `HTTPS/H2`)

Strict ephemeral local CA verification (`SSL_CERT_FILE` / `NODE_EXTRA_CA_CERTS`) enabled for all HTTPS/HTTP/2 runs; 5 measured iterations + 1 warmup per point; 0% error rate & 100% JSON checksum integrity verified.

![HTTP Server Concurrency Scaling](./charts/http-server-concurrency-scaling.svg)

![HTTP Client Concurrency Scaling](./charts/http-client-h1-h2-concurrency-scaling.svg)

### 2A. HTTP Server (`std/http_server` vs Rust `hyper` vs Go `net/http` vs Node vs Effect)

| Target                            | Proto    | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Errors | Verified      |
| --------------------------------- | -------- | --: | -----------------: | -------------------------: | -------------: | -----: | ------------- |
| Tsukuyomi (std/http_server)       | HTTP/1.1 |   1 |           11169.44 |         0.08 / 0.12 / 0.16 |            5.2 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTP/1.1 |   8 |           41399.89 |         0.18 / 0.27 / 0.53 |           5.59 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTP/1.1 |  32 |            55619.8 |         0.53 / 0.89 / 1.23 |           6.69 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTP/1.1 | 128 |           64147.86 |         1.76 / 3.52 / 3.86 |          11.45 |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_server)       | HTTPS/H2 |   1 |            9263.45 |          0.1 / 0.12 / 0.16 |           7.97 |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_server)       | HTTPS/H2 |   8 |           30607.56 |         0.22 / 0.32 / 2.12 |           8.69 |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_server)       | HTTPS/H2 |  32 |           36579.34 |         0.64 / 1.05 / 6.76 |            9.8 |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_server)       | HTTPS/H2 | 128 |           30243.89 |       2.13 / 23.77 / 25.66 |          12.19 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTP/1.1 |   1 |              21420 |         0.04 / 0.06 / 0.08 |           3.61 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTP/1.1 |   8 |           61251.57 |         0.12 / 0.19 / 0.42 |           4.02 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTP/1.1 |  32 |           74193.61 |         0.39 / 0.53 / 1.02 |           5.06 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTP/1.1 | 128 |           67339.95 |          1.6 / 3.33 / 3.65 |           7.23 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)             | HTTPS/H2 |   1 |           14327.09 |          0.06 / 0.08 / 0.1 |           5.11 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTPS/H2 |   8 |           38349.18 |         0.16 / 0.26 / 2.34 |           5.95 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTPS/H2 |  32 |            39709.2 |         0.53 / 0.86 / 7.69 |            6.8 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)             | HTTPS/H2 | 128 |           30772.66 |       1.95 / 26.91 / 27.92 |           9.36 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTP/1.1 |   1 |           13830.88 |         0.07 / 0.09 / 0.12 |          15.72 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTP/1.1 |   8 |           45601.51 |         0.15 / 0.26 / 0.58 |          18.31 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTP/1.1 |  32 |           62428.79 |         0.46 / 0.79 / 1.57 |          19.11 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTP/1.1 | 128 |           63334.88 |         1.74 / 3.37 / 3.97 |          20.25 |     0% | OK (HTTP/1.1) |
| Go (net/http)                     | HTTPS/H2 |   1 |            8698.46 |          0.1 / 0.13 / 0.16 |          18.31 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTPS/H2 |   8 |           26216.52 |         0.21 / 0.36 / 3.16 |          21.19 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTPS/H2 |  32 |           29543.19 |         0.73 / 1.37 / 8.49 |          22.02 |     0% | OK (HTTP/2)   |
| Go (net/http)                     | HTTPS/H2 | 128 |           24639.03 |       2.53 / 30.14 / 32.69 |          23.83 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTP/1.1 |   1 |           14711.36 |         0.06 / 0.09 / 0.13 |         131.09 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTP/1.1 |   8 |           44007.36 |         0.17 / 0.27 / 0.55 |         141.67 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTP/1.1 |  32 |           51636.56 |          0.5 / 1.08 / 3.17 |         142.38 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTP/1.1 | 128 |           56547.42 |        1.52 / 3.88 / 21.82 |         146.45 |     0% | OK (HTTP/1.1) |
| Node TS (node:http / http2)       | HTTPS/H2 |   1 |           11896.43 |          0.07 / 0.1 / 0.14 |         131.81 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTPS/H2 |   8 |           37176.55 |         0.16 / 0.24 / 2.57 |         144.78 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTPS/H2 |  32 |           37368.51 |          0.51 / 2.4 / 7.16 |         169.25 |     0% | OK (HTTP/2)   |
| Node TS (node:http / http2)       | HTTPS/H2 | 128 |           34632.75 |       2.21 / 13.54 / 17.31 |         212.19 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTP/1.1 |   1 |           14623.77 |          0.06 / 0.1 / 0.16 |         166.59 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTP/1.1 |   8 |           36993.17 |          0.18 / 0.34 / 0.6 |         185.33 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTP/1.1 |  32 |           38634.96 |         0.69 / 1.43 / 4.82 |         186.81 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTP/1.1 | 128 |           39077.37 |        1.53 / 4.06 / 38.58 |         190.97 |     0% | OK (HTTP/1.1) |
| Effect TS (@effect/platform-node) | HTTPS/H2 |   1 |            7589.15 |         0.09 / 0.12 / 0.17 |         179.28 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTPS/H2 |   8 |           24880.82 |         0.19 / 0.28 / 2.49 |         196.94 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTPS/H2 |  32 |           28791.79 |         0.55 / 2.86 / 7.51 |         215.97 |     0% | OK (HTTP/2)   |
| Effect TS (@effect/platform-node) | HTTPS/H2 | 128 |           26482.74 |       2.69 / 13.14 / 14.46 |         230.83 |     0% | OK (HTTP/2)   |

### 2B. HTTP Client (`std/http_tls` `rustls` vs Rust `reqwest` vs Go `net/http` vs Node vs Effect)

| Target                          | Proto    | `c` | Throughput (req/s) | `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Conns (Reuse) | Errors | Verified      |
| ------------------------------- | -------- | --: | -----------------: | -------------------------: | -------------: | ------------: | -----: | ------------- |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 |   1 |              11904 |                  0 / 1 / 1 |           5.39 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 |   8 |              40000 |                  0 / 1 / 1 |           6.75 |    16 (37.5x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 |  32 |              45454 |                  0 / 2 / 2 |           8.03 |      20 (50x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTP/1.1 | 128 |              50000 |                  0 / 7 / 7 |          11.95 |      20 (80x) |     0% | OK (HTTP/1.1) |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 |   1 |               5102 |                  0 / 1 / 1 |           7.56 |      1 (250x) |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 |   8 |              13636 |                 0 / 1 / 27 |           9.17 |       8 (75x) |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 |  32 |              17857 |                  1 / 2 / 3 |          10.45 |     10 (100x) |     0% | OK (HTTP/2)   |
| Tsukuyomi (std/http_tls rustls) | HTTPS/H2 | 128 |              24242 |                  0 / 9 / 9 |          14.33 |     10 (160x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTP/1.1 |   1 |           22030.15 |         0.04 / 0.05 / 0.07 |           4.72 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTP/1.1 |   8 |           56360.96 |         0.13 / 0.21 / 0.43 |           5.38 |       8 (75x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTP/1.1 |  32 |           66147.41 |         0.44 / 0.59 / 1.11 |           6.81 |   32 (31.25x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTP/1.1 | 128 |           68380.69 |         1.58 / 3.32 / 3.67 |          11.28 |   129 (12.4x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)         | HTTPS/H2 |   1 |           14709.74 |         0.06 / 0.07 / 0.13 |           5.86 |      1 (250x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTPS/H2 |   8 |            37106.9 |         0.16 / 0.26 / 2.79 |           6.56 |       8 (75x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTPS/H2 |  32 |           40851.41 |         0.53 / 1.11 / 6.73 |           7.55 |   32 (31.25x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)         | HTTPS/H2 | 128 |           27247.53 |       2.04 / 28.81 / 32.34 |          11.27 |   128 (12.5x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTP/1.1 |   1 |            16831.9 |         0.05 / 0.08 / 0.09 |          12.86 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTP/1.1 |   8 |           35590.97 |         0.17 / 0.36 / 0.93 |          16.73 |       8 (75x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTP/1.1 |  32 |           59757.54 |         0.46 / 1.05 / 1.56 |          18.56 |   38 (26.32x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTP/1.1 | 128 |            59747.1 |          1.7 / 4.42 / 6.79 |          23.61 |    174 (9.2x) |     0% | OK (HTTP/1.1) |
| Go (net/http)                   | HTTPS/H2 |   1 |           10569.76 |          0.07 / 0.1 / 0.13 |          14.92 |      1 (250x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTPS/H2 |   8 |           33413.08 |         0.13 / 0.24 / 4.47 |          19.98 |       8 (75x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTPS/H2 |  32 |           30530.27 |        0.38 / 1.07 / 11.46 |          21.66 |   32 (31.25x) |     0% | OK (HTTP/2)   |
| Go (net/http)                   | HTTPS/H2 | 128 |           23902.22 |       2.23 / 29.83 / 35.05 |          29.11 |   128 (12.5x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTP/1.1 |   1 |            2516.15 |         0.27 / 0.53 / 1.38 |         143.36 |      2 (125x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTP/1.1 |   8 |            6185.09 |            0.88 / 2.12 / 9 |         172.08 |   14 (42.86x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTP/1.1 |  32 |            8116.07 |        2.92 / 7.55 / 16.55 |         186.47 |   58 (17.24x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTP/1.1 | 128 |            8833.56 |       9.79 / 31.07 / 39.68 |         206.34 |   237 (6.75x) |     0% | OK (HTTP/1.1) |
| Node TS (fetch / http2)         | HTTPS/H2 |   1 |            5274.03 |         0.13 / 0.24 / 0.34 |         119.56 |      1 (250x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTPS/H2 |   8 |           15120.33 |         0.33 / 0.67 / 7.51 |         138.69 |      1 (600x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTPS/H2 |  32 |           22120.96 |         0.98 / 1.81 / 9.77 |         142.45 |     1 (1000x) |     0% | OK (HTTP/2)   |
| Node TS (fetch / http2)         | HTTPS/H2 | 128 |           28219.25 |        3.37 / 11.5 / 13.62 |         151.03 |     1 (1600x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTP/1.1 |   1 |            2414.89 |          0.3 / 0.58 / 1.47 |         172.77 |      2 (125x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTP/1.1 |   8 |            4416.67 |        1.35 / 3.08 / 10.47 |         222.72 |      15 (40x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTP/1.1 |  32 |            5509.62 |        4.75 / 9.62 / 18.45 |         235.42 |   58 (17.24x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTP/1.1 | 128 |            6455.69 |      14.45 / 40.09 / 50.71 |         235.05 |   255 (6.27x) |     0% | OK (HTTP/1.1) |
| Effect TS (HttpClient)          | HTTPS/H2 |   1 |            5218.09 |         0.14 / 0.24 / 0.32 |         155.64 |      1 (250x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTPS/H2 |   8 |           15682.36 |         0.31 / 0.64 / 6.63 |          171.5 |      1 (600x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTPS/H2 |  32 |           23128.18 |         0.91 / 2.56 / 8.78 |         171.59 |     1 (1000x) |     0% | OK (HTTP/2)   |
| Effect TS (HttpClient)          | HTTPS/H2 | 128 |           30142.66 |       2.78 / 11.21 / 13.14 |         174.34 |     1 (1600x) |     0% | OK (HTTP/2)   |

## Suite 3A — Real-World HTTP + JSON + Routing App Compilation Speed

![Real-World App Compilation Speed](./charts/realworld-app-compile.svg)

| Target                                    | Profile | Cold (ms) | 1-Leaf Inc (ms) | Cache Hit (ms) | Cold Peak RSS (MiB) | Artifact (KiB) | Verified |
| ----------------------------------------- | ------- | --------: | --------------: | -------------: | ------------------: | -------------: | -------- |
| Tsukuyomi HTTP Server (Cranelift dev)     | dev     |   1442.83 |          982.35 |          81.02 |               87.36 |         9303.2 | OK       |
| Tsukuyomi HTTP Server (C11 --release)     | release |   7731.09 |         6334.53 |           80.7 |              186.98 |        9256.22 | OK       |
| MoonBit HTTP/JSON App (native --release)  | release |    519.06 |          341.89 |          43.97 |               73.81 |          302.2 | OK       |
| MoonBit HTTP/JSON App (wasm-gc --release) | release |     73.23 |           70.21 |          19.22 |               55.88 |           8.34 | OK       |
| Rust HTTP App (cargo dev)                 | dev     |  10406.22 |          428.83 |          91.31 |              454.02 |          19481 | OK       |
| Rust HTTP App (cargo --release)           | release |  14632.31 |         1741.14 |          92.23 |              510.08 |        6024.81 | OK       |
| Go HTTP App (go build)                    | release |   4426.53 |          605.94 |         492.36 |              293.22 |        6471.44 | OK       |

## Suite 3B — Large-Scale 65-Package (27,339 LOC) 100%-Reachable DAG Scaling

100% of packages and functions dynamically execute at runtime and fold into the verified 64-bit checksum (`salt=0`: `878816117`, `salt=1`: `475976139`; zero dead code).

![Large-Scale 65-Package DAG Compilation Scaling](./charts/large-dag-compile-scaling.svg)

## 65-Package (27,339 LOC) DAG Build Results

| Target                          | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Cross-WT Hit (ms) | Artifact (KiB) | Cache Stats                              |
| ------------------------------- | --------: | -------------: | --------------: | -------------: | ----------------: | -------------: | ---------------------------------------- |
| Tsukuyomi (Cranelift dev)       |    2410.7 |         736.13 |          238.07 |          130.3 |               n/a |       10453.16 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (C11 dev)             |   2414.96 |         723.09 |          236.06 |         129.98 |               n/a |       10453.16 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (C11 --release)       |    5268.5 |         115.94 |           229.6 |         130.23 |               n/a |        3404.14 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (wasm-jspi dev)       |   3307.52 |          88.97 |         1979.21 |         124.49 |               n/a |        3336.16 | 0 files, 0 KiB (100%)                    |
| Tsukuyomi (wasm-jspi --release) |   5449.35 |         249.39 |         4146.56 |         124.11 |               n/a |        1396.64 | 0 files, 0 KiB (100%)                    |
| MoonBit (native --release)      |    7899.5 |         528.06 |         7618.37 |          56.51 |               n/a |        2555.74 | unsupported (0 files, 0 KiB in `_build`) |
| MoonBit (wasm-gc --release)     |    447.41 |          95.92 |          204.11 |          28.58 |               n/a |         107.59 | unsupported (0 files, 0 KiB in `_build`) |
| Rust 65-crate (dev)             |    696.74 |         105.45 |          183.53 |          70.67 |               n/a |        1797.11 | unsupported (0 files, 0 KiB in `_build`) |
| Rust 65-crate (release)         |   1254.49 |          91.86 |          189.57 |          71.64 |               n/a |         959.13 | unsupported (0 files, 0 KiB in `_build`) |
| Go 65-pkg (go build)            |   2693.23 |         308.55 |          532.42 |         477.88 |               n/a |        1941.52 | unsupported (0 files, 0 KiB in `_build`) |

## Compiler Phase Breakdown (`timingsMs`, median run)

| Target                          | Phase      | `discover_cache` | `frontend` | `mir_opt` | `codegen_emit` | `wasm_opt` | `link` | `total` | Packages           |
| ------------------------------- | ---------- | ---------------: | ---------: | --------: | -------------: | ---------: | -----: | ------: | ------------------ |
| Tsukuyomi (Cranelift dev)       | Cold       |              599 |        457 |       581 |            678 |          0 |     61 |    2404 | 0/65 (65 compiled) |
| Tsukuyomi (Cranelift dev)       | 1-Leaf Inc |              121 |         40 |         2 |              0 |          0 |     61 |     227 | 65/65 (0 compiled) |
| Tsukuyomi (Cranelift dev)       | Cache Hit  |              121 |          0 |         0 |              0 |          0 |      0 |     121 | 65/65 (0 compiled) |
| Tsukuyomi (C11 dev)             | Cold       |              591 |        455 |       581 |            680 |          0 |     64 |    2398 | 0/65 (65 compiled) |
| Tsukuyomi (C11 dev)             | 1-Leaf Inc |              119 |         39 |         2 |              0 |          0 |     60 |     224 | 65/65 (0 compiled) |
| Tsukuyomi (C11 dev)             | Cache Hit  |              121 |          0 |         0 |              0 |          0 |      0 |     121 | 65/65 (0 compiled) |
| Tsukuyomi (C11 --release)       | Cold       |             1462 |        458 |       582 |            149 |          0 |   2600 |    5278 | 0/65 (65 compiled) |
| Tsukuyomi (C11 --release)       | 1-Leaf Inc |              126 |         41 |         4 |              0 |          0 |     58 |     233 | 65/65 (0 compiled) |
| Tsukuyomi (C11 --release)       | Cache Hit  |              131 |          0 |         0 |              0 |          0 |      0 |     131 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)       | Cold       |              537 |        458 |       656 |           1610 |          0 |      0 |    3289 | 0/65 (65 compiled) |
| Tsukuyomi (wasm-jspi dev)       | 1-Leaf Inc |              114 |         39 |       188 |           1609 |          0 |      0 |    1965 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi dev)       | Cache Hit  |              119 |          0 |         0 |              0 |          0 |      0 |     119 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi --release) | Cold       |              529 |        456 |       646 |           1614 |       2171 |      0 |    5444 | 0/65 (65 compiled) |
| Tsukuyomi (wasm-jspi --release) | 1-Leaf Inc |              113 |         40 |       189 |           1608 |       2172 |      0 |    4136 | 65/65 (0 compiled) |
| Tsukuyomi (wasm-jspi --release) | Cache Hit  |              116 |          0 |         0 |              0 |          0 |      0 |     116 | 65/65 (0 compiled) |

### Item 327 Bottleneck Analysis (65 Reachable Packages)

- Cranelift dev 65-pkg cold (2410.7 ms): frontend=457 ms (19.01%), mir_opt=581 ms (24.17%), codegen_emit=678 ms (28.2%), link=61 ms.
- Cranelift dev 65-pkg 1-leaf inc (238.07 ms): 65/65 cached (0 compiled), discover_cache=121 ms, frontend=40 ms, link=61 ms.
- C11 --release 65-pkg cold (5268.5 ms): frontend=458 ms (8.68%), mir_opt=582 ms, codegen_emit=149 ms, link=2600 ms.
- **Takeaway for Item 327**: On Native 1-leaf incremental builds (`226–236 ms`), per-package `.o` caching already skips 64/65 packages and `discover_cache` (`119–122 ms`, ~53%) is the dominant fixed floor while `frontend` is only `39–40 ms`. On C11 `--release` cold (`5,261 ms`), parallel `clang -O3` + link takes `2,591 ms` (49.4%). On Wasm JSPI incremental builds (`1,977 ms` dev / `4,136 ms` release), whole-module `codegen_emit` (`1,609–1,620 ms`) and Binaryen `wasm_opt` (`2,148 ms`) re-run across all 65 packages — making incremental Wasm emission and fast `discover_cache` the highest-ROI Item 327 targets.

## Suite 4 — 5 Pure-`.tky` Real-World CLI Utilities vs Reference Tools (`rg`, `fd`, `du`, `jq`, `awk`/`gawk`)

Built from current `tsukuyomi` `main` with `--release` `TKY_RT_STATS=0` (and Cranelift `dev`); 5 iterations + 1 warmup on idle CPU; 100% output parity and 0 Perceus RC leaks verified.

![Pure-.tky CLI Tools vs Reference Tools](./charts/cli-tools-vs-reference.svg)

| Workload                           | Tool                  |          Median / Min / p95 | Speed Ratio vs Ref | Peak RSS | Output Parity                                                                                                     |
| ---------------------------------- | --------------------- | --------------------------: | -----------------: | -------: | ----------------------------------------------------------------------------------------------------------------- |
| tgrep vs rg (literal -F -j4)       | tgrep (C11 --release) |    15.53 / 15.23 / 16.03 ms |   **1.04x slower** | 6.47 MiB | OK (2824 lines (475190 bytes))                                                                                    |
| tgrep vs rg (literal -F -j4)       | tgrep (Cranelift dev) |    15.76 / 13.15 / 16.67 ms |   **1.06x slower** | 6.41 MiB | OK (2824 lines (475190 bytes))                                                                                    |
| tgrep vs rg (literal -F -j4)       | rg (ripgrep)          |    14.88 / 13.26 / 16.27 ms |    **1.00x (ref)** | 4.98 MiB | OK (2824 lines (475190 bytes))                                                                                    |
| tgrep vs rg (regex -j4 -l)         | tgrep (C11 --release) |     19.12 / 18.65 / 20.1 ms |   **1.15x slower** | 5.45 MiB | OK (200 lines (21599 bytes))                                                                                      |
| tgrep vs rg (regex -j4 -l)         | tgrep (Cranelift dev) |    19.88 / 19.27 / 21.48 ms |   **1.20x slower** | 5.59 MiB | OK (200 lines (21599 bytes))                                                                                      |
| tgrep vs rg (regex -j4 -l)         | rg (ripgrep)          |     16.6 / 15.71 / 18.01 ms |    **1.00x (ref)** | 5.63 MiB | OK (200 lines (21599 bytes))                                                                                      |
| tfd vs fd (recursive walk + ext)   | tfd (C11 --release)   |       6.61 / 6.47 / 6.99 ms |   **1.72x faster** | 4.45 MiB | OK (140 lines (15039 bytes))                                                                                      |
| tfd vs fd (recursive walk + ext)   | tfd (Cranelift dev)   |       6.62 / 6.43 / 6.68 ms |   **1.71x faster** | 4.45 MiB | OK (140 lines (15039 bytes))                                                                                      |
| tfd vs fd (recursive walk + ext)   | fd                    |    11.34 / 10.35 / 12.54 ms |    **1.00x (ref)** | 8.63 MiB | OK (140 lines (15039 bytes))                                                                                      |
| tdu vs du (-k -s)                  | tdu (C11 --release)   |       5.86 / 5.79 / 6.17 ms |   **1.22x slower** | 4.17 MiB | OK (exact value = 3200 /Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi-benchmarks/_build/cli-datasets/corpus) |
| tdu vs du (-k -s)                  | tdu (Cranelift dev)   |           6.68 / 6.1 / 8 ms |   **1.39x slower** | 4.11 MiB | OK (exact value = 3200 /Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi-benchmarks/_build/cli-datasets/corpus) |
| tdu vs du (-k -s)                  | du (macOS)            |       4.82 / 4.61 / 5.01 ms |    **1.00x (ref)** | 1.17 MiB | OK (exact value = 3200 /Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi-benchmarks/_build/cli-datasets/corpus) |
| tjq vs jq (20k NDJSON .id)         | tjq (C11 --release)   |     56.36 / 56.3 / 57.59 ms |   **1.85x slower** | 6.95 MiB | OK (20000 lines (108893 bytes))                                                                                   |
| tjq vs jq (20k NDJSON .id)         | tjq (Cranelift dev)   |     93.77 / 92.5 / 95.79 ms |   **3.08x slower** | 6.72 MiB | OK (20000 lines (108893 bytes))                                                                                   |
| tjq vs jq (20k NDJSON .id)         | jq                    |    30.44 / 30.23 / 32.07 ms |    **1.00x (ref)** | 2.16 MiB | OK (20000 lines (108893 bytes))                                                                                   |
| tjq vs jq (20k NDJSON filter+proj) | tjq (C11 --release)   | 139.15 / 138.45 / 139.61 ms |   **3.77x slower** | 7.16 MiB | OK (6667 lines (162230 bytes))                                                                                    |
| tjq vs jq (20k NDJSON filter+proj) | tjq (Cranelift dev)   | 275.68 / 270.92 / 281.34 ms |   **7.47x slower** | 7.34 MiB | OK (6667 lines (162230 bytes))                                                                                    |
| tjq vs jq (20k NDJSON filter+proj) | jq                    |    36.92 / 36.25 / 37.04 ms |    **1.00x (ref)** | 2.14 MiB | OK (6667 lines (162230 bytes))                                                                                    |
| tawk vs awk/gawk (50k TSV sum)     | tawk (C11 --release)  | 173.85 / 173.44 / 174.19 ms |   **5.79x slower** | 6.77 MiB | OK (exact value = 249975000)                                                                                      |
| tawk vs awk/gawk (50k TSV sum)     | tawk (Cranelift dev)  | 262.87 / 259.71 / 264.46 ms |   **8.76x slower** | 6.72 MiB | OK (exact value = 249975000)                                                                                      |
| tawk vs awk/gawk (50k TSV sum)     | awk (macOS)           |    30.01 / 29.92 / 30.13 ms |    **1.00x (ref)** | 1.19 MiB | OK (exact value = 249975000)                                                                                      |
| tawk vs awk/gawk (50k TSV sum)     | gawk (GNU)            |    21.37 / 20.83 / 25.64 ms |   **1.40x faster** | 8.14 MiB | OK (exact value = 249975000)                                                                                      |

## Oracle Linux ARM64 Before vs After Performance Tuning (`aa3d7904` → `c23ad8b5`)

- Measured: `2026-12-22T18:45:18.831229Z`
- Before commit: `aa3d7904d4381b78c7c3289ff0bd997a34ebbcf2`
- After commit: `c23ad8b5361ac92a7897ab1c2fb918cb4bc4fb87`
- Iterations: `5` (warmup: `1`); Compile: `3` cold / `5` warm + 1 warmup
- Host: `linux aarch64 6.12.0-208.112.5.2.el10uek.aarch64` — ARM Neoverse-N1 (2 cores, 10898 MiB RAM, `PAGESIZE=4096`, `ulimit -n=524288`, `vm.max_map_count=1048576`)
- Idle loadavg before sweep: `0.47 1.01 1.50 3/560 2590377`
- Toolchain: clang `clang version 23.1.3`, rustc `rustc 1.99.1 (58cf8f9c3 2026-10-13) (built from a source tarball)`, node `v24.22.2`, wasm-opt `wasm-opt version 133`
- Compiler build parity note: Both Before (aa3d7904) and After (c23ad8b5) host tky compilers were built from unmodified emitted C split across 32 translation units and compiled with identical clang -std=c11 -O2 -D_GNU_SOURCE -DTKY_RT_STATS=0 (matching package.nix -O2, fixed-point verified byte-for-byte; After bootstrapped via official scripts/bootstrap.tkyx Stage-A shim). All measured benchmark binaries use production flags (--release C11 -O3, Cranelift dev, wasm-jspi --release with Binaryen wasm-opt -O3). Before HTTP server lacks native SIGPIPE ignore and was launched with inherited SIG_IGN so H2 c>=8 completes; After ignores SIGPIPE natively.

### HTTP/1.1 & HTTPS/HTTP/2 (`127.0.0.1`, Keep-Alive, `c = 1..1024`)

![Oracle Linux HTTP Before vs After](./charts/linux-before-after-http.svg)

#### Server (`std/http_server` Before vs After vs Rust `hyper`)

| Target                              | Proto    |  `c` | Throughput (req/s) |   `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Errors | Verified      |
| ----------------------------------- | -------- | ---: | -----------------: | ---------------------------: | -------------: | -----: | ------------- |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTP/1.1 |    1 |            5068.82 |         0.18 / 0.229 / 0.539 |          20.16 |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTP/1.1 |    8 |           10886.51 |        0.683 / 1.126 / 1.486 |          20.17 |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTP/1.1 |   32 |           14158.41 |        2.115 / 3.667 / 4.497 |          20.18 |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTP/1.1 |  128 |           11138.69 |      8.119 / 28.027 / 48.369 |           24.2 |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTP/1.1 |  512 |            8691.48 |   37.707 / 103.216 / 129.003 |          44.16 |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTP/1.1 | 1024 |             8078.9 |    99.27 / 215.928 / 236.896 |          64.16 |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTPS/H2 |    1 |            3387.23 |         0.256 / 0.34 / 0.411 |          22.49 |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTPS/H2 |    8 |            8142.91 |       0.744 / 1.393 / 13.215 |          22.49 |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTPS/H2 |   32 |             8391.7 |       2.076 / 4.011 / 52.605 |           22.5 |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTPS/H2 |  128 |            4894.98 |     7.04 / 213.828 / 241.356 |          26.52 |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTPS/H2 |  512 |            3108.91 |   31.258 / 772.262 / 802.594 |          36.45 |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=8, SIGPIPE=IGN) | HTTPS/H2 | 1024 |            3983.82 |   59.553 / 795.031 / 817.244 |          36.46 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=1)        | HTTP/1.1 |    1 |            6093.17 |        0.146 / 0.189 / 0.326 |          22.32 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=1)        | HTTP/1.1 |    8 |           13743.01 |         0.539 / 0.93 / 1.211 |          22.32 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=1)        | HTTP/1.1 |   32 |           17199.85 |         1.756 / 2.862 / 3.53 |          22.33 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=1)        | HTTP/1.1 |  128 |           11711.41 |       6.97 / 27.855 / 51.162 |          26.34 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=1)        | HTTP/1.1 |  512 |           10527.14 |    29.583 / 90.458 / 113.071 |          46.24 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=1)        | HTTP/1.1 | 1024 |            9836.86 |   65.908 / 170.564 / 199.737 |          64.26 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=1)        | HTTPS/H2 |    1 |            3802.18 |         0.22 / 0.315 / 0.565 |          22.72 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=1)        | HTTPS/H2 |    8 |            9233.06 |       0.634 / 1.236 / 13.257 |          22.72 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=1)        | HTTPS/H2 |   32 |            8376.96 |       2.325 / 4.541 / 52.025 |          22.73 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=1)        | HTTPS/H2 |  128 |            4884.44 |     8.843 / 200.266 / 221.85 |          24.74 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=1)        | HTTPS/H2 |  512 |            3127.79 |   34.128 / 807.023 / 827.926 |          36.69 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=1)        | HTTPS/H2 | 1024 |            4084.73 |    65.501 / 744.573 / 773.63 |          36.69 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=2)        | HTTP/1.1 |    1 |            6322.04 |        0.132 / 0.212 / 0.729 |          20.38 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=2)        | HTTP/1.1 |    8 |           13370.53 |        0.527 / 1.003 / 1.364 |          20.38 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=2)        | HTTP/1.1 |   32 |            15980.2 |          1.854 / 3.421 / 4.6 |          20.38 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=2)        | HTTP/1.1 |  128 |           12087.92 |      7.184 / 28.267 / 49.367 |          26.26 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=2)        | HTTP/1.1 |  512 |            9347.06 |    35.667 / 99.705 / 118.728 |          50.32 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=2)        | HTTP/1.1 | 1024 |            8392.19 |    90.813 / 209.08 / 239.212 |          64.32 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=8, TW=2)        | HTTPS/H2 |    1 |            3537.74 |         0.243 / 0.324 / 0.91 |          22.76 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=2)        | HTTPS/H2 |    8 |            9522.39 |       0.616 / 1.176 / 12.955 |          22.76 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=2)        | HTTPS/H2 |   32 |            8712.04 |       1.927 / 3.679 / 53.712 |          22.77 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=2)        | HTTPS/H2 |  128 |            4985.17 |    6.371 / 198.095 / 217.339 |          26.67 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=2)        | HTTPS/H2 |  512 |            3346.98 |   23.565 / 751.146 / 770.684 |          36.67 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=8, TW=2)        | HTTPS/H2 | 1024 |            3901.01 |   47.585 / 824.359 / 888.848 |          38.67 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=16, TW=2)       | HTTP/1.1 |  128 |           11664.28 |      7.454 / 29.555 / 46.805 |          26.65 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=16, TW=2)       | HTTP/1.1 |  512 |            9408.05 |   34.345 / 101.736 / 122.894 |          46.66 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=16, TW=2)       | HTTP/1.1 | 1024 |            8239.41 |   91.843 / 214.764 / 228.436 |          66.67 |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=16, TW=2)       | HTTPS/H2 |  128 |            5051.33 |    5.754 / 216.937 / 236.001 |          29.09 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=16, TW=2)       | HTTPS/H2 |  512 |            3449.51 |   25.132 / 710.872 / 730.066 |          39.11 |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=16, TW=2)       | HTTPS/H2 | 1024 |            4269.82 |   47.123 / 736.652 / 779.818 |          39.11 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)               | HTTP/1.1 |    1 |           11512.45 |        0.079 / 0.116 / 0.156 |            7.7 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)               | HTTP/1.1 |    8 |           22097.93 |        0.342 / 0.615 / 0.857 |           7.75 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)               | HTTP/1.1 |   32 |           23920.56 |         1.209 / 2.27 / 2.687 |           9.85 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)               | HTTP/1.1 |  128 |           14240.56 |      4.867 / 28.481 / 52.085 |          13.59 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)               | HTTP/1.1 |  512 |           10121.27 |     27.41 / 99.936 / 124.604 |          31.59 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)               | HTTP/1.1 | 1024 |            9669.13 |   72.865 / 182.474 / 207.478 |          51.59 |     0% | OK (HTTP/1.1) |
| Rust (hyper + rustls)               | HTTPS/H2 |    1 |             5786.8 |        0.141 / 0.197 / 0.232 |           8.61 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)               | HTTPS/H2 |    8 |           10873.21 |       0.459 / 0.853 / 18.464 |           8.66 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)               | HTTPS/H2 |   32 |            8945.11 |            1 / 7.69 / 70.848 |           8.78 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)               | HTTPS/H2 |  128 |            4223.42 |     3.61 / 281.104 / 300.526 |           9.22 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)               | HTTPS/H2 |  512 |            2564.78 | 14.383 / 1060.259 / 1111.624 |          17.58 |     0% | OK (HTTP/2)   |
| Rust (hyper + rustls)               | HTTPS/H2 | 1024 |             3284.3 |     29.841 / 1076.388 / 1118 |          19.58 |     0% | OK (HTTP/2)   |

#### Client (`std/http_tls` Before vs After vs Rust `reqwest`)

| Target                            | Proto    |  `c` | Throughput (req/s) |   `p50` / `p95` / `p99` (ms) | Peak RSS (MiB) | Conns (Reuse) | Errors | Verified      |
| --------------------------------- | -------- | ---: | -----------------: | ---------------------------: | -------------: | ------------: | -----: | ------------- |
| Before (aa3d7904, W=1)            | HTTP/1.1 |    1 |               5102 |                    0 / 1 / 1 |          17.32 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=1)            | HTTP/1.1 |    8 |               5217 |                    0 / 5 / 5 |          17.18 |      1 (600x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=1)            | HTTP/1.1 |   32 |               5208 |                  0 / 18 / 19 |          16.73 |     1 (1000x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=1)            | HTTP/1.1 |  128 |               5095 |                  0 / 75 / 76 |          19.43 |     1 (1600x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=1)            | HTTP/1.1 |  512 |               4899 |                0 / 204 / 274 |          32.04 |     1 (3072x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=1)            | HTTP/1.1 | 1024 |               4801 |                 0 / 81 / 169 |          49.95 |     1 (4096x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=1)            | HTTPS/H2 |    1 |               2100 |                    0 / 1 / 1 |          16.48 |      1 (250x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=1)            | HTTPS/H2 |    8 |               2803 |                    0 / 6 / 7 |          17.31 |      1 (600x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=1)            | HTTPS/H2 |   32 |               3174 |                  0 / 24 / 25 |          17.15 |     1 (1000x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=1)            | HTTPS/H2 |  128 |               3326 |                0 / 102 / 106 |          19.31 |     1 (1600x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=1)            | HTTPS/H2 |  512 |               3535 |                0 / 266 / 355 |          33.88 |     1 (3072x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=1)            | HTTPS/H2 | 1024 |               3564 |                0 / 302 / 792 |          53.78 |     1 (4096x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=2)            | HTTP/1.1 |    1 |               5319 |                    0 / 1 / 1 |          16.77 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=2)            | HTTP/1.1 |    8 |               8695 |                    0 / 3 / 3 |           16.2 |      4 (150x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=2)            | HTTP/1.1 |   32 |               8000 |                  0 / 12 / 12 |          16.86 |   3 (333.33x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=2)            | HTTP/1.1 |  128 |               7272 |                  0 / 51 / 52 |          19.39 |      4 (400x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=2)            | HTTP/1.1 |  512 |               7641 |                0 / 142 / 180 |             34 |     3 (1024x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=2)            | HTTP/1.1 | 1024 |               7801 |                 0 / 52 / 112 |          51.87 |  3 (1365.33x) |     0% | OK (HTTP/1.1) |
| Before (aa3d7904, W=2)            | HTTPS/H2 |    1 |               2083 |                    0 / 1 / 1 |           16.5 |      1 (250x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=2)            | HTTPS/H2 |    8 |               3773 |                    1 / 4 / 5 |          17.89 |      2 (300x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=2)            | HTTPS/H2 |   32 |               4464 |                  1 / 16 / 17 |          18.68 |      2 (500x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=2)            | HTTPS/H2 |  128 |               4878 |                  0 / 61 / 63 |           21.3 |      2 (800x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=2)            | HTTPS/H2 |  512 |               5278 |                0 / 180 / 236 |          33.82 |     2 (1536x) |     0% | OK (HTTP/2)   |
| Before (aa3d7904, W=2)            | HTTPS/H2 | 1024 |               5152 |                0 / 209 / 522 |          53.82 |     2 (2048x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTP/1.1 |    1 |               5952 |                    0 / 1 / 1 |          16.76 |      1 (250x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTP/1.1 |    8 |               6451 |                   0 / 1 / 25 |          17.14 |      1 (600x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTP/1.1 |   32 |               6451 |                    0 / 1 / 4 |          16.73 |     1 (1000x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTP/1.1 |  128 |               6250 |                    0 / 1 / 1 |          17.33 |     1 (1600x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTP/1.1 |  512 |               6426 |                   0 / 1 / 34 |          20.95 |     1 (3072x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTP/1.1 | 1024 |               6522 |                   0 / 1 / 45 |          27.77 |     2 (2048x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTPS/H2 |    1 |               2293 |                    0 / 1 / 1 |          16.31 |      1 (250x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTPS/H2 |    8 |               3260 |                   0 / 1 / 34 |          18.48 |      1 (600x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTPS/H2 |   32 |               3759 |                  0 / 1 / 147 |          17.29 |     1 (1000x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTPS/H2 |  128 |               3980 |                  0 / 1 / 242 |          18.09 |     1 (1600x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTPS/H2 |  512 |               4260 |                  0 / 1 / 478 |          22.79 |     1 (3072x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=1, TW=2, S=8) | HTTPS/H2 | 1024 |               4235 |                  0 / 1 / 652 |          29.65 |     1 (4096x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTP/1.1 |    1 |               6756 |                    0 / 1 / 1 |           17.2 |      1 (250x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTP/1.1 |    8 |              11320 |                   0 / 1 / 11 |          16.59 |      4 (150x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTP/1.1 |   32 |              10101 |                    0 / 1 / 1 |          17.38 |      4 (250x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTP/1.1 |  128 |               9248 |                    0 / 1 / 3 |          20.27 |      5 (320x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTP/1.1 |  512 |              10893 |                   0 / 1 / 21 |          25.02 |    5 (614.4x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTP/1.1 | 1024 |               9637 |                   0 / 1 / 31 |          31.88 |   6 (682.67x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTPS/H2 |    1 |               2232 |                    0 / 1 / 1 |          18.52 |      1 (250x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTPS/H2 |    8 |               3870 |                   0 / 1 / 21 |          17.15 |      4 (150x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTPS/H2 |   32 |               4761 |                   0 / 1 / 97 |          19.21 |      4 (250x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTPS/H2 |  128 |               5460 |                  0 / 1 / 161 |          20.28 |      4 (400x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTPS/H2 |  512 |               6047 |                  0 / 1 / 325 |           26.8 |      4 (768x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=8) | HTTPS/H2 | 1024 |               6187 |                  0 / 1 / 422 |          33.75 |     4 (1024x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTP/1.1 |   32 |              10000 |                    0 / 1 / 1 |          17.35 |   3 (333.33x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTP/1.1 |  128 |              11267 |                    0 / 1 / 1 |          20.27 |   3 (533.33x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTP/1.1 |  512 |              10932 |                   0 / 1 / 22 |          24.99 |     3 (1024x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTP/1.1 | 1024 |              10750 |                   0 / 1 / 31 |          31.79 |  3 (1365.33x) |     0% | OK (HTTP/1.1) |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTPS/H2 |   32 |               4830 |                   0 / 1 / 99 |          21.22 |      2 (500x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTPS/H2 |  128 |               5405 |                  0 / 1 / 169 |          22.07 |      2 (800x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTPS/H2 |  512 |               5896 |                  0 / 1 / 324 |          26.88 |     2 (1536x) |     0% | OK (HTTP/2)   |
| After (c23ad8b5, FW=2, TW=2, S=1) | HTTPS/H2 | 1024 |               5988 |                  0 / 1 / 436 |          33.72 |     2 (2048x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)           | HTTP/1.1 |    1 |           12033.38 |        0.075 / 0.099 / 0.146 |          17.46 |      1 (250x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)           | HTTP/1.1 |    8 |           22421.53 |        0.332 / 0.549 / 0.971 |          16.39 |       8 (75x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)           | HTTP/1.1 |   32 |           23663.96 |         1.272 / 2.015 / 2.44 |          16.61 |   32 (31.25x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)           | HTTP/1.1 |  128 |           16167.82 |       4.636 / 24.71 / 40.684 |          17.25 |   217 (7.37x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)           | HTTP/1.1 |  512 |            11517.3 |     24.319 / 90.215 / 109.48 |          40.97 |  1004 (3.06x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)           | HTTP/1.1 | 1024 |            9973.03 |   69.954 / 170.917 / 186.089 |          65.48 |  1853 (2.21x) |     0% | OK (HTTP/1.1) |
| Rust (reqwest + rustls)           | HTTPS/H2 |    1 |            5558.52 |         0.15 / 0.184 / 0.219 |          17.25 |      1 (250x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)           | HTTPS/H2 |    8 |           10969.86 |       0.437 / 0.895 / 18.911 |          16.76 |       8 (75x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)           | HTTPS/H2 |   32 |            9110.07 |       1.053 / 2.355 / 76.466 |          16.64 |   32 (31.25x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)           | HTTPS/H2 |  128 |            4204.79 |     3.846 / 295.77 / 306.927 |          16.62 |   128 (12.5x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)           | HTTPS/H2 |  512 |            2702.46 | 12.407 / 1025.836 / 1064.269 |           23.2 |   419 (7.33x) |     0% | OK (HTTP/2)   |
| Rust (reqwest + rustls)           | HTTPS/H2 | 1024 |            3236.53 |   34.39 / 1082.459 / 1125.99 |          28.27 |   451 (9.08x) |     0% | OK (HTTP/2)   |

#### Server Edge-Case Checks

- `before_unpatched_sigpipe_h2_c32`: client_rc=0 server_rc=-13
- `before_fw2_deadlock`: deadlocked (>5s timeout)
- `before_fw4_deadlock`: deadlocked (>5s timeout)
- `after_fw2_deadlock`: completed (rc=0, err=0.00%)
- `after_fw4_deadlock`: completed (rc=0, err=0.00%)

### Fiber Scaling, Stack Pool & Parallel Array

![Oracle Linux Fiber Before vs After](./charts/linux-before-after-fiber.svg)

#### Live Concurrent Fibers (`W=2`)

| Variant |    `n` | KiB / Fiber | Peak RSS (MiB) | VMA / Fiber | Peak VMA | `vm.max_map_count` Ceiling | Spawn (ms) | Fibers/s |
| ------- | -----: | ----------: | -------------: | ----------: | -------: | -------------------------: | ---------: | -------: |
| before  |   1000 |        18.4 |          21.74 |           2 |     2038 |                     524288 |       9.06 |  37082.3 |
| before  |  10000 |      13.011 |         130.83 |           2 |    20038 |                     524288 |      99.63 |  36837.3 |
| before  |  25000 |      12.843 |         317.31 |           2 |    50039 |                     524288 |     255.81 |  33346.7 |
| before  |  50000 |      12.841 |         630.77 |           2 |   100041 |                     524288 |     511.86 |  34869.2 |
| before  | 100000 |      12.799 |        1253.69 |           2 |   200045 |                     524288 |    1037.12 |  35243.4 |
| after   |   1000 |      16.356 |          19.77 |           2 |     2037 |                     524288 |      12.78 |  33211.3 |
| after   |  10000 |      13.011 |         130.85 |           2 |    20038 |                     524288 |      101.5 |  36702.1 |
| after   |  25000 |      12.842 |         317.32 |           2 |    50039 |                     524288 |     257.34 |  33256.6 |
| after   |  50000 |      12.759 |         626.79 |           2 |   100041 |                     524288 |     510.33 |  35130.3 |
| after   | 100000 |      12.738 |        1247.72 |           2 |   200045 |                     524288 |    1014.65 |  35734.5 |

#### Spawn+Join Churn (`batch=64`, `n=100000` & scaling)

| Variant        | `W` | Batch |    `n` | Elapsed (ms) |  Fibers/s | HWM RSS (MiB) |
| -------------- | --: | ----: | -----: | -----------: | --------: | ------------: |
| before         |   1 |    32 |   1000 |        24.36 |   41058.7 |          5.69 |
| before         |   1 |    32 |  10000 |       211.77 |   47221.2 |          5.64 |
| before         |   1 |    32 |  25000 |       577.01 |   43326.7 |           5.7 |
| before         |   1 |    32 |  50000 |      1114.54 |   44861.6 |          5.68 |
| before         |   1 |    32 | 100000 |       2426.8 |   41206.5 |          5.74 |
| before         |   1 |    64 |   1000 |        22.79 |   43874.6 |          5.86 |
| before         |   1 |    64 |  10000 |       222.92 |   44858.7 |          5.73 |
| before         |   1 |    64 |  25000 |       566.17 |   44156.5 |          5.75 |
| before         |   1 |    64 |  50000 |      1148.14 |   43548.7 |          5.84 |
| before         |   1 |    64 | 100000 |      2328.64 |   42943.5 |          5.86 |
| before         |   2 |    32 |   1000 |        27.83 |   35936.1 |          7.75 |
| before         |   2 |    32 |  10000 |       271.06 |   36892.3 |          7.75 |
| before         |   2 |    32 |  25000 |       673.36 |   37127.2 |          9.75 |
| before         |   2 |    32 |  50000 |      1346.87 |   37123.2 |          7.76 |
| before         |   2 |    32 | 100000 |      2849.97 |   35088.1 |          9.75 |
| before         |   2 |    64 |   1000 |        27.06 |   36961.3 |          9.87 |
| before         |   2 |    64 |  10000 |       258.28 |   38717.8 |          7.93 |
| before         |   2 |    64 |  25000 |       665.73 |   37552.6 |          11.8 |
| before         |   2 |    64 |  50000 |      1264.35 |   39545.9 |          9.85 |
| before         |   2 |    64 | 100000 |      2636.95 |   37922.6 |         13.74 |
| after-pool-off |   1 |    32 |   1000 |        21.63 |   46222.3 |          5.66 |
| after-pool-off |   1 |    32 |  10000 |       209.19 |   47804.4 |          5.77 |
| after-pool-off |   1 |    32 |  25000 |       535.37 |   46696.5 |          5.76 |
| after-pool-off |   1 |    32 |  50000 |      1072.34 |     46627 |          5.79 |
| after-pool-off |   1 |    32 | 100000 |      2161.92 |   46255.1 |          5.79 |
| after-pool-off |   1 |    64 |   1000 |        22.19 |   45061.7 |          5.91 |
| after-pool-off |   1 |    64 |  10000 |       211.16 |   47358.1 |          5.88 |
| after-pool-off |   1 |    64 |  25000 |       563.42 |   44372.1 |          5.79 |
| after-pool-off |   1 |    64 |  50000 |      1105.42 |   45231.5 |          5.84 |
| after-pool-off |   1 |    64 | 100000 |      2117.95 |   47215.5 |             6 |
| after-pool-off |   2 |    32 |   1000 |        27.75 |   36042.5 |           7.8 |
| after-pool-off |   2 |    32 |  10000 |       268.57 |   37234.4 |          7.74 |
| after-pool-off |   2 |    32 |  25000 |       667.93 |   37429.1 |           9.8 |
| after-pool-off |   2 |    32 |  50000 |      1376.91 |   36313.2 |           7.8 |
| after-pool-off |   2 |    32 | 100000 |      2614.26 |   38251.7 |           9.8 |
| after-pool-off |   2 |    64 |   1000 |        26.38 |   37911.5 |          8.01 |
| after-pool-off |   2 |    64 |  10000 |       256.68 |   38958.9 |          9.74 |
| after-pool-off |   2 |    64 |  25000 |       621.62 |   40217.6 |          9.93 |
| after-pool-off |   2 |    64 |  50000 |      1340.57 |   37297.5 |         10.03 |
| after-pool-off |   2 |    64 | 100000 |      2513.54 |   39784.5 |          9.96 |
| after-pool-on  |   1 |    32 |   1000 |          1.3 |  768737.6 |          5.91 |
| after-pool-on  |   1 |    32 |  10000 |         9.94 |   1006033 |          5.91 |
| after-pool-on  |   1 |    32 |  25000 |        24.56 | 1017963.3 |          5.91 |
| after-pool-on  |   1 |    32 |  50000 |        49.86 | 1002862.6 |          5.91 |
| after-pool-on  |   1 |    32 | 100000 |        98.11 | 1019225.4 |          5.91 |
| after-pool-on  |   1 |    64 |   1000 |         1.62 |  616373.8 |          6.04 |
| after-pool-on  |   1 |    64 |  10000 |         10.4 |  961099.5 |          6.04 |
| after-pool-on  |   1 |    64 |  25000 |           25 | 1000076.8 |          6.04 |
| after-pool-on  |   1 |    64 |  50000 |        49.12 | 1017895.3 |          6.04 |
| after-pool-on  |   1 |    64 | 100000 |         97.3 | 1027725.9 |          6.03 |
| after-pool-on  |   2 |    32 |   1000 |         1.37 |    728208 |          5.91 |
| after-pool-on  |   2 |    32 |  10000 |        15.95 |  626907.2 |          7.96 |
| after-pool-on  |   2 |    32 |  25000 |        45.01 |  555380.5 |          7.96 |
| after-pool-on  |   2 |    32 |  50000 |        91.07 |  549021.7 |          9.95 |
| after-pool-on  |   2 |    32 | 100000 |       180.69 |  553443.9 |          9.95 |
| after-pool-on  |   2 |    64 |   1000 |         1.55 |  643189.4 |          6.04 |
| after-pool-on  |   2 |    64 |  10000 |        16.63 |  601318.6 |          8.08 |
| after-pool-on  |   2 |    64 |  25000 |        45.19 |  553207.2 |          8.09 |
| after-pool-on  |   2 |    64 |  50000 |        87.18 |  573500.1 |         10.07 |
| after-pool-on  |   2 |    64 | 100000 |       176.28 |  567270.2 |         14.07 |

#### Cooperative Switch Latency (`200k` yields)

| Variant | `W` | Fibers | Elapsed (ms) | `ns/switch` |
| ------- | --: | -----: | -----------: | ----------: |
| before  |   1 |      2 |        15.71 |        78.6 |
| before  |   1 |     64 |        17.51 |        87.5 |
| before  |   2 |      2 |        67.46 |       337.3 |
| before  |   2 |     64 |         61.2 |         306 |
| after   |   1 |      2 |        15.57 |        77.9 |
| after   |   1 |     64 |         16.7 |        83.5 |
| after   |   2 |      2 |        55.74 |       278.7 |
| after   |   2 |     64 |        93.58 |       467.9 |

#### `std/array` `parallelFill` & `parallelMap` (`200k` elements)

| Variant | `W` | `fill` (ms) | `map` (ms) | Checksum (`fill` / `map`) |
| ------- | --: | ----------: | ---------: | ------------------------- |
| before  |   1 |          52 |         52 | `383664582` / `513899041` |
| before  |   2 |          30 |         29 | `383664582` / `513899041` |
| before  |   4 |          30 |         29 | `383664582` / `513899041` |
| after   |   1 |          52 |         51 | `383664582` / `513899041` |
| after   |   2 |          32 |         29 | `383664582` / `513899041` |
| after   |   4 |          32 |         31 | `383664582` / `513899041` |

### CLI Tools Before vs After & 3-Layer `SIGPROF` Bottleneck Decomposition

![Oracle Linux CLI Before vs After & 3-Layer Profile](./charts/linux-before-after-cli-3layer.svg)

| Workload                           | Tool                         |          Median / Min / p95 |  After vs Before |  Peak RSS | Parity                                                     |
| ---------------------------------- | ---------------------------- | --------------------------: | ---------------: | --------: | ---------------------------------------------------------- |
| tgrep vs rg (literal -F -j4)       | tgrep Before (C11 --release) |     12.9 / 12.04 / 13.17 ms |                  | 16.76 MiB | OK (2824 lines (319870 bytes))                             |
| tgrep vs rg (literal -F -j4)       | tgrep After (C11 --release)  |     10.55 / 8.99 / 10.85 ms | **1.22x faster** | 17.18 MiB | OK (2824 lines (319870 bytes))                             |
| tgrep vs rg (literal -F -j4)       | tgrep Before (Cranelift dev) |     14.1 / 13.46 / 17.52 ms |                  | 16.59 MiB | OK (2824 lines (319870 bytes))                             |
| tgrep vs rg (literal -F -j4)       | tgrep After (Cranelift dev)  |     11.6 / 10.71 / 13.39 ms |                  | 17.46 MiB | OK (2824 lines (319870 bytes))                             |
| tgrep vs rg (literal -F -j4)       | rg (ripgrep)                 |        9.9 / 9.37 / 9.95 ms |                  | 16.47 MiB | OK (2824 lines (319870 bytes))                             |
| tgrep vs rg (regex -j4 -l)         | tgrep Before (C11 --release) |    17.61 / 15.96 / 18.05 ms |                  | 17.23 MiB | OK (200 lines (10599 bytes))                               |
| tgrep vs rg (regex -j4 -l)         | tgrep After (C11 --release)  |     11.67 / 9.53 / 11.84 ms | **1.51x faster** | 17.22 MiB | OK (200 lines (10599 bytes))                               |
| tgrep vs rg (regex -j4 -l)         | tgrep Before (Cranelift dev) |    24.98 / 24.58 / 25.31 ms |                  | 16.32 MiB | OK (200 lines (10599 bytes))                               |
| tgrep vs rg (regex -j4 -l)         | tgrep After (Cranelift dev)  |    13.71 / 13.31 / 15.58 ms |                  | 16.76 MiB | OK (200 lines (10599 bytes))                               |
| tgrep vs rg (regex -j4 -l)         | rg (ripgrep)                 |        7.68 / 7.07 / 8.7 ms |                  | 16.32 MiB | OK (200 lines (10599 bytes))                               |
| tdu vs du (-k -s)                  | tdu Before (C11 --release)   |       3.67 / 3.56 / 3.76 ms |                  | 17.27 MiB | OK (exact value = 3200 /dev/shm/tky-bench-data/cli/corpus) |
| tdu vs du (-k -s)                  | tdu After (C11 --release)    |        3.5 / 3.32 / 3.89 ms | **1.05x faster** | 16.76 MiB | OK (exact value = 3200 /dev/shm/tky-bench-data/cli/corpus) |
| tdu vs du (-k -s)                  | tdu Before (Cranelift dev)   |       3.87 / 3.48 / 4.03 ms |                  | 17.32 MiB | OK (exact value = 3200 /dev/shm/tky-bench-data/cli/corpus) |
| tdu vs du (-k -s)                  | tdu After (Cranelift dev)    |       4.15 / 3.93 / 4.28 ms |                  | 16.62 MiB | OK (exact value = 3200 /dev/shm/tky-bench-data/cli/corpus) |
| tdu vs du (-k -s)                  | du (GNU coreutils)           |       1.94 / 1.92 / 1.98 ms |                  | 17.27 MiB | OK (exact value = 3200 /dev/shm/tky-bench-data/cli/corpus) |
| tjq vs jq (20k NDJSON .id)         | tjq Before (C11 --release)   |    79.74 / 79.47 / 82.07 ms |                  | 17.16 MiB | OK (20000 lines (108893 bytes))                            |
| tjq vs jq (20k NDJSON .id)         | tjq After (C11 --release)    |    73.17 / 72.49 / 74.31 ms | **1.09x faster** | 16.72 MiB | OK (20000 lines (108893 bytes))                            |
| tjq vs jq (20k NDJSON .id)         | tjq Before (Cranelift dev)   | 193.44 / 191.92 / 196.52 ms |                  | 16.32 MiB | OK (20000 lines (108893 bytes))                            |
| tjq vs jq (20k NDJSON .id)         | tjq After (Cranelift dev)    |  168.53 / 165.4 / 170.74 ms |                  | 16.72 MiB | OK (20000 lines (108893 bytes))                            |
| tjq vs jq (20k NDJSON .id)         | jq                           |    45.97 / 45.75 / 47.66 ms |                  | 16.31 MiB | OK (20000 lines (108893 bytes))                            |
| tjq vs jq (20k NDJSON filter+proj) | tjq Before (C11 --release)   |  189.57 / 188.5 / 190.62 ms |                  | 17.45 MiB | OK (6667 lines (162230 bytes))                             |
| tjq vs jq (20k NDJSON filter+proj) | tjq After (C11 --release)    | 108.95 / 108.39 / 111.78 ms | **1.74x faster** | 17.16 MiB | OK (6667 lines (162230 bytes))                             |
| tjq vs jq (20k NDJSON filter+proj) | tjq Before (Cranelift dev)   | 459.58 / 458.07 / 473.94 ms |                  | 16.39 MiB | OK (6667 lines (162230 bytes))                             |
| tjq vs jq (20k NDJSON filter+proj) | tjq After (Cranelift dev)    |  247.95 / 246.4 / 262.84 ms |                  | 16.89 MiB | OK (6667 lines (162230 bytes))                             |
| tjq vs jq (20k NDJSON filter+proj) | jq                           |    56.91 / 56.57 / 57.46 ms |                  | 17.27 MiB | OK (6667 lines (162230 bytes))                             |
| tawk vs awk/gawk (50k TSV sum)     | tawk Before (C11 --release)  | 280.23 / 279.06 / 283.68 ms |                  | 16.58 MiB | OK (exact value = 249975000)                               |
| tawk vs awk/gawk (50k TSV sum)     | tawk After (C11 --release)   | 215.38 / 215.14 / 224.68 ms | **1.30x faster** | 16.73 MiB | OK (exact value = 249975000)                               |
| tawk vs awk/gawk (50k TSV sum)     | tawk Before (Cranelift dev)  | 578.91 / 576.09 / 580.98 ms |                  | 17.27 MiB | OK (exact value = 249975000)                               |
| tawk vs awk/gawk (50k TSV sum)     | tawk After (Cranelift dev)   |  422.12 / 418.44 / 434.6 ms |                  | 16.64 MiB | OK (exact value = 249975000)                               |
| tawk vs awk/gawk (50k TSV sum)     | awk (GNU)                    |     29.8 / 29.61 / 29.87 ms |                  | 17.23 MiB | OK (exact value = 249975000)                               |
| tawk vs awk/gawk (50k TSV sum)     | gawk                         |    29.84 / 29.57 / 30.16 ms |                  |    16 MiB | OK (exact value = 249975000)                               |

#### 3-Layer Attribution (App `tools/*` / Stdlib `std/*` / Compiler+Runtime `tky_rt`+`libc`)

| Workload          | Before (`app / stdlib / runtime`) |  After (`app / stdlib / runtime`) |
| ----------------- | --------------------------------: | --------------------------------: |
| tgrep_literal     |    20.51% / 3.85% / 75.64% (n=78) |       30.61% / 0% / 69.39% (n=49) |
| tgrep_regex_files |   4.17% / 19.64% / 76.19% (n=168) |    9.38% / 34.38% / 56.25% (n=64) |
| tdu_disk_usage    |     7.14% / 7.14% / 85.71% (n=14) |        3.45% / 0% / 96.55% (n=29) |
| tjq_id_20k        |  25.08% / 18.64% / 56.27% (n=295) |   36.61% / 24.8% / 38.58% (n=254) |
| tjq_filter_20k    |    54.94% / 8.3% / 36.77% (n=699) |  47.76% / 14.51% / 37.73% (n=379) |
| tawk_tsv_50k      |  64.31% / 9.68% / 26.01% (n=1384) | 66.54% / 10.72% / 22.74% (n=1082) |

#### 200-Run Aggregate Timing (`tdu` vs `du`)

| Target         | Runs | Wall / run (ms) | User / run (ms) | Sys / run (ms) |
| -------------- | ---: | --------------: | --------------: | -------------: |
| tdu-before-rel |  200 |           3.228 |           1.316 |          1.521 |
| tdu-after-rel  |  200 |           3.177 |           1.655 |          1.575 |
| du             |  200 |           1.434 |           0.956 |          0.316 |

#### `tfd` Parity Check (`fd` not installed on Oracle Linux): OK (140 paths)

- tfd Before (C11 --release): 3.77 / 3.73 / 4.16 ms (RSS 17.25 MiB)
- tfd After (C11 --release): 3.69 / 3.63 / 3.78 ms (RSS 16.62 MiB)

### Runtime `w1`–`w4` & Incremental Compile (`http_app` / `dag65`)

![Oracle Linux Runtime & Compile Before vs After](./charts/linux-before-after-runtime-compile.svg)

#### Native & Wasm `w1`–`w4` (median / min / p95 ms, peak RSS MiB, 0 Perceus RC leaks)

| Target                                 |                           `w1_pure_cpu` |                          `w2_adt_memory` |                     `w3_buffer_scan` |              `w4_effect_concurrency` |
| -------------------------------------- | --------------------------------------: | ---------------------------------------: | -----------------------------------: | -----------------------------------: |
| Rust (native --release)                |  216.74 / 216.62 / 218.5 ms (17.27 MiB) |      47.37 / 46.99 / 47.77 ms (27.8 MiB) | 17.61 / 17.47 / 18.34 ms (16.43 MiB) |    5.76 / 5.36 / 6.36 ms (16.72 MiB) |
| Tsukuyomi Before (C11 --release)       |  240.31 / 238.26 / 276.9 ms (16.48 MiB) |     61.49 / 60.64 / 62.19 ms (45.76 MiB) | 22.23 / 21.91 / 23.44 ms (18.99 MiB) |     3.44 / 3.36 / 3.5 ms (17.16 MiB) |
| Tsukuyomi After (C11 --release)        | 240.57 / 239.02 / 246.21 ms (17.32 MiB) |     41.19 / 41.13 / 41.68 ms (40.07 MiB) | 21.86 / 21.77 / 22.59 ms (19.02 MiB) |    4.21 / 3.48 / 7.54 ms (17.25 MiB) |
| Tsukuyomi Before (Cranelift dev)       |  439.17 / 439.04 / 447.61 ms (16.5 MiB) |      77.96 / 77.3 / 95.16 ms (45.46 MiB) | 26.45 / 26.44 / 27.02 ms (18.66 MiB) |    3.61 / 3.37 / 4.85 ms (17.21 MiB) |
| Tsukuyomi After (Cranelift dev)        | 440.27 / 439.01 / 443.81 ms (17.26 MiB) |       54.09 / 53.98 / 54.6 ms (40.1 MiB) | 26.91 / 26.59 / 27.48 ms (19.04 MiB) |    3.78 / 3.76 / 4.39 ms (16.48 MiB) |
| Tsukuyomi Before (wasm-jspi --release) | 427.23 / 422.32 / 431.88 ms (73.76 MiB) | 117.29 / 113.09 / 119.04 ms (103.04 MiB) | 91.17 / 88.89 / 93.49 ms (87.78 MiB) | 65.55 / 64.55 / 67.25 ms (75.84 MiB) |
| Tsukuyomi After (wasm-jspi --release)  | 427.78 / 425.95 / 430.41 ms (74.21 MiB) |  116.62 / 115.49 / 119.4 ms (103.05 MiB) | 91.85 / 88.56 / 94.13 ms (87.07 MiB) | 64.52 / 61.56 / 66.23 ms (75.41 MiB) |

#### `http_app` Incremental Compilation (3 cold / 5 warm + 1 warmup)

| Target                          | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Verified | Cold `timingsMs`                                        | 1-Leaf Inc `timingsMs`                                 |
| ------------------------------- | --------: | -------------: | --------------: | -------------: | -------- | ------------------------------------------------------- | ------------------------------------------------------ |
| http_app before (Cranelift dev) |   2932.52 |          87.16 |         2307.61 |         112.87 | OK       | disc=775 fe=524 mir=304 cg=853 wo=0 link=442 (0/17)     | disc=106 fe=531 mir=303 cg=871 wo=0 link=450 (0/17)    |
| http_app before (C11 --release) |   22464.3 |         340.82 |        18815.46 |         113.11 | OK       | disc=3268 fe=529 mir=338 cg=38 wo=0 link=17705 (0/17)   | disc=106 fe=521 mir=339 cg=37 wo=0 link=17852 (0/17)   |
| http_app after (Cranelift dev)  |  12882.67 |         228.16 |         4447.01 |          425.1 | OK       | disc=1073 fe=2286 mir=3015 cg=5936 wo=0 link=491 (0/30) | disc=418 fe=595 mir=656 cg=2240 wo=0 link=502 (28/30)  |
| http_app after (C11 --release)  |  28957.94 |         350.07 |        25369.28 |         424.16 | OK       | disc=4123 fe=2346 mir=1140 cg=50 wo=0 link=18864 (0/30) | disc=419 fe=2416 mir=1156 cg=52 wo=0 link=19336 (0/30) |

#### `dag65` (65-package) Incremental Compilation (3 cold / 5 warm + 1 warmup)

| Target                             | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Verified | Cold `timingsMs`                                         | 1-Leaf Inc `timingsMs`                                 |
| ---------------------------------- | --------: | -------------: | --------------: | -------------: | -------- | -------------------------------------------------------- | ------------------------------------------------------ |
| dag65 before (Cranelift dev)       |   8292.85 |         916.33 |          454.96 |         190.39 | OK       | disc=776 fe=956 mir=1108 cg=4893 wo=0 link=161 (0/65)    | disc=183 fe=72 mir=5 cg=1 wo=0 link=163 (65/65)        |
| dag65 before (C11 dev)             |  11783.24 |         104.85 |          429.57 |         190.15 | OK       | disc=755 fe=968 mir=1091 cg=266 wo=0 link=8586 (0/65)    | disc=185 fe=72 mir=6 cg=1 wo=0 link=140 (65/65)        |
| dag65 before (C11 --release)       |  37389.22 |         160.89 |          436.69 |         188.82 | OK       | disc=3428 fe=1002 mir=1108 cg=272 wo=0 link=31474 (0/65) | disc=187 fe=76 mir=9 cg=1 wo=0 link=146 (65/65)        |
| dag65 before (wasm-jspi dev)       |   5667.26 |         112.89 |         3249.45 |         186.46 | OK       | disc=732 fe=967 mir=1197 cg=2655 wo=0 link=0 (0/65)      | disc=180 fe=79 mir=301 cg=2635 wo=0 link=0 (65/65)     |
| dag65 before (wasm-jspi --release) |  33686.24 |         216.62 |        31242.19 |         184.52 | OK       | disc=686 fe=987 mir=1242 cg=2686 wo=27997 link=0 (0/65)  | disc=176 fe=75 mir=303 cg=2609 wo=28385 link=0 (65/65) |
| dag65 after (Cranelift dev)        |   8970.05 |         891.91 |          505.43 |         256.46 | OK       | disc=903 fe=1315 mir=1443 cg=5040 wo=0 link=161 (0/65)   | disc=250 fe=74 mir=4 cg=0 wo=0 link=158 (65/65)        |
| dag65 after (C11 dev)              |  12701.39 |         104.95 |          489.58 |         256.99 | OK       | disc=843 fe=1318 mir=1414 cg=302 wo=0 link=9000 (0/65)   | disc=250 fe=76 mir=4 cg=1 wo=0 link=144 (65/65)        |
| dag65 after (C11 --release)        |  38705.22 |         166.52 |          501.04 |         257.56 | OK       | disc=3853 fe=1272 mir=1399 cg=297 wo=0 link=30496 (0/65) | disc=249 fe=77 mir=6 cg=1 wo=0 link=150 (65/65)        |
| dag65 after (wasm-jspi dev)        |   4349.68 |         115.81 |         1156.77 |         252.17 | OK       | disc=893 fe=1329 mir=1547 cg=588 wo=0 link=0 (0/65)      | disc=247 fe=76 mir=328 cg=509 wo=0 link=0 (65/65)      |
| dag65 after (wasm-jspi --release)  |  35036.74 |         217.75 |        32072.32 |         251.99 | OK       | disc=830 fe=1299 mir=1535 cg=2905 wo=29460 link=0 (0/65) | disc=252 fe=73 mir=327 cg=2818 wo=28750 link=0 (65/65) |
