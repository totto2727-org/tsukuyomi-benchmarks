# Tsukuyomi Benchmark Run Report (`20261227T051211Z-361bed60`)

- **Run ID**: `20261227T051211Z-361bed60`
- **Timestamp**: 2026-12-27T05:12:20.509Z
- **Execution Mode**: `ssh (totto2727@192.168.10.213)`
- **Suites**: `suite-mono`
- **Host**: `nixos` — **AMD Ryzen 5 9600X 6-Core Processor** (12 logical CPUs, linux/x64, kernel 6.18.71, load `0.14, 0.10, 0.13`)
- **Single-host ABBA integrity**: All metrics in this report originate exclusively from `nixos`.
- **Tsukuyomi**: `tky 0.3.0` (commit `361bed60e3198890402b1afb3b98e569201aa42b`)
- **Blood**: `blood 0.0.22 (#22a8a91f, store vintage #97d9c993)` | **Rust**: `rustc 1.98.0 (88d9e12ae 2026-08-18)` | **Cargo**: `cargo 1.98.0 (797e8a9bc 2026-08-05)` | **NSH**: `0.6.0 (Cargo.lock)`
- **Wasm tools**: `unavailable` | `unavailable` | `unavailable`
- **Compression / Strip**: `GNU strip (GNU Binutils) 2.46.1` | `gzip 1.15` | `unavailable` | zstd (`node:zlib`)
- **Benchmark Repo Commit**: `6e9eebc2d622b61e303efaf55456b29672ca6977`
- **Rounds**: 5 ABBA rounds (warmup 1)

## Quality, Fairness & Cleanup Gates

| Gate                                | Status | Details                        |
| ----------------------------------- | ------ | ------------------------------ |
| Bit-exact checksums                 | PASS   | 0 failure(s)                   |
| Perceus RC leaks (`TKY_RT_STATS=1`) | PASS   | 0 failure(s)                   |
| Staging cleanup & lock release      | PASS   | `cleanupVerified=true`         |
| 4-axis fairness reverse-audit       | PASS   | 8 verified / 0 pending         |
| Inferiority triage counts           | INFO   | P0=7 (CRITICAL >=10x: 4), P1=1 |
| Submit allowed                      | YES    | Eligible for submission        |

- All submit gates passed.

## Checksum & Perceus RC Leak Proof (`TKY_RT_STATS=1`)

| Suite      | Workload                    | Expected Checksum | Target Checksums                                                                                | Match | `tky` Live Allocs | Stderr Leak Hits |
| ---------- | --------------------------- | ----------------- | ----------------------------------------------------------------------------------------------- | ----- | ----------------: | ---------------: |
| suite-mono | mono_aos_struct_scan        | `290840730132`    | `tky-native`: `290840730132`<br>`rust-native`: `290840730132`<br>`blood-native`: `290840730132` | PASS  |                 0 |                0 |
| suite-mono | mono_narrow_array_i8_f32    | `975099413608`    | `tky-native`: `975099413608`<br>`rust-native`: `975099413608`<br>`blood-native`: `975099413608` | PASS  |                 0 |                0 |
| suite-mono | mono_generic_hof_pipeline   | `960118124459`    | `tky-native`: `960118124459`<br>`rust-native`: `960118124459`<br>`blood-native`: `960118124459` | PASS  |                 0 |                0 |
| suite-mono | mono_generic_container_sort | `110107654299`    | `tky-native`: `110107654299`<br>`rust-native`: `110107654299`<br>`blood-native`: `110107654299` | PASS  |                 0 |                0 |

## Staging & Cleanup Proof

| Check                        | Value                                           |
| ---------------------------- | ----------------------------------------------- |
| Staging directory            | `/tmp/tky-bench-auto-20261227T051211Z-361bed60` |
| Exclusive lock path          | `/tmp/tky-nixos-bench-exclusive.lock`           |
| Staging removed              | `true`                                          |
| Remaining `/tmp/tky-bench-*` | (empty)                                         |
| Residual processes           | `0`                                             |
| Lock released                | `true`                                          |
| `cleanupVerified`            | `true`                                          |

