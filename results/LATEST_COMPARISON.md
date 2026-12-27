# Benchmark Run Comparison: `monomorphization-361bed60` -> `20261227T051211Z-361bed60`

> **Single-host CPU check passed**: Both `prev` and `curr` ran on **AMD Ryzen 5 9600X 6-Core Processor** (`nixos` -> `nixos`, 12 logical CPUs).

- **Previous**: `monomorphization-361bed60` (tky `361bed60`, `results/monomorphization-361bed60.json`)
- **Current**: `20261227T051211Z-361bed60` (tky `361bed60`, `results/runs/20261227T051211Z-361bed60.json`)

## Executive Summary

| Metric                                            | Value                                                             |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| Common / Added / Removed workloads                | 4 / 0 / 0 (12 paired rows)                                        |
| `tky-*` runtime geomean speedup                   | **1.00x** (4 paired rows)                                         |
| `tky-*` runtime median speedup                    | **1.00x**                                                         |
| P0 findings (CRITICAL >=10x)                      | 7 -> 7 (0) [crit: 4 -> 4 (0)]                                     |
| P1 findings                                       | 1 -> 1 (0)                                                        |
| Fairness verified / pending                       | 8 -> 8 / 0 -> 0                                                   |
| Perceus RC leaks                                  | 0 -> 0 (0)                                                        |
| Aggregate compile time (`tky-*`)                  | 546.08 -> 559.68 ms (+13.60, +2.49%)                              |
| Aggregate native raw / stripped (`tky-native`)    | 681,504 -> 681,504 B (0, 0.00%) / 681,440 -> 681,440 B (0, 0.00%) |
| Aggregate Wasm raw / zst / gz / br (`tky-wasm-*`) | - / - / - / -                                                     |
| Aggregate peak RSS (`tky-*`)                      | 129040.00 -> 129180.00 KiB (+140.00, +0.11%)                      |

## Key Improvements

None.

## Key Regressions

None.

## Per-Workload Detailed Diff

