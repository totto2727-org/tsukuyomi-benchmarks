# Native regex on Oracle Linux ARM64

Tsukuyomi's request search fell from 14,963 to 87 ms for 200,000 calls. It now finishes ahead of Go and PikeVM on that fixture. Extracting the three request groups remains expensive at 897 ms for 40,000 calls, compared with 9–46 ms for the other engines.

## Five-sample medians in milliseconds

Lower is faster. Each pair includes a hit and a miss. Compare engines within each row. Time saved is the relative drop in Tsukuyomi elapsed time from the [previous report](https://github.com/totto2727-org/tsukuyomi-benchmarks/blob/22048e9e807c5e2ed5317cf730772aff00f6ea55/results/regex/latest.json) at language revision `a51dbfc`. It is a historical comparison on the same host with the same four Boolean fixtures and pair counts.

| Workload         |  Pairs | Tsukuyomi | Go regexp | Rust regex | PikeVM | C++ RE2 | Previous Tsukuyomi | Time saved |
| ---------------- | -----: | --------: | --------: | ---------: | -----: | ------: | -----------------: | ---------: |
| literal          | 100000 |        37 |        24 |          5 |    157 |      21 |                 37 |     +0.00% |
| dated            | 100000 |        67 |        26 |          7 |     39 |      13 |               2298 |    +97.08% |
| request          | 100000 |        87 |       154 |         12 |    170 |      23 |              14963 |    +99.42% |
| unicode          | 100000 |       112 |        27 |         12 |    161 |      23 |               6136 |    +98.17% |
| alternative-256  | 100000 |       411 |      1986 |          7 |   1452 |      61 |                  — |          — |
| nested-256       |   5000 |        35 |        95 |          5 |    162 |       5 |                  — |          — |
| alternative-1024 | 100000 |      1494 |      7872 |         12 |   5835 |     198 |                  — |          — |
| nested-1024      |   5000 |       134 |       376 |         19 |    659 |      19 |                  — |          — |
| captures-date    |  20000 |       480 |        11 |          4 |     10 |       5 |                  — |          — |
| captures-request |  20000 |       897 |        42 |          9 |     46 |      11 |                  — |          — |
| findAll          |  20000 |        75 |        24 |          8 |     19 |      13 |                  — |          — |
| replaceAll       |  20000 |        87 |        20 |          7 |     19 |      16 |                  — |          — |

[Raw samples and fixtures](latest.json) · [Build and measurement protocol](../../regex/README.md)

![Boolean search medians and ranges](charts/search.svg)

## Bounded stress cases

Increasing the run length from 256 to 1,024 multiplied Tsukuyomi elapsed time by 3.64 for `a*b|a` and 3.83 for `(a+)+b`. Both are consistent with linear scaling over this interval. These two sizes cannot establish a general complexity guarantee. Boolean search can exit on the first success and engines can reject misses using literal prefilters. The two patterns use different pair counts to keep short samples measurable.

![Stress case medians and ranges](charts/stress.svg)

## Extraction and iteration

The date and request cases check the three captured strings in order. Find-all collects three digit runs and replacement substitutes a literal # for each run. The timed loops include output assembly and equality checks. PikeVM reuses its cache and capture storage and constructs replacement strings from its iterator. RE2 uses repeated unanchored Match for find-all and GlobalReplace for replacement.

![Capture, find-all and replacement medians and ranges](charts/outputs.svg)

## Run details

- 2026-12-23T03:52:49Z to 03:54:52Z on Oracle Linux Server 10.2, kernel 6.12.0-208.112.5.2.el10uek.aarch64, ARM Neoverse-N1 r3p1 (2 vCPUs, 10.6 GiB RAM).
- All processes pinned to CPU 1. The preceding five seconds were 99.00% idle on CPU 0 and 96.19% idle on CPU 1. No other compiler or benchmark was active at the start.
- All 60 untimed checks and 300 timed checks passed. Warm-up used 1% of the timed pair count. Timings exclude compilation, warm-up and final checksum validation. Whole-millisecond resolution limits comparisons of short samples.
- [Benchmark source](https://github.com/totto2727-org/tsukuyomi-benchmarks/commit/ec749e4ac0893ee0933ac260e8279a31de1c29b2) at `ec749e4ac0893ee0933ac260e8279a31de1c29b2`.
- [Tsukuyomi 0.3.0](https://github.com/totto2727-org/tsukuyomi-lang/commit/685c392c0ef2e69ab4e291ce72ca49dd8be9aeff) at `685c392c0ef2e69ab4e291ce72ca49dd8be9aeff`. Clang 23.1.3 compiled the measured C11 release binary and runtime with `-O3 -DTKY_RT_STATS=0`.
- Go regexp 1.26.10 with `-trimpath -ldflags="-s -w"`.
- Rust regex 1.13.2 and regex-automata 0.4.19 PikeVM, rustc 1.99.1, locked release with thin LTO.
- C++ RE2 2025-11-05 from the pinned Nix shell, GCC 15.3.0 with `-std=c++17 -O3`.

## Compiler bootstrap

The hash-verified 0.3.0 Wasm seed ran under Node.js 24.22.2 against a temporary compatibility tree following the language repository's bootstrap translations and pre-Effect standard library at `c23ad8b`. The resulting compiler built the unmodified `cmd/tky` against the pinned standard library. Compiler executables used `-O0 -fno-trigraphs` to reduce build memory. The native-only compiler linked aborting placeholders for three unused Wasmtime entry points. The measured executable linked a separate runtime archive without those placeholders. Re-emitting the compiler reproduced its C source byte for byte (SHA-256 `6d0031e8f3dd92163dee2d864d1a98ff677e43c12f4a4a6d7f07f040afc5a650`).