## Runtime & Competitor Ratios

| Suite      | Workload                    | Target         | Median ms | Min ms | P95 ms | Max ms | `tky/rust` | `tky/blood` | `tky/nsh` | Compile ms | Peak RSS KiB | Peak RSS MiB | Live Allocs |
| ---------- | --------------------------- | -------------- | --------: | -----: | -----: | -----: | ---------: | ----------: | --------: | ---------: | -----------: | -----------: | ----------: |
| suite-mono | mono_aos_struct_scan        | `tky-native`   |    109.13 | 108.62 | 110.15 | 110.15 |     13.85x |      17.86x |         - |     139.92 |     37380.00 |        36.50 |           0 |
| suite-mono | mono_aos_struct_scan        | `rust-native`  |      7.88 |   7.52 |   8.24 |   8.24 |          - |           - |         - |    1640.64 |      9900.00 |         9.67 |           - |
| suite-mono | mono_aos_struct_scan        | `blood-native` |      6.11 |   6.04 |   7.25 |   7.25 |          - |           - |         - |     267.57 |      9900.00 |         9.67 |           - |
| suite-mono | mono_narrow_array_i8_f32    | `tky-native`   |    133.25 | 132.47 | 134.27 | 134.27 |      9.65x |      13.18x |         - |     139.92 |     33808.00 |        33.02 |           0 |
| suite-mono | mono_narrow_array_i8_f32    | `rust-native`  |     13.81 |  13.41 |  14.59 |  14.59 |          - |           - |         - |    1640.64 |     11788.00 |        11.51 |           - |
| suite-mono | mono_narrow_array_i8_f32    | `blood-native` |     10.11 |   9.56 |  10.62 |  10.62 |          - |           - |         - |     267.57 |      9772.00 |         9.54 |           - |
| suite-mono | mono_generic_hof_pipeline   | `tky-native`   |     20.26 |  20.02 |  20.66 |  20.66 |      4.28x |       5.45x |         - |     139.92 |     33756.00 |        32.96 |           0 |
| suite-mono | mono_generic_hof_pipeline   | `rust-native`  |      4.73 |   4.54 |   4.88 |   4.88 |          - |           - |         - |    1640.64 |     13964.00 |        13.64 |           - |
| suite-mono | mono_generic_hof_pipeline   | `blood-native` |      3.72 |   3.27 |   3.98 |   3.98 |          - |           - |         - |     267.57 |      9900.00 |         9.67 |           - |
| suite-mono | mono_generic_container_sort | `tky-native`   |    156.50 | 154.66 | 158.61 | 158.61 |     12.64x |       9.74x |         - |     139.92 |     24236.00 |        23.67 |           0 |
| suite-mono | mono_generic_container_sort | `rust-native`  |     12.38 |  11.92 |  12.64 |  12.64 |          - |           - |         - |    1640.64 |      6668.00 |         6.51 |           - |
| suite-mono | mono_generic_container_sort | `blood-native` |     16.07 |  15.63 |  16.50 |  16.50 |          - |           - |         - |     267.57 |      6572.00 |         6.42 |           - |

## Binary & Wasm Artifact Sizes

