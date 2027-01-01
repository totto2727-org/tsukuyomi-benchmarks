# Benchmark Run Comparison: `20261231T091820Z-f438fb49` -> `20270101T012509Z-56d107e1`

> **Single-host CPU check passed**: Both `prev` and `curr` ran on **AMD Ryzen 5 9600X 6-Core Processor** (`nixos` -> `nixos`, 12 logical CPUs).

- **Previous**: `20261231T091820Z-f438fb49` (tky `f438fb49`, `results/runs/20261231T091820Z-f438fb49.json`)
- **Current**: `20270101T012509Z-56d107e1` (tky `56d107e1`, `results/runs/20270101T012509Z-56d107e1.json`)
- **Mode**: `significant`
- **CPU Pin**: `off` -> `off`

## Executive Summary

| Metric | Value |
| --- | --- |
| Compare mode | `significant` |
| Summary | correctness=18, regressions=62, improvements=23, inconclusive=13, within_noise=87, unchanged=1 |
| Common / Added / Removed workloads | 25 / 18 / 1 (156 paired rows) |
| `tky-*` runtime geomean speedup | **0.45x** (51 paired rows) |
| `tky-*` runtime median speedup | **0.93x** |
| P0 findings (CRITICAL >=10x) | 74 -> 122 (+48) [crit: 40 -> 55 (+15)] |
| P1 findings | 79 -> 123 (+44) |
| Competitor speed gaps (non-JSPI >=1.50x) | runtime=30, compile_cli=8, scaling=0 (separated JSPI=18, Wasm size=150) |
| Fairness verified / pending | 149 -> 157 / 0 -> 0 |
| Perceus RC leaks | 0 -> 0 (0) |
| Aggregate compile time (`tky-*`) | 2132.71 -> 2001.76 ms (-130.95, -6.14%) |
| Aggregate native raw / stripped (`tky-native`) | 13,071,872 -> 16,304,632 B (+3,232,760, +24.73%) / 13,047,072 -> 16,267,536 B (+3,220,464, +24.68%) |
| Aggregate Wasm raw / zst / gz / br (`tky-wasm-*`) | 3,184,934 -> 9,299,127 B (+6,114,193, +191.97%) / 865,561 -> 1,952,490 B (+1,086,929, +125.58%) / 1,002,658 -> 2,527,370 B (+1,524,712, +152.07%) / 813,176 -> 1,827,730 B (+1,014,554, +124.76%) |
| Aggregate peak RSS (`tky-*`) | 1366976.00 -> 1438044.00 KiB (+71068.00, +5.20%) |

