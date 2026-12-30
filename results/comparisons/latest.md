# Benchmark Run Comparison: `20261228T092820Z-28de69fa` -> `20261230T083006Z-7cd1ecc8`

> **Single-host CPU check passed**: Both `prev` and `curr` ran on **AMD Ryzen 5 9600X 6-Core Processor** (`nixos` -> `nixos`, 12 logical CPUs).

- **Previous**: `20261228T092820Z-28de69fa` (tky `28de69fa`, `results/runs/20261228T092820Z-28de69fa.json`)
- **Current**: `20261230T083006Z-7cd1ecc8` (tky `7cd1ecc8`, `results/runs/20261230T083006Z-7cd1ecc8.json`)
- **Mode**: `significant`
- **CPU Pin**: `off` -> `off`

## Executive Summary

| Metric | Value |
| --- | --- |
| Compare mode | `significant` |
| Summary | correctness=0, regressions=78, improvements=48, inconclusive=7, within_noise=83, unchanged=0 |
| Common / Added / Removed workloads | 26 / 0 / 0 (170 paired rows) |
| `tky-*` runtime geomean speedup | **1.62x** (54 paired rows) |
| `tky-*` runtime median speedup | **1.27x** |
| P0 findings (CRITICAL >=10x) | 102 -> 97 (-5) [crit: 48 -> 47 (-1)] |
| P1 findings | 91 -> 80 (-11) |
| Competitor speed gaps (non-JSPI >=1.50x) | runtime=14, compile_cli=11, scaling=1 (separated JSPI=11, Wasm size=127) |
| Fairness verified / pending | 168 -> 144 / 0 -> 0 |
| Perceus RC leaks | 0 -> 0 (0) |
| Aggregate compile time (`tky-*`) | 2912.10 -> 2393.57 ms (-518.53, -17.81%) |
| Aggregate native raw / stripped (`tky-native`) | 12,668,240 -> 13,455,936 B (+787,696, +6.22%) / 12,641,296 -> 13,428,864 B (+787,568, +6.23%) |
| Aggregate Wasm raw / zst / gz / br (`tky-wasm-*`) | 2,576,891 -> 3,109,791 B (+532,900, +20.68%) / 893,218 -> 891,000 B (-2,218, -0.25%) / 868,134 -> 1,017,010 B (+148,876, +17.15%) / 727,016 -> 835,964 B (+108,948, +14.99%) |
| Aggregate peak RSS (`tky-*`) | 1997172.00 -> 1914760.00 KiB (-82412.00, -4.13%) |

## Correctness Signals

None.

## Significant Improvements