| Suite      | Workload                    | Target         |   Raw B | Stripped B | Zstd B | Gzip B | Brotli B | Wasm Imports |
| ---------- | --------------------------- | -------------- | ------: | ---------: | -----: | -----: | -------: | -----------: |
| suite-mono | mono_aos_struct_scan        | `tky-native`   | 170,376 |    170,360 |      - |      - |        - |            - |
| suite-mono | mono_aos_struct_scan        | `rust-native`  | 447,840 |    351,424 |      - |      - |        - |            - |
| suite-mono | mono_aos_struct_scan        | `blood-native` | 245,032 |    245,032 |      - |      - |        - |            - |
| suite-mono | mono_narrow_array_i8_f32    | `tky-native`   | 170,376 |    170,360 |      - |      - |        - |            - |
| suite-mono | mono_narrow_array_i8_f32    | `rust-native`  | 447,840 |    351,424 |      - |      - |        - |            - |
| suite-mono | mono_narrow_array_i8_f32    | `blood-native` | 245,032 |    245,032 |      - |      - |        - |            - |
| suite-mono | mono_generic_hof_pipeline   | `tky-native`   | 170,376 |    170,360 |      - |      - |        - |            - |
| suite-mono | mono_generic_hof_pipeline   | `rust-native`  | 447,840 |    351,424 |      - |      - |        - |            - |
| suite-mono | mono_generic_hof_pipeline   | `blood-native` | 245,032 |    245,032 |      - |      - |        - |            - |
| suite-mono | mono_generic_container_sort | `tky-native`   | 170,376 |    170,360 |      - |      - |        - |            - |
| suite-mono | mono_generic_container_sort | `rust-native`  | 447,840 |    351,424 |      - |      - |        - |            - |
| suite-mono | mono_generic_container_sort | `blood-native` | 245,032 |    245,032 |      - |      - |        - |            - |

## Unresolved P0 Findings

| Severity          | Category | Suite      | Workload                    | Target vs Competitor           |  Ratio | Reason                                                    |
| ----------------- | -------- | ---------- | --------------------------- | ------------------------------ | -----: | --------------------------------------------------------- |
| P0 CRITICAL >=10x | speed    | suite-mono | mono_aos_struct_scan        | `tky-native` vs `rust-native`  | 13.85x | CRITICAL >=10x speed regression (13.849x vs rust-native)  |
| P0 CRITICAL >=10x | speed    | suite-mono | mono_aos_struct_scan        | `tky-native` vs `blood-native` | 17.86x | CRITICAL >=10x speed regression (17.861x vs blood-native) |
| P0                | speed    | suite-mono | mono_narrow_array_i8_f32    | `tky-native` vs `rust-native`  |  9.65x | P0 >=5x speed regression (9.649x vs rust-native)          |
| P0 CRITICAL >=10x | speed    | suite-mono | mono_narrow_array_i8_f32    | `tky-native` vs `blood-native` | 13.18x | CRITICAL >=10x speed regression (13.18x vs blood-native)  |
| P0                | speed    | suite-mono | mono_generic_hof_pipeline   | `tky-native` vs `blood-native` |  5.45x | P0 >=5x speed regression (5.446x vs blood-native)         |
| P0 CRITICAL >=10x | speed    | suite-mono | mono_generic_container_sort | `tky-native` vs `rust-native`  | 12.64x | CRITICAL >=10x speed regression (12.641x vs rust-native)  |
| P0                | speed    | suite-mono | mono_generic_container_sort | `tky-native` vs `blood-native` |  9.74x | P0 >=5x speed regression (9.739x vs blood-native)         |

## Unresolved P1 Findings

| Severity | Category | Suite      | Workload                  | Target vs Competitor          | Ratio | Reason                                     |
| -------- | -------- | ---------- | ------------------------- | ----------------------------- | ----: | ------------------------------------------ |
| P1       | speed    | suite-mono | mono_generic_hof_pipeline | `tky-native` vs `rust-native` | 4.28x | P1 2x-5x speed gap (4.283x vs rust-native) |

## Pending FAIRNESS_AUDIT_NEEDED

None.

## 4-Axis Fairness Reverse-Audit Details

