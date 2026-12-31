# Benchmark Run Comparison: `20261231T002934Z-85d8d339` -> `20261231T091820Z-f438fb49`

> **Single-host CPU check passed**: Both `prev` and `curr` ran on **AMD Ryzen 5 9600X 6-Core Processor** (`nixos` -> `nixos`, 12 logical CPUs).

- **Previous**: `20261231T002934Z-85d8d339` (tky `85d8d339`, `results/latest.json`)
- **Current**: `20261231T091820Z-f438fb49` (tky `f438fb49`, `results/runs/20261231T091820Z-f438fb49.json`)
- **Mode**: `significant`
- **CPU Pin**: `off` -> `off`

## Executive Summary

| Metric | Value |
| --- | --- |
| Compare mode | `significant` |
| Summary | correctness=0, regressions=15, improvements=35, inconclusive=15, within_noise=149, unchanged=2 |
| Common / Added / Removed workloads | 26 / 0 / 0 (170 paired rows) |
| `tky-*` runtime geomean speedup | **1.01x** (54 paired rows) |
| `tky-*` runtime median speedup | **0.99x** |
| P0 findings (CRITICAL >=10x) | 74 -> 74 (0) [crit: 40 -> 40 (0)] |
| P1 findings | 75 -> 79 (+4) |
| Competitor speed gaps (non-JSPI >=1.50x) | runtime=7, compile_cli=11, scaling=0 (separated JSPI=9, Wasm size=129) |
| Fairness verified / pending | 152 -> 149 / 0 -> 0 |
| Perceus RC leaks | 0 -> 0 (0) |
| Aggregate compile time (`tky-*`) | 2109.95 -> 2132.71 ms (+22.76, +1.08%) |
| Aggregate native raw / stripped (`tky-native`) | 13,055,576 -> 13,166,824 B (+111,248, +0.85%) / 13,030,720 -> 13,142,008 B (+111,288, +0.85%) |
| Aggregate Wasm raw / zst / gz / br (`tky-wasm-*`) | 3,390,794 -> 3,347,205 B (-43,589, -1.29%) / 921,596 -> 917,665 B (-3,931, -0.43%) / 1,068,114 -> 1,060,439 B (-7,675, -0.72%) / 865,737 -> 862,127 B (-3,610, -0.42%) |
| Aggregate peak RSS (`tky-*`) | 1460220.00 -> 1469948.00 KiB (+9728.00, +0.67%) |

## Correctness Signals

None.

## Significant Improvements