## Correctness Signals

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-parallel | rpc_pubsub | `tky-native` | runtime | 2.43 -> 28.66 ms (0.08x, +1079.42%) |
| suite-std | collections_core | `tky-native` | runtime | 5.11 -> 84.96 ms (0.06x, +1562.62%) |
| suite-std | collections_core | `tky-wasm-cm` | runtime | 10.19 -> 109.41 ms (0.09x, +973.70%) |
| suite-std | collections_core | `tky-wasm-jspi` | runtime | 39.46 -> 223.15 ms (0.18x, +465.51%) |
| suite-std | text_unicode_glob_regex | `tky-native` | runtime | 11.52 -> 122.10 ms (0.09x, +959.90%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | runtime | 24.42 -> 100.46 ms (0.24x, +311.38%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | runtime | 55.81 -> 257.88 ms (0.22x, +362.07%) |
| suite-std | serde_schema_formats | `tky-native` | runtime | 24.28 -> 184.81 ms (0.13x, +661.16%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | runtime | 44.70 -> 284.58 ms (0.16x, +536.64%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | runtime | 78.90 -> 370.09 ms (0.21x, +369.06%) |
| suite-std | value_parsers | `tky-native` | runtime | 8.83 -> 27.59 ms (0.32x, +212.46%) |
| suite-std | value_parsers | `tky-wasm-cm` | runtime | 14.19 -> 43.69 ms (0.32x, +207.89%) |
| suite-std | value_parsers | `tky-wasm-jspi` | runtime | 38.76 -> 105.32 ms (0.37x, +171.72%) |
| suite-std | crypto_compress | `tky-native` | runtime | 4.19 -> 27.16 ms (0.15x, +548.21%) |
| suite-std | collections_core__dev | `tky-native` | runtime | 15.23 -> 149.82 ms (0.10x, +883.72%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | runtime | 3.99 -> 352.90 ms (0.01x, +8744.61%) |
| suite-ui | media_svg_canvas | `tky-native` | runtime | 5.05 -> 145.43 ms (0.03x, +2779.80%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | runtime | 10.18 -> 238.90 ms (0.04x, +2246.76%) |

## Significant Improvements

> Showing top 15 of 23 items (sorted by |delta%|). Pass `--all-highlights` to inline all 23 items, or expand the remaining 8 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-ui | pokedex_filter | `tky-native` | size_raw | 2,007,896 -> 120,232 B (-94.01%) |
| suite-ui | pokedex_ui | `tky-native` | runtime | 54.35 -> 33.79 ms (1.61x, -37.83%, p=0.01) |
| suite-ui | pokedex_ui | `tky-native` | compile | 7006.00 -> 5440.15 ms (-22.35%) |
| suite-ui | pokedex_ui | `tky-native` | size_raw | 2,007,896 -> 1,631,552 B (-18.74%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | compile | 437.70 -> 368.60 ms (-15.79%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | compile | 437.70 -> 368.60 ms (-15.79%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | compile | 437.70 -> 368.60 ms (-15.79%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | compile | 390.12 -> 334.91 ms (-14.15%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | compile | 390.12 -> 334.91 ms (-14.15%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | compile | 390.12 -> 334.91 ms (-14.15%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | compile | 568.50 -> 489.67 ms (-13.87%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | compile | 568.50 -> 489.67 ms (-13.87%) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | compile | 568.50 -> 489.67 ms (-13.87%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | size_raw | 94,952 -> 86,312 B (-9.10%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | size_raw | 94,952 -> 86,312 B (-9.10%) |

<details>
<summary>Remaining 8 of 23 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | size_raw | 94,952 -> 86,312 B (-9.10%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | size_raw | 71,517 -> 67,301 B (-5.90%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | size_raw | 71,517 -> 67,301 B (-5.90%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | size_raw | 71,517 -> 67,301 B (-5.90%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | size_raw | 90,754 -> 85,736 B (-5.53%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | size_raw | 90,754 -> 85,736 B (-5.53%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | size_raw | 90,754 -> 85,736 B (-5.53%) |
| suite-core | w1_pure_cpu | `tky-native` | runtime | 100.05 -> 95.27 ms (1.05x, -4.78%, p=0.01) |

</details>

## Significant Regressions

> Showing top 15 of 62 items (sorted by |delta%|). Pass `--all-highlights` to inline all 62 items, or expand the remaining 47 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | size_raw | 41,159 -> 1,235,295 B (+2901.28%) |
| suite-std | value_parsers | `tky-wasm-jspi` | size_raw | 29,129 -> 834,790 B (+2765.84%) |
| suite-ui | media_svg_canvas | `tky-native` | size_raw | 46,896 -> 1,106,904 B (+2260.34%) |
| suite-std | value_parsers | `tky-wasm-cm` | size_raw | 43,224 -> 944,503 B (+2085.14%) |
| suite-std | value_parsers | `tky-native` | size_raw | 48,144 -> 917,080 B (+1804.87%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | size_raw | 123,888 -> 1,167,968 B (+842.76%) |
| suite-std | collections_core__dev | `tky-native` | size_raw | 241,608 -> 1,112,560 B (+360.48%) |
| suite-std | collections_core | `tky-wasm-cm` | size_raw | 143,007 -> 592,056 B (+314.00%) |
| suite-std | collections_core | `tky-native` | size_raw | 146,720 -> 522,008 B (+255.79%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | size_raw | 450,885 -> 1,493,961 B (+231.34%) |
| suite-std | collections_core | `tky-wasm-jspi` | size_raw | 128,900 -> 418,817 B (+224.92%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | size_raw | 442,399 -> 1,400,188 B (+216.50%) |
| suite-std | serde_schema_formats | `tky-native` | size_raw | 413,656 -> 1,284,992 B (+210.64%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | compile | 1591.33 -> 4883.78 ms (+206.90%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | compile | 2179.12 -> 5538.74 ms (+154.17%) |

<details>
<summary>Remaining 47 of 62 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-ui | media_svg_canvas | `tky-native` | compile | 2248.08 -> 5293.56 ms (+135.47%) |
| suite-ui | pokedex_filter | `tky-native` | compile | 415.90 -> 944.76 ms (+127.16%) |
| suite-std | value_parsers | `tky-wasm-cm` | compile | 1340.23 -> 3012.82 ms (+124.80%) |
| suite-std | wasm_boundary_arena | `tky-native` | runtime | 1.98 -> 4.05 ms (0.49x, +104.55%, p=0.01) |
| suite-ui | media_svg_canvas | `tky-native` | rss | 1972.00 -> 3996.00 KiB (+102.64%) |
| suite-std | crypto_compress | `tky-native` | compile | 1442.00 -> 2805.53 ms (+94.56%) |
| suite-std | value_parsers | `tky-native` | compile | 1448.85 -> 2796.46 ms (+93.01%) |
| suite-parallel | rpc_pubsub | `tky-native` | rss | 2624.00 -> 4724.00 KiB (+80.03%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | rss | 2100.00 -> 3736.00 KiB (+77.90%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | size_raw | 329,976 -> 579,805 B (+75.71%) |
| suite-std | value_parsers | `tky-native` | rss | 2024.00 -> 3544.00 KiB (+75.10%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | size_raw | 315,846 -> 551,530 B (+74.62%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | compile | 2081.04 -> 3615.74 ms (+73.75%) |
| suite-std | collections_core__dev | `tky-native` | rss | 4488.00 -> 7588.00 KiB (+69.07%) |
| suite-std | value_parsers | `tky-wasm-jspi` | compile | 1473.41 -> 2472.06 ms (+67.78%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | compile | 2098.24 -> 3443.49 ms (+64.11%) |
| suite-std | text_unicode_glob_regex | `tky-native` | size_raw | 346,064 -> 566,312 B (+63.64%) |
| suite-std | serde_schema_formats | `tky-native` | compile | 2229.12 -> 3602.99 ms (+61.63%) |
| suite-ui | pokedex_filter | `tky-native` | runtime | 3.03 -> 4.84 ms (0.63x, +59.74%, p=0.01) |
| suite-std | collections_core | `tky-native` | rss | 4312.00 -> 6860.00 KiB (+59.09%) |
| suite-std | crypto_compress | `tky-native` | rss | 5476.00 -> 8616.00 KiB (+57.34%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | runtime | 4.21 -> 6.23 ms (0.68x, +47.98%, p=0.01) |
| suite-std | collections_core__dev | `tky-native` | compile | 1307.88 -> 1859.07 ms (+42.14%) |
| suite-std | collections_core | `tky-wasm-cm` | compile | 1678.85 -> 2314.65 ms (+37.87%) |
| suite-std | value_parsers | `tky-wasm-jspi` | rss | 65684.00 -> 88452.00 KiB (+34.66%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | compile | 2043.27 -> 2544.92 ms (+24.55%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | compile | 1968.05 -> 2449.71 ms (+24.47%) |
| suite-std | collections_core | `tky-wasm-jspi` | compile | 1677.32 -> 2061.62 ms (+22.91%) |
| suite-std | text_unicode_glob_regex | `tky-native` | compile | 2085.13 -> 2545.17 ms (+22.06%) |
| suite-std | collections_core | `tky-native` | compile | 1811.65 -> 2168.68 ms (+19.71%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | rss | 21500.00 -> 24848.00 KiB (+15.57%) |
| suite-std | collections_core | `tky-wasm-cm` | rss | 24696.00 -> 27992.00 KiB (+13.35%) |
| suite-parallel | fiber_spawn_join | `tky-native` | size_raw | 378,112 -> 428,320 B (+13.28%) |
| suite-parallel | parallel_map_chunked | `tky-native` | size_raw | 378,112 -> 428,320 B (+13.28%) |
| suite-parallel | work_stealing_scale | `tky-native` | size_raw | 378,112 -> 428,320 B (+13.28%) |
| suite-parallel | rpc_pubsub | `tky-native` | size_raw | 378,112 -> 428,320 B (+13.28%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | rss | 22388.00 -> 25172.00 KiB (+12.44%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | rss | 78036.00 -> 87108.00 KiB (+11.63%) |
| suite-std | value_parsers | `tky-wasm-cm` | rss | 21408.00 -> 23516.00 KiB (+9.85%) |
| suite-core | w1_pure_cpu__dev | `tky-native` | size_raw | 97,320 -> 104,248 B (+7.12%) |
| suite-core | w2_adt_memory__dev | `tky-native` | size_raw | 97,320 -> 104,248 B (+7.12%) |
| suite-parallel | fiber_spawn_join | `tky-native` | compile | 2262.24 -> 2394.02 ms (+5.83%) |
| suite-parallel | parallel_map_chunked | `tky-native` | compile | 2262.24 -> 2394.02 ms (+5.83%) |
| suite-parallel | work_stealing_scale | `tky-native` | compile | 2262.24 -> 2394.02 ms (+5.83%) |
| suite-parallel | rpc_pubsub | `tky-native` | compile | 2262.24 -> 2394.02 ms (+5.83%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | rss | 70168.00 -> 74248.00 KiB (+5.81%) |
| suite-parallel | work_stealing_scale | `tky-native` | runtime | 3.23 -> 3.37 ms (0.96x, +4.33%, p=0.01) |

</details>

## Competitor Speed Gaps (Current Run vs Faster Peers)

> Surfaces items where the **current run** remains **>= 1.50x slower** than the fastest comparable peer (**P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x) alongside the self-trend (`prev -> curr`), so workloads that improved relative to `prev` are not mistaken for competitive parity. `tky-wasm-jspi` startup-floor rows and Wasm-GC size gaps are separated below.

| Suite | Workload | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | ---: | --- | --- | --- |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 352.90 | `rust-native` (18.70 ms, **18.87x**) | **P0** | flat 0.01x (3.99 -> 352.90 ms, within noise), still 18.87x slower than rust-native |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | 62.54 | `rust-native` (4.02 ms, **15.56x**) | **P0** | new in curr (15.56x slower than rust-native) |
| suite-parallel | rpc_pubsub | `tky-native` | 28.66 | `go-native` (2.07 ms, **13.85x**) | **P0** | flat 0.08x (2.43 -> 28.66 ms, within noise), still 13.85x slower than go-native |
| suite-std | collections_core | `tky-native` | 84.96 | `blood-native` (7.91 ms, **10.74x**) | **P0** | flat 0.06x (5.11 -> 84.96 ms, within noise), still 10.74x slower than blood-native |
| suite-std | collections_core | `tky-wasm-cm` | 109.41 | `blood-wasm` (11.67 ms, **9.38x**) | **P0** | flat 0.09x (10.19 -> 109.41 ms, within noise), still 9.38x slower than blood-wasm |
| suite-std | text_unicode_glob_regex | `tky-native` | 122.10 | `rust-native` (16.13 ms, **7.57x**) | **P0** | flat 0.09x (11.52 -> 122.10 ms, within noise), still 7.57x slower than rust-native |
| suite-std | collections_core__dev | `tky-native` | 149.82 | `go-native` (21.12 ms, **7.09x**) | **P0** | flat 0.10x (15.23 -> 149.82 ms, within noise), still 7.09x slower than go-native |
| suite-ui | media_svg_canvas | `tky-native` | 145.43 | `rust-native` (22.29 ms, **6.52x**) | **P0** | flat 0.03x (5.05 -> 145.43 ms, within noise), still 6.52x slower than rust-native |
| suite-parallel | concurrent_sync_pool | `tky-native` | 22.21 | `go-native` (3.86 ms, **5.75x**) | **P0** | new in curr (5.75x slower than go-native) |
| suite-std | math_stats_spatial | `tky-native` | 23.54 | `moonbit-native` (4.19 ms, **5.62x**) | **P0** | new in curr (5.62x slower than moonbit-native) |
| suite-parallel | http_router_event_loop | `tky-native` | 96.33 | `go-native` (18.42 ms, **5.23x**) | **P0** | new in curr (5.23x slower than go-native) |
| suite-std | math_stats_spatial | `tky-wasm-cm` | 34.59 | `rust-wasm32-wasip2` (6.77 ms, **5.11x**) | **P0** | new in curr (5.11x slower than rust-wasm32-wasip2) |
| suite-ui | ui_markup_base_core | `tky-native` | 138.72 | `rust-native` (27.28 ms, **5.09x**) | **P0** | new in curr (5.09x slower than rust-native) |
| suite-std | graph_algo | `tky-wasm-cm` | 33.62 | `rust-wasm32-wasip2` (6.88 ms, **4.89x**) | P1 | new in curr (4.89x slower than rust-wasm32-wasip2) |
| suite-std | binary_codecs | `tky-wasm-cm` | 77.25 | `rust-wasm32-wasip2` (15.87 ms, **4.87x**) | P1 | new in curr (4.87x slower than rust-wasm32-wasip2) |
| suite-parallel | stream_pipeline | `tky-native` | 26.97 | `rust-native` (5.71 ms, **4.72x**) | P1 | new in curr (4.72x slower than rust-native) |
| suite-std | binary_codecs | `tky-native` | 64.87 | `rust-native` (15.61 ms, **4.16x**) | P1 | new in curr (4.16x slower than rust-native) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 100.46 | `rust-wasm32-wasip2` (27.26 ms, **3.69x**) | P1 | flat 0.24x (24.42 -> 100.46 ms, within noise), still 3.69x slower than rust-wasm32-wasip2 |
| suite-std | parser_highlight | `tky-native` | 112.06 | `rust-native` (30.88 ms, **3.63x**) | P1 | new in curr (3.63x slower than rust-native) |
| suite-std | graph_algo | `tky-native` | 18.69 | `go-native` (5.37 ms, **3.48x**) | P1 | new in curr (3.48x slower than go-native) |
| suite-std | cred_i18n_obs | `tky-native` | 45.75 | `rust-native` (13.15 ms, **3.48x**) | P1 | new in curr (3.48x slower than rust-native) |
| suite-std | std_sort | `tky-wasm-cm` | 31.42 | `rust-wasm32-wasip2` (12.11 ms, **2.59x**) | P1 | new in curr (2.59x slower than rust-wasm32-wasip2) |
| suite-std | std_sort | `tky-native` | 23.69 | `rust-native` (9.86 ms, **2.40x**) | P1 | new in curr (2.40x slower than rust-native) |
| suite-std | value_parsers | `tky-wasm-cm` | 43.69 | `rust-wasm32-wasip2` (19.53 ms, **2.24x**) | P1 | flat 0.32x (14.19 -> 43.69 ms, within noise), still 2.24x slower than rust-wasm32-wasip2 |
| suite-std | serde_schema_formats | `tky-native` | 184.81 | `go-native` (83.29 ms, **2.22x**) | P1 | flat 0.13x (24.28 -> 184.81 ms, within noise), still 2.22x slower than go-native |
| suite-std | serde_schema_formats_canonical | `tky-native` | 186.35 | `go-native` (85.76 ms, **2.17x**) | P1 | new in curr (2.17x slower than go-native) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | 285.15 | `rust-wasm32-wasip2` (132.82 ms, **2.15x**) | P1 | new in curr (2.15x slower than rust-wasm32-wasip2) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 284.58 | `rust-wasm32-wasip2` (133.29 ms, **2.14x**) | P1 | flat 0.16x (44.70 -> 284.58 ms, within noise), still 2.14x slower than rust-wasm32-wasip2 |
| suite-std | sql_sqlite | `tky-native` | 42.42 | `rust-native` (23.46 ms, **1.81x**) | Watch | new in curr (1.81x slower than rust-native) |
| suite-std | value_parsers | `tky-native` | 27.59 | `go-native` (15.36 ms, **1.80x**) | Watch | flat 0.32x (8.83 -> 27.59 ms, within noise), still 1.80x slower than go-native |

### Compile & CLI Speed Gaps (`suite-compile` / `cli_commands`)

| Source | Workload | Metric | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 861.13 | `js-node` (70.35 ms, **12.24x**) | **P0** | improved 1.27x (1097.45 -> 861.13 ms), still 12.24x slower than js-node |
| `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 225.74 | `js-node` (65.23 ms, **3.46x**) | P1 | improved 1.11x (250.43 -> 225.74 ms), still 3.46x slower than js-node |
| `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 5.95 | `go-native` (2.12 ms, **2.81x**) | P1 | improved 1.08x (6.45 -> 5.95 ms), still 2.81x slower than go-native |
| `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 452.59 | `rust-native` (169.67 ms, **2.67x**) | P1 | improved 1.29x (584.39 -> 452.59 ms), still 2.67x slower than rust-native |
| `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 4.59 | `go-native` (1.82 ms, **2.52x**) | P1 | improved 1.25x (5.75 -> 4.59 ms), still 2.52x slower than go-native |
| `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 142.94 | `rust-native` (75.13 ms, **1.90x**) | Watch | flat 1.02x (146.29 -> 142.94 ms), still 1.90x slower than rust-native |
| `cli_commands` | dag_12pkg | `check (cold)` | `tky-native` | 64.96 | `blood-native` (39.06 ms, **1.66x**) | Watch | improved 1.13x (73.37 -> 64.96 ms), still 1.66x slower than blood-native |
| `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.51 | `blood-native` (2.90 ms, **1.56x**) | Watch | flat 1.01x (4.57 -> 4.51 ms), still 1.56x slower than blood-native |

_Separated structural noise: 18 `tky-wasm-jspi` rows (28.29–373.32 ms, 1.66x–19.12x; Node.js 26.09–46.76 ms startup floor) and 150 Wasm `size_*` findings (see `results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers`)._

## Inconclusive / High-Variance

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-core | w2_adt_memory | `tky-wasm-cm` | runtime | 14.91 -> 16.98 ms (0.88x, +13.88%, p=0.31) |
| suite-core | w2_adt_memory__dev | `tky-native` | runtime | 12.05 -> 13.34 ms (0.90x, +10.71%, p=0.33) |
| suite-core | w4_effect_handlers | `tky-native` | runtime | 1.17 -> 1.29 ms (0.91x, +10.26%, p=0.10) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | runtime | 30.60 -> 33.21 ms (0.92x, +8.53%, p=0.15) |
| suite-parallel | parallel_map_chunked | `tky-native` | runtime | 2.73 -> 2.92 ms (0.93x, +6.96%, p=0.21) |
| suite-mono | mono_aos_struct_scan | `tky-native` | runtime | 9.29 -> 9.82 ms (0.95x, +5.71%, p=0.15) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | runtime | 26.88 -> 28.29 ms (0.95x, +5.25%, p=0.10) |
| suite-core | w2_adt_memory | `tky-native` | runtime | 11.48 -> 12.02 ms (0.96x, +4.70%, p=0.42) |
| suite-parallel | fiber_spawn_join | `tky-native` | runtime | 3.20 -> 3.35 ms (0.96x, +4.69%, p=0.69) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | runtime | 12.31 -> 12.81 ms (0.96x, +4.06%, p=0.10) |
| suite-core | w5_simd_math | `tky-native` | runtime | 3.70 -> 3.83 ms (0.97x, +3.51%, p=0.24) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | runtime | 42.45 -> 43.90 ms (0.97x, +3.42%, p=0.84) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | runtime | 4.97 -> 5.13 ms (0.97x, +3.22%, p=0.69) |

## Per-Workload Detailed Diff

| Suite | Workload | Target | Runtime `prev -> curr` | Verdict | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | Peak RSS Δ | Binary & Wasm Size Δ | Compile Time Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| suite-core | w1_pure_cpu | `tky-native` | 100.05 -> 95.27 ms (1.05x, -4.78%) | improvement (mwu-exact p=0.01) | 0.74x -> 0.71x | 1.22x -> 1.16x | 0.80x -> 0.76x | 1.22x -> 1.16x | 0.38x -> 0.36x | 2328.00 -> 2384.00 KiB (+56.00, +2.41%) | raw 88,080 -> 88,400 B (+320, +0.36%)<br>strip 88,064 -> 88,384 B (+320, +0.36%) | 725.08 -> 698.38 ms (-26.70, -3.68%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 129.25 -> 126.26 ms (1.02x, -2.31%) | within_noise (mwu-exact p=0.01) | - | 0.97x -> 0.96x | 0.87x -> 0.85x | - -> 1.36x | - | 21556.00 -> 21692.00 KiB (+136.00, +0.63%) | raw 85,203 -> 88,469 B (+3,266, +3.83%)<br>zst 26,694 -> 27,394 B (+700, +2.62%)<br>gz 29,362 -> 30,317 B (+955, +3.25%)<br>br 25,079 -> 25,673 B (+594, +2.37%) | 591.29 -> 560.63 ms (-30.66, -5.19%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 155.33 -> 154.40 ms (1.01x, -0.60%) | within_noise (mwu-exact p=0.84) | - | 1.17x -> 1.17x | 1.04x -> 1.04x | - -> 1.66x | - | 65352.00 -> 65848.00 KiB (+496.00, +0.76%) | raw 61,323 -> 61,487 B (+164, +0.27%)<br>zst 21,267 -> 21,095 B (-172, -0.81%)<br>gz 23,396 -> 23,268 B (-128, -0.55%)<br>br 20,014 -> 19,890 B (-124, -0.62%) | 560.99 -> 535.29 ms (-25.70, -4.58%) |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 132.98 -> 132.18 ms (1.01x, -0.60%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 18868.00 -> 18960.00 KiB (+92.00, +0.49%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 682.40 -> 669.27 ms (-13.13, -1.92%) |
| suite-core | w1_pure_cpu | `blood-wasm` | 148.91 -> 148.28 ms (1.00x, -0.42%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 19820.00 -> 19624.00 KiB (-196.00, -0.99%) | raw 20,548 -> 20,548 B (0, 0.00%)<br>zst 8,277 -> 8,277 B (0, 0.00%)<br>gz 9,082 -> 9,082 B (0, 0.00%)<br>br 7,644 -> 7,644 B (0, 0.00%) | 3314.08 -> 3371.31 ms (+57.23, +1.73%) |
| suite-core | w1_pure_cpu | `rust-native` | 82.34 -> 81.93 ms (1.01x, -0.50%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 2264.00 -> 2228.00 KiB (-36.00, -1.59%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 10.87 -> 10.89 ms (+0.02, +0.18%) |
| suite-core | w1_pure_cpu | `go-native` | 135.58 -> 133.85 ms (1.01x, -1.28%) | within_noise (mwu-exact p=0.10) | - | - | - | - | - | 2136.00 -> 2136.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.41 -> 41.02 ms (+2.61, +6.80%) |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.91 -> 81.89 ms (1.00x, -0.02%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 2164.00 -> 2168.00 KiB (+4.00, +0.18%) | raw 320,848 -> 320,896 B (+48, +0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1139.27 -> 1140.74 ms (+1.47, +0.13%) |
| suite-core | w1_pure_cpu | `blood-native` | 124.81 -> 125.54 ms (0.99x, +0.58%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 1884.00 -> 1932.00 KiB (+48.00, +2.55%) | raw 151,136 -> 151,136 B (0, 0.00%)<br>strip 151,128 -> 151,128 B (0, 0.00%) | 720.96 -> 711.35 ms (-9.61, -1.33%) |
| suite-core | w1_pure_cpu | `js-node` | 265.13 -> 265.26 ms (1.00x, +0.05%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 67460.00 -> 67220.00 KiB (-240.00, -0.36%) | - | - |
| suite-core | w2_adt_memory | `tky-native` | 11.48 -> 12.02 ms (0.96x, +4.70%) | inconclusive (mwu-exact p=0.42) | 1.32x -> 1.28x | 0.73x -> 0.76x | 0.95x -> 1.06x | 1.11x -> 1.04x | 0.19x -> 0.19x | 20956.00 -> 20988.00 KiB (+32.00, +0.15%) | raw 88,080 -> 88,400 B (+320, +0.36%)<br>strip 88,064 -> 88,384 B (+320, +0.36%) | 725.08 -> 698.38 ms (-26.70, -3.68%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 14.91 -> 16.98 ms (0.88x, +13.88%) | inconclusive (mwu-exact p=0.31) | - | 0.99x -> 1.15x | 0.98x -> 1.09x | - -> 1.19x | - | 40308.00 -> 39968.00 KiB (-340.00, -0.84%) | raw 85,203 -> 88,469 B (+3,266, +3.83%)<br>zst 26,694 -> 27,394 B (+700, +2.62%)<br>gz 29,362 -> 30,317 B (+955, +3.25%)<br>br 25,079 -> 25,673 B (+594, +2.37%) | 591.29 -> 560.63 ms (-30.66, -5.19%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 42.74 -> 42.68 ms (1.00x, -0.14%) | within_noise (mwu-exact p=0.69) | - | 2.84x -> 2.90x | 2.82x -> 2.73x | - -> 2.98x | - | 84620.00 -> 85080.00 KiB (+460.00, +0.54%) | raw 61,323 -> 61,487 B (+164, +0.27%)<br>zst 21,267 -> 21,095 B (-172, -0.81%)<br>gz 23,396 -> 23,268 B (-128, -0.55%)<br>br 20,014 -> 19,890 B (-124, -0.62%) | 560.99 -> 535.29 ms (-25.70, -4.58%) |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 15.06 -> 14.71 ms (1.02x, -2.32%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 37336.00 -> 37016.00 KiB (-320.00, -0.86%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 682.40 -> 669.27 ms (-13.13, -1.92%) |
| suite-core | w2_adt_memory | `blood-wasm` | 15.16 -> 15.61 ms (0.97x, +2.97%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 31776.00 -> 31664.00 KiB (-112.00, -0.35%) | raw 21,694 -> 21,694 B (0, 0.00%)<br>zst 8,718 -> 8,718 B (0, 0.00%)<br>gz 9,593 -> 9,593 B (0, 0.00%)<br>br 8,009 -> 8,009 B (0, 0.00%) | 141.59 -> 142.83 ms (+1.24, +0.88%) |
| suite-core | w2_adt_memory | `rust-native` | 10.35 -> 11.58 ms (0.89x, +11.88%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 14496.00 -> 14484.00 KiB (-12.00, -0.08%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 10.87 -> 10.89 ms (+0.02, +0.18%) |
| suite-core | w2_adt_memory | `go-native` | 8.71 -> 9.41 ms (0.93x, +8.04%) | inconclusive (mwu-exact p=0.11) | - | - | - | - | - | 12632.00 -> 12632.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.41 -> 41.02 ms (+2.61, +6.80%) |
| suite-core | w2_adt_memory | `moonbit-native` | 15.74 -> 15.74 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 20616.00 -> 20696.00 KiB (+80.00, +0.39%) | raw 320,848 -> 320,896 B (+48, +0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1139.27 -> 1140.74 ms (+1.47, +0.13%) |
| suite-core | w2_adt_memory | `blood-native` | 12.03 -> 11.39 ms (1.06x, -5.32%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 14424.00 -> 14424.00 KiB (0.00, 0.00%) | raw 151,136 -> 151,136 B (0, 0.00%)<br>strip 151,128 -> 151,128 B (0, 0.00%) | 720.96 -> 711.35 ms (-9.61, -1.33%) |
| suite-core | w2_adt_memory | `js-node` | 61.48 -> 61.98 ms (0.99x, +0.81%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 106592.00 -> 107424.00 KiB (+832.00, +0.78%) | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 7.85 -> 7.66 ms (1.02x, -2.42%) | within_noise (mwu-exact p=0.15) | 0.96x -> 0.93x | 1.04x -> 1.03x | 1.15x -> 1.06x | 1.05x -> 0.98x | 0.14x -> 0.14x | 10000.00 -> 10028.00 KiB (+28.00, +0.28%) | raw 88,080 -> 88,400 B (+320, +0.36%)<br>strip 88,064 -> 88,384 B (+320, +0.36%) | 725.08 -> 698.38 ms (-26.70, -3.68%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 10.50 -> 10.29 ms (1.02x, -2.00%) | within_noise (mwu-exact p=1.00) | - | 0.91x -> 0.94x | 0.75x -> 0.75x | - -> 0.95x | - | 29268.00 -> 29472.00 KiB (+204.00, +0.70%) | raw 85,203 -> 88,469 B (+3,266, +3.83%)<br>zst 26,694 -> 27,394 B (+700, +2.62%)<br>gz 29,362 -> 30,317 B (+955, +3.25%)<br>br 25,079 -> 25,673 B (+594, +2.37%) | 591.29 -> 560.63 ms (-30.66, -5.19%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 35.49 -> 35.94 ms (0.99x, +1.27%) | within_noise (mwu-exact p=0.55) | - | 3.08x -> 3.29x | 2.55x -> 2.61x | - -> 3.30x | - | 72768.00 -> 73384.00 KiB (+616.00, +0.85%) | raw 61,323 -> 61,487 B (+164, +0.27%)<br>zst 21,267 -> 21,095 B (-172, -0.81%)<br>gz 23,396 -> 23,268 B (-128, -0.55%)<br>br 20,014 -> 19,890 B (-124, -0.62%) | 560.99 -> 535.29 ms (-25.70, -4.58%) |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 11.53 -> 10.92 ms (1.06x, -5.29%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 26216.00 -> 26076.00 KiB (-140.00, -0.53%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 682.40 -> 669.27 ms (-13.13, -1.92%) |
| suite-core | w3_buffer_scan | `blood-wasm` | 13.93 -> 13.75 ms (1.01x, -1.29%) | within_noise (mwu-exact p=0.33) | - | - | - | - | - | 27156.00 -> 26524.00 KiB (-632.00, -2.33%) | raw 21,282 -> 21,282 B (0, 0.00%)<br>zst 8,628 -> 8,628 B (0, 0.00%)<br>gz 9,467 -> 9,467 B (0, 0.00%)<br>br 8,005 -> 8,005 B (0, 0.00%) | 141.94 -> 137.99 ms (-3.95, -2.78%) |
| suite-core | w3_buffer_scan | `rust-native` | 7.45 -> 7.78 ms (0.96x, +4.43%) | inconclusive (mwu-exact p=0.29) | - | - | - | - | - | 9860.00 -> 9836.00 KiB (-24.00, -0.24%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 10.87 -> 10.89 ms (+0.02, +0.18%) |
| suite-core | w3_buffer_scan | `go-native` | 8.17 -> 8.24 ms (0.99x, +0.86%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 10200.00 -> 10328.00 KiB (+128.00, +1.25%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.41 -> 41.02 ms (+2.61, +6.80%) |
| suite-core | w3_buffer_scan | `moonbit-native` | 7.56 -> 7.43 ms (1.02x, -1.72%) | within_noise (mwu-exact p=0.28) | - | - | - | - | - | 9696.00 -> 9792.00 KiB (+96.00, +0.99%) | raw 320,848 -> 320,896 B (+48, +0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1139.27 -> 1140.74 ms (+1.47, +0.13%) |
| suite-core | w3_buffer_scan | `blood-native` | 6.85 -> 7.24 ms (0.95x, +5.69%) | inconclusive (mwu-exact p=0.89) | - | - | - | - | - | 9680.00 -> 9688.00 KiB (+8.00, +0.08%) | raw 151,136 -> 151,136 B (0, 0.00%)<br>strip 151,128 -> 151,128 B (0, 0.00%) | 720.96 -> 711.35 ms (-9.61, -1.33%) |
| suite-core | w3_buffer_scan | `js-node` | 55.58 -> 54.88 ms (1.01x, -1.26%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 75848.00 -> 76344.00 KiB (+496.00, +0.65%) | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 1.17 -> 1.29 ms (0.91x, +10.26%) | inconclusive (mwu-exact p=0.10) | 0.82x -> 0.84x | 1.04x -> 1.02x | 1.05x -> 0.99x | 0.97x -> 0.93x | 0.04x -> 0.05x | 2448.00 -> 2488.00 KiB (+40.00, +1.63%) | raw 88,080 -> 88,400 B (+320, +0.36%)<br>strip 88,064 -> 88,384 B (+320, +0.36%) | 725.08 -> 698.38 ms (-26.70, -3.68%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 3.34 -> 3.42 ms (0.98x, +2.40%) | within_noise (mwu-exact p=0.58) | - | 1.11x -> 1.23x | 1.21x -> 1.28x | - -> 0.90x | - | 21600.00 -> 21668.00 KiB (+68.00, +0.31%) | raw 85,203 -> 88,469 B (+3,266, +3.83%)<br>zst 26,694 -> 27,394 B (+700, +2.62%)<br>gz 29,362 -> 30,317 B (+955, +3.25%)<br>br 25,079 -> 25,673 B (+594, +2.37%) | 591.29 -> 560.63 ms (-30.66, -5.19%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 26.88 -> 28.29 ms (0.95x, +5.25%) | inconclusive (mwu-exact p=0.10) | - | 8.96x -> 10.18x | 9.74x -> 10.56x | - -> 7.41x | - | 63632.00 -> 64272.00 KiB (+640.00, +1.01%) | raw 61,323 -> 61,487 B (+164, +0.27%)<br>zst 21,267 -> 21,095 B (-172, -0.81%)<br>gz 23,396 -> 23,268 B (-128, -0.55%)<br>br 20,014 -> 19,890 B (-124, -0.62%) | 560.99 -> 535.29 ms (-25.70, -4.58%) |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 3.00 -> 2.78 ms (1.08x, -7.33%) | inconclusive (mwu-exact p=0.69) | - | - | - | - | - | 19136.00 -> 19116.00 KiB (-20.00, -0.10%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 682.40 -> 669.27 ms (-13.13, -1.92%) |
| suite-core | w4_effect_handlers | `blood-wasm` | 2.76 -> 2.68 ms (1.03x, -2.90%) | within_noise (mwu-exact p=0.90) | - | - | - | - | - | 19948.00 -> 19836.00 KiB (-112.00, -0.56%) | raw 20,637 -> 20,637 B (0, 0.00%)<br>zst 8,259 -> 8,259 B (0, 0.00%)<br>gz 9,074 -> 9,074 B (0, 0.00%)<br>br 7,623 -> 7,623 B (0, 0.00%) | 113.95 -> 111.33 ms (-2.62, -2.30%) |
| suite-core | w4_effect_handlers | `rust-native` | 1.21 -> 1.38 ms (0.88x, +14.05%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2276.00 -> 2216.00 KiB (-60.00, -2.64%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 10.87 -> 10.89 ms (+0.02, +0.18%) |
| suite-core | w4_effect_handlers | `go-native` | 1.42 -> 1.54 ms (0.92x, +8.45%) | inconclusive (mwu-exact p=0.13) | - | - | - | - | - | 2136.00 -> 2136.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.41 -> 41.02 ms (+2.61, +6.80%) |
| suite-core | w4_effect_handlers | `moonbit-native` | 1.12 -> 1.27 ms (0.88x, +13.39%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2180.00 -> 2184.00 KiB (+4.00, +0.18%) | raw 320,848 -> 320,896 B (+48, +0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1139.27 -> 1140.74 ms (+1.47, +0.13%) |
| suite-core | w4_effect_handlers | `blood-native` | 1.11 -> 1.30 ms (0.85x, +17.12%) | inconclusive (mwu-exact p=0.20) | - | - | - | - | - | 1936.00 -> 1880.00 KiB (-56.00, -2.89%) | raw 151,136 -> 151,136 B (0, 0.00%)<br>strip 151,128 -> 151,128 B (0, 0.00%) | 720.96 -> 711.35 ms (-9.61, -1.33%) |
| suite-core | w4_effect_handlers | `js-node` | 28.51 -> 28.47 ms (1.00x, -0.14%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 61376.00 -> 60856.00 KiB (-520.00, -0.85%) | - | - |
| suite-core | w5_simd_math | `tky-native` | 3.70 -> 3.83 ms (0.97x, +3.51%) | inconclusive (mwu-exact p=0.24) | 0.94x -> 0.94x | 1.05x -> 1.04x | 1.28x -> 1.26x | 0.93x -> 0.96x | 0.09x -> 0.10x | 2348.00 -> 2360.00 KiB (+12.00, +0.51%) | raw 88,080 -> 88,400 B (+320, +0.36%)<br>strip 88,064 -> 88,384 B (+320, +0.36%) | 725.08 -> 698.38 ms (-26.70, -3.68%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | 6.77 -> 6.77 ms (1.00x, 0.00%) | unchanged (exact) | - | 1.13x -> 1.19x | 1.17x -> 1.22x | - -> 1.02x | - | 21244.00 -> 21768.00 KiB (+524.00, +2.47%) | raw 85,203 -> 88,469 B (+3,266, +3.83%)<br>zst 26,694 -> 27,394 B (+700, +2.62%)<br>gz 29,362 -> 30,317 B (+955, +3.25%)<br>br 25,079 -> 25,673 B (+594, +2.37%) | 591.29 -> 560.63 ms (-30.66, -5.19%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 30.60 -> 33.21 ms (0.92x, +8.53%) | inconclusive (mwu-exact p=0.15) | - | 5.09x -> 5.83x | 5.28x -> 5.99x | - -> 5.00x | - | 64784.00 -> 65332.00 KiB (+548.00, +0.85%) | raw 61,323 -> 61,487 B (+164, +0.27%)<br>zst 21,267 -> 21,095 B (-172, -0.81%)<br>gz 23,396 -> 23,268 B (-128, -0.55%)<br>br 20,014 -> 19,890 B (-124, -0.62%) | 560.99 -> 535.29 ms (-25.70, -4.58%) |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 6.01 -> 5.70 ms (1.05x, -5.16%) | inconclusive (mwu-exact p=0.69) | - | - | - | - | - | 19108.00 -> 19040.00 KiB (-68.00, -0.36%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 682.40 -> 669.27 ms (-13.13, -1.92%) |
| suite-core | w5_simd_math | `blood-wasm` | 5.79 -> 5.54 ms (1.05x, -4.32%) | inconclusive (mwu-exact p=0.89) | - | - | - | - | - | 19968.00 -> 19812.00 KiB (-156.00, -0.78%) | raw 20,575 -> 20,575 B (0, 0.00%)<br>zst 8,319 -> 8,319 B (0, 0.00%)<br>gz 9,134 -> 9,134 B (0, 0.00%)<br>br 7,684 -> 7,684 B (0, 0.00%) | 135.09 -> 133.89 ms (-1.20, -0.89%) |
| suite-core | w5_simd_math | `rust-native` | 4.00 -> 4.00 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 2196.00 -> 2220.00 KiB (+24.00, +1.09%) | raw 444,840 -> 444,280 B (-560, -0.13%)<br>strip 347,072 -> 346,512 B (-560, -0.16%) | 10.87 -> 10.89 ms (+0.02, +0.18%) |
| suite-core | w5_simd_math | `go-native` | 3.92 -> 4.06 ms (0.97x, +3.57%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 2136.00 -> 2136.00 KiB (0.00, 0.00%) | raw 2,378,747 -> 2,378,819 B (+72, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 38.41 -> 41.02 ms (+2.61, +6.80%) |
| suite-core | w5_simd_math | `moonbit-native` | 3.54 -> 3.68 ms (0.96x, +3.95%) | inconclusive (mwu-exact p=0.14) | - | - | - | - | - | 2152.00 -> 2184.00 KiB (+32.00, +1.49%) | raw 320,848 -> 320,896 B (+48, +0.01%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1139.27 -> 1140.74 ms (+1.47, +0.13%) |
| suite-core | w5_simd_math | `blood-native` | 2.89 -> 3.03 ms (0.95x, +4.84%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 1936.00 -> 1880.00 KiB (-56.00, -2.89%) | raw 151,136 -> 151,136 B (0, 0.00%)<br>strip 151,128 -> 151,128 B (0, 0.00%) | 720.96 -> 711.35 ms (-9.61, -1.33%) |
| suite-core | w5_simd_math | `js-node` | 39.87 -> 39.91 ms (1.00x, +0.10%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 69124.00 -> 69544.00 KiB (+420.00, +0.61%) | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 140.62 -> 143.47 ms (0.98x, +2.03%) | within_noise (mwu-exact p=0.03) | 0.94x -> 0.97x | 1.08x -> 1.10x | 0.91x -> 0.92x | 0.90x -> 0.92x | - | 2332.00 -> 2384.00 KiB (+52.00, +2.23%) | raw 97,320 -> 104,248 B (+6,928, +7.12%)<br>strip 90,224 -> 97,264 B (+7,040, +7.80%) | 503.71 -> 472.82 ms (-30.89, -6.13%) |
| suite-core | w1_pure_cpu__dev | `rust-native` | 156.15 -> 155.79 ms (1.00x, -0.23%) | within_noise (mwu-exact p=0.14) | - | - | - | - | - | 2160.00 -> 2320.00 KiB (+160.00, +7.41%) | raw 4,739,288 -> 4,738,736 B (-552, -0.01%)<br>strip 389,352 -> 388,776 B (-576, -0.15%) | 10.58 -> 10.48 ms (-0.10, -0.95%) |
| suite-core | w1_pure_cpu__dev | `go-native` | 149.03 -> 147.40 ms (1.01x, -1.09%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 2264.00 -> 2264.00 KiB (0.00, 0.00%) | raw 2,323,958 -> 2,323,846 B (-112, 0.00%)<br>strip 1,601,592 -> 1,601,720 B (+128, +0.01%) | 50.00 -> 53.27 ms (+3.27, +6.54%) |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 130.78 -> 130.59 ms (1.00x, -0.15%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 2292.00 -> 2416.00 KiB (+124.00, +5.41%) | raw 865,800 -> 865,952 B (+152, +0.02%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 829.90 -> 830.26 ms (+0.36, +0.04%) |
| suite-core | w1_pure_cpu__dev | `blood-native` | 154.92 -> 155.84 ms (0.99x, +0.59%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 2112.00 -> 2224.00 KiB (+112.00, +5.30%) | raw 406,720 -> 406,720 B (0, 0.00%)<br>strip 321,744 -> 321,744 B (0, 0.00%) | 154.18 -> 152.63 ms (-1.55, -1.01%) |
| suite-core | w2_adt_memory__dev | `tky-native` | 12.05 -> 13.34 ms (0.90x, +10.71%) | inconclusive (mwu-exact p=0.33) | 0.84x -> 0.93x | 0.71x -> 0.70x | 0.89x -> 0.89x | 0.68x -> 0.71x | - | 21008.00 -> 20996.00 KiB (-12.00, -0.06%) | raw 97,320 -> 104,248 B (+6,928, +7.12%)<br>strip 90,224 -> 97,264 B (+7,040, +7.80%) | 503.71 -> 472.82 ms (-30.89, -6.13%) |
| suite-core | w2_adt_memory__dev | `rust-native` | 17.84 -> 18.88 ms (0.94x, +5.83%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 14640.00 -> 14624.00 KiB (-16.00, -0.11%) | raw 4,739,288 -> 4,738,736 B (-552, -0.01%)<br>strip 389,352 -> 388,776 B (-576, -0.15%) | 10.93 -> 11.19 ms (+0.26, +2.38%) |
| suite-core | w2_adt_memory__dev | `go-native` | 14.29 -> 14.37 ms (0.99x, +0.56%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 12768.00 -> 12760.00 KiB (-8.00, -0.06%) | raw 2,323,958 -> 2,323,846 B (-112, 0.00%)<br>strip 1,601,592 -> 1,601,720 B (+128, +0.01%) | 14.91 -> 18.20 ms (+3.29, +22.07%) |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 16.96 -> 18.98 ms (0.89x, +11.91%) | inconclusive (mwu-exact p=0.09) | - | - | - | - | - | 20784.00 -> 20788.00 KiB (+4.00, +0.02%) | raw 865,800 -> 865,952 B (+152, +0.02%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 41.05 -> 41.69 ms (+0.64, +1.56%) |
| suite-core | w2_adt_memory__dev | `blood-native` | 13.57 -> 14.92 ms (0.91x, +9.95%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 14644.00 -> 14588.00 KiB (-56.00, -0.38%) | raw 406,720 -> 406,720 B (0, 0.00%)<br>strip 321,744 -> 321,744 B (0, 0.00%) | 16.90 -> 16.69 ms (-0.21, -1.24%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | 9.29 -> 9.82 ms (0.95x, +5.71%) | inconclusive (mwu-exact p=0.15) | 1.02x -> 1.06x | 0.40x -> 0.42x | 1.39x -> 1.39x | 1.14x -> 1.18x | 0.06x -> 0.07x | 9580.00 -> 9504.00 KiB (-76.00, -0.79%) | raw 94,952 -> 86,312 B (-8,640, -9.10%)<br>strip 94,936 -> 86,296 B (-8,640, -9.10%) | 568.50 -> 489.67 ms (-78.83, -13.87%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 11.00 -> 10.95 ms (1.00x, -0.45%) | within_noise (mwu-exact p=1.00) | - | 0.25x -> 0.25x | 0.85x -> 0.83x | - -> 0.88x | - | 29004.00 -> 29328.00 KiB (+324.00, +1.12%) | raw 90,754 -> 85,736 B (-5,018, -5.53%)<br>zst 28,291 -> 26,787 B (-1,504, -5.32%)<br>gz 31,348 -> 29,643 B (-1,705, -5.44%)<br>br 26,500 -> 25,053 B (-1,447, -5.46%) | 437.70 -> 368.60 ms (-69.10, -15.79%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 46.11 -> 44.82 ms (1.03x, -2.80%) | within_noise (mwu-exact p=0.55) | - | 1.04x -> 1.02x | 3.55x -> 3.40x | - -> 3.61x | - | 73536.00 -> 73944.00 KiB (+408.00, +0.55%) | raw 71,517 -> 67,301 B (-4,216, -5.90%)<br>zst 23,813 -> 22,205 B (-1,608, -6.75%)<br>gz 26,433 -> 24,690 B (-1,743, -6.59%)<br>br 22,451 -> 20,802 B (-1,649, -7.34%) | 390.12 -> 334.91 ms (-55.21, -14.15%) |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 44.32 -> 43.87 ms (1.01x, -1.02%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 84048.00 -> 83792.00 KiB (-256.00, -0.30%) | raw 9,029 -> 8,015 B (-1,014, -11.23%)<br>zst 3,992 -> 3,529 B (-463, -11.60%)<br>gz 4,198 -> 3,694 B (-504, -12.01%)<br>br 3,827 -> 3,377 B (-450, -11.76%) | 714.09 -> 679.97 ms (-34.12, -4.78%) |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 12.98 -> 13.20 ms (0.98x, +1.69%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 26976.00 -> 27156.00 KiB (+180.00, +0.67%) | raw 22,162 -> 22,162 B (0, 0.00%)<br>zst 9,021 -> 9,021 B (0, 0.00%)<br>gz 9,894 -> 9,894 B (0, 0.00%)<br>br 8,403 -> 8,403 B (0, 0.00%) | 133.18 -> 133.13 ms (-0.05, -0.04%) |
| suite-mono | mono_aos_struct_scan | `rust-native` | 8.13 -> 8.35 ms (0.97x, +2.71%) | within_noise (mwu-exact p=0.38) | - | - | - | - | - | 9848.00 -> 9872.00 KiB (+24.00, +0.24%) | raw 447,840 -> 443,424 B (-4,416, -0.99%)<br>strip 351,424 -> 347,360 B (-4,064, -1.16%) | 11.05 -> 10.83 ms (-0.22, -1.99%) |
| suite-mono | mono_aos_struct_scan | `go-native` | 9.13 -> 9.28 ms (0.98x, +1.64%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 10324.00 -> 10320.00 KiB (-4.00, -0.04%) | raw 2,375,067 -> 2,368,443 B (-6,624, -0.28%)<br>strip 1,532,064 -> 1,527,968 B (-4,096, -0.27%) | 38.97 -> 42.78 ms (+3.81, +9.78%) |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 23.18 -> 23.42 ms (0.99x, +1.04%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 15572.00 -> 15548.00 KiB (-24.00, -0.15%) | raw 324,136 -> 319,696 B (-4,440, -1.37%)<br>strip 191,088 -> 186,960 B (-4,128, -2.16%) | 1186.23 -> 1168.35 ms (-17.88, -1.51%) |
| suite-mono | mono_aos_struct_scan | `blood-native` | 6.69 -> 7.04 ms (0.95x, +5.23%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 9700.00 -> 9748.00 KiB (+48.00, +0.49%) | raw 160,488 -> 154,768 B (-5,720, -3.56%)<br>strip 160,480 -> 154,760 B (-5,720, -3.56%) | 606.06 -> 596.04 ms (-10.02, -1.65%) |
| suite-mono | mono_aos_struct_scan | `js-node` | 147.42 -> 142.65 ms (1.03x, -3.24%) | inconclusive (mwu-exact p=0.69) | - | - | - | - | - | 278988.00 -> 254976.00 KiB (-24012.00, -8.61%) | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 12.31 -> 12.81 ms (0.96x, +4.06%) | inconclusive (mwu-exact p=0.10) | 0.83x -> 0.86x | 0.87x -> 0.93x | 1.18x -> 1.24x | 0.88x -> 0.91x | 0.16x -> 0.16x | 9600.00 -> 9524.00 KiB (-76.00, -0.79%) | raw 94,952 -> 86,312 B (-8,640, -9.10%)<br>strip 94,936 -> 86,296 B (-8,640, -9.10%) | 568.50 -> 489.67 ms (-78.83, -13.87%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 15.66 -> 15.62 ms (1.00x, -0.26%) | within_noise (mwu-exact p=1.00) | - | 0.66x -> 0.68x | 1.06x -> 1.05x | - -> 0.82x | - | 31464.00 -> 31088.00 KiB (-376.00, -1.20%) | raw 90,754 -> 85,736 B (-5,018, -5.53%)<br>zst 28,291 -> 26,787 B (-1,504, -5.32%)<br>gz 31,348 -> 29,643 B (-1,705, -5.44%)<br>br 26,500 -> 25,053 B (-1,447, -5.46%) | 437.70 -> 368.60 ms (-69.10, -15.79%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 42.45 -> 43.90 ms (0.97x, +3.42%) | inconclusive (mwu-exact p=0.84) | - | 1.79x -> 1.90x | 2.87x -> 2.95x | - -> 2.31x | - | 75996.00 -> 77540.00 KiB (+1544.00, +2.03%) | raw 71,517 -> 67,301 B (-4,216, -5.90%)<br>zst 23,813 -> 22,205 B (-1,608, -6.75%)<br>gz 26,433 -> 24,690 B (-1,743, -6.59%)<br>br 22,451 -> 20,802 B (-1,649, -7.34%) | 390.12 -> 334.91 ms (-55.21, -14.15%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 23.73 -> 23.08 ms (1.03x, -2.74%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 28320.00 -> 28124.00 KiB (-196.00, -0.69%) | raw 9,029 -> 8,015 B (-1,014, -11.23%)<br>zst 3,992 -> 3,529 B (-463, -11.60%)<br>gz 4,198 -> 3,694 B (-504, -12.01%)<br>br 3,827 -> 3,377 B (-450, -11.76%) | 714.09 -> 679.97 ms (-34.12, -4.78%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 14.79 -> 14.89 ms (0.99x, +0.68%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 27064.00 -> 27172.00 KiB (+108.00, +0.40%) | raw 25,734 -> 25,734 B (0, 0.00%)<br>zst 9,427 -> 9,427 B (0, 0.00%)<br>gz 10,434 -> 10,434 B (0, 0.00%)<br>br 8,749 -> 8,749 B (0, 0.00%) | 129.46 -> 130.80 ms (+1.34, +1.04%) |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 13.96 -> 14.12 ms (0.99x, +1.15%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 11816.00 -> 11808.00 KiB (-8.00, -0.07%) | raw 447,840 -> 443,424 B (-4,416, -0.99%)<br>strip 351,424 -> 347,360 B (-4,064, -1.16%) | 11.05 -> 10.83 ms (-0.22, -1.99%) |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 14.85 -> 14.86 ms (1.00x, +0.07%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 12244.00 -> 12368.00 KiB (+124.00, +1.01%) | raw 2,375,067 -> 2,368,443 B (-6,624, -0.28%)<br>strip 1,532,064 -> 1,527,968 B (-4,096, -0.27%) | 38.97 -> 42.78 ms (+3.81, +9.78%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 14.07 -> 13.71 ms (1.03x, -2.56%) | within_noise (mwu-exact p=0.04) | - | - | - | - | - | 9776.00 -> 9804.00 KiB (+28.00, +0.29%) | raw 324,136 -> 319,696 B (-4,440, -1.37%)<br>strip 191,088 -> 186,960 B (-4,128, -2.16%) | 1186.23 -> 1168.35 ms (-17.88, -1.51%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 10.43 -> 10.31 ms (1.01x, -1.15%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 9700.00 -> 9816.00 KiB (+116.00, +1.20%) | raw 160,488 -> 154,768 B (-5,720, -3.56%)<br>strip 160,480 -> 154,760 B (-5,720, -3.56%) | 606.06 -> 596.04 ms (-10.02, -1.65%) |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | 78.93 -> 78.21 ms (1.01x, -0.91%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 78396.00 -> 78824.00 KiB (+428.00, +0.55%) | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 4.97 -> 5.13 ms (0.97x, +3.22%) | inconclusive (mwu-exact p=0.69) | 0.96x -> 0.91x | 0.54x -> 0.55x | 1.08x -> 1.12x | 0.97x -> 0.94x | 0.07x -> 0.07x | 8984.00 -> 8944.00 KiB (-40.00, -0.45%) | raw 94,952 -> 86,312 B (-8,640, -9.10%)<br>strip 94,936 -> 86,296 B (-8,640, -9.10%) | 568.50 -> 489.67 ms (-78.83, -13.87%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 7.96 -> 8.18 ms (0.97x, +2.76%) | within_noise (mwu-exact p=0.84) | - | 0.40x -> 0.45x | 1.01x -> 1.02x | - -> 1.06x | - | 30968.00 -> 30628.00 KiB (-340.00, -1.10%) | raw 90,754 -> 85,736 B (-5,018, -5.53%)<br>zst 28,291 -> 26,787 B (-1,504, -5.32%)<br>gz 31,348 -> 29,643 B (-1,705, -5.44%)<br>br 26,500 -> 25,053 B (-1,447, -5.46%) | 437.70 -> 368.60 ms (-69.10, -15.79%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 33.97 -> 33.38 ms (1.02x, -1.74%) | within_noise (mwu-exact p=1.00) | - | 1.72x -> 1.83x | 4.33x -> 4.15x | - -> 4.34x | - | 75572.00 -> 75900.00 KiB (+328.00, +0.43%) | raw 71,517 -> 67,301 B (-4,216, -5.90%)<br>zst 23,813 -> 22,205 B (-1,608, -6.75%)<br>gz 26,433 -> 24,690 B (-1,743, -6.59%)<br>br 22,451 -> 20,802 B (-1,649, -7.34%) | 390.12 -> 334.91 ms (-55.21, -14.15%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 19.71 -> 18.20 ms (1.08x, -7.66%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 34128.00 -> 34108.00 KiB (-20.00, -0.06%) | raw 9,029 -> 8,015 B (-1,014, -11.23%)<br>zst 3,992 -> 3,529 B (-463, -11.60%)<br>gz 4,198 -> 3,694 B (-504, -12.01%)<br>br 3,827 -> 3,377 B (-450, -11.76%) | 714.09 -> 679.97 ms (-34.12, -4.78%) |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 7.85 -> 8.04 ms (0.98x, +2.42%) | within_noise (mwu-exact p=0.34) | - | - | - | - | - | 27272.00 -> 27132.00 KiB (-140.00, -0.51%) | raw 22,646 -> 22,646 B (0, 0.00%)<br>zst 9,129 -> 9,129 B (0, 0.00%)<br>gz 10,043 -> 10,043 B (0, 0.00%)<br>br 8,449 -> 8,449 B (0, 0.00%) | 164.37 -> 163.20 ms (-1.17, -0.71%) |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 5.13 -> 5.43 ms (0.94x, +5.85%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 13992.00 -> 13956.00 KiB (-36.00, -0.26%) | raw 447,840 -> 443,424 B (-4,416, -0.99%)<br>strip 351,424 -> 347,360 B (-4,064, -1.16%) | 11.05 -> 10.83 ms (-0.22, -1.99%) |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 5.16 -> 5.62 ms (0.92x, +8.91%) | regression (mwu-exact p=0.04) | - | - | - | - | - | 14676.00 -> 14672.00 KiB (-4.00, -0.03%) | raw 2,375,067 -> 2,368,443 B (-6,624, -0.28%)<br>strip 1,532,064 -> 1,527,968 B (-4,096, -0.27%) | 38.97 -> 42.78 ms (+3.81, +9.78%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 9.17 -> 9.36 ms (0.98x, +2.07%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 17492.00 -> 17504.00 KiB (+12.00, +0.07%) | raw 324,136 -> 319,696 B (-4,440, -1.37%)<br>strip 191,088 -> 186,960 B (-4,128, -2.16%) | 1186.23 -> 1168.35 ms (-17.88, -1.51%) |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 4.61 -> 4.57 ms (1.01x, -0.87%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 9752.00 -> 9816.00 KiB (+64.00, +0.66%) | raw 160,488 -> 154,768 B (-5,720, -3.56%)<br>strip 160,480 -> 154,760 B (-5,720, -3.56%) | 606.06 -> 596.04 ms (-10.02, -1.65%) |
| suite-mono | mono_generic_hof_pipeline | `js-node` | 69.04 -> 68.66 ms (1.01x, -0.55%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 131944.00 -> 132068.00 KiB (+124.00, +0.09%) | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 3.20 -> 3.35 ms (0.96x, +4.69%) | inconclusive (mwu-exact p=0.69) | 1.08x -> 1.08x | - | 1.07x -> 1.07x | 0.85x -> 0.87x | - | 7300.00 -> 7468.00 KiB (+168.00, +2.30%) | raw 378,112 -> 428,320 B (+50,208, +13.28%)<br>strip 378,096 -> 428,304 B (+50,208, +13.28%) | 2262.24 -> 2394.02 ms (+131.78, +5.83%) |
| suite-parallel | fiber_spawn_join | `rust-native` | 3.78 -> 3.84 ms (0.98x, +1.59%) | within_noise (mwu-exact p=0.18) | - | - | - | - | - | 5764.00 -> 5812.00 KiB (+48.00, +0.83%) | raw 980,784 -> 1,132,392 B (+151,608, +15.46%)<br>strip 693,472 -> 789,344 B (+95,872, +13.82%) | 14.86 -> 19.72 ms (+4.86, +32.71%) |
| suite-parallel | fiber_spawn_join | `go-native` | 2.96 -> 3.10 ms (0.95x, +4.73%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 5724.00 -> 5220.00 KiB (-504.00, -8.81%) | raw 2,384,542 -> 2,397,297 B (+12,755, +0.53%)<br>strip 1,540,256 -> 1,548,448 B (+8,192, +0.53%) | 37.56 -> 40.61 ms (+3.05, +8.12%) |
| suite-parallel | fiber_spawn_join | `blood-native` | 3.00 -> 3.14 ms (0.96x, +4.67%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 3672.00 -> 3740.00 KiB (+68.00, +1.85%) | raw 487,536 -> 487,536 B (0, 0.00%)<br>strip 487,536 -> 487,536 B (0, 0.00%) | 1346.30 -> 1370.47 ms (+24.17, +1.80%) |
| suite-parallel | parallel_map_chunked | `tky-native` | 2.73 -> 2.92 ms (0.93x, +6.96%) | inconclusive (mwu-exact p=0.21) | 0.97x -> 1.00x | - | 1.08x -> 1.09x | 1.04x -> 1.07x | - | 3076.00 -> 3372.00 KiB (+296.00, +9.62%) | raw 378,112 -> 428,320 B (+50,208, +13.28%)<br>strip 378,096 -> 428,304 B (+50,208, +13.28%) | 2262.24 -> 2394.02 ms (+131.78, +5.83%) |
| suite-parallel | parallel_map_chunked | `rust-native` | 2.62 -> 2.73 ms (0.96x, +4.20%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 3512.00 -> 3536.00 KiB (+24.00, +0.68%) | raw 980,784 -> 1,132,392 B (+151,608, +15.46%)<br>strip 693,472 -> 789,344 B (+95,872, +13.82%) | 14.86 -> 19.72 ms (+4.86, +32.71%) |
| suite-parallel | parallel_map_chunked | `go-native` | 2.81 -> 2.92 ms (0.96x, +3.91%) | regression (mwu-exact p=0.05) | - | - | - | - | - | 2780.00 -> 2788.00 KiB (+8.00, +0.29%) | raw 2,384,542 -> 2,397,297 B (+12,755, +0.53%)<br>strip 1,540,256 -> 1,548,448 B (+8,192, +0.53%) | 37.56 -> 40.61 ms (+3.05, +8.12%) |
| suite-parallel | parallel_map_chunked | `blood-native` | 2.52 -> 2.69 ms (0.94x, +6.75%) | inconclusive (mwu-exact p=0.20) | - | - | - | - | - | 2904.00 -> 2964.00 KiB (+60.00, +2.07%) | raw 487,536 -> 487,536 B (0, 0.00%)<br>strip 487,536 -> 487,536 B (0, 0.00%) | 1346.30 -> 1370.47 ms (+24.17, +1.80%) |
| suite-parallel | work_stealing_scale | `tky-native` | 3.23 -> 3.37 ms (0.96x, +4.33%) | regression (mwu-exact p=0.01) | 0.90x -> 0.91x | - | 1.02x -> 1.03x | 0.99x -> 1.01x | - | 2928.00 -> 3116.00 KiB (+188.00, +6.42%) | raw 378,112 -> 428,320 B (+50,208, +13.28%)<br>strip 378,096 -> 428,304 B (+50,208, +13.28%) | 2262.24 -> 2394.02 ms (+131.78, +5.83%) |
| suite-parallel | work_stealing_scale | `rust-native` | 3.25 -> 3.34 ms (0.97x, +2.77%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 3396.00 -> 3272.00 KiB (-124.00, -3.65%) | raw 980,784 -> 1,132,392 B (+151,608, +15.46%)<br>strip 693,472 -> 789,344 B (+95,872, +13.82%) | 14.86 -> 19.72 ms (+4.86, +32.71%) |
| suite-parallel | work_stealing_scale | `go-native` | 3.59 -> 3.71 ms (0.97x, +3.34%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2652.00 -> 2916.00 KiB (+264.00, +9.95%) | raw 2,384,542 -> 2,397,297 B (+12,755, +0.53%)<br>strip 1,540,256 -> 1,548,448 B (+8,192, +0.53%) | 37.56 -> 40.61 ms (+3.05, +8.12%) |
| suite-parallel | work_stealing_scale | `blood-native` | 3.17 -> 3.28 ms (0.97x, +3.47%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2776.00 -> 2836.00 KiB (+60.00, +2.16%) | raw 487,536 -> 487,536 B (0, 0.00%)<br>strip 487,536 -> 487,536 B (0, 0.00%) | 1346.30 -> 1370.47 ms (+24.17, +1.80%) |
| suite-parallel | rpc_pubsub | `tky-native` | 2.43 -> 28.66 ms (0.08x, +1079.42%) | correctness (correctness) | 1.54x -> 13.85x | - | 1.65x -> - | 1.55x -> 9.49x | 0.10x -> 0.68x | 2624.00 -> 4724.00 KiB (+2100.00, +80.03%) | raw 378,112 -> 428,320 B (+50,208, +13.28%)<br>strip 378,096 -> 428,304 B (+50,208, +13.28%) | 2262.24 -> 2394.02 ms (+131.78, +5.83%) |
| suite-parallel | rpc_pubsub | `rust-native` | 1.57 -> 3.02 ms (0.52x, +92.36%) | correctness (correctness) | - | - | - | - | - | 3240.00 -> 3440.00 KiB (+200.00, +6.17%) | raw 980,784 -> 1,132,392 B (+151,608, +15.46%)<br>strip 693,472 -> 789,344 B (+95,872, +13.82%) | 14.86 -> 19.72 ms (+4.86, +32.71%) |
| suite-parallel | rpc_pubsub | `go-native` | 1.58 -> 2.07 ms (0.76x, +31.01%) | correctness (correctness) | - | - | - | - | - | 2268.00 -> 2276.00 KiB (+8.00, +0.35%) | raw 2,384,542 -> 2,397,297 B (+12,755, +0.53%)<br>strip 1,540,256 -> 1,548,448 B (+8,192, +0.53%) | 37.56 -> 40.61 ms (+3.05, +8.12%) |
| suite-parallel | rpc_pubsub | `js-node` | 23.94 -> 42.25 ms (0.57x, +76.48%) | correctness (correctness) | - | - | - | - | - | 59588.00 -> 75356.00 KiB (+15768.00, +26.46%) | - | - |
| suite-std | collections_core | `tky-native` | 5.11 -> 84.96 ms (0.06x, +1562.62%) | correctness (correctness) | 1.47x -> 7.05x | 1.35x -> 4.15x | 2.39x -> 10.74x | 1.14x -> 7.12x | 0.16x -> 1.56x | 4312.00 -> 6860.00 KiB (+2548.00, +59.09%) | raw 146,720 -> 522,008 B (+375,288, +255.79%)<br>strip 146,704 -> 521,992 B (+375,288, +255.81%) | 1811.65 -> 2168.68 ms (+357.03, +19.71%) |
| suite-std | collections_core | `tky-wasm-cm` | 10.19 -> 109.41 ms (0.09x, +973.70%) | correctness (correctness) | - | 1.18x -> 4.19x | 2.20x -> 9.38x | - -> 7.89x | - | 24696.00 -> 27992.00 KiB (+3296.00, +13.35%) | raw 143,007 -> 592,056 B (+449,049, +314.00%)<br>zst 37,478 -> 107,022 B (+69,544, +185.56%)<br>gz 42,752 -> 146,278 B (+103,526, +242.15%)<br>br 34,972 -> 99,842 B (+64,870, +185.49%) | 1678.85 -> 2314.65 ms (+635.80, +37.87%) |
| suite-std | collections_core | `tky-wasm-jspi` | 39.46 -> 223.15 ms (0.18x, +465.51%) | correctness (correctness) | - | 4.58x -> 8.55x | 8.52x -> 19.12x | - -> 16.10x | - | 77048.00 -> 77784.00 KiB (+736.00, +0.96%) | raw 128,900 -> 418,817 B (+289,917, +224.92%)<br>zst 33,469 -> 92,375 B (+58,906, +176.00%)<br>gz 38,463 -> 121,037 B (+82,574, +214.68%)<br>br 31,555 -> 86,297 B (+54,742, +173.48%) | 1677.32 -> 2061.62 ms (+384.30, +22.91%) |
| suite-std | collections_core | `rust-native` | 4.48 -> 11.94 ms (0.38x, +166.52%) | correctness (correctness) | - | - | - | - | - | 3868.00 -> 3804.00 KiB (-64.00, -1.65%) | raw 459,480 -> 491,952 B (+32,472, +7.07%)<br>strip 359,904 -> 382,416 B (+22,512, +6.26%) | 13.03 -> 19.13 ms (+6.10, +46.82%) |
| suite-std | collections_core | `go-native` | 3.47 -> 12.05 ms (0.29x, +247.26%) | correctness (correctness) | - | - | - | - | - | 4244.00 -> 6956.00 KiB (+2712.00, +63.90%) | raw 2,373,618 -> 2,409,761 B (+36,143, +1.52%)<br>strip 1,532,064 -> 1,556,640 B (+24,576, +1.60%) | 39.26 -> 43.44 ms (+4.18, +10.65%) |
| suite-std | collections_core | `moonbit-native` | 3.79 -> 20.45 ms (0.19x, +439.58%) | correctness (correctness) | - | - | - | - | - | 4128.00 -> 4156.00 KiB (+28.00, +0.68%) | raw 319,400 -> 364,112 B (+44,712, +14.00%)<br>strip 186,912 -> 227,888 B (+40,976, +21.92%) | 1173.59 -> 1545.57 ms (+371.98, +31.70%) |
| suite-std | collections_core | `moonbit-wasm-gc` | 8.61 -> 26.09 ms (0.33x, +203.02%) | correctness (correctness) | - | - | - | - | - | 24888.00 -> 26952.00 KiB (+2064.00, +8.29%) | raw 10,947 -> 33,391 B (+22,444, +205.02%)<br>zst 4,543 -> 13,086 B (+8,543, +188.05%)<br>gz 4,862 -> 14,319 B (+9,457, +194.51%)<br>br 4,355 -> 12,298 B (+7,943, +182.39%) | 673.78 -> 683.40 ms (+9.62, +1.43%) |
| suite-std | collections_core | `blood-native` | 2.14 -> 7.91 ms (0.27x, +269.63%) | correctness (correctness) | - | - | - | - | - | 2788.00 -> 3016.00 KiB (+228.00, +8.18%) | raw 162,536 -> 200,968 B (+38,432, +23.65%)<br>strip 162,528 -> 200,960 B (+38,432, +23.65%) | 584.40 -> 745.70 ms (+161.30, +27.60%) |
| suite-std | collections_core | `blood-wasm` | 4.63 -> 11.67 ms (0.40x, +152.05%) | correctness (correctness) | - | - | - | - | - | 20316.00 -> 20832.00 KiB (+516.00, +2.54%) | raw 44,020 -> 78,570 B (+34,550, +78.49%)<br>zst 16,674 -> 27,392 B (+10,718, +64.28%)<br>gz 18,468 -> 30,720 B (+12,252, +66.34%)<br>br 15,436 -> 25,374 B (+9,938, +64.38%) | 249.38 -> 342.28 ms (+92.90, +37.25%) |
| suite-std | collections_core | `js-node` | 31.04 -> 54.38 ms (0.57x, +75.19%) | correctness (correctness) | - | - | - | - | - | 70800.00 -> 81464.00 KiB (+10664.00, +15.06%) | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 11.52 -> 122.10 ms (0.09x, +959.90%) | correctness (correctness) | 0.23x -> 3.48x | - | - | 1.05x -> 7.57x | 0.39x -> 1.30x | 2644.00 -> 2856.00 KiB (+212.00, +8.02%) | raw 346,064 -> 566,312 B (+220,248, +63.64%)<br>strip 346,048 -> 566,296 B (+220,248, +63.65%) | 2085.13 -> 2545.17 ms (+460.04, +22.06%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 24.42 -> 100.46 ms (0.24x, +311.38%) | correctness (correctness) | - | - | - | - -> 3.69x | - | 22364.00 -> 23180.00 KiB (+816.00, +3.65%) | raw 329,976 -> 579,805 B (+249,829, +75.71%)<br>zst 81,052 -> 128,423 B (+47,371, +58.45%)<br>gz 96,167 -> 159,241 B (+63,074, +65.59%)<br>br 76,064 -> 120,591 B (+44,527, +58.54%) | 2043.27 -> 2544.92 ms (+501.65, +24.55%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 55.81 -> 257.88 ms (0.22x, +362.07%) | correctness (correctness) | - | - | - | - -> 9.46x | - | 70168.00 -> 74248.00 KiB (+4080.00, +5.81%) | raw 315,846 -> 551,530 B (+235,684, +74.62%)<br>zst 78,776 -> 127,300 B (+48,524, +61.60%)<br>gz 94,109 -> 158,106 B (+63,997, +68.00%)<br>br 74,054 -> 119,299 B (+45,245, +61.10%) | 1968.05 -> 2449.71 ms (+481.66, +24.47%) |
| suite-std | text_unicode_glob_regex | `rust-native` | 11.02 -> 16.13 ms (0.68x, +46.37%) | correctness (correctness) | - | - | - | - | - | 4032.00 -> 4456.00 KiB (+424.00, +10.52%) | raw 2,848,160 -> 3,090,024 B (+241,864, +8.49%)<br>strip 2,155,776 -> 2,377,200 B (+221,424, +10.27%) | 15.49 -> 22.19 ms (+6.70, +43.25%) |
| suite-std | text_unicode_glob_regex | `go-native` | 50.95 -> 35.06 ms (1.45x, -31.19%) | correctness (correctness) | - | - | - | - | - | 2656.00 -> 8056.00 KiB (+5400.00, +203.31%) | raw 2,765,362 -> 3,109,860 B (+344,498, +12.46%)<br>strip 1,818,784 -> 2,101,408 B (+282,624, +15.54%) | 42.94 -> 51.79 ms (+8.85, +20.61%) |
| suite-std | text_unicode_glob_regex | `js-node` | 29.55 -> 93.98 ms (0.31x, +218.04%) | correctness (correctness) | - | - | - | - | - | 63664.00 -> 77608.00 KiB (+13944.00, +21.90%) | - | - |
| suite-std | serde_schema_formats | `tky-native` | 24.28 -> 184.81 ms (0.13x, +661.16%) | correctness (correctness) | - -> 2.22x | - | - | 1.50x -> 2.09x | - | 2380.00 -> 3364.00 KiB (+984.00, +41.34%) | raw 413,656 -> 1,284,992 B (+871,336, +210.64%)<br>strip 413,640 -> 1,284,976 B (+871,336, +210.65%) | 2229.12 -> 3602.99 ms (+1373.87, +61.63%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 44.70 -> 284.58 ms (0.16x, +536.64%) | correctness (correctness) | - | - | - | - -> 2.14x | - | 22388.00 -> 25172.00 KiB (+2784.00, +12.44%) | raw 450,885 -> 1,493,961 B (+1,043,076, +231.34%)<br>zst 91,951 -> 261,906 B (+169,955, +184.83%)<br>gz 118,287 -> 373,312 B (+255,025, +215.60%)<br>br 86,374 -> 246,096 B (+159,722, +184.92%) | 2081.04 -> 3615.74 ms (+1534.70, +73.75%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 78.90 -> 370.09 ms (0.21x, +369.06%) | correctness (correctness) | - | - | - | - -> 2.78x | - | 78036.00 -> 87108.00 KiB (+9072.00, +11.63%) | raw 442,399 -> 1,400,188 B (+957,789, +216.50%)<br>zst 91,356 -> 257,256 B (+165,900, +181.60%)<br>gz 117,246 -> 369,331 B (+252,085, +215.01%)<br>br 86,091 -> 240,933 B (+154,842, +179.86%) | 2098.24 -> 3443.49 ms (+1345.25, +64.11%) |
| suite-std | serde_schema_formats | `rust-native` | 16.18 -> 88.60 ms (0.18x, +447.59%) | correctness (correctness) | - | - | - | - | - | 2696.00 -> 4384.00 KiB (+1688.00, +62.61%) | raw 954,248 -> 3,889,000 B (+2,934,752, +307.55%)<br>strip 737,104 -> 2,943,216 B (+2,206,112, +299.29%) | 18.75 -> 5908.13 ms (+5889.38, +31410.03%) |
| suite-std | value_parsers | `tky-native` | 8.83 -> 27.59 ms (0.32x, +212.46%) | correctness (correctness) | 1.15x -> 1.80x | 0.57x -> - | - | 1.10x -> 1.77x | 0.18x -> - | 2024.00 -> 3544.00 KiB (+1520.00, +75.10%) | raw 48,144 -> 917,080 B (+868,936, +1804.87%)<br>strip 48,128 -> 917,064 B (+868,936, +1805.47%) | 1448.85 -> 2796.46 ms (+1347.61, +93.01%) |
| suite-std | value_parsers | `tky-wasm-cm` | 14.19 -> 43.69 ms (0.32x, +207.89%) | correctness (correctness) | - | 0.31x -> - | - | - -> 2.24x | - | 21408.00 -> 23516.00 KiB (+2108.00, +9.85%) | raw 43,224 -> 944,503 B (+901,279, +2085.14%)<br>zst 15,206 -> 188,225 B (+173,019, +1137.83%)<br>gz 16,085 -> 237,517 B (+221,432, +1376.64%)<br>br 14,241 -> 176,738 B (+162,497, +1141.05%) | 1340.23 -> 3012.82 ms (+1672.59, +124.80%) |
| suite-std | value_parsers | `tky-wasm-jspi` | 38.76 -> 105.32 ms (0.37x, +171.72%) | correctness (correctness) | - | 0.84x -> - | - | - -> 5.39x | - | 65684.00 -> 88452.00 KiB (+22768.00, +34.66%) | raw 29,129 -> 834,790 B (+805,661, +2765.84%)<br>zst 11,222 -> 186,975 B (+175,753, +1566.15%)<br>gz 11,883 -> 228,631 B (+216,748, +1824.02%)<br>br 10,530 -> 174,466 B (+163,936, +1556.85%) | 1473.41 -> 2472.06 ms (+998.65, +67.78%) |
| suite-std | value_parsers | `rust-native` | 8.04 -> 15.55 ms (0.52x, +93.41%) | correctness (correctness) | - | - | - | - | - | 2232.00 -> 3716.00 KiB (+1484.00, +66.49%) | raw 438,512 -> 1,284,560 B (+846,048, +192.94%)<br>strip 343,896 -> 1,073,008 B (+729,112, +212.02%) | 16.65 -> 37.36 ms (+20.71, +124.38%) |
| suite-std | value_parsers | `go-native` | 7.69 -> 15.36 ms (0.50x, +99.74%) | correctness (correctness) | - | - | - | - | - | 7248.00 -> 10672.00 KiB (+3424.00, +47.24%) | raw 2,367,769 -> 4,464,770 B (+2,097,001, +88.56%)<br>strip 1,527,968 -> 2,969,863 B (+1,441,895, +94.37%) | 39.54 -> 83.32 ms (+43.78, +110.72%) |
| suite-std | crypto_compress | `tky-native` | 4.19 -> 27.16 ms (0.15x, +548.21%) | correctness (correctness) | - -> 0.79x | - | - | 1.37x -> 1.42x | - | 5476.00 -> 8616.00 KiB (+3140.00, +57.34%) | raw 5,211,384 -> 5,206,760 B (-4,624, -0.09%)<br>strip 5,211,376 -> 5,206,752 B (-4,624, -0.09%) | 1442.00 -> 2805.53 ms (+1363.53, +94.56%) |
| suite-std | crypto_compress | `rust-native` | 3.06 -> 19.19 ms (0.16x, +527.12%) | correctness (correctness) | - | - | - | - | - | 2732.00 -> 17096.00 KiB (+14364.00, +525.77%) | raw 582,624 -> 5,627,896 B (+5,045,272, +865.96%)<br>strip 468,616 -> 5,160,888 B (+4,692,272, +1001.30%) | 16.50 -> 34.20 ms (+17.70, +107.27%) |
| suite-std | wasm_boundary_arena | `tky-native` | 1.98 -> 4.05 ms (0.49x, +104.55%) | regression (mwu-exact p=0.01) | 0.86x -> 0.90x | 0.98x -> 1.00x | 1.03x -> 0.96x | 0.96x -> 0.92x | 0.07x -> 0.13x | 1972.00 -> 2032.00 KiB (+60.00, +3.04%) | raw 45,376 -> 45,552 B (+176, +0.39%)<br>strip 45,360 -> 45,536 B (+176, +0.39%) | 463.55 -> 421.32 ms (-42.23, -9.11%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 4.21 -> 6.23 ms (0.68x, +47.98%) | regression (mwu-exact p=0.01) | - | 0.84x -> 0.87x | 1.21x -> 1.11x | - -> 1.04x | - | 21564.00 -> 21644.00 KiB (+80.00, +0.37%) | raw 40,966 -> 39,291 B (-1,675, -4.09%)<br>zst 14,150 -> 13,595 B (-555, -3.92%)<br>gz 14,924 -> 14,321 B (-603, -4.04%)<br>br 13,214 -> 12,749 B (-465, -3.52%) | 365.18 -> 323.48 ms (-41.70, -11.42%) |
| suite-std | wasm_boundary_arena | `rust-native` | 2.06 -> 4.38 ms (0.47x, +112.62%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2240.00 -> 2220.00 KiB (-20.00, -0.89%) | raw 431,840 -> 431,280 B (-560, -0.13%)<br>strip 338,312 -> 337,752 B (-560, -0.17%) | 11.00 -> 13.95 ms (+2.95, +26.82%) |
| suite-std | wasm_boundary_arena | `go-native` | 2.30 -> 4.48 ms (0.51x, +94.78%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2120.00 -> 2120.00 KiB (0.00, 0.00%) | raw 2,355,049 -> 2,355,081 B (+32, 0.00%)<br>strip 1,519,776 -> 1,519,776 B (0, 0.00%) | 38.95 -> 46.50 ms (+7.55, +19.38%) |
| suite-std | wasm_boundary_arena | `moonbit-native` | 2.02 -> 4.06 ms (0.50x, +100.99%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2144.00 -> 2132.00 KiB (-12.00, -0.56%) | raw 310,304 -> 310,360 B (+56, +0.02%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1082.70 -> 1065.44 ms (-17.26, -1.59%) |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 5.01 -> 7.18 ms (0.70x, +43.31%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 18900.00 -> 18692.00 KiB (-208.00, -1.10%) | raw 740 -> 740 B (0, 0.00%)<br>zst 497 -> 497 B (0, 0.00%)<br>gz 501 -> 501 B (0, 0.00%)<br>br 456 -> 456 B (0, 0.00%) | 678.91 -> 664.71 ms (-14.20, -2.09%) |
| suite-std | wasm_boundary_arena | `blood-native` | 1.92 -> 4.24 ms (0.45x, +120.83%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 1920.00 -> 1916.00 KiB (-4.00, -0.21%) | raw 135,424 -> 135,424 B (0, 0.00%)<br>strip 135,416 -> 135,416 B (0, 0.00%) | 492.29 -> 493.17 ms (+0.88, +0.18%) |
| suite-std | wasm_boundary_arena | `blood-wasm` | 3.48 -> 5.63 ms (0.62x, +61.78%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 19792.00 -> 19852.00 KiB (+60.00, +0.30%) | raw 21,427 -> 21,427 B (0, 0.00%)<br>zst 8,521 -> 8,521 B (0, 0.00%)<br>gz 9,340 -> 9,340 B (0, 0.00%)<br>br 7,858 -> 7,858 B (0, 0.00%) | 139.04 -> 167.65 ms (+28.61, +20.58%) |
| suite-std | wasm_boundary_arena | `js-node` | 28.19 -> 30.69 ms (0.92x, +8.87%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 64192.00 -> 64880.00 KiB (+688.00, +1.07%) | - | - |
| suite-std | collections_core__dev | `tky-native` | 15.23 -> 149.82 ms (0.10x, +883.72%) | correctness (correctness) | 3.21x -> 7.09x | 2.30x -> 3.91x | 2.88x -> 5.74x | 1.58x -> 2.82x | - | 4488.00 -> 7588.00 KiB (+3100.00, +69.07%) | raw 241,608 -> 1,112,560 B (+870,952, +360.48%)<br>strip 231,344 -> 1,089,776 B (+858,432, +371.06%) | 1307.88 -> 1859.07 ms (+551.19, +42.14%) |
| suite-std | collections_core__dev | `rust-native` | 9.63 -> 53.20 ms (0.18x, +452.44%) | correctness (correctness) | - | - | - | - | - | 3984.00 -> 4060.00 KiB (+76.00, +1.91%) | raw 5,041,392 -> 6,126,640 B (+1,085,248, +21.53%)<br>strip 430,152 -> 579,864 B (+149,712, +34.80%) | 10.77 -> 15.87 ms (+5.10, +47.35%) |
| suite-std | collections_core__dev | `go-native` | 4.74 -> 21.12 ms (0.22x, +345.57%) | correctness (correctness) | - | - | - | - | - | 4236.00 -> 7212.00 KiB (+2976.00, +70.25%) | raw 2,309,320 -> 2,352,669 B (+43,349, +1.88%)<br>strip 1,589,272 -> 1,622,168 B (+32,896, +2.07%) | 50.59 -> 58.81 ms (+8.22, +16.25%) |
| suite-std | collections_core__dev | `moonbit-native` | 6.61 -> 38.30 ms (0.17x, +479.43%) | correctness (correctness) | - | - | - | - | - | 4188.00 -> 4200.00 KiB (+12.00, +0.29%) | raw 806,816 -> 1,159,672 B (+352,856, +43.73%)<br>strip 159,280 -> 217,456 B (+58,176, +36.52%) | 820.42 -> 869.94 ms (+49.52, +6.04%) |
| suite-std | collections_core__dev | `blood-native` | 5.29 -> 26.11 ms (0.20x, +393.57%) | correctness (correctness) | - | - | - | - | - | 3016.00 -> 3216.00 KiB (+200.00, +6.63%) | raw 437,232 -> 535,640 B (+98,408, +22.51%)<br>strip 342,944 -> 405,840 B (+62,896, +18.34%) | 255.90 -> 356.11 ms (+100.21, +39.16%) |
| suite-ui | pokedex_ui | `tky-native` | 54.35 -> 33.79 ms (1.61x, -37.83%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 4572.00 -> 4024.00 KiB (-548.00, -11.99%) | raw 2,007,896 -> 1,631,552 B (-376,344, -18.74%)<br>strip 2,007,880 -> 1,631,536 B (-376,344, -18.74%) | 7006.00 -> 5440.15 ms (-1565.85, -22.35%) |
| suite-ui | pokedex_ui | `nsh-native` | 169.46 -> 172.48 ms (0.98x, +1.78%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 15516.00 -> 15528.00 KiB (+12.00, +0.08%) | raw 23,311,440 -> 23,302,816 B (-8,624, -0.04%)<br>strip 18,190,424 -> 18,216,672 B (+26,248, +0.14%) | 81.63 -> 84.80 ms (+3.17, +3.88%) |
| suite-ui | pokedex_filter | `tky-native` | 3.03 -> 4.84 ms (0.63x, +59.74%) | regression (mwu-exact p=0.01) | - | - | - | 1.54x -> 1.24x | - | 2996.00 -> 2292.00 KiB (-704.00, -23.50%) | raw 2,007,896 -> 120,232 B (-1,887,664, -94.01%)<br>strip 2,007,880 -> 120,216 B (-1,887,664, -94.01%) | 415.90 -> 944.76 ms (+528.86, +127.16%) |
| suite-ui | pokedex_filter | `rust-native` | 1.97 -> 3.90 ms (0.51x, +97.97%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2392.00 -> 2268.00 KiB (-124.00, -5.18%) | raw 565,528 -> 564,928 B (-600, -0.11%)<br>strip 447,536 -> 446,944 B (-592, -0.13%) | 16.21 -> 17.19 ms (+0.98, +6.05%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 3.99 -> 352.90 ms (0.01x, +8744.61%) | correctness (correctness) | - | - | - | 2.32x -> 18.87x | - | 2100.00 -> 3736.00 KiB (+1636.00, +77.90%) | raw 123,888 -> 1,167,968 B (+1,044,080, +842.76%)<br>strip 123,872 -> 1,167,952 B (+1,044,080, +842.87%) | 1591.33 -> 4883.78 ms (+3292.45, +206.90%) |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 1.72 -> 18.70 ms (0.09x, +987.21%) | correctness (correctness) | - | - | - | - | - | 2192.00 -> 2404.00 KiB (+212.00, +9.67%) | raw 431,768 -> 618,944 B (+187,176, +43.35%)<br>strip 338,296 -> 492,904 B (+154,608, +45.70%) | 10.89 -> 22.19 ms (+11.30, +103.76%) |
| suite-ui | media_svg_canvas | `tky-native` | 5.05 -> 145.43 ms (0.03x, +2779.80%) | correctness (correctness) | - | - | - | 1.04x -> 6.52x | - | 1972.00 -> 3996.00 KiB (+2024.00, +102.64%) | raw 46,896 -> 1,106,904 B (+1,060,008, +2260.34%)<br>strip 46,880 -> 1,106,888 B (+1,060,008, +2261.11%) | 2248.08 -> 5293.56 ms (+3045.48, +135.47%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 10.18 -> 238.90 ms (0.04x, +2246.76%) | correctness (correctness) | - | - | - | - | - | 21500.00 -> 24848.00 KiB (+3348.00, +15.57%) | raw 41,159 -> 1,235,295 B (+1,194,136, +2901.28%)<br>zst 14,784 -> 199,992 B (+185,208, +1252.76%)<br>gz 15,609 -> 288,672 B (+273,063, +1749.39%)<br>br 13,763 -> 185,339 B (+171,576, +1246.65%) | 2179.12 -> 5538.74 ms (+3359.62, +154.17%) |
| suite-ui | media_svg_canvas | `rust-native` | 4.84 -> 22.29 ms (0.22x, +360.54%) | correctness (correctness) | - | - | - | - | - | 2272.00 -> 3304.00 KiB (+1032.00, +45.42%) | raw 432,760 -> 792,744 B (+359,984, +83.18%)<br>strip 338,920 -> 647,736 B (+308,816, +91.12%) | 11.65 -> 21.15 ms (+9.50, +81.55%) |

## Compile Metric Diffs (`suite-compile`)

| Workload | Target | Cold Release Δ | Warm Leaf Δ | Warm Root Δ | Cold Dev Δ | Warm Leaf Dev Δ | Check Δ | Raw Size Δ | Stripped Size Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minimal_hello | `tky-native` | 259.09 -> 257.28 ms (-1.81, -0.70%) | - | - | 146.29 -> 142.94 ms (-3.35, -2.29%) | - | - | 34,600 -> 34,800 B (+200, +0.58%) | 34,584 -> 34,784 B (+200, +0.58%) |
| minimal_hello | `tky-wasm-jspi` | 151.23 -> 148.28 ms (-2.95, -1.95%) | - | - | - | - | - | 17,905 -> 15,937 B (-1,968, -10.99%) | - |
| minimal_hello | `tky-wasm-cm` | 140.59 -> 139.15 ms (-1.44, -1.02%) | - | - | - | - | - | 32,863 -> 29,230 B (-3,633, -11.05%) | - |
| minimal_hello | `rust-native` | 1357.52 -> 1359.03 ms (+1.51, +0.11%) | - | - | 63.14 -> 75.13 ms (+11.99, +18.99%) | - | - | 430,280 -> 429,712 B (-568, -0.13%) | 336,944 -> 336,384 B (-560, -0.17%) |
| minimal_hello | `go-native` | 1382.61 -> 1393.63 ms (+11.02, +0.80%) | - | - | 997.34 -> 988.70 ms (-8.64, -0.87%) | - | - | 2,337,804 -> 2,337,716 B (-88, 0.00%) | 1,507,488 -> 1,507,488 B (0, 0.00%) |
| minimal_hello | `moonbit-native` | 967.66 -> 986.27 ms (+18.61, +1.92%) | - | - | 796.00 -> 804.82 ms (+8.82, +1.11%) | - | - | 304,376 -> 304,424 B (+48, +0.02%) | 174,576 -> 174,576 B (0, 0.00%) |
| minimal_hello | `moonbit-wasm-gc` | 650.58 -> 648.43 ms (-2.15, -0.33%) | - | - | - | - | - | 369 -> 369 B (0, 0.00%) | - |
| minimal_hello | `blood-native` | 627.88 -> 609.66 ms (-18.22, -2.90%) | - | - | 228.20 -> 227.21 ms (-0.99, -0.43%) | - | - | 99,656 -> 99,656 B (0, 0.00%) | 99,648 -> 99,648 B (0, 0.00%) |
| minimal_hello | `blood-wasm` | 3321.60 -> 3374.03 ms (+52.43, +1.58%) | - | - | - | - | - | 2,974 -> 2,974 B (0, 0.00%) | - |
| dag_12pkg | `tky-native` | 325.50 -> 312.00 ms (-13.50, -4.15%) | 93.84 -> 116.47 ms (+22.63, +24.12%) | 54.91 -> 49.79 ms (-5.12, -9.32%) | 235.10 -> 208.51 ms (-26.59, -11.31%) | 63.65 -> 58.24 ms (-5.41, -8.50%) | 73.16 -> 66.18 ms (-6.98, -9.54%) | 75,192 -> 75,272 B (+80, +0.11%) | 75,176 -> 75,256 B (+80, +0.11%) |
| dag_12pkg | `rust-native` | 1462.95 -> 1460.68 ms (-2.27, -0.16%) | 1362.20 -> 1372.84 ms (+10.64, +0.78%) | - | - | - | - | 469,496 -> 468,936 B (-560, -0.12%) | 373,608 -> 373,048 B (-560, -0.15%) |
| dag_12pkg | `go-native` | 1402.95 -> 1400.58 ms (-2.37, -0.17%) | - | - | 995.80 -> 1010.22 ms (+14.42, +1.45%) | - | - | 2,433,484 -> 2,433,484 B (0, 0.00%) | 1,568,928 -> 1,568,928 B (0, 0.00%) |
| dag_12pkg | `moonbit-native` | 1362.35 -> 1391.51 ms (+29.16, +2.14%) | - | - | - | - | - | 345,864 -> 345,864 B (0, 0.00%) | 211,568 -> 211,568 B (0, 0.00%) |
| dag_12pkg | `moonbit-wasm-gc` | 729.09 -> 717.43 ms (-11.66, -1.60%) | - | - | - | - | - | 14,069 -> 14,069 B (0, 0.00%) | - |
| dag_12pkg | `blood-native` | 741.47 -> 722.67 ms (-18.80, -2.54%) | - | - | - | - | - | 163,136 -> 163,136 B (0, 0.00%) | 163,128 -> 163,128 B (0, 0.00%) |
| dag_12pkg | `blood-wasm` | 3403.81 -> 3433.43 ms (+29.62, +0.87%) | - | - | - | - | - | 52,093 -> 52,093 B (0, 0.00%) | - |
| dag_65pkg | `tky-native` | 1256.30 -> 1145.05 ms (-111.25, -8.86%) | 313.69 -> 274.01 ms (-39.68, -12.65%) | 281.48 -> 240.15 ms (-41.33, -14.68%) | 862.72 -> 646.28 ms (-216.44, -25.09%) | 301.41 -> 224.63 ms (-76.78, -25.47%) | 589.27 -> 461.02 ms (-128.25, -21.76%) | 947,832 -> 947,960 B (+128, +0.01%) | 947,816 -> 947,944 B (+128, +0.01%) |
| dag_65pkg | `rust-native` | 1763.66 -> 1750.70 ms (-12.96, -0.73%) | 1495.16 -> 1496.83 ms (+1.67, +0.11%) | - | - | - | - | 1,368,560 -> 1,367,992 B (-568, -0.04%) | 1,268,312 -> 1,267,752 B (-560, -0.04%) |
| dag_65pkg | `go-native` | 1565.40 -> 1502.21 ms (-63.19, -4.04%) | - | - | 1083.96 -> 1128.08 ms (+44.12, +4.07%) | - | - | 2,797,423 -> 2,797,423 B (0, 0.00%) | 1,872,032 -> 1,872,032 B (0, 0.00%) |
| dag_65pkg | `moonbit-native` | 7240.72 -> 7112.68 ms (-128.04, -1.77%) | - | - | - | - | - | 1,728,544 -> 1,728,544 B (0, 0.00%) | 1,595,888 -> 1,595,888 B (0, 0.00%) |
| dag_65pkg | `moonbit-wasm-gc` | 844.92 -> 844.34 ms (-0.58, -0.07%) | - | - | - | - | - | 110,183 -> 110,183 B (0, 0.00%) | - |
| dag_65pkg | `blood-native` | 1317.64 -> 1291.71 ms (-25.93, -1.97%) | - | - | - | - | - | 318,912 -> 318,912 B (0, 0.00%) | 318,904 -> 318,904 B (0, 0.00%) |
| dag_65pkg | `blood-wasm` | 3967.96 -> 4003.50 ms (+35.54, +0.90%) | - | - | - | - | - | 185,140 -> 185,140 B (0, 0.00%) | - |

## Basic CLI Command Diffs (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold Δ | Warm Δ |
| --- | --- | --- | --- | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 6.45 -> 5.95 ms (-0.50, -7.75%) | 5.75 -> 4.59 ms (-1.16, -20.17%) |
| dag_12pkg | `check` | `tky-native` | `tky check` | 73.37 -> 64.96 ms (-8.41, -11.46%) | 4.57 -> 4.51 ms (-0.06, -1.31%) |
| dag_12pkg | `test` | `tky-native` | `tky test` | 250.43 -> 225.74 ms (-24.69, -9.86%) | 9.40 -> 9.20 ms (-0.20, -2.13%) |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 35.89 -> 53.60 ms (+17.71, +49.35%) | 35.99 -> 5.04 ms (-30.95, -86.00%) |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.21 -> 2.12 ms (-0.09, -4.07%) | 1.89 -> 1.82 ms (-0.07, -3.70%) |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1662.50 -> 1661.97 ms (-0.53, -0.03%) | 23.09 -> 22.60 ms (-0.49, -2.12%) |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 783.35 -> 789.84 ms (+6.49, +0.83%) | 68.97 -> 68.47 ms (-0.50, -0.72%) |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 138.54 -> 136.62 ms (-1.92, -1.39%) | 11.85 -> 11.65 ms (-0.20, -1.69%) |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 302.18 -> 318.82 ms (+16.64, +5.51%) | 98.51 -> 94.99 ms (-3.52, -3.57%) |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 17.77 -> 16.87 ms (-0.90, -5.06%) | 2.47 -> 2.44 ms (-0.03, -1.21%) |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 597.96 -> 596.62 ms (-1.34, -0.22%) | 24.84 -> 24.38 ms (-0.46, -1.85%) |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1206.77 -> 1207.77 ms (+1.00, +0.08%) | 67.61 -> 66.15 ms (-1.46, -2.16%) |
| dag_12pkg | `check` | `blood-native` | `blood check` | 38.84 -> 39.06 ms (+0.22, +0.57%) | 3.12 -> 2.90 ms (-0.22, -7.05%) |
| dag_12pkg | `test` | `blood-native` | `blood test` | 313.06 -> 313.69 ms (+0.63, +0.20%) | 84.98 -> 85.46 ms (+0.48, +0.56%) |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 114.05 -> 111.23 ms (-2.82, -2.47%) | 106.94 -> 107.19 ms (+0.25, +0.23%) |
| dag_12pkg | `test` | `js-node` | `node --test` | 66.69 -> 65.23 ms (-1.46, -2.19%) | 63.52 -> 63.46 ms (-0.06, -0.09%) |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 34.95 -> 10.37 ms (-24.58, -70.33%) | 33.32 -> 5.37 ms (-27.95, -83.88%) |
| dag_65pkg | `check` | `tky-native` | `tky check` | 584.39 -> 452.59 ms (-131.80, -22.55%) | 5.77 -> 5.72 ms (-0.05, -0.87%) |
| dag_65pkg | `test` | `tky-native` | `tky test` | 1097.45 -> 861.13 ms (-236.32, -21.53%) | 8.67 -> 8.99 ms (+0.32, +3.69%) |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 617.98 -> 190.08 ms (-427.90, -69.24%) | 577.81 -> 6.21 ms (-571.60, -98.93%) |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.59 -> 8.36 ms (-0.23, -2.68%) | 8.84 -> 8.94 ms (+0.10, +1.13%) |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1800.77 -> 1822.06 ms (+21.29, +1.18%) | 31.14 -> 31.63 ms (+0.49, +1.57%) |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 812.95 -> 816.22 ms (+3.27, +0.40%) | 80.77 -> 81.84 ms (+1.07, +1.32%) |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 174.77 -> 169.67 ms (-5.10, -2.92%) | 16.89 -> 17.20 ms (+0.31, +1.84%) |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1220.74 -> 1324.56 ms (+103.82, +8.50%) | 478.92 -> 473.36 ms (-5.56, -1.16%) |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 84.25 -> 83.57 ms (-0.68, -0.81%) | 4.39 -> 4.59 ms (+0.20, +4.56%) |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 755.89 -> 742.78 ms (-13.11, -1.73%) | 52.75 -> 52.74 ms (-0.01, -0.02%) |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3073.12 -> 3066.54 ms (-6.58, -0.21%) | 143.26 -> 143.47 ms (+0.21, +0.15%) |
| dag_65pkg | `check` | `blood-native` | `blood check` | 244.70 -> 250.10 ms (+5.40, +2.21%) | 3.87 -> 3.85 ms (-0.02, -0.52%) |
| dag_65pkg | `test` | `blood-native` | `blood test` | 787.14 -> 788.60 ms (+1.46, +0.19%) | 114.61 -> 110.17 ms (-4.44, -3.87%) |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 290.87 -> 291.61 ms (+0.74, +0.25%) | 288.34 -> 285.07 ms (-3.27, -1.13%) |
| dag_65pkg | `test` | `js-node` | `node --test` | 71.23 -> 70.35 ms (-0.88, -1.24%) | 65.94 -> 65.03 ms (-0.91, -1.38%) |

## Parallel Scaling Diffs (8T Speedup)

| Suite | Workload | Target | 8T Speedup `prev -> curr` | Δ | Break `prev -> curr` |
| --- | --- | --- | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 4.63x -> 4.53x | -0.10x | no -> no |
| suite-parallel | work_stealing_scale | `rust-native` | 4.75x -> 4.51x | -0.24x | no -> no |
| suite-parallel | work_stealing_scale | `go-native` | 4.80x -> 4.60x | -0.20x | no -> no |
| suite-parallel | work_stealing_scale | `blood-native` | 4.73x -> 4.53x | -0.20x | no -> no |

## Added Workloads

| Suite | Workload | Targets |
| --- | --- | --- |
| suite-parallel | concurrent_sync_pool | `tky-native`, `rust-native`, `go-native` |
| suite-parallel | stream_pipeline | `tky-native`, `rust-native`, `go-native`, `js-node` |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native`, `tky-wasm-cm`, `rust-native`, `go-native`, `js-node` |
| suite-parallel | http_router_event_loop | `tky-native`, `rust-native`, `go-native` |
| suite-std | std_sort | `tky-native`, `tky-wasm-cm`, `tky-wasm-jspi`, `rust-native`, `rust-wasm32-wasip2`, `go-native`, `moonbit-native`, `moonbit-wasm-gc`, `blood-native`, `blood-wasm`, `js-node` |
| suite-std | graph_algo | `tky-native`, `tky-wasm-cm`, `tky-wasm-jspi`, `rust-native`, `rust-wasm32-wasip2`, `go-native`, `moonbit-native`, `moonbit-wasm-gc`, `js-node` |
| suite-std | math_stats_spatial | `tky-native`, `tky-wasm-cm`, `tky-wasm-jspi`, `rust-native`, `rust-wasm32-wasip2`, `go-native`, `moonbit-native`, `moonbit-wasm-gc`, `js-node` |
| suite-std | cred_i18n_obs | `tky-native`, `tky-wasm-jspi`, `rust-native`, `rust-wasm32-wasip2`, `go-native`, `js-node` |
| suite-std | parser_highlight | `tky-native`, `rust-native` |
| suite-std | serde_schema_formats_canonical | `tky-native`, `tky-wasm-cm`, `tky-wasm-jspi`, `rust-native`, `rust-wasm32-wasip2`, `go-native` |
| suite-std | binary_codecs | `tky-native`, `tky-wasm-cm`, `tky-wasm-jspi`, `rust-native`, `rust-wasm32-wasip2`, `go-native` |
| suite-std | sql_sqlite | `tky-native`, `rust-native`, `go-native`, `js-node` |
| suite-std | cli_tgrep | `tky-native`, `blood-native` |
| suite-std | cli_tfd | `tky-native`, `blood-native` |
| suite-std | cli_tdu | `tky-native`, `blood-native` |
| suite-std | cli_tjq | `tky-native`, `blood-native` |
| suite-std | cli_tawk | `tky-native`, `blood-native` |
| suite-ui | ui_markup_base_core | `tky-native`, `tky-wasm-cm`, `rust-native` |

## Removed Workloads

| Suite | Workload | Targets |
| --- | --- | --- |
| suite-mono | mono_generic_container_sort | `tky-native`, `tky-wasm-cm`, `tky-wasm-jspi`, `moonbit-wasm-gc`, `blood-wasm`, `rust-native`, `go-native`, `moonbit-native`, `blood-native`, `js-node` |