| Suite      | Workload                    | Target         | Runtime `prev -> curr`              | `tky/rust`       | `tky/blood`      | Peak RSS Δ                                 | Binary & Wasm Size Δ                                                         | Compile Time Δ                             |
| ---------- | --------------------------- | -------------- | ----------------------------------- | ---------------- | ---------------- | ------------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------ |
| suite-mono | mono_aos_struct_scan        | `tky-native`   | 109.51 -> 109.13 ms (1.00x, -0.35%) | 13.45x -> 13.85x | 17.72x -> 17.86x | 37440.00 -> 37380.00 KiB (-60.00, -0.16%)  | raw 170,376 -> 170,376 B (0, 0.00%)<br>strip 170,360 -> 170,360 B (0, 0.00%) | 136.52 -> 139.92 ms (+3.40, +2.49%)        |
| suite-mono | mono_aos_struct_scan        | `rust-native`  | 8.14 -> 7.88 ms (1.03x, -3.19%)     | -                | -                | 9844.00 -> 9900.00 KiB (+56.00, +0.57%)    | raw 447,840 -> 447,840 B (0, 0.00%)<br>strip 351,424 -> 351,424 B (0, 0.00%) | 10.29 -> 1640.64 ms (+1630.35, +15844.02%) |
| suite-mono | mono_aos_struct_scan        | `blood-native` | 6.18 -> 6.11 ms (1.01x, -1.13%)     | -                | -                | 9836.00 -> 9900.00 KiB (+64.00, +0.65%)    | raw 245,032 -> 245,032 B (0, 0.00%)<br>strip 245,032 -> 245,032 B (0, 0.00%) | 95.64 -> 267.57 ms (+171.93, +179.77%)     |
| suite-mono | mono_narrow_array_i8_f32    | `tky-native`   | 133.77 -> 133.25 ms (1.00x, -0.39%) | 9.62x -> 9.65x   | 13.03x -> 13.18x | 33788.00 -> 33808.00 KiB (+20.00, +0.06%)  | raw 170,376 -> 170,376 B (0, 0.00%)<br>strip 170,360 -> 170,360 B (0, 0.00%) | 136.52 -> 139.92 ms (+3.40, +2.49%)        |
| suite-mono | mono_narrow_array_i8_f32    | `rust-native`  | 13.90 -> 13.81 ms (1.01x, -0.65%)   | -                | -                | 11764.00 -> 11788.00 KiB (+24.00, +0.20%)  | raw 447,840 -> 447,840 B (0, 0.00%)<br>strip 351,424 -> 351,424 B (0, 0.00%) | 10.29 -> 1640.64 ms (+1630.35, +15844.02%) |
| suite-mono | mono_narrow_array_i8_f32    | `blood-native` | 10.27 -> 10.11 ms (1.02x, -1.56%)   | -                | -                | 9824.00 -> 9772.00 KiB (-52.00, -0.53%)    | raw 245,032 -> 245,032 B (0, 0.00%)<br>strip 245,032 -> 245,032 B (0, 0.00%) | 95.64 -> 267.57 ms (+171.93, +179.77%)     |
| suite-mono | mono_generic_hof_pipeline   | `tky-native`   | 20.07 -> 20.26 ms (0.99x, +0.95%)   | 4.07x -> 4.28x   | 5.23x -> 5.45x   | 33556.00 -> 33756.00 KiB (+200.00, +0.60%) | raw 170,376 -> 170,376 B (0, 0.00%)<br>strip 170,360 -> 170,360 B (0, 0.00%) | 136.52 -> 139.92 ms (+3.40, +2.49%)        |
| suite-mono | mono_generic_hof_pipeline   | `rust-native`  | 4.93 -> 4.73 ms (1.04x, -4.06%)     | -                | -                | 13996.00 -> 13964.00 KiB (-32.00, -0.23%)  | raw 447,840 -> 447,840 B (0, 0.00%)<br>strip 351,424 -> 351,424 B (0, 0.00%) | 10.29 -> 1640.64 ms (+1630.35, +15844.02%) |
| suite-mono | mono_generic_hof_pipeline   | `blood-native` | 3.84 -> 3.72 ms (1.03x, -3.12%)     | -                | -                | 9836.00 -> 9900.00 KiB (+64.00, +0.65%)    | raw 245,032 -> 245,032 B (0, 0.00%)<br>strip 245,032 -> 245,032 B (0, 0.00%) | 95.64 -> 267.57 ms (+171.93, +179.77%)     |
| suite-mono | mono_generic_container_sort | `tky-native`   | 156.14 -> 156.50 ms (1.00x, +0.23%) | 12.50x -> 12.64x | 9.69x -> 9.74x   | 24256.00 -> 24236.00 KiB (-20.00, -0.08%)  | raw 170,376 -> 170,376 B (0, 0.00%)<br>strip 170,360 -> 170,360 B (0, 0.00%) | 136.52 -> 139.92 ms (+3.40, +2.49%)        |
| suite-mono | mono_generic_container_sort | `rust-native`  | 12.49 -> 12.38 ms (1.01x, -0.88%)   | -                | -                | 6764.00 -> 6668.00 KiB (-96.00, -1.42%)    | raw 447,840 -> 447,840 B (0, 0.00%)<br>strip 351,424 -> 351,424 B (0, 0.00%) | 10.29 -> 1640.64 ms (+1630.35, +15844.02%) |
| suite-mono | mono_generic_container_sort | `blood-native` | 16.11 -> 16.07 ms (1.00x, -0.25%)   | -                | -                | 6636.00 -> 6572.00 KiB (-64.00, -0.96%)    | raw 245,032 -> 245,032 B (0, 0.00%)<br>strip 245,032 -> 245,032 B (0, 0.00%) | 95.64 -> 267.57 ms (+171.93, +179.77%)     |

## Added Workloads

None.

## Removed Workloads

None.