| Workload                    | Pair                          | Category      | Ratio | Status        | impl_alloc_copy                                                                                                                                           | api_buffering                                                                              | algorithm_equivalence                                                                              | build_opt_strip_flags                                                                                                                                                                         | Note                                                                                                          |
| --------------------------- | ----------------------------- | ------------- | ----: | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| mono_aos_struct_scan        | `tky-native` vs `rust-native` | size_raw      | 0.38x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line.               | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132.     | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin; Rust links std panic/formatting runtime (~448 KB raw), Tky links slim Zig tky_rt (~170 KB raw). | Tky smaller binary reflects slimmer C/Zig runtime vs Rust stdlib; algorithm and release flags are equivalent. |
| mono_aos_struct_scan        | `tky-native` vs `rust-native` | size_stripped | 0.48x | verified_fair | Equivalent 250,000 Particle structs in standard MutableArray/Array (Tky) vs Vec (Rust) vs Vec (Blood); single binary contains all 4 suite-mono workloads. | No Bytes/MutableBuffer; no extra I/O buffering; single stdout checksum line.               | Exact same LCG seed, 12 reflection/gravity passes, exact dyadic floats, checksum=290840730132.     | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B.                                                                                               | Verified fair under identical strip flags.                                                                    |
| mono_narrow_array_i8_f32    | `tky-native` vs `rust-native` | size_raw      | 0.38x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer).                                                   | Direct array element reads/writes; single stdout checksum line.                            | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608.                    | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin.                                                                                                 | Tky smaller binary reflects slimmer runtime vs Rust stdlib.                                                   |
| mono_narrow_array_i8_f32    | `tky-native` vs `rust-native` | size_stripped | 0.48x | verified_fair | Equivalent 1,000,000 U8 and 1,000,000 F32 elements in standard generic arrays (no Bytes/MutableBuffer).                                                   | Direct array element reads/writes; single stdout checksum line.                            | Exact same 4-pass 3-tap integer and dyadic f32 stencils, checksum=975099413608.                    | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B.                                                                                               | Verified fair under identical strip flags.                                                                    |
| mono_generic_hof_pipeline   | `tky-native` vs `rust-native` | size_raw      | 0.38x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements).                                                                 | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459.                                         | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin.                                                                                                 | Tky smaller binary reflects slimmer runtime vs Rust stdlib.                                                   |
| mono_generic_hof_pipeline   | `tky-native` vs `rust-native` | size_stripped | 0.48x | verified_fair | Equivalent materialized intermediate arrays for all 5 pipeline stages (200,000 elements).                                                                 | User-defined generic myMap/myFilter/myFold + stdlib map/fold; single stdout checksum line. | Exact same transformation pipeline, checksum=960118124459.                                         | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B.                                                                                               | Verified fair under identical strip flags.                                                                    |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_raw      | 0.38x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort.                                                            | No stdlib sort; explicit user-supplied comparator and generic binary search.               | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | tky --release --backend c vs rust opt-level=3 lto=thin vs blood --release --opt 3 --lto thin.                                                                                                 | Tky smaller binary reflects slimmer runtime vs Rust stdlib.                                                   |
| mono_generic_container_sort | `tky-native` vs `rust-native` | size_stripped | 0.48x | verified_fair | Equivalent single preallocated 100,000-element scratch buffer for explicit generic merge sort.                                                            | No stdlib sort; explicit user-supplied comparator and generic binary search.               | Exact same top-down recursive merge sort and 100,000 binary search queries, checksum=110107654299. | Same GNU strip 2.46.1 applied to temp copy: Tky 170,360 B vs Rust 351,424 B vs Blood 245,032 B.                                                                                               | Verified fair under identical strip flags.                                                                    |

## Justified N/A Entries

| Suite      | Workload                    | Target       | Reason         |
| ---------- | --------------------------- | ------------ | -------------- |
| suite-mono | mono_aos_struct_scan        | `nsh-native` | NSH is UI-only |
| suite-mono | mono_narrow_array_i8_f32    | `nsh-native` | NSH is UI-only |
| suite-mono | mono_generic_hof_pipeline   | `nsh-native` | NSH is UI-only |
| suite-mono | mono_generic_container_sort | `nsh-native` | NSH is UI-only |