> Showing top 15 of 35 items (sorted by |delta%|). Pass `--all-highlights` to inline all 35 items, or expand the remaining 20 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-ui | pokedex_filter | `tky-native` | compile | 557.01 -> 415.90 ms (-25.33%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | compile | 438.76 -> 365.18 ms (-16.77%) |
| suite-std | value_parsers | `tky-wasm-jspi` | compile | 1757.81 -> 1473.41 ms (-16.18%) |
| suite-std | value_parsers | `tky-wasm-cm` | compile | 1569.67 -> 1340.23 ms (-14.62%) |
| suite-core | w2_adt_memory | `tky-native` | runtime | 13.44 -> 11.48 ms (1.17x, -14.58%, p=0.01) |
| suite-std | value_parsers | `tky-native` | compile | 1678.38 -> 1448.85 ms (-13.68%) |
| suite-ui | pokedex_filter | `tky-native` | runtime | 3.50 -> 3.03 ms (1.16x, -13.43%, p=0.01) |
| suite-std | wasm_boundary_arena | `tky-native` | compile | 529.89 -> 463.55 ms (-12.52%) |
| suite-std | collections_core | `tky-wasm-cm` | compile | 1890.99 -> 1678.85 ms (-11.22%) |
| suite-std | collections_core | `tky-wasm-jspi` | compile | 1875.12 -> 1677.32 ms (-10.55%) |
| suite-core | w2_adt_memory__dev | `tky-native` | rss | 23260.00 -> 21008.00 KiB (-9.68%) |
| suite-core | w2_adt_memory | `tky-native` | rss | 23184.00 -> 20956.00 KiB (-9.61%) |
| suite-ui | pokedex_ui | `tky-native` | runtime | 59.55 -> 54.35 ms (1.10x, -8.73%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | runtime | 26.74 -> 24.42 ms (1.10x, -8.68%, p=0.01) |
| suite-std | collections_core__dev | `tky-native` | size_raw | 262,520 -> 241,608 B (-7.97%) |

<details>
<summary>Remaining 20 of 35 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-std | collections_core | `tky-native` | compile | 1968.27 -> 1811.65 ms (-7.96%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | compile | 2135.89 -> 1968.05 ms (-7.86%) |
| suite-ui | media_svg_canvas | `tky-native` | runtime | 5.48 -> 5.05 ms (1.09x, -7.85%, p=0.01) |
| suite-std | crypto_compress | `tky-native` | compile | 1556.09 -> 1442.00 ms (-7.33%) |
| suite-std | collections_core | `tky-wasm-cm` | size_raw | 153,923 -> 143,007 B (-7.09%) |
| suite-std | collections_core__dev | `tky-native` | compile | 1404.22 -> 1307.88 ms (-6.86%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | compile | 2223.45 -> 2081.04 ms (-6.40%) |
| suite-std | collections_core | `tky-wasm-jspi` | size_raw | 137,703 -> 128,900 B (-6.39%) |
| suite-std | text_unicode_glob_regex | `tky-native` | compile | 2226.10 -> 2085.13 ms (-6.33%) |
| suite-std | serde_schema_formats | `tky-native` | compile | 2377.33 -> 2229.12 ms (-6.23%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | compile | 2170.49 -> 2043.27 ms (-5.86%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | runtime | 4.23 -> 3.99 ms (1.06x, -5.67%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | compile | 2218.03 -> 2098.24 ms (-5.40%) |
| suite-std | collections_core | `tky-native` | size_raw | 153,624 -> 146,720 B (-4.49%) |
| suite-std | crypto_compress | `tky-native` | runtime | 4.38 -> 4.19 ms (1.05x, -4.34%, p=0.01) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | runtime | 10.57 -> 10.18 ms (1.04x, -3.69%, p=0.01) |
| suite-std | collections_core__dev | `tky-native` | runtime | 15.78 -> 15.23 ms (1.04x, -3.49%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | size_raw | 465,982 -> 450,885 B (-3.24%) |
| suite-std | serde_schema_formats | `tky-native` | size_raw | 425,400 -> 413,656 B (-2.76%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | size_raw | 454,414 -> 442,399 B (-2.64%) |

</details>

## Significant Regressions

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-std | serde_schema_formats | `tky-native` | runtime | 21.29 -> 24.28 ms (0.88x, +14.04%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | runtime | 39.86 -> 44.70 ms (0.89x, +12.14%, p=0.01) |
| suite-std | value_parsers | `tky-wasm-cm` | rss | 20008.00 -> 21408.00 KiB (+7.00%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | rss | 20140.00 -> 21500.00 KiB (+6.75%) |
| suite-core | w1_pure_cpu__dev | `tky-native` | runtime | 132.13 -> 140.62 ms (0.94x, +6.43%, p=0.01) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | rss | 20316.00 -> 21564.00 KiB (+6.14%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | rss | 20168.00 -> 21244.00 KiB (+5.34%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | rss | 20560.00 -> 21600.00 KiB (+5.06%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | runtime | 75.73 -> 78.90 ms (0.96x, +4.19%, p=0.01) |
| suite-parallel | fiber_spawn_join | `tky-native` | size_raw | 369,656 -> 378,112 B (+2.29%) |
| suite-parallel | parallel_map_chunked | `tky-native` | size_raw | 369,656 -> 378,112 B (+2.29%) |
| suite-parallel | work_stealing_scale | `tky-native` | size_raw | 369,656 -> 378,112 B (+2.29%) |
| suite-parallel | rpc_pubsub | `tky-native` | size_raw | 369,656 -> 378,112 B (+2.29%) |
| suite-ui | pokedex_ui | `tky-native` | size_raw | 1,964,072 -> 2,007,896 B (+2.23%) |
| suite-ui | pokedex_filter | `tky-native` | size_raw | 1,964,072 -> 2,007,896 B (+2.23%) |

## Competitor Speed Gaps (Current Run vs Faster Peers)

> Surfaces items where the **current run** remains **>= 1.50x slower** than the fastest comparable peer (**P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x) alongside the self-trend (`prev -> curr`), so workloads that improved relative to `prev` are not mistaken for competitive parity. `tky-wasm-jspi` startup-floor rows and Wasm-GC size gaps are separated below.

| Suite | Workload | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | ---: | --- | --- | --- |
| suite-std | collections_core__dev | `tky-native` | 15.23 | `go-native` (4.74 ms, **3.21x**) | P1 | improved 1.04x (15.78 -> 15.23 ms), still 3.21x slower than go-native |
| suite-std | collections_core | `tky-native` | 5.11 | `blood-native` (2.14 ms, **2.39x**) | P1 | flat 1.02x (5.19 -> 5.11 ms, within noise), still 2.39x slower than blood-native |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 3.99 | `rust-native` (1.72 ms, **2.32x**) | P1 | improved 1.06x (4.23 -> 3.99 ms), still 2.32x slower than rust-native |
| suite-std | collections_core | `tky-wasm-cm` | 10.19 | `blood-wasm` (4.63 ms, **2.20x**) | P1 | inconclusive 0.92x (9.38 -> 10.19 ms), still 2.20x slower than blood-wasm |
| suite-parallel | rpc_pubsub | `tky-native` | 2.43 | `blood-native` (1.47 ms, **1.65x**) | Watch | flat 0.97x (2.36 -> 2.43 ms, within noise), still 1.65x slower than blood-native |
| suite-ui | pokedex_filter | `tky-native` | 3.03 | `rust-native` (1.97 ms, **1.54x**) | Watch | improved 1.16x (3.50 -> 3.03 ms), still 1.54x slower than rust-native |
| suite-std | serde_schema_formats | `tky-native` | 24.28 | `rust-native` (16.18 ms, **1.50x**) | Watch | regressed 0.88x (21.29 -> 24.28 ms), now 1.50x slower than rust-native |

### Compile & CLI Speed Gaps (`suite-compile` / `cli_commands`)

| Source | Workload | Metric | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 1097.45 | `js-node` (71.23 ms, **15.41x**) | **P0** | improved 1.21x (1324.71 -> 1097.45 ms), still 15.41x slower than js-node |
| `cli_commands` | dag_65pkg | `fmt (warm)` | `tky-native` | 33.32 | `moonbit-native` (4.39 ms, **7.59x**) | **P0** | regressed 0.92x (30.62 -> 33.32 ms), now 7.59x slower than moonbit-native |
| `cli_commands` | dag_65pkg | `fmt (cold)` | `tky-native` | 34.95 | `go-native` (8.59 ms, **4.07x**) | P1 | regressed 0.90x (31.34 -> 34.95 ms), now 4.07x slower than go-native |
| `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 250.43 | `js-node` (66.69 ms, **3.76x**) | P1 | improved 1.66x (414.68 -> 250.43 ms), still 3.76x slower than js-node |
| `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 584.39 | `rust-native` (174.77 ms, **3.34x**) | P1 | improved 1.55x (904.07 -> 584.39 ms), still 3.34x slower than rust-native |
| `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 5.75 | `go-native` (1.89 ms, **3.04x**) | P1 | regressed 0.89x (5.11 -> 5.75 ms), now 3.04x slower than go-native |
| `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 6.45 | `go-native` (2.21 ms, **2.92x**) | P1 | flat 0.97x (6.27 -> 6.45 ms), still 2.92x slower than go-native |
| `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 146.29 | `rust-native` (63.14 ms, **2.32x**) | P1 | improved 1.11x (163.06 -> 146.29 ms), still 2.32x slower than rust-native |
| `cli_commands` | dag_65pkg | `prove (cold)` | `tky-native` | 617.98 | `blood-native` (290.87 ms, **2.12x**) | P1 | regressed 0.89x (551.14 -> 617.98 ms), now 2.12x slower than blood-native |
| `cli_commands` | dag_65pkg | `prove (warm)` | `tky-native` | 577.81 | `blood-native` (288.34 ms, **2.00x**) | P1 | flat 0.96x (552.41 -> 577.81 ms), still 2.00x slower than blood-native |
| `cli_commands` | dag_12pkg | `check (cold)` | `tky-native` | 73.37 | `blood-native` (38.84 ms, **1.89x**) | Watch | improved 1.53x (112.11 -> 73.37 ms), still 1.89x slower than blood-native |

_Separated structural noise: 9 `tky-wasm-jspi` rows (26.88–48.50 ms, 2.02x–9.74x; Node.js ~105 ms startup floor) and 129 Wasm `size_*` findings (see `results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers`)._

## Inconclusive / High-Variance

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-core | w2_adt_memory__dev | `tky-native` | runtime | 15.06 -> 12.05 ms (1.25x, -19.99%, p=0.15) |
| suite-std | wasm_boundary_arena | `tky-native` | runtime | 2.29 -> 1.98 ms (1.16x, -13.54%, p=0.10) |
| suite-std | collections_core | `tky-wasm-cm` | runtime | 9.38 -> 10.19 ms (0.92x, +8.64%, p=0.80) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | runtime | 10.15 -> 11.00 ms (0.92x, +8.37%, p=0.31) |
| suite-parallel | fiber_spawn_join | `tky-native` | runtime | 3.45 -> 3.20 ms (1.08x, -7.25%, p=0.21) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | runtime | 52.42 -> 55.81 ms (0.94x, +6.47%, p=0.55) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | runtime | 43.32 -> 46.11 ms (0.94x, +6.44%, p=0.55) |
| suite-std | value_parsers | `tky-wasm-cm` | runtime | 15.16 -> 14.19 ms (1.07x, -6.40%, p=0.10) |
| suite-std | collections_core | `tky-wasm-jspi` | runtime | 41.53 -> 39.46 ms (1.05x, -4.98%, p=0.15) |
| suite-parallel | parallel_map_chunked | `tky-native` | runtime | 2.62 -> 2.73 ms (0.96x, +4.20%, p=0.22) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | runtime | 46.76 -> 48.50 ms (0.96x, +3.72%, p=0.31) |
| suite-core | w4_effect_handlers | `tky-native` | runtime | 1.13 -> 1.17 ms (0.97x, +3.54%, p=0.46) |
| suite-std | value_parsers | `tky-native` | runtime | 8.53 -> 8.83 ms (0.97x, +3.52%, p=1.00) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | runtime | 5.14 -> 4.97 ms (1.03x, -3.31%, p=0.75) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | runtime | 26.09 -> 26.88 ms (0.97x, +3.03%, p=1.00) |

## Per-Workload Detailed Diff

| Suite | Workload | Target | Runtime `prev -> curr` | Verdict | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | Peak RSS Δ | Binary & Wasm Size Δ | Compile Time Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| suite-core | w1_pure_cpu | `tky-native` | 99.29 -> 100.05 ms (0.99x, +0.77%) | within_noise (mwu-exact p=0.52) | 0.75x -> 0.74x | 1.22x -> 1.22x | 0.80x -> 0.80x | 1.21x -> 1.22x | 0.37x -> 0.38x | 2352.00 -> 2328.00 KiB (-24.00, -1.02%) | raw 86,424 -> 88,080 B (+1,656, +1.92%)<br>strip 86,408 -> 88,064 B (+1,656, +1.92%) | 714.10 -> 725.08 ms (+10.98, +1.54%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 127.68 -> 129.25 ms (0.99x, +1.23%) | within_noise (mwu-exact p=0.55) | - | 0.82x -> 0.97x | 0.78x -> 0.87x | - | - | 20568.00 -> 21556.00 KiB (+988.00, +4.80%) | raw 85,041 -> 85,203 B (+162, +0.19%)<br>zst 26,544 -> 26,694 B (+150, +0.57%)<br>gz 29,220 -> 29,362 B (+142, +0.49%)<br>br 24,941 -> 25,079 B (+138, +0.55%) | 581.16 -> 591.29 ms (+10.13, +1.74%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 153.23 -> 155.33 ms (0.99x, +1.37%) | within_noise (mwu-exact p=0.06) | - | 0.99x -> 1.17x | 0.94x -> 1.04x | - | - | 65240.00 -> 65352.00 KiB (+112.00, +0.17%) | raw 61,219 -> 61,323 B (+104, +0.17%)<br>zst 21,163 -> 21,267 B (+104, +0.49%)<br>gz 23,297 -> 23,396 B (+99, +0.42%)<br>br 19,914 -> 20,014 B (+100, +0.50%) | 554.16 -> 560.99 ms (+6.83, +1.23%) |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 155.04 -> 132.98 ms (1.17x, -14.23%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 17820.00 -> 18868.00 KiB (+1048.00, +5.88%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 664.29 -> 682.40 ms (+18.11, +2.73%) |
| suite-core | w1_pure_cpu | `blood-wasm` | 162.70 -> 148.91 ms (1.09x, -8.48%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 18592.00 -> 19820.00 KiB (+1228.00, +6.60%) | raw 17,819 -> 20,548 B (+2,729, +15.32%)<br>zst 7,445 -> 8,277 B (+832, +11.18%)<br>gz 8,016 -> 9,082 B (+1,066, +13.30%)<br>br 6,813 -> 7,644 B (+831, +12.20%) | 218.60 -> 3314.08 ms (+3095.48, +1416.05%) |
| suite-core | w1_pure_cpu | `rust-native` | 81.84 -> 82.34 ms (0.99x, +0.61%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 2216.00 -> 2264.00 KiB (+48.00, +2.17%) | raw 444,280 -> 444,840 B (+560, +0.13%)<br>strip 346,512 -> 347,072 B (+560, +0.16%) | 10.52 -> 10.87 ms (+0.35, +3.33%) |
| suite-core | w1_pure_cpu | `go-native` | 132.47 -> 135.58 ms (0.98x, +2.35%) | within_noise (mwu-exact p=0.03) | - | - | - | - | - | 2136.00 -> 2136.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,747 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.58 -> 38.41 ms (-0.17, -0.44%) |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.66 -> 81.91 ms (1.00x, +0.31%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 2188.00 -> 2164.00 KiB (-24.00, -1.10%) | raw 320,848 -> 320,848 B (0, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1143.20 -> 1139.27 ms (-3.93, -0.34%) |
| suite-core | w1_pure_cpu | `blood-native` | 124.65 -> 124.81 ms (1.00x, +0.13%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 1860.00 -> 1884.00 KiB (+24.00, +1.29%) | raw 129,104 -> 151,136 B (+22,032, +17.07%)<br>strip 129,104 -> 151,128 B (+22,024, +17.06%) | 72.28 -> 720.96 ms (+648.68, +897.45%) |
| suite-core | w1_pure_cpu | `js-node` | 264.92 -> 265.13 ms (1.00x, +0.08%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 66912.00 -> 67460.00 KiB (+548.00, +0.82%) | - | - |
| suite-core | w2_adt_memory | `tky-native` | 13.44 -> 11.48 ms (1.17x, -14.58%) | improvement (mwu-exact p=0.01) | 1.51x -> 1.32x | 0.92x -> 0.73x | 1.17x -> 0.95x | 1.19x -> 1.11x | 0.22x -> 0.19x | 23184.00 -> 20956.00 KiB (-2228.00, -9.61%) | raw 86,424 -> 88,080 B (+1,656, +1.92%)<br>strip 86,408 -> 88,064 B (+1,656, +1.92%) | 714.10 -> 725.08 ms (+10.98, +1.54%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 15.18 -> 14.91 ms (1.02x, -1.78%) | within_noise (mwu-exact p=0.84) | - | 0.68x -> 0.99x | 0.99x -> 0.98x | - | - | 38956.00 -> 40308.00 KiB (+1352.00, +3.47%) | raw 85,041 -> 85,203 B (+162, +0.19%)<br>zst 26,544 -> 26,694 B (+150, +0.57%)<br>gz 29,220 -> 29,362 B (+142, +0.49%)<br>br 24,941 -> 25,079 B (+138, +0.55%) | 581.16 -> 591.29 ms (+10.13, +1.74%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 44.05 -> 42.74 ms (1.03x, -2.97%) | within_noise (mwu-exact p=0.42) | - | 1.97x -> 2.84x | 2.86x -> 2.82x | - | - | 84404.00 -> 84620.00 KiB (+216.00, +0.26%) | raw 61,219 -> 61,323 B (+104, +0.17%)<br>zst 21,163 -> 21,267 B (+104, +0.49%)<br>gz 23,297 -> 23,396 B (+99, +0.42%)<br>br 19,914 -> 20,014 B (+100, +0.50%) | 554.16 -> 560.99 ms (+6.83, +1.23%) |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 22.36 -> 15.06 ms (1.48x, -32.65%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 45548.00 -> 37336.00 KiB (-8212.00, -18.03%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 664.29 -> 682.40 ms (+18.11, +2.73%) |
| suite-core | w2_adt_memory | `blood-wasm` | 15.38 -> 15.16 ms (1.01x, -1.43%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 30872.00 -> 31776.00 KiB (+904.00, +2.93%) | raw 19,153 -> 21,694 B (+2,541, +13.27%)<br>zst 7,914 -> 8,718 B (+804, +10.16%)<br>gz 8,556 -> 9,593 B (+1,037, +12.12%)<br>br 7,273 -> 8,009 B (+736, +10.12%) | 820.88 -> 141.59 ms (-679.29, -82.75%) |
| suite-core | w2_adt_memory | `rust-native` | 11.30 -> 10.35 ms (1.09x, -8.41%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 14488.00 -> 14496.00 KiB (+8.00, +0.06%) | raw 444,280 -> 444,840 B (+560, +0.13%)<br>strip 346,512 -> 347,072 B (+560, +0.16%) | 10.52 -> 10.87 ms (+0.35, +3.33%) |
| suite-core | w2_adt_memory | `go-native` | 8.88 -> 8.71 ms (1.02x, -1.91%) | within_noise (mwu-exact p=0.65) | - | - | - | - | - | 12632.00 -> 12632.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,747 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.58 -> 38.41 ms (-0.17, -0.44%) |
| suite-core | w2_adt_memory | `moonbit-native` | 14.64 -> 15.74 ms (0.93x, +7.51%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 20684.00 -> 20616.00 KiB (-68.00, -0.33%) | raw 320,848 -> 320,848 B (0, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1143.20 -> 1139.27 ms (-3.93, -0.34%) |
| suite-core | w2_adt_memory | `blood-native` | 11.52 -> 12.03 ms (0.96x, +4.43%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 14404.00 -> 14424.00 KiB (+20.00, +0.14%) | raw 129,104 -> 151,136 B (+22,032, +17.07%)<br>strip 129,104 -> 151,128 B (+22,024, +17.06%) | 72.28 -> 720.96 ms (+648.68, +897.45%) |
| suite-core | w2_adt_memory | `js-node` | 61.81 -> 61.48 ms (1.01x, -0.53%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 106732.00 -> 106592.00 KiB (-140.00, -0.13%) | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 7.74 -> 7.85 ms (0.99x, +1.42%) | within_noise (mwu-exact p=0.69) | 0.96x -> 0.96x | 1.06x -> 1.04x | 1.13x -> 1.15x | 1.01x -> 1.05x | 0.14x -> 0.14x | 9984.00 -> 10000.00 KiB (+16.00, +0.16%) | raw 86,424 -> 88,080 B (+1,656, +1.92%)<br>strip 86,408 -> 88,064 B (+1,656, +1.92%) | 714.10 -> 725.08 ms (+10.98, +1.54%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 10.38 -> 10.50 ms (0.99x, +1.16%) | within_noise (mwu-exact p=0.42) | - | 0.91x -> 0.91x | 0.77x -> 0.75x | - | - | 28328.00 -> 29268.00 KiB (+940.00, +3.32%) | raw 85,041 -> 85,203 B (+162, +0.19%)<br>zst 26,544 -> 26,694 B (+150, +0.57%)<br>gz 29,220 -> 29,362 B (+142, +0.49%)<br>br 24,941 -> 25,079 B (+138, +0.55%) | 581.16 -> 591.29 ms (+10.13, +1.74%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 34.95 -> 35.49 ms (0.98x, +1.55%) | within_noise (mwu-exact p=0.84) | - | 3.07x -> 3.08x | 2.59x -> 2.55x | - | - | 72652.00 -> 72768.00 KiB (+116.00, +0.16%) | raw 61,219 -> 61,323 B (+104, +0.17%)<br>zst 21,163 -> 21,267 B (+104, +0.49%)<br>gz 23,297 -> 23,396 B (+99, +0.42%)<br>br 19,914 -> 20,014 B (+100, +0.50%) | 554.16 -> 560.99 ms (+6.83, +1.23%) |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 11.40 -> 11.53 ms (0.99x, +1.14%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 25208.00 -> 26216.00 KiB (+1008.00, +4.00%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 664.29 -> 682.40 ms (+18.11, +2.73%) |
| suite-core | w3_buffer_scan | `blood-wasm` | 13.52 -> 13.93 ms (0.97x, +3.03%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 26040.00 -> 27156.00 KiB (+1116.00, +4.29%) | raw 21,062 -> 21,282 B (+220, +1.04%)<br>zst 8,670 -> 8,628 B (-42, -0.48%)<br>gz 9,399 -> 9,467 B (+68, +0.72%)<br>br 7,976 -> 8,005 B (+29, +0.36%) | 833.70 -> 141.94 ms (-691.76, -82.97%) |
| suite-core | w3_buffer_scan | `rust-native` | 7.63 -> 7.45 ms (1.02x, -2.36%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 9884.00 -> 9860.00 KiB (-24.00, -0.24%) | raw 444,280 -> 444,840 B (+560, +0.13%)<br>strip 346,512 -> 347,072 B (+560, +0.16%) | 10.52 -> 10.87 ms (+0.35, +3.33%) |
| suite-core | w3_buffer_scan | `go-native` | 8.03 -> 8.17 ms (0.98x, +1.74%) | within_noise (mwu-exact p=0.17) | - | - | - | - | - | 10328.00 -> 10200.00 KiB (-128.00, -1.24%) | raw 2,378,747 -> 2,378,747 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.58 -> 38.41 ms (-0.17, -0.44%) |
| suite-core | w3_buffer_scan | `moonbit-native` | 7.30 -> 7.56 ms (0.97x, +3.56%) | inconclusive (mwu-exact p=0.50) | - | - | - | - | - | 9792.00 -> 9696.00 KiB (-96.00, -0.98%) | raw 320,848 -> 320,848 B (0, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1143.20 -> 1139.27 ms (-3.93, -0.34%) |
| suite-core | w3_buffer_scan | `blood-native` | 6.85 -> 6.85 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 9604.00 -> 9680.00 KiB (+76.00, +0.79%) | raw 129,104 -> 151,136 B (+22,032, +17.07%)<br>strip 129,104 -> 151,128 B (+22,024, +17.06%) | 72.28 -> 720.96 ms (+648.68, +897.45%) |
| suite-core | w3_buffer_scan | `js-node` | 54.99 -> 55.58 ms (0.99x, +1.07%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 76020.00 -> 75848.00 KiB (-172.00, -0.23%) | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 1.13 -> 1.17 ms (0.97x, +3.54%) | inconclusive (mwu-exact p=0.46) | 0.83x -> 0.82x | 1.01x -> 1.04x | 1.02x -> 1.05x | 1.01x -> 0.97x | 0.04x -> 0.04x | 2484.00 -> 2448.00 KiB (-36.00, -1.45%) | raw 86,424 -> 88,080 B (+1,656, +1.92%)<br>strip 86,408 -> 88,064 B (+1,656, +1.92%) | 714.10 -> 725.08 ms (+10.98, +1.54%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 3.30 -> 3.34 ms (0.99x, +1.21%) | within_noise (mwu-exact p=0.55) | - | 1.07x -> 1.11x | 1.25x -> 1.21x | - | - | 20560.00 -> 21600.00 KiB (+1040.00, +5.06%) | raw 85,041 -> 85,203 B (+162, +0.19%)<br>zst 26,544 -> 26,694 B (+150, +0.57%)<br>gz 29,220 -> 29,362 B (+142, +0.49%)<br>br 24,941 -> 25,079 B (+138, +0.55%) | 581.16 -> 591.29 ms (+10.13, +1.74%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 26.09 -> 26.88 ms (0.97x, +3.03%) | inconclusive (mwu-exact p=1.00) | - | 8.44x -> 8.96x | 9.92x -> 9.74x | - | - | 63640.00 -> 63632.00 KiB (-8.00, -0.01%) | raw 61,219 -> 61,323 B (+104, +0.17%)<br>zst 21,163 -> 21,267 B (+104, +0.49%)<br>gz 23,297 -> 23,396 B (+99, +0.42%)<br>br 19,914 -> 20,014 B (+100, +0.50%) | 554.16 -> 560.99 ms (+6.83, +1.23%) |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 3.09 -> 3.00 ms (1.03x, -2.91%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 17748.00 -> 19136.00 KiB (+1388.00, +7.82%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 664.29 -> 682.40 ms (+18.11, +2.73%) |
| suite-core | w4_effect_handlers | `blood-wasm` | 2.63 -> 2.76 ms (0.95x, +4.94%) | inconclusive (mwu-exact p=0.39) | - | - | - | - | - | 18448.00 -> 19948.00 KiB (+1500.00, +8.13%) | raw 17,870 -> 20,637 B (+2,767, +15.48%)<br>zst 7,382 -> 8,259 B (+877, +11.88%)<br>gz 7,967 -> 9,074 B (+1,107, +13.89%)<br>br 6,790 -> 7,623 B (+833, +12.27%) | 806.28 -> 113.95 ms (-692.33, -85.87%) |
| suite-core | w4_effect_handlers | `rust-native` | 1.12 -> 1.21 ms (0.93x, +8.04%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2240.00 -> 2276.00 KiB (+36.00, +1.61%) | raw 444,280 -> 444,840 B (+560, +0.13%)<br>strip 346,512 -> 347,072 B (+560, +0.16%) | 10.52 -> 10.87 ms (+0.35, +3.33%) |
| suite-core | w4_effect_handlers | `go-native` | 1.36 -> 1.42 ms (0.96x, +4.41%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 2136.00 -> 2136.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,747 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.58 -> 38.41 ms (-0.17, -0.44%) |
| suite-core | w4_effect_handlers | `moonbit-native` | 1.12 -> 1.12 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 2188.00 -> 2180.00 KiB (-8.00, -0.37%) | raw 320,848 -> 320,848 B (0, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1143.20 -> 1139.27 ms (-3.93, -0.34%) |
| suite-core | w4_effect_handlers | `blood-native` | 1.11 -> 1.11 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 1860.00 -> 1936.00 KiB (+76.00, +4.09%) | raw 129,104 -> 151,136 B (+22,032, +17.07%)<br>strip 129,104 -> 151,128 B (+22,024, +17.06%) | 72.28 -> 720.96 ms (+648.68, +897.45%) |
| suite-core | w4_effect_handlers | `js-node` | 28.55 -> 28.51 ms (1.00x, -0.14%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 61152.00 -> 61376.00 KiB (+224.00, +0.37%) | - | - |
| suite-core | w5_simd_math | `tky-native` | 3.64 -> 3.70 ms (0.98x, +1.65%) | within_noise (mwu-exact p=0.28) | 0.95x -> 0.94x | 1.04x -> 1.05x | 1.27x -> 1.28x | 0.97x -> 0.93x | 0.09x -> 0.09x | 2356.00 -> 2348.00 KiB (-8.00, -0.34%) | raw 86,424 -> 88,080 B (+1,656, +1.92%)<br>strip 86,408 -> 88,064 B (+1,656, +1.92%) | 714.10 -> 725.08 ms (+10.98, +1.54%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | 6.70 -> 6.77 ms (0.99x, +1.04%) | within_noise (mwu-exact p=0.42) | - | 1.11x -> 1.13x | 1.22x -> 1.17x | - | - | 20168.00 -> 21244.00 KiB (+1076.00, +5.34%) | raw 85,041 -> 85,203 B (+162, +0.19%)<br>zst 26,544 -> 26,694 B (+150, +0.57%)<br>gz 29,220 -> 29,362 B (+142, +0.49%)<br>br 24,941 -> 25,079 B (+138, +0.55%) | 581.16 -> 591.29 ms (+10.13, +1.74%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 30.72 -> 30.60 ms (1.00x, -0.39%) | within_noise (mwu-exact p=0.84) | - | 5.10x -> 5.09x | 5.62x -> 5.28x | - | - | 64940.00 -> 64784.00 KiB (-156.00, -0.24%) | raw 61,219 -> 61,323 B (+104, +0.17%)<br>zst 21,163 -> 21,267 B (+104, +0.49%)<br>gz 23,297 -> 23,396 B (+99, +0.42%)<br>br 19,914 -> 20,014 B (+100, +0.50%) | 554.16 -> 560.99 ms (+6.83, +1.23%) |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 6.02 -> 6.01 ms (1.00x, -0.17%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 17612.00 -> 19108.00 KiB (+1496.00, +8.49%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 664.29 -> 682.40 ms (+18.11, +2.73%) |
| suite-core | w5_simd_math | `blood-wasm` | 5.47 -> 5.79 ms (0.94x, +5.85%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 18648.00 -> 19968.00 KiB (+1320.00, +7.08%) | raw 17,577 -> 20,575 B (+2,998, +17.06%)<br>zst 7,368 -> 8,319 B (+951, +12.91%)<br>gz 7,932 -> 9,134 B (+1,202, +15.15%)<br>br 6,755 -> 7,684 B (+929, +13.75%) | 810.26 -> 135.09 ms (-675.17, -83.33%) |
| suite-core | w5_simd_math | `rust-native` | 3.75 -> 4.00 ms (0.94x, +6.67%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2232.00 -> 2196.00 KiB (-36.00, -1.61%) | raw 444,280 -> 444,840 B (+560, +0.13%)<br>strip 346,512 -> 347,072 B (+560, +0.16%) | 10.52 -> 10.87 ms (+0.35, +3.33%) |
| suite-core | w5_simd_math | `go-native` | 3.85 -> 3.92 ms (0.98x, +1.82%) | within_noise (mwu-exact p=0.27) | - | - | - | - | - | 2136.00 -> 2136.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,747 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.58 -> 38.41 ms (-0.17, -0.44%) |
| suite-core | w5_simd_math | `moonbit-native` | 3.50 -> 3.54 ms (0.99x, +1.14%) | within_noise (mwu-exact p=0.23) | - | - | - | - | - | 2156.00 -> 2152.00 KiB (-4.00, -0.19%) | raw 320,848 -> 320,848 B (0, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1143.20 -> 1139.27 ms (-3.93, -0.34%) |
| suite-core | w5_simd_math | `blood-native` | 2.87 -> 2.89 ms (0.99x, +0.70%) | within_noise (mwu-exact p=0.38) | - | - | - | - | - | 1860.00 -> 1936.00 KiB (+76.00, +4.09%) | raw 129,104 -> 151,136 B (+22,032, +17.07%)<br>strip 129,104 -> 151,128 B (+22,024, +17.06%) | 72.28 -> 720.96 ms (+648.68, +897.45%) |
| suite-core | w5_simd_math | `js-node` | 39.35 -> 39.87 ms (0.99x, +1.32%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 69148.00 -> 69124.00 KiB (-24.00, -0.03%) | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 132.13 -> 140.62 ms (0.94x, +6.43%) | regression (mwu-exact p=0.01) | 0.86x -> 0.94x | 1.02x -> 1.08x | 0.84x -> 0.91x | 0.85x -> 0.90x | - | 2340.00 -> 2332.00 KiB (-8.00, -0.34%) | raw 95,496 -> 97,320 B (+1,824, +1.91%)<br>strip 88,424 -> 90,224 B (+1,800, +2.04%) | 498.24 -> 503.71 ms (+5.47, +1.10%) |
| suite-core | w1_pure_cpu__dev | `rust-native` | 154.97 -> 156.15 ms (0.99x, +0.76%) | within_noise (mwu-exact p=0.09) | - | - | - | - | - | 2200.00 -> 2160.00 KiB (-40.00, -1.82%) | raw 4,738,712 -> 4,739,288 B (+576, +0.01%)<br>strip 388,776 -> 389,352 B (+576, +0.15%) | 10.41 -> 10.58 ms (+0.17, +1.63%) |
| suite-core | w1_pure_cpu__dev | `go-native` | 153.43 -> 149.03 ms (1.03x, -2.87%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 2264.00 -> 2264.00 KiB (0.00, 0.00%) | raw 2,323,942 -> 2,323,958 B (+16, 0.00%)<br>strip 1,601,592 -> 1,601,592 B (0, 0.00%) | 50.72 -> 50.00 ms (-0.72, -1.42%) |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 129.92 -> 130.78 ms (0.99x, +0.66%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 2380.00 -> 2292.00 KiB (-88.00, -3.70%) | raw 865,808 -> 865,800 B (-8, 0.00%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 826.91 -> 829.90 ms (+2.99, +0.36%) |
| suite-core | w1_pure_cpu__dev | `blood-native` | 157.39 -> 154.92 ms (1.02x, -1.57%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 2292.00 -> 2112.00 KiB (-180.00, -7.85%) | raw 459,912 -> 406,720 B (-53,192, -11.57%)<br>strip 386,432 -> 321,744 B (-64,688, -16.74%) | 73.09 -> 154.18 ms (+81.09, +110.95%) |
| suite-core | w2_adt_memory__dev | `tky-native` | 15.06 -> 12.05 ms (1.25x, -19.99%) | inconclusive (mwu-exact p=0.15) | 1.06x -> 0.84x | 0.92x -> 0.71x | 1.04x -> 0.89x | 0.85x -> 0.68x | - | 23260.00 -> 21008.00 KiB (-2252.00, -9.68%) | raw 95,496 -> 97,320 B (+1,824, +1.91%)<br>strip 88,424 -> 90,224 B (+1,800, +2.04%) | 498.24 -> 503.71 ms (+5.47, +1.10%) |
| suite-core | w2_adt_memory__dev | `rust-native` | 17.73 -> 17.84 ms (0.99x, +0.62%) | within_noise (mwu-exact p=0.60) | - | - | - | - | - | 14632.00 -> 14640.00 KiB (+8.00, +0.05%) | raw 4,738,712 -> 4,739,288 B (+576, +0.01%)<br>strip 388,776 -> 389,352 B (+576, +0.15%) | 10.81 -> 10.93 ms (+0.12, +1.11%) |
| suite-core | w2_adt_memory__dev | `go-native` | 14.21 -> 14.29 ms (0.99x, +0.56%) | within_noise (mwu-exact p=0.60) | - | - | - | - | - | 12760.00 -> 12768.00 KiB (+8.00, +0.06%) | raw 2,323,942 -> 2,323,958 B (+16, 0.00%)<br>strip 1,601,592 -> 1,601,592 B (0, 0.00%) | 15.29 -> 14.91 ms (-0.38, -2.49%) |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 16.40 -> 16.96 ms (0.97x, +3.41%) | inconclusive (mwu-exact p=0.94) | - | - | - | - | - | 20704.00 -> 20784.00 KiB (+80.00, +0.39%) | raw 865,808 -> 865,800 B (-8, 0.00%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 41.68 -> 41.05 ms (-0.63, -1.51%) |
| suite-core | w2_adt_memory__dev | `blood-native` | 14.44 -> 13.57 ms (1.06x, -6.02%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 14708.00 -> 14644.00 KiB (-64.00, -0.44%) | raw 459,912 -> 406,720 B (-53,192, -11.57%)<br>strip 386,432 -> 321,744 B (-64,688, -16.74%) | 3.35 -> 16.90 ms (+13.55, +404.48%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | 9.04 -> 9.29 ms (0.97x, +2.77%) | within_noise (mwu-exact p=1.00) | 1.02x -> 1.02x | 0.39x -> 0.40x | 1.34x -> 1.39x | 1.10x -> 1.14x | 0.06x -> 0.06x | 9576.00 -> 9580.00 KiB (+4.00, +0.04%) | raw 93,280 -> 94,952 B (+1,672, +1.79%)<br>strip 93,264 -> 94,936 B (+1,672, +1.79%) | 574.88 -> 568.50 ms (-6.38, -1.11%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 10.15 -> 11.00 ms (0.92x, +8.37%) | inconclusive (mwu-exact p=0.31) | - | 0.09x -> 0.25x | 0.78x -> 0.85x | - | - | 28212.00 -> 29004.00 KiB (+792.00, +2.81%) | raw 90,588 -> 90,754 B (+166, +0.18%)<br>zst 28,161 -> 28,291 B (+130, +0.46%)<br>gz 31,213 -> 31,348 B (+135, +0.43%)<br>br 26,418 -> 26,500 B (+82, +0.31%) | 454.65 -> 437.70 ms (-16.95, -3.73%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 43.32 -> 46.11 ms (0.94x, +6.44%) | inconclusive (mwu-exact p=0.55) | - | 0.39x -> 1.04x | 3.33x -> 3.55x | - | - | 73424.00 -> 73536.00 KiB (+112.00, +0.15%) | raw 71,409 -> 71,517 B (+108, +0.15%)<br>zst 23,703 -> 23,813 B (+110, +0.46%)<br>gz 26,320 -> 26,433 B (+113, +0.43%)<br>br 22,275 -> 22,451 B (+176, +0.79%) | 408.34 -> 390.12 ms (-18.22, -4.46%) |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 110.92 -> 44.32 ms (2.50x, -60.04%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 50608.00 -> 84048.00 KiB (+33440.00, +66.08%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 679.19 -> 714.09 ms (+34.90, +5.14%) |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 13.00 -> 12.98 ms (1.00x, -0.15%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 26228.00 -> 26976.00 KiB (+748.00, +2.85%) | raw 21,958 -> 22,162 B (+204, +0.93%)<br>zst 9,077 -> 9,021 B (-56, -0.62%)<br>gz 9,834 -> 9,894 B (+60, +0.61%)<br>br 8,371 -> 8,403 B (+32, +0.38%) | 220.10 -> 133.18 ms (-86.92, -39.49%) |
| suite-mono | mono_aos_struct_scan | `rust-native` | 8.20 -> 8.13 ms (1.01x, -0.85%) | within_noise (mwu-exact p=0.88) | - | - | - | - | - | 9884.00 -> 9848.00 KiB (-36.00, -0.36%) | raw 447,272 -> 447,840 B (+568, +0.13%)<br>strip 350,864 -> 351,424 B (+560, +0.16%) | 10.82 -> 11.05 ms (+0.23, +2.13%) |
| suite-mono | mono_aos_struct_scan | `go-native` | 8.82 -> 9.13 ms (0.97x, +3.51%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 10388.00 -> 10324.00 KiB (-64.00, -0.62%) | raw 2,375,067 -> 2,375,067 B (0, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 38.97 -> 38.97 ms (0.00, 0.00%) |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 23.17 -> 23.18 ms (1.00x, +0.04%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 15568.00 -> 15572.00 KiB (+4.00, +0.03%) | raw 324,136 -> 324,136 B (0, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.84 -> 1186.23 ms (-2.61, -0.22%) |
| suite-mono | mono_aos_struct_scan | `blood-native` | 6.73 -> 6.69 ms (1.01x, -0.59%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 9616.00 -> 9700.00 KiB (+84.00, +0.87%) | raw 141,264 -> 160,488 B (+19,224, +13.61%)<br>strip 141,264 -> 160,480 B (+19,216, +13.60%) | 74.35 -> 606.06 ms (+531.71, +715.14%) |
| suite-mono | mono_aos_struct_scan | `js-node` | 140.12 -> 147.42 ms (0.95x, +5.21%) | inconclusive (mwu-exact p=1.00) | - | - | - | - | - | 278664.00 -> 278988.00 KiB (+324.00, +0.12%) | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 12.38 -> 12.31 ms (1.01x, -0.57%) | within_noise (mwu-exact p=0.84) | 0.84x -> 0.83x | 0.88x -> 0.87x | 1.17x -> 1.18x | 0.92x -> 0.88x | 0.16x -> 0.16x | 9612.00 -> 9600.00 KiB (-12.00, -0.12%) | raw 93,280 -> 94,952 B (+1,672, +1.79%)<br>strip 93,264 -> 94,936 B (+1,672, +1.79%) | 574.88 -> 568.50 ms (-6.38, -1.11%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 15.67 -> 15.66 ms (1.00x, -0.06%) | within_noise (mwu-exact p=0.84) | - | 0.65x -> 0.66x | 1.04x -> 1.06x | - | - | 30220.00 -> 31464.00 KiB (+1244.00, +4.12%) | raw 90,588 -> 90,754 B (+166, +0.18%)<br>zst 28,161 -> 28,291 B (+130, +0.46%)<br>gz 31,213 -> 31,348 B (+135, +0.43%)<br>br 26,418 -> 26,500 B (+82, +0.31%) | 454.65 -> 437.70 ms (-16.95, -3.73%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 42.98 -> 42.45 ms (1.01x, -1.23%) | within_noise (mwu-exact p=0.69) | - | 1.78x -> 1.79x | 2.87x -> 2.87x | - | - | 75808.00 -> 75996.00 KiB (+188.00, +0.25%) | raw 71,409 -> 71,517 B (+108, +0.15%)<br>zst 23,703 -> 23,813 B (+110, +0.46%)<br>gz 26,320 -> 26,433 B (+113, +0.43%)<br>br 22,275 -> 22,451 B (+176, +0.79%) | 408.34 -> 390.12 ms (-18.22, -4.46%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 24.14 -> 23.73 ms (1.02x, -1.70%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 27364.00 -> 28320.00 KiB (+956.00, +3.49%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 679.19 -> 714.09 ms (+34.90, +5.14%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 15.00 -> 14.79 ms (1.01x, -1.40%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 26032.00 -> 27064.00 KiB (+1032.00, +3.96%) | raw 24,509 -> 25,734 B (+1,225, +5.00%)<br>zst 9,660 -> 9,427 B (-233, -2.41%)<br>gz 10,510 -> 10,434 B (-76, -0.72%)<br>br 8,886 -> 8,749 B (-137, -1.54%) | 800.21 -> 129.46 ms (-670.75, -83.82%) |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 13.52 -> 13.96 ms (0.97x, +3.25%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 11804.00 -> 11816.00 KiB (+12.00, +0.10%) | raw 447,272 -> 447,840 B (+568, +0.13%)<br>strip 350,864 -> 351,424 B (+560, +0.16%) | 10.82 -> 11.05 ms (+0.23, +2.13%) |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 14.73 -> 14.85 ms (0.99x, +0.81%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 12308.00 -> 12244.00 KiB (-64.00, -0.52%) | raw 2,375,067 -> 2,375,067 B (0, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 38.97 -> 38.97 ms (0.00, 0.00%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 14.12 -> 14.07 ms (1.00x, -0.35%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 9764.00 -> 9776.00 KiB (+12.00, +0.12%) | raw 324,136 -> 324,136 B (0, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.84 -> 1186.23 ms (-2.61, -0.22%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 10.57 -> 10.43 ms (1.01x, -1.32%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 9616.00 -> 9700.00 KiB (+84.00, +0.87%) | raw 141,264 -> 160,488 B (+19,224, +13.61%)<br>strip 141,264 -> 160,480 B (+19,216, +13.60%) | 74.35 -> 606.06 ms (+531.71, +715.14%) |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | 77.79 -> 78.93 ms (0.99x, +1.47%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 78296.00 -> 78396.00 KiB (+100.00, +0.13%) | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 5.14 -> 4.97 ms (1.03x, -3.31%) | inconclusive (mwu-exact p=0.75) | 0.99x -> 0.96x | 0.56x -> 0.54x | 1.18x -> 1.08x | 1.05x -> 0.97x | 0.07x -> 0.07x | 8988.00 -> 8984.00 KiB (-4.00, -0.04%) | raw 93,280 -> 94,952 B (+1,672, +1.79%)<br>strip 93,264 -> 94,936 B (+1,672, +1.79%) | 574.88 -> 568.50 ms (-6.38, -1.11%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 7.84 -> 7.96 ms (0.98x, +1.53%) | within_noise (mwu-exact p=1.00) | - | 0.30x -> 0.40x | 0.94x -> 1.01x | - | - | 29820.00 -> 30968.00 KiB (+1148.00, +3.85%) | raw 90,588 -> 90,754 B (+166, +0.18%)<br>zst 28,161 -> 28,291 B (+130, +0.46%)<br>gz 31,213 -> 31,348 B (+135, +0.43%)<br>br 26,418 -> 26,500 B (+82, +0.31%) | 454.65 -> 437.70 ms (-16.95, -3.73%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 33.20 -> 33.97 ms (0.98x, +2.32%) | within_noise (mwu-exact p=0.55) | - | 1.25x -> 1.72x | 3.96x -> 4.33x | - | - | 75016.00 -> 75572.00 KiB (+556.00, +0.74%) | raw 71,409 -> 71,517 B (+108, +0.15%)<br>zst 23,703 -> 23,813 B (+110, +0.46%)<br>gz 26,320 -> 26,433 B (+113, +0.43%)<br>br 22,275 -> 22,451 B (+176, +0.79%) | 408.34 -> 390.12 ms (-18.22, -4.46%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 26.53 -> 19.71 ms (1.35x, -25.71%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 43272.00 -> 34128.00 KiB (-9144.00, -21.13%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 679.19 -> 714.09 ms (+34.90, +5.14%) |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 8.38 -> 7.85 ms (1.07x, -6.32%) | improvement (mwu-exact p=0.03) | - | - | - | - | - | 26236.00 -> 27272.00 KiB (+1036.00, +3.95%) | raw 23,583 -> 22,646 B (-937, -3.97%)<br>zst 9,810 -> 9,129 B (-681, -6.94%)<br>gz 10,605 -> 10,043 B (-562, -5.30%)<br>br 8,886 -> 8,449 B (-437, -4.92%) | 822.54 -> 164.37 ms (-658.17, -80.02%) |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 4.89 -> 5.13 ms (0.95x, +4.91%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 13980.00 -> 13992.00 KiB (+12.00, +0.09%) | raw 447,272 -> 447,840 B (+568, +0.13%)<br>strip 350,864 -> 351,424 B (+560, +0.16%) | 10.82 -> 11.05 ms (+0.23, +2.13%) |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 5.21 -> 5.16 ms (1.01x, -0.96%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 14740.00 -> 14676.00 KiB (-64.00, -0.43%) | raw 2,375,067 -> 2,375,067 B (0, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 38.97 -> 38.97 ms (0.00, 0.00%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 9.14 -> 9.17 ms (1.00x, +0.33%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 17528.00 -> 17492.00 KiB (-36.00, -0.21%) | raw 324,136 -> 324,136 B (0, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.84 -> 1186.23 ms (-2.61, -0.22%) |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 4.37 -> 4.61 ms (0.95x, +5.49%) | inconclusive (mwu-exact p=0.69) | - | - | - | - | - | 9680.00 -> 9752.00 KiB (+72.00, +0.74%) | raw 141,264 -> 160,488 B (+19,224, +13.61%)<br>strip 141,264 -> 160,480 B (+19,216, +13.60%) | 74.35 -> 606.06 ms (+531.71, +715.14%) |
| suite-mono | mono_generic_hof_pipeline | `js-node` | 68.66 -> 69.04 ms (0.99x, +0.55%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 132232.00 -> 131944.00 KiB (-288.00, -0.22%) | - | - |
| suite-mono | mono_generic_container_sort | `tky-native` | 14.84 -> 14.99 ms (0.99x, +1.01%) | within_noise (mwu-exact p=0.55) | 0.96x -> 0.95x | 0.69x -> 0.69x | 0.93x -> 0.89x | 1.25x -> 1.19x | 0.17x -> 0.17x | 6376.00 -> 6380.00 KiB (+4.00, +0.06%) | raw 93,280 -> 94,952 B (+1,672, +1.79%)<br>strip 93,264 -> 94,936 B (+1,672, +1.79%) | 574.88 -> 568.50 ms (-6.38, -1.11%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | 23.04 -> 23.07 ms (1.00x, +0.13%) | within_noise (mwu-exact p=0.69) | - | 0.35x -> 0.38x | 0.96x -> 0.96x | - | - | 25092.00 -> 26248.00 KiB (+1156.00, +4.61%) | raw 90,588 -> 90,754 B (+166, +0.18%)<br>zst 28,161 -> 28,291 B (+130, +0.46%)<br>gz 31,213 -> 31,348 B (+135, +0.43%)<br>br 26,418 -> 26,500 B (+82, +0.31%) | 454.65 -> 437.70 ms (-16.95, -3.73%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | 46.76 -> 48.50 ms (0.96x, +3.72%) | inconclusive (mwu-exact p=0.31) | - | 0.71x -> 0.80x | 1.94x -> 2.02x | - | - | 70380.00 -> 70344.00 KiB (-36.00, -0.05%) | raw 71,409 -> 71,517 B (+108, +0.15%)<br>zst 23,703 -> 23,813 B (+110, +0.46%)<br>gz 26,320 -> 26,433 B (+113, +0.43%)<br>br 22,275 -> 22,451 B (+176, +0.79%) | 408.34 -> 390.12 ms (-18.22, -4.46%) |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | 66.09 -> 60.74 ms (1.09x, -8.10%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 31876.00 -> 28960.00 KiB (-2916.00, -9.15%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 679.19 -> 714.09 ms (+34.90, +5.14%) |
| suite-mono | mono_generic_container_sort | `blood-wasm` | 24.09 -> 24.03 ms (1.00x, -0.25%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 22704.00 -> 24136.00 KiB (+1432.00, +6.31%) | raw 25,238 -> 24,580 B (-658, -2.61%)<br>zst 10,349 -> 9,865 B (-484, -4.68%)<br>gz 11,288 -> 10,855 B (-433, -3.84%)<br>br 9,525 -> 9,136 B (-389, -4.08%) | 829.55 -> 160.10 ms (-669.45, -80.70%) |
| suite-mono | mono_generic_container_sort | `rust-native` | 11.83 -> 12.62 ms (0.94x, +6.68%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 6684.00 -> 6696.00 KiB (+12.00, +0.18%) | raw 447,272 -> 447,840 B (+568, +0.13%)<br>strip 350,864 -> 351,424 B (+560, +0.16%) | 10.82 -> 11.05 ms (+0.23, +2.13%) |
| suite-mono | mono_generic_container_sort | `go-native` | 15.53 -> 15.76 ms (0.99x, +1.48%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 7188.00 -> 7124.00 KiB (-64.00, -0.89%) | raw 2,375,067 -> 2,375,067 B (0, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 38.97 -> 38.97 ms (0.00, 0.00%) |
| suite-mono | mono_generic_container_sort | `moonbit-native` | 21.49 -> 21.76 ms (0.99x, +1.26%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 8148.00 -> 8156.00 KiB (+8.00, +0.10%) | raw 324,136 -> 324,136 B (0, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.84 -> 1186.23 ms (-2.61, -0.22%) |
| suite-mono | mono_generic_container_sort | `blood-native` | 16.03 -> 16.88 ms (0.95x, +5.30%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 6608.00 -> 6612.00 KiB (+4.00, +0.06%) | raw 141,264 -> 160,488 B (+19,224, +13.61%)<br>strip 141,264 -> 160,480 B (+19,216, +13.60%) | 74.35 -> 606.06 ms (+531.71, +715.14%) |
| suite-mono | mono_generic_container_sort | `js-node` | 88.82 -> 90.16 ms (0.99x, +1.51%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 106276.00 -> 105272.00 KiB (-1004.00, -0.94%) | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 3.45 -> 3.20 ms (1.08x, -7.25%) | inconclusive (mwu-exact p=0.21) | 1.19x -> 1.08x | - | 1.21x -> 1.07x | 0.93x -> 0.85x | - | 7868.00 -> 7300.00 KiB (-568.00, -7.22%) | raw 369,656 -> 378,112 B (+8,456, +2.29%)<br>strip 369,640 -> 378,096 B (+8,456, +2.29%) | 2271.71 -> 2262.24 ms (-9.47, -0.42%) |
| suite-parallel | fiber_spawn_join | `rust-native` | 3.72 -> 3.78 ms (0.98x, +1.61%) | within_noise (mwu-exact p=0.74) | - | - | - | - | - | 5688.00 -> 5764.00 KiB (+76.00, +1.34%) | raw 980,120 -> 980,784 B (+664, +0.07%)<br>strip 692,816 -> 693,472 B (+656, +0.09%) | 16.47 -> 14.86 ms (-1.61, -9.78%) |
| suite-parallel | fiber_spawn_join | `go-native` | 2.90 -> 2.96 ms (0.98x, +2.07%) | within_noise (mwu-exact p=0.52) | - | - | - | - | - | 5084.00 -> 5724.00 KiB (+640.00, +12.59%) | raw 2,384,542 -> 2,384,542 B (0, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 39.02 -> 37.56 ms (-1.46, -3.74%) |
| suite-parallel | fiber_spawn_join | `blood-native` | 2.86 -> 3.00 ms (0.95x, +4.90%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 3712.00 -> 3672.00 KiB (-40.00, -1.08%) | raw 454,624 -> 487,536 B (+32,912, +7.24%)<br>strip 454,616 -> 487,536 B (+32,920, +7.24%) | 118.52 -> 1346.30 ms (+1227.78, +1035.93%) |
| suite-parallel | parallel_map_chunked | `tky-native` | 2.62 -> 2.73 ms (0.96x, +4.20%) | inconclusive (mwu-exact p=0.22) | 0.95x -> 0.97x | - | 0.99x -> 1.08x | 1.03x -> 1.04x | - | 3132.00 -> 3076.00 KiB (-56.00, -1.79%) | raw 369,656 -> 378,112 B (+8,456, +2.29%)<br>strip 369,640 -> 378,096 B (+8,456, +2.29%) | 2271.71 -> 2262.24 ms (-9.47, -0.42%) |
| suite-parallel | parallel_map_chunked | `rust-native` | 2.55 -> 2.62 ms (0.97x, +2.75%) | within_noise (mwu-exact p=0.11) | - | - | - | - | - | 3436.00 -> 3512.00 KiB (+76.00, +2.21%) | raw 980,120 -> 980,784 B (+664, +0.07%)<br>strip 692,816 -> 693,472 B (+656, +0.09%) | 16.47 -> 14.86 ms (-1.61, -9.78%) |
| suite-parallel | parallel_map_chunked | `go-native` | 2.76 -> 2.81 ms (0.98x, +1.81%) | within_noise (mwu-exact p=0.50) | - | - | - | - | - | 2652.00 -> 2780.00 KiB (+128.00, +4.83%) | raw 2,384,542 -> 2,384,542 B (0, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 39.02 -> 37.56 ms (-1.46, -3.74%) |
| suite-parallel | parallel_map_chunked | `blood-native` | 2.65 -> 2.52 ms (1.05x, -4.91%) | inconclusive (mwu-exact p=0.44) | - | - | - | - | - | 2816.00 -> 2904.00 KiB (+88.00, +3.13%) | raw 454,624 -> 487,536 B (+32,912, +7.24%)<br>strip 454,616 -> 487,536 B (+32,920, +7.24%) | 118.52 -> 1346.30 ms (+1227.78, +1035.93%) |
| suite-parallel | work_stealing_scale | `tky-native` | 3.21 -> 3.23 ms (0.99x, +0.62%) | within_noise (mwu-exact p=0.14) | 0.90x -> 0.90x | - | 1.02x -> 1.02x | 1.01x -> 0.99x | - | 3068.00 -> 2928.00 KiB (-140.00, -4.56%) | raw 369,656 -> 378,112 B (+8,456, +2.29%)<br>strip 369,640 -> 378,096 B (+8,456, +2.29%) | 2271.71 -> 2262.24 ms (-9.47, -0.42%) |
| suite-parallel | work_stealing_scale | `rust-native` | 3.18 -> 3.25 ms (0.98x, +2.20%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 3100.00 -> 3396.00 KiB (+296.00, +9.55%) | raw 980,120 -> 980,784 B (+664, +0.07%)<br>strip 692,816 -> 693,472 B (+656, +0.09%) | 16.47 -> 14.86 ms (-1.61, -9.78%) |
| suite-parallel | work_stealing_scale | `go-native` | 3.56 -> 3.59 ms (0.99x, +0.84%) | within_noise (mwu-exact p=0.64) | - | - | - | - | - | 2780.00 -> 2652.00 KiB (-128.00, -4.60%) | raw 2,384,542 -> 2,384,542 B (0, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 39.02 -> 37.56 ms (-1.46, -3.74%) |
| suite-parallel | work_stealing_scale | `blood-native` | 3.16 -> 3.17 ms (1.00x, +0.32%) | within_noise (mwu-exact p=0.74) | - | - | - | - | - | 2688.00 -> 2776.00 KiB (+88.00, +3.27%) | raw 454,624 -> 487,536 B (+32,912, +7.24%)<br>strip 454,616 -> 487,536 B (+32,920, +7.24%) | 118.52 -> 1346.30 ms (+1227.78, +1035.93%) |
| suite-parallel | rpc_pubsub | `tky-native` | 2.36 -> 2.43 ms (0.97x, +2.97%) | within_noise (mwu-exact p=0.22) | 1.48x -> 1.54x | - | 1.63x -> 1.65x | 1.52x -> 1.55x | 0.10x -> 0.10x | 2860.00 -> 2624.00 KiB (-236.00, -8.25%) | raw 369,656 -> 378,112 B (+8,456, +2.29%)<br>strip 369,640 -> 378,096 B (+8,456, +2.29%) | 2271.71 -> 2262.24 ms (-9.47, -0.42%) |
| suite-parallel | rpc_pubsub | `rust-native` | 1.55 -> 1.57 ms (0.99x, +1.29%) | within_noise (mwu-exact p=0.46) | - | - | - | - | - | 3296.00 -> 3240.00 KiB (-56.00, -1.70%) | raw 980,120 -> 980,784 B (+664, +0.07%)<br>strip 692,816 -> 693,472 B (+656, +0.09%) | 16.47 -> 14.86 ms (-1.61, -9.78%) |
| suite-parallel | rpc_pubsub | `go-native` | 1.59 -> 1.58 ms (1.01x, -0.63%) | within_noise (mwu-exact p=0.44) | - | - | - | - | - | 2268.00 -> 2268.00 KiB (0.00, 0.00%) | raw 2,384,542 -> 2,384,542 B (0, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 39.02 -> 37.56 ms (-1.46, -3.74%) |
| suite-parallel | rpc_pubsub | `blood-native` | 1.45 -> 1.47 ms (0.99x, +1.38%) | within_noise (mwu-exact p=0.52) | - | - | - | - | - | 2484.00 -> 2488.00 KiB (+4.00, +0.16%) | raw 454,624 -> 487,536 B (+32,912, +7.24%)<br>strip 454,616 -> 487,536 B (+32,920, +7.24%) | 118.52 -> 1346.30 ms (+1227.78, +1035.93%) |
| suite-parallel | rpc_pubsub | `js-node` | 24.02 -> 23.94 ms (1.00x, -0.33%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 59588.00 -> 59588.00 KiB (0.00, 0.00%) | - | - |
| suite-std | collections_core | `tky-native` | 5.19 -> 5.11 ms (1.02x, -1.54%) | within_noise (mwu-exact p=0.55) | 1.50x -> 1.47x | 1.36x -> 1.35x | 2.32x -> 2.39x | 1.16x -> 1.14x | 0.16x -> 0.16x | 4688.00 -> 4312.00 KiB (-376.00, -8.02%) | raw 153,624 -> 146,720 B (-6,904, -4.49%)<br>strip 153,608 -> 146,704 B (-6,904, -4.49%) | 1968.27 -> 1811.65 ms (-156.62, -7.96%) |
| suite-std | collections_core | `tky-wasm-cm` | 9.38 -> 10.19 ms (0.92x, +8.64%) | inconclusive (mwu-exact p=0.80) | - | 0.65x -> 1.18x | 2.05x -> 2.20x | - | - | 23828.00 -> 24696.00 KiB (+868.00, +3.64%) | raw 153,923 -> 143,007 B (-10,916, -7.09%)<br>zst 39,043 -> 37,478 B (-1,565, -4.01%)<br>gz 44,772 -> 42,752 B (-2,020, -4.51%)<br>br 36,551 -> 34,972 B (-1,579, -4.32%) | 1890.99 -> 1678.85 ms (-212.14, -11.22%) |
| suite-std | collections_core | `tky-wasm-jspi` | 41.53 -> 39.46 ms (1.05x, -4.98%) | inconclusive (mwu-exact p=0.15) | - | 2.88x -> 4.58x | 9.07x -> 8.52x | - | - | 78556.00 -> 77048.00 KiB (-1508.00, -1.92%) | raw 137,703 -> 128,900 B (-8,803, -6.39%)<br>zst 34,953 -> 33,469 B (-1,484, -4.25%)<br>gz 40,379 -> 38,463 B (-1,916, -4.75%)<br>br 32,883 -> 31,555 B (-1,328, -4.04%) | 1875.12 -> 1677.32 ms (-197.80, -10.55%) |
| suite-std | collections_core | `rust-native` | 4.49 -> 4.48 ms (1.00x, -0.22%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 3948.00 -> 3868.00 KiB (-80.00, -2.03%) | raw 458,896 -> 459,480 B (+584, +0.13%)<br>strip 359,328 -> 359,904 B (+576, +0.16%) | 11.58 -> 13.03 ms (+1.45, +12.52%) |
| suite-std | collections_core | `go-native` | 3.47 -> 3.47 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 4180.00 -> 4244.00 KiB (+64.00, +1.53%) | raw 2,373,618 -> 2,373,618 B (0, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 38.32 -> 39.26 ms (+0.94, +2.45%) |
| suite-std | collections_core | `moonbit-native` | 3.83 -> 3.79 ms (1.01x, -1.04%) | within_noise (mwu-exact p=0.40) | - | - | - | - | - | 4068.00 -> 4128.00 KiB (+60.00, +1.47%) | raw 319,400 -> 319,400 B (0, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1169.13 -> 1173.59 ms (+4.46, +0.38%) |
| suite-std | collections_core | `moonbit-wasm-gc` | 14.41 -> 8.61 ms (1.67x, -40.25%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 23700.00 -> 24888.00 KiB (+1188.00, +5.01%) | raw 10,947 -> 10,947 B (0, 0.00%)<br>zst 4,543 -> 4,543 B (0, 0.00%)<br>gz 4,862 -> 4,862 B (0, 0.00%)<br>br 4,355 -> 4,355 B (0, 0.00%) | 668.88 -> 673.78 ms (+4.90, +0.73%) |
| suite-std | collections_core | `blood-native` | 2.24 -> 2.14 ms (1.05x, -4.46%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2772.00 -> 2788.00 KiB (+16.00, +0.58%) | raw 145,616 -> 162,536 B (+16,920, +11.62%)<br>strip 145,616 -> 162,528 B (+16,912, +11.61%) | 233.67 -> 584.40 ms (+350.73, +150.10%) |
| suite-std | collections_core | `blood-wasm` | 4.58 -> 4.63 ms (0.99x, +1.09%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 19464.00 -> 20316.00 KiB (+852.00, +4.38%) | raw 49,635 -> 44,020 B (-5,615, -11.31%)<br>zst 18,595 -> 16,674 B (-1,921, -10.33%)<br>gz 20,461 -> 18,468 B (-1,993, -9.74%)<br>br 16,895 -> 15,436 B (-1,459, -8.64%) | 282.25 -> 249.38 ms (-32.87, -11.65%) |
| suite-std | collections_core | `js-node` | 32.26 -> 31.04 ms (1.04x, -3.78%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 70344.00 -> 70800.00 KiB (+456.00, +0.65%) | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 11.64 -> 11.52 ms (1.01x, -1.03%) | within_noise (mwu-exact p=0.69) | 0.23x -> 0.23x | - | - | 1.04x -> 1.05x | 0.38x -> 0.39x | 2824.00 -> 2644.00 KiB (-180.00, -6.37%) | raw 344,336 -> 346,064 B (+1,728, +0.50%)<br>strip 344,320 -> 346,048 B (+1,728, +0.50%) | 2226.10 -> 2085.13 ms (-140.97, -6.33%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 26.74 -> 24.42 ms (1.10x, -8.68%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 21400.00 -> 22364.00 KiB (+964.00, +4.50%) | raw 329,947 -> 329,976 B (+29, +0.01%)<br>zst 80,959 -> 81,052 B (+93, +0.11%)<br>gz 95,859 -> 96,167 B (+308, +0.32%)<br>br 76,134 -> 76,064 B (-70, -0.09%) | 2170.49 -> 2043.27 ms (-127.22, -5.86%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 52.42 -> 55.81 ms (0.94x, +6.47%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 70120.00 -> 70168.00 KiB (+48.00, +0.07%) | raw 315,732 -> 315,846 B (+114, +0.04%)<br>zst 78,639 -> 78,776 B (+137, +0.17%)<br>gz 93,885 -> 94,109 B (+224, +0.24%)<br>br 73,915 -> 74,054 B (+139, +0.19%) | 2135.89 -> 1968.05 ms (-167.84, -7.86%) |
| suite-std | text_unicode_glob_regex | `rust-native` | 11.18 -> 11.02 ms (1.01x, -1.43%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 4040.00 -> 4032.00 KiB (-8.00, -0.20%) | raw 2,847,584 -> 2,848,160 B (+576, +0.02%)<br>strip 2,155,200 -> 2,155,776 B (+576, +0.03%) | 19.10 -> 15.49 ms (-3.61, -18.90%) |
| suite-std | text_unicode_glob_regex | `go-native` | 50.31 -> 50.95 ms (0.99x, +1.27%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 2548.00 -> 2656.00 KiB (+108.00, +4.24%) | raw 2,765,362 -> 2,765,362 B (0, 0.00%)<br>strip 1,818,784 -> 1,818,784 B (0, 0.00%) | 43.03 -> 42.94 ms (-0.09, -0.21%) |
| suite-std | text_unicode_glob_regex | `js-node` | 30.41 -> 29.55 ms (1.03x, -2.83%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 63672.00 -> 63664.00 KiB (-8.00, -0.01%) | - | - |
| suite-std | serde_schema_formats | `tky-native` | 21.29 -> 24.28 ms (0.88x, +14.04%) | regression (mwu-exact p=0.01) | - | - | - | 1.28x -> 1.50x | - | 2520.00 -> 2380.00 KiB (-140.00, -5.56%) | raw 425,400 -> 413,656 B (-11,744, -2.76%)<br>strip 425,384 -> 413,640 B (-11,744, -2.76%) | 2377.33 -> 2229.12 ms (-148.21, -6.23%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 39.86 -> 44.70 ms (0.89x, +12.14%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 21388.00 -> 22388.00 KiB (+1000.00, +4.68%) | raw 465,982 -> 450,885 B (-15,097, -3.24%)<br>zst 93,796 -> 91,951 B (-1,845, -1.97%)<br>gz 121,894 -> 118,287 B (-3,607, -2.96%)<br>br 87,950 -> 86,374 B (-1,576, -1.79%) | 2223.45 -> 2081.04 ms (-142.41, -6.40%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 75.73 -> 78.90 ms (0.96x, +4.19%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 77076.00 -> 78036.00 KiB (+960.00, +1.25%) | raw 454,414 -> 442,399 B (-12,015, -2.64%)<br>zst 93,388 -> 91,356 B (-2,032, -2.18%)<br>gz 120,681 -> 117,246 B (-3,435, -2.85%)<br>br 87,870 -> 86,091 B (-1,779, -2.02%) | 2218.03 -> 2098.24 ms (-119.79, -5.40%) |
| suite-std | serde_schema_formats | `rust-native` | 16.67 -> 16.18 ms (1.03x, -2.94%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 2688.00 -> 2696.00 KiB (+8.00, +0.30%) | raw 953,648 -> 954,248 B (+600, +0.06%)<br>strip 736,512 -> 737,104 B (+592, +0.08%) | 27.10 -> 18.75 ms (-8.35, -30.81%) |
| suite-std | value_parsers | `tky-native` | 8.53 -> 8.83 ms (0.97x, +3.52%) | inconclusive (mwu-exact p=1.00) | 1.09x -> 1.15x | 0.56x -> 0.57x | - | 1.00x -> 1.10x | 0.17x -> 0.18x | 2024.00 -> 2024.00 KiB (0.00, 0.00%) | raw 46,272 -> 48,144 B (+1,872, +4.05%)<br>strip 46,256 -> 48,128 B (+1,872, +4.05%) | 1678.38 -> 1448.85 ms (-229.53, -13.68%) |
| suite-std | value_parsers | `tky-wasm-cm` | 15.16 -> 14.19 ms (1.07x, -6.40%) | inconclusive (mwu-exact p=0.10) | - | 0.32x -> 0.31x | - | - | - | 20008.00 -> 21408.00 KiB (+1400.00, +7.00%) | raw 43,040 -> 43,224 B (+184, +0.43%)<br>zst 15,056 -> 15,206 B (+150, +1.00%)<br>gz 15,922 -> 16,085 B (+163, +1.02%)<br>br 14,115 -> 14,241 B (+126, +0.89%) | 1569.67 -> 1340.23 ms (-229.44, -14.62%) |
| suite-std | value_parsers | `tky-wasm-jspi` | 39.26 -> 38.76 ms (1.01x, -1.27%) | within_noise (mwu-exact p=0.15) | - | 0.82x -> 0.84x | - | - | - | 66352.00 -> 65684.00 KiB (-668.00, -1.01%) | raw 29,007 -> 29,129 B (+122, +0.42%)<br>zst 11,132 -> 11,222 B (+90, +0.81%)<br>gz 11,783 -> 11,883 B (+100, +0.85%)<br>br 10,457 -> 10,530 B (+73, +0.70%) | 1757.81 -> 1473.41 ms (-284.40, -16.18%) |
| suite-std | value_parsers | `rust-native` | 8.56 -> 8.04 ms (1.06x, -6.07%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 2240.00 -> 2232.00 KiB (-8.00, -0.36%) | raw 437,944 -> 438,512 B (+568, +0.13%)<br>strip 343,336 -> 343,896 B (+560, +0.16%) | 16.97 -> 16.65 ms (-0.32, -1.89%) |
| suite-std | value_parsers | `go-native` | 7.84 -> 7.69 ms (1.02x, -1.91%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 7120.00 -> 7248.00 KiB (+128.00, +1.80%) | raw 2,367,769 -> 2,367,769 B (0, 0.00%)<br>strip 1,527,968 -> 1,527,968 B (0, 0.00%) | 41.13 -> 39.54 ms (-1.59, -3.87%) |
| suite-std | value_parsers | `moonbit-native` | 15.35 -> 15.48 ms (0.99x, +0.85%) | within_noise (mwu-exact p=0.74) | - | - | - | - | - | 2156.00 -> 2140.00 KiB (-16.00, -0.74%) | raw 310,648 -> 310,648 B (0, 0.00%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1077.22 -> 1082.95 ms (+5.73, +0.53%) |
| suite-std | value_parsers | `moonbit-wasm-gc` | 48.08 -> 46.02 ms (1.04x, -4.28%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 18056.00 -> 18904.00 KiB (+848.00, +4.70%) | raw 5,439 -> 5,439 B (0, 0.00%)<br>zst 2,690 -> 2,690 B (0, 0.00%)<br>gz 2,783 -> 2,783 B (0, 0.00%)<br>br 2,559 -> 2,559 B (0, 0.00%) | 678.39 -> 661.40 ms (-16.99, -2.50%) |
| suite-std | value_parsers | `js-node` | 49.73 -> 50.01 ms (0.99x, +0.56%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 68276.00 -> 68408.00 KiB (+132.00, +0.19%) | - | - |
| suite-std | crypto_compress | `tky-native` | 4.38 -> 4.19 ms (1.05x, -4.34%) | improvement (mwu-exact p=0.01) | - | - | - | 1.32x -> 1.37x | - | 5356.00 -> 5476.00 KiB (+120.00, +2.24%) | raw 5,209,752 -> 5,211,384 B (+1,632, +0.03%)<br>strip 5,209,744 -> 5,211,376 B (+1,632, +0.03%) | 1556.09 -> 1442.00 ms (-114.09, -7.33%) |
| suite-std | crypto_compress | `rust-native` | 3.33 -> 3.06 ms (1.09x, -8.11%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2712.00 -> 2732.00 KiB (+20.00, +0.74%) | raw 580,384 -> 582,624 B (+2,240, +0.39%)<br>strip 467,024 -> 468,616 B (+1,592, +0.34%) | 19.53 -> 16.50 ms (-3.03, -15.51%) |
| suite-std | wasm_boundary_arena | `tky-native` | 2.29 -> 1.98 ms (1.16x, -13.54%) | inconclusive (mwu-exact p=0.10) | 0.90x -> 0.86x | 1.00x -> 0.98x | 1.00x -> 1.03x | 1.00x -> 0.96x | 0.08x -> 0.07x | 2020.00 -> 1972.00 KiB (-48.00, -2.38%) | raw 43,504 -> 45,376 B (+1,872, +4.30%)<br>strip 43,488 -> 45,360 B (+1,872, +4.30%) | 529.89 -> 463.55 ms (-66.34, -12.52%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 4.29 -> 4.21 ms (1.02x, -1.86%) | within_noise (mwu-exact p=0.10) | - | 0.81x -> 0.84x | 1.11x -> 1.21x | - | - | 20316.00 -> 21564.00 KiB (+1248.00, +6.14%) | raw 40,781 -> 40,966 B (+185, +0.45%)<br>zst 14,002 -> 14,150 B (+148, +1.06%)<br>gz 14,761 -> 14,924 B (+163, +1.10%)<br>br 13,142 -> 13,214 B (+72, +0.55%) | 438.76 -> 365.18 ms (-73.58, -16.77%) |
| suite-std | wasm_boundary_arena | `rust-native` | 2.30 -> 2.06 ms (1.12x, -10.43%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2208.00 -> 2240.00 KiB (+32.00, +1.45%) | raw 431,280 -> 431,840 B (+560, +0.13%)<br>strip 337,752 -> 338,312 B (+560, +0.17%) | 11.31 -> 11.00 ms (-0.31, -2.74%) |
| suite-std | wasm_boundary_arena | `go-native` | 2.55 -> 2.30 ms (1.11x, -9.80%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2120.00 -> 2120.00 KiB (0.00, 0.00%) | raw 2,355,049 -> 2,355,049 B (0, 0.00%)<br>strip 1,519,776 -> 1,519,776 B (0, 0.00%) | 40.06 -> 38.95 ms (-1.11, -2.77%) |
| suite-std | wasm_boundary_arena | `moonbit-native` | 2.30 -> 2.02 ms (1.14x, -12.17%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2176.00 -> 2144.00 KiB (-32.00, -1.47%) | raw 310,312 -> 310,304 B (-8, 0.00%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1069.70 -> 1082.70 ms (+13.00, +1.22%) |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 5.32 -> 5.01 ms (1.06x, -5.83%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 17896.00 -> 18900.00 KiB (+1004.00, +5.61%) | raw 740 -> 740 B (0, 0.00%)<br>zst 497 -> 497 B (0, 0.00%)<br>gz 501 -> 501 B (0, 0.00%)<br>br 456 -> 456 B (0, 0.00%) | 662.20 -> 678.91 ms (+16.71, +2.52%) |
| suite-std | wasm_boundary_arena | `blood-native` | 2.29 -> 1.92 ms (1.19x, -16.16%) | inconclusive (mwu-exact p=0.13) | - | - | - | - | - | 1856.00 -> 1920.00 KiB (+64.00, +3.45%) | raw 125,904 -> 135,424 B (+9,520, +7.56%)<br>strip 125,904 -> 135,416 B (+9,512, +7.55%) | 203.70 -> 492.29 ms (+288.59, +141.67%) |
| suite-std | wasm_boundary_arena | `blood-wasm` | 3.85 -> 3.48 ms (1.11x, -9.61%) | inconclusive (mwu-exact p=0.21) | - | - | - | - | - | 18620.00 -> 19792.00 KiB (+1172.00, +6.29%) | raw 35,870 -> 21,427 B (-14,443, -40.26%)<br>zst 10,672 -> 8,521 B (-2,151, -20.16%)<br>gz 12,051 -> 9,340 B (-2,711, -22.50%)<br>br 9,577 -> 7,858 B (-1,719, -17.95%) | 215.72 -> 139.04 ms (-76.68, -35.55%) |
| suite-std | wasm_boundary_arena | `js-node` | 28.27 -> 28.19 ms (1.00x, -0.28%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 64176.00 -> 64192.00 KiB (+16.00, +0.02%) | - | - |
| suite-std | collections_core__dev | `tky-native` | 15.78 -> 15.23 ms (1.04x, -3.49%) | improvement (mwu-exact p=0.01) | 3.17x -> 3.21x | 2.31x -> 2.30x | 2.80x -> 2.88x | 1.56x -> 1.58x | - | 4972.00 -> 4488.00 KiB (-484.00, -9.73%) | raw 262,520 -> 241,608 B (-20,912, -7.97%)<br>strip 252,168 -> 231,344 B (-20,824, -8.26%) | 1404.22 -> 1307.88 ms (-96.34, -6.86%) |
| suite-std | collections_core__dev | `rust-native` | 10.09 -> 9.63 ms (1.05x, -4.56%) | improvement (mwu-exact p=0.02) | - | - | - | - | - | 3976.00 -> 3984.00 KiB (+8.00, +0.20%) | raw 5,040,816 -> 5,041,392 B (+576, +0.01%)<br>strip 429,576 -> 430,152 B (+576, +0.13%) | 11.11 -> 10.77 ms (-0.34, -3.06%) |
| suite-std | collections_core__dev | `go-native` | 4.98 -> 4.74 ms (1.05x, -4.82%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 4300.00 -> 4236.00 KiB (-64.00, -1.49%) | raw 2,309,096 -> 2,309,320 B (+224, +0.01%)<br>strip 1,589,272 -> 1,589,272 B (0, 0.00%) | 52.43 -> 50.59 ms (-1.84, -3.51%) |
| suite-std | collections_core__dev | `moonbit-native` | 6.83 -> 6.61 ms (1.03x, -3.22%) | improvement (mwu-exact p=0.02) | - | - | - | - | - | 4204.00 -> 4188.00 KiB (-16.00, -0.38%) | raw 806,832 -> 806,816 B (-16, 0.00%)<br>strip 159,280 -> 159,280 B (0, 0.00%) | 828.96 -> 820.42 ms (-8.54, -1.03%) |
| suite-std | collections_core__dev | `blood-native` | 5.63 -> 5.29 ms (1.06x, -6.04%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 3040.00 -> 3016.00 KiB (-24.00, -0.79%) | raw 505,008 -> 437,232 B (-67,776, -13.42%)<br>strip 421,568 -> 342,944 B (-78,624, -18.65%) | 75.46 -> 255.90 ms (+180.44, +239.12%) |
| suite-ui | pokedex_ui | `tky-native` | 59.55 -> 54.35 ms (1.10x, -8.73%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 4500.00 -> 4572.00 KiB (+72.00, +1.60%) | raw 1,964,072 -> 2,007,896 B (+43,824, +2.23%)<br>strip 1,964,056 -> 2,007,880 B (+43,824, +2.23%) | 6942.78 -> 7006.00 ms (+63.22, +0.91%) |
| suite-ui | pokedex_ui | `nsh-native` | 170.78 -> 169.46 ms (1.01x, -0.77%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 15344.00 -> 15516.00 KiB (+172.00, +1.12%) | raw 23,302,816 -> 23,311,440 B (+8,624, +0.04%)<br>strip 18,216,672 -> 18,190,424 B (-26,248, -0.14%) | 80.88 -> 81.63 ms (+0.75, +0.93%) |
| suite-ui | pokedex_filter | `tky-native` | 3.50 -> 3.03 ms (1.16x, -13.43%) | improvement (mwu-exact p=0.01) | - | - | - | 1.57x -> 1.54x | - | 3120.00 -> 2996.00 KiB (-124.00, -3.97%) | raw 1,964,072 -> 2,007,896 B (+43,824, +2.23%)<br>strip 1,964,056 -> 2,007,880 B (+43,824, +2.23%) | 557.01 -> 415.90 ms (-141.11, -25.33%) |
| suite-ui | pokedex_filter | `rust-native` | 2.23 -> 1.97 ms (1.13x, -11.66%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2320.00 -> 2392.00 KiB (+72.00, +3.10%) | raw 564,928 -> 565,528 B (+600, +0.11%)<br>strip 446,944 -> 447,536 B (+592, +0.13%) | 15.94 -> 16.21 ms (+0.27, +1.69%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 4.23 -> 3.99 ms (1.06x, -5.67%) | improvement (mwu-exact p=0.01) | - | - | - | 2.16x -> 2.32x | - | 2172.00 -> 2100.00 KiB (-72.00, -3.31%) | raw 122,128 -> 123,888 B (+1,760, +1.44%)<br>strip 122,112 -> 123,872 B (+1,760, +1.44%) | 1579.80 -> 1591.33 ms (+11.53, +0.73%) |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 1.96 -> 1.72 ms (1.14x, -12.24%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2216.00 -> 2192.00 KiB (-24.00, -1.08%) | raw 431,200 -> 431,768 B (+568, +0.13%)<br>strip 337,736 -> 338,296 B (+560, +0.17%) | 11.17 -> 10.89 ms (-0.28, -2.51%) |
| suite-ui | media_svg_canvas | `tky-native` | 5.48 -> 5.05 ms (1.09x, -7.85%) | improvement (mwu-exact p=0.01) | - | - | - | 1.13x -> 1.04x | - | 1972.00 -> 1972.00 KiB (0.00, 0.00%) | raw 45,040 -> 46,896 B (+1,856, +4.12%)<br>strip 45,024 -> 46,880 B (+1,856, +4.12%) | 2343.00 -> 2248.08 ms (-94.92, -4.05%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 10.57 -> 10.18 ms (1.04x, -3.69%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 20140.00 -> 21500.00 KiB (+1360.00, +6.75%) | raw 40,977 -> 41,159 B (+182, +0.44%)<br>zst 14,637 -> 14,784 B (+147, +1.00%)<br>gz 15,461 -> 15,609 B (+148, +0.96%)<br>br 13,673 -> 13,763 B (+90, +0.66%) | 2266.09 -> 2179.12 ms (-86.97, -3.84%) |
| suite-ui | media_svg_canvas | `rust-native` | 4.87 -> 4.84 ms (1.01x, -0.62%) | within_noise (mwu-exact p=0.57) | - | - | - | - | - | 2216.00 -> 2272.00 KiB (+56.00, +2.53%) | raw 432,200 -> 432,760 B (+560, +0.13%)<br>strip 338,360 -> 338,920 B (+560, +0.17%) | 12.13 -> 11.65 ms (-0.48, -3.96%) |

## Compile Metric Diffs (`suite-compile`)

| Workload | Target | Cold Release Δ | Warm Leaf Δ | Warm Root Δ | Cold Dev Δ | Warm Leaf Dev Δ | Check Δ | Raw Size Δ | Stripped Size Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minimal_hello | `tky-native` | 254.02 -> 259.09 ms (+5.07, +2.00%) | - | - | 163.06 -> 146.29 ms (-16.77, -10.28%) | - | - | 33,744 -> 34,600 B (+856, +2.54%) | 33,728 -> 34,584 B (+856, +2.54%) |
| minimal_hello | `tky-wasm-jspi` | 147.66 -> 151.23 ms (+3.57, +2.42%) | - | - | - | - | - | 17,767 -> 17,905 B (+138, +0.78%) | - |
| minimal_hello | `tky-wasm-cm` | 138.97 -> 140.59 ms (+1.62, +1.17%) | - | - | - | - | - | 32,666 -> 32,863 B (+197, +0.60%) | - |
| minimal_hello | `rust-native` | 1357.43 -> 1357.52 ms (+0.09, +0.01%) | - | - | 78.02 -> 63.14 ms (-14.88, -19.07%) | - | - | 429,712 -> 430,280 B (+568, +0.13%) | 336,384 -> 336,944 B (+560, +0.17%) |
| minimal_hello | `go-native` | 1364.84 -> 1382.61 ms (+17.77, +1.30%) | - | - | 983.66 -> 997.34 ms (+13.68, +1.39%) | - | - | 2,337,804 -> 2,337,804 B (0, 0.00%) | 1,507,488 -> 1,507,488 B (0, 0.00%) |
| minimal_hello | `moonbit-native` | 960.36 -> 967.66 ms (+7.30, +0.76%) | - | - | 845.42 -> 796.00 ms (-49.42, -5.85%) | - | - | 304,376 -> 304,376 B (0, 0.00%) | 174,576 -> 174,576 B (0, 0.00%) |
| minimal_hello | `moonbit-wasm-gc` | 647.47 -> 650.58 ms (+3.11, +0.48%) | - | - | - | - | - | 369 -> 369 B (0, 0.00%) | - |
| minimal_hello | `blood-native` | 199.24 -> 627.88 ms (+428.64, +215.14%) | - | - | 188.83 -> 228.20 ms (+39.37, +20.85%) | - | - | 80,336 -> 99,656 B (+19,320, +24.05%) | 80,336 -> 99,648 B (+19,312, +24.04%) |
| minimal_hello | `blood-wasm` | 203.70 -> 3321.60 ms (+3117.90, +1530.63%) | - | - | - | - | - | 4,506 -> 2,974 B (-1,532, -34.00%) | - |
| dag_12pkg | `tky-native` | 314.42 -> 325.50 ms (+11.08, +3.52%) | 92.86 -> 93.84 ms (+0.98, +1.06%) | 54.75 -> 54.91 ms (+0.16, +0.29%) | 228.18 -> 235.10 ms (+6.92, +3.03%) | 62.20 -> 63.65 ms (+1.45, +2.33%) | 112.32 -> 73.16 ms (-39.16, -34.86%) | 73,520 -> 75,192 B (+1,672, +2.27%) | 73,504 -> 75,176 B (+1,672, +2.27%) |
| dag_12pkg | `rust-native` | 1477.93 -> 1462.95 ms (-14.98, -1.01%) | 1377.02 -> 1362.20 ms (-14.82, -1.08%) | - | - | - | - | 468,936 -> 469,496 B (+560, +0.12%) | 373,048 -> 373,608 B (+560, +0.15%) |
| dag_12pkg | `go-native` | 1393.67 -> 1402.95 ms (+9.28, +0.67%) | - | - | 997.14 -> 995.80 ms (-1.34, -0.13%) | - | - | 2,433,484 -> 2,433,484 B (0, 0.00%) | 1,568,928 -> 1,568,928 B (0, 0.00%) |
| dag_12pkg | `moonbit-native` | 1368.07 -> 1362.35 ms (-5.72, -0.42%) | - | - | - | - | - | 345,864 -> 345,864 B (0, 0.00%) | 211,568 -> 211,568 B (0, 0.00%) |
| dag_12pkg | `moonbit-wasm-gc` | 715.06 -> 729.09 ms (+14.03, +1.96%) | - | - | - | - | - | 14,069 -> 14,069 B (0, 0.00%) | - |
| dag_12pkg | `blood-native` | 227.92 -> 741.47 ms (+513.55, +225.32%) | - | - | - | - | - | 135,120 -> 163,136 B (+28,016, +20.73%) | 135,120 -> 163,128 B (+28,008, +20.73%) |
| dag_12pkg | `blood-wasm` | 274.62 -> 3403.81 ms (+3129.19, +1139.46%) | - | - | - | - | - | 45,353 -> 52,093 B (+6,740, +14.86%) | - |
| dag_65pkg | `tky-native` | 1254.88 -> 1256.30 ms (+1.42, +0.11%) | 319.92 -> 313.69 ms (-6.23, -1.95%) | 282.38 -> 281.48 ms (-0.90, -0.32%) | 848.52 -> 862.72 ms (+14.20, +1.67%) | 303.47 -> 301.41 ms (-2.06, -0.68%) | 904.94 -> 589.27 ms (-315.67, -34.88%) | 946,064 -> 947,832 B (+1,768, +0.19%) | 946,048 -> 947,816 B (+1,768, +0.19%) |
| dag_65pkg | `rust-native` | 1768.81 -> 1763.66 ms (-5.15, -0.29%) | 1506.07 -> 1495.16 ms (-10.91, -0.72%) | - | - | - | - | 1,367,992 -> 1,368,560 B (+568, +0.04%) | 1,267,752 -> 1,268,312 B (+560, +0.04%) |
| dag_65pkg | `go-native` | 1485.66 -> 1565.40 ms (+79.74, +5.37%) | - | - | 1089.00 -> 1083.96 ms (-5.04, -0.46%) | - | - | 2,797,423 -> 2,797,423 B (0, 0.00%) | 1,872,032 -> 1,872,032 B (0, 0.00%) |
| dag_65pkg | `moonbit-native` | 7128.36 -> 7240.72 ms (+112.36, +1.58%) | - | - | - | - | - | 1,728,544 -> 1,728,544 B (0, 0.00%) | 1,595,888 -> 1,595,888 B (0, 0.00%) |
| dag_65pkg | `moonbit-wasm-gc` | 838.32 -> 844.92 ms (+6.60, +0.79%) | - | - | - | - | - | 110,183 -> 110,183 B (0, 0.00%) | - |
| dag_65pkg | `blood-native` | 572.96 -> 1317.64 ms (+744.68, +129.97%) | - | - | - | - | - | 294,928 -> 318,912 B (+23,984, +8.13%) | 294,928 -> 318,904 B (+23,976, +8.13%) |
| dag_65pkg | `blood-wasm` | 613.47 -> 3967.96 ms (+3354.49, +546.81%) | - | - | - | - | - | 209,876 -> 185,140 B (-24,736, -11.79%) | - |

## Basic CLI Command Diffs (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold Δ | Warm Δ |
| --- | --- | --- | --- | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 6.27 -> 6.45 ms (+0.18, +2.87%) | 5.11 -> 5.75 ms (+0.64, +12.52%) |
| dag_12pkg | `check` | `tky-native` | `tky check` | 112.11 -> 73.37 ms (-38.74, -34.56%) | 4.35 -> 4.57 ms (+0.22, +5.06%) |
| dag_12pkg | `test` | `tky-native` | `tky test` | 414.68 -> 250.43 ms (-164.25, -39.61%) | 11.13 -> 9.40 ms (-1.73, -15.54%) |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 34.96 -> 35.89 ms (+0.93, +2.66%) | 34.77 -> 35.99 ms (+1.22, +3.51%) |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.57 -> 2.21 ms (-0.36, -14.01%) | 1.86 -> 1.89 ms (+0.03, +1.61%) |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1652.79 -> 1662.50 ms (+9.71, +0.59%) | 21.63 -> 23.09 ms (+1.46, +6.75%) |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 771.06 -> 783.35 ms (+12.29, +1.59%) | 67.74 -> 68.97 ms (+1.23, +1.82%) |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 135.25 -> 138.54 ms (+3.29, +2.43%) | 11.34 -> 11.85 ms (+0.51, +4.50%) |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 321.85 -> 302.18 ms (-19.67, -6.11%) | 95.41 -> 98.51 ms (+3.10, +3.25%) |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 16.90 -> 17.77 ms (+0.87, +5.15%) | 2.33 -> 2.47 ms (+0.14, +6.01%) |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 595.22 -> 597.96 ms (+2.74, +0.46%) | 24.35 -> 24.84 ms (+0.49, +2.01%) |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1210.02 -> 1206.77 ms (-3.25, -0.27%) | 66.55 -> 67.61 ms (+1.06, +1.59%) |
| dag_12pkg | `check` | `blood-native` | `blood check` | 114.87 -> 38.84 ms (-76.03, -66.19%) | 2.69 -> 3.12 ms (+0.43, +15.99%) |
| dag_12pkg | `test` | `blood-native` | `blood test` | 244.64 -> 313.06 ms (+68.42, +27.97%) | 131.69 -> 84.98 ms (-46.71, -35.47%) |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 688.30 -> 114.05 ms (-574.25, -83.43%) | 660.42 -> 106.94 ms (-553.48, -83.81%) |
| dag_12pkg | `test` | `js-node` | `node --test` | 64.65 -> 66.69 ms (+2.04, +3.16%) | 62.56 -> 63.52 ms (+0.96, +1.53%) |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 31.34 -> 34.95 ms (+3.61, +11.52%) | 30.62 -> 33.32 ms (+2.70, +8.82%) |
| dag_65pkg | `check` | `tky-native` | `tky check` | 904.07 -> 584.39 ms (-319.68, -35.36%) | 5.82 -> 5.77 ms (-0.05, -0.86%) |
| dag_65pkg | `test` | `tky-native` | `tky test` | 1324.71 -> 1097.45 ms (-227.26, -17.16%) | 9.74 -> 8.67 ms (-1.07, -10.99%) |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 551.14 -> 617.98 ms (+66.84, +12.13%) | 552.41 -> 577.81 ms (+25.40, +4.60%) |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 9.56 -> 8.59 ms (-0.97, -10.15%) | 8.03 -> 8.84 ms (+0.81, +10.09%) |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1799.24 -> 1800.77 ms (+1.53, +0.09%) | 31.02 -> 31.14 ms (+0.12, +0.39%) |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 799.48 -> 812.95 ms (+13.47, +1.68%) | 78.89 -> 80.77 ms (+1.88, +2.38%) |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 169.75 -> 174.77 ms (+5.02, +2.96%) | 17.06 -> 16.89 ms (-0.17, -1.00%) |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1313.37 -> 1220.74 ms (-92.63, -7.05%) | 473.47 -> 478.92 ms (+5.45, +1.15%) |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 83.38 -> 84.25 ms (+0.87, +1.04%) | 4.26 -> 4.39 ms (+0.13, +3.05%) |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 742.25 -> 755.89 ms (+13.64, +1.84%) | 51.11 -> 52.75 ms (+1.64, +3.21%) |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3049.78 -> 3073.12 ms (+23.34, +0.77%) | 142.55 -> 143.26 ms (+0.71, +0.50%) |
| dag_65pkg | `check` | `blood-native` | `blood check` | 308.09 -> 244.70 ms (-63.39, -20.58%) | 3.67 -> 3.87 ms (+0.20, +5.45%) |
| dag_65pkg | `test` | `blood-native` | `blood test` | 563.33 -> 787.14 ms (+223.81, +39.73%) | 234.70 -> 114.61 ms (-120.09, -51.17%) |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 1291.08 -> 290.87 ms (-1000.21, -77.47%) | 1209.77 -> 288.34 ms (-921.43, -76.17%) |
| dag_65pkg | `test` | `js-node` | `node --test` | 68.36 -> 71.23 ms (+2.87, +4.20%) | 66.16 -> 65.94 ms (-0.22, -0.33%) |

## Parallel Scaling Diffs (8T Speedup)

| Suite | Workload | Target | 8T Speedup `prev -> curr` | Δ | Break `prev -> curr` |
| --- | --- | --- | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 4.70x -> 4.63x | -0.07x | no -> no |
| suite-parallel | work_stealing_scale | `rust-native` | 4.67x -> 4.75x | +0.08x | no -> no |
| suite-parallel | work_stealing_scale | `go-native` | 4.80x -> 4.80x | 0.00x | no -> no |
| suite-parallel | work_stealing_scale | `blood-native` | 4.68x -> 4.73x | +0.05x | no -> no |

## Added Workloads

None.

## Removed Workloads

None.

