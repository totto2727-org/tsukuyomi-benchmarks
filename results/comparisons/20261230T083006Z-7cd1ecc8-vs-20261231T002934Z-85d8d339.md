# Benchmark Run Comparison: `20261230T083006Z-7cd1ecc8` -> `20261231T002934Z-85d8d339`

> **Single-host CPU check passed**: Both `prev` and `curr` ran on **AMD Ryzen 5 9600X 6-Core Processor** (`nixos` -> `nixos`, 12 logical CPUs).

- **Previous**: `20261230T083006Z-7cd1ecc8` (tky `7cd1ecc8`, `results/latest.json`)
- **Current**: `20261231T002934Z-85d8d339` (tky `85d8d339`, `results/runs/20261231T002934Z-85d8d339.json`)
- **Mode**: `significant`
- **CPU Pin**: `off` -> `off`

## Executive Summary

| Metric | Value |
| --- | --- |
| Compare mode | `significant` |
| Summary | correctness=0, regressions=70, improvements=75, inconclusive=8, within_noise=63, unchanged=0 |
| Common / Added / Removed workloads | 26 / 0 / 0 (170 paired rows) |
| `tky-*` runtime geomean speedup | **1.43x** (54 paired rows) |
| `tky-*` runtime median speedup | **1.17x** |
| P0 findings (CRITICAL >=10x) | 97 -> 74 (-23) [crit: 47 -> 40 (-7)] |
| P1 findings | 80 -> 75 (-5) |
| Competitor speed gaps (non-JSPI >=1.50x) | runtime=7, compile_cli=11, scaling=0 (separated JSPI=9, Wasm size=127) |
| Fairness verified / pending | 144 -> 152 / 0 -> 0 |
| Perceus RC leaks | 0 -> 0 (0) |
| Aggregate compile time (`tky-*`) | 2393.57 -> 2109.95 ms (-283.62, -11.85%) |
| Aggregate native raw / stripped (`tky-native`) | 13,455,936 -> 13,055,576 B (-400,360, -2.98%) / 13,428,864 -> 13,030,720 B (-398,144, -2.96%) |
| Aggregate Wasm raw / zst / gz / br (`tky-wasm-*`) | 3,109,791 -> 3,390,794 B (+281,003, +9.04%) / 891,000 -> 921,596 B (+30,596, +3.43%) / 1,017,010 -> 1,068,114 B (+51,104, +5.02%) / 835,964 -> 865,737 B (+29,773, +3.56%) |
| Aggregate peak RSS (`tky-*`) | 1914760.00 -> 1460220.00 KiB (-454540.00, -23.74%) |

## Correctness Signals

None.

## Significant Improvements

