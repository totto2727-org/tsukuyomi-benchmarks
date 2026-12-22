# Native regex search on Oracle Linux ARM64

Median elapsed milliseconds for **200,000 Boolean searches** per process (five samples, lower is faster). [Raw samples and fixtures](latest.json) · [Reproduction protocol](../../regex/README.md)

| Workload | Tsukuyomi | Go regexp | Rust regex | PikeVM | C++ RE2 |
| -------- | --------: | --------: | ---------: | -----: | ------: |
| literal  |        37 |        24 |          5 |    156 |      21 |
| dated    |      2298 |        26 |          7 |     40 |      13 |
| request  |     14963 |       153 |         12 |    170 |      23 |
| unicode  |      6136 |        27 |         12 |    164 |      23 |

![Median search times and sample ranges for five engines](charts/search.svg)

## Reading the results

Rust regex had the lowest median in all four workloads. On the literal, Tsukuyomi took 37 ms against 24 ms for Go and 156 ms for PikeVM. The largest absolute gap was the request search, where Tsukuyomi needed 14,963 ms against 12–170 ms for the other four engines. All five Tsukuyomi request samples exceeded 14.9 seconds. The chart uses a logarithmic axis to show this range.

Each process compiled one pattern, verified the matching and nonmatching inputs, then warmed up with 1,000 hit/miss pairs. The timed loop ran 100,000 pairs and checked for 100,000 hits afterward. All 20 untimed checks and all 100 timed checks passed. Timings include the Boolean call and hit counter. The clocks report whole milliseconds, so small differences near 1 ms have limited precision.

The four short inputs cover ASCII literal search, anchored dates, request alternation and a UTF-8 wildcard. The request group is used only for matching. This suite does not measure capture extraction, pathological inputs, all-match iteration or compilation. PikeVM reuses a cache. The remaining engines use their public search APIs.

## Run details

- 2026-12-22T20:40:55Z to 2026-12-22T20:42:59Z on Oracle Linux Server 10.2 6.12.0-208.112.5.2.el10uek.aarch64, ARM Neoverse-N1 r3p1 (2 vCPUs, 10.6 GiB RAM).
- All processes pinned to CPU 1. Idle share over the preceding five seconds was 98.58% on CPU 0 and 98.59% on CPU 1. No concurrent compiler or benchmark was observed at the start.
- [Tsukuyomi source](https://github.com/totto2727-org/tsukuyomi-lang/commit/a51dbfc17c27b8b3531fa567513e77027ff4afcf) at `a51dbfc17c27b8b3531fa567513e77027ff4afcf`. tky 0.3.0, native C11 release with Clang 23.1.3 (`-O3`, runtime built with `-O3 -DTKY_RT_STATS=0`).
- [Benchmark source](https://github.com/totto2727-org/tsukuyomi-benchmarks/commit/8665842d87d2f1a06869772831513343958925db) at `8665842d87d2f1a06869772831513343958925db`. Unmodified [build](../../regex/build.sh) and [run](../../regex/run.sh) scripts.
- Go regexp 1.26.10, optimized standard build with `-trimpath -ldflags="-s -w"`.
- Rust regex 1.13.2 and regex-automata 0.4.19 PikeVM, rustc 1.99.1, locked release build with thin LTO.
- C++ RE2 2025-11-05 from the pinned Nix shell, GCC 15.3.0 with `-std=c++17 -O3`.

## Compiler bootstrap

The pinned 0.3.0 Wasm seed could not parse the new Test capability directly. The initial stage used a temporary compatibility copy following the [bootstrap script](https://github.com/totto2727-org/tsukuyomi-lang/blob/a51dbfc17c27b8b3531fa567513e77027ff4afcf/scripts/bootstrap.tkyx) with the pre-Effect standard library from `c23ad8b`. The native compiler was then built from the unmodified checkout with `-O2 -fno-inline-functions -fno-trigraphs`. It reproduced its own C source byte for byte (SHA-256 `417e834d139332bacfcb4dc2581d8a1749d6ce4109acc62eb9eee555de1f7111`). Only the compiler used these flags. The measured executable used the release settings above.