> Showing top 15 of 48 items (sorted by |delta%|). Pass `--all-highlights` to inline all 48 items, or expand the remaining 33 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | runtime | 681.97 -> 26.38 ms (25.85x, -96.13%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-native` | runtime | 150.00 -> 11.23 ms (13.36x, -92.51%, p=0.01) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | runtime | 61.10 -> 11.55 ms (5.29x, -81.10%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | runtime | 701.27 -> 135.15 ms (5.19x, -80.73%, p=0.01) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | runtime | 57.93 -> 14.91 ms (3.89x, -74.26%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | runtime | 236.89 -> 75.51 ms (3.14x, -68.12%, p=0.01) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | runtime | 27.25 -> 9.30 ms (2.93x, -65.87%, p=0.01) |
| suite-core | w2_adt_memory__dev | `tky-native` | runtime | 52.02 -> 18.34 ms (2.84x, -64.74%, p=0.01) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | runtime | 105.41 -> 40.24 ms (2.62x, -61.83%, p=0.01) |
| suite-core | w2_adt_memory | `tky-native` | runtime | 23.66 -> 9.73 ms (2.43x, -58.88%, p=0.01) |
| suite-std | value_parsers | `tky-wasm-cm` | runtime | 28.61 -> 12.84 ms (2.23x, -55.12%, p=0.01) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | runtime | 21.16 -> 9.52 ms (2.22x, -55.01%, p=0.01) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | runtime | 30.62 -> 14.21 ms (2.15x, -53.59%, p=0.01) |
| suite-core | w1_pure_cpu__dev | `tky-native` | runtime | 363.76 -> 169.10 ms (2.15x, -53.51%, p=0.01) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | runtime | 6.56 -> 3.37 ms (1.95x, -48.63%, p=0.01) |

<details>
<summary>Remaining 33 of 48 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-parallel | fiber_spawn_join | `tky-native` | runtime | 4.66 -> 2.43 ms (1.92x, -47.85%, p=0.01) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | runtime | 45.15 -> 23.80 ms (1.90x, -47.29%, p=0.01) |
| suite-core | w2_adt_memory | `tky-native` | rss | 40020.00 -> 21296.00 KiB (-46.79%) |
| suite-core | w2_adt_memory__dev | `tky-native` | rss | 40016.00 -> 21336.00 KiB (-46.68%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | runtime | 12.67 -> 6.97 ms (1.82x, -44.99%, p=0.01) |
| suite-std | collections_core | `tky-wasm-cm` | runtime | 22.41 -> 12.60 ms (1.78x, -43.78%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | runtime | 328.66 -> 185.62 ms (1.77x, -43.52%, p=0.01) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | runtime | 213.29 -> 125.76 ms (1.70x, -41.04%, p=0.01) |
| suite-std | wasm_boundary_arena | `tky-native` | runtime | 8.52 -> 5.05 ms (1.69x, -40.73%, p=0.01) |
| suite-std | serde_schema_formats | `tky-native` | runtime | 70.54 -> 42.55 ms (1.66x, -39.68%, p=0.01) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | rss | 60068.00 -> 40352.00 KiB (-32.82%) |
| suite-core | w4_effect_handlers | `tky-native` | runtime | 1.19 -> 0.82 ms (1.45x, -31.09%, p=0.01) |
| suite-std | collections_core | `tky-native` | runtime | 6.49 -> 4.99 ms (1.30x, -23.11%, p=0.01) |
| suite-ui | pokedex_ui | `tky-native` | runtime | 71.40 -> 55.49 ms (1.29x, -22.28%, p=0.01) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | runtime | 154.81 -> 125.30 ms (1.24x, -19.06%, p=0.01) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | rss | 140896.00 -> 119492.00 KiB (-15.19%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | runtime | 28.89 -> 24.56 ms (1.18x, -14.99%, p=0.01) |
| suite-core | w5_simd_math | `tky-native` | runtime | 3.74 -> 3.27 ms (1.14x, -12.57%, p=0.01) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | runtime | 145.39 -> 127.36 ms (1.14x, -12.40%, p=0.01) |
| suite-ui | pokedex_filter | `tky-native` | runtime | 2.73 -> 2.43 ms (1.12x, -10.99%, p=0.01) |
| suite-core | w5_simd_math | `tky-wasm-cm` | runtime | 6.90 -> 6.15 ms (1.12x, -10.87%, p=0.02) |
| suite-std | value_parsers | `tky-native` | runtime | 8.82 -> 7.87 ms (1.12x, -10.77%, p=0.01) |
| suite-std | collections_core | `tky-wasm-jspi` | runtime | 132.26 -> 119.78 ms (1.10x, -9.44%, p=0.01) |
| suite-mono | mono_generic_container_sort | `tky-native` | runtime | 15.34 -> 13.97 ms (1.10x, -8.93%, p=0.01) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | runtime | 171.22 -> 156.82 ms (1.09x, -8.41%, p=0.01) |
| suite-std | collections_core__dev | `tky-native` | runtime | 36.08 -> 33.12 ms (1.09x, -8.20%, p=0.01) |
| suite-std | value_parsers | `tky-wasm-jspi` | runtime | 129.06 -> 118.86 ms (1.09x, -7.90%, p=0.01) |
| suite-std | crypto_compress | `tky-native` | runtime | 3.78 -> 3.51 ms (1.08x, -7.14%, p=0.01) |
| suite-ui | pokedex_filter | `tky-native` | compile | 2414.46 -> 2252.47 ms (-6.71%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | runtime | 251.17 -> 235.58 ms (1.07x, -6.21%, p=0.01) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | runtime | 118.10 -> 111.87 ms (1.06x, -5.28%, p=0.01) |
| suite-std | collections_core | `tky-native` | size_raw | 152,616 -> 144,720 B (-5.17%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | runtime | 119.65 -> 115.49 ms (1.04x, -3.48%, p=0.01) |

</details>

## Significant Regressions

> Showing top 15 of 78 items (sorted by |delta%|). Pass `--all-highlights` to inline all 78 items, or expand the remaining 63 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-parallel | fiber_spawn_join | `tky-native` | compile | 166.24 -> 2496.54 ms (+1401.77%) |
| suite-parallel | parallel_map_chunked | `tky-native` | compile | 166.24 -> 2496.54 ms (+1401.77%) |
| suite-parallel | work_stealing_scale | `tky-native` | compile | 166.24 -> 2496.54 ms (+1401.77%) |
| suite-parallel | rpc_pubsub | `tky-native` | compile | 166.24 -> 2496.54 ms (+1401.77%) |
| suite-core | w1_pure_cpu__dev | `tky-native` | compile | 56.19 -> 556.27 ms (+889.98%) |
| suite-core | w2_adt_memory__dev | `tky-native` | compile | 56.19 -> 556.27 ms (+889.98%) |
| suite-std | collections_core__dev | `tky-native` | compile | 179.60 -> 940.27 ms (+423.54%) |
| suite-std | crypto_compress | `tky-native` | compile | 402.36 -> 1292.47 ms (+221.22%) |
| suite-ui | pokedex_ui | `tky-native` | compile | 2454.66 -> 7880.64 ms (+221.05%) |
| suite-parallel | rpc_pubsub | `tky-native` | runtime | 3.73 -> 10.30 ms (0.36x, +176.14%, p=0.01) |
| suite-core | w1_pure_cpu | `tky-native` | compile | 272.10 -> 638.04 ms (+134.49%) |
| suite-core | w2_adt_memory | `tky-native` | compile | 272.10 -> 638.04 ms (+134.49%) |
| suite-core | w3_buffer_scan | `tky-native` | compile | 272.10 -> 638.04 ms (+134.49%) |
| suite-core | w4_effect_handlers | `tky-native` | compile | 272.10 -> 638.04 ms (+134.49%) |
| suite-core | w5_simd_math | `tky-native` | compile | 272.10 -> 638.04 ms (+134.49%) |

<details>
<summary>Remaining 63 of 78 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-mono | mono_aos_struct_scan | `tky-native` | compile | 296.76 -> 689.47 ms (+132.33%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | compile | 296.76 -> 689.47 ms (+132.33%) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | compile | 296.76 -> 689.47 ms (+132.33%) |
| suite-mono | mono_generic_container_sort | `tky-native` | compile | 296.76 -> 689.47 ms (+132.33%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | compile | 290.54 -> 544.44 ms (+87.39%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | compile | 290.54 -> 544.44 ms (+87.39%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | compile | 290.54 -> 544.44 ms (+87.39%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | compile | 290.54 -> 544.44 ms (+87.39%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | compile | 259.51 -> 478.30 ms (+84.31%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | compile | 259.51 -> 478.30 ms (+84.31%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | compile | 259.51 -> 478.30 ms (+84.31%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | compile | 259.51 -> 478.30 ms (+84.31%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | compile | 259.51 -> 478.30 ms (+84.31%) |
| suite-std | serde_schema_formats | `tky-native` | compile | 1383.34 -> 2542.29 ms (+83.78%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | compile | 262.16 -> 476.10 ms (+81.61%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | compile | 262.16 -> 476.10 ms (+81.61%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | compile | 262.16 -> 476.10 ms (+81.61%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | compile | 262.16 -> 476.10 ms (+81.61%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | compile | 262.16 -> 476.10 ms (+81.61%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | compile | 306.00 -> 532.96 ms (+74.17%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | compile | 306.00 -> 532.96 ms (+74.17%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | compile | 306.00 -> 532.96 ms (+74.17%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | compile | 306.00 -> 532.96 ms (+74.17%) |
| suite-parallel | fiber_spawn_join | `tky-native` | size_raw | 245,672 -> 412,280 B (+67.82%) |
| suite-parallel | parallel_map_chunked | `tky-native` | size_raw | 245,672 -> 412,280 B (+67.82%) |
| suite-parallel | work_stealing_scale | `tky-native` | size_raw | 245,672 -> 412,280 B (+67.82%) |
| suite-parallel | rpc_pubsub | `tky-native` | size_raw | 245,672 -> 412,280 B (+67.82%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | size_raw | 196,102 -> 312,592 B (+59.40%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | compile | 925.68 -> 1456.07 ms (+57.30%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | size_raw | 212,337 -> 329,524 B (+55.19%) |
| suite-std | text_unicode_glob_regex | `tky-native` | compile | 1431.42 -> 2126.61 ms (+48.57%) |
| suite-std | collections_core | `tky-native` | compile | 1054.15 -> 1565.53 ms (+48.51%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | compile | 1356.67 -> 2006.55 ms (+47.90%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | compile | 1358.22 -> 1966.50 ms (+44.79%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | compile | 1412.19 -> 1972.00 ms (+39.64%) |
| suite-std | collections_core | `tky-wasm-jspi` | compile | 1037.92 -> 1423.47 ms (+37.15%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | compile | 1414.34 -> 1920.05 ms (+35.76%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | size_raw | 294,336 -> 397,075 B (+34.91%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | size_raw | 287,796 -> 387,251 B (+34.56%) |
| suite-std | collections_core | `tky-wasm-cm` | compile | 1038.53 -> 1396.13 ms (+34.43%) |
| suite-std | collections_core | `tky-wasm-jspi` | size_raw | 98,022 -> 130,422 B (+33.05%) |
| suite-std | collections_core | `tky-wasm-cm` | size_raw | 115,201 -> 144,288 B (+25.25%) |
| suite-std | value_parsers | `tky-native` | compile | 1106.14 -> 1346.36 ms (+21.72%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | size_raw | 96,752 -> 116,624 B (+20.54%) |
| suite-std | wasm_boundary_arena | `tky-native` | compile | 969.84 -> 1168.68 ms (+20.50%) |
| suite-std | collections_core__dev | `tky-native` | size_raw | 309,368 -> 366,152 B (+18.35%) |
| suite-ui | media_svg_canvas | `tky-native` | size_raw | 36,880 -> 42,576 B (+15.44%) |
| suite-std | value_parsers | `tky-wasm-cm` | compile | 1090.53 -> 1253.77 ms (+14.97%) |
| suite-std | value_parsers | `tky-wasm-jspi` | compile | 1084.68 -> 1247.02 ms (+14.97%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | compile | 957.90 -> 1073.62 ms (+12.08%) |
| suite-std | wasm_boundary_arena | `tky-native` | size_raw | 37,264 -> 41,408 B (+11.12%) |
| suite-std | value_parsers | `tky-native` | size_raw | 39,664 -> 43,904 B (+10.69%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | size_raw | 59,282 -> 64,589 B (+8.95%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | size_raw | 59,282 -> 64,589 B (+8.95%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | size_raw | 59,282 -> 64,589 B (+8.95%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | size_raw | 59,282 -> 64,589 B (+8.95%) |
| suite-ui | media_svg_canvas | `tky-native` | compile | 1768.07 -> 1899.07 ms (+7.41%) |
| suite-std | serde_schema_formats | `tky-native` | size_raw | 433,928 -> 464,864 B (+7.13%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | size_raw | 75,788 -> 80,726 B (+6.52%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | size_raw | 75,788 -> 80,726 B (+6.52%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | size_raw | 75,788 -> 80,726 B (+6.52%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | size_raw | 75,788 -> 80,726 B (+6.52%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | rss | 105536.00 -> 111096.00 KiB (+5.27%) |

</details>

## Competitor Speed Gaps (Current Run vs Faster Peers)

> Surfaces items where the **current run** remains **>= 1.50x slower** than the fastest comparable peer (**P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x) alongside the self-trend (`prev -> curr`), so workloads that improved relative to `prev` are not mistaken for competitive parity. `tky-wasm-jspi` startup-floor rows and Wasm-GC size gaps are separated below.

| Suite | Workload | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | ---: | --- | --- | --- |
| suite-parallel | rpc_pubsub | `tky-native` | 10.30 | `rust-native` (1.01 ms, **10.20x**) | **P0** | regressed 0.36x (3.73 -> 10.30 ms), now 10.20x slower than rust-native |
| suite-std | collections_core__dev | `tky-native` | 33.12 | `go-native` (4.04 ms, **8.20x**) | **P0** | improved 1.09x (36.08 -> 33.12 ms), still 8.20x slower than go-native |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 11.55 | `blood-wasm` (2.72 ms, **4.25x**) | P1 | improved 5.29x (61.10 -> 11.55 ms), still 4.25x slower than blood-wasm |
| suite-std | wasm_boundary_arena | `tky-native` | 5.05 | `rust-native` (1.33 ms, **3.80x**) | P1 | improved 1.69x (8.52 -> 5.05 ms), still 3.80x slower than rust-native |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 3.37 | `rust-native` (0.94 ms, **3.59x**) | P1 | improved 1.95x (6.56 -> 3.37 ms), still 3.59x slower than rust-native |
| suite-std | collections_core | `tky-native` | 4.99 | `blood-native` (1.56 ms, **3.20x**) | P1 | improved 1.30x (6.49 -> 4.99 ms), still 3.20x slower than blood-native |
| suite-std | collections_core | `tky-wasm-cm` | 12.60 | `blood-wasm` (4.00 ms, **3.15x**) | P1 | improved 1.78x (22.41 -> 12.60 ms), still 3.15x slower than blood-wasm |
| suite-std | serde_schema_formats | `tky-native` | 42.55 | `rust-native` (14.37 ms, **2.96x**) | P1 | improved 1.66x (70.54 -> 42.55 ms), still 2.96x slower than rust-native |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 40.24 | `blood-wasm` (14.08 ms, **2.86x**) | P1 | improved 2.62x (105.41 -> 40.24 ms), still 2.86x slower than blood-wasm |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 24.56 | `blood-native` (9.61 ms, **2.56x**) | P1 | improved 1.18x (28.89 -> 24.56 ms), still 2.56x slower than blood-native |
| suite-ui | media_svg_canvas | `tky-native` | 8.24 | `rust-native` (3.69 ms, **2.23x**) | P1 | inconclusive 0.96x (7.95 -> 8.24 ms), still 2.23x slower than rust-native |
| suite-ui | pokedex_filter | `tky-native` | 2.43 | `rust-native` (1.22 ms, **1.99x**) | Watch | improved 1.12x (2.73 -> 2.43 ms), still 1.99x slower than rust-native |
| suite-mono | mono_aos_struct_scan | `tky-native` | 11.41 | `blood-native` (5.74 ms, **1.99x**) | Watch | inconclusive 1.10x (12.50 -> 11.41 ms), still 1.99x slower than blood-native |
| suite-core | w2_adt_memory__dev | `tky-native` | 18.34 | `blood-native` (12.19 ms, **1.50x**) | Watch | improved 2.84x (52.02 -> 18.34 ms), still 1.50x slower than blood-native |

### Compile & CLI Speed Gaps (`suite-compile` / `cli_commands`)

| Source | Workload | Metric | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 1431.19 | `js-node` (69.79 ms, **20.51x**; compiled: `blood-native` 560.37 ms, 2.55x) | **P0** | regressed 0.63x (899.15 -> 1431.19 ms), now 20.51x slower than js-node |
| `cli_commands` | dag_65pkg | `fmt (warm)` | `tky-native` | 32.24 | `moonbit-native` (3.35 ms, **9.62x**) | **P0** | regressed 0.95x (30.48 -> 32.24 ms), now 9.62x slower than moonbit-native |
| `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 413.99 | `js-node` (65.11 ms, **6.36x**; compiled: `blood-native` 248.20 ms, 1.67x) | **P0** | regressed 0.16x (67.18 -> 413.99 ms), now 6.36x slower than js-node |
| `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 324.04 | `rust-native` (72.71 ms, **4.46x**) | P1 | regressed 0.15x (49.33 -> 324.04 ms), now 4.46x slower than rust-native |
| `cli_commands` | dag_65pkg | `fmt (cold)` | `tky-native` | 33.86 | `go-native` (8.73 ms, **3.88x**) | P1 | regressed 0.94x (31.88 -> 33.86 ms), now 3.88x slower than go-native |
| `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 579.58 | `rust-native` (166.59 ms, **3.48x**) | P1 | improved 1.67x (967.38 -> 579.58 ms), still 3.48x slower than rust-native |
| `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 5.32 | `go-native` (1.66 ms, **3.20x**) | P1 | improved 1.09x (5.78 -> 5.32 ms), still 3.20x slower than go-native |
| `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 5.97 | `go-native` (1.94 ms, **3.08x**) | P1 | improved 1.07x (6.37 -> 5.97 ms), still 3.08x slower than go-native |
| `cli_commands` | dag_65pkg | `check (warm)` | `tky-native` | 5.13 | `blood-native` (2.76 ms, **1.86x**) | Watch | improved 187.53x (962.03 -> 5.13 ms), still 1.86x slower than blood-native |
| `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.27 | `blood-native` (2.34 ms, **1.82x**) | Watch | improved 5.60x (23.93 -> 4.27 ms), still 1.82x slower than blood-native |
| `suite-compile` | dag_65pkg | `cold_release_ms` | `tky-native` | 1562.98 | `blood-native` (904.03 ms, **1.73x**) | Watch | improved 1.41x (2203.94 -> 1562.98 ms), still 1.73x slower than blood-native |

### Parallel Scaling Gaps (`work_stealing_scale` 8T)

| Suite | Workload | Target | Current 8T (Speedup) | Best Peer 8T (Speedup & Gap) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | --- | --- | --- | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 3.54 ms (4.10x) | `blood-native` 2.64 ms (5.50x; **1.34x** gap) | Note (<1.50x) | regressed 4.86x -> 4.10x (-0.76x; 8T 3.05 -> 3.54 ms), still 1.34x behind blood-native |

_Separated structural noise: 11 `tky-wasm-jspi` rows (106.82–235.58 ms, 1.52x–48.12x; Node.js ~105 ms startup floor) and 127 Wasm `size_*` findings, 8 JSPI `rss` findings (see `results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers`)._

## Inconclusive / High-Variance

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | runtime | 3.75 -> 2.89 ms (1.30x, -22.93%, p=0.10) |
| suite-parallel | work_stealing_scale | `tky-native` | runtime | 3.06 -> 3.58 ms (0.85x, +16.99%, p=0.18) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | runtime | 4.75 -> 4.20 ms (1.13x, -11.58%, p=0.10) |
| suite-parallel | parallel_map_chunked | `tky-native` | runtime | 2.94 -> 2.60 ms (1.13x, -11.56%, p=0.15) |
| suite-mono | mono_aos_struct_scan | `tky-native` | runtime | 12.50 -> 11.41 ms (1.10x, -8.72%, p=0.10) |
| suite-core | w3_buffer_scan | `tky-native` | runtime | 7.83 -> 7.29 ms (1.07x, -6.90%, p=0.06) |
| suite-ui | media_svg_canvas | `tky-native` | runtime | 7.95 -> 8.24 ms (0.96x, +3.65%, p=0.65) |

## Per-Workload Detailed Diff

| Suite | Workload | Target | Runtime `prev -> curr` | Verdict | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | Peak RSS Δ | Binary & Wasm Size Δ | Compile Time Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| suite-core | w1_pure_cpu | `tky-native` | 95.85 -> 95.23 ms (1.01x, -0.65%) | within_noise (mwu-exact p=0.22) | 0.72x -> 0.71x | 1.17x -> 1.17x | 0.76x -> 0.77x | 1.17x -> 1.17x | 0.36x -> 0.36x | 2540.00 -> 2500.00 KiB (-40.00, -1.57%) | raw 86,944 -> 84,368 B (-2,576, -2.96%)<br>strip 86,928 -> 84,352 B (-2,576, -2.96%) | 272.10 -> 638.04 ms (+365.94, +134.49%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 213.29 -> 125.76 ms (1.70x, -41.04%) | improvement (mwu-exact p=0.01) | - | 1.37x -> 0.81x | 1.33x -> 0.77x | - | - | 20528.00 -> 20456.00 KiB (-72.00, -0.35%) | raw 78,218 -> 76,311 B (-1,907, -2.44%)<br>zst 28,695 -> 25,533 B (-3,162, -11.02%)<br>gz 27,510 -> 27,949 B (+439, +1.60%)<br>br 23,521 -> 23,905 B (+384, +1.63%) | 262.16 -> 476.10 ms (+213.94, +81.61%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 251.17 -> 235.58 ms (1.07x, -6.21%) | improvement (mwu-exact p=0.01) | - | 1.62x -> 1.52x | 1.56x -> 1.45x | - | - | 100848.00 -> 99220.00 KiB (-1628.00, -1.61%) | raw 61,101 -> 59,639 B (-1,462, -2.39%)<br>zst 22,680 -> 20,479 B (-2,201, -9.70%)<br>gz 21,968 -> 22,575 B (+607, +2.76%)<br>br 18,556 -> 19,227 B (+671, +3.62%) | 259.51 -> 478.30 ms (+218.79, +84.31%) |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 155.45 -> 154.65 ms (1.01x, -0.51%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 17876.00 -> 17760.00 KiB (-116.00, -0.65%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,437 -> 1,399 B (-38, -2.64%)<br>gz 1,431 -> 1,422 B (-9, -0.63%)<br>br 1,336 -> 1,337 B (+1, +0.07%) | 680.31 -> 660.94 ms (-19.37, -2.85%) |
| suite-core | w1_pure_cpu | `blood-wasm` | 160.59 -> 162.32 ms (0.99x, +1.08%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 18692.00 -> 18552.00 KiB (-140.00, -0.75%) | raw 17,966 -> 17,819 B (-147, -0.82%)<br>zst 8,226 -> 7,445 B (-781, -9.49%)<br>gz 8,045 -> 8,016 B (-29, -0.36%)<br>br 6,839 -> 6,813 B (-26, -0.38%) | 234.50 -> 221.46 ms (-13.04, -5.56%) |
| suite-core | w1_pure_cpu | `rust-native` | 81.79 -> 81.45 ms (1.00x, -0.42%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 2248.00 -> 2208.00 KiB (-40.00, -1.78%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 1404.84 -> 10.34 ms (-1394.50, -99.26%) |
| suite-core | w1_pure_cpu | `go-native` | 133.38 -> 133.64 ms (1.00x, +0.19%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 2136.00 -> 2092.00 KiB (-44.00, -2.06%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.55 -> 40.14 ms (-1.41, -3.39%) |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.79 -> 81.47 ms (1.00x, -0.39%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 2152.00 -> 2140.00 KiB (-12.00, -0.56%) | raw 320,904 -> 320,888 B (-16, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1142.40 -> 1138.71 ms (-3.69, -0.32%) |
| suite-core | w1_pure_cpu | `blood-native` | 125.61 -> 124.35 ms (1.01x, -1.00%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 2084.00 -> 1860.00 KiB (-224.00, -10.75%) | raw 232,744 -> 129,104 B (-103,640, -44.53%)<br>strip 232,744 -> 129,104 B (-103,640, -44.53%) | 281.97 -> 71.77 ms (-210.20, -74.55%) |
| suite-core | w1_pure_cpu | `js-node` | 267.14 -> 263.54 ms (1.01x, -1.35%) | within_noise (mwu-exact p=0.03) | - | - | - | - | - | 65916.00 -> 66940.00 KiB (+1024.00, +1.55%) | - | - |
| suite-core | w2_adt_memory | `tky-native` | 23.66 -> 9.73 ms (2.43x, -58.88%) | improvement (mwu-exact p=0.01) | 2.72x -> 1.17x | 1.51x -> 0.67x | 2.05x -> 0.89x | 2.13x -> 0.90x | 0.39x -> 0.16x | 40020.00 -> 21296.00 KiB (-18724.00, -46.79%) | raw 86,944 -> 84,368 B (-2,576, -2.96%)<br>strip 86,928 -> 84,352 B (-2,576, -2.96%) | 272.10 -> 638.04 ms (+365.94, +134.49%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 57.93 -> 14.91 ms (3.89x, -74.26%) | improvement (mwu-exact p=0.01) | - | 2.66x -> 0.70x | 3.91x -> 1.09x | - | - | 60068.00 -> 40352.00 KiB (-19716.00, -32.82%) | raw 78,218 -> 76,311 B (-1,907, -2.44%)<br>zst 28,695 -> 25,533 B (-3,162, -11.02%)<br>gz 27,510 -> 27,949 B (+439, +1.60%)<br>br 23,521 -> 23,905 B (+384, +1.63%) | 262.16 -> 476.10 ms (+213.94, +81.61%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 154.81 -> 125.30 ms (1.24x, -19.06%) | improvement (mwu-exact p=0.01) | - | 7.10x -> 5.92x | 10.45x -> 9.15x | - | - | 140896.00 -> 119492.00 KiB (-21404.00, -15.19%) | raw 61,101 -> 59,639 B (-1,462, -2.39%)<br>zst 22,680 -> 20,479 B (-2,201, -9.70%)<br>gz 21,968 -> 22,575 B (+607, +2.76%)<br>br 18,556 -> 19,227 B (+671, +3.62%) | 259.51 -> 478.30 ms (+218.79, +84.31%) |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 21.80 -> 21.15 ms (1.03x, -2.98%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 45564.00 -> 45636.00 KiB (+72.00, +0.16%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,437 -> 1,399 B (-38, -2.64%)<br>gz 1,431 -> 1,422 B (-9, -0.63%)<br>br 1,336 -> 1,337 B (+1, +0.07%) | 680.31 -> 660.94 ms (-19.37, -2.85%) |
| suite-core | w2_adt_memory | `blood-wasm` | 14.81 -> 13.70 ms (1.08x, -7.49%) | inconclusive (mwu-exact p=0.03) | - | - | - | - | - | 30936.00 -> 30760.00 KiB (-176.00, -0.57%) | raw 19,334 -> 19,153 B (-181, -0.94%)<br>zst 8,824 -> 7,914 B (-910, -10.31%)<br>gz 8,610 -> 8,556 B (-54, -0.63%)<br>br 7,304 -> 7,273 B (-31, -0.42%) | 874.58 -> 829.07 ms (-45.51, -5.20%) |
| suite-core | w2_adt_memory | `rust-native` | 11.12 -> 10.84 ms (1.03x, -2.52%) | within_noise (mwu-exact p=0.05) | - | - | - | - | - | 14488.00 -> 14488.00 KiB (0.00, 0.00%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 1404.84 -> 10.34 ms (-1394.50, -99.26%) |
| suite-core | w2_adt_memory | `go-native` | 8.69 -> 8.29 ms (1.05x, -4.60%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 12632.00 -> 12696.00 KiB (+64.00, +0.51%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.55 -> 40.14 ms (-1.41, -3.39%) |
| suite-core | w2_adt_memory | `moonbit-native` | 15.68 -> 14.43 ms (1.09x, -7.97%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 20708.00 -> 20692.00 KiB (-16.00, -0.08%) | raw 320,904 -> 320,888 B (-16, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1142.40 -> 1138.71 ms (-3.69, -0.32%) |
| suite-core | w2_adt_memory | `blood-native` | 11.53 -> 10.95 ms (1.05x, -5.03%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 14512.00 -> 14404.00 KiB (-108.00, -0.74%) | raw 232,744 -> 129,104 B (-103,640, -44.53%)<br>strip 232,744 -> 129,104 B (-103,640, -44.53%) | 281.97 -> 71.77 ms (-210.20, -74.55%) |
| suite-core | w2_adt_memory | `js-node` | 60.15 -> 60.79 ms (0.99x, +1.06%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 105564.00 -> 106508.00 KiB (+944.00, +0.89%) | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 7.83 -> 7.29 ms (1.07x, -6.90%) | inconclusive (mwu-exact p=0.06) | 0.98x -> 0.97x | 1.09x -> 1.10x | 1.11x -> 1.13x | 1.05x -> 1.05x | 0.15x -> 0.13x | 10000.00 -> 9928.00 KiB (-72.00, -0.72%) | raw 86,944 -> 84,368 B (-2,576, -2.96%)<br>strip 86,928 -> 84,352 B (-2,576, -2.96%) | 272.10 -> 638.04 ms (+365.94, +134.49%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 21.16 -> 9.52 ms (2.22x, -55.01%) | improvement (mwu-exact p=0.01) | - | 1.89x -> 0.88x | 1.61x -> 0.75x | - | - | 28300.00 -> 28268.00 KiB (-32.00, -0.11%) | raw 78,218 -> 76,311 B (-1,907, -2.44%)<br>zst 28,695 -> 25,533 B (-3,162, -11.02%)<br>gz 27,510 -> 27,949 B (+439, +1.60%)<br>br 23,521 -> 23,905 B (+384, +1.63%) | 262.16 -> 476.10 ms (+213.94, +81.61%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 119.65 -> 115.49 ms (1.04x, -3.48%) | improvement (mwu-exact p=0.01) | - | 10.71x -> 10.72x | 9.08x -> 9.11x | - | - | 109072.00 -> 107500.00 KiB (-1572.00, -1.44%) | raw 61,101 -> 59,639 B (-1,462, -2.39%)<br>zst 22,680 -> 20,479 B (-2,201, -9.70%)<br>gz 21,968 -> 22,575 B (+607, +2.76%)<br>br 18,556 -> 19,227 B (+671, +3.62%) | 259.51 -> 478.30 ms (+218.79, +84.31%) |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 11.17 -> 10.77 ms (1.04x, -3.58%) | inconclusive (mwu-exact p=0.02) | - | - | - | - | - | 25320.00 -> 25328.00 KiB (+8.00, +0.03%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,437 -> 1,399 B (-38, -2.64%)<br>gz 1,431 -> 1,422 B (-9, -0.63%)<br>br 1,336 -> 1,337 B (+1, +0.07%) | 680.31 -> 660.94 ms (-19.37, -2.85%) |
| suite-core | w3_buffer_scan | `blood-wasm` | 13.18 -> 12.68 ms (1.04x, -3.79%) | improvement (mwu-exact p=0.03) | - | - | - | - | - | 26256.00 -> 25988.00 KiB (-268.00, -1.02%) | raw 21,251 -> 21,062 B (-189, -0.89%)<br>zst 9,677 -> 8,670 B (-1,007, -10.41%)<br>gz 9,452 -> 9,399 B (-53, -0.56%)<br>br 8,008 -> 7,976 B (-32, -0.40%) | 834.68 -> 818.12 ms (-16.56, -1.98%) |
| suite-core | w3_buffer_scan | `rust-native` | 7.44 -> 6.94 ms (1.07x, -6.72%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 9880.00 -> 9880.00 KiB (0.00, 0.00%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 1404.84 -> 10.34 ms (-1394.50, -99.26%) |
| suite-core | w3_buffer_scan | `go-native` | 8.02 -> 7.52 ms (1.07x, -6.23%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 10328.00 -> 10392.00 KiB (+64.00, +0.62%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.55 -> 40.14 ms (-1.41, -3.39%) |
| suite-core | w3_buffer_scan | `moonbit-native` | 7.19 -> 6.61 ms (1.09x, -8.07%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 9744.00 -> 9760.00 KiB (+16.00, +0.16%) | raw 320,904 -> 320,888 B (-16, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1142.40 -> 1138.71 ms (-3.69, -0.32%) |
| suite-core | w3_buffer_scan | `blood-native` | 7.08 -> 6.47 ms (1.09x, -8.62%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 9764.00 -> 9668.00 KiB (-96.00, -0.98%) | raw 232,744 -> 129,104 B (-103,640, -44.53%)<br>strip 232,744 -> 129,104 B (-103,640, -44.53%) | 281.97 -> 71.77 ms (-210.20, -74.55%) |
| suite-core | w3_buffer_scan | `js-node` | 51.90 -> 54.19 ms (0.96x, +4.41%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 74828.00 -> 75944.00 KiB (+1116.00, +1.49%) | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 1.19 -> 0.82 ms (1.45x, -31.09%) | improvement (mwu-exact p=0.01) | 0.95x -> 0.91x | 1.28x -> 1.39x | 1.25x -> 1.21x | 1.19x -> 1.28x | 0.04x -> 0.03x | 2808.00 -> 2628.00 KiB (-180.00, -6.41%) | raw 86,944 -> 84,368 B (-2,576, -2.96%)<br>strip 86,928 -> 84,352 B (-2,576, -2.96%) | 272.10 -> 638.04 ms (+365.94, +134.49%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 3.75 -> 2.89 ms (1.30x, -22.93%) | inconclusive (mwu-exact p=0.10) | - | 1.20x -> 1.01x | 1.43x -> 1.30x | - | - | 20472.00 -> 20584.00 KiB (+112.00, +0.55%) | raw 78,218 -> 76,311 B (-1,907, -2.44%)<br>zst 28,695 -> 25,533 B (-3,162, -11.02%)<br>gz 27,510 -> 27,949 B (+439, +1.60%)<br>br 23,521 -> 23,905 B (+384, +1.63%) | 262.16 -> 476.10 ms (+213.94, +81.61%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 108.04 -> 106.82 ms (1.01x, -1.13%) | within_noise (mwu-exact p=0.42) | - | 34.52x -> 37.48x | 41.24x -> 48.12x | - | - | 100952.00 -> 99288.00 KiB (-1664.00, -1.65%) | raw 61,101 -> 59,639 B (-1,462, -2.39%)<br>zst 22,680 -> 20,479 B (-2,201, -9.70%)<br>gz 21,968 -> 22,575 B (+607, +2.76%)<br>br 18,556 -> 19,227 B (+671, +3.62%) | 259.51 -> 478.30 ms (+218.79, +84.31%) |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 3.13 -> 2.85 ms (1.10x, -8.95%) | inconclusive (mwu-exact p=0.21) | - | - | - | - | - | 17872.00 -> 17680.00 KiB (-192.00, -1.07%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,437 -> 1,399 B (-38, -2.64%)<br>gz 1,431 -> 1,422 B (-9, -0.63%)<br>br 1,336 -> 1,337 B (+1, +0.07%) | 680.31 -> 660.94 ms (-19.37, -2.85%) |
| suite-core | w4_effect_handlers | `blood-wasm` | 2.62 -> 2.22 ms (1.18x, -15.27%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 18788.00 -> 18788.00 KiB (0.00, 0.00%) | raw 18,019 -> 17,870 B (-149, -0.83%)<br>zst 8,189 -> 7,382 B (-807, -9.85%)<br>gz 7,876 -> 7,967 B (+91, +1.16%)<br>br 6,798 -> 6,790 B (-8, -0.12%) | 846.15 -> 839.17 ms (-6.98, -0.82%) |
| suite-core | w4_effect_handlers | `rust-native` | 1.00 -> 0.64 ms (1.56x, -36.00%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2240.00 -> 2200.00 KiB (-40.00, -1.79%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 1404.84 -> 10.34 ms (-1394.50, -99.26%) |
| suite-core | w4_effect_handlers | `go-native` | 1.25 -> 0.90 ms (1.39x, -28.00%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2136.00 -> 2200.00 KiB (+64.00, +3.00%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.55 -> 40.14 ms (-1.41, -3.39%) |
| suite-core | w4_effect_handlers | `moonbit-native` | 0.93 -> 0.59 ms (1.58x, -36.56%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2180.00 -> 2156.00 KiB (-24.00, -1.10%) | raw 320,904 -> 320,888 B (-16, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1142.40 -> 1138.71 ms (-3.69, -0.32%) |
| suite-core | w4_effect_handlers | `blood-native` | 0.95 -> 0.68 ms (1.40x, -28.42%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 1956.00 -> 1860.00 KiB (-96.00, -4.91%) | raw 232,744 -> 129,104 B (-103,640, -44.53%)<br>strip 232,744 -> 129,104 B (-103,640, -44.53%) | 281.97 -> 71.77 ms (-210.20, -74.55%) |
| suite-core | w4_effect_handlers | `js-node` | 26.63 -> 27.73 ms (0.96x, +4.13%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 59332.00 -> 60580.00 KiB (+1248.00, +2.10%) | - | - |
| suite-core | w5_simd_math | `tky-native` | 3.74 -> 3.27 ms (1.14x, -12.57%) | improvement (mwu-exact p=0.01) | 0.98x -> 0.96x | 1.12x -> 1.09x | 1.36x -> 1.37x | 0.98x -> 0.98x | 0.10x -> 0.08x | 2680.00 -> 2520.00 KiB (-160.00, -5.97%) | raw 86,944 -> 84,368 B (-2,576, -2.96%)<br>strip 86,928 -> 84,352 B (-2,576, -2.96%) | 272.10 -> 638.04 ms (+365.94, +134.49%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | 6.90 -> 6.15 ms (1.12x, -10.87%) | improvement (mwu-exact p=0.02) | - | 1.13x -> 1.08x | 1.24x -> 1.22x | - | - | 20244.00 -> 20480.00 KiB (+236.00, +1.17%) | raw 78,218 -> 76,311 B (-1,907, -2.44%)<br>zst 28,695 -> 25,533 B (-3,162, -11.02%)<br>gz 27,510 -> 27,949 B (+439, +1.60%)<br>br 23,521 -> 23,905 B (+384, +1.63%) | 262.16 -> 476.10 ms (+213.94, +81.61%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 113.64 -> 110.67 ms (1.03x, -2.61%) | within_noise (mwu-exact p=0.01) | - | 18.63x -> 19.35x | 20.40x -> 22.00x | - | - | 100824.00 -> 99788.00 KiB (-1036.00, -1.03%) | raw 61,101 -> 59,639 B (-1,462, -2.39%)<br>zst 22,680 -> 20,479 B (-2,201, -9.70%)<br>gz 21,968 -> 22,575 B (+607, +2.76%)<br>br 18,556 -> 19,227 B (+671, +3.62%) | 259.51 -> 478.30 ms (+218.79, +84.31%) |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 6.10 -> 5.72 ms (1.07x, -6.23%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 17804.00 -> 17784.00 KiB (-20.00, -0.11%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,437 -> 1,399 B (-38, -2.64%)<br>gz 1,431 -> 1,422 B (-9, -0.63%)<br>br 1,336 -> 1,337 B (+1, +0.07%) | 680.31 -> 660.94 ms (-19.37, -2.85%) |
| suite-core | w5_simd_math | `blood-wasm` | 5.57 -> 5.03 ms (1.11x, -9.69%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 18800.00 -> 18740.00 KiB (-60.00, -0.32%) | raw 17,718 -> 17,577 B (-141, -0.80%)<br>zst 8,136 -> 7,368 B (-768, -9.44%)<br>gz 7,961 -> 7,932 B (-29, -0.36%)<br>br 6,746 -> 6,755 B (+9, +0.13%) | 819.07 -> 782.84 ms (-36.23, -4.42%) |
| suite-core | w5_simd_math | `rust-native` | 3.80 -> 3.35 ms (1.13x, -11.84%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2220.00 -> 2232.00 KiB (+12.00, +0.54%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 1404.84 -> 10.34 ms (-1394.50, -99.26%) |
| suite-core | w5_simd_math | `go-native` | 3.80 -> 3.40 ms (1.12x, -10.53%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2136.00 -> 2200.00 KiB (+64.00, +3.00%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.55 -> 40.14 ms (-1.41, -3.39%) |
| suite-core | w5_simd_math | `moonbit-native` | 3.35 -> 3.00 ms (1.12x, -10.45%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2172.00 -> 2188.00 KiB (+16.00, +0.74%) | raw 320,904 -> 320,888 B (-16, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1142.40 -> 1138.71 ms (-3.69, -0.32%) |
| suite-core | w5_simd_math | `blood-native` | 2.75 -> 2.38 ms (1.16x, -13.45%) | inconclusive (mwu-exact p=0.09) | - | - | - | - | - | 1956.00 -> 1860.00 KiB (-96.00, -4.91%) | raw 232,744 -> 129,104 B (-103,640, -44.53%)<br>strip 232,744 -> 129,104 B (-103,640, -44.53%) | 281.97 -> 71.77 ms (-210.20, -74.55%) |
| suite-core | w5_simd_math | `js-node` | 37.83 -> 39.00 ms (0.97x, +3.09%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 68044.00 -> 68992.00 KiB (+948.00, +1.39%) | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 363.76 -> 169.10 ms (2.15x, -53.51%) | improvement (mwu-exact p=0.01) | 2.43x -> 1.13x | 2.75x -> 1.30x | 2.33x -> 1.09x | 2.33x -> 1.09x | - | 2604.00 -> 2500.00 KiB (-104.00, -3.99%) | raw 163,368 -> 161,000 B (-2,368, -1.45%)<br>strip 155,520 -> 153,184 B (-2,336, -1.50%) | 56.19 -> 556.27 ms (+500.08, +889.98%) |
| suite-core | w1_pure_cpu__dev | `rust-native` | 156.34 -> 154.73 ms (1.01x, -1.03%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 2304.00 -> 2232.00 KiB (-72.00, -3.13%) | raw 4,739,320 -> 4,738,728 B (-592, -0.01%)<br>strip 389,352 -> 388,776 B (-576, -0.15%) | 87.38 -> 9.94 ms (-77.44, -88.62%) |
| suite-core | w1_pure_cpu__dev | `go-native` | 149.67 -> 150.07 ms (1.00x, +0.27%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 2264.00 -> 2264.00 KiB (0.00, 0.00%) | raw 2,323,950 -> 2,323,830 B (-120, -0.01%)<br>strip 1,601,592 -> 1,601,720 B (+128, +0.01%) | 58.71 -> 50.14 ms (-8.57, -14.60%) |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 132.33 -> 129.74 ms (1.02x, -1.96%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 2420.00 -> 2420.00 KiB (0.00, 0.00%) | raw 865,960 -> 865,920 B (-40, 0.00%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 849.20 -> 814.50 ms (-34.70, -4.09%) |
| suite-core | w1_pure_cpu__dev | `blood-native` | 156.07 -> 155.08 ms (1.01x, -0.63%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 2324.00 -> 2288.00 KiB (-36.00, -1.55%) | raw 1,016,056 -> 459,912 B (-556,144, -54.74%)<br>strip 675,040 -> 386,432 B (-288,608, -42.75%) | 108.02 -> 72.09 ms (-35.93, -33.26%) |
| suite-core | w2_adt_memory__dev | `tky-native` | 52.02 -> 18.34 ms (2.84x, -64.74%) | improvement (mwu-exact p=0.01) | 3.77x -> 1.37x | 3.20x -> 1.28x | 3.61x -> 1.50x | 2.85x -> 1.01x | - | 40016.00 -> 21336.00 KiB (-18680.00, -46.68%) | raw 163,368 -> 161,000 B (-2,368, -1.45%)<br>strip 155,520 -> 153,184 B (-2,336, -1.50%) | 56.19 -> 556.27 ms (+500.08, +889.98%) |
| suite-core | w2_adt_memory__dev | `rust-native` | 18.24 -> 18.10 ms (1.01x, -0.77%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 14644.00 -> 14616.00 KiB (-28.00, -0.19%) | raw 4,739,320 -> 4,738,728 B (-592, -0.01%)<br>strip 389,352 -> 388,776 B (-576, -0.15%) | 87.38 -> 10.31 ms (-77.07, -88.20%) |
| suite-core | w2_adt_memory__dev | `go-native` | 13.80 -> 13.41 ms (1.03x, -2.83%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 12760.00 -> 12888.00 KiB (+128.00, +1.00%) | raw 2,323,950 -> 2,323,830 B (-120, -0.01%)<br>strip 1,601,592 -> 1,601,720 B (+128, +0.01%) | 58.71 -> 17.32 ms (-41.39, -70.50%) |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 16.25 -> 14.34 ms (1.13x, -11.75%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 20788.00 -> 20708.00 KiB (-80.00, -0.38%) | raw 865,960 -> 865,920 B (-40, 0.00%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 849.20 -> 41.75 ms (-807.45, -95.08%) |
| suite-core | w2_adt_memory__dev | `blood-native` | 14.42 -> 12.19 ms (1.18x, -15.46%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 14804.00 -> 14708.00 KiB (-96.00, -0.65%) | raw 1,016,056 -> 459,912 B (-556,144, -54.74%)<br>strip 675,040 -> 386,432 B (-288,608, -42.75%) | 108.02 -> 3.22 ms (-104.80, -97.02%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | 12.50 -> 11.41 ms (1.10x, -8.72%) | inconclusive (mwu-exact p=0.10) | 1.49x -> 1.36x | 0.55x -> 0.51x | 2.20x -> 1.99x | 1.63x -> 1.61x | 0.09x -> 0.08x | 9568.00 -> 9572.00 KiB (+4.00, +0.04%) | raw 83,520 -> 86,136 B (+2,616, +3.13%)<br>strip 83,504 -> 86,120 B (+2,616, +3.13%) | 296.76 -> 689.47 ms (+392.71, +132.33%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 30.62 -> 14.21 ms (2.15x, -53.59%) | improvement (mwu-exact p=0.01) | - | 0.28x -> 0.13x | 2.52x -> 1.19x | - | - | 28208.00 -> 28332.00 KiB (+124.00, +0.44%) | raw 75,788 -> 80,726 B (+4,938, +6.52%)<br>zst 28,090 -> 26,387 B (-1,703, -6.06%)<br>gz 26,842 -> 29,007 B (+2,165, +8.07%)<br>br 22,966 -> 24,760 B (+1,794, +7.81%) | 306.00 -> 532.96 ms (+226.96, +74.17%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 127.25 -> 128.35 ms (0.99x, +0.86%) | within_noise (mwu-exact p=0.06) | - | 1.15x -> 1.18x | 10.46x -> 10.71x | - | - | 108572.00 -> 107676.00 KiB (-896.00, -0.83%) | raw 59,282 -> 64,589 B (+5,307, +8.95%)<br>zst 22,303 -> 21,370 B (-933, -4.18%)<br>gz 21,495 -> 23,689 B (+2,194, +10.21%)<br>br 18,196 -> 20,153 B (+1,957, +10.76%) | 290.54 -> 544.44 ms (+253.90, +87.39%) |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 110.62 -> 108.83 ms (1.02x, -1.62%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 50440.00 -> 50416.00 KiB (-24.00, -0.05%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 4,271 -> 3,992 B (-279, -6.53%)<br>gz 4,200 -> 4,198 B (-2, -0.05%)<br>br 3,826 -> 3,827 B (+1, +0.03%) | 679.23 -> 683.03 ms (+3.80, +0.56%) |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 12.17 -> 11.98 ms (1.02x, -1.56%) | within_noise (mwu-exact p=0.26) | - | - | - | - | - | 26244.00 -> 26020.00 KiB (-224.00, -0.85%) | raw 22,495 -> 21,958 B (-537, -2.39%)<br>zst 10,318 -> 9,077 B (-1,241, -12.03%)<br>gz 10,050 -> 9,834 B (-216, -2.15%)<br>br 8,538 -> 8,371 B (-167, -1.96%) | 236.20 -> 228.11 ms (-8.09, -3.43%) |
| suite-mono | mono_aos_struct_scan | `rust-native` | 7.66 -> 7.10 ms (1.08x, -7.31%) | inconclusive (mwu-exact p=0.06) | - | - | - | - | - | 9900.00 -> 9884.00 KiB (-16.00, -0.16%) | raw 447,840 -> 447,272 B (-568, -0.13%)<br>strip 351,424 -> 350,864 B (-560, -0.16%) | 1450.29 -> 10.11 ms (-1440.18, -99.30%) |
| suite-mono | mono_aos_struct_scan | `go-native` | 8.41 -> 8.39 ms (1.00x, -0.24%) | within_noise (mwu-exact p=0.44) | - | - | - | - | - | 10388.00 -> 10324.00 KiB (-64.00, -0.62%) | raw 2,375,067 -> 2,375,027 B (-40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 43.69 -> 40.44 ms (-3.25, -7.44%) |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 22.86 -> 22.47 ms (1.02x, -1.71%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 15592.00 -> 15584.00 KiB (-8.00, -0.05%) | raw 324,192 -> 324,176 B (-16, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1187.17 -> 1188.99 ms (+1.82, +0.15%) |
| suite-mono | mono_aos_struct_scan | `blood-native` | 5.68 -> 5.74 ms (0.99x, +1.06%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 9904.00 -> 9680.00 KiB (-224.00, -2.26%) | raw 245,032 -> 141,264 B (-103,768, -42.35%)<br>strip 245,032 -> 141,264 B (-103,768, -42.35%) | 248.32 -> 73.41 ms (-174.91, -70.44%) |
| suite-mono | mono_aos_struct_scan | `js-node` | 145.01 -> 141.15 ms (1.03x, -2.66%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 254008.00 -> 253348.00 KiB (-660.00, -0.26%) | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 28.89 -> 24.56 ms (1.18x, -14.99%) | improvement (mwu-exact p=0.01) | 1.96x -> 1.71x | 2.08x -> 1.83x | 3.01x -> 2.56x | 2.15x -> 1.88x | 0.38x -> 0.32x | 9644.00 -> 9648.00 KiB (+4.00, +0.04%) | raw 83,520 -> 86,136 B (+2,616, +3.13%)<br>strip 83,504 -> 86,120 B (+2,616, +3.13%) | 296.76 -> 689.47 ms (+392.71, +132.33%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 105.41 -> 40.24 ms (2.62x, -61.83%) | improvement (mwu-exact p=0.01) | - | 4.46x -> 1.73x | 7.15x -> 2.86x | - | - | 30180.00 -> 30328.00 KiB (+148.00, +0.49%) | raw 75,788 -> 80,726 B (+4,938, +6.52%)<br>zst 28,090 -> 26,387 B (-1,703, -6.06%)<br>gz 26,842 -> 29,007 B (+2,165, +8.07%)<br>br 22,966 -> 24,760 B (+1,794, +7.81%) | 306.00 -> 532.96 ms (+226.96, +74.17%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 171.22 -> 156.82 ms (1.09x, -8.41%) | improvement (mwu-exact p=0.01) | - | 7.24x -> 6.74x | 11.61x -> 11.14x | - | - | 110584.00 -> 108712.00 KiB (-1872.00, -1.69%) | raw 59,282 -> 64,589 B (+5,307, +8.95%)<br>zst 22,303 -> 21,370 B (-933, -4.18%)<br>gz 21,495 -> 23,689 B (+2,194, +10.21%)<br>br 18,196 -> 20,153 B (+1,957, +10.76%) | 290.54 -> 544.44 ms (+253.90, +87.39%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 23.65 -> 23.25 ms (1.02x, -1.69%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 27560.00 -> 27392.00 KiB (-168.00, -0.61%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 4,271 -> 3,992 B (-279, -6.53%)<br>gz 4,200 -> 4,198 B (-2, -0.05%)<br>br 3,826 -> 3,827 B (+1, +0.03%) | 679.23 -> 683.03 ms (+3.80, +0.56%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 14.75 -> 14.08 ms (1.05x, -4.54%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 26312.00 -> 26312.00 KiB (0.00, 0.00%) | raw 24,699 -> 24,509 B (-190, -0.77%)<br>zst 10,806 -> 9,660 B (-1,146, -10.61%)<br>gz 10,560 -> 10,510 B (-50, -0.47%)<br>br 8,938 -> 8,886 B (-52, -0.58%) | 812.55 -> 812.35 ms (-0.20, -0.02%) |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 13.42 -> 13.04 ms (1.03x, -2.83%) | within_noise (mwu-exact p=0.34) | - | - | - | - | - | 11760.00 -> 11804.00 KiB (+44.00, +0.37%) | raw 447,840 -> 447,272 B (-568, -0.13%)<br>strip 351,424 -> 350,864 B (-560, -0.16%) | 1450.29 -> 10.11 ms (-1440.18, -99.30%) |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 14.71 -> 14.34 ms (1.03x, -2.52%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 12436.00 -> 12244.00 KiB (-192.00, -1.54%) | raw 2,375,067 -> 2,375,027 B (-40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 43.69 -> 40.44 ms (-3.25, -7.44%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 13.89 -> 13.45 ms (1.03x, -3.17%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 9800.00 -> 9764.00 KiB (-36.00, -0.37%) | raw 324,192 -> 324,176 B (-16, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1187.17 -> 1188.99 ms (+1.82, +0.15%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 9.61 -> 9.61 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 9904.00 -> 9680.00 KiB (-224.00, -2.26%) | raw 245,032 -> 141,264 B (-103,768, -42.35%)<br>strip 245,032 -> 141,264 B (-103,768, -42.35%) | 248.32 -> 73.41 ms (-174.91, -70.44%) |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | 76.21 -> 77.64 ms (0.98x, +1.88%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 77376.00 -> 78032.00 KiB (+656.00, +0.85%) | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 4.75 -> 4.20 ms (1.13x, -11.58%) | inconclusive (mwu-exact p=0.10) | 0.98x -> 0.94x | 0.52x -> 0.49x | 1.25x -> 1.20x | 1.09x -> 0.97x | 0.07x -> 0.06x | 9028.00 -> 9032.00 KiB (+4.00, +0.04%) | raw 83,520 -> 86,136 B (+2,616, +3.13%)<br>strip 83,504 -> 86,120 B (+2,616, +3.13%) | 296.76 -> 689.47 ms (+392.71, +132.33%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 12.67 -> 6.97 ms (1.82x, -44.99%) | improvement (mwu-exact p=0.01) | - | 0.49x -> 0.27x | 1.67x -> 0.98x | - | - | 29960.00 -> 29836.00 KiB (-124.00, -0.41%) | raw 75,788 -> 80,726 B (+4,938, +6.52%)<br>zst 28,090 -> 26,387 B (-1,703, -6.06%)<br>gz 26,842 -> 29,007 B (+2,165, +8.07%)<br>br 22,966 -> 24,760 B (+1,794, +7.81%) | 306.00 -> 532.96 ms (+226.96, +74.17%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 118.10 -> 111.87 ms (1.06x, -5.28%) | improvement (mwu-exact p=0.01) | - | 4.57x -> 4.39x | 15.54x -> 15.67x | - | - | 110484.00 -> 109512.00 KiB (-972.00, -0.88%) | raw 59,282 -> 64,589 B (+5,307, +8.95%)<br>zst 22,303 -> 21,370 B (-933, -4.18%)<br>gz 21,495 -> 23,689 B (+2,194, +10.21%)<br>br 18,196 -> 20,153 B (+1,957, +10.76%) | 290.54 -> 544.44 ms (+253.90, +87.39%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 25.85 -> 25.49 ms (1.01x, -1.39%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 43448.00 -> 43092.00 KiB (-356.00, -0.82%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 4,271 -> 3,992 B (-279, -6.53%)<br>gz 4,200 -> 4,198 B (-2, -0.05%)<br>br 3,826 -> 3,827 B (+1, +0.03%) | 679.23 -> 683.03 ms (+3.80, +0.56%) |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 7.60 -> 7.14 ms (1.06x, -6.05%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 26244.00 -> 25972.00 KiB (-272.00, -1.04%) | raw 23,780 -> 23,583 B (-197, -0.83%)<br>zst 10,997 -> 9,810 B (-1,187, -10.79%)<br>gz 10,676 -> 10,605 B (-71, -0.67%)<br>br 8,954 -> 8,886 B (-68, -0.76%) | 845.73 -> 830.90 ms (-14.83, -1.75%) |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 4.35 -> 4.35 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 13980.00 -> 13980.00 KiB (0.00, 0.00%) | raw 447,840 -> 447,272 B (-568, -0.13%)<br>strip 351,424 -> 350,864 B (-560, -0.16%) | 1450.29 -> 10.11 ms (-1440.18, -99.30%) |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 4.87 -> 4.49 ms (1.08x, -7.80%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 14740.00 -> 14676.00 KiB (-64.00, -0.43%) | raw 2,375,067 -> 2,375,027 B (-40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 43.69 -> 40.44 ms (-3.25, -7.44%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 9.06 -> 8.56 ms (1.06x, -5.52%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 17508.00 -> 17524.00 KiB (+16.00, +0.09%) | raw 324,192 -> 324,176 B (-16, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1187.17 -> 1188.99 ms (+1.82, +0.15%) |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 3.79 -> 3.51 ms (1.08x, -7.39%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 9904.00 -> 9680.00 KiB (-224.00, -2.26%) | raw 245,032 -> 141,264 B (-103,768, -42.35%)<br>strip 245,032 -> 141,264 B (-103,768, -42.35%) | 248.32 -> 73.41 ms (-174.91, -70.44%) |
| suite-mono | mono_generic_hof_pipeline | `js-node` | 67.12 -> 67.75 ms (0.99x, +0.94%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 130508.00 -> 131348.00 KiB (+840.00, +0.64%) | - | - |
| suite-mono | mono_generic_container_sort | `tky-native` | 15.34 -> 13.97 ms (1.10x, -8.93%) | improvement (mwu-exact p=0.01) | 0.99x -> 0.92x | 0.72x -> 0.66x | 0.94x -> 0.88x | 1.27x -> 1.23x | 0.18x -> 0.16x | 6496.00 -> 6500.00 KiB (+4.00, +0.06%) | raw 83,520 -> 86,136 B (+2,616, +3.13%)<br>strip 83,504 -> 86,120 B (+2,616, +3.13%) | 296.76 -> 689.47 ms (+392.71, +132.33%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-cm` | 45.15 -> 23.80 ms (1.90x, -47.29%) | improvement (mwu-exact p=0.01) | - | 0.69x -> 0.37x | 1.83x -> 1.03x | - | - | 25072.00 -> 25076.00 KiB (+4.00, +0.02%) | raw 75,788 -> 80,726 B (+4,938, +6.52%)<br>zst 28,090 -> 26,387 B (-1,703, -6.06%)<br>gz 26,842 -> 29,007 B (+2,165, +8.07%)<br>br 22,966 -> 24,760 B (+1,794, +7.81%) | 306.00 -> 532.96 ms (+226.96, +74.17%) |
| suite-mono | mono_generic_container_sort | `tky-wasm-jspi` | 145.39 -> 127.36 ms (1.14x, -12.40%) | improvement (mwu-exact p=0.01) | - | 2.22x -> 1.97x | 5.91x -> 5.50x | - | - | 105628.00 -> 104224.00 KiB (-1404.00, -1.33%) | raw 59,282 -> 64,589 B (+5,307, +8.95%)<br>zst 22,303 -> 21,370 B (-933, -4.18%)<br>gz 21,495 -> 23,689 B (+2,194, +10.21%)<br>br 18,196 -> 20,153 B (+1,957, +10.76%) | 290.54 -> 544.44 ms (+253.90, +87.39%) |
| suite-mono | mono_generic_container_sort | `moonbit-wasm-gc` | 65.49 -> 64.70 ms (1.01x, -1.21%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 32008.00 -> 32172.00 KiB (+164.00, +0.51%) | raw 9,029 -> 9,029 B (0, 0.00%)<br>zst 4,271 -> 3,992 B (-279, -6.53%)<br>gz 4,200 -> 4,198 B (-2, -0.05%)<br>br 3,826 -> 3,827 B (+1, +0.03%) | 679.23 -> 683.03 ms (+3.80, +0.56%) |
| suite-mono | mono_generic_container_sort | `blood-wasm` | 24.61 -> 23.14 ms (1.06x, -5.97%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 23200.00 -> 23056.00 KiB (-144.00, -0.62%) | raw 25,663 -> 25,238 B (-425, -1.66%)<br>zst 11,709 -> 10,349 B (-1,360, -11.61%)<br>gz 11,375 -> 11,288 B (-87, -0.76%)<br>br 9,617 -> 9,525 B (-92, -0.96%) | 832.12 -> 836.44 ms (+4.32, +0.52%) |
| suite-mono | mono_generic_container_sort | `rust-native` | 12.08 -> 11.35 ms (1.06x, -6.04%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 6684.00 -> 6684.00 KiB (0.00, 0.00%) | raw 447,840 -> 447,272 B (-568, -0.13%)<br>strip 351,424 -> 350,864 B (-560, -0.16%) | 1450.29 -> 10.11 ms (-1440.18, -99.30%) |
| suite-mono | mono_generic_container_sort | `go-native` | 15.50 -> 15.25 ms (1.02x, -1.61%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 7188.00 -> 7124.00 KiB (-64.00, -0.89%) | raw 2,375,067 -> 2,375,027 B (-40, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 43.69 -> 40.44 ms (-3.25, -7.44%) |
| suite-mono | mono_generic_container_sort | `moonbit-native` | 21.39 -> 21.11 ms (1.01x, -1.31%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 8152.00 -> 8168.00 KiB (+16.00, +0.20%) | raw 324,192 -> 324,176 B (-16, 0.00%)<br>strip 191,088 -> 191,088 B (0, 0.00%) | 1187.17 -> 1188.99 ms (+1.82, +0.15%) |
| suite-mono | mono_generic_container_sort | `blood-native` | 16.26 -> 15.81 ms (1.03x, -2.77%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 6704.00 -> 6608.00 KiB (-96.00, -1.43%) | raw 245,032 -> 141,264 B (-103,768, -42.35%)<br>strip 245,032 -> 141,264 B (-103,768, -42.35%) | 248.32 -> 73.41 ms (-174.91, -70.44%) |
| suite-mono | mono_generic_container_sort | `js-node` | 86.11 -> 89.40 ms (0.96x, +3.82%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 101916.00 -> 105308.00 KiB (+3392.00, +3.33%) | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 4.66 -> 2.43 ms (1.92x, -47.85%) | improvement (mwu-exact p=0.01) | 1.74x -> 1.00x | - | 1.77x -> 1.01x | 1.30x -> 0.76x | - | 6948.00 -> 7332.00 KiB (+384.00, +5.53%) | raw 245,672 -> 412,280 B (+166,608, +67.82%)<br>strip 245,656 -> 412,264 B (+166,608, +67.82%) | 166.24 -> 2496.54 ms (+2330.30, +1401.77%) |
| suite-parallel | fiber_spawn_join | `rust-native` | 3.59 -> 3.19 ms (1.13x, -11.14%) | inconclusive (mwu-exact p=0.14) | - | - | - | - | - | 5960.00 -> 5752.00 KiB (-208.00, -3.49%) | raw 980,784 -> 980,120 B (-664, -0.07%)<br>strip 693,472 -> 692,816 B (-656, -0.09%) | 4036.73 -> 16.13 ms (-4020.60, -99.60%) |
| suite-parallel | fiber_spawn_join | `go-native` | 2.68 -> 2.44 ms (1.10x, -8.96%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 6364.00 -> 5276.00 KiB (-1088.00, -17.10%) | raw 2,384,542 -> 2,384,582 B (+40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 38.27 -> 40.23 ms (+1.96, +5.12%) |
| suite-parallel | fiber_spawn_join | `blood-native` | 2.64 -> 2.41 ms (1.10x, -8.71%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 3872.00 -> 3520.00 KiB (-352.00, -9.09%) | raw 515,448 -> 454,624 B (-60,824, -11.80%)<br>strip 515,448 -> 454,616 B (-60,832, -11.80%) | 390.39 -> 119.04 ms (-271.35, -69.51%) |
| suite-parallel | parallel_map_chunked | `tky-native` | 2.94 -> 2.60 ms (1.13x, -11.56%) | inconclusive (mwu-exact p=0.15) | 1.12x -> 1.13x | - | 1.24x -> 0.93x | 1.25x -> 1.21x | - | 4760.00 -> 4720.00 KiB (-40.00, -0.84%) | raw 245,672 -> 412,280 B (+166,608, +67.82%)<br>strip 245,656 -> 412,264 B (+166,608, +67.82%) | 166.24 -> 2496.54 ms (+2330.30, +1401.77%) |
| suite-parallel | parallel_map_chunked | `rust-native` | 2.35 -> 2.15 ms (1.09x, -8.51%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 3444.00 -> 3460.00 KiB (+16.00, +0.46%) | raw 980,784 -> 980,120 B (-664, -0.07%)<br>strip 693,472 -> 692,816 B (-656, -0.09%) | 4036.73 -> 16.13 ms (-4020.60, -99.60%) |
| suite-parallel | parallel_map_chunked | `go-native` | 2.63 -> 2.30 ms (1.14x, -12.55%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2652.00 -> 2716.00 KiB (+64.00, +2.41%) | raw 2,384,542 -> 2,384,582 B (+40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 38.27 -> 40.23 ms (+1.96, +5.12%) |
| suite-parallel | parallel_map_chunked | `blood-native` | 2.38 -> 2.80 ms (0.85x, +17.65%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 2988.00 -> 2816.00 KiB (-172.00, -5.76%) | raw 515,448 -> 454,624 B (-60,824, -11.80%)<br>strip 515,448 -> 454,616 B (-60,832, -11.80%) | 390.39 -> 119.04 ms (-271.35, -69.51%) |
| suite-parallel | work_stealing_scale | `tky-native` | 3.06 -> 3.58 ms (0.85x, +16.99%) | inconclusive (mwu-exact p=0.18) | 0.92x -> 1.19x | - | 1.00x -> 1.34x | 1.02x -> 1.34x | - | 3864.00 -> 4056.00 KiB (+192.00, +4.97%) | raw 245,672 -> 412,280 B (+166,608, +67.82%)<br>strip 245,656 -> 412,264 B (+166,608, +67.82%) | 166.24 -> 2496.54 ms (+2330.30, +1401.77%) |
| suite-parallel | work_stealing_scale | `rust-native` | 3.01 -> 2.68 ms (1.12x, -10.96%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 3108.00 -> 3096.00 KiB (-12.00, -0.39%) | raw 980,784 -> 980,120 B (-664, -0.07%)<br>strip 693,472 -> 692,816 B (-656, -0.09%) | 4036.73 -> 16.13 ms (-4020.60, -99.60%) |
| suite-parallel | work_stealing_scale | `go-native` | 3.32 -> 3.02 ms (1.10x, -9.04%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2780.00 -> 2716.00 KiB (-64.00, -2.30%) | raw 2,384,542 -> 2,384,582 B (+40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 38.27 -> 40.23 ms (+1.96, +5.12%) |
| suite-parallel | work_stealing_scale | `blood-native` | 3.05 -> 2.68 ms (1.14x, -12.13%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2988.00 -> 2688.00 KiB (-300.00, -10.04%) | raw 515,448 -> 454,624 B (-60,824, -11.80%)<br>strip 515,448 -> 454,616 B (-60,832, -11.80%) | 390.39 -> 119.04 ms (-271.35, -69.51%) |
| suite-parallel | rpc_pubsub | `tky-native` | 3.73 -> 10.30 ms (0.36x, +176.14%) | regression (mwu-exact p=0.01) | 2.87x -> 9.36x | - | 2.96x -> 10.20x | 3.01x -> 10.20x | 0.16x -> 0.43x | 2776.00 -> 3312.00 KiB (+536.00, +19.31%) | raw 245,672 -> 412,280 B (+166,608, +67.82%)<br>strip 245,656 -> 412,264 B (+166,608, +67.82%) | 166.24 -> 2496.54 ms (+2330.30, +1401.77%) |
| suite-parallel | rpc_pubsub | `rust-native` | 1.24 -> 1.01 ms (1.23x, -18.55%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 3320.00 -> 3200.00 KiB (-120.00, -3.61%) | raw 980,784 -> 980,120 B (-664, -0.07%)<br>strip 693,472 -> 692,816 B (-656, -0.09%) | 4036.73 -> 16.13 ms (-4020.60, -99.60%) |
| suite-parallel | rpc_pubsub | `go-native` | 1.30 -> 1.10 ms (1.18x, -15.38%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2268.00 -> 2332.00 KiB (+64.00, +2.82%) | raw 2,384,542 -> 2,384,582 B (+40, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 38.27 -> 40.23 ms (+1.96, +5.12%) |
| suite-parallel | rpc_pubsub | `blood-native` | 1.26 -> 1.01 ms (1.25x, -19.84%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2464.00 -> 2432.00 KiB (-32.00, -1.30%) | raw 515,448 -> 454,624 B (-60,824, -11.80%)<br>strip 515,448 -> 454,616 B (-60,832, -11.80%) | 390.39 -> 119.04 ms (-271.35, -69.51%) |
| suite-parallel | rpc_pubsub | `js-node` | 23.16 -> 23.70 ms (0.98x, +2.33%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 58424.00 -> 59492.00 KiB (+1068.00, +1.83%) | - | - |
| suite-std | collections_core | `tky-native` | 6.49 -> 4.99 ms (1.30x, -23.11%) | improvement (mwu-exact p=0.01) | 1.98x -> 1.73x | 1.84x -> 1.55x | 3.31x -> 3.20x | 1.90x -> 1.54x | 0.20x -> 0.17x | 7692.00 -> 7756.00 KiB (+64.00, +0.83%) | raw 152,616 -> 144,720 B (-7,896, -5.17%)<br>strip 152,600 -> 144,704 B (-7,896, -5.17%) | 1054.15 -> 1565.53 ms (+511.38, +48.51%) |
| suite-std | collections_core | `tky-wasm-cm` | 22.41 -> 12.60 ms (1.78x, -43.78%) | improvement (mwu-exact p=0.01) | - | 1.58x -> 0.90x | 5.44x -> 3.15x | - | - | 27056.00 -> 26928.00 KiB (-128.00, -0.47%) | raw 115,201 -> 144,288 B (+29,087, +25.25%)<br>zst 39,150 -> 38,774 B (-376, -0.96%)<br>gz 37,823 -> 43,993 B (+6,170, +16.31%)<br>br 31,841 -> 36,101 B (+4,260, +13.38%) | 1038.53 -> 1396.13 ms (+357.60, +34.43%) |
| suite-std | collections_core | `tky-wasm-jspi` | 132.26 -> 119.78 ms (1.10x, -9.44%) | improvement (mwu-exact p=0.01) | - | 9.35x -> 8.59x | 32.10x -> 29.95x | - | - | 110784.00 -> 111096.00 KiB (+312.00, +0.28%) | raw 98,022 -> 130,422 B (+32,400, +33.05%)<br>zst 33,345 -> 34,037 B (+692, +2.08%)<br>gz 32,327 -> 39,219 B (+6,892, +21.32%)<br>br 27,087 -> 31,977 B (+4,890, +18.05%) | 1037.92 -> 1423.47 ms (+385.55, +37.15%) |
| suite-std | collections_core | `rust-native` | 3.41 -> 3.24 ms (1.05x, -4.99%) | inconclusive (mwu-exact p=0.14) | - | - | - | - | - | 3812.00 -> 3852.00 KiB (+40.00, +1.05%) | raw 459,480 -> 458,896 B (-584, -0.13%)<br>strip 359,904 -> 359,328 B (-576, -0.16%) | 1479.42 -> 10.82 ms (-1468.60, -99.27%) |
| suite-std | collections_core | `go-native` | 3.28 -> 2.89 ms (1.13x, -11.89%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 4244.00 -> 4180.00 KiB (-64.00, -1.51%) | raw 2,373,618 -> 2,373,610 B (-8, 0.00%)<br>strip 1,532,064 -> 1,532,064 B (0, 0.00%) | 38.93 -> 40.00 ms (+1.07, +2.75%) |
| suite-std | collections_core | `moonbit-native` | 3.52 -> 3.22 ms (1.09x, -8.52%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 4168.00 -> 4172.00 KiB (+4.00, +0.10%) | raw 319,448 -> 319,440 B (-8, 0.00%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1171.46 -> 1177.70 ms (+6.24, +0.53%) |
| suite-std | collections_core | `moonbit-wasm-gc` | 14.15 -> 13.94 ms (1.02x, -1.48%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 23872.00 -> 23680.00 KiB (-192.00, -0.80%) | raw 10,947 -> 10,947 B (0, 0.00%)<br>zst 4,889 -> 4,543 B (-346, -7.08%)<br>gz 4,863 -> 4,862 B (-1, -0.02%)<br>br 4,326 -> 4,355 B (+29, +0.67%) | 674.65 -> 674.18 ms (-0.47, -0.07%) |
| suite-std | collections_core | `blood-native` | 1.96 -> 1.56 ms (1.26x, -20.41%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2864.00 -> 2772.00 KiB (-92.00, -3.21%) | raw 245,032 -> 145,616 B (-99,416, -40.57%)<br>strip 245,032 -> 145,616 B (-99,416, -40.57%) | 248.20 -> 221.89 ms (-26.31, -10.60%) |
| suite-std | collections_core | `blood-wasm` | 4.12 -> 4.00 ms (1.03x, -2.91%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 18996.00 -> 19328.00 KiB (+332.00, +1.75%) | raw 49,893 -> 49,635 B (-258, -0.52%)<br>zst 21,020 -> 18,595 B (-2,425, -11.54%)<br>gz 19,944 -> 20,461 B (+517, +2.59%)<br>br 17,011 -> 16,895 B (-116, -0.68%) | 924.81 -> 283.28 ms (-641.53, -69.37%) |
| suite-std | collections_core | `js-node` | 31.98 -> 29.99 ms (1.07x, -6.22%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 70268.00 -> 70188.00 KiB (-80.00, -0.11%) | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 150.00 -> 11.23 ms (13.36x, -92.51%) | improvement (mwu-exact p=0.01) | 2.96x -> 0.22x | - | - | 15.48x -> 1.14x | 5.27x -> 0.39x | 2768.00 -> 2864.00 KiB (+96.00, +3.47%) | raw 341,856 -> 340,576 B (-1,280, -0.37%)<br>strip 341,840 -> 340,560 B (-1,280, -0.37%) | 1431.42 -> 2126.61 ms (+695.19, +48.57%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 681.97 -> 26.38 ms (25.85x, -96.13%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 21292.00 -> 21272.00 KiB (-20.00, -0.09%) | raw 212,337 -> 329,524 B (+117,187, +55.19%)<br>zst 69,987 -> 83,168 B (+13,181, +18.83%)<br>gz 68,049 -> 98,538 B (+30,489, +44.80%)<br>br 56,724 -> 78,238 B (+21,514, +37.93%) | 1414.34 -> 1920.05 ms (+505.71, +35.76%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 701.27 -> 135.15 ms (5.19x, -80.73%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 101752.00 -> 102288.00 KiB (+536.00, +0.53%) | raw 196,102 -> 312,592 B (+116,490, +59.40%)<br>zst 64,219 -> 77,830 B (+13,611, +21.19%)<br>gz 62,629 -> 93,104 B (+30,475, +48.66%)<br>br 52,071 -> 73,213 B (+21,142, +40.60%) | 1412.19 -> 1972.00 ms (+559.81, +39.64%) |
| suite-std | text_unicode_glob_regex | `rust-native` | 9.69 -> 9.89 ms (0.98x, +2.06%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 4028.00 -> 4000.00 KiB (-28.00, -0.70%) | raw 2,848,160 -> 2,847,584 B (-576, -0.02%)<br>strip 2,155,776 -> 2,155,200 B (-576, -0.03%) | 3896.64 -> 17.22 ms (-3879.42, -99.56%) |
| suite-std | text_unicode_glob_regex | `go-native` | 50.60 -> 51.23 ms (0.99x, +1.25%) | within_noise (mwu-exact p=0.88) | - | - | - | - | - | 2548.00 -> 2548.00 KiB (0.00, 0.00%) | raw 2,765,362 -> 2,769,466 B (+4,104, +0.15%)<br>strip 1,818,784 -> 1,822,880 B (+4,096, +0.23%) | 42.46 -> 44.40 ms (+1.94, +4.57%) |
| suite-std | text_unicode_glob_regex | `js-node` | 28.44 -> 28.98 ms (0.98x, +1.90%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 63348.00 -> 63756.00 KiB (+408.00, +0.64%) | - | - |
| suite-std | serde_schema_formats | `tky-native` | 70.54 -> 42.55 ms (1.66x, -39.68%) | improvement (mwu-exact p=0.01) | - | - | - | 5.06x -> 2.96x | - | 2676.00 -> 2760.00 KiB (+84.00, +3.14%) | raw 433,928 -> 464,864 B (+30,936, +7.13%)<br>strip 433,912 -> 464,848 B (+30,936, +7.13%) | 1383.34 -> 2542.29 ms (+1158.95, +83.78%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 236.89 -> 75.51 ms (3.14x, -68.12%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 21108.00 -> 21372.00 KiB (+264.00, +1.25%) | raw 294,336 -> 397,075 B (+102,739, +34.91%)<br>zst 88,181 -> 93,300 B (+5,119, +5.81%)<br>gz 88,740 -> 113,298 B (+24,558, +27.67%)<br>br 70,555 -> 87,456 B (+16,901, +23.95%) | 1358.22 -> 1966.50 ms (+608.28, +44.79%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 328.66 -> 185.62 ms (1.77x, -43.52%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 105536.00 -> 111096.00 KiB (+5560.00, +5.27%) | raw 287,796 -> 387,251 B (+99,455, +34.56%)<br>zst 84,757 -> 90,192 B (+5,435, +6.41%)<br>gz 85,871 -> 109,906 B (+24,035, +27.99%)<br>br 67,533 -> 84,466 B (+16,933, +25.07%) | 1356.67 -> 2006.55 ms (+649.88, +47.90%) |
| suite-std | serde_schema_formats | `rust-native` | 13.94 -> 14.37 ms (0.97x, +3.08%) | inconclusive (mwu-exact p=0.69) | - | - | - | - | - | 2692.00 -> 2708.00 KiB (+16.00, +0.59%) | raw 954,248 -> 953,648 B (-600, -0.06%)<br>strip 737,104 -> 736,512 B (-592, -0.08%) | 3909.77 -> 21.06 ms (-3888.71, -99.46%) |
| suite-std | value_parsers | `tky-native` | 8.82 -> 7.87 ms (1.12x, -10.77%) | improvement (mwu-exact p=0.01) | 1.25x -> 1.13x | 0.59x -> 0.55x | - | 1.35x -> 1.15x | 0.18x -> 0.16x | 1964.00 -> 2092.00 KiB (+128.00, +6.52%) | raw 39,664 -> 43,904 B (+4,240, +10.69%)<br>strip 39,648 -> 43,888 B (+4,240, +10.69%) | 1106.14 -> 1346.36 ms (+240.22, +21.72%) |
| suite-std | value_parsers | `tky-wasm-cm` | 28.61 -> 12.84 ms (2.23x, -55.12%) | improvement (mwu-exact p=0.01) | - | 0.62x -> 0.28x | - | - | - | 20296.00 -> 20344.00 KiB (+48.00, +0.24%) | raw 39,019 -> 42,286 B (+3,267, +8.37%)<br>zst 15,568 -> 14,679 B (-889, -5.71%)<br>gz 14,670 -> 15,505 B (+835, +5.69%)<br>br 13,020 -> 13,734 B (+714, +5.48%) | 1090.53 -> 1253.77 ms (+163.24, +14.97%) |
| suite-std | value_parsers | `tky-wasm-jspi` | 129.06 -> 118.86 ms (1.09x, -7.90%) | improvement (mwu-exact p=0.01) | - | 2.81x -> 2.56x | - | - | - | 101096.00 -> 100048.00 KiB (-1048.00, -1.04%) | raw 22,678 -> 26,579 B (+3,901, +17.20%)<br>zst 10,050 -> 10,064 B (+14, +0.14%)<br>gz 9,512 -> 10,638 B (+1,126, +11.84%)<br>br 8,450 -> 9,436 B (+986, +11.67%) | 1084.68 -> 1247.02 ms (+162.34, +14.97%) |
| suite-std | value_parsers | `rust-native` | 6.53 -> 6.86 ms (0.95x, +5.05%) | inconclusive (mwu-exact p=1.00) | - | - | - | - | - | 2276.00 -> 2220.00 KiB (-56.00, -2.46%) | raw 438,512 -> 437,944 B (-568, -0.13%)<br>strip 343,896 -> 343,336 B (-560, -0.16%) | 1519.70 -> 16.54 ms (-1503.16, -98.91%) |
| suite-std | value_parsers | `go-native` | 7.03 -> 6.96 ms (1.01x, -1.00%) | within_noise (mwu-exact p=0.12) | - | - | - | - | - | 6608.00 -> 6736.00 KiB (+128.00, +1.94%) | raw 2,367,769 -> 2,367,809 B (+40, 0.00%)<br>strip 1,527,968 -> 1,527,968 B (0, 0.00%) | 39.26 -> 41.35 ms (+2.09, +5.32%) |
| suite-std | value_parsers | `moonbit-native` | 15.01 -> 14.35 ms (1.05x, -4.40%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 2140.00 -> 2108.00 KiB (-32.00, -1.50%) | raw 310,696 -> 310,688 B (-8, 0.00%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1086.39 -> 1068.99 ms (-17.40, -1.60%) |
| suite-std | value_parsers | `moonbit-wasm-gc` | 45.88 -> 46.48 ms (0.99x, +1.31%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 17996.00 -> 17952.00 KiB (-44.00, -0.24%) | raw 5,439 -> 5,439 B (0, 0.00%)<br>zst 2,847 -> 2,690 B (-157, -5.51%)<br>gz 2,792 -> 2,783 B (-9, -0.32%)<br>br 2,557 -> 2,559 B (+2, +0.08%) | 687.88 -> 699.66 ms (+11.78, +1.71%) |
| suite-std | value_parsers | `js-node` | 48.46 -> 48.96 ms (0.99x, +1.03%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 68428.00 -> 67900.00 KiB (-528.00, -0.77%) | - | - |
| suite-std | crypto_compress | `tky-native` | 3.78 -> 3.51 ms (1.08x, -7.14%) | improvement (mwu-exact p=0.01) | - | - | - | 1.54x -> 1.44x | - | 5304.00 -> 5456.00 KiB (+152.00, +2.87%) | raw 5,212,312 -> 5,207,464 B (-4,848, -0.09%)<br>strip 5,212,304 -> 5,207,456 B (-4,848, -0.09%) | 402.36 -> 1292.47 ms (+890.11, +221.22%) |
| suite-std | crypto_compress | `rust-native` | 2.46 -> 2.43 ms (1.01x, -1.22%) | within_noise (mwu-exact p=0.27) | - | - | - | - | - | 2668.00 -> 2684.00 KiB (+16.00, +0.60%) | raw 582,624 -> 580,384 B (-2,240, -0.38%)<br>strip 468,616 -> 467,024 B (-1,592, -0.34%) | 13630.60 -> 16.75 ms (-13613.85, -99.88%) |
| suite-std | wasm_boundary_arena | `tky-native` | 8.52 -> 5.05 ms (1.69x, -40.73%) | improvement (mwu-exact p=0.01) | 5.07x -> 3.16x | 5.88x -> 3.69x | 5.92x -> 3.61x | 5.57x -> 3.80x | 0.33x -> 0.19x | 2080.00 -> 2144.00 KiB (+64.00, +3.08%) | raw 37,264 -> 41,408 B (+4,144, +11.12%)<br>strip 37,248 -> 41,392 B (+4,144, +11.13%) | 969.84 -> 1168.68 ms (+198.84, +20.50%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 61.10 -> 11.55 ms (5.29x, -81.10%) | improvement (mwu-exact p=0.01) | - | 13.73x -> 2.64x | 21.90x -> 4.25x | - | - | 20348.00 -> 20452.00 KiB (+104.00, +0.51%) | raw 37,376 -> 38,775 B (+1,399, +3.74%)<br>zst 14,760 -> 13,800 B (-960, -6.50%)<br>gz 13,888 -> 14,544 B (+656, +4.72%)<br>br 12,372 -> 12,919 B (+547, +4.42%) | 957.90 -> 1073.62 ms (+115.72, +12.08%) |
| suite-std | wasm_boundary_arena | `rust-native` | 1.53 -> 1.33 ms (1.15x, -13.07%) | improvement (mwu-exact p=0.04) | - | - | - | - | - | 2216.00 -> 2208.00 KiB (-8.00, -0.36%) | raw 431,840 -> 431,280 B (-560, -0.13%)<br>strip 338,312 -> 337,752 B (-560, -0.17%) | 1369.69 -> 10.56 ms (-1359.13, -99.23%) |
| suite-std | wasm_boundary_arena | `go-native` | 1.68 -> 1.60 ms (1.05x, -4.76%) | improvement (mwu-exact p=0.03) | - | - | - | - | - | 2120.00 -> 2120.00 KiB (0.00, 0.00%) | raw 2,355,049 -> 2,355,081 B (+32, 0.00%)<br>strip 1,519,776 -> 1,519,776 B (0, 0.00%) | 40.62 -> 40.40 ms (-0.22, -0.54%) |
| suite-std | wasm_boundary_arena | `moonbit-native` | 1.45 -> 1.37 ms (1.06x, -5.52%) | inconclusive (mwu-exact p=0.09) | - | - | - | - | - | 2160.00 -> 2176.00 KiB (+16.00, +0.74%) | raw 310,360 -> 310,344 B (-16, -0.01%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1067.76 -> 1061.18 ms (-6.58, -0.62%) |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 4.45 -> 4.38 ms (1.02x, -1.57%) | within_noise (mwu-exact p=0.20) | - | - | - | - | - | 17932.00 -> 17936.00 KiB (+4.00, +0.02%) | raw 740 -> 740 B (0, 0.00%)<br>zst 509 -> 497 B (-12, -2.36%)<br>gz 510 -> 501 B (-9, -1.76%)<br>br 455 -> 456 B (+1, +0.22%) | 677.86 -> 659.76 ms (-18.10, -2.67%) |
| suite-std | wasm_boundary_arena | `blood-native` | 1.44 -> 1.40 ms (1.03x, -2.78%) | within_noise (mwu-exact p=0.51) | - | - | - | - | - | 1944.00 -> 1856.00 KiB (-88.00, -4.53%) | raw 220,456 -> 125,904 B (-94,552, -42.89%)<br>strip 220,456 -> 125,904 B (-94,552, -42.89%) | 227.09 -> 205.79 ms (-21.30, -9.38%) |
| suite-std | wasm_boundary_arena | `blood-wasm` | 2.79 -> 2.72 ms (1.03x, -2.51%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 18448.00 -> 18428.00 KiB (-20.00, -0.11%) | raw 36,078 -> 35,870 B (-208, -0.58%)<br>zst 11,834 -> 10,672 B (-1,162, -9.82%)<br>gz 11,953 -> 12,051 B (+98, +0.82%)<br>br 9,594 -> 9,577 B (-17, -0.18%) | 844.01 -> 215.30 ms (-628.71, -74.49%) |
| suite-std | wasm_boundary_arena | `js-node` | 25.70 -> 27.19 ms (0.95x, +5.80%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 64400.00 -> 64352.00 KiB (-48.00, -0.07%) | - | - |
| suite-std | collections_core__dev | `tky-native` | 36.08 -> 33.12 ms (1.09x, -8.20%) | improvement (mwu-exact p=0.01) | 8.86x -> 8.20x | 5.63x -> 5.52x | 7.58x -> 7.17x | 4.01x -> 3.72x | - | 7916.00 -> 8000.00 KiB (+84.00, +1.06%) | raw 309,368 -> 366,152 B (+56,784, +18.35%)<br>strip 298,480 -> 355,072 B (+56,592, +18.96%) | 179.60 -> 940.27 ms (+760.67, +423.54%) |
| suite-std | collections_core__dev | `rust-native` | 9.00 -> 8.90 ms (1.01x, -1.11%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 3956.00 -> 3992.00 KiB (+36.00, +0.91%) | raw 5,041,424 -> 5,040,832 B (-592, -0.01%)<br>strip 430,152 -> 429,576 B (-576, -0.13%) | 102.97 -> 10.14 ms (-92.83, -90.15%) |
| suite-std | collections_core__dev | `go-native` | 4.07 -> 4.04 ms (1.01x, -0.74%) | within_noise (mwu-exact p=0.57) | - | - | - | - | - | 4236.00 -> 4300.00 KiB (+64.00, +1.51%) | raw 2,309,152 -> 2,309,200 B (+48, 0.00%)<br>strip 1,589,272 -> 1,589,400 B (+128, +0.01%) | 54.80 -> 53.22 ms (-1.58, -2.88%) |
| suite-std | collections_core__dev | `moonbit-native` | 6.41 -> 6.00 ms (1.07x, -6.40%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 4192.00 -> 4280.00 KiB (+88.00, +2.10%) | raw 806,984 -> 806,936 B (-48, -0.01%)<br>strip 159,280 -> 159,280 B (0, 0.00%) | 835.57 -> 830.18 ms (-5.39, -0.65%) |
| suite-std | collections_core__dev | `blood-native` | 4.76 -> 4.62 ms (1.03x, -2.94%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 3188.00 -> 3092.00 KiB (-96.00, -3.01%) | raw 1,064,456 -> 505,008 B (-559,448, -52.56%)<br>strip 711,904 -> 421,568 B (-290,336, -40.78%) | 260.07 -> 75.56 ms (-184.51, -70.95%) |
| suite-ui | pokedex_ui | `tky-native` | 71.40 -> 55.49 ms (1.29x, -22.28%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 4588.00 -> 4652.00 KiB (+64.00, +1.39%) | raw 1,964,688 -> 1,975,072 B (+10,384, +0.53%)<br>strip 1,964,672 -> 1,975,056 B (+10,384, +0.53%) | 2454.66 -> 7880.64 ms (+5425.98, +221.05%) |
| suite-ui | pokedex_ui | `nsh-native` | 166.91 -> 169.02 ms (0.99x, +1.26%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 15412.00 -> 15456.00 KiB (+44.00, +0.29%) | raw 23,311,440 -> 23,302,816 B (-8,624, -0.04%)<br>strip 18,190,424 -> 18,216,672 B (+26,248, +0.14%) | 55600.08 -> 81.73 ms (-55518.35, -99.85%) |
| suite-ui | pokedex_filter | `tky-native` | 2.73 -> 2.43 ms (1.12x, -10.99%) | improvement (mwu-exact p=0.01) | - | - | - | 2.15x -> 1.99x | - | 3444.00 -> 3288.00 KiB (-156.00, -4.53%) | raw 1,964,688 -> 1,975,072 B (+10,384, +0.53%)<br>strip 1,964,672 -> 1,975,056 B (+10,384, +0.53%) | 2414.46 -> 2252.47 ms (-161.99, -6.71%) |
| suite-ui | pokedex_filter | `rust-native` | 1.27 -> 1.22 ms (1.04x, -3.94%) | inconclusive (mwu-exact p=0.11) | - | - | - | - | - | 2372.00 -> 2312.00 KiB (-60.00, -2.53%) | raw 565,528 -> 564,928 B (-600, -0.11%)<br>strip 447,536 -> 446,944 B (-592, -0.13%) | 3246.60 -> 14.14 ms (-3232.46, -99.56%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 6.56 -> 3.37 ms (1.95x, -48.63%) | improvement (mwu-exact p=0.01) | - | - | - | 6.43x -> 3.59x | - | 2200.00 -> 2372.00 KiB (+172.00, +7.82%) | raw 96,752 -> 116,624 B (+19,872, +20.54%)<br>strip 96,736 -> 116,608 B (+19,872, +20.54%) | 925.68 -> 1456.07 ms (+530.39, +57.30%) |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 1.02 -> 0.94 ms (1.09x, -7.84%) | improvement (mwu-exact p=0.02) | - | - | - | - | - | 2212.00 -> 2212.00 KiB (0.00, 0.00%) | raw 431,768 -> 431,200 B (-568, -0.13%)<br>strip 338,296 -> 337,736 B (-560, -0.17%) | 1373.88 -> 10.21 ms (-1363.67, -99.26%) |
| suite-ui | media_svg_canvas | `tky-native` | 7.95 -> 8.24 ms (0.96x, +3.65%) | inconclusive (mwu-exact p=0.65) | - | - | - | 1.95x -> 2.23x | - | 2128.00 -> 2096.00 KiB (-32.00, -1.50%) | raw 36,880 -> 42,576 B (+5,696, +15.44%)<br>strip 36,864 -> 42,560 B (+5,696, +15.45%) | 1768.07 -> 1899.07 ms (+131.00, +7.41%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 27.25 -> 9.30 ms (2.93x, -65.87%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 20500.00 -> 20380.00 KiB (-120.00, -0.59%) | raw 37,149 -> 39,989 B (+2,840, +7.64%)<br>zst 14,754 -> 14,068 B (-686, -4.65%)<br>gz 13,887 -> 14,861 B (+974, +7.01%)<br>br 12,330 -> 13,112 B (+782, +6.34%) | 1764.77 -> 1830.53 ms (+65.76, +3.73%) |
| suite-ui | media_svg_canvas | `rust-native` | 4.07 -> 3.69 ms (1.10x, -9.34%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2216.00 -> 2204.00 KiB (-12.00, -0.54%) | raw 432,760 -> 432,200 B (-560, -0.13%)<br>strip 338,920 -> 338,360 B (-560, -0.17%) | 1392.29 -> 10.30 ms (-1381.99, -99.26%) |

## Compile Metric Diffs (`suite-compile`)

| Workload | Target | Cold Release Δ | Warm Leaf Δ | Warm Root Δ | Cold Dev Δ | Warm Leaf Dev Δ | Check Δ | Raw Size Δ | Stripped Size Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minimal_hello | `tky-native` | 173.63 -> 253.76 ms (+80.13, +46.15%) | - | - | 49.33 -> 324.04 ms (+274.71, +556.88%) | - | - | 28,616 -> 32,256 B (+3,640, +12.72%) | 28,600 -> 32,240 B (+3,640, +12.73%) |
| minimal_hello | `tky-wasm-jspi` | 128.58 -> 145.30 ms (+16.72, +13.00%) | - | - | - | - | - | 15,226 -> 16,243 B (+1,017, +6.68%) | - |
| minimal_hello | `tky-wasm-cm` | 121.76 -> 134.59 ms (+12.83, +10.54%) | - | - | - | - | - | 31,245 -> 31,463 B (+218, +0.70%) | - |
| minimal_hello | `rust-native` | 1359.70 -> 1360.74 ms (+1.04, +0.08%) | - | - | 47.40 -> 72.71 ms (+25.31, +53.40%) | - | - | 430,280 -> 429,712 B (-568, -0.13%) | 336,944 -> 336,384 B (-560, -0.17%) |
| minimal_hello | `go-native` | 1392.07 -> 1402.37 ms (+10.30, +0.74%) | - | - | 1404.35 -> 985.13 ms (-419.22, -29.85%) | - | - | 2,337,804 -> 2,337,716 B (-88, 0.00%) | 1,507,488 -> 1,507,488 B (0, 0.00%) |
| minimal_hello | `moonbit-native` | 987.47 -> 961.68 ms (-25.79, -2.61%) | - | - | 808.03 -> 790.01 ms (-18.02, -2.23%) | - | - | 304,432 -> 304,416 B (-16, -0.01%) | 174,576 -> 174,576 B (0, 0.00%) |
| minimal_hello | `moonbit-wasm-gc` | 648.31 -> 657.63 ms (+9.32, +1.44%) | - | - | - | - | - | 369 -> 369 B (0, 0.00%) | - |
| minimal_hello | `blood-native` | 257.92 -> 196.09 ms (-61.83, -23.97%) | - | - | 227.49 -> 192.50 ms (-34.99, -15.38%) | - | - | 175,400 -> 80,336 B (-95,064, -54.20%) | 175,400 -> 80,336 B (-95,064, -54.20%) |
| minimal_hello | `blood-wasm` | 221.26 -> 207.54 ms (-13.72, -6.20%) | - | - | - | - | - | 4,567 -> 4,506 B (-61, -1.34%) | - |
| dag_12pkg | `tky-native` | 284.19 -> 296.94 ms (+12.75, +4.49%) | 99.09 -> 126.28 ms (+27.19, +27.44%) | 98.92 -> 80.96 ms (-17.96, -18.16%) | 131.12 -> 393.62 ms (+262.50, +200.20%) | 55.32 -> 56.86 ms (+1.54, +2.78%) | 26.77 -> 71.72 ms (+44.95, +167.91%) | 75,912 -> 77,528 B (+1,616, +2.13%) | 75,896 -> 77,512 B (+1,616, +2.13%) |
| dag_12pkg | `rust-native` | 1476.12 -> 1482.56 ms (+6.44, +0.44%) | 1383.28 -> 1375.48 ms (-7.80, -0.56%) | - | - | - | - | 469,496 -> 468,936 B (-560, -0.12%) | 373,608 -> 373,048 B (-560, -0.15%) |
| dag_12pkg | `go-native` | 1402.70 -> 1406.41 ms (+3.71, +0.26%) | - | - | 1405.75 -> 1004.81 ms (-400.94, -28.52%) | - | - | 2,433,484 -> 2,433,484 B (0, 0.00%) | 1,568,928 -> 1,568,928 B (0, 0.00%) |
| dag_12pkg | `moonbit-native` | 1375.77 -> 1370.66 ms (-5.11, -0.37%) | - | - | - | - | - | 345,880 -> 345,864 B (-16, 0.00%) | 211,568 -> 211,568 B (0, 0.00%) |
| dag_12pkg | `moonbit-wasm-gc` | 729.94 -> 718.71 ms (-11.23, -1.54%) | - | - | - | - | - | 14,069 -> 14,069 B (0, 0.00%) | - |
| dag_12pkg | `blood-native` | 254.51 -> 558.41 ms (+303.90, +119.41%) | - | - | - | - | - | 236,840 -> 135,120 B (-101,720, -42.95%) | 236,840 -> 135,120 B (-101,720, -42.95%) |
| dag_12pkg | `blood-wasm` | 315.56 -> 277.81 ms (-37.75, -11.96%) | - | - | - | - | - | 45,829 -> 45,353 B (-476, -1.04%) | - |
| dag_65pkg | `tky-native` | 2203.94 -> 1562.98 ms (-640.96, -29.08%) | 1269.65 -> 551.29 ms (-718.36, -56.58%) | 1265.23 -> 522.08 ms (-743.15, -58.74%) | 1622.23 -> 1175.65 ms (-446.58, -27.53%) | 849.10 -> 281.50 ms (-567.60, -66.85%) | 962.56 -> 585.69 ms (-376.87, -39.15%) | 1,237,736 -> 1,251,176 B (+13,440, +1.09%) | 1,237,720 -> 1,251,160 B (+13,440, +1.09%) |
| dag_65pkg | `rust-native` | 1769.14 -> 1771.54 ms (+2.40, +0.14%) | 1522.36 -> 1508.23 ms (-14.13, -0.93%) | - | - | - | - | 1,368,560 -> 1,367,992 B (-568, -0.04%) | 1,268,312 -> 1,267,752 B (-560, -0.04%) |
| dag_65pkg | `go-native` | 1491.60 -> 1499.47 ms (+7.87, +0.53%) | - | - | 1546.89 -> 1105.43 ms (-441.46, -28.54%) | - | - | 2,797,423 -> 2,797,423 B (0, 0.00%) | 1,872,032 -> 1,872,032 B (0, 0.00%) |
| dag_65pkg | `moonbit-native` | 7265.25 -> 7155.36 ms (-109.89, -1.51%) | - | - | - | - | - | 1,728,560 -> 1,728,544 B (-16, 0.00%) | 1,595,888 -> 1,595,888 B (0, 0.00%) |
| dag_65pkg | `moonbit-wasm-gc` | 883.73 -> 844.92 ms (-38.81, -4.39%) | - | - | - | - | - | 110,183 -> 110,183 B (0, 0.00%) | - |
| dag_65pkg | `blood-native` | 602.60 -> 904.03 ms (+301.43, +50.02%) | - | - | - | - | - | 580,904 -> 294,928 B (-285,976, -49.23%) | 580,904 -> 294,928 B (-285,976, -49.23%) |
| dag_65pkg | `blood-wasm` | 636.46 -> 629.79 ms (-6.67, -1.05%) | - | - | - | - | - | 210,017 -> 209,876 B (-141, -0.07%) | - |

## Basic CLI Command Diffs (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold Δ | Warm Δ |
| --- | --- | --- | --- | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 6.37 -> 5.97 ms (-0.40, -6.28%) | 5.78 -> 5.32 ms (-0.46, -7.96%) |
| dag_12pkg | `check` | `tky-native` | `tky check` | 25.61 -> 72.71 ms (+47.10, +183.91%) | 23.93 -> 4.27 ms (-19.66, -82.16%) |
| dag_12pkg | `test` | `tky-native` | `tky test` | 67.18 -> 413.99 ms (+346.81, +516.24%) | 67.34 -> 11.72 ms (-55.62, -82.60%) |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 29.48 -> 32.20 ms (+2.72, +9.23%) | 28.14 -> 31.84 ms (+3.70, +13.15%) |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.59 -> 1.94 ms (-0.65, -25.10%) | 2.12 -> 1.66 ms (-0.46, -21.70%) |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1652.50 -> 1648.79 ms (-3.71, -0.22%) | 24.37 -> 21.60 ms (-2.77, -11.37%) |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 2126.72 -> 764.58 ms (-1362.14, -64.05%) | 68.12 -> 69.64 ms (+1.52, +2.23%) |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 137.39 -> 135.13 ms (-2.26, -1.64%) | 11.61 -> 10.83 ms (-0.78, -6.72%) |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 313.92 -> 321.17 ms (+7.25, +2.31%) | 97.80 -> 95.71 ms (-2.09, -2.14%) |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 17.59 -> 16.44 ms (-1.15, -6.54%) | 2.45 -> 1.80 ms (-0.65, -26.53%) |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 613.01 -> 589.12 ms (-23.89, -3.90%) | 25.61 -> 23.94 ms (-1.67, -6.52%) |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1236.14 -> 1194.12 ms (-42.02, -3.40%) | 69.29 -> 66.42 ms (-2.87, -4.14%) |
| dag_12pkg | `check` | `blood-native` | `blood check` | 119.77 -> 116.92 ms (-2.85, -2.38%) | 3.03 -> 2.34 ms (-0.69, -22.77%) |
| dag_12pkg | `test` | `blood-native` | `blood test` | 281.08 -> 248.20 ms (-32.88, -11.70%) | 45.68 -> 130.34 ms (+84.66, +185.33%) |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 698.95 -> 675.59 ms (-23.36, -3.34%) | 670.99 -> 680.96 ms (+9.97, +1.49%) |
| dag_12pkg | `test` | `js-node` | `node --test` | 63.54 -> 65.11 ms (+1.57, +2.47%) | 61.04 -> 60.52 ms (-0.52, -0.85%) |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 31.88 -> 33.86 ms (+1.98, +6.21%) | 30.48 -> 32.24 ms (+1.76, +5.77%) |
| dag_65pkg | `check` | `tky-native` | `tky check` | 967.38 -> 579.58 ms (-387.80, -40.09%) | 962.03 -> 5.13 ms (-956.90, -99.47%) |
| dag_65pkg | `test` | `tky-native` | `tky test` | 899.15 -> 1431.19 ms (+532.04, +59.17%) | 903.45 -> 9.77 ms (-893.68, -98.92%) |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 505.33 -> 507.33 ms (+2.00, +0.40%) | 501.68 -> 506.32 ms (+4.64, +0.92%) |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.86 -> 8.73 ms (-0.13, -1.47%) | 8.29 -> 8.07 ms (-0.22, -2.65%) |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1848.16 -> 1791.13 ms (-57.03, -3.09%) | 33.50 -> 31.02 ms (-2.48, -7.40%) |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 2281.64 -> 805.31 ms (-1476.33, -64.70%) | 81.35 -> 81.02 ms (-0.33, -0.41%) |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 171.15 -> 166.59 ms (-4.56, -2.66%) | 16.53 -> 16.18 ms (-0.35, -2.12%) |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1238.78 -> 1293.82 ms (+55.04, +4.44%) | 481.89 -> 472.55 ms (-9.34, -1.94%) |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 83.69 -> 81.20 ms (-2.49, -2.98%) | 3.73 -> 3.35 ms (-0.38, -10.19%) |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 759.88 -> 743.56 ms (-16.32, -2.15%) | 53.32 -> 50.34 ms (-2.98, -5.59%) |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3085.57 -> 3049.51 ms (-36.06, -1.17%) | 150.80 -> 144.80 ms (-6.00, -3.98%) |
| dag_65pkg | `check` | `blood-native` | `blood check` | 291.73 -> 299.06 ms (+7.33, +2.51%) | 3.84 -> 2.76 ms (-1.08, -28.13%) |
| dag_65pkg | `test` | `blood-native` | `blood test` | 622.33 -> 560.37 ms (-61.96, -9.96%) | 50.07 -> 231.63 ms (+181.56, +362.61%) |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 918.03 -> 1283.96 ms (+365.93, +39.86%) | 835.30 -> 820.60 ms (-14.70, -1.76%) |
| dag_65pkg | `test` | `js-node` | `node --test` | 71.60 -> 69.79 ms (-1.81, -2.53%) | 68.74 -> 67.23 ms (-1.51, -2.20%) |

## Parallel Scaling Diffs (8T Speedup)

| Suite | Workload | Target | 8T Speedup `prev -> curr` | Δ | Break `prev -> curr` |
| --- | --- | --- | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 4.86x -> 4.10x | -0.76x | no -> no |
| suite-parallel | work_stealing_scale | `rust-native` | 4.84x -> 5.35x | +0.51x | no -> no |
| suite-parallel | work_stealing_scale | `go-native` | 4.96x -> 5.49x | +0.53x | no -> no |
| suite-parallel | work_stealing_scale | `blood-native` | 4.93x -> 5.50x | +0.57x | no -> no |

## Added Workloads

None.

## Removed Workloads

None.