> Showing top 15 of 75 items (sorted by |delta%|). Pass `--all-highlights` to inline all 75 items, or expand the remaining 60 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-parallel | rpc_pubsub | `tky-native` | runtime | 10.30 -> 2.36 ms (4.36x, -77.09%, p=0.01) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | runtime | 106.82 -> 26.09 ms (4.09x, -75.58%, p=0.01) |
| suite-ui | pokedex_filter | `tky-native` | compile | 2252.47 -> 557.01 ms (-75.27%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | runtime | 156.82 -> 42.98 ms (3.65x, -72.59%, p=0.01) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | runtime | 110.67 -> 30.72 ms (3.60x, -72.24%, p=0.01) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | runtime | 111.87 -> 33.20 ms (3.37x, -70.32%, p=0.01) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | runtime | 115.49 -> 34.95 ms (3.30x, -69.74%, p=0.01) |
| suite-std | value_parsers | `tky-wasm-jspi` | runtime | 118.86 -> 39.26 ms (3.03x, -66.97%, p=0.01) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | runtime | 128.35 -> 43.32 ms (2.96x, -66.25%, p=0.01) |
| suite-std | collections_core | `tky-wasm-jspi` | runtime | 119.78 -> 41.53 ms (2.88x, -65.33%, p=0.01) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | runtime | 125.30 -> 44.05 ms (2.84x, -64.84%, p=0.01) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | runtime | 127.36 -> 46.76 ms (2.72x, -63.29%, p=0.01) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | runtime | 11.55 -> 4.29 ms (2.69x, -62.86%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | runtime | 135.15 -> 52.42 ms (2.58x, -61.21%, p=0.01) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | runtime | 40.24 -> 15.67 ms (2.57x, -61.06%, p=0.01) |

<details>
<summary>Remaining 60 of 75 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | runtime | 185.62 -> 75.73 ms (2.45x, -59.20%, p=0.01) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | compile | 1073.62 -> 438.76 ms (-59.13%) |
| suite-std | wasm_boundary_arena | `tky-native` | compile | 1168.68 -> 529.89 ms (-54.66%) |
| suite-std | wasm_boundary_arena | `tky-native` | runtime | 5.05 -> 2.29 ms (2.21x, -54.65%, p=0.01) |
| suite-std | collections_core__dev | `tky-native` | runtime | 33.12 -> 15.78 ms (2.10x, -52.36%, p=0.01) |
| suite-std | serde_schema_formats | `tky-native` | runtime | 42.55 -> 21.29 ms (2.00x, -49.96%, p=0.01) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | runtime | 24.56 -> 12.38 ms (1.98x, -49.59%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | runtime | 75.51 -> 39.86 ms (1.89x, -47.21%, p=0.01) |
| suite-core | w1_pure_cpu__dev | `tky-native` | size_raw | 161,000 -> 95,496 B (-40.69%) |
| suite-core | w2_adt_memory__dev | `tky-native` | size_raw | 161,000 -> 95,496 B (-40.69%) |
| suite-std | collections_core | `tky-native` | rss | 7756.00 -> 4688.00 KiB (-39.56%) |
| suite-std | collections_core__dev | `tky-native` | rss | 8000.00 -> 4972.00 KiB (-37.85%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | rss | 99288.00 -> 63640.00 KiB (-35.90%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | runtime | 235.58 -> 153.23 ms (1.54x, -34.96%, p=0.01) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | rss | 99788.00 -> 64940.00 KiB (-34.92%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | rss | 99220.00 -> 65240.00 KiB (-34.25%) |
| suite-std | value_parsers | `tky-wasm-jspi` | rss | 100048.00 -> 66352.00 KiB (-33.68%) |
| suite-parallel | parallel_map_chunked | `tky-native` | rss | 4720.00 -> 3132.00 KiB (-33.64%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | rss | 104224.00 -> 70380.00 KiB (-32.47%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | rss | 107500.00 -> 72652.00 KiB (-32.42%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | rss | 107676.00 -> 73424.00 KiB (-31.81%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | rss | 109512.00 -> 75016.00 KiB (-31.50%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | rss | 102288.00 -> 70120.00 KiB (-31.45%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | rss | 111096.00 -> 77076.00 KiB (-30.62%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | rss | 108712.00 -> 75808.00 KiB (-30.27%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | rss | 119492.00 -> 84404.00 KiB (-29.36%) |
| suite-std | collections_core | `tky-wasm-jspi` | rss | 111096.00 -> 78556.00 KiB (-29.29%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | runtime | 14.21 -> 10.15 ms (1.40x, -28.57%, p=0.01) |
| suite-std | collections_core__dev | `tky-native` | size_raw | 366,152 -> 262,520 B (-28.30%) |
| suite-std | collections_core | `tky-wasm-cm` | runtime | 12.60 -> 9.38 ms (1.34x, -25.56%, p=0.01) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | compile | 544.44 -> 408.34 ms (-25.00%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | compile | 544.44 -> 408.34 ms (-25.00%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | compile | 544.44 -> 408.34 ms (-25.00%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | compile | 544.44 -> 408.34 ms (-25.00%) |
| suite-core | w1_pure_cpu__dev | `tky-native` | runtime | 169.10 -> 132.13 ms (1.28x, -21.86%, p=0.01) |
| suite-mono | mono_aos_struct_scan | `tky-native` | runtime | 11.41 -> 9.04 ms (1.26x, -20.77%, p=0.01) |
| suite-core | w2_adt_memory__dev | `tky-native` | runtime | 18.34 -> 15.06 ms (1.22x, -17.88%, p=0.02) |
| suite-mono | mono_aos_struct_scan | `tky-native` | compile | 689.47 -> 574.88 ms (-16.62%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | compile | 689.47 -> 574.88 ms (-16.62%) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | compile | 689.47 -> 574.88 ms (-16.62%) |
| suite-mono | mono_generic_container_sort | `tky-native` | compile | 689.47 -> 574.88 ms (-16.62%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | compile | 532.96 -> 454.65 ms (-14.69%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | compile | 532.96 -> 454.65 ms (-14.69%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | compile | 532.96 -> 454.65 ms (-14.69%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | compile | 532.96 -> 454.65 ms (-14.69%) |
| suite-ui | pokedex_ui | `tky-native` | compile | 7880.64 -> 6942.78 ms (-11.90%) |
| suite-std | collections_core | `tky-wasm-cm` | rss | 26928.00 -> 23828.00 KiB (-11.51%) |
| suite-core | w1_pure_cpu__dev | `tky-native` | compile | 556.27 -> 498.24 ms (-10.43%) |
| suite-core | w2_adt_memory__dev | `tky-native` | compile | 556.27 -> 498.24 ms (-10.43%) |
| suite-parallel | fiber_spawn_join | `tky-native` | size_raw | 412,280 -> 369,656 B (-10.34%) |
| suite-parallel | parallel_map_chunked | `tky-native` | size_raw | 412,280 -> 369,656 B (-10.34%) |
| suite-parallel | work_stealing_scale | `tky-native` | runtime | 3.58 -> 3.21 ms (1.12x, -10.34%, p=0.01) |
| suite-parallel | work_stealing_scale | `tky-native` | size_raw | 412,280 -> 369,656 B (-10.34%) |
| suite-parallel | rpc_pubsub | `tky-native` | size_raw | 412,280 -> 369,656 B (-10.34%) |
| suite-parallel | fiber_spawn_join | `tky-native` | compile | 2496.54 -> 2271.71 ms (-9.01%) |
| suite-parallel | parallel_map_chunked | `tky-native` | compile | 2496.54 -> 2271.71 ms (-9.01%) |
| suite-parallel | work_stealing_scale | `tky-native` | compile | 2496.54 -> 2271.71 ms (-9.01%) |
| suite-parallel | rpc_pubsub | `tky-native` | compile | 2496.54 -> 2271.71 ms (-9.01%) |
| suite-std | serde_schema_formats | `tky-native` | size_raw | 464,864 -> 425,400 B (-8.49%) |
| suite-std | serde_schema_formats | `tky-native` | compile | 2542.29 -> 2377.33 ms (-6.49%) |

</details>

## Significant Regressions

> Showing top 15 of 70 items (sorted by |delta%|). Pass `--all-highlights` to inline all 70 items, or expand the remaining 55 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-std | collections_core__dev | `tky-native` | compile | 940.27 -> 1404.22 ms (+49.34%) |
| suite-ui | pokedex_filter | `tky-native` | runtime | 2.43 -> 3.50 ms (0.69x, +44.03%, p=0.01) |
| suite-parallel | fiber_spawn_join | `tky-native` | runtime | 2.43 -> 3.45 ms (0.70x, +41.98%, p=0.01) |
| suite-std | value_parsers | `tky-wasm-jspi` | compile | 1247.02 -> 1757.81 ms (+40.96%) |
| suite-core | w2_adt_memory | `tky-native` | runtime | 9.73 -> 13.44 ms (0.72x, +38.13%, p=0.01) |
| suite-core | w4_effect_handlers | `tky-native` | runtime | 0.82 -> 1.13 ms (0.73x, +37.80%, p=0.01) |
| suite-std | collections_core | `tky-wasm-cm` | compile | 1396.13 -> 1890.99 ms (+35.45%) |
| suite-std | collections_core | `tky-wasm-jspi` | compile | 1423.47 -> 1875.12 ms (+31.73%) |
| suite-std | collections_core | `tky-native` | compile | 1565.53 -> 1968.27 ms (+25.73%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | runtime | 3.37 -> 4.23 ms (0.80x, +25.52%, p=0.01) |
| suite-std | value_parsers | `tky-wasm-cm` | compile | 1253.77 -> 1569.67 ms (+25.20%) |
| suite-std | crypto_compress | `tky-native` | runtime | 3.51 -> 4.38 ms (0.80x, +24.79%, p=0.01) |
| suite-std | value_parsers | `tky-native` | compile | 1346.36 -> 1678.38 ms (+24.66%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | compile | 1830.53 -> 2266.09 ms (+23.79%) |
| suite-ui | media_svg_canvas | `tky-native` | compile | 1899.07 -> 2343.00 ms (+23.38%) |

<details>
<summary>Remaining 55 of 70 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | runtime | 4.20 -> 5.14 ms (0.82x, +22.38%, p=0.02) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | compile | 476.10 -> 581.16 ms (+22.07%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | compile | 476.10 -> 581.16 ms (+22.07%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | compile | 476.10 -> 581.16 ms (+22.07%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | compile | 476.10 -> 581.16 ms (+22.07%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | compile | 476.10 -> 581.16 ms (+22.07%) |
| suite-std | crypto_compress | `tky-native` | compile | 1292.47 -> 1556.09 ms (+20.40%) |
| suite-std | value_parsers | `tky-wasm-cm` | runtime | 12.84 -> 15.16 ms (0.85x, +18.07%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | size_raw | 397,075 -> 465,982 B (+17.35%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | size_raw | 387,251 -> 454,414 B (+17.34%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | compile | 478.30 -> 554.16 ms (+15.86%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | compile | 478.30 -> 554.16 ms (+15.86%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | compile | 478.30 -> 554.16 ms (+15.86%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | compile | 478.30 -> 554.16 ms (+15.86%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | compile | 478.30 -> 554.16 ms (+15.86%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | compile | 1966.50 -> 2223.45 ms (+13.07%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | compile | 1920.05 -> 2170.49 ms (+13.04%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | size_raw | 80,726 -> 90,588 B (+12.22%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | size_raw | 80,726 -> 90,588 B (+12.22%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | size_raw | 80,726 -> 90,588 B (+12.22%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | size_raw | 80,726 -> 90,588 B (+12.22%) |
| suite-core | w1_pure_cpu | `tky-native` | compile | 638.04 -> 714.10 ms (+11.92%) |
| suite-core | w2_adt_memory | `tky-native` | compile | 638.04 -> 714.10 ms (+11.92%) |
| suite-core | w3_buffer_scan | `tky-native` | compile | 638.04 -> 714.10 ms (+11.92%) |
| suite-core | w4_effect_handlers | `tky-native` | compile | 638.04 -> 714.10 ms (+11.92%) |
| suite-core | w5_simd_math | `tky-native` | compile | 638.04 -> 714.10 ms (+11.92%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | size_raw | 76,311 -> 85,041 B (+11.44%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | size_raw | 76,311 -> 85,041 B (+11.44%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | size_raw | 76,311 -> 85,041 B (+11.44%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | size_raw | 76,311 -> 85,041 B (+11.44%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | size_raw | 76,311 -> 85,041 B (+11.44%) |
| suite-core | w5_simd_math | `tky-native` | runtime | 3.27 -> 3.64 ms (0.90x, +11.31%, p=0.03) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | size_raw | 64,589 -> 71,409 B (+10.56%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | size_raw | 64,589 -> 71,409 B (+10.56%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | size_raw | 64,589 -> 71,409 B (+10.56%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | size_raw | 64,589 -> 71,409 B (+10.56%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | compile | 2006.55 -> 2218.03 ms (+10.54%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | runtime | 9.52 -> 10.38 ms (0.92x, +9.03%, p=0.03) |
| suite-core | w2_adt_memory__dev | `tky-native` | rss | 21336.00 -> 23260.00 KiB (+9.02%) |
| suite-core | w2_adt_memory | `tky-native` | rss | 21296.00 -> 23184.00 KiB (+8.87%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | compile | 1456.07 -> 1579.80 ms (+8.50%) |
| suite-std | value_parsers | `tky-native` | runtime | 7.87 -> 8.53 ms (0.92x, +8.39%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | compile | 1972.00 -> 2135.89 ms (+8.31%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | size_raw | 86,136 -> 93,280 B (+8.29%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | size_raw | 86,136 -> 93,280 B (+8.29%) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | size_raw | 86,136 -> 93,280 B (+8.29%) |
| suite-mono | mono_generic_container_sort | `tky-native` | size_raw | 86,136 -> 93,280 B (+8.29%) |
| suite-ui | pokedex_ui | `tky-native` | runtime | 55.49 -> 59.55 ms (0.93x, +7.32%, p=0.01) |
| suite-std | collections_core | `tky-wasm-cm` | size_raw | 144,288 -> 153,923 B (+6.68%) |
| suite-mono | mono_generic_container_sort | `tky-native` | runtime | 13.97 -> 14.84 ms (0.94x, +6.23%, p=0.02) |
| suite-core | w3_buffer_scan | `tky-native` | runtime | 7.29 -> 7.74 ms (0.94x, +6.17%, p=0.02) |
| suite-std | collections_core | `tky-native` | size_raw | 144,720 -> 153,624 B (+6.15%) |
| suite-std | collections_core | `tky-wasm-jspi` | size_raw | 130,422 -> 137,703 B (+5.58%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | size_raw | 116,624 -> 122,128 B (+4.72%) |
| suite-core | w1_pure_cpu | `tky-native` | runtime | 95.23 -> 99.29 ms (0.96x, +4.26%, p=0.01) |

</details>

## Competitor Speed Gaps (Current Run vs Faster Peers)

> Surfaces items where the **current run** remains **>= 1.50x slower** than the fastest comparable peer (**P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x) alongside the self-trend (`prev -> curr`), so workloads that improved relative to `prev` are not mistaken for competitive parity. `tky-wasm-jspi` startup-floor rows and Wasm-GC size gaps are separated below.

| Suite | Workload | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | ---: | --- | --- | --- |
| suite-std | collections_core__dev | `tky-native` | 15.78 | `go-native` (4.98 ms, **3.17x**) | P1 | improved 2.10x (33.12 -> 15.78 ms), still 3.17x slower than go-native |
| suite-std | collections_core | `tky-native` | 5.19 | `blood-native` (2.24 ms, **2.32x**) | P1 | inconclusive 0.96x (4.99 -> 5.19 ms), still 2.32x slower than blood-native |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 4.23 | `rust-native` (1.96 ms, **2.16x**) | P1 | regressed 0.80x (3.37 -> 4.23 ms), now 2.16x slower than rust-native |
| suite-std | collections_core | `tky-wasm-cm` | 9.38 | `blood-wasm` (4.58 ms, **2.05x**) | P1 | improved 1.34x (12.60 -> 9.38 ms), still 2.05x slower than blood-wasm |
| suite-parallel | rpc_pubsub | `tky-native` | 2.36 | `blood-native` (1.45 ms, **1.63x**) | Watch | improved 4.36x (10.30 -> 2.36 ms), still 1.63x slower than blood-native |
| suite-ui | pokedex_filter | `tky-native` | 3.50 | `rust-native` (2.23 ms, **1.57x**) | Watch | regressed 0.69x (2.43 -> 3.50 ms), now 1.57x slower than rust-native |
| suite-core | w2_adt_memory | `tky-native` | 13.44 | `go-native` (8.88 ms, **1.51x**) | Watch | regressed 0.72x (9.73 -> 13.44 ms), now 1.51x slower than go-native |

### Compile & CLI Speed Gaps (`suite-compile` / `cli_commands`)

| Source | Workload | Metric | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 1324.71 | `js-node` (68.36 ms, **19.38x**; compiled: `blood-native` 563.33 ms, 2.35x) | **P0** | improved 1.08x (1431.19 -> 1324.71 ms), still 19.38x slower than js-node |
| `cli_commands` | dag_65pkg | `fmt (warm)` | `tky-native` | 30.62 | `moonbit-native` (4.26 ms, **7.19x**) | **P0** | improved 1.05x (32.24 -> 30.62 ms), still 7.19x slower than moonbit-native |
| `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 414.68 | `js-node` (64.65 ms, **6.41x**; compiled: `blood-native` 244.64 ms, 1.70x) | **P0** | flat 1.00x (413.99 -> 414.68 ms), still 6.41x slower than js-node |
| `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 904.07 | `rust-native` (169.75 ms, **5.33x**) | **P0** | regressed 0.64x (579.58 -> 904.07 ms), now 5.33x slower than rust-native |
| `cli_commands` | dag_65pkg | `fmt (cold)` | `tky-native` | 31.34 | `go-native` (9.56 ms, **3.28x**) | P1 | improved 1.08x (33.86 -> 31.34 ms), still 3.28x slower than go-native |
| `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 5.11 | `go-native` (1.86 ms, **2.75x**) | P1 | flat 1.04x (5.32 -> 5.11 ms), still 2.75x slower than go-native |
| `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 6.27 | `go-native` (2.57 ms, **2.44x**) | P1 | regressed 0.95x (5.97 -> 6.27 ms), now 2.44x slower than go-native |
| `suite-compile` | dag_65pkg | `cold_release_ms` | `tky-native` | 1254.88 | `blood-native` (572.96 ms, **2.19x**) | P1 | improved 1.25x (1562.98 -> 1254.88 ms), still 2.19x slower than blood-native |
| `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 163.06 | `rust-native` (78.02 ms, **2.09x**) | P1 | improved 1.99x (324.04 -> 163.06 ms), still 2.09x slower than rust-native |
| `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.35 | `blood-native` (2.69 ms, **1.62x**) | Watch | flat 0.98x (4.27 -> 4.35 ms), still 1.62x slower than blood-native |
| `cli_commands` | dag_65pkg | `check (warm)` | `tky-native` | 5.82 | `blood-native` (3.67 ms, **1.59x**) | Watch | regressed 0.88x (5.13 -> 5.82 ms), now 1.59x slower than blood-native |

_Separated structural noise: 9 `tky-wasm-jspi` rows (26.09–46.76 ms, 1.94x–9.92x; Node.js ~105 ms startup floor) and 127 Wasm `size_*` findings (see `results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers`)._

## Inconclusive / High-Variance

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-ui | media_svg_canvas | `tky-native` | runtime | 8.24 -> 5.48 ms (1.50x, -33.50%, p=0.69) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | runtime | 2.89 -> 3.30 ms (0.88x, +14.19%, p=0.42) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | runtime | 9.30 -> 10.57 ms (0.88x, +13.66%, p=0.15) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | runtime | 6.97 -> 7.84 ms (0.89x, +12.48%, p=0.31) |
| suite-core | w5_simd_math | `tky-wasm-cm` | runtime | 6.15 -> 6.70 ms (0.92x, +8.94%, p=0.10) |
| suite-std | collections_core | `tky-native` | runtime | 4.99 -> 5.19 ms (0.96x, +4.01%, p=0.14) |
| suite-std | text_unicode_glob_regex | `tky-native` | runtime | 11.23 -> 11.64 ms (0.96x, +3.65%, p=0.06) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | runtime | 23.80 -> 23.04 ms (1.03x, -3.19%, p=0.84) |

## Per-Workload Detailed Diff

| Suite | Workload | Target | Runtime `prev -> curr` | Verdict | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | Peak RSS Δ | Binary & Wasm Size Δ | Compile Time Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| suite-core | w1_pure_cpu | `tky-native` | 95.23 -> 99.29 ms (0.96x, +4.26%) | regression (mwu-exact p=0.01) | 0.71x -> 0.75x | 1.17x -> 1.22x | 0.77x -> 0.80x | 1.17x -> 1.21x | 0.36x -> 0.37x | 2500.00 -> 2352.00 KiB (-148.00, -5.92%) | raw 84,368 -> 86,424 B (+2,056, +2.44%)<br>strip 84,352 -> 86,408 B (+2,056, +2.44%) | 638.04 -> 714.10 ms (+76.06, +11.92%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 125.76 -> 127.68 ms (0.98x, +1.53%) | within_noise (mwu-exact p=0.22) | - | 0.81x -> 0.82x | 0.77x -> 0.78x | - | - | 20456.00 -> 20568.00 KiB (+112.00, +0.55%) | raw 76,311 -> 85,041 B (+8,730, +11.44%)<br>zst 25,533 -> 26,544 B (+1,011, +3.96%)<br>gz 27,949 -> 29,220 B (+1,271, +4.55%)<br>br 23,905 -> 24,941 B (+1,036, +4.33%) | 476.10 -> 581.16 ms (+105.06, +22.07%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 235.58 -> 153.23 ms (1.54x, -34.96%) | improvement (mwu-exact p=0.01) | - | 1.52x -> 0.99x | 1.45x -> 0.94x | - | - | 99220.00 -> 65240.00 KiB (-33980.00, -34.25%) | raw 59,639 -> 61,219 B (+1,580, +2.65%)<br>zst 20,479 -> 21,163 B (+684, +3.34%)<br>gz 22,575 -> 23,297 B (+722, +3.20%)<br>br 19,227 -> 19,914 B (+687, +3.57%) | 478.30 -> 554.16 ms (+75.86, +15.86%) |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 154.65 -> 155.04 ms (1.00x, +0.25%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 17760.00 -> 17820.00 KiB (+60.00, +0.34%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 660.94 -> 664.29 ms (+3.35, +0.51%) |
| suite-core | w1_pure_cpu | `blood-wasm` | 162.32 -> 162.70 ms (1.00x, +0.23%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 18552.00 -> 18592.00 KiB (+40.00, +0.22%) | raw 17,819 -> 17,819 B (0, 0.00%)<br>zst 7,445 -> 7,445 B (0, 0.00%)<br>gz 8,016 -> 8,016 B (0, 0.00%)<br>br 6,813 -> 6,813 B (0, 0.00%) | 221.46 -> 218.60 ms (-2.86, -1.29%) |
| suite-core | w1_pure_cpu | `rust-native` | 81.45 -> 81.84 ms (1.00x, +0.48%) | within_noise (mwu-exact p=0.03) | - | - | - | - | - | 2208.00 -> 2216.00 KiB (+8.00, +0.36%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.34 -> 10.52 ms (+0.18, +1.74%) |
| suite-core | w1_pure_cpu | `go-native` | 133.64 -> 132.47 ms (1.01x, -0.88%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 2092.00 -> 2136.00 KiB (+44.00, +2.10%) | raw 2,378,819 -> 2,378,747 B (-72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 40.14 -> 38.58 ms (-1.56, -3.89%) |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.47 -> 81.66 ms (1.00x, +0.23%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 2140.00 -> 2188.00 KiB (+48.00, +2.24%) | raw 320,888 -> 320,848 B (-40, -0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1138.71 -> 1143.20 ms (+4.49, +0.39%) |
| suite-core | w1_pure_cpu | `blood-native` | 124.35 -> 124.65 ms (1.00x, +0.24%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 1860.00 -> 1860.00 KiB (0.00, 0.00%) | raw 129,104 -> 129,104 B (0, 0.00%)<br>strip 129,104 -> 129,104 B (0, 0.00%) | 71.77 -> 72.28 ms (+0.51, +0.71%) |
| suite-core | w1_pure_cpu | `js-node` | 263.54 -> 264.92 ms (0.99x, +0.52%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 66940.00 -> 66912.00 KiB (-28.00, -0.04%) | - | - |
| suite-core | w2_adt_memory | `tky-native` | 9.73 -> 13.44 ms (0.72x, +38.13%) | regression (mwu-exact p=0.01) | 1.17x -> 1.51x | 0.67x -> 0.92x | 0.89x -> 1.17x | 0.90x -> 1.19x | 0.16x -> 0.22x | 21296.00 -> 23184.00 KiB (+1888.00, +8.87%) | raw 84,368 -> 86,424 B (+2,056, +2.44%)<br>strip 84,352 -> 86,408 B (+2,056, +2.44%) | 638.04 -> 714.10 ms (+76.06, +11.92%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 14.91 -> 15.18 ms (0.98x, +1.81%) | within_noise (mwu-exact p=0.55) | - | 0.70x -> 0.68x | 1.09x -> 0.99x | - | - | 40352.00 -> 38956.00 KiB (-1396.00, -3.46%) | raw 76,311 -> 85,041 B (+8,730, +11.44%)<br>zst 25,533 -> 26,544 B (+1,011, +3.96%)<br>gz 27,949 -> 29,220 B (+1,271, +4.55%)<br>br 23,905 -> 24,941 B (+1,036, +4.33%) | 476.10 -> 581.16 ms (+105.06, +22.07%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 125.30 -> 44.05 ms (2.84x, -64.84%) | improvement (mwu-exact p=0.01) | - | 5.92x -> 1.97x | 9.15x -> 2.86x | - | - | 119492.00 -> 84404.00 KiB (-35088.00, -29.36%) | raw 59,639 -> 61,219 B (+1,580, +2.65%)<br>zst 20,479 -> 21,163 B (+684, +3.34%)<br>gz 22,575 -> 23,297 B (+722, +3.20%)<br>br 19,227 -> 19,914 B (+687, +3.57%) | 478.30 -> 554.16 ms (+75.86, +15.86%) |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 21.15 -> 22.36 ms (0.95x, +5.72%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 45636.00 -> 45548.00 KiB (-88.00, -0.19%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 660.94 -> 664.29 ms (+3.35, +0.51%) |
| suite-core | w2_adt_memory | `blood-wasm` | 13.70 -> 15.38 ms (0.89x, +12.26%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 30760.00 -> 30872.00 KiB (+112.00, +0.36%) | raw 19,153 -> 19,153 B (0, 0.00%)<br>zst 7,914 -> 7,914 B (0, 0.00%)<br>gz 8,556 -> 8,556 B (0, 0.00%)<br>br 7,273 -> 7,273 B (0, 0.00%) | 829.07 -> 820.88 ms (-8.19, -0.99%) |
| suite-core | w2_adt_memory | `rust-native` | 10.84 -> 11.30 ms (0.96x, +4.24%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 14488.00 -> 14488.00 KiB (0.00, 0.00%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.34 -> 10.52 ms (+0.18, +1.74%) |
| suite-core | w2_adt_memory | `go-native` | 8.29 -> 8.88 ms (0.93x, +7.12%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 12696.00 -> 12632.00 KiB (-64.00, -0.50%) | raw 2,378,819 -> 2,378,747 B (-72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 40.14 -> 38.58 ms (-1.56, -3.89%) |
| suite-core | w2_adt_memory | `moonbit-native` | 14.43 -> 14.64 ms (0.99x, +1.46%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 20692.00 -> 20684.00 KiB (-8.00, -0.04%) | raw 320,888 -> 320,848 B (-40, -0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1138.71 -> 1143.20 ms (+4.49, +0.39%) |
| suite-core | w2_adt_memory | `blood-native` | 10.95 -> 11.52 ms (0.95x, +5.21%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 14404.00 -> 14404.00 KiB (0.00, 0.00%) | raw 129,104 -> 129,104 B (0, 0.00%)<br>strip 129,104 -> 129,104 B (0, 0.00%) | 71.77 -> 72.28 ms (+0.51, +0.71%) |
| suite-core | w2_adt_memory | `js-node` | 60.79 -> 61.81 ms (0.98x, +1.68%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 106508.00 -> 106732.00 KiB (+224.00, +0.21%) | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 7.29 -> 7.74 ms (0.94x, +6.17%) | regression (mwu-exact p=0.02) | 0.97x -> 0.96x | 1.10x -> 1.06x | 1.13x -> 1.13x | 1.05x -> 1.01x | 0.13x -> 0.14x | 9928.00 -> 9984.00 KiB (+56.00, +0.56%) | raw 84,368 -> 86,424 B (+2,056, +2.44%)<br>strip 84,352 -> 86,408 B (+2,056, +2.44%) | 638.04 -> 714.10 ms (+76.06, +11.92%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 9.52 -> 10.38 ms (0.92x, +9.03%) | regression (mwu-exact p=0.03) | - | 0.88x -> 0.91x | 0.75x -> 0.77x | - | - | 28268.00 -> 28328.00 KiB (+60.00, +0.21%) | raw 76,311 -> 85,041 B (+8,730, +11.44%)<br>zst 25,533 -> 26,544 B (+1,011, +3.96%)<br>gz 27,949 -> 29,220 B (+1,271, +4.55%)<br>br 23,905 -> 24,941 B (+1,036, +4.33%) | 476.10 -> 581.16 ms (+105.06, +22.07%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 115.49 -> 34.95 ms (3.30x, -69.74%) | improvement (mwu-exact p=0.01) | - | 10.72x -> 3.07x | 9.11x -> 2.59x | - | - | 107500.00 -> 72652.00 KiB (-34848.00, -32.42%) | raw 59,639 -> 61,219 B (+1,580, +2.65%)<br>zst 20,479 -> 21,163 B (+684, +3.34%)<br>gz 22,575 -> 23,297 B (+722, +3.20%)<br>br 19,227 -> 19,914 B (+687, +3.57%) | 478.30 -> 554.16 ms (+75.86, +15.86%) |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 10.77 -> 11.40 ms (0.94x, +5.85%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 25328.00 -> 25208.00 KiB (-120.00, -0.47%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 660.94 -> 664.29 ms (+3.35, +0.51%) |
| suite-core | w3_buffer_scan | `blood-wasm` | 12.68 -> 13.52 ms (0.94x, +6.62%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 25988.00 -> 26040.00 KiB (+52.00, +0.20%) | raw 21,062 -> 21,062 B (0, 0.00%)<br>zst 8,670 -> 8,670 B (0, 0.00%)<br>gz 9,399 -> 9,399 B (0, 0.00%)<br>br 7,976 -> 7,976 B (0, 0.00%) | 818.12 -> 833.70 ms (+15.58, +1.90%) |
| suite-core | w3_buffer_scan | `rust-native` | 6.94 -> 7.63 ms (0.91x, +9.94%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 9880.00 -> 9884.00 KiB (+4.00, +0.04%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.34 -> 10.52 ms (+0.18, +1.74%) |
| suite-core | w3_buffer_scan | `go-native` | 7.52 -> 8.03 ms (0.94x, +6.78%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 10392.00 -> 10328.00 KiB (-64.00, -0.62%) | raw 2,378,819 -> 2,378,747 B (-72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 40.14 -> 38.58 ms (-1.56, -3.89%) |
| suite-core | w3_buffer_scan | `moonbit-native` | 6.61 -> 7.30 ms (0.91x, +10.44%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 9760.00 -> 9792.00 KiB (+32.00, +0.33%) | raw 320,888 -> 320,848 B (-40, -0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1138.71 -> 1143.20 ms (+4.49, +0.39%) |
| suite-core | w3_buffer_scan | `blood-native` | 6.47 -> 6.85 ms (0.94x, +5.87%) | inconclusive (mwu-exact p=0.06) | - | - | - | - | - | 9668.00 -> 9604.00 KiB (-64.00, -0.66%) | raw 129,104 -> 129,104 B (0, 0.00%)<br>strip 129,104 -> 129,104 B (0, 0.00%) | 71.77 -> 72.28 ms (+0.51, +0.71%) |
| suite-core | w3_buffer_scan | `js-node` | 54.19 -> 54.99 ms (0.99x, +1.48%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 75944.00 -> 76020.00 KiB (+76.00, +0.10%) | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 0.82 -> 1.13 ms (0.73x, +37.80%) | regression (mwu-exact p=0.01) | 0.91x -> 0.83x | 1.39x -> 1.01x | 1.21x -> 1.02x | 1.28x -> 1.01x | 0.03x -> 0.04x | 2628.00 -> 2484.00 KiB (-144.00, -5.48%) | raw 84,368 -> 86,424 B (+2,056, +2.44%)<br>strip 84,352 -> 86,408 B (+2,056, +2.44%) | 638.04 -> 714.10 ms (+76.06, +11.92%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 2.89 -> 3.30 ms (0.88x, +14.19%) | inconclusive (mwu-exact p=0.42) | - | 1.01x -> 1.07x | 1.30x -> 1.25x | - | - | 20584.00 -> 20560.00 KiB (-24.00, -0.12%) | raw 76,311 -> 85,041 B (+8,730, +11.44%)<br>zst 25,533 -> 26,544 B (+1,011, +3.96%)<br>gz 27,949 -> 29,220 B (+1,271, +4.55%)<br>br 23,905 -> 24,941 B (+1,036, +4.33%) | 476.10 -> 581.16 ms (+105.06, +22.07%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 106.82 -> 26.09 ms (4.09x, -75.58%) | improvement (mwu-exact p=0.01) | - | 37.48x -> 8.44x | 48.12x -> 9.92x | - | - | 99288.00 -> 63640.00 KiB (-35648.00, -35.90%) | raw 59,639 -> 61,219 B (+1,580, +2.65%)<br>zst 20,479 -> 21,163 B (+684, +3.34%)<br>gz 22,575 -> 23,297 B (+722, +3.20%)<br>br 19,227 -> 19,914 B (+687, +3.57%) | 478.30 -> 554.16 ms (+75.86, +15.86%) |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 2.85 -> 3.09 ms (0.92x, +8.42%) | inconclusive (mwu-exact p=0.21) | - | - | - | - | - | 17680.00 -> 17748.00 KiB (+68.00, +0.38%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 660.94 -> 664.29 ms (+3.35, +0.51%) |
| suite-core | w4_effect_handlers | `blood-wasm` | 2.22 -> 2.63 ms (0.84x, +18.47%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 18788.00 -> 18448.00 KiB (-340.00, -1.81%) | raw 17,870 -> 17,870 B (0, 0.00%)<br>zst 7,382 -> 7,382 B (0, 0.00%)<br>gz 7,967 -> 7,967 B (0, 0.00%)<br>br 6,790 -> 6,790 B (0, 0.00%) | 839.17 -> 806.28 ms (-32.89, -3.92%) |
| suite-core | w4_effect_handlers | `rust-native` | 0.64 -> 1.12 ms (0.57x, +75.00%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2200.00 -> 2240.00 KiB (+40.00, +1.82%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.34 -> 10.52 ms (+0.18, +1.74%) |
| suite-core | w4_effect_handlers | `go-native` | 0.90 -> 1.36 ms (0.66x, +51.11%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2200.00 -> 2136.00 KiB (-64.00, -2.91%) | raw 2,378,819 -> 2,378,747 B (-72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 40.14 -> 38.58 ms (-1.56, -3.89%) |
| suite-core | w4_effect_handlers | `moonbit-native` | 0.59 -> 1.12 ms (0.53x, +89.83%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2156.00 -> 2188.00 KiB (+32.00, +1.48%) | raw 320,888 -> 320,848 B (-40, -0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1138.71 -> 1143.20 ms (+4.49, +0.39%) |
| suite-core | w4_effect_handlers | `blood-native` | 0.68 -> 1.11 ms (0.61x, +63.24%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 1860.00 -> 1860.00 KiB (0.00, 0.00%) | raw 129,104 -> 129,104 B (0, 0.00%)<br>strip 129,104 -> 129,104 B (0, 0.00%) | 71.77 -> 72.28 ms (+0.51, +0.71%) |
| suite-core | w4_effect_handlers | `js-node` | 27.73 -> 28.55 ms (0.97x, +2.96%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 60580.00 -> 61152.00 KiB (+572.00, +0.94%) | - | - |
| suite-core | w5_simd_math | `tky-native` | 3.27 -> 3.64 ms (0.90x, +11.31%) | regression (mwu-exact p=0.03) | 0.96x -> 0.95x | 1.09x -> 1.04x | 1.37x -> 1.27x | 0.98x -> 0.97x | 0.08x -> 0.09x | 2520.00 -> 2356.00 KiB (-164.00, -6.51%) | raw 84,368 -> 86,424 B (+2,056, +2.44%)<br>strip 84,352 -> 86,408 B (+2,056, +2.44%) | 638.04 -> 714.10 ms (+76.06, +11.92%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | 6.15 -> 6.70 ms (0.92x, +8.94%) | inconclusive (mwu-exact p=0.10) | - | 1.08x -> 1.11x | 1.22x -> 1.22x | - | - | 20480.00 -> 20168.00 KiB (-312.00, -1.52%) | raw 76,311 -> 85,041 B (+8,730, +11.44%)<br>zst 25,533 -> 26,544 B (+1,011, +3.96%)<br>gz 27,949 -> 29,220 B (+1,271, +4.55%)<br>br 23,905 -> 24,941 B (+1,036, +4.33%) | 476.10 -> 581.16 ms (+105.06, +22.07%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 110.67 -> 30.72 ms (3.60x, -72.24%) | improvement (mwu-exact p=0.01) | - | 19.35x -> 5.10x | 22.00x -> 5.62x | - | - | 99788.00 -> 64940.00 KiB (-34848.00, -34.92%) | raw 59,639 -> 61,219 B (+1,580, +2.65%)<br>zst 20,479 -> 21,163 B (+684, +3.34%)<br>gz 22,575 -> 23,297 B (+722, +3.20%)<br>br 19,227 -> 19,914 B (+687, +3.57%) | 478.30 -> 554.16 ms (+75.86, +15.86%) |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 5.72 -> 6.02 ms (0.95x, +5.24%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 17784.00 -> 17612.00 KiB (-172.00, -0.97%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 660.94 -> 664.29 ms (+3.35, +0.51%) |
| suite-core | w5_simd_math | `blood-wasm` | 5.03 -> 5.47 ms (0.92x, +8.75%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 18740.00 -> 18648.00 KiB (-92.00, -0.49%) | raw 17,577 -> 17,577 B (0, 0.00%)<br>zst 7,368 -> 7,368 B (0, 0.00%)<br>gz 7,932 -> 7,932 B (0, 0.00%)<br>br 6,755 -> 6,755 B (0, 0.00%) | 782.84 -> 810.26 ms (+27.42, +3.50%) |
| suite-core | w5_simd_math | `rust-native` | 3.35 -> 3.75 ms (0.89x, +11.94%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2232.00 -> 2232.00 KiB (0.00, 0.00%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.34 -> 10.52 ms (+0.18, +1.74%) |
| suite-core | w5_simd_math | `go-native` | 3.40 -> 3.85 ms (0.88x, +13.24%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2200.00 -> 2136.00 KiB (-64.00, -2.91%) | raw 2,378,819 -> 2,378,747 B (-72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 40.14 -> 38.58 ms (-1.56, -3.89%) |
| suite-core | w5_simd_math | `moonbit-native` | 3.00 -> 3.50 ms (0.86x, +16.67%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2188.00 -> 2156.00 KiB (-32.00, -1.46%) | raw 320,888 -> 320,848 B (-40, -0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1138.71 -> 1143.20 ms (+4.49, +0.39%) |
| suite-core | w5_simd_math | `blood-native` | 2.38 -> 2.87 ms (0.83x, +20.59%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 1860.00 -> 1860.00 KiB (0.00, 0.00%) | raw 129,104 -> 129,104 B (0, 0.00%)<br>strip 129,104 -> 129,104 B (0, 0.00%) | 71.77 -> 72.28 ms (+0.51, +0.71%) |
| suite-core | w5_simd_math | `js-node` | 39.00 -> 39.35 ms (0.99x, +0.90%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 68992.00 -> 69148.00 KiB (+156.00, +0.23%) | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 169.10 -> 132.13 ms (1.28x, -21.86%) | improvement (mwu-exact p=0.01) | 1.13x -> 0.86x | 1.30x -> 1.02x | 1.09x -> 0.84x | 1.09x -> 0.85x | - | 2500.00 -> 2340.00 KiB (-160.00, -6.40%) | raw 161,000 -> 95,496 B (-65,504, -40.69%)<br>strip 153,184 -> 88,424 B (-64,760, -42.28%) | 556.27 -> 498.24 ms (-58.03, -10.43%) |
| suite-core | w1_pure_cpu__dev | `rust-native` | 154.73 -> 154.97 ms (1.00x, +0.16%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 2232.00 -> 2200.00 KiB (-32.00, -1.43%) | raw 4,738,728 -> 4,738,712 B (-16, 0.00%)<br>strip 388,776 -> 388,776 B (0, 0.00%) | 9.94 -> 10.41 ms (+0.47, +4.73%) |
| suite-core | w1_pure_cpu__dev | `go-native` | 150.07 -> 153.43 ms (0.98x, +2.24%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 2264.00 -> 2264.00 KiB (0.00, 0.00%) | raw 2,323,830 -> 2,323,942 B (+112, 0.00%)<br>strip 1,601,720 -> 1,601,592 B (-128, -0.01%) | 50.14 -> 50.72 ms (+0.58, +1.16%) |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 129.74 -> 129.92 ms (1.00x, +0.14%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 2420.00 -> 2380.00 KiB (-40.00, -1.65%) | raw 865,920 -> 865,808 B (-112, -0.01%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 814.50 -> 826.91 ms (+12.41, +1.52%) |
| suite-core | w1_pure_cpu__dev | `blood-native` | 155.08 -> 157.39 ms (0.99x, +1.49%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 2288.00 -> 2292.00 KiB (+4.00, +0.17%) | raw 459,912 -> 459,912 B (0, 0.00%)<br>strip 386,432 -> 386,432 B (0, 0.00%) | 72.09 -> 73.09 ms (+1.00, +1.39%) |
| suite-core | w2_adt_memory__dev | `tky-native` | 18.34 -> 15.06 ms (1.22x, -17.88%) | improvement (mwu-exact p=0.02) | 1.37x -> 1.06x | 1.28x -> 0.92x | 1.50x -> 1.04x | 1.01x -> 0.85x | - | 21336.00 -> 23260.00 KiB (+1924.00, +9.02%) | raw 161,000 -> 95,496 B (-65,504, -40.69%)<br>strip 153,184 -> 88,424 B (-64,760, -42.28%) | 556.27 -> 498.24 ms (-58.03, -10.43%) |
| suite-core | w2_adt_memory__dev | `rust-native` | 18.10 -> 17.73 ms (1.02x, -2.04%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 14616.00 -> 14632.00 KiB (+16.00, +0.11%) | raw 4,738,728 -> 4,738,712 B (-16, 0.00%)<br>strip 388,776 -> 388,776 B (0, 0.00%) | 10.31 -> 10.81 ms (+0.50, +4.85%) |
| suite-core | w2_adt_memory__dev | `go-native` | 13.41 -> 14.21 ms (0.94x, +5.97%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 12888.00 -> 12760.00 KiB (-128.00, -0.99%) | raw 2,323,830 -> 2,323,942 B (+112, 0.00%)<br>strip 1,601,720 -> 1,601,592 B (-128, -0.01%) | 17.32 -> 15.29 ms (-2.03, -11.72%) |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 14.34 -> 16.40 ms (0.87x, +14.37%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 20708.00 -> 20704.00 KiB (-4.00, -0.02%) | raw 865,920 -> 865,808 B (-112, -0.01%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 41.75 -> 41.68 ms (-0.07, -0.17%) |
| suite-core | w2_adt_memory__dev | `blood-native` | 12.19 -> 14.44 ms (0.84x, +18.46%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 14708.00 -> 14708.00 KiB (0.00, 0.00%) | raw 459,912 -> 459,912 B (0, 0.00%)<br>strip 386,432 -> 386,432 B (0, 0.00%) | 3.22 -> 3.35 ms (+0.13, +4.04%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | 11.41 -> 9.04 ms (1.26x, -20.77%) | improvement (mwu-exact p=0.01) | 1.36x -> 1.02x | 0.51x -> 0.39x | 1.99x -> 1.34x | 1.61x -> 1.10x | 0.08x -> 0.06x | 9572.00 -> 9576.00 KiB (+4.00, +0.04%) | raw 86,136 -> 93,280 B (+7,144, +8.29%)<br>strip 86,120 -> 93,264 B (+7,144, +8.30%) | 689.47 -> 574.88 ms (-114.59, -16.62%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 14.21 -> 10.15 ms (1.40x, -28.57%) | improvement (mwu-exact p=0.01) | - | 0.13x -> 0.09x | 1.19x -> 0.78x | - | - | 28332.00 -> 28212.00 KiB (-120.00, -0.42%) | raw 80,726 -> 90,588 B (+9,862, +12.22%)<br>zst 26,387 -> 28,161 B (+1,774, +6.72%)<br>gz 29,007 -> 31,213 B (+2,206, +7.61%)<br>br 24,760 -> 26,418 B (+1,658, +6.70%) | 532.96 -> 454.65 ms (-78.31, -14.69%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 128.35 -> 43.32 ms (2.96x, -66.25%) | improvement (mwu-exact p=0.01) | - | 1.18x -> 0.39x | 10.71x -> 3.33x | - | - | 107676.00 -> 73424.00 KiB (-34252.00, -31.81%) | raw 64,589 -> 71,409 B (+6,820, +10.56%)<br>zst 21,370 -> 23,703 B (+2,333, +10.92%)<br>gz 23,689 -> 26,320 B (+2,631, +11.11%)<br>br 20,153 -> 22,275 B (+2,122, +10.53%) | 544.44 -> 408.34 ms (-136.10, -25.00%) |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 108.83 -> 110.92 ms (0.98x, +1.92%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 50416.00 -> 50608.00 KiB (+192.00, +0.38%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 683.03 -> 679.19 ms (-3.84, -0.56%) |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 11.98 -> 13.00 ms (0.92x, +8.51%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 26020.00 -> 26228.00 KiB (+208.00, +0.80%) | raw 21,958 -> 21,958 B (0, 0.00%)<br>zst 9,077 -> 9,077 B (0, 0.00%)<br>gz 9,834 -> 9,834 B (0, 0.00%)<br>br 8,371 -> 8,371 B (0, 0.00%) | 228.11 -> 220.10 ms (-8.01, -3.51%) |
| suite-mono | mono_aos_struct_scan | `rust-native` | 7.10 -> 8.20 ms (0.87x, +15.49%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 9884.00 -> 9884.00 KiB (0.00, 0.00%) | raw 447,272 -> 447,272 B (0, 0.00%)<br>strip 350,864 -> 350,864 B (0, 0.00%) | 10.11 -> 10.82 ms (+0.71, +7.02%) |
| suite-mono | mono_aos_struct_scan | `go-native` | 8.39 -> 8.82 ms (0.95x, +5.13%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 10324.00 -> 10388.00 KiB (+64.00, +0.62%) | raw 2,375,027 -> 2,375,067 B (+40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 40.44 -> 38.97 ms (-1.47, -3.64%) |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 22.47 -> 23.17 ms (0.97x, +3.12%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 15584.00 -> 15568.00 KiB (-16.00, -0.10%) | raw 324,176 -> 324,136 B (-40, -0.01%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.99 -> 1188.84 ms (-0.15, -0.01%) |
| suite-mono | mono_aos_struct_scan | `blood-native` | 5.74 -> 6.73 ms (0.85x, +17.25%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 9680.00 -> 9616.00 KiB (-64.00, -0.66%) | raw 141,264 -> 141,264 B (0, 0.00%)<br>strip 141,264 -> 141,264 B (0, 0.00%) | 73.41 -> 74.35 ms (+0.94, +1.28%) |
| suite-mono | mono_aos_struct_scan | `js-node` | 141.15 -> 140.12 ms (1.01x, -0.73%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 253348.00 -> 278664.00 KiB (+25316.00, +9.99%) | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 24.56 -> 12.38 ms (1.98x, -49.59%) | improvement (mwu-exact p=0.01) | 1.71x -> 0.84x | 1.83x -> 0.88x | 2.56x -> 1.17x | 1.88x -> 0.92x | 0.32x -> 0.16x | 9648.00 -> 9612.00 KiB (-36.00, -0.37%) | raw 86,136 -> 93,280 B (+7,144, +8.29%)<br>strip 86,120 -> 93,264 B (+7,144, +8.30%) | 689.47 -> 574.88 ms (-114.59, -16.62%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 40.24 -> 15.67 ms (2.57x, -61.06%) | improvement (mwu-exact p=0.01) | - | 1.73x -> 0.65x | 2.86x -> 1.04x | - | - | 30328.00 -> 30220.00 KiB (-108.00, -0.36%) | raw 80,726 -> 90,588 B (+9,862, +12.22%)<br>zst 26,387 -> 28,161 B (+1,774, +6.72%)<br>gz 29,007 -> 31,213 B (+2,206, +7.61%)<br>br 24,760 -> 26,418 B (+1,658, +6.70%) | 532.96 -> 454.65 ms (-78.31, -14.69%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 156.82 -> 42.98 ms (3.65x, -72.59%) | improvement (mwu-exact p=0.01) | - | 6.74x -> 1.78x | 11.14x -> 2.87x | - | - | 108712.00 -> 75808.00 KiB (-32904.00, -30.27%) | raw 64,589 -> 71,409 B (+6,820, +10.56%)<br>zst 21,370 -> 23,703 B (+2,333, +10.92%)<br>gz 23,689 -> 26,320 B (+2,631, +11.11%)<br>br 20,153 -> 22,275 B (+2,122, +10.53%) | 544.44 -> 408.34 ms (-136.10, -25.00%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 23.25 -> 24.14 ms (0.96x, +3.83%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 27392.00 -> 27364.00 KiB (-28.00, -0.10%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 683.03 -> 679.19 ms (-3.84, -0.56%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 14.08 -> 15.00 ms (0.94x, +6.53%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 26312.00 -> 26032.00 KiB (-280.00, -1.06%) | raw 24,509 -> 24,509 B (0, 0.00%)<br>zst 9,660 -> 9,660 B (0, 0.00%)<br>gz 10,510 -> 10,510 B (0, 0.00%)<br>br 8,886 -> 8,886 B (0, 0.00%) | 812.35 -> 800.21 ms (-12.14, -1.49%) |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 13.04 -> 13.52 ms (0.96x, +3.68%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 11804.00 -> 11804.00 KiB (0.00, 0.00%) | raw 447,272 -> 447,272 B (0, 0.00%)<br>strip 350,864 -> 350,864 B (0, 0.00%) | 10.11 -> 10.82 ms (+0.71, +7.02%) |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 14.34 -> 14.73 ms (0.97x, +2.72%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 12244.00 -> 12308.00 KiB (+64.00, +0.52%) | raw 2,375,027 -> 2,375,067 B (+40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 40.44 -> 38.97 ms (-1.47, -3.64%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 13.45 -> 14.12 ms (0.95x, +4.98%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 9764.00 -> 9764.00 KiB (0.00, 0.00%) | raw 324,176 -> 324,136 B (-40, -0.01%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.99 -> 1188.84 ms (-0.15, -0.01%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 9.61 -> 10.57 ms (0.91x, +9.99%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 9680.00 -> 9616.00 KiB (-64.00, -0.66%) | raw 141,264 -> 141,264 B (0, 0.00%)<br>strip 141,264 -> 141,264 B (0, 0.00%) | 73.41 -> 74.35 ms (+0.94, +1.28%) |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | 77.64 -> 77.79 ms (1.00x, +0.19%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 78032.00 -> 78296.00 KiB (+264.00, +0.34%) | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 4.20 -> 5.14 ms (0.82x, +22.38%) | regression (mwu-exact p=0.02) | 0.94x -> 0.99x | 0.49x -> 0.56x | 1.20x -> 1.18x | 0.97x -> 1.05x | 0.06x -> 0.07x | 9032.00 -> 8988.00 KiB (-44.00, -0.49%) | raw 86,136 -> 93,280 B (+7,144, +8.29%)<br>strip 86,120 -> 93,264 B (+7,144, +8.30%) | 689.47 -> 574.88 ms (-114.59, -16.62%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 6.97 -> 7.84 ms (0.89x, +12.48%) | inconclusive (mwu-exact p=0.31) | - | 0.27x -> 0.30x | 0.98x -> 0.94x | - | - | 29836.00 -> 29820.00 KiB (-16.00, -0.05%) | raw 80,726 -> 90,588 B (+9,862, +12.22%)<br>zst 26,387 -> 28,161 B (+1,774, +6.72%)<br>gz 29,007 -> 31,213 B (+2,206, +7.61%)<br>br 24,760 -> 26,418 B (+1,658, +6.70%) | 532.96 -> 454.65 ms (-78.31, -14.69%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 111.87 -> 33.20 ms (3.37x, -70.32%) | improvement (mwu-exact p=0.01) | - | 4.39x -> 1.25x | 15.67x -> 3.96x | - | - | 109512.00 -> 75016.00 KiB (-34496.00, -31.50%) | raw 64,589 -> 71,409 B (+6,820, +10.56%)<br>zst 21,370 -> 23,703 B (+2,333, +10.92%)<br>gz 23,689 -> 26,320 B (+2,631, +11.11%)<br>br 20,153 -> 22,275 B (+2,122, +10.53%) | 544.44 -> 408.34 ms (-136.10, -25.00%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 25.49 -> 26.53 ms (0.96x, +4.08%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 43092.00 -> 43272.00 KiB (+180.00, +0.42%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 683.03 -> 679.19 ms (-3.84, -0.56%) |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 7.14 -> 8.38 ms (0.85x, +17.37%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 25972.00 -> 26236.00 KiB (+264.00, +1.02%) | raw 23,583 -> 23,583 B (0, 0.00%)<br>zst 9,810 -> 9,810 B (0, 0.00%)<br>gz 10,605 -> 10,605 B (0, 0.00%)<br>br 8,886 -> 8,886 B (0, 0.00%) | 830.90 -> 822.54 ms (-8.36, -1.01%) |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 4.35 -> 4.89 ms (0.89x, +12.41%) | inconclusive (mwu-exact p=0.06) | - | - | - | - | - | 13980.00 -> 13980.00 KiB (0.00, 0.00%) | raw 447,272 -> 447,272 B (0, 0.00%)<br>strip 350,864 -> 350,864 B (0, 0.00%) | 10.11 -> 10.82 ms (+0.71, +7.02%) |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 4.49 -> 5.21 ms (0.86x, +16.04%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 14676.00 -> 14740.00 KiB (+64.00, +0.44%) | raw 2,375,027 -> 2,375,067 B (+40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 40.44 -> 38.97 ms (-1.47, -3.64%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 8.56 -> 9.14 ms (0.94x, +6.78%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 17524.00 -> 17528.00 KiB (+4.00, +0.02%) | raw 324,176 -> 324,136 B (-40, -0.01%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.99 -> 1188.84 ms (-0.15, -0.01%) |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 3.51 -> 4.37 ms (0.80x, +24.50%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 9680.00 -> 9680.00 KiB (0.00, 0.00%) | raw 141,264 -> 141,264 B (0, 0.00%)<br>strip 141,264 -> 141,264 B (0, 0.00%) | 73.41 -> 74.35 ms (+0.94, +1.28%) |
| suite-mono | mono_generic_hof_pipeline | `js-node` | 67.75 -> 68.66 ms (0.99x, +1.34%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 131348.00 -> 132232.00 KiB (+884.00, +0.67%) | - | - |
| suite-mono | mono_generic_container_sort | `tky-native` | 13.97 -> 14.84 ms (0.94x, +6.23%) | regression (mwu-exact p=0.02) | 0.92x -> 0.96x | 0.66x -> 0.69x | 0.88x -> 0.93x | 1.23x -> 1.25x | 0.16x -> 0.17x | 6500.00 -> 6376.00 KiB (-124.00, -1.91%) | raw 86,136 -> 93,280 B (+7,144, +8.29%)<br>strip 86,120 -> 93,264 B (+7,144, +8.30%) | 689.47 -> 574.88 ms (-114.59, -16.62%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | 23.80 -> 23.04 ms (1.03x, -3.19%) | inconclusive (mwu-exact p=0.84) | - | 0.37x -> 0.35x | 1.03x -> 0.96x | - | - | 25076.00 -> 25092.00 KiB (+16.00, +0.06%) | raw 80,726 -> 90,588 B (+9,862, +12.22%)<br>zst 26,387 -> 28,161 B (+1,774, +6.72%)<br>gz 29,007 -> 31,213 B (+2,206, +7.61%)<br>br 24,760 -> 26,418 B (+1,658, +6.70%) | 532.96 -> 454.65 ms (-78.31, -14.69%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | 127.36 -> 46.76 ms (2.72x, -63.29%) | improvement (mwu-exact p=0.01) | - | 1.97x -> 0.71x | 5.50x -> 1.94x | - | - | 104224.00 -> 70380.00 KiB (-33844.00, -32.47%) | raw 64,589 -> 71,409 B (+6,820, +10.56%)<br>zst 21,370 -> 23,703 B (+2,333, +10.92%)<br>gz 23,689 -> 26,320 B (+2,631, +11.11%)<br>br 20,153 -> 22,275 B (+2,122, +10.53%) | 544.44 -> 408.34 ms (-136.10, -25.00%) |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | 64.70 -> 66.09 ms (0.98x, +2.15%) | within_noise (mwu-exact p=0.03) | - | - | - | - | - | 32172.00 -> 31876.00 KiB (-296.00, -0.92%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 3,992 -> 3,992 B (0, 0.00%)<br>gz 4,198 -> 4,198 B (0, 0.00%)<br>br 3,827 -> 3,827 B (0, 0.00%) | 683.03 -> 679.19 ms (-3.84, -0.56%) |
| suite-mono | mono_generic_container_sort | `blood-wasm` | 23.14 -> 24.09 ms (0.96x, +4.11%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 23056.00 -> 22704.00 KiB (-352.00, -1.53%) | raw 25,238 -> 25,238 B (0, 0.00%)<br>zst 10,349 -> 10,349 B (0, 0.00%)<br>gz 11,288 -> 11,288 B (0, 0.00%)<br>br 9,525 -> 9,525 B (0, 0.00%) | 836.44 -> 829.55 ms (-6.89, -0.82%) |
| suite-mono | mono_generic_container_sort | `rust-native` | 11.35 -> 11.83 ms (0.96x, +4.23%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 6684.00 -> 6684.00 KiB (0.00, 0.00%) | raw 447,272 -> 447,272 B (0, 0.00%)<br>strip 350,864 -> 350,864 B (0, 0.00%) | 10.11 -> 10.82 ms (+0.71, +7.02%) |
| suite-mono | mono_generic_container_sort | `go-native` | 15.25 -> 15.53 ms (0.98x, +1.84%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 7124.00 -> 7188.00 KiB (+64.00, +0.90%) | raw 2,375,027 -> 2,375,067 B (+40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 40.44 -> 38.97 ms (-1.47, -3.64%) |
| suite-mono | mono_generic_container_sort | `moonbit-native` | 21.11 -> 21.49 ms (0.98x, +1.80%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 8168.00 -> 8148.00 KiB (-20.00, -0.24%) | raw 324,176 -> 324,136 B (-40, -0.01%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1188.99 -> 1188.84 ms (-0.15, -0.01%) |
| suite-mono | mono_generic_container_sort | `blood-native` | 15.81 -> 16.03 ms (0.99x, +1.39%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 6608.00 -> 6608.00 KiB (0.00, 0.00%) | raw 141,264 -> 141,264 B (0, 0.00%)<br>strip 141,264 -> 141,264 B (0, 0.00%) | 73.41 -> 74.35 ms (+0.94, +1.28%) |
| suite-mono | mono_generic_container_sort | `js-node` | 89.40 -> 88.82 ms (1.01x, -0.65%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 105308.00 -> 106276.00 KiB (+968.00, +0.92%) | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 2.43 -> 3.45 ms (0.70x, +41.98%) | regression (mwu-exact p=0.01) | 1.00x -> 1.19x | - | 1.01x -> 1.21x | 0.76x -> 0.93x | - | 7332.00 -> 7868.00 KiB (+536.00, +7.31%) | raw 412,280 -> 369,656 B (-42,624, -10.34%)<br>strip 412,264 -> 369,640 B (-42,624, -10.34%) | 2496.54 -> 2271.71 ms (-224.83, -9.01%) |
| suite-parallel | fiber_spawn_join | `rust-native` | 3.19 -> 3.72 ms (0.86x, +16.61%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 5752.00 -> 5688.00 KiB (-64.00, -1.11%) | raw 980,120 -> 980,120 B (0, 0.00%)<br>strip 692,816 -> 692,816 B (0, 0.00%) | 16.13 -> 16.47 ms (+0.34, +2.11%) |
| suite-parallel | fiber_spawn_join | `go-native` | 2.44 -> 2.90 ms (0.84x, +18.85%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 5276.00 -> 5084.00 KiB (-192.00, -3.64%) | raw 2,384,582 -> 2,384,542 B (-40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 40.23 -> 39.02 ms (-1.21, -3.01%) |
| suite-parallel | fiber_spawn_join | `blood-native` | 2.41 -> 2.86 ms (0.84x, +18.67%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 3520.00 -> 3712.00 KiB (+192.00, +5.45%) | raw 454,624 -> 454,624 B (0, 0.00%)<br>strip 454,616 -> 454,616 B (0, 0.00%) | 119.04 -> 118.52 ms (-0.52, -0.44%) |
| suite-parallel | parallel_map_chunked | `tky-native` | 2.60 -> 2.62 ms (0.99x, +0.77%) | within_noise (mwu-exact p=0.51) | 1.13x -> 0.95x | - | 0.93x -> 0.99x | 1.21x -> 1.03x | - | 4720.00 -> 3132.00 KiB (-1588.00, -33.64%) | raw 412,280 -> 369,656 B (-42,624, -10.34%)<br>strip 412,264 -> 369,640 B (-42,624, -10.34%) | 2496.54 -> 2271.71 ms (-224.83, -9.01%) |
| suite-parallel | parallel_map_chunked | `rust-native` | 2.15 -> 2.55 ms (0.84x, +18.60%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 3460.00 -> 3436.00 KiB (-24.00, -0.69%) | raw 980,120 -> 980,120 B (0, 0.00%)<br>strip 692,816 -> 692,816 B (0, 0.00%) | 16.13 -> 16.47 ms (+0.34, +2.11%) |
| suite-parallel | parallel_map_chunked | `go-native` | 2.30 -> 2.76 ms (0.83x, +20.00%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2716.00 -> 2652.00 KiB (-64.00, -2.36%) | raw 2,384,582 -> 2,384,542 B (-40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 40.23 -> 39.02 ms (-1.21, -3.01%) |
| suite-parallel | parallel_map_chunked | `blood-native` | 2.80 -> 2.65 ms (1.06x, -5.36%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 2816.00 -> 2816.00 KiB (0.00, 0.00%) | raw 454,624 -> 454,624 B (0, 0.00%)<br>strip 454,616 -> 454,616 B (0, 0.00%) | 119.04 -> 118.52 ms (-0.52, -0.44%) |
| suite-parallel | work_stealing_scale | `tky-native` | 3.58 -> 3.21 ms (1.12x, -10.34%) | improvement (mwu-exact p=0.01) | 1.19x -> 0.90x | - | 1.34x -> 1.02x | 1.34x -> 1.01x | - | 4056.00 -> 3068.00 KiB (-988.00, -24.36%) | raw 412,280 -> 369,656 B (-42,624, -10.34%)<br>strip 412,264 -> 369,640 B (-42,624, -10.34%) | 2496.54 -> 2271.71 ms (-224.83, -9.01%) |
| suite-parallel | work_stealing_scale | `rust-native` | 2.68 -> 3.18 ms (0.84x, +18.66%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 3096.00 -> 3100.00 KiB (+4.00, +0.13%) | raw 980,120 -> 980,120 B (0, 0.00%)<br>strip 692,816 -> 692,816 B (0, 0.00%) | 16.13 -> 16.47 ms (+0.34, +2.11%) |
| suite-parallel | work_stealing_scale | `go-native` | 3.02 -> 3.56 ms (0.85x, +17.88%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2716.00 -> 2780.00 KiB (+64.00, +2.36%) | raw 2,384,582 -> 2,384,542 B (-40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 40.23 -> 39.02 ms (-1.21, -3.01%) |
| suite-parallel | work_stealing_scale | `blood-native` | 2.68 -> 3.16 ms (0.85x, +17.91%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2688.00 -> 2688.00 KiB (0.00, 0.00%) | raw 454,624 -> 454,624 B (0, 0.00%)<br>strip 454,616 -> 454,616 B (0, 0.00%) | 119.04 -> 118.52 ms (-0.52, -0.44%) |
| suite-parallel | rpc_pubsub | `tky-native` | 10.30 -> 2.36 ms (4.36x, -77.09%) | improvement (mwu-exact p=0.01) | 9.36x -> 1.48x | - | 10.20x -> 1.63x | 10.20x -> 1.52x | 0.43x -> 0.10x | 3312.00 -> 2860.00 KiB (-452.00, -13.65%) | raw 412,280 -> 369,656 B (-42,624, -10.34%)<br>strip 412,264 -> 369,640 B (-42,624, -10.34%) | 2496.54 -> 2271.71 ms (-224.83, -9.01%) |
| suite-parallel | rpc_pubsub | `rust-native` | 1.01 -> 1.55 ms (0.65x, +53.47%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 3200.00 -> 3296.00 KiB (+96.00, +3.00%) | raw 980,120 -> 980,120 B (0, 0.00%)<br>strip 692,816 -> 692,816 B (0, 0.00%) | 16.13 -> 16.47 ms (+0.34, +2.11%) |
| suite-parallel | rpc_pubsub | `go-native` | 1.10 -> 1.59 ms (0.69x, +44.55%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2332.00 -> 2268.00 KiB (-64.00, -2.74%) | raw 2,384,582 -> 2,384,542 B (-40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 40.23 -> 39.02 ms (-1.21, -3.01%) |
| suite-parallel | rpc_pubsub | `blood-native` | 1.01 -> 1.45 ms (0.70x, +43.56%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2432.00 -> 2484.00 KiB (+52.00, +2.14%) | raw 454,624 -> 454,624 B (0, 0.00%)<br>strip 454,616 -> 454,616 B (0, 0.00%) | 119.04 -> 118.52 ms (-0.52, -0.44%) |
| suite-parallel | rpc_pubsub | `js-node` | 23.70 -> 24.02 ms (0.99x, +1.35%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 59492.00 -> 59588.00 KiB (+96.00, +0.16%) | - | - |
| suite-std | collections_core | `tky-native` | 4.99 -> 5.19 ms (0.96x, +4.01%) | inconclusive (mwu-exact p=0.14) | 1.73x -> 1.50x | 1.55x -> 1.36x | 3.20x -> 2.32x | 1.54x -> 1.16x | 0.17x -> 0.16x | 7756.00 -> 4688.00 KiB (-3068.00, -39.56%) | raw 144,720 -> 153,624 B (+8,904, +6.15%)<br>strip 144,704 -> 153,608 B (+8,904, +6.15%) | 1565.53 -> 1968.27 ms (+402.74, +25.73%) |
| suite-std | collections_core | `tky-wasm-cm` | 12.60 -> 9.38 ms (1.34x, -25.56%) | improvement (mwu-exact p=0.01) | - | 0.90x -> 0.65x | 3.15x -> 2.05x | - | - | 26928.00 -> 23828.00 KiB (-3100.00, -11.51%) | raw 144,288 -> 153,923 B (+9,635, +6.68%)<br>zst 38,774 -> 39,043 B (+269, +0.69%)<br>gz 43,993 -> 44,772 B (+779, +1.77%)<br>br 36,101 -> 36,551 B (+450, +1.25%) | 1396.13 -> 1890.99 ms (+494.86, +35.45%) |
| suite-std | collections_core | `tky-wasm-jspi` | 119.78 -> 41.53 ms (2.88x, -65.33%) | improvement (mwu-exact p=0.01) | - | 8.59x -> 2.88x | 29.95x -> 9.07x | - | - | 111096.00 -> 78556.00 KiB (-32540.00, -29.29%) | raw 130,422 -> 137,703 B (+7,281, +5.58%)<br>zst 34,037 -> 34,953 B (+916, +2.69%)<br>gz 39,219 -> 40,379 B (+1,160, +2.96%)<br>br 31,977 -> 32,883 B (+906, +2.83%) | 1423.47 -> 1875.12 ms (+451.65, +31.73%) |
| suite-std | collections_core | `rust-native` | 3.24 -> 4.49 ms (0.72x, +38.58%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 3852.00 -> 3948.00 KiB (+96.00, +2.49%) | raw 458,896 -> 458,896 B (0, 0.00%)<br>strip 359,328 -> 359,328 B (0, 0.00%) | 10.82 -> 11.58 ms (+0.76, +7.02%) |
| suite-std | collections_core | `go-native` | 2.89 -> 3.47 ms (0.83x, +20.07%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 4180.00 -> 4180.00 KiB (0.00, 0.00%) | raw 2,373,610 -> 2,373,618 B (+8, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 40.00 -> 38.32 ms (-1.68, -4.20%) |
| suite-std | collections_core | `moonbit-native` | 3.22 -> 3.83 ms (0.84x, +18.94%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 4172.00 -> 4068.00 KiB (-104.00, -2.49%) | raw 319,440 -> 319,400 B (-40, -0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1177.70 -> 1169.13 ms (-8.57, -0.73%) |
| suite-std | collections_core | `moonbit-wasm-gc` | 13.94 -> 14.41 ms (0.97x, +3.37%) | regression (mwu-exact p=0.04) | - | - | - | - | - | 23680.00 -> 23700.00 KiB (+20.00, +0.08%) | raw 10,947 -> 10,947 B (0, 0.00%)<br>zst 4,543 -> 4,543 B (0, 0.00%)<br>gz 4,862 -> 4,862 B (0, 0.00%)<br>br 4,355 -> 4,355 B (0, 0.00%) | 674.18 -> 668.88 ms (-5.30, -0.79%) |
| suite-std | collections_core | `blood-native` | 1.56 -> 2.24 ms (0.70x, +43.59%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2772.00 -> 2772.00 KiB (0.00, 0.00%) | raw 145,616 -> 145,616 B (0, 0.00%)<br>strip 145,616 -> 145,616 B (0, 0.00%) | 221.89 -> 233.67 ms (+11.78, +5.31%) |
| suite-std | collections_core | `blood-wasm` | 4.00 -> 4.58 ms (0.87x, +14.50%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 19328.00 -> 19464.00 KiB (+136.00, +0.70%) | raw 49,635 -> 49,635 B (0, 0.00%)<br>zst 18,595 -> 18,595 B (0, 0.00%)<br>gz 20,461 -> 20,461 B (0, 0.00%)<br>br 16,895 -> 16,895 B (0, 0.00%) | 283.28 -> 282.25 ms (-1.03, -0.36%) |
| suite-std | collections_core | `js-node` | 29.99 -> 32.26 ms (0.93x, +7.57%) | inconclusive (mwu-exact p=0.06) | - | - | - | - | - | 70188.00 -> 70344.00 KiB (+156.00, +0.22%) | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 11.23 -> 11.64 ms (0.96x, +3.65%) | inconclusive (mwu-exact p=0.06) | 0.22x -> 0.23x | - | - | 1.14x -> 1.04x | 0.39x -> 0.38x | 2864.00 -> 2824.00 KiB (-40.00, -1.40%) | raw 340,576 -> 344,336 B (+3,760, +1.10%)<br>strip 340,560 -> 344,320 B (+3,760, +1.10%) | 2126.61 -> 2226.10 ms (+99.49, +4.68%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 26.38 -> 26.74 ms (0.99x, +1.36%) | within_noise (mwu-exact p=0.25) | - | - | - | - | - | 21272.00 -> 21400.00 KiB (+128.00, +0.60%) | raw 329,524 -> 329,947 B (+423, +0.13%)<br>zst 83,168 -> 80,959 B (-2,209, -2.66%)<br>gz 98,538 -> 95,859 B (-2,679, -2.72%)<br>br 78,238 -> 76,134 B (-2,104, -2.69%) | 1920.05 -> 2170.49 ms (+250.44, +13.04%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 135.15 -> 52.42 ms (2.58x, -61.21%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 102288.00 -> 70120.00 KiB (-32168.00, -31.45%) | raw 312,592 -> 315,732 B (+3,140, +1.00%)<br>zst 77,830 -> 78,639 B (+809, +1.04%)<br>gz 93,104 -> 93,885 B (+781, +0.84%)<br>br 73,213 -> 73,915 B (+702, +0.96%) | 1972.00 -> 2135.89 ms (+163.89, +8.31%) |
| suite-std | text_unicode_glob_regex | `rust-native` | 9.89 -> 11.18 ms (0.88x, +13.04%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 4000.00 -> 4040.00 KiB (+40.00, +1.00%) | raw 2,847,584 -> 2,847,584 B (0, 0.00%)<br>strip 2,155,200 -> 2,155,200 B (0, 0.00%) | 17.22 -> 19.10 ms (+1.88, +10.92%) |
| suite-std | text_unicode_glob_regex | `go-native` | 51.23 -> 50.31 ms (1.02x, -1.80%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 2548.00 -> 2548.00 KiB (0.00, 0.00%) | raw 2,769,466 -> 2,765,362 B (-4,104, -0.15%)<br>strip 1,822,880 -> 1,818,784 B (-4,096, -0.22%) | 44.40 -> 43.03 ms (-1.37, -3.09%) |
| suite-std | text_unicode_glob_regex | `js-node` | 28.98 -> 30.41 ms (0.95x, +4.93%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 63756.00 -> 63672.00 KiB (-84.00, -0.13%) | - | - |
| suite-std | serde_schema_formats | `tky-native` | 42.55 -> 21.29 ms (2.00x, -49.96%) | improvement (mwu-exact p=0.01) | - | - | - | 2.96x -> 1.28x | - | 2760.00 -> 2520.00 KiB (-240.00, -8.70%) | raw 464,864 -> 425,400 B (-39,464, -8.49%)<br>strip 464,848 -> 425,384 B (-39,464, -8.49%) | 2542.29 -> 2377.33 ms (-164.96, -6.49%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 75.51 -> 39.86 ms (1.89x, -47.21%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 21372.00 -> 21388.00 KiB (+16.00, +0.07%) | raw 397,075 -> 465,982 B (+68,907, +17.35%)<br>zst 93,300 -> 93,796 B (+496, +0.53%)<br>gz 113,298 -> 121,894 B (+8,596, +7.59%)<br>br 87,456 -> 87,950 B (+494, +0.56%) | 1966.50 -> 2223.45 ms (+256.95, +13.07%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 185.62 -> 75.73 ms (2.45x, -59.20%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 111096.00 -> 77076.00 KiB (-34020.00, -30.62%) | raw 387,251 -> 454,414 B (+67,163, +17.34%)<br>zst 90,192 -> 93,388 B (+3,196, +3.54%)<br>gz 109,906 -> 120,681 B (+10,775, +9.80%)<br>br 84,466 -> 87,870 B (+3,404, +4.03%) | 2006.55 -> 2218.03 ms (+211.48, +10.54%) |
| suite-std | serde_schema_formats | `rust-native` | 14.37 -> 16.67 ms (0.86x, +16.01%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 2708.00 -> 2688.00 KiB (-20.00, -0.74%) | raw 953,648 -> 953,648 B (0, 0.00%)<br>strip 736,512 -> 736,512 B (0, 0.00%) | 21.06 -> 27.10 ms (+6.04, +28.68%) |
| suite-std | value_parsers | `tky-native` | 7.87 -> 8.53 ms (0.92x, +8.39%) | regression (mwu-exact p=0.01) | 1.13x -> 1.09x | 0.55x -> 0.56x | - | 1.15x -> 1.00x | 0.16x -> 0.17x | 2092.00 -> 2024.00 KiB (-68.00, -3.25%) | raw 43,904 -> 46,272 B (+2,368, +5.39%)<br>strip 43,888 -> 46,256 B (+2,368, +5.40%) | 1346.36 -> 1678.38 ms (+332.02, +24.66%) |
| suite-std | value_parsers | `tky-wasm-cm` | 12.84 -> 15.16 ms (0.85x, +18.07%) | regression (mwu-exact p=0.01) | - | 0.28x -> 0.32x | - | - | - | 20344.00 -> 20008.00 KiB (-336.00, -1.65%) | raw 42,286 -> 43,040 B (+754, +1.78%)<br>zst 14,679 -> 15,056 B (+377, +2.57%)<br>gz 15,505 -> 15,922 B (+417, +2.69%)<br>br 13,734 -> 14,115 B (+381, +2.77%) | 1253.77 -> 1569.67 ms (+315.90, +25.20%) |
| suite-std | value_parsers | `tky-wasm-jspi` | 118.86 -> 39.26 ms (3.03x, -66.97%) | improvement (mwu-exact p=0.01) | - | 2.56x -> 0.82x | - | - | - | 100048.00 -> 66352.00 KiB (-33696.00, -33.68%) | raw 26,579 -> 29,007 B (+2,428, +9.14%)<br>zst 10,064 -> 11,132 B (+1,068, +10.61%)<br>gz 10,638 -> 11,783 B (+1,145, +10.76%)<br>br 9,436 -> 10,457 B (+1,021, +10.82%) | 1247.02 -> 1757.81 ms (+510.79, +40.96%) |
| suite-std | value_parsers | `rust-native` | 6.86 -> 8.56 ms (0.80x, +24.78%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2220.00 -> 2240.00 KiB (+20.00, +0.90%) | raw 437,944 -> 437,944 B (0, 0.00%)<br>strip 343,336 -> 343,336 B (0, 0.00%) | 16.54 -> 16.97 ms (+0.43, +2.60%) |
| suite-std | value_parsers | `go-native` | 6.96 -> 7.84 ms (0.89x, +12.64%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 6736.00 -> 7120.00 KiB (+384.00, +5.70%) | raw 2,367,809 -> 2,367,769 B (-40, 0.00%)<br>strip 1,527,968 -> 1,527,968 B (0, 0.00%) | 41.35 -> 41.13 ms (-0.22, -0.53%) |
| suite-std | value_parsers | `moonbit-native` | 14.35 -> 15.35 ms (0.93x, +6.97%) | inconclusive (mwu-exact p=0.06) | - | - | - | - | - | 2108.00 -> 2156.00 KiB (+48.00, +2.28%) | raw 310,688 -> 310,648 B (-40, -0.01%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1068.99 -> 1077.22 ms (+8.23, +0.77%) |
| suite-std | value_parsers | `moonbit-wasm-gc` | 46.48 -> 48.08 ms (0.97x, +3.44%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 17952.00 -> 18056.00 KiB (+104.00, +0.58%) | raw 5,439 -> 5,439 B (0, 0.00%)<br>zst 2,690 -> 2,690 B (0, 0.00%)<br>gz 2,783 -> 2,783 B (0, 0.00%)<br>br 2,559 -> 2,559 B (0, 0.00%) | 699.66 -> 678.39 ms (-21.27, -3.04%) |
| suite-std | value_parsers | `js-node` | 48.96 -> 49.73 ms (0.98x, +1.57%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 67900.00 -> 68276.00 KiB (+376.00, +0.55%) | - | - |
| suite-std | crypto_compress | `tky-native` | 3.51 -> 4.38 ms (0.80x, +24.79%) | regression (mwu-exact p=0.01) | - | - | - | 1.44x -> 1.32x | - | 5456.00 -> 5356.00 KiB (-100.00, -1.83%) | raw 5,207,464 -> 5,209,752 B (+2,288, +0.04%)<br>strip 5,207,456 -> 5,209,744 B (+2,288, +0.04%) | 1292.47 -> 1556.09 ms (+263.62, +20.40%) |
| suite-std | crypto_compress | `rust-native` | 2.43 -> 3.33 ms (0.73x, +37.04%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2684.00 -> 2712.00 KiB (+28.00, +1.04%) | raw 580,384 -> 580,384 B (0, 0.00%)<br>strip 467,024 -> 467,024 B (0, 0.00%) | 16.75 -> 19.53 ms (+2.78, +16.60%) |
| suite-std | wasm_boundary_arena | `tky-native` | 5.05 -> 2.29 ms (2.21x, -54.65%) | improvement (mwu-exact p=0.01) | 3.16x -> 0.90x | 3.69x -> 1.00x | 3.61x -> 1.00x | 3.80x -> 1.00x | 0.19x -> 0.08x | 2144.00 -> 2020.00 KiB (-124.00, -5.78%) | raw 41,408 -> 43,504 B (+2,096, +5.06%)<br>strip 41,392 -> 43,488 B (+2,096, +5.06%) | 1168.68 -> 529.89 ms (-638.79, -54.66%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 11.55 -> 4.29 ms (2.69x, -62.86%) | improvement (mwu-exact p=0.01) | - | 2.64x -> 0.81x | 4.25x -> 1.11x | - | - | 20452.00 -> 20316.00 KiB (-136.00, -0.66%) | raw 38,775 -> 40,781 B (+2,006, +5.17%)<br>zst 13,800 -> 14,002 B (+202, +1.46%)<br>gz 14,544 -> 14,761 B (+217, +1.49%)<br>br 12,919 -> 13,142 B (+223, +1.73%) | 1073.62 -> 438.76 ms (-634.86, -59.13%) |
| suite-std | wasm_boundary_arena | `rust-native` | 1.33 -> 2.30 ms (0.58x, +72.93%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2208.00 -> 2208.00 KiB (0.00, 0.00%) | raw 431,280 -> 431,280 B (0, 0.00%)<br>strip 337,752 -> 337,752 B (0, 0.00%) | 10.56 -> 11.31 ms (+0.75, +7.10%) |
| suite-std | wasm_boundary_arena | `go-native` | 1.60 -> 2.55 ms (0.63x, +59.37%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2120.00 -> 2120.00 KiB (0.00, 0.00%) | raw 2,355,081 -> 2,355,049 B (-32, 0.00%)<br>strip 1,519,776 -> 1,519,776 B (0, 0.00%) | 40.40 -> 40.06 ms (-0.34, -0.84%) |
| suite-std | wasm_boundary_arena | `moonbit-native` | 1.37 -> 2.30 ms (0.60x, +67.88%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2176.00 -> 2176.00 KiB (0.00, 0.00%) | raw 310,344 -> 310,312 B (-32, -0.01%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1061.18 -> 1069.70 ms (+8.52, +0.80%) |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 4.38 -> 5.32 ms (0.82x, +21.46%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 17936.00 -> 17896.00 KiB (-40.00, -0.22%) | raw 740 -> 740 B (0, 0.00%)<br>zst 497 -> 497 B (0, 0.00%)<br>gz 501 -> 501 B (0, 0.00%)<br>br 456 -> 456 B (0, 0.00%) | 659.76 -> 662.20 ms (+2.44, +0.37%) |
| suite-std | wasm_boundary_arena | `blood-native` | 1.40 -> 2.29 ms (0.61x, +63.57%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 1856.00 -> 1856.00 KiB (0.00, 0.00%) | raw 125,904 -> 125,904 B (0, 0.00%)<br>strip 125,904 -> 125,904 B (0, 0.00%) | 205.79 -> 203.70 ms (-2.09, -1.02%) |
| suite-std | wasm_boundary_arena | `blood-wasm` | 2.72 -> 3.85 ms (0.71x, +41.54%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 18428.00 -> 18620.00 KiB (+192.00, +1.04%) | raw 35,870 -> 35,870 B (0, 0.00%)<br>zst 10,672 -> 10,672 B (0, 0.00%)<br>gz 12,051 -> 12,051 B (0, 0.00%)<br>br 9,577 -> 9,577 B (0, 0.00%) | 215.30 -> 215.72 ms (+0.42, +0.20%) |
| suite-std | wasm_boundary_arena | `js-node` | 27.19 -> 28.27 ms (0.96x, +3.97%) | regression (mwu-exact p=0.05) | - | - | - | - | - | 64352.00 -> 64176.00 KiB (-176.00, -0.27%) | - | - |
| suite-std | collections_core__dev | `tky-native` | 33.12 -> 15.78 ms (2.10x, -52.36%) | improvement (mwu-exact p=0.01) | 8.20x -> 3.17x | 5.52x -> 2.31x | 7.17x -> 2.80x | 3.72x -> 1.56x | - | 8000.00 -> 4972.00 KiB (-3028.00, -37.85%) | raw 366,152 -> 262,520 B (-103,632, -28.30%)<br>strip 355,072 -> 252,168 B (-102,904, -28.98%) | 940.27 -> 1404.22 ms (+463.95, +49.34%) |
| suite-std | collections_core__dev | `rust-native` | 8.90 -> 10.09 ms (0.88x, +13.37%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 3992.00 -> 3976.00 KiB (-16.00, -0.40%) | raw 5,040,832 -> 5,040,816 B (-16, 0.00%)<br>strip 429,576 -> 429,576 B (0, 0.00%) | 10.14 -> 11.11 ms (+0.97, +9.57%) |
| suite-std | collections_core__dev | `go-native` | 4.04 -> 4.98 ms (0.81x, +23.27%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 4300.00 -> 4300.00 KiB (0.00, 0.00%) | raw 2,309,200 -> 2,309,096 B (-104, 0.00%)<br>strip 1,589,400 -> 1,589,272 B (-128, -0.01%) | 53.22 -> 52.43 ms (-0.79, -1.48%) |
| suite-std | collections_core__dev | `moonbit-native` | 6.00 -> 6.83 ms (0.88x, +13.83%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 4280.00 -> 4204.00 KiB (-76.00, -1.78%) | raw 806,936 -> 806,832 B (-104, -0.01%)<br>strip 159,280 -> 159,280 B (0, 0.00%) | 830.18 -> 828.96 ms (-1.22, -0.15%) |
| suite-std | collections_core__dev | `blood-native` | 4.62 -> 5.63 ms (0.82x, +21.86%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 3092.00 -> 3040.00 KiB (-52.00, -1.68%) | raw 505,008 -> 505,008 B (0, 0.00%)<br>strip 421,568 -> 421,568 B (0, 0.00%) | 75.56 -> 75.46 ms (-0.10, -0.13%) |
| suite-ui | pokedex_ui | `tky-native` | 55.49 -> 59.55 ms (0.93x, +7.32%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 4652.00 -> 4500.00 KiB (-152.00, -3.27%) | raw 1,975,072 -> 1,964,072 B (-11,000, -0.56%)<br>strip 1,975,056 -> 1,964,056 B (-11,000, -0.56%) | 7880.64 -> 6942.78 ms (-937.86, -11.90%) |
| suite-ui | pokedex_ui | `nsh-native` | 169.02 -> 170.78 ms (0.99x, +1.04%) | within_noise (mwu-exact p=0.25) | - | - | - | - | - | 15456.00 -> 15344.00 KiB (-112.00, -0.72%) | raw 23,302,816 -> 23,302,816 B (0, 0.00%)<br>strip 18,216,672 -> 18,216,672 B (0, 0.00%) | 81.73 -> 80.88 ms (-0.85, -1.04%) |
| suite-ui | pokedex_filter | `tky-native` | 2.43 -> 3.50 ms (0.69x, +44.03%) | regression (mwu-exact p=0.01) | - | - | - | 1.99x -> 1.57x | - | 3288.00 -> 3120.00 KiB (-168.00, -5.11%) | raw 1,975,072 -> 1,964,072 B (-11,000, -0.56%)<br>strip 1,975,056 -> 1,964,056 B (-11,000, -0.56%) | 2252.47 -> 557.01 ms (-1695.46, -75.27%) |
| suite-ui | pokedex_filter | `rust-native` | 1.22 -> 2.23 ms (0.55x, +82.79%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2312.00 -> 2320.00 KiB (+8.00, +0.35%) | raw 564,928 -> 564,928 B (0, 0.00%)<br>strip 446,944 -> 446,944 B (0, 0.00%) | 14.14 -> 15.94 ms (+1.80, +12.73%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 3.37 -> 4.23 ms (0.80x, +25.52%) | regression (mwu-exact p=0.01) | - | - | - | 3.59x -> 2.16x | - | 2372.00 -> 2172.00 KiB (-200.00, -8.43%) | raw 116,624 -> 122,128 B (+5,504, +4.72%)<br>strip 116,608 -> 122,112 B (+5,504, +4.72%) | 1456.07 -> 1579.80 ms (+123.73, +8.50%) |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 0.94 -> 1.96 ms (0.48x, +108.51%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2212.00 -> 2216.00 KiB (+4.00, +0.18%) | raw 431,200 -> 431,200 B (0, 0.00%)<br>strip 337,736 -> 337,736 B (0, 0.00%) | 10.21 -> 11.17 ms (+0.96, +9.40%) |
| suite-ui | media_svg_canvas | `tky-native` | 8.24 -> 5.48 ms (1.50x, -33.50%) | inconclusive (mwu-exact p=0.69) | - | - | - | 2.23x -> 1.13x | - | 2096.00 -> 1972.00 KiB (-124.00, -5.92%) | raw 42,576 -> 45,040 B (+2,464, +5.79%)<br>strip 42,560 -> 45,024 B (+2,464, +5.79%) | 1899.07 -> 2343.00 ms (+443.93, +23.38%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 9.30 -> 10.57 ms (0.88x, +13.66%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 20380.00 -> 20140.00 KiB (-240.00, -1.18%) | raw 39,989 -> 40,977 B (+988, +2.47%)<br>zst 14,068 -> 14,637 B (+569, +4.04%)<br>gz 14,861 -> 15,461 B (+600, +4.04%)<br>br 13,112 -> 13,673 B (+561, +4.28%) | 1830.53 -> 2266.09 ms (+435.56, +23.79%) |
| suite-ui | media_svg_canvas | `rust-native` | 3.69 -> 4.87 ms (0.76x, +31.98%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2204.00 -> 2216.00 KiB (+12.00, +0.54%) | raw 432,200 -> 432,200 B (0, 0.00%)<br>strip 338,360 -> 338,360 B (0, 0.00%) | 10.30 -> 12.13 ms (+1.83, +17.77%) |

## Compile Metric Diffs (`suite-compile`)

| Workload | Target | Cold Release Δ | Warm Leaf Δ | Warm Root Δ | Cold Dev Δ | Warm Leaf Dev Δ | Check Δ | Raw Size Δ | Stripped Size Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minimal_hello | `tky-native` | 253.76 -> 254.02 ms (+0.26, +0.10%) | - | - | 324.04 -> 163.06 ms (-160.98, -49.68%) | - | - | 32,256 -> 33,744 B (+1,488, +4.61%) | 32,240 -> 33,728 B (+1,488, +4.62%) |
| minimal_hello | `tky-wasm-jspi` | 145.30 -> 147.66 ms (+2.36, +1.62%) | - | - | - | - | - | 16,243 -> 17,767 B (+1,524, +9.38%) | - |
| minimal_hello | `tky-wasm-cm` | 134.59 -> 138.97 ms (+4.38, +3.25%) | - | - | - | - | - | 31,463 -> 32,666 B (+1,203, +3.82%) | - |
| minimal_hello | `rust-native` | 1360.74 -> 1357.43 ms (-3.31, -0.24%) | - | - | 72.71 -> 78.02 ms (+5.31, +7.30%) | - | - | 429,712 -> 429,712 B (0, 0.00%) | 336,384 -> 336,384 B (0, 0.00%) |
| minimal_hello | `go-native` | 1402.37 -> 1364.84 ms (-37.53, -2.68%) | - | - | 985.13 -> 983.66 ms (-1.47, -0.15%) | - | - | 2,337,716 -> 2,337,804 B (+88, 0.00%) | 1,507,488 -> 1,507,488 B (0, 0.00%) |
| minimal_hello | `moonbit-native` | 961.68 -> 960.36 ms (-1.32, -0.14%) | - | - | 790.01 -> 845.42 ms (+55.41, +7.01%) | - | - | 304,416 -> 304,376 B (-40, -0.01%) | 174,576 -> 174,576 B (0, 0.00%) |
| minimal_hello | `moonbit-wasm-gc` | 657.63 -> 647.47 ms (-10.16, -1.54%) | - | - | - | - | - | 369 -> 369 B (0, 0.00%) | - |
| minimal_hello | `blood-native` | 196.09 -> 199.24 ms (+3.15, +1.61%) | - | - | 192.50 -> 188.83 ms (-3.67, -1.91%) | - | - | 80,336 -> 80,336 B (0, 0.00%) | 80,336 -> 80,336 B (0, 0.00%) |
| minimal_hello | `blood-wasm` | 207.54 -> 203.70 ms (-3.84, -1.85%) | - | - | - | - | - | 4,506 -> 4,506 B (0, 0.00%) | - |
| dag_12pkg | `tky-native` | 296.94 -> 314.42 ms (+17.48, +5.89%) | 126.28 -> 92.86 ms (-33.42, -26.46%) | 80.96 -> 54.75 ms (-26.21, -32.37%) | 393.62 -> 228.18 ms (-165.44, -42.03%) | 56.86 -> 62.20 ms (+5.34, +9.39%) | 71.72 -> 112.32 ms (+40.60, +56.61%) | 77,528 -> 73,520 B (-4,008, -5.17%) | 77,512 -> 73,504 B (-4,008, -5.17%) |
| dag_12pkg | `rust-native` | 1482.56 -> 1477.93 ms (-4.63, -0.31%) | 1375.48 -> 1377.02 ms (+1.54, +0.11%) | - | - | - | - | 468,936 -> 468,936 B (0, 0.00%) | 373,048 -> 373,048 B (0, 0.00%) |
| dag_12pkg | `go-native` | 1406.41 -> 1393.67 ms (-12.74, -0.91%) | - | - | 1004.81 -> 997.14 ms (-7.67, -0.76%) | - | - | 2,433,484 -> 2,433,484 B (0, 0.00%) | 1,568,928 -> 1,568,928 B (0, 0.00%) |
| dag_12pkg | `moonbit-native` | 1370.66 -> 1368.07 ms (-2.59, -0.19%) | - | - | - | - | - | 345,864 -> 345,864 B (0, 0.00%) | 211,568 -> 211,568 B (0, 0.00%) |
| dag_12pkg | `moonbit-wasm-gc` | 718.71 -> 715.06 ms (-3.65, -0.51%) | - | - | - | - | - | 14,069 -> 14,069 B (0, 0.00%) | - |
| dag_12pkg | `blood-native` | 558.41 -> 227.92 ms (-330.49, -59.18%) | - | - | - | - | - | 135,120 -> 135,120 B (0, 0.00%) | 135,120 -> 135,120 B (0, 0.00%) |
| dag_12pkg | `blood-wasm` | 277.81 -> 274.62 ms (-3.19, -1.15%) | - | - | - | - | - | 45,353 -> 45,353 B (0, 0.00%) | - |
| dag_65pkg | `tky-native` | 1562.98 -> 1254.88 ms (-308.10, -19.71%) | 551.29 -> 319.92 ms (-231.37, -41.97%) | 522.08 -> 282.38 ms (-239.70, -45.91%) | 1175.65 -> 848.52 ms (-327.13, -27.83%) | 281.50 -> 303.47 ms (+21.97, +7.80%) | 585.69 -> 904.94 ms (+319.25, +54.51%) | 1,251,176 -> 946,064 B (-305,112, -24.39%) | 1,251,160 -> 946,048 B (-305,112, -24.39%) |
| dag_65pkg | `rust-native` | 1771.54 -> 1768.81 ms (-2.73, -0.15%) | 1508.23 -> 1506.07 ms (-2.16, -0.14%) | - | - | - | - | 1,367,992 -> 1,367,992 B (0, 0.00%) | 1,267,752 -> 1,267,752 B (0, 0.00%) |
| dag_65pkg | `go-native` | 1499.47 -> 1485.66 ms (-13.81, -0.92%) | - | - | 1105.43 -> 1089.00 ms (-16.43, -1.49%) | - | - | 2,797,423 -> 2,797,423 B (0, 0.00%) | 1,872,032 -> 1,872,032 B (0, 0.00%) |
| dag_65pkg | `moonbit-native` | 7155.36 -> 7128.36 ms (-27.00, -0.38%) | - | - | - | - | - | 1,728,544 -> 1,728,544 B (0, 0.00%) | 1,595,888 -> 1,595,888 B (0, 0.00%) |
| dag_65pkg | `moonbit-wasm-gc` | 844.92 -> 838.32 ms (-6.60, -0.78%) | - | - | - | - | - | 110,183 -> 110,183 B (0, 0.00%) | - |
| dag_65pkg | `blood-native` | 904.03 -> 572.96 ms (-331.07, -36.62%) | - | - | - | - | - | 294,928 -> 294,928 B (0, 0.00%) | 294,928 -> 294,928 B (0, 0.00%) |
| dag_65pkg | `blood-wasm` | 629.79 -> 613.47 ms (-16.32, -2.59%) | - | - | - | - | - | 209,876 -> 209,876 B (0, 0.00%) | - |

## Basic CLI Command Diffs (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold Δ | Warm Δ |
| --- | --- | --- | --- | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 5.97 -> 6.27 ms (+0.30, +5.03%) | 5.32 -> 5.11 ms (-0.21, -3.95%) |
| dag_12pkg | `check` | `tky-native` | `tky check` | 72.71 -> 112.11 ms (+39.40, +54.19%) | 4.27 -> 4.35 ms (+0.08, +1.87%) |
| dag_12pkg | `test` | `tky-native` | `tky test` | 413.99 -> 414.68 ms (+0.69, +0.17%) | 11.72 -> 11.13 ms (-0.59, -5.03%) |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 32.20 -> 34.96 ms (+2.76, +8.57%) | 31.84 -> 34.77 ms (+2.93, +9.20%) |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 1.94 -> 2.57 ms (+0.63, +32.47%) | 1.66 -> 1.86 ms (+0.20, +12.05%) |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1648.79 -> 1652.79 ms (+4.00, +0.24%) | 21.60 -> 21.63 ms (+0.03, +0.14%) |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 764.58 -> 771.06 ms (+6.48, +0.85%) | 69.64 -> 67.74 ms (-1.90, -2.73%) |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 135.13 -> 135.25 ms (+0.12, +0.09%) | 10.83 -> 11.34 ms (+0.51, +4.71%) |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 321.17 -> 321.85 ms (+0.68, +0.21%) | 95.71 -> 95.41 ms (-0.30, -0.31%) |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 16.44 -> 16.90 ms (+0.46, +2.80%) | 1.80 -> 2.33 ms (+0.53, +29.44%) |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 589.12 -> 595.22 ms (+6.10, +1.04%) | 23.94 -> 24.35 ms (+0.41, +1.71%) |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1194.12 -> 1210.02 ms (+15.90, +1.33%) | 66.42 -> 66.55 ms (+0.13, +0.20%) |
| dag_12pkg | `check` | `blood-native` | `blood check` | 116.92 -> 114.87 ms (-2.05, -1.75%) | 2.34 -> 2.69 ms (+0.35, +14.96%) |
| dag_12pkg | `test` | `blood-native` | `blood test` | 248.20 -> 244.64 ms (-3.56, -1.43%) | 130.34 -> 131.69 ms (+1.35, +1.04%) |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 675.59 -> 688.30 ms (+12.71, +1.88%) | 680.96 -> 660.42 ms (-20.54, -3.02%) |
| dag_12pkg | `test` | `js-node` | `node --test` | 65.11 -> 64.65 ms (-0.46, -0.71%) | 60.52 -> 62.56 ms (+2.04, +3.37%) |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 33.86 -> 31.34 ms (-2.52, -7.44%) | 32.24 -> 30.62 ms (-1.62, -5.02%) |
| dag_65pkg | `check` | `tky-native` | `tky check` | 579.58 -> 904.07 ms (+324.49, +55.99%) | 5.13 -> 5.82 ms (+0.69, +13.45%) |
| dag_65pkg | `test` | `tky-native` | `tky test` | 1431.19 -> 1324.71 ms (-106.48, -7.44%) | 9.77 -> 9.74 ms (-0.03, -0.31%) |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 507.33 -> 551.14 ms (+43.81, +8.64%) | 506.32 -> 552.41 ms (+46.09, +9.10%) |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.73 -> 9.56 ms (+0.83, +9.51%) | 8.07 -> 8.03 ms (-0.04, -0.50%) |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1791.13 -> 1799.24 ms (+8.11, +0.45%) | 31.02 -> 31.02 ms (0.00, 0.00%) |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 805.31 -> 799.48 ms (-5.83, -0.72%) | 81.02 -> 78.89 ms (-2.13, -2.63%) |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 166.59 -> 169.75 ms (+3.16, +1.90%) | 16.18 -> 17.06 ms (+0.88, +5.44%) |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1293.82 -> 1313.37 ms (+19.55, +1.51%) | 472.55 -> 473.47 ms (+0.92, +0.19%) |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 81.20 -> 83.38 ms (+2.18, +2.68%) | 3.35 -> 4.26 ms (+0.91, +27.16%) |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 743.56 -> 742.25 ms (-1.31, -0.18%) | 50.34 -> 51.11 ms (+0.77, +1.53%) |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3049.51 -> 3049.78 ms (+0.27, +0.01%) | 144.80 -> 142.55 ms (-2.25, -1.55%) |
| dag_65pkg | `check` | `blood-native` | `blood check` | 299.06 -> 308.09 ms (+9.03, +3.02%) | 2.76 -> 3.67 ms (+0.91, +32.97%) |
| dag_65pkg | `test` | `blood-native` | `blood test` | 560.37 -> 563.33 ms (+2.96, +0.53%) | 231.63 -> 234.70 ms (+3.07, +1.33%) |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 1283.96 -> 1291.08 ms (+7.12, +0.55%) | 820.60 -> 1209.77 ms (+389.17, +47.43%) |
| dag_65pkg | `test` | `js-node` | `node --test` | 69.79 -> 68.36 ms (-1.43, -2.05%) | 67.23 -> 66.16 ms (-1.07, -1.59%) |

## Parallel Scaling Diffs (8T Speedup)

| Suite | Workload | Target | 8T Speedup `prev -> curr` | Δ | Break `prev -> curr` |
| --- | --- | --- | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 4.10x -> 4.70x | +0.60x | no -> no |
| suite-parallel | work_stealing_scale | `rust-native` | 5.35x -> 4.67x | -0.68x | no -> no |
| suite-parallel | work_stealing_scale | `go-native` | 5.49x -> 4.80x | -0.69x | no -> no |
| suite-parallel | work_stealing_scale | `blood-native` | 5.50x -> 4.68x | -0.82x | no -> no |

## Added Workloads

None.

## Removed Workloads

None.

