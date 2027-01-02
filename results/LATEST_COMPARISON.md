# Benchmark Run Comparison: `20270101T012509Z-56d107e1` -> `20270102T112037Z-eba487fc`

> **Single-host CPU check passed**: Both `prev` and `curr` ran on **AMD Ryzen 5 9600X 6-Core Processor** (`nixos` -> `nixos`, 12 logical CPUs).

- **Previous**: `20270101T012509Z-56d107e1` (tky `56d107e1`, `results/latest.json`)
- **Current**: `20270102T112037Z-eba487fc` (tky `eba487fc`, `results/runs/20270102T112037Z-eba487fc.json`)
- **Mode**: `significant`
- **CPU Pin**: `off` -> `off`

## Executive Summary

| Metric | Value |
| --- | --- |
| Compare mode | `significant` |
| Summary | correctness=0, regressions=23, improvements=109, inconclusive=15, within_noise=178, unchanged=7 |
| Common / Added / Removed workloads | 43 / 0 / 0 (253 paired rows) |
| `tky-*` runtime geomean speedup | **1.33x** (83 paired rows) |
| `tky-*` runtime median speedup | **1.06x** |
| P0 findings (CRITICAL >=10x) | 122 -> 92 (-30) [crit: 55 -> 37 (-18)] |
| P1 findings | 123 -> 123 (0) |
| Competitor speed gaps (non-JSPI >=1.50x) | runtime=24, compile_cli=9, scaling=0 (separated JSPI=18, Wasm size=148) |
| Fairness verified / pending | 157 -> 171 / 0 -> 0 |
| Perceus RC leaks | 0 -> 0 (0) |
| Aggregate compile time (`tky-*`) | 2001.76 -> 2135.37 ms (+133.61, +6.67%) |
| Aggregate native raw / stripped (`tky-native`) | 74,501,664 -> 52,333,024 B (-22,168,640, -29.76%) / 74,464,320 -> 52,298,720 B (-22,165,600, -29.77%) |
| Aggregate Wasm raw / zst / gz / br (`tky-wasm-*`) | 22,611,044 -> 19,400,427 B (-3,210,617, -14.20%) / 4,250,165 -> 3,862,756 B (-387,409, -9.12%) / 5,839,828 -> 5,253,116 B (-586,712, -10.05%) / 3,972,438 -> 3,612,402 B (-360,036, -9.06%) |
| Aggregate peak RSS (`tky-*`) | 2219256.00 -> 2184008.00 KiB (-35248.00, -1.59%) |

## Correctness Signals

None.

## Significant Improvements

> Showing top 15 of 109 items (sorted by |delta%|). Pass `--all-highlights` to inline all 109 items, or expand the remaining 94 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | runtime | 352.90 -> 38.97 ms (9.06x, -88.96%, p=0.01) |
| suite-std | parser_highlight | `tky-native` | size_raw | 23,563,520 -> 4,219,224 B (-82.09%) |
| suite-std | math_stats_spatial | `tky-wasm-cm` | compile | 10890.91 -> 2001.77 ms (-81.62%) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | runtime | 62.54 -> 12.62 ms (4.96x, -79.82%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-native` | runtime | 122.10 -> 27.39 ms (4.46x, -77.57%, p=0.01) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | runtime | 84.45 -> 23.01 ms (3.67x, -72.75%, p=0.01) |
| suite-std | math_stats_spatial | `tky-native` | runtime | 23.54 -> 6.43 ms (3.66x, -72.68%, p=0.01) |
| suite-std | math_stats_spatial | `tky-wasm-cm` | runtime | 34.59 -> 11.98 ms (2.89x, -65.37%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | runtime | 257.88 -> 92.78 ms (2.78x, -64.02%, p=0.01) |
| suite-std | collections_core | `tky-native` | runtime | 84.96 -> 34.29 ms (2.48x, -59.64%, p=0.01) |
| suite-parallel | http_router_event_loop | `tky-native` | runtime | 96.33 -> 40.33 ms (2.39x, -58.13%, p=0.01) |
| suite-ui | heavy_ui_plot_editor_term | `tky-wasm-cm` | runtime | 217.82 -> 92.89 ms (2.34x, -57.35%, p=0.01) |
| suite-std | collections_core | `tky-wasm-cm` | runtime | 109.41 -> 47.10 ms (2.32x, -56.95%, p=0.01) |
| suite-std | collections_core | `tky-wasm-jspi` | runtime | 223.15 -> 96.80 ms (2.31x, -56.62%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | runtime | 100.46 -> 49.40 ms (2.03x, -50.83%, p=0.01) |

<details>
<summary>Remaining 94 of 109 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-std | serde_schema_formats_canonical | `tky-native` | runtime | 186.35 -> 96.12 ms (1.94x, -48.42%, p=0.01) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | runtime | 285.15 -> 147.40 ms (1.93x, -48.31%, p=0.01) |
| suite-std | serde_schema_formats | `tky-native` | runtime | 184.81 -> 96.30 ms (1.92x, -47.89%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | runtime | 284.58 -> 149.11 ms (1.91x, -47.60%, p=0.01) |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | runtime | 70.98 -> 41.54 ms (1.71x, -41.48%, p=0.01) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | runtime | 370.09 -> 218.48 ms (1.69x, -40.97%, p=0.01) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` | runtime | 373.32 -> 221.31 ms (1.69x, -40.72%, p=0.01) |
| suite-std | parser_highlight | `tky-native` | runtime | 112.06 -> 67.17 ms (1.67x, -40.06%, p=0.01) |
| suite-std | collections_core | `tky-wasm-cm` | size_raw | 592,056 -> 361,833 B (-38.89%) |
| suite-std | std_sort | `tky-native` | size_raw | 228,328 -> 141,048 B (-38.23%) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | size_raw | 2,290,731 -> 1,442,465 B (-37.03%) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | size_raw | 1,890,312 -> 1,198,088 B (-36.62%) |
| suite-std | std_sort | `tky-wasm-jspi` | runtime | 87.96 -> 56.51 ms (1.56x, -35.75%, p=0.01) |
| suite-std | collections_core | `tky-native` | size_raw | 522,008 -> 339,408 B (-34.98%) |
| suite-std | parser_highlight | `tky-native` | compile | 3466.71 -> 2302.52 ms (-33.58%) |
| suite-std | math_stats_spatial | `tky-wasm-cm` | size_raw | 245,869 -> 165,082 B (-32.86%) |
| suite-std | sql_sqlite | `tky-native` | runtime | 42.42 -> 28.51 ms (1.49x, -32.79%, p=0.01) |
| suite-std | math_stats_spatial | `tky-native` | compile | 2734.58 -> 1856.11 ms (-32.12%) |
| suite-std | cred_i18n_obs | `tky-native` | runtime | 45.75 -> 31.10 ms (1.47x, -32.02%, p=0.01) |
| suite-std | std_sort | `tky-native` | runtime | 23.69 -> 17.03 ms (1.39x, -28.11%, p=0.01) |
| suite-std | std_sort | `tky-wasm-cm` | size_raw | 195,159 -> 142,190 B (-27.14%) |
| suite-std | collections_core__dev | `tky-native` | runtime | 149.82 -> 113.65 ms (1.32x, -24.14%, p=0.01) |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | runtime | 199.46 -> 152.96 ms (1.30x, -23.31%, p=0.01) |
| suite-std | std_sort | `tky-wasm-cm` | compile | 666.50 -> 514.49 ms (-22.81%) |
| suite-std | value_parsers | `tky-wasm-cm` | runtime | 43.69 -> 34.35 ms (1.27x, -21.38%, p=0.01) |
| suite-std | value_parsers | `tky-native` | runtime | 27.59 -> 21.78 ms (1.27x, -21.06%, p=0.01) |
| suite-std | collections_core | `tky-wasm-jspi` | size_raw | 418,817 -> 330,762 B (-21.02%) |
| suite-std | std_sort | `tky-native` | compile | 706.64 -> 562.37 ms (-20.42%) |
| suite-std | binary_codecs | `tky-native` | runtime | 64.87 -> 52.44 ms (1.24x, -19.16%, p=0.01) |
| suite-ui | ui_markup_base_core | `tky-native` | runtime | 138.72 -> 112.15 ms (1.24x, -19.15%, p=0.01) |
| suite-std | collections_core__dev | `tky-native` | size_raw | 1,112,560 -> 901,208 B (-19.00%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | size_raw | 39,291 -> 31,873 B (-18.88%) |
| suite-std | std_sort | `tky-wasm-jspi` | size_raw | 170,288 -> 138,207 B (-18.84%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | runtime | 238.90 -> 196.95 ms (1.21x, -17.56%, p=0.01) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | compile | 6767.09 -> 5614.53 ms (-17.03%) |
| suite-std | cred_i18n_obs | `tky-wasm-jspi` | runtime | 180.02 -> 149.88 ms (1.20x, -16.74%, p=0.01) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | compile | 6835.20 -> 5702.09 ms (-16.58%) |
| suite-std | std_sort | `tky-wasm-cm` | runtime | 31.42 -> 26.46 ms (1.19x, -15.79%, p=0.01) |
| suite-std | math_stats_spatial | `tky-native` | size_raw | 257,552 -> 217,352 B (-15.61%) |
| suite-std | binary_codecs | `tky-native` | size_raw | 877,024 -> 743,280 B (-15.25%) |
| suite-std | binary_codecs | `tky-wasm-cm` | size_raw | 879,221 -> 747,902 B (-14.94%) |
| suite-std | binary_codecs | `tky-wasm-jspi` | runtime | 179.04 -> 153.31 ms (1.17x, -14.37%, p=0.01) |
| suite-std | binary_codecs | `tky-wasm-cm` | runtime | 77.25 -> 66.27 ms (1.17x, -14.21%, p=0.01) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | size_raw | 579,805 -> 500,371 B (-13.70%) |
| suite-std | graph_algo | `tky-wasm-cm` | runtime | 33.62 -> 29.23 ms (1.15x, -13.06%, p=0.01) |
| suite-std | cred_i18n_obs | `tky-native` | compile | 4261.67 -> 3718.25 ms (-12.75%) |
| suite-std | collections_core | `tky-wasm-cm` | compile | 2314.65 -> 2035.17 ms (-12.07%) |
| suite-std | cred_i18n_obs | `tky-wasm-jspi` | size_raw | 1,662,469 -> 1,464,196 B (-11.93%) |
| suite-std | binary_codecs | `tky-wasm-jspi` | size_raw | 765,840 -> 674,623 B (-11.91%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | size_raw | 551,530 -> 488,518 B (-11.42%) |
| suite-std | graph_algo | `tky-wasm-jspi` | runtime | 73.53 -> 65.19 ms (1.13x, -11.34%, p=0.01) |
| suite-std | collections_core | `tky-native` | compile | 2168.68 -> 1931.20 ms (-10.95%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | size_raw | 1,493,961 -> 1,332,666 B (-10.80%) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | size_raw | 1,493,961 -> 1,332,666 B (-10.80%) |
| suite-std | graph_algo | `tky-wasm-cm` | size_raw | 571,285 -> 510,266 B (-10.68%) |
| suite-std | cli_tgrep | `tky-native` | compile | 6365.07 -> 5687.19 ms (-10.65%) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | rss | 28796.00 -> 25768.00 KiB (-10.52%) |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | size_raw | 1,645,970 -> 1,473,163 B (-10.50%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | size_raw | 85,736 -> 76,898 B (-10.31%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | size_raw | 85,736 -> 76,898 B (-10.31%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | size_raw | 85,736 -> 76,898 B (-10.31%) |
| suite-std | graph_algo | `tky-wasm-jspi` | size_raw | 560,106 -> 505,205 B (-9.80%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | size_raw | 1,400,188 -> 1,263,945 B (-9.73%) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` | size_raw | 1,400,198 -> 1,263,945 B (-9.73%) |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | size_raw | 169,164 -> 153,000 B (-9.56%) |
| suite-std | cred_i18n_obs | `tky-native` | size_raw | 4,505,768 -> 4,076,424 B (-9.53%) |
| suite-parallel | http_router_event_loop | `tky-native` | size_raw | 4,740,200 -> 4,306,192 B (-9.16%) |
| suite-std | sql_sqlite | `tky-native` | compile | 2505.49 -> 2284.63 ms (-8.82%) |
| suite-std | value_parsers | `tky-wasm-jspi` | size_raw | 834,790 -> 761,478 B (-8.78%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | size_raw | 1,235,295 -> 1,127,287 B (-8.74%) |
| suite-std | value_parsers | `tky-wasm-cm` | size_raw | 944,503 -> 864,022 B (-8.52%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-wasm-cm` | size_raw | 1,261,656 -> 1,155,094 B (-8.45%) |
| suite-std | collections_core__dev | `tky-native` | compile | 1859.07 -> 1709.78 ms (-8.03%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | size_raw | 88,469 -> 81,565 B (-7.80%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | size_raw | 88,469 -> 81,565 B (-7.80%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | size_raw | 88,469 -> 81,565 B (-7.80%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | size_raw | 88,469 -> 81,565 B (-7.80%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | size_raw | 88,469 -> 81,565 B (-7.80%) |
| suite-std | sql_sqlite | `tky-native` | size_raw | 3,198,168 -> 2,954,944 B (-7.61%) |
| suite-std | binary_codecs | `tky-native` | compile | 1935.21 -> 1795.96 ms (-7.20%) |
| suite-std | value_parsers | `tky-wasm-jspi` | runtime | 105.32 -> 98.33 ms (1.07x, -6.64%, p=0.01) |
| suite-std | serde_schema_formats | `tky-native` | size_raw | 1,284,992 -> 1,202,624 B (-6.41%) |
| suite-std | serde_schema_formats_canonical | `tky-native` | size_raw | 1,284,992 -> 1,202,624 B (-6.41%) |
| suite-std | text_unicode_glob_regex | `tky-native` | size_raw | 566,312 -> 530,600 B (-6.31%) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | rss | 25232.00 -> 23780.00 KiB (-5.75%) |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | rss | 25888.00 -> 24440.00 KiB (-5.59%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | rss | 25172.00 -> 23768.00 KiB (-5.58%) |
| suite-parallel | http_router_event_loop | `tky-native` | compile | 5892.52 -> 5570.47 ms (-5.47%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | rss | 21692.00 -> 20544.00 KiB (-5.29%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | rss | 21768.00 -> 20632.00 KiB (-5.22%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | rss | 24848.00 -> 23604.00 KiB (-5.01%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | size_raw | 1,167,968 -> 1,129,840 B (-3.26%) |
| suite-std | cli_tjq | `tky-native` | size_raw | 3,422,784 -> 3,359,656 B (-1.84%) |
| suite-std | cli_tawk | `tky-native` | size_raw | 2,694,752 -> 2,658,664 B (-1.34%) |

</details>

## Significant Regressions

> Showing top 15 of 23 items (sorted by |delta%|). Pass `--all-highlights` to inline all 23 items, or expand the remaining 8 item(s) below.

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | compile | 334.91 -> 416.70 ms (+24.42%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | compile | 334.91 -> 416.70 ms (+24.42%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | compile | 334.91 -> 416.70 ms (+24.42%) |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | compile | 1496.27 -> 1824.25 ms (+21.92%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | compile | 368.60 -> 441.52 ms (+19.78%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | compile | 368.60 -> 441.52 ms (+19.78%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | compile | 368.60 -> 441.52 ms (+19.78%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | compile | 323.48 -> 374.56 ms (+15.79%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | compile | 535.29 -> 614.97 ms (+14.89%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | compile | 535.29 -> 614.97 ms (+14.89%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | compile | 535.29 -> 614.97 ms (+14.89%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | compile | 535.29 -> 614.97 ms (+14.89%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | compile | 535.29 -> 614.97 ms (+14.89%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | compile | 560.63 -> 637.54 ms (+13.72%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | compile | 560.63 -> 637.54 ms (+13.72%) |

<details>
<summary>Remaining 8 of 23 items</summary>

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | compile | 560.63 -> 637.54 ms (+13.72%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | compile | 560.63 -> 637.54 ms (+13.72%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | compile | 560.63 -> 637.54 ms (+13.72%) |
| suite-std | crypto_compress | `tky-native` | compile | 2805.53 -> 2986.32 ms (+6.44%) |
| suite-std | cli_tdu | `tky-native` | runtime | 4.11 -> 4.36 ms (0.94x, +6.08%, p=0.01) |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | rss | 71792.00 -> 75952.00 KiB (+5.79%) |
| suite-std | cli_tawk | `tky-native` | runtime | 4.02 -> 4.19 ms (0.96x, +4.23%, p=0.01) |
| suite-std | cli_tdu | `tky-native` | size_raw | 1,939,488 -> 1,959,408 B (+1.03%) |

</details>

## Competitor Speed Gaps (Current Run vs Faster Peers)

> Surfaces items where the **current run** remains **>= 1.50x slower** than the fastest comparable peer (**P0** >= 5.00x, **P1** >= 2.00x, **Watch** 1.50x–1.99x) alongside the self-trend (`prev -> curr`), so workloads that improved relative to `prev` are not mistaken for competitive parity. `tky-wasm-jspi` startup-floor rows and Wasm-GC size gaps are separated below.

| Suite | Workload | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | ---: | --- | --- | --- |
| suite-parallel | rpc_pubsub | `tky-native` | 29.31 | `go-native` (2.14 ms, **13.70x**) | **P0** | flat 0.98x (28.66 -> 29.31 ms, within noise), still 13.70x slower than go-native |
| suite-ui | media_svg_canvas | `tky-native` | 141.68 | `rust-native` (22.13 ms, **6.40x**) | **P0** | flat 1.03x (145.43 -> 141.68 ms, within noise), still 6.40x slower than rust-native |
| suite-parallel | concurrent_sync_pool | `tky-native` | 22.24 | `go-native` (3.99 ms, **5.57x**) | **P0** | flat 1.00x (22.21 -> 22.24 ms, within noise), still 5.57x slower than go-native |
| suite-std | collections_core__dev | `tky-native` | 113.65 | `go-native` (21.49 ms, **5.29x**) | **P0** | improved 1.32x (149.82 -> 113.65 ms), still 5.29x slower than go-native |
| suite-parallel | stream_pipeline | `tky-native` | 27.25 | `rust-native` (5.61 ms, **4.86x**) | P1 | flat 0.99x (26.97 -> 27.25 ms, within noise), still 4.86x slower than rust-native |
| suite-std | collections_core | `tky-native` | 34.29 | `blood-native` (7.39 ms, **4.64x**) | P1 | improved 2.48x (84.96 -> 34.29 ms), still 4.64x slower than blood-native |
| suite-std | graph_algo | `tky-wasm-cm` | 29.23 | `rust-wasm32-wasip2` (6.71 ms, **4.36x**) | P1 | improved 1.15x (33.62 -> 29.23 ms), still 4.36x slower than rust-wasm32-wasip2 |
| suite-std | binary_codecs | `tky-wasm-cm` | 66.27 | `rust-wasm32-wasip2` (15.62 ms, **4.24x**) | P1 | improved 1.17x (77.25 -> 66.27 ms), still 4.24x slower than rust-wasm32-wasip2 |
| suite-ui | ui_markup_base_core | `tky-native` | 112.15 | `rust-native` (27.88 ms, **4.02x**) | P1 | improved 1.24x (138.72 -> 112.15 ms), still 4.02x slower than rust-native |
| suite-std | collections_core | `tky-wasm-cm` | 47.10 | `blood-wasm` (11.80 ms, **3.99x**) | P1 | improved 2.32x (109.41 -> 47.10 ms), still 3.99x slower than blood-wasm |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | 12.62 | `rust-native` (3.36 ms, **3.76x**) | P1 | improved 4.96x (62.54 -> 12.62 ms), still 3.76x slower than rust-native |
| suite-std | binary_codecs | `tky-native` | 52.44 | `rust-native` (15.06 ms, **3.48x**) | P1 | improved 1.24x (64.87 -> 52.44 ms), still 3.48x slower than rust-native |
| suite-std | graph_algo | `tky-native` | 17.05 | `go-native` (5.23 ms, **3.26x**) | P1 | inconclusive 1.10x (18.69 -> 17.05 ms), still 3.26x slower than go-native |
| suite-std | cred_i18n_obs | `tky-native` | 31.10 | `rust-native` (12.04 ms, **2.58x**) | P1 | improved 1.47x (45.75 -> 31.10 ms), still 2.58x slower than rust-native |
| suite-parallel | http_router_event_loop | `tky-native` | 40.33 | `go-native` (18.31 ms, **2.20x**) | P1 | improved 2.39x (96.33 -> 40.33 ms), still 2.20x slower than go-native |
| suite-std | parser_highlight | `tky-native` | 67.17 | `rust-native` (30.64 ms, **2.19x**) | P1 | improved 1.67x (112.06 -> 67.17 ms), still 2.19x slower than rust-native |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 38.97 | `rust-native` (18.00 ms, **2.17x**) | P1 | improved 9.06x (352.90 -> 38.97 ms), still 2.17x slower than rust-native |
| suite-std | std_sort | `tky-wasm-cm` | 26.46 | `rust-wasm32-wasip2` (12.41 ms, **2.13x**) | P1 | improved 1.19x (31.42 -> 26.46 ms), still 2.13x slower than rust-wasm32-wasip2 |
| suite-std | math_stats_spatial | `tky-wasm-cm` | 11.98 | `rust-wasm32-wasip2` (6.58 ms, **1.82x**) | Watch | improved 2.89x (34.59 -> 11.98 ms), still 1.82x slower than rust-wasm32-wasip2 |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 49.40 | `rust-wasm32-wasip2` (27.25 ms, **1.81x**) | Watch | improved 2.03x (100.46 -> 49.40 ms), still 1.81x slower than rust-wasm32-wasip2 |
| suite-std | value_parsers | `tky-wasm-cm` | 34.35 | `rust-wasm32-wasip2` (19.35 ms, **1.78x**) | Watch | improved 1.27x (43.69 -> 34.35 ms), still 1.78x slower than rust-wasm32-wasip2 |
| suite-std | text_unicode_glob_regex | `tky-native` | 27.39 | `rust-native` (15.79 ms, **1.73x**) | Watch | improved 4.46x (122.10 -> 27.39 ms), still 1.73x slower than rust-native |
| suite-std | std_sort | `tky-native` | 17.03 | `rust-native` (9.87 ms, **1.73x**) | Watch | improved 1.39x (23.69 -> 17.03 ms), still 1.73x slower than rust-native |
| suite-std | math_stats_spatial | `tky-native` | 6.43 | `moonbit-native` (3.75 ms, **1.71x**) | Watch | improved 3.66x (23.54 -> 6.43 ms), still 1.71x slower than moonbit-native |

### Compile & CLI Speed Gaps (`suite-compile` / `cli_commands`)

| Source | Workload | Metric | Target | Current ms | Fastest Peer (ms & ratio) | Severity | Self Trend (prev -> curr) |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| `cli_commands` | dag_65pkg | `test (cold)` | `tky-native` | 856.09 | `js-node` (68.75 ms, **12.45x**) | **P0** | flat 1.01x (861.13 -> 856.09 ms), still 12.45x slower than js-node |
| `cli_commands` | dag_12pkg | `test (cold)` | `tky-native` | 230.42 | `js-node` (66.42 ms, **3.47x**) | P1 | flat 0.98x (225.74 -> 230.42 ms), still 3.47x slower than js-node |
| `cli_commands` | dag_12pkg | `fmt (cold)` | `tky-native` | 6.52 | `go-native` (2.20 ms, **2.96x**) | P1 | regressed 0.91x (5.95 -> 6.52 ms), now 2.96x slower than go-native |
| `cli_commands` | dag_12pkg | `fmt (warm)` | `tky-native` | 4.96 | `go-native` (1.74 ms, **2.85x**) | P1 | regressed 0.93x (4.59 -> 4.96 ms), now 2.85x slower than go-native |
| `cli_commands` | dag_65pkg | `check (cold)` | `tky-native` | 455.97 | `rust-native` (176.58 ms, **2.58x**) | P1 | flat 0.99x (452.59 -> 455.97 ms), still 2.58x slower than rust-native |
| `suite-compile` | minimal_hello | `cold_dev_ms` | `tky-native` | 141.24 | `rust-native` (76.08 ms, **1.86x**) | Watch | flat 1.01x (142.94 -> 141.24 ms), still 1.86x slower than rust-native |
| `cli_commands` | dag_12pkg | `check (cold)` | `tky-native` | 65.40 | `blood-native` (39.94 ms, **1.64x**) | Watch | flat 0.99x (64.96 -> 65.40 ms), still 1.64x slower than blood-native |
| `cli_commands` | dag_12pkg | `check (warm)` | `tky-native` | 4.54 | `blood-native` (2.85 ms, **1.59x**) | Watch | flat 0.99x (4.51 -> 4.54 ms), still 1.59x slower than blood-native |
| `cli_commands` | dag_65pkg | `check (warm)` | `tky-native` | 5.76 | `blood-native` (3.83 ms, **1.50x**) | Watch | flat 0.99x (5.72 -> 5.76 ms), still 1.50x slower than blood-native |

_Separated structural noise: 18 `tky-wasm-jspi` rows (27.10–221.31 ms, 1.63x–9.81x; Node.js 26.09–46.76 ms startup floor) and 148 Wasm `size_*` findings (see `results/reports/latest.md#competitor-speed-gaps-tsukuyomi-slower-than-peers`)._

## Inconclusive / High-Variance

| Suite | Workload | Target | Metric | Change |
| --- | --- | --- | --- | --- |
| suite-std | cli_tgrep | `tky-native` | runtime | 5.94 -> 6.51 ms (0.91x, +9.60%, p=0.22) |
| suite-std | graph_algo | `tky-native` | runtime | 18.69 -> 17.05 ms (1.10x, -8.77%, p=0.10) |
| suite-core | w4_effect_handlers | `tky-native` | runtime | 1.29 -> 1.40 ms (0.92x, +8.53%, p=0.10) |
| suite-core | w5_simd_math | `tky-native` | runtime | 3.83 -> 4.15 ms (0.92x, +8.36%, p=0.22) |
| suite-core | w2_adt_memory__dev | `tky-native` | runtime | 13.34 -> 12.26 ms (1.09x, -8.10%, p=0.84) |
| suite-ui | pokedex_ui | `tky-native` | runtime | 33.79 -> 36.27 ms (0.93x, +7.34%, p=0.10) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | runtime | 33.21 -> 31.31 ms (1.06x, -5.72%, p=0.69) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | runtime | 35.94 -> 37.88 ms (0.95x, +5.40%, p=0.84) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | runtime | 3.42 -> 3.60 ms (0.95x, +5.26%, p=0.55) |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | runtime | 5.13 -> 5.40 ms (0.95x, +5.26%, p=0.46) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | runtime | 28.29 -> 27.10 ms (1.04x, -4.21%, p=0.22) |
| suite-std | cli_tfd | `tky-native` | runtime | 4.78 -> 4.97 ms (0.96x, +3.97%, p=0.06) |
| suite-core | w3_buffer_scan | `tky-native` | runtime | 7.66 -> 7.96 ms (0.96x, +3.92%, p=0.42) |
| suite-mono | mono_aos_struct_scan | `tky-native` | runtime | 9.82 -> 9.49 ms (1.03x, -3.36%, p=0.42) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | runtime | 10.95 -> 10.61 ms (1.03x, -3.11%, p=0.84) |

## Per-Workload Detailed Diff

| Suite | Workload | Target | Runtime `prev -> curr` | Verdict | `tky/go` | `tky/mbt` | `tky/blood` | `tky/rust` | `tky/js` | Peak RSS Δ | Binary & Wasm Size Δ | Compile Time Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| suite-core | w1_pure_cpu | `tky-native` | 95.27 -> 96.38 ms (0.99x, +1.17%) | within_noise (mwu-exact p=0.01) | 0.71x -> 0.71x | 1.16x -> 1.16x | 0.76x -> 0.77x | 1.16x -> 1.17x | 0.36x -> 0.36x | 2384.00 -> 2396.00 KiB (+12.00, +0.50%) | raw 88,400 -> 88,320 B (-80, -0.09%)<br>strip 88,384 -> 88,304 B (-80, -0.09%) | 698.38 -> 696.90 ms (-1.48, -0.21%) |
| suite-core | w1_pure_cpu | `tky-wasm-cm` | 126.26 -> 126.27 ms (1.00x, +0.01%) | within_noise (mwu-exact p=0.84) | - | 0.96x -> 0.95x | 0.85x -> 0.85x | 1.36x -> 1.35x | - | 21692.00 -> 20544.00 KiB (-1148.00, -5.29%) | raw 88,469 -> 81,565 B (-6,904, -7.80%)<br>zst 27,394 -> 25,748 B (-1,646, -6.01%)<br>gz 30,317 -> 29,192 B (-1,125, -3.71%)<br>br 25,673 -> 24,114 B (-1,559, -6.07%) | 560.63 -> 637.54 ms (+76.91, +13.72%) |
| suite-core | w1_pure_cpu | `tky-wasm-jspi` | 154.40 -> 158.56 ms (0.97x, +2.69%) | within_noise (mwu-exact p=0.69) | - | 1.17x -> 1.20x | 1.04x -> 1.06x | 1.66x -> 1.70x | - | 65848.00 -> 65692.00 KiB (-156.00, -0.24%) | raw 61,487 -> 65,035 B (+3,548, +5.77%)<br>zst 21,095 -> 21,254 B (+159, +0.75%)<br>gz 23,268 -> 23,987 B (+719, +3.09%)<br>br 19,890 -> 20,001 B (+111, +0.56%) | 535.29 -> 614.97 ms (+79.68, +14.89%) |
| suite-core | w1_pure_cpu | `rust-wasm32-wasip2` | 92.84 -> 93.35 ms (0.99x, +0.55%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 21544.00 -> 20396.00 KiB (-1148.00, -5.33%) | raw 97,113 -> 74,588 B (-22,525, -23.19%)<br>zst 32,423 -> 27,091 B (-5,332, -16.45%)<br>gz 35,151 -> 29,692 B (-5,459, -15.53%)<br>br 29,978 -> 24,963 B (-5,015, -16.73%) | 9.69 -> 9.95 ms (+0.26, +2.68%) |
| suite-core | w1_pure_cpu | `moonbit-wasm-gc` | 132.18 -> 132.65 ms (1.00x, +0.36%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 18960.00 -> 18324.00 KiB (-636.00, -3.35%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 669.27 -> 673.20 ms (+3.93, +0.59%) |
| suite-core | w1_pure_cpu | `blood-wasm` | 148.28 -> 149.00 ms (1.00x, +0.49%) | within_noise (mwu-exact p=0.17) | - | - | - | - | - | 19624.00 -> 19068.00 KiB (-556.00, -2.83%) | raw 20,548 -> 20,529 B (-19, -0.09%)<br>zst 8,277 -> 8,256 B (-21, -0.25%)<br>gz 9,082 -> 9,068 B (-14, -0.15%)<br>br 7,644 -> 7,595 B (-49, -0.64%) | 3371.31 -> 3310.21 ms (-61.10, -1.81%) |
| suite-core | w1_pure_cpu | `rust-native` | 81.93 -> 82.39 ms (0.99x, +0.56%) | within_noise (mwu-exact p=0.04) | - | - | - | - | - | 2228.00 -> 2280.00 KiB (+52.00, +2.33%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.89 -> 11.96 ms (+1.07, +9.83%) |
| suite-core | w1_pure_cpu | `go-native` | 133.85 -> 134.93 ms (0.99x, +0.81%) | within_noise (mwu-exact p=0.38) | - | - | - | - | - | 2136.00 -> 2200.00 KiB (+64.00, +3.00%) | raw 2,378,819 -> 2,378,819 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.02 -> 52.09 ms (+11.07, +26.99%) |
| suite-core | w1_pure_cpu | `moonbit-native` | 81.89 -> 83.10 ms (0.99x, +1.48%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 2168.00 -> 2336.00 KiB (+168.00, +7.75%) | raw 320,896 -> 321,416 B (+520, +0.16%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1140.74 -> 1122.65 ms (-18.09, -1.59%) |
| suite-core | w1_pure_cpu | `blood-native` | 125.54 -> 124.59 ms (1.01x, -0.76%) | within_noise (mwu-exact p=0.03) | - | - | - | - | - | 1932.00 -> 2008.00 KiB (+76.00, +3.93%) | raw 151,136 -> 149,984 B (-1,152, -0.76%)<br>strip 151,128 -> 149,976 B (-1,152, -0.76%) | 711.35 -> 702.47 ms (-8.88, -1.25%) |
| suite-core | w1_pure_cpu | `js-node` | 265.26 -> 266.93 ms (0.99x, +0.63%) | within_noise (mwu-exact p=0.34) | - | - | - | - | - | 67220.00 -> 66876.00 KiB (-344.00, -0.51%) | - | - |
| suite-core | w2_adt_memory | `tky-native` | 12.02 -> 12.29 ms (0.98x, +2.25%) | within_noise (mwu-exact p=1.00) | 1.28x -> 1.33x | 0.76x -> 0.82x | 1.06x -> 1.02x | 1.04x -> 1.03x | 0.19x -> 0.20x | 20988.00 -> 20976.00 KiB (-12.00, -0.06%) | raw 88,400 -> 88,320 B (-80, -0.09%)<br>strip 88,384 -> 88,304 B (-80, -0.09%) | 698.38 -> 696.90 ms (-1.48, -0.21%) |
| suite-core | w2_adt_memory | `tky-wasm-cm` | 16.98 -> 16.93 ms (1.00x, -0.29%) | within_noise (mwu-exact p=1.00) | - | 1.15x -> 1.24x | 1.09x -> 1.19x | 1.19x -> 1.19x | - | 39968.00 -> 39300.00 KiB (-668.00, -1.67%) | raw 88,469 -> 81,565 B (-6,904, -7.80%)<br>zst 27,394 -> 25,748 B (-1,646, -6.01%)<br>gz 30,317 -> 29,192 B (-1,125, -3.71%)<br>br 25,673 -> 24,114 B (-1,559, -6.07%) | 560.63 -> 637.54 ms (+76.91, +13.72%) |
| suite-core | w2_adt_memory | `tky-wasm-jspi` | 42.68 -> 41.71 ms (1.02x, -2.27%) | within_noise (mwu-exact p=0.31) | - | 2.90x -> 3.04x | 2.73x -> 2.93x | 2.98x -> 2.92x | - | 85080.00 -> 84784.00 KiB (-296.00, -0.35%) | raw 61,487 -> 65,035 B (+3,548, +5.77%)<br>zst 21,095 -> 21,254 B (+159, +0.75%)<br>gz 23,268 -> 23,987 B (+719, +3.09%)<br>br 19,890 -> 20,001 B (+111, +0.56%) | 535.29 -> 614.97 ms (+79.68, +14.89%) |
| suite-core | w2_adt_memory | `rust-wasm32-wasip2` | 14.31 -> 14.28 ms (1.00x, -0.21%) | within_noise (mwu-exact p=0.97) | - | - | - | - | - | 33624.00 -> 32772.00 KiB (-852.00, -2.53%) | raw 97,113 -> 74,588 B (-22,525, -23.19%)<br>zst 32,423 -> 27,091 B (-5,332, -16.45%)<br>gz 35,151 -> 29,692 B (-5,459, -15.53%)<br>br 29,978 -> 24,963 B (-5,015, -16.73%) | 9.69 -> 9.95 ms (+0.26, +2.68%) |
| suite-core | w2_adt_memory | `moonbit-wasm-gc` | 14.71 -> 13.70 ms (1.07x, -6.87%) | improvement (mwu-exact p=0.03) | - | - | - | - | - | 37016.00 -> 36428.00 KiB (-588.00, -1.59%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 669.27 -> 673.20 ms (+3.93, +0.59%) |
| suite-core | w2_adt_memory | `blood-wasm` | 15.61 -> 14.24 ms (1.10x, -8.78%) | inconclusive (mwu-exact p=0.33) | - | - | - | - | - | 31664.00 -> 31012.00 KiB (-652.00, -2.06%) | raw 21,694 -> 21,675 B (-19, -0.09%)<br>zst 8,718 -> 8,698 B (-20, -0.23%)<br>gz 9,593 -> 9,577 B (-16, -0.17%)<br>br 8,009 -> 8,044 B (+35, +0.44%) | 142.83 -> 141.11 ms (-1.72, -1.20%) |
| suite-core | w2_adt_memory | `rust-native` | 11.58 -> 11.92 ms (0.97x, +2.94%) | within_noise (mwu-exact p=0.60) | - | - | - | - | - | 14484.00 -> 14472.00 KiB (-12.00, -0.08%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.89 -> 11.96 ms (+1.07, +9.83%) |
| suite-core | w2_adt_memory | `go-native` | 9.41 -> 9.22 ms (1.02x, -2.02%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 12632.00 -> 12696.00 KiB (+64.00, +0.51%) | raw 2,378,819 -> 2,378,819 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.02 -> 52.09 ms (+11.07, +26.99%) |
| suite-core | w2_adt_memory | `moonbit-native` | 15.74 -> 15.03 ms (1.05x, -4.51%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 20696.00 -> 20720.00 KiB (+24.00, +0.12%) | raw 320,896 -> 321,416 B (+520, +0.16%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1140.74 -> 1122.65 ms (-18.09, -1.59%) |
| suite-core | w2_adt_memory | `blood-native` | 11.39 -> 12.04 ms (0.95x, +5.71%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 14424.00 -> 14424.00 KiB (0.00, 0.00%) | raw 151,136 -> 149,984 B (-1,152, -0.76%)<br>strip 151,128 -> 149,976 B (-1,152, -0.76%) | 711.35 -> 702.47 ms (-8.88, -1.25%) |
| suite-core | w2_adt_memory | `js-node` | 61.98 -> 62.35 ms (0.99x, +0.60%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 107424.00 -> 106476.00 KiB (-948.00, -0.88%) | - | - |
| suite-core | w3_buffer_scan | `tky-native` | 7.66 -> 7.96 ms (0.96x, +3.92%) | inconclusive (mwu-exact p=0.42) | 0.93x -> 0.97x | 1.03x -> 1.09x | 1.06x -> 1.12x | 0.98x -> 1.05x | 0.14x -> 0.14x | 10028.00 -> 9992.00 KiB (-36.00, -0.36%) | raw 88,400 -> 88,320 B (-80, -0.09%)<br>strip 88,384 -> 88,304 B (-80, -0.09%) | 698.38 -> 696.90 ms (-1.48, -0.21%) |
| suite-core | w3_buffer_scan | `tky-wasm-cm` | 10.29 -> 10.55 ms (0.98x, +2.53%) | within_noise (mwu-exact p=1.00) | - | 0.94x -> 0.96x | 0.75x -> 0.76x | 0.95x -> 0.94x | - | 29472.00 -> 28208.00 KiB (-1264.00, -4.29%) | raw 88,469 -> 81,565 B (-6,904, -7.80%)<br>zst 27,394 -> 25,748 B (-1,646, -6.01%)<br>gz 30,317 -> 29,192 B (-1,125, -3.71%)<br>br 25,673 -> 24,114 B (-1,559, -6.07%) | 560.63 -> 637.54 ms (+76.91, +13.72%) |
| suite-core | w3_buffer_scan | `tky-wasm-jspi` | 35.94 -> 37.88 ms (0.95x, +5.40%) | inconclusive (mwu-exact p=0.84) | - | 3.29x -> 3.46x | 2.61x -> 2.72x | 3.30x -> 3.37x | - | 73384.00 -> 73364.00 KiB (-20.00, -0.03%) | raw 61,487 -> 65,035 B (+3,548, +5.77%)<br>zst 21,095 -> 21,254 B (+159, +0.75%)<br>gz 23,268 -> 23,987 B (+719, +3.09%)<br>br 19,890 -> 20,001 B (+111, +0.56%) | 535.29 -> 614.97 ms (+79.68, +14.89%) |
| suite-core | w3_buffer_scan | `rust-wasm32-wasip2` | 10.88 -> 11.23 ms (0.97x, +3.22%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 28880.00 -> 28104.00 KiB (-776.00, -2.69%) | raw 97,113 -> 74,588 B (-22,525, -23.19%)<br>zst 32,423 -> 27,091 B (-5,332, -16.45%)<br>gz 35,151 -> 29,692 B (-5,459, -15.53%)<br>br 29,978 -> 24,963 B (-5,015, -16.73%) | 9.69 -> 9.95 ms (+0.26, +2.68%) |
| suite-core | w3_buffer_scan | `moonbit-wasm-gc` | 10.92 -> 10.95 ms (1.00x, +0.27%) | within_noise (mwu-exact p=0.34) | - | - | - | - | - | 26076.00 -> 25500.00 KiB (-576.00, -2.21%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 669.27 -> 673.20 ms (+3.93, +0.59%) |
| suite-core | w3_buffer_scan | `blood-wasm` | 13.75 -> 13.93 ms (0.99x, +1.31%) | within_noise (mwu-exact p=0.60) | - | - | - | - | - | 26524.00 -> 26276.00 KiB (-248.00, -0.94%) | raw 21,282 -> 21,263 B (-19, -0.09%)<br>zst 8,628 -> 8,615 B (-13, -0.15%)<br>gz 9,467 -> 9,455 B (-12, -0.13%)<br>br 8,005 -> 7,963 B (-42, -0.52%) | 137.99 -> 136.65 ms (-1.34, -0.97%) |
| suite-core | w3_buffer_scan | `rust-native` | 7.78 -> 7.55 ms (1.03x, -2.96%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 9836.00 -> 9880.00 KiB (+44.00, +0.45%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.89 -> 11.96 ms (+1.07, +9.83%) |
| suite-core | w3_buffer_scan | `go-native` | 8.24 -> 8.23 ms (1.00x, -0.12%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 10328.00 -> 10392.00 KiB (+64.00, +0.62%) | raw 2,378,819 -> 2,378,819 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.02 -> 52.09 ms (+11.07, +26.99%) |
| suite-core | w3_buffer_scan | `moonbit-native` | 7.43 -> 7.31 ms (1.02x, -1.62%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 9792.00 -> 9848.00 KiB (+56.00, +0.57%) | raw 320,896 -> 321,416 B (+520, +0.16%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1140.74 -> 1122.65 ms (-18.09, -1.59%) |
| suite-core | w3_buffer_scan | `blood-native` | 7.24 -> 7.08 ms (1.02x, -2.21%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 9688.00 -> 9816.00 KiB (+128.00, +1.32%) | raw 151,136 -> 149,984 B (-1,152, -0.76%)<br>strip 151,128 -> 149,976 B (-1,152, -0.76%) | 711.35 -> 702.47 ms (-8.88, -1.25%) |
| suite-core | w3_buffer_scan | `js-node` | 54.88 -> 55.77 ms (0.98x, +1.62%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 76344.00 -> 76132.00 KiB (-212.00, -0.28%) | - | - |
| suite-core | w4_effect_handlers | `tky-native` | 1.29 -> 1.40 ms (0.92x, +8.53%) | inconclusive (mwu-exact p=0.10) | 0.84x -> 0.85x | 1.02x -> 1.04x | 0.99x -> 1.02x | 0.93x -> 1.02x | 0.05x -> 0.05x | 2488.00 -> 2516.00 KiB (+28.00, +1.13%) | raw 88,400 -> 88,320 B (-80, -0.09%)<br>strip 88,384 -> 88,304 B (-80, -0.09%) | 698.38 -> 696.90 ms (-1.48, -0.21%) |
| suite-core | w4_effect_handlers | `tky-wasm-cm` | 3.42 -> 3.60 ms (0.95x, +5.26%) | inconclusive (mwu-exact p=0.55) | - | 1.23x -> 1.25x | 1.28x -> 1.21x | 0.90x -> 0.91x | - | 21668.00 -> 20908.00 KiB (-760.00, -3.51%) | raw 88,469 -> 81,565 B (-6,904, -7.80%)<br>zst 27,394 -> 25,748 B (-1,646, -6.01%)<br>gz 30,317 -> 29,192 B (-1,125, -3.71%)<br>br 25,673 -> 24,114 B (-1,559, -6.07%) | 560.63 -> 637.54 ms (+76.91, +13.72%) |
| suite-core | w4_effect_handlers | `tky-wasm-jspi` | 28.29 -> 27.10 ms (1.04x, -4.21%) | inconclusive (mwu-exact p=0.22) | - | 10.18x -> 9.41x | 10.56x -> 9.12x | 7.41x -> 6.84x | - | 64272.00 -> 64504.00 KiB (+232.00, +0.36%) | raw 61,487 -> 65,035 B (+3,548, +5.77%)<br>zst 21,095 -> 21,254 B (+159, +0.75%)<br>gz 23,268 -> 23,987 B (+719, +3.09%)<br>br 19,890 -> 20,001 B (+111, +0.56%) | 535.29 -> 614.97 ms (+79.68, +14.89%) |
| suite-core | w4_effect_handlers | `rust-wasm32-wasip2` | 3.82 -> 3.96 ms (0.96x, +3.66%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 21252.00 -> 20524.00 KiB (-728.00, -3.43%) | raw 97,113 -> 74,588 B (-22,525, -23.19%)<br>zst 32,423 -> 27,091 B (-5,332, -16.45%)<br>gz 35,151 -> 29,692 B (-5,459, -15.53%)<br>br 29,978 -> 24,963 B (-5,015, -16.73%) | 9.69 -> 9.95 ms (+0.26, +2.68%) |
| suite-core | w4_effect_handlers | `moonbit-wasm-gc` | 2.78 -> 2.88 ms (0.97x, +3.60%) | inconclusive (mwu-exact p=0.06) | - | - | - | - | - | 19116.00 -> 18160.00 KiB (-956.00, -5.00%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 669.27 -> 673.20 ms (+3.93, +0.59%) |
| suite-core | w4_effect_handlers | `blood-wasm` | 2.68 -> 2.97 ms (0.90x, +10.82%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 19836.00 -> 19192.00 KiB (-644.00, -3.25%) | raw 20,637 -> 20,618 B (-19, -0.09%)<br>zst 8,259 -> 8,244 B (-15, -0.18%)<br>gz 9,074 -> 9,062 B (-12, -0.13%)<br>br 7,623 -> 7,627 B (+4, +0.05%) | 111.33 -> 112.06 ms (+0.73, +0.66%) |
| suite-core | w4_effect_handlers | `rust-native` | 1.38 -> 1.37 ms (1.01x, -0.72%) | within_noise (mwu-exact p=0.74) | - | - | - | - | - | 2216.00 -> 2228.00 KiB (+12.00, +0.54%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.89 -> 11.96 ms (+1.07, +9.83%) |
| suite-core | w4_effect_handlers | `go-native` | 1.54 -> 1.64 ms (0.94x, +6.49%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 2136.00 -> 2200.00 KiB (+64.00, +3.00%) | raw 2,378,819 -> 2,378,819 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.02 -> 52.09 ms (+11.07, +26.99%) |
| suite-core | w4_effect_handlers | `moonbit-native` | 1.27 -> 1.34 ms (0.95x, +5.51%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 2184.00 -> 2312.00 KiB (+128.00, +5.86%) | raw 320,896 -> 321,416 B (+520, +0.16%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1140.74 -> 1122.65 ms (-18.09, -1.59%) |
| suite-core | w4_effect_handlers | `blood-native` | 1.30 -> 1.37 ms (0.95x, +5.38%) | inconclusive (mwu-exact p=0.21) | - | - | - | - | - | 1880.00 -> 1944.00 KiB (+64.00, +3.40%) | raw 151,136 -> 149,984 B (-1,152, -0.76%)<br>strip 151,128 -> 149,976 B (-1,152, -0.76%) | 711.35 -> 702.47 ms (-8.88, -1.25%) |
| suite-core | w4_effect_handlers | `js-node` | 28.47 -> 28.87 ms (0.99x, +1.40%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 60856.00 -> 61480.00 KiB (+624.00, +1.03%) | - | - |
| suite-core | w5_simd_math | `tky-native` | 3.83 -> 4.15 ms (0.92x, +8.36%) | inconclusive (mwu-exact p=0.22) | 0.94x -> 1.00x | 1.04x -> 1.10x | 1.26x -> 1.28x | 0.96x -> 1.01x | 0.10x -> 0.11x | 2360.00 -> 2344.00 KiB (-16.00, -0.68%) | raw 88,400 -> 88,320 B (-80, -0.09%)<br>strip 88,384 -> 88,304 B (-80, -0.09%) | 698.38 -> 696.90 ms (-1.48, -0.21%) |
| suite-core | w5_simd_math | `tky-wasm-cm` | 6.77 -> 6.66 ms (1.02x, -1.62%) | within_noise (mwu-exact p=0.73) | - | 1.19x -> 1.15x | 1.22x -> 1.09x | 1.02x -> 0.99x | - | 21768.00 -> 20632.00 KiB (-1136.00, -5.22%) | raw 88,469 -> 81,565 B (-6,904, -7.80%)<br>zst 27,394 -> 25,748 B (-1,646, -6.01%)<br>gz 30,317 -> 29,192 B (-1,125, -3.71%)<br>br 25,673 -> 24,114 B (-1,559, -6.07%) | 560.63 -> 637.54 ms (+76.91, +13.72%) |
| suite-core | w5_simd_math | `tky-wasm-jspi` | 33.21 -> 31.31 ms (1.06x, -5.72%) | inconclusive (mwu-exact p=0.69) | - | 5.83x -> 5.43x | 5.99x -> 5.12x | 5.00x -> 4.65x | - | 65332.00 -> 65228.00 KiB (-104.00, -0.16%) | raw 61,487 -> 65,035 B (+3,548, +5.77%)<br>zst 21,095 -> 21,254 B (+159, +0.75%)<br>gz 23,268 -> 23,987 B (+719, +3.09%)<br>br 19,890 -> 20,001 B (+111, +0.56%) | 535.29 -> 614.97 ms (+79.68, +14.89%) |
| suite-core | w5_simd_math | `rust-wasm32-wasip2` | 6.64 -> 6.73 ms (0.99x, +1.36%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 21648.00 -> 20496.00 KiB (-1152.00, -5.32%) | raw 97,113 -> 74,588 B (-22,525, -23.19%)<br>zst 32,423 -> 27,091 B (-5,332, -16.45%)<br>gz 35,151 -> 29,692 B (-5,459, -15.53%)<br>br 29,978 -> 24,963 B (-5,015, -16.73%) | 9.69 -> 9.95 ms (+0.26, +2.68%) |
| suite-core | w5_simd_math | `moonbit-wasm-gc` | 5.70 -> 5.77 ms (0.99x, +1.23%) | within_noise (mwu-exact p=0.89) | - | - | - | - | - | 19040.00 -> 18112.00 KiB (-928.00, -4.87%) | raw 2,456 -> 2,456 B (0, 0.00%)<br>zst 1,399 -> 1,399 B (0, 0.00%)<br>gz 1,422 -> 1,422 B (0, 0.00%)<br>br 1,337 -> 1,337 B (0, 0.00%) | 669.27 -> 673.20 ms (+3.93, +0.59%) |
| suite-core | w5_simd_math | `blood-wasm` | 5.54 -> 6.11 ms (0.91x, +10.29%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 19812.00 -> 18896.00 KiB (-916.00, -4.62%) | raw 20,575 -> 20,556 B (-19, -0.09%)<br>zst 8,319 -> 8,308 B (-11, -0.13%)<br>gz 9,134 -> 9,121 B (-13, -0.14%)<br>br 7,684 -> 7,651 B (-33, -0.43%) | 133.89 -> 131.83 ms (-2.06, -1.54%) |
| suite-core | w5_simd_math | `rust-native` | 4.00 -> 4.09 ms (0.98x, +2.25%) | within_noise (mwu-exact p=0.08) | - | - | - | - | - | 2220.00 -> 2232.00 KiB (+12.00, +0.54%) | raw 444,280 -> 444,280 B (0, 0.00%)<br>strip 346,512 -> 346,512 B (0, 0.00%) | 10.89 -> 11.96 ms (+1.07, +9.83%) |
| suite-core | w5_simd_math | `go-native` | 4.06 -> 4.13 ms (0.98x, +1.72%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 2136.00 -> 2200.00 KiB (+64.00, +3.00%) | raw 2,378,819 -> 2,378,819 B (0, 0.00%)<br>strip 1,536,160 -> 1,536,160 B (0, 0.00%) | 41.02 -> 52.09 ms (+11.07, +26.99%) |
| suite-core | w5_simd_math | `moonbit-native` | 3.68 -> 3.78 ms (0.97x, +2.72%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 2184.00 -> 2208.00 KiB (+24.00, +1.10%) | raw 320,896 -> 321,416 B (+520, +0.16%)<br>strip 186,912 -> 186,912 B (0, 0.00%) | 1140.74 -> 1122.65 ms (-18.09, -1.59%) |
| suite-core | w5_simd_math | `blood-native` | 3.03 -> 3.25 ms (0.93x, +7.26%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 1880.00 -> 2072.00 KiB (+192.00, +10.21%) | raw 151,136 -> 149,984 B (-1,152, -0.76%)<br>strip 151,128 -> 149,976 B (-1,152, -0.76%) | 711.35 -> 702.47 ms (-8.88, -1.25%) |
| suite-core | w5_simd_math | `js-node` | 39.91 -> 39.49 ms (1.01x, -1.05%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 69544.00 -> 69296.00 KiB (-248.00, -0.36%) | - | - |
| suite-core | w1_pure_cpu__dev | `tky-native` | 143.47 -> 141.05 ms (1.02x, -1.69%) | within_noise (mwu-exact p=0.02) | 0.97x -> 0.95x | 1.10x -> 1.02x | 0.92x -> 0.90x | 0.92x -> 0.91x | - | 2384.00 -> 2440.00 KiB (+56.00, +2.35%) | raw 104,248 -> 104,456 B (+208, +0.20%)<br>strip 97,264 -> 97,472 B (+208, +0.21%) | 472.82 -> 472.91 ms (+0.09, +0.02%) |
| suite-core | w1_pure_cpu__dev | `rust-native` | 155.79 -> 155.70 ms (1.00x, -0.06%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 2320.00 -> 2296.00 KiB (-24.00, -1.03%) | raw 4,738,736 -> 4,738,760 B (+24, 0.00%)<br>strip 388,776 -> 388,776 B (0, 0.00%) | 10.48 -> 10.82 ms (+0.34, +3.24%) |
| suite-core | w1_pure_cpu__dev | `go-native` | 147.40 -> 147.92 ms (1.00x, +0.35%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 2264.00 -> 2264.00 KiB (0.00, 0.00%) | raw 2,323,846 -> 2,323,846 B (0, 0.00%)<br>strip 1,601,720 -> 1,601,720 B (0, 0.00%) | 53.27 -> 59.72 ms (+6.45, +12.11%) |
| suite-core | w1_pure_cpu__dev | `moonbit-native` | 130.59 -> 138.46 ms (0.94x, +6.03%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 2416.00 -> 2472.00 KiB (+56.00, +2.32%) | raw 865,952 -> 866,440 B (+488, +0.06%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 830.26 -> 825.72 ms (-4.54, -0.55%) |
| suite-core | w1_pure_cpu__dev | `blood-native` | 155.84 -> 157.17 ms (0.99x, +0.85%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 2224.00 -> 2236.00 KiB (+12.00, +0.54%) | raw 406,720 -> 406,760 B (+40, +0.01%)<br>strip 321,744 -> 321,752 B (+8, 0.00%) | 152.63 -> 153.64 ms (+1.01, +0.66%) |
| suite-core | w2_adt_memory__dev | `tky-native` | 13.34 -> 12.26 ms (1.09x, -8.10%) | inconclusive (mwu-exact p=0.84) | 0.93x -> 0.84x | 0.70x -> 0.73x | 0.89x -> 0.83x | 0.71x -> 0.65x | - | 20996.00 -> 20916.00 KiB (-80.00, -0.38%) | raw 104,248 -> 104,456 B (+208, +0.20%)<br>strip 97,264 -> 97,472 B (+208, +0.21%) | 472.82 -> 472.91 ms (+0.09, +0.02%) |
| suite-core | w2_adt_memory__dev | `rust-native` | 18.88 -> 18.86 ms (1.00x, -0.11%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 14624.00 -> 14584.00 KiB (-40.00, -0.27%) | raw 4,738,736 -> 4,738,760 B (+24, 0.00%)<br>strip 388,776 -> 388,776 B (0, 0.00%) | 11.19 -> 10.88 ms (-0.31, -2.77%) |
| suite-core | w2_adt_memory__dev | `go-native` | 14.37 -> 14.64 ms (0.98x, +1.88%) | within_noise (mwu-exact p=0.64) | - | - | - | - | - | 12760.00 -> 12760.00 KiB (0.00, 0.00%) | raw 2,323,846 -> 2,323,846 B (0, 0.00%)<br>strip 1,601,720 -> 1,601,720 B (0, 0.00%) | 18.20 -> 18.51 ms (+0.31, +1.70%) |
| suite-core | w2_adt_memory__dev | `moonbit-native` | 18.98 -> 16.75 ms (1.13x, -11.75%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 20788.00 -> 20812.00 KiB (+24.00, +0.12%) | raw 865,952 -> 866,440 B (+488, +0.06%)<br>strip 163,568 -> 163,568 B (0, 0.00%) | 41.69 -> 41.56 ms (-0.13, -0.31%) |
| suite-core | w2_adt_memory__dev | `blood-native` | 14.92 -> 14.70 ms (1.01x, -1.47%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 14588.00 -> 14656.00 KiB (+68.00, +0.47%) | raw 406,720 -> 406,760 B (+40, +0.01%)<br>strip 321,744 -> 321,752 B (+8, 0.00%) | 16.69 -> 16.59 ms (-0.10, -0.60%) |
| suite-mono | mono_aos_struct_scan | `tky-native` | 9.82 -> 9.49 ms (1.03x, -3.36%) | inconclusive (mwu-exact p=0.42) | 1.06x -> 1.04x | 0.42x -> 0.41x | 1.39x -> 1.37x | 1.18x -> 1.11x | 0.07x -> 0.07x | 9504.00 -> 9572.00 KiB (+68.00, +0.72%) | raw 86,312 -> 86,312 B (0, 0.00%)<br>strip 86,296 -> 86,296 B (0, 0.00%) | 489.67 -> 492.39 ms (+2.72, +0.56%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-cm` | 10.95 -> 10.61 ms (1.03x, -3.11%) | inconclusive (mwu-exact p=0.84) | - | 0.25x -> 0.24x | 0.83x -> 0.81x | 0.88x -> 0.86x | - | 29328.00 -> 28512.00 KiB (-816.00, -2.78%) | raw 85,736 -> 76,898 B (-8,838, -10.31%)<br>zst 26,787 -> 25,194 B (-1,593, -5.95%)<br>gz 29,643 -> 28,433 B (-1,210, -4.08%)<br>br 25,053 -> 23,749 B (-1,304, -5.20%) | 368.60 -> 441.52 ms (+72.92, +19.78%) |
| suite-mono | mono_aos_struct_scan | `tky-wasm-jspi` | 44.82 -> 44.66 ms (1.00x, -0.36%) | within_noise (mwu-exact p=0.69) | - | 1.02x -> 1.01x | 3.40x -> 3.43x | 3.61x -> 3.62x | - | 73944.00 -> 73944.00 KiB (0.00, 0.00%) | raw 67,301 -> 68,658 B (+1,357, +2.02%)<br>zst 22,205 -> 21,965 B (-240, -1.08%)<br>gz 24,690 -> 24,807 B (+117, +0.47%)<br>br 20,802 -> 20,665 B (-137, -0.66%) | 334.91 -> 416.70 ms (+81.79, +24.42%) |
| suite-mono | mono_aos_struct_scan | `rust-wasm32-wasip2` | 12.42 -> 12.33 ms (1.01x, -0.72%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 29088.00 -> 28116.00 KiB (-972.00, -3.34%) | raw 98,647 -> 76,328 B (-22,319, -22.63%)<br>zst 32,599 -> 27,329 B (-5,270, -16.17%)<br>gz 35,393 -> 30,006 B (-5,387, -15.22%)<br>br 30,075 -> 25,157 B (-4,918, -16.35%) | 10.00 -> 9.91 ms (-0.09, -0.90%) |
| suite-mono | mono_aos_struct_scan | `moonbit-wasm-gc` | 43.87 -> 44.15 ms (0.99x, +0.64%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 83792.00 -> 83164.00 KiB (-628.00, -0.75%) | raw 8,015 -> 8,015 B (0, 0.00%)<br>zst 3,529 -> 3,529 B (0, 0.00%)<br>gz 3,694 -> 3,694 B (0, 0.00%)<br>br 3,377 -> 3,377 B (0, 0.00%) | 679.97 -> 671.81 ms (-8.16, -1.20%) |
| suite-mono | mono_aos_struct_scan | `blood-wasm` | 13.20 -> 13.02 ms (1.01x, -1.36%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 27156.00 -> 26388.00 KiB (-768.00, -2.83%) | raw 22,162 -> 22,139 B (-23, -0.10%)<br>zst 9,021 -> 8,998 B (-23, -0.25%)<br>gz 9,894 -> 9,883 B (-11, -0.11%)<br>br 8,403 -> 8,352 B (-51, -0.61%) | 133.13 -> 128.90 ms (-4.23, -3.18%) |
| suite-mono | mono_aos_struct_scan | `rust-native` | 8.35 -> 8.56 ms (0.98x, +2.51%) | within_noise (mwu-exact p=0.21) | - | - | - | - | - | 9872.00 -> 9880.00 KiB (+8.00, +0.08%) | raw 443,424 -> 443,424 B (0, 0.00%)<br>strip 347,360 -> 347,360 B (0, 0.00%) | 10.83 -> 11.73 ms (+0.90, +8.31%) |
| suite-mono | mono_aos_struct_scan | `go-native` | 9.28 -> 9.15 ms (1.01x, -1.40%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 10320.00 -> 10320.00 KiB (0.00, 0.00%) | raw 2,368,443 -> 2,368,443 B (0, 0.00%)<br>strip 1,527,968 -> 1,527,968 B (0, 0.00%) | 42.78 -> 53.02 ms (+10.24, +23.94%) |
| suite-mono | mono_aos_struct_scan | `moonbit-native` | 23.42 -> 23.19 ms (1.01x, -0.98%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 15548.00 -> 15624.00 KiB (+76.00, +0.49%) | raw 319,696 -> 320,216 B (+520, +0.16%)<br>strip 186,960 -> 186,960 B (0, 0.00%) | 1168.35 -> 1167.48 ms (-0.87, -0.07%) |
| suite-mono | mono_aos_struct_scan | `blood-native` | 7.04 -> 6.93 ms (1.02x, -1.56%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 9748.00 -> 9880.00 KiB (+132.00, +1.35%) | raw 154,768 -> 153,616 B (-1,152, -0.74%)<br>strip 154,760 -> 153,608 B (-1,152, -0.74%) | 596.04 -> 593.15 ms (-2.89, -0.48%) |
| suite-mono | mono_aos_struct_scan | `js-node` | 142.65 -> 144.51 ms (0.99x, +1.30%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 254976.00 -> 254232.00 KiB (-744.00, -0.29%) | - | - |
| suite-mono | mono_narrow_array_i8_f32 | `tky-native` | 12.81 -> 12.72 ms (1.01x, -0.70%) | within_noise (mwu-exact p=0.84) | 0.86x -> 0.84x | 0.93x -> 0.92x | 1.24x -> 1.22x | 0.91x -> 0.90x | 0.16x -> 0.16x | 9524.00 -> 9592.00 KiB (+68.00, +0.71%) | raw 86,312 -> 86,312 B (0, 0.00%)<br>strip 86,296 -> 86,296 B (0, 0.00%) | 489.67 -> 492.39 ms (+2.72, +0.56%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-cm` | 15.62 -> 15.77 ms (0.99x, +0.96%) | within_noise (mwu-exact p=0.69) | - | 0.68x -> 0.67x | 1.05x -> 1.05x | 0.82x -> 0.85x | - | 31088.00 -> 30240.00 KiB (-848.00, -2.73%) | raw 85,736 -> 76,898 B (-8,838, -10.31%)<br>zst 26,787 -> 25,194 B (-1,593, -5.95%)<br>gz 29,643 -> 28,433 B (-1,210, -4.08%)<br>br 25,053 -> 23,749 B (-1,304, -5.20%) | 368.60 -> 441.52 ms (+72.92, +19.78%) |
| suite-mono | mono_narrow_array_i8_f32 | `tky-wasm-jspi` | 43.90 -> 43.08 ms (1.02x, -1.87%) | within_noise (mwu-exact p=1.00) | - | 1.90x -> 1.84x | 2.95x -> 2.86x | 2.31x -> 2.31x | - | 77540.00 -> 76004.00 KiB (-1536.00, -1.98%) | raw 67,301 -> 68,658 B (+1,357, +2.02%)<br>zst 22,205 -> 21,965 B (-240, -1.08%)<br>gz 24,690 -> 24,807 B (+117, +0.47%)<br>br 20,802 -> 20,665 B (-137, -0.66%) | 334.91 -> 416.70 ms (+81.79, +24.42%) |
| suite-mono | mono_narrow_array_i8_f32 | `rust-wasm32-wasip2` | 19.03 -> 18.64 ms (1.02x, -2.05%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 30960.00 -> 29512.00 KiB (-1448.00, -4.68%) | raw 98,647 -> 76,328 B (-22,319, -22.63%)<br>zst 32,599 -> 27,329 B (-5,270, -16.17%)<br>gz 35,393 -> 30,006 B (-5,387, -15.22%)<br>br 30,075 -> 25,157 B (-4,918, -16.35%) | 10.00 -> 9.91 ms (-0.09, -0.90%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-wasm-gc` | 23.08 -> 23.40 ms (0.99x, +1.39%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 28124.00 -> 27484.00 KiB (-640.00, -2.28%) | raw 8,015 -> 8,015 B (0, 0.00%)<br>zst 3,529 -> 3,529 B (0, 0.00%)<br>gz 3,694 -> 3,694 B (0, 0.00%)<br>br 3,377 -> 3,377 B (0, 0.00%) | 679.97 -> 671.81 ms (-8.16, -1.20%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-wasm` | 14.89 -> 15.06 ms (0.99x, +1.14%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 27172.00 -> 26348.00 KiB (-824.00, -3.03%) | raw 25,734 -> 25,715 B (-19, -0.07%)<br>zst 9,427 -> 9,413 B (-14, -0.15%)<br>gz 10,434 -> 10,423 B (-11, -0.11%)<br>br 8,749 -> 8,692 B (-57, -0.65%) | 130.80 -> 127.44 ms (-3.36, -2.57%) |
| suite-mono | mono_narrow_array_i8_f32 | `rust-native` | 14.12 -> 14.10 ms (1.00x, -0.14%) | within_noise (mwu-exact p=0.73) | - | - | - | - | - | 11808.00 -> 11800.00 KiB (-8.00, -0.07%) | raw 443,424 -> 443,424 B (0, 0.00%)<br>strip 347,360 -> 347,360 B (0, 0.00%) | 10.83 -> 11.73 ms (+0.90, +8.31%) |
| suite-mono | mono_narrow_array_i8_f32 | `go-native` | 14.86 -> 15.06 ms (0.99x, +1.35%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 12368.00 -> 12240.00 KiB (-128.00, -1.03%) | raw 2,368,443 -> 2,368,443 B (0, 0.00%)<br>strip 1,527,968 -> 1,527,968 B (0, 0.00%) | 42.78 -> 53.02 ms (+10.24, +23.94%) |
| suite-mono | mono_narrow_array_i8_f32 | `moonbit-native` | 13.71 -> 13.81 ms (0.99x, +0.73%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 9804.00 -> 9832.00 KiB (+28.00, +0.29%) | raw 319,696 -> 320,216 B (+520, +0.16%)<br>strip 186,960 -> 186,960 B (0, 0.00%) | 1168.35 -> 1167.48 ms (-0.87, -0.07%) |
| suite-mono | mono_narrow_array_i8_f32 | `blood-native` | 10.31 -> 10.40 ms (0.99x, +0.87%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 9816.00 -> 9820.00 KiB (+4.00, +0.04%) | raw 154,768 -> 153,616 B (-1,152, -0.74%)<br>strip 154,760 -> 153,608 B (-1,152, -0.74%) | 596.04 -> 593.15 ms (-2.89, -0.48%) |
| suite-mono | mono_narrow_array_i8_f32 | `js-node` | 78.21 -> 79.05 ms (0.99x, +1.07%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 78824.00 -> 78144.00 KiB (-680.00, -0.86%) | - | - |
| suite-mono | mono_generic_hof_pipeline | `tky-native` | 5.13 -> 5.40 ms (0.95x, +5.26%) | inconclusive (mwu-exact p=0.46) | 0.91x -> 0.94x | 0.55x -> 0.58x | 1.12x -> 1.13x | 0.94x -> 1.03x | 0.07x -> 0.08x | 8944.00 -> 8976.00 KiB (+32.00, +0.36%) | raw 86,312 -> 86,312 B (0, 0.00%)<br>strip 86,296 -> 86,296 B (0, 0.00%) | 489.67 -> 492.39 ms (+2.72, +0.56%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-cm` | 8.18 -> 8.02 ms (1.02x, -1.96%) | within_noise (mwu-exact p=0.84) | - | 0.45x -> 0.44x | 1.02x -> 0.97x | 1.06x -> 0.94x | - | 30628.00 -> 29900.00 KiB (-728.00, -2.38%) | raw 85,736 -> 76,898 B (-8,838, -10.31%)<br>zst 26,787 -> 25,194 B (-1,593, -5.95%)<br>gz 29,643 -> 28,433 B (-1,210, -4.08%)<br>br 25,053 -> 23,749 B (-1,304, -5.20%) | 368.60 -> 441.52 ms (+72.92, +19.78%) |
| suite-mono | mono_generic_hof_pipeline | `tky-wasm-jspi` | 33.38 -> 33.34 ms (1.00x, -0.12%) | within_noise (mwu-exact p=0.69) | - | 1.83x -> 1.83x | 4.15x -> 4.05x | 4.34x -> 3.91x | - | 75900.00 -> 75256.00 KiB (-644.00, -0.85%) | raw 67,301 -> 68,658 B (+1,357, +2.02%)<br>zst 22,205 -> 21,965 B (-240, -1.08%)<br>gz 24,690 -> 24,807 B (+117, +0.47%)<br>br 20,802 -> 20,665 B (-137, -0.66%) | 334.91 -> 416.70 ms (+81.79, +24.42%) |
| suite-mono | mono_generic_hof_pipeline | `rust-wasm32-wasip2` | 7.69 -> 8.52 ms (0.90x, +10.79%) | inconclusive (mwu-exact p=0.29) | - | - | - | - | - | 33360.00 -> 32252.00 KiB (-1108.00, -3.32%) | raw 98,647 -> 76,328 B (-22,319, -22.63%)<br>zst 32,599 -> 27,329 B (-5,270, -16.17%)<br>gz 35,393 -> 30,006 B (-5,387, -15.22%)<br>br 30,075 -> 25,157 B (-4,918, -16.35%) | 10.00 -> 9.91 ms (-0.09, -0.90%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-wasm-gc` | 18.20 -> 18.20 ms (1.00x, 0.00%) | unchanged (exact) | - | - | - | - | - | 34108.00 -> 33456.00 KiB (-652.00, -1.91%) | raw 8,015 -> 8,015 B (0, 0.00%)<br>zst 3,529 -> 3,529 B (0, 0.00%)<br>gz 3,694 -> 3,694 B (0, 0.00%)<br>br 3,377 -> 3,377 B (0, 0.00%) | 679.97 -> 671.81 ms (-8.16, -1.20%) |
| suite-mono | mono_generic_hof_pipeline | `blood-wasm` | 8.04 -> 8.23 ms (0.98x, +2.36%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 27132.00 -> 26512.00 KiB (-620.00, -2.29%) | raw 22,646 -> 22,637 B (-9, -0.04%)<br>zst 9,129 -> 9,125 B (-4, -0.04%)<br>gz 10,043 -> 10,048 B (+5, +0.05%)<br>br 8,449 -> 8,439 B (-10, -0.12%) | 163.20 -> 162.54 ms (-0.66, -0.40%) |
| suite-mono | mono_generic_hof_pipeline | `rust-native` | 5.43 -> 5.25 ms (1.03x, -3.31%) | inconclusive (mwu-exact p=0.69) | - | - | - | - | - | 13956.00 -> 13976.00 KiB (+20.00, +0.14%) | raw 443,424 -> 443,424 B (0, 0.00%)<br>strip 347,360 -> 347,360 B (0, 0.00%) | 10.83 -> 11.73 ms (+0.90, +8.31%) |
| suite-mono | mono_generic_hof_pipeline | `go-native` | 5.62 -> 5.73 ms (0.98x, +1.96%) | within_noise (mwu-exact p=0.75) | - | - | - | - | - | 14672.00 -> 14672.00 KiB (0.00, 0.00%) | raw 2,368,443 -> 2,368,443 B (0, 0.00%)<br>strip 1,527,968 -> 1,527,968 B (0, 0.00%) | 42.78 -> 53.02 ms (+10.24, +23.94%) |
| suite-mono | mono_generic_hof_pipeline | `moonbit-native` | 9.36 -> 9.33 ms (1.00x, -0.32%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 17504.00 -> 17544.00 KiB (+40.00, +0.23%) | raw 319,696 -> 320,216 B (+520, +0.16%)<br>strip 186,960 -> 186,960 B (0, 0.00%) | 1168.35 -> 1167.48 ms (-0.87, -0.07%) |
| suite-mono | mono_generic_hof_pipeline | `blood-native` | 4.57 -> 4.78 ms (0.96x, +4.60%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 9816.00 -> 9820.00 KiB (+4.00, +0.04%) | raw 154,768 -> 153,616 B (-1,152, -0.74%)<br>strip 154,760 -> 153,608 B (-1,152, -0.74%) | 596.04 -> 593.15 ms (-2.89, -0.48%) |
| suite-mono | mono_generic_hof_pipeline | `js-node` | 68.66 -> 69.74 ms (0.98x, +1.57%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 132068.00 -> 132068.00 KiB (0.00, 0.00%) | - | - |
| suite-parallel | fiber_spawn_join | `tky-native` | 3.35 -> 3.37 ms (0.99x, +0.60%) | within_noise (mwu-exact p=0.76) | 1.08x -> 1.05x | - | 1.07x -> 1.08x | 0.87x -> 0.86x | - | 7468.00 -> 7492.00 KiB (+24.00, +0.32%) | raw 428,320 -> 428,144 B (-176, -0.04%)<br>strip 428,304 -> 428,128 B (-176, -0.04%) | 2394.02 -> 2398.77 ms (+4.75, +0.20%) |
| suite-parallel | fiber_spawn_join | `rust-native` | 3.84 -> 3.93 ms (0.98x, +2.34%) | within_noise (mwu-exact p=0.04) | - | - | - | - | - | 5812.00 -> 5964.00 KiB (+152.00, +2.62%) | raw 1,132,392 -> 1,132,392 B (0, 0.00%)<br>strip 789,344 -> 789,344 B (0, 0.00%) | 19.72 -> 20.46 ms (+0.74, +3.75%) |
| suite-parallel | fiber_spawn_join | `go-native` | 3.10 -> 3.22 ms (0.96x, +3.87%) | regression (mwu-exact p=0.03) | - | - | - | - | - | 5220.00 -> 5156.00 KiB (-64.00, -1.23%) | raw 2,397,297 -> 2,397,297 B (0, 0.00%)<br>strip 1,548,448 -> 1,548,448 B (0, 0.00%) | 40.61 -> 50.75 ms (+10.14, +24.97%) |
| suite-parallel | fiber_spawn_join | `blood-native` | 3.14 -> 3.11 ms (1.01x, -0.96%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 3740.00 -> 3812.00 KiB (+72.00, +1.93%) | raw 487,536 -> 485,040 B (-2,496, -0.51%)<br>strip 487,536 -> 485,040 B (-2,496, -0.51%) | 1370.47 -> 1350.53 ms (-19.94, -1.45%) |
| suite-parallel | parallel_map_chunked | `tky-native` | 2.92 -> 2.87 ms (1.02x, -1.71%) | within_noise (mwu-exact p=1.00) | 1.00x -> 0.96x | - | 1.09x -> 1.03x | 1.07x -> 1.03x | - | 3372.00 -> 3200.00 KiB (-172.00, -5.10%) | raw 428,320 -> 428,144 B (-176, -0.04%)<br>strip 428,304 -> 428,128 B (-176, -0.04%) | 2394.02 -> 2398.77 ms (+4.75, +0.20%) |
| suite-parallel | parallel_map_chunked | `rust-native` | 2.73 -> 2.79 ms (0.98x, +2.20%) | within_noise (mwu-exact p=0.24) | - | - | - | - | - | 3536.00 -> 3584.00 KiB (+48.00, +1.36%) | raw 1,132,392 -> 1,132,392 B (0, 0.00%)<br>strip 789,344 -> 789,344 B (0, 0.00%) | 19.72 -> 20.46 ms (+0.74, +3.75%) |
| suite-parallel | parallel_map_chunked | `go-native` | 2.92 -> 2.99 ms (0.98x, +2.40%) | within_noise (mwu-exact p=0.50) | - | - | - | - | - | 2788.00 -> 2724.00 KiB (-64.00, -2.30%) | raw 2,397,297 -> 2,397,297 B (0, 0.00%)<br>strip 1,548,448 -> 1,548,448 B (0, 0.00%) | 40.61 -> 50.75 ms (+10.14, +24.97%) |
| suite-parallel | parallel_map_chunked | `blood-native` | 2.69 -> 2.80 ms (0.96x, +4.09%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 2964.00 -> 2976.00 KiB (+12.00, +0.40%) | raw 487,536 -> 485,040 B (-2,496, -0.51%)<br>strip 487,536 -> 485,040 B (-2,496, -0.51%) | 1370.47 -> 1350.53 ms (-19.94, -1.45%) |
| suite-parallel | work_stealing_scale | `tky-native` | 3.37 -> 3.44 ms (0.98x, +2.08%) | within_noise (mwu-exact p=0.05) | 0.91x -> 0.91x | - | 1.03x -> 1.03x | 1.01x -> 1.01x | - | 3116.00 -> 3120.00 KiB (+4.00, +0.13%) | raw 428,320 -> 428,144 B (-176, -0.04%)<br>strip 428,304 -> 428,128 B (-176, -0.04%) | 2394.02 -> 2398.77 ms (+4.75, +0.20%) |
| suite-parallel | work_stealing_scale | `rust-native` | 3.34 -> 3.40 ms (0.98x, +1.80%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 3272.00 -> 3340.00 KiB (+68.00, +2.08%) | raw 1,132,392 -> 1,132,392 B (0, 0.00%)<br>strip 789,344 -> 789,344 B (0, 0.00%) | 19.72 -> 20.46 ms (+0.74, +3.75%) |
| suite-parallel | work_stealing_scale | `go-native` | 3.71 -> 3.76 ms (0.99x, +1.35%) | within_noise (mwu-exact p=0.04) | - | - | - | - | - | 2916.00 -> 2852.00 KiB (-64.00, -2.19%) | raw 2,397,297 -> 2,397,297 B (0, 0.00%)<br>strip 1,548,448 -> 1,548,448 B (0, 0.00%) | 40.61 -> 50.75 ms (+10.14, +24.97%) |
| suite-parallel | work_stealing_scale | `blood-native` | 3.28 -> 3.33 ms (0.98x, +1.52%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 2836.00 -> 2848.00 KiB (+12.00, +0.42%) | raw 487,536 -> 485,040 B (-2,496, -0.51%)<br>strip 487,536 -> 485,040 B (-2,496, -0.51%) | 1370.47 -> 1350.53 ms (-19.94, -1.45%) |
| suite-parallel | rpc_pubsub | `tky-native` | 28.66 -> 29.31 ms (0.98x, +2.27%) | within_noise (mwu-exact p=0.55) | 13.85x -> 13.70x | - | - | 9.49x -> 9.55x | 0.68x -> 0.68x | 4724.00 -> 4788.00 KiB (+64.00, +1.35%) | raw 428,320 -> 428,144 B (-176, -0.04%)<br>strip 428,304 -> 428,128 B (-176, -0.04%) | 2394.02 -> 2398.77 ms (+4.75, +0.20%) |
| suite-parallel | rpc_pubsub | `rust-native` | 3.02 -> 3.07 ms (0.98x, +1.66%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 3440.00 -> 3552.00 KiB (+112.00, +3.26%) | raw 1,132,392 -> 1,132,392 B (0, 0.00%)<br>strip 789,344 -> 789,344 B (0, 0.00%) | 19.72 -> 20.46 ms (+0.74, +3.75%) |
| suite-parallel | rpc_pubsub | `go-native` | 2.07 -> 2.14 ms (0.97x, +3.38%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 2276.00 -> 2340.00 KiB (+64.00, +2.81%) | raw 2,397,297 -> 2,397,297 B (0, 0.00%)<br>strip 1,548,448 -> 1,548,448 B (0, 0.00%) | 40.61 -> 50.75 ms (+10.14, +24.97%) |
| suite-parallel | rpc_pubsub | `js-node` | 42.25 -> 43.08 ms (0.98x, +1.96%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 75356.00 -> 75672.00 KiB (+316.00, +0.42%) | - | - |
| suite-parallel | concurrent_sync_pool | `tky-native` | 22.21 -> 22.24 ms (1.00x, +0.14%) | within_noise (mwu-exact p=1.00) | 5.75x -> 5.57x | - | - | 5.31x -> 5.33x | - | 6100.00 -> 5876.00 KiB (-224.00, -3.67%) | raw 343,128 -> 343,128 B (0, 0.00%)<br>strip 343,112 -> 343,112 B (0, 0.00%) | 1859.88 -> 1874.69 ms (+14.81, +0.80%) |
| suite-parallel | concurrent_sync_pool | `rust-native` | 4.18 -> 4.17 ms (1.00x, -0.24%) | within_noise (mwu-exact p=0.75) | - | - | - | - | - | 3956.00 -> 4112.00 KiB (+156.00, +3.94%) | raw 1,020,664 -> 1,020,664 B (0, 0.00%)<br>strip 720,520 -> 720,520 B (0, 0.00%) | 17.63 -> 17.78 ms (+0.15, +0.85%) |
| suite-parallel | concurrent_sync_pool | `go-native` | 3.86 -> 3.99 ms (0.97x, +3.37%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 5212.00 -> 5084.00 KiB (-128.00, -2.46%) | raw 2,385,256 -> 2,385,256 B (0, 0.00%)<br>strip 1,540,256 -> 1,540,256 B (0, 0.00%) | 41.46 -> 52.18 ms (+10.72, +25.86%) |
| suite-parallel | stream_pipeline | `tky-native` | 26.97 -> 27.25 ms (0.99x, +1.04%) | within_noise (mwu-exact p=0.42) | 3.23x -> 3.34x | - | - | 4.72x -> 4.86x | 0.13x -> 0.13x | 4880.00 -> 4696.00 KiB (-184.00, -3.77%) | raw 330,272 -> 330,272 B (0, 0.00%)<br>strip 330,256 -> 330,256 B (0, 0.00%) | 1821.78 -> 1797.71 ms (-24.07, -1.32%) |
| suite-parallel | stream_pipeline | `rust-native` | 5.71 -> 5.61 ms (1.02x, -1.75%) | within_noise (mwu-exact p=0.51) | - | - | - | - | - | 3448.00 -> 3584.00 KiB (+136.00, +3.94%) | raw 917,632 -> 917,632 B (0, 0.00%)<br>strip 644,248 -> 644,248 B (0, 0.00%) | 16.02 -> 16.48 ms (+0.46, +2.87%) |
| suite-parallel | stream_pipeline | `go-native` | 8.36 -> 8.16 ms (1.02x, -2.39%) | within_noise (mwu-exact p=0.38) | - | - | - | - | - | 4064.00 -> 4064.00 KiB (0.00, 0.00%) | raw 2,392,472 -> 2,392,472 B (0, 0.00%)<br>strip 1,544,352 -> 1,544,352 B (0, 0.00%) | 41.66 -> 49.40 ms (+7.74, +18.58%) |
| suite-parallel | stream_pipeline | `js-node` | 211.86 -> 212.26 ms (1.00x, +0.19%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 84360.00 -> 85172.00 KiB (+812.00, +0.96%) | - | - |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-native` | 62.54 -> 12.62 ms (4.96x, -79.82%) | improvement (mwu-exact p=0.01) | 8.53x -> 1.68x | - | - | 15.56x -> 3.76x | 1.87x -> 0.38x | 5360.00 -> 4692.00 KiB (-668.00, -12.46%) | raw 1,890,312 -> 1,198,088 B (-692,224, -36.62%)<br>strip 1,890,296 -> 1,198,072 B (-692,224, -36.62%) | 6767.09 -> 5614.53 ms (-1152.56, -17.03%) |
| suite-parallel | jsonrpc_rpc_dispatch | `tky-wasm-cm` | 84.45 -> 23.01 ms (3.67x, -72.75%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 28796.00 -> 25768.00 KiB (-3028.00, -10.52%) | raw 2,290,731 -> 1,442,465 B (-848,266, -37.03%)<br>zst 297,282 -> 217,579 B (-79,703, -26.81%)<br>gz 506,320 -> 353,000 B (-153,320, -30.28%)<br>br 278,042 -> 202,939 B (-75,103, -27.01%) | 6835.20 -> 5702.09 ms (-1133.11, -16.58%) |
| suite-parallel | jsonrpc_rpc_dispatch | `rust-native` | 4.02 -> 3.36 ms (1.20x, -16.42%) | inconclusive (mwu-exact p=0.69) | - | - | - | - | - | 2676.00 -> 2644.00 KiB (-32.00, -1.20%) | raw 757,296 -> 757,296 B (0, 0.00%)<br>strip 591,888 -> 591,888 B (0, 0.00%) | 17.46 -> 19.48 ms (+2.02, +11.57%) |
| suite-parallel | jsonrpc_rpc_dispatch | `go-native` | 7.33 -> 7.49 ms (0.98x, +2.18%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 7504.00 -> 7632.00 KiB (+128.00, +1.71%) | raw 3,938,650 -> 3,938,650 B (0, 0.00%)<br>strip 2,588,832 -> 2,588,832 B (0, 0.00%) | 52.36 -> 64.92 ms (+12.56, +23.99%) |
| suite-parallel | jsonrpc_rpc_dispatch | `js-node` | 33.39 -> 33.29 ms (1.00x, -0.30%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 66896.00 -> 66456.00 KiB (-440.00, -0.66%) | - | - |
| suite-parallel | http_router_event_loop | `tky-native` | 96.33 -> 40.33 ms (2.39x, -58.13%) | improvement (mwu-exact p=0.01) | 5.23x -> 2.20x | - | - | 5.12x -> 2.15x | - | 6316.00 -> 5600.00 KiB (-716.00, -11.34%) | raw 4,740,200 -> 4,306,192 B (-434,008, -9.16%)<br>strip 4,740,192 -> 4,306,184 B (-434,008, -9.16%) | 5892.52 -> 5570.47 ms (-322.05, -5.47%) |
| suite-parallel | http_router_event_loop | `rust-native` | 18.81 -> 18.72 ms (1.00x, -0.48%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 2900.00 -> 2868.00 KiB (-32.00, -1.10%) | raw 1,011,192 -> 1,011,192 B (0, 0.00%)<br>strip 806,232 -> 806,232 B (0, 0.00%) | 26.44 -> 27.51 ms (+1.07, +4.05%) |
| suite-parallel | http_router_event_loop | `go-native` | 18.42 -> 18.31 ms (1.01x, -0.60%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 12452.00 -> 13052.00 KiB (+600.00, +4.82%) | raw 6,284,002 -> 6,284,002 B (0, 0.00%)<br>strip 4,227,335 -> 4,227,335 B (0, 0.00%) | 103.10 -> 158.47 ms (+55.37, +53.71%) |
| suite-std | std_sort | `tky-native` | 23.69 -> 17.03 ms (1.39x, -28.11%) | improvement (mwu-exact p=0.01) | 1.50x -> 1.07x | 1.44x -> 1.04x | 2.04x -> 1.48x | 2.40x -> 1.73x | 0.38x -> 0.27x | 4272.00 -> 4160.00 KiB (-112.00, -2.62%) | raw 228,328 -> 141,048 B (-87,280, -38.23%)<br>strip 228,312 -> 141,032 B (-87,280, -38.23%) | 706.64 -> 562.37 ms (-144.27, -20.42%) |
| suite-std | std_sort | `tky-wasm-cm` | 31.42 -> 26.46 ms (1.19x, -15.79%) | improvement (mwu-exact p=0.01) | - | 0.96x -> 0.80x | 1.89x -> 1.48x | 2.59x -> 2.13x | - | 25520.00 -> 24460.00 KiB (-1060.00, -4.15%) | raw 195,159 -> 142,190 B (-52,969, -27.14%)<br>zst 43,707 -> 32,827 B (-10,880, -24.89%)<br>gz 54,949 -> 39,868 B (-15,081, -27.45%)<br>br 40,847 -> 30,657 B (-10,190, -24.95%) | 666.50 -> 514.49 ms (-152.01, -22.81%) |
| suite-std | std_sort | `tky-wasm-jspi` | 87.96 -> 56.51 ms (1.56x, -35.75%) | improvement (mwu-exact p=0.01) | - | 2.68x -> 1.72x | 5.29x -> 3.16x | 7.26x -> 4.55x | - | 71132.00 -> 71092.00 KiB (-40.00, -0.06%) | raw 170,288 -> 138,207 B (-32,081, -18.84%)<br>zst 40,392 -> 29,965 B (-10,427, -25.81%)<br>gz 51,070 -> 36,548 B (-14,522, -28.44%)<br>br 37,691 -> 28,068 B (-9,623, -25.53%) | 529.88 -> 509.26 ms (-20.62, -3.89%) |
| suite-std | std_sort | `rust-native` | 9.86 -> 9.87 ms (1.00x, +0.10%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 4188.00 -> 4260.00 KiB (+72.00, +1.72%) | raw 476,832 -> 476,832 B (0, 0.00%)<br>strip 375,520 -> 375,520 B (0, 0.00%) | 13.05 -> 13.01 ms (-0.04, -0.31%) |
| suite-std | std_sort | `rust-wasm32-wasip2` | 12.11 -> 12.41 ms (0.98x, +2.48%) | within_noise (mwu-exact p=0.20) | - | - | - | - | - | 22788.00 -> 21848.00 KiB (-940.00, -4.12%) | raw 122,292 -> 95,652 B (-26,640, -21.78%)<br>zst 38,343 -> 32,719 B (-5,624, -14.67%)<br>gz 42,205 -> 36,361 B (-5,844, -13.85%)<br>br 35,363 -> 30,026 B (-5,337, -15.09%) | 10.73 -> 10.86 ms (+0.13, +1.21%) |
| suite-std | std_sort | `go-native` | 15.80 -> 15.85 ms (1.00x, +0.32%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 6516.00 -> 6388.00 KiB (-128.00, -1.96%) | raw 2,430,177 -> 2,430,177 B (0, 0.00%)<br>strip 1,568,928 -> 1,568,928 B (0, 0.00%) | 43.13 -> 62.32 ms (+19.19, +44.49%) |
| suite-std | std_sort | `moonbit-native` | 16.49 -> 16.39 ms (1.01x, -0.61%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 3508.00 -> 3472.00 KiB (-36.00, -1.03%) | raw 340,744 -> 337,168 B (-3,576, -1.05%)<br>strip 207,392 -> 203,296 B (-4,096, -1.98%) | 1413.94 -> 1383.33 ms (-30.61, -2.16%) |
| suite-std | std_sort | `moonbit-wasm-gc` | 32.88 -> 32.91 ms (1.00x, +0.09%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 25624.00 -> 25204.00 KiB (-420.00, -1.64%) | raw 21,662 -> 21,662 B (0, 0.00%)<br>zst 7,569 -> 7,569 B (0, 0.00%)<br>gz 8,314 -> 8,314 B (0, 0.00%)<br>br 7,123 -> 7,123 B (0, 0.00%) | 677.59 -> 677.63 ms (+0.04, +0.01%) |
| suite-std | std_sort | `blood-native` | 11.60 -> 11.50 ms (1.01x, -0.86%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 2848.00 -> 2916.00 KiB (+68.00, +2.39%) | raw 226,720 -> 225,952 B (-768, -0.34%)<br>strip 226,712 -> 225,944 B (-768, -0.34%) | 926.01 -> 865.79 ms (-60.22, -6.50%) |
| suite-std | std_sort | `blood-wasm` | 16.62 -> 17.88 ms (0.93x, +7.58%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 20544.00 -> 19644.00 KiB (-900.00, -4.38%) | raw 96,194 -> 96,188 B (-6, -0.01%)<br>zst 34,436 -> 34,398 B (-38, -0.11%)<br>gz 38,580 -> 38,550 B (-30, -0.08%)<br>br 31,764 -> 31,779 B (+15, +0.05%) | 504.55 -> 513.09 ms (+8.54, +1.69%) |
| suite-std | std_sort | `js-node` | 62.80 -> 63.45 ms (0.99x, +1.04%) | within_noise (mwu-exact p=0.09) | - | - | - | - | - | 78148.00 -> 78072.00 KiB (-76.00, -0.10%) | - | - |
| suite-std | collections_core | `tky-native` | 84.96 -> 34.29 ms (2.48x, -59.64%) | improvement (mwu-exact p=0.01) | 7.05x -> 2.85x | 4.15x -> 1.69x | 10.74x -> 4.64x | 7.12x -> 2.90x | 1.56x -> 0.62x | 6860.00 -> 6624.00 KiB (-236.00, -3.44%) | raw 522,008 -> 339,408 B (-182,600, -34.98%)<br>strip 521,992 -> 339,392 B (-182,600, -34.98%) | 2168.68 -> 1931.20 ms (-237.48, -10.95%) |
| suite-std | collections_core | `tky-wasm-cm` | 109.41 -> 47.10 ms (2.32x, -56.95%) | improvement (mwu-exact p=0.01) | - | 4.19x -> 1.81x | 9.38x -> 3.99x | 7.89x -> 3.38x | - | 27992.00 -> 26732.00 KiB (-1260.00, -4.50%) | raw 592,056 -> 361,833 B (-230,223, -38.89%)<br>zst 107,022 -> 77,396 B (-29,626, -27.68%)<br>gz 146,278 -> 101,206 B (-45,072, -30.81%)<br>br 99,842 -> 72,590 B (-27,252, -27.30%) | 2314.65 -> 2035.17 ms (-279.48, -12.07%) |
| suite-std | collections_core | `tky-wasm-jspi` | 223.15 -> 96.80 ms (2.31x, -56.62%) | improvement (mwu-exact p=0.01) | - | 8.55x -> 3.72x | 19.12x -> 8.20x | 16.10x -> 6.94x | - | 77784.00 -> 77460.00 KiB (-324.00, -0.42%) | raw 418,817 -> 330,762 B (-88,055, -21.02%)<br>zst 92,375 -> 70,801 B (-21,574, -23.35%)<br>gz 121,037 -> 93,609 B (-27,428, -22.66%)<br>br 86,297 -> 66,530 B (-19,767, -22.91%) | 2061.62 -> 2009.55 ms (-52.07, -2.53%) |
| suite-std | collections_core | `rust-native` | 11.94 -> 11.81 ms (1.01x, -1.09%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 3804.00 -> 3840.00 KiB (+36.00, +0.95%) | raw 491,952 -> 491,952 B (0, 0.00%)<br>strip 382,416 -> 382,416 B (0, 0.00%) | 19.13 -> 18.84 ms (-0.29, -1.52%) |
| suite-std | collections_core | `rust-wasm32-wasip2` | 13.86 -> 13.94 ms (0.99x, +0.58%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 22056.00 -> 21472.00 KiB (-584.00, -2.65%) | raw 122,426 -> 94,086 B (-28,340, -23.15%)<br>zst 37,966 -> 31,670 B (-6,296, -16.58%)<br>gz 41,682 -> 35,048 B (-6,634, -15.92%)<br>br 35,183 -> 29,075 B (-6,108, -17.36%) | 11.94 -> 11.75 ms (-0.19, -1.59%) |
| suite-std | collections_core | `go-native` | 12.05 -> 12.04 ms (1.00x, -0.08%) | within_noise (mwu-exact p=0.65) | - | - | - | - | - | 6956.00 -> 6764.00 KiB (-192.00, -2.76%) | raw 2,409,761 -> 2,409,761 B (0, 0.00%)<br>strip 1,556,640 -> 1,556,640 B (0, 0.00%) | 43.44 -> 57.06 ms (+13.62, +31.35%) |
| suite-std | collections_core | `moonbit-native` | 20.45 -> 20.26 ms (1.01x, -0.93%) | within_noise (mwu-exact p=0.89) | - | - | - | - | - | 4156.00 -> 4140.00 KiB (-16.00, -0.38%) | raw 364,112 -> 364,376 B (+264, +0.07%)<br>strip 227,888 -> 227,888 B (0, 0.00%) | 1545.57 -> 1523.82 ms (-21.75, -1.41%) |
| suite-std | collections_core | `moonbit-wasm-gc` | 26.09 -> 25.99 ms (1.00x, -0.38%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 26952.00 -> 26352.00 KiB (-600.00, -2.23%) | raw 33,391 -> 33,391 B (0, 0.00%)<br>zst 13,086 -> 13,086 B (0, 0.00%)<br>gz 14,319 -> 14,319 B (0, 0.00%)<br>br 12,298 -> 12,298 B (0, 0.00%) | 683.40 -> 706.77 ms (+23.37, +3.42%) |
| suite-std | collections_core | `blood-native` | 7.91 -> 7.39 ms (1.07x, -6.57%) | inconclusive (mwu-exact p=0.60) | - | - | - | - | - | 3016.00 -> 3144.00 KiB (+128.00, +4.24%) | raw 200,968 -> 199,944 B (-1,024, -0.51%)<br>strip 200,960 -> 199,936 B (-1,024, -0.51%) | 745.70 -> 729.11 ms (-16.59, -2.22%) |
| suite-std | collections_core | `blood-wasm` | 11.67 -> 11.80 ms (0.99x, +1.11%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 20832.00 -> 19904.00 KiB (-928.00, -4.45%) | raw 78,570 -> 78,389 B (-181, -0.23%)<br>zst 27,392 -> 27,264 B (-128, -0.47%)<br>gz 30,720 -> 30,589 B (-131, -0.43%)<br>br 25,374 -> 25,262 B (-112, -0.44%) | 342.28 -> 343.53 ms (+1.25, +0.37%) |
| suite-std | collections_core | `js-node` | 54.38 -> 55.28 ms (0.98x, +1.66%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 81464.00 -> 81392.00 KiB (-72.00, -0.09%) | - | - |
| suite-std | graph_algo | `tky-native` | 18.69 -> 17.05 ms (1.10x, -8.77%) | inconclusive (mwu-exact p=0.10) | 3.48x -> 3.26x | 3.22x -> 2.99x | - | 2.95x -> 2.86x | 0.43x -> 0.41x | 4976.00 -> 4916.00 KiB (-60.00, -1.21%) | raw 443,264 -> 442,320 B (-944, -0.21%)<br>strip 443,248 -> 442,304 B (-944, -0.21%) | 2057.03 -> 2038.86 ms (-18.17, -0.88%) |
| suite-std | graph_algo | `tky-wasm-cm` | 33.62 -> 29.23 ms (1.15x, -13.06%) | improvement (mwu-exact p=0.01) | - | 3.42x -> 3.06x | - | 4.89x -> 4.36x | - | 25048.00 -> 24304.00 KiB (-744.00, -2.97%) | raw 571,285 -> 510,266 B (-61,019, -10.68%)<br>zst 98,109 -> 91,974 B (-6,135, -6.25%)<br>gz 141,268 -> 130,324 B (-10,944, -7.75%)<br>br 91,787 -> 86,150 B (-5,637, -6.14%) | 2051.11 -> 2061.60 ms (+10.49, +0.51%) |
| suite-std | graph_algo | `tky-wasm-jspi` | 73.53 -> 65.19 ms (1.13x, -11.34%) | improvement (mwu-exact p=0.01) | - | 7.47x -> 6.83x | - | 10.69x -> 9.72x | - | 76940.00 -> 76664.00 KiB (-276.00, -0.36%) | raw 560,106 -> 505,205 B (-54,901, -9.80%)<br>zst 93,255 -> 88,753 B (-4,502, -4.83%)<br>gz 137,996 -> 128,374 B (-9,622, -6.97%)<br>br 87,570 -> 83,071 B (-4,499, -5.14%) | 2250.85 -> 2231.87 ms (-18.98, -0.84%) |
| suite-std | graph_algo | `rust-native` | 6.33 -> 5.97 ms (1.06x, -5.69%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 3844.00 -> 3836.00 KiB (-8.00, -0.21%) | raw 559,928 -> 559,928 B (0, 0.00%)<br>strip 442,240 -> 442,240 B (0, 0.00%) | 20.07 -> 20.13 ms (+0.06, +0.30%) |
| suite-std | graph_algo | `rust-wasm32-wasip2` | 6.88 -> 6.71 ms (1.03x, -2.47%) | within_noise (mwu-exact p=0.16) | - | - | - | - | - | 22356.00 -> 21556.00 KiB (-800.00, -3.58%) | raw 185,002 -> 151,228 B (-33,774, -18.26%)<br>zst 54,757 -> 47,605 B (-7,152, -13.06%)<br>gz 62,337 -> 54,918 B (-7,419, -11.90%)<br>br 50,679 -> 44,012 B (-6,667, -13.16%) | 13.39 -> 13.69 ms (+0.30, +2.24%) |
| suite-std | graph_algo | `go-native` | 5.37 -> 5.23 ms (1.03x, -2.61%) | within_noise (mwu-exact p=0.04) | - | - | - | - | - | 4988.00 -> 4832.00 KiB (-156.00, -3.13%) | raw 2,490,842 -> 2,490,842 B (0, 0.00%)<br>strip 1,609,888 -> 1,609,888 B (0, 0.00%) | 45.27 -> 73.72 ms (+28.45, +62.85%) |
| suite-std | graph_algo | `moonbit-native` | 5.81 -> 5.70 ms (1.02x, -1.89%) | within_noise (mwu-exact p=0.40) | - | - | - | - | - | 2960.00 -> 3008.00 KiB (+48.00, +1.62%) | raw 373,704 -> 374,136 B (+432, +0.12%)<br>strip 236,064 -> 236,064 B (0, 0.00%) | 1628.04 -> 1586.97 ms (-41.07, -2.52%) |
| suite-std | graph_algo | `moonbit-wasm-gc` | 9.84 -> 9.54 ms (1.03x, -3.05%) | inconclusive (mwu-exact p=0.50) | - | - | - | - | - | 21556.00 -> 21064.00 KiB (-492.00, -2.28%) | raw 39,536 -> 39,536 B (0, 0.00%)<br>zst 13,837 -> 13,837 B (0, 0.00%)<br>gz 15,468 -> 15,468 B (0, 0.00%)<br>br 13,083 -> 13,083 B (0, 0.00%) | 686.75 -> 697.98 ms (+11.23, +1.64%) |
| suite-std | graph_algo | `js-node` | 43.30 -> 41.60 ms (1.04x, -3.93%) | inconclusive (mwu-exact p=0.31) | - | - | - | - | - | 74360.00 -> 73468.00 KiB (-892.00, -1.20%) | - | - |
| suite-std | math_stats_spatial | `tky-native` | 23.54 -> 6.43 ms (3.66x, -72.68%) | improvement (mwu-exact p=0.01) | 5.01x -> 1.41x | 5.62x -> 1.71x | - | 3.76x -> 1.09x | 0.62x -> 0.17x | 2972.00 -> 2868.00 KiB (-104.00, -3.50%) | raw 257,552 -> 217,352 B (-40,200, -15.61%)<br>strip 257,536 -> 217,336 B (-40,200, -15.61%) | 2734.58 -> 1856.11 ms (-878.47, -32.12%) |
| suite-std | math_stats_spatial | `tky-wasm-cm` | 34.59 -> 11.98 ms (2.89x, -65.37%) | improvement (mwu-exact p=0.01) | - | 4.28x -> 1.52x | - | 5.11x -> 1.82x | - | 21676.00 -> 21020.00 KiB (-656.00, -3.03%) | raw 245,869 -> 165,082 B (-80,787, -32.86%)<br>zst 51,979 -> 43,868 B (-8,111, -15.60%)<br>gz 60,551 -> 50,771 B (-9,780, -16.15%)<br>br 47,762 -> 40,983 B (-6,779, -14.19%) | 10890.91 -> 2001.77 ms (-8889.14, -81.62%) |
| suite-std | math_stats_spatial | `tky-wasm-jspi` | 70.98 -> 41.54 ms (1.71x, -41.48%) | improvement (mwu-exact p=0.01) | - | 8.78x -> 5.27x | - | 10.48x -> 6.31x | - | 71792.00 -> 75952.00 KiB (+4160.00, +5.79%) | raw 169,164 -> 153,000 B (-16,164, -9.56%)<br>zst 48,020 -> 41,685 B (-6,335, -13.19%)<br>gz 55,252 -> 48,395 B (-6,857, -12.41%)<br>br 44,026 -> 39,061 B (-4,965, -11.28%) | 1496.27 -> 1824.25 ms (+327.98, +21.92%) |
| suite-std | math_stats_spatial | `rust-native` | 6.26 -> 5.90 ms (1.06x, -5.75%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 2236.00 -> 2304.00 KiB (+68.00, +3.04%) | raw 473,360 -> 473,360 B (0, 0.00%)<br>strip 374,784 -> 374,784 B (0, 0.00%) | 18.85 -> 19.58 ms (+0.73, +3.87%) |
| suite-std | math_stats_spatial | `rust-wasm32-wasip2` | 6.77 -> 6.58 ms (1.03x, -2.81%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 21376.00 -> 20224.00 KiB (-1152.00, -5.39%) | raw 111,234 -> 88,318 B (-22,916, -20.60%)<br>zst 35,389 -> 30,103 B (-5,286, -14.94%)<br>gz 38,629 -> 33,248 B (-5,381, -13.93%)<br>br 32,690 -> 27,669 B (-5,021, -15.36%) | 11.93 -> 12.34 ms (+0.41, +3.44%) |
| suite-std | math_stats_spatial | `go-native` | 4.70 -> 4.56 ms (1.03x, -2.98%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 3496.00 -> 3564.00 KiB (+68.00, +1.95%) | raw 2,428,633 -> 2,428,633 B (0, 0.00%)<br>strip 1,560,736 -> 1,560,736 B (0, 0.00%) | 43.33 -> 63.09 ms (+19.76, +45.60%) |
| suite-std | math_stats_spatial | `moonbit-native` | 4.19 -> 3.75 ms (1.12x, -10.50%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 2280.00 -> 2272.00 KiB (-8.00, -0.35%) | raw 340,536 -> 341,056 B (+520, +0.15%)<br>strip 207,392 -> 207,392 B (0, 0.00%) | 1313.99 -> 1294.99 ms (-19.00, -1.45%) |
| suite-std | math_stats_spatial | `moonbit-wasm-gc` | 8.08 -> 7.88 ms (1.03x, -2.48%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 19084.00 -> 18380.00 KiB (-704.00, -3.69%) | raw 18,038 -> 18,038 B (0, 0.00%)<br>zst 7,401 -> 7,401 B (0, 0.00%)<br>gz 7,946 -> 7,946 B (0, 0.00%)<br>br 7,037 -> 7,037 B (0, 0.00%) | 685.07 -> 674.67 ms (-10.40, -1.52%) |
| suite-std | math_stats_spatial | `js-node` | 37.75 -> 37.14 ms (1.02x, -1.62%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 70080.00 -> 70312.00 KiB (+232.00, +0.33%) | - | - |
| suite-std | cred_i18n_obs | `tky-native` | 45.75 -> 31.10 ms (1.47x, -32.02%) | improvement (mwu-exact p=0.01) | 3.25x -> 2.40x | - | - | 3.48x -> 2.58x | 0.59x -> 0.41x | 6012.00 -> 5564.00 KiB (-448.00, -7.45%) | raw 4,505,768 -> 4,076,424 B (-429,344, -9.53%)<br>strip 4,505,760 -> 4,076,416 B (-429,344, -9.53%) | 4261.67 -> 3718.25 ms (-543.42, -12.75%) |
| suite-std | cred_i18n_obs | `tky-wasm-jspi` | 180.02 -> 149.88 ms (1.20x, -16.74%) | improvement (mwu-exact p=0.01) | - | - | - | 9.16x -> 7.86x | - | 96884.00 -> 96364.00 KiB (-520.00, -0.54%) | raw 1,662,469 -> 1,464,196 B (-198,273, -11.93%)<br>zst 266,964 -> 246,425 B (-20,539, -7.69%)<br>gz 421,511 -> 386,831 B (-34,680, -8.23%)<br>br 246,881 -> 228,686 B (-18,195, -7.37%) | 3619.55 -> 3624.51 ms (+4.96, +0.14%) |
| suite-std | cred_i18n_obs | `rust-native` | 13.15 -> 12.04 ms (1.09x, -8.44%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 3112.00 -> 3168.00 KiB (+56.00, +1.80%) | raw 1,334,512 -> 1,334,512 B (0, 0.00%)<br>strip 1,068,288 -> 1,068,288 B (0, 0.00%) | 37.47 -> 44.64 ms (+7.17, +19.14%) |
| suite-std | cred_i18n_obs | `rust-wasm32-wasip2` | 19.66 -> 19.08 ms (1.03x, -2.95%) | within_noise (mwu-exact p=0.01) | - | - | - | - | - | 22384.00 -> 21456.00 KiB (-928.00, -4.15%) | raw 776,509 -> 659,315 B (-117,194, -15.09%)<br>zst 227,144 -> 207,664 B (-19,480, -8.58%)<br>gz 268,357 -> 246,272 B (-22,085, -8.23%)<br>br 213,159 -> 194,698 B (-18,461, -8.66%) | 31.43 -> 31.53 ms (+0.10, +0.32%) |
| suite-std | cred_i18n_obs | `go-native` | 14.06 -> 12.94 ms (1.09x, -7.97%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 11012.00 -> 10996.00 KiB (-16.00, -0.15%) | raw 5,863,949 -> 5,863,949 B (0, 0.00%)<br>strip 3,911,943 -> 3,911,943 B (0, 0.00%) | 87.93 -> 141.84 ms (+53.91, +61.31%) |
| suite-std | cred_i18n_obs | `js-node` | 77.63 -> 76.67 ms (1.01x, -1.24%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 77356.00 -> 77532.00 KiB (+176.00, +0.23%) | - | - |
| suite-std | text_unicode_glob_regex | `tky-native` | 122.10 -> 27.39 ms (4.46x, -77.57%) | improvement (mwu-exact p=0.01) | 3.48x -> 0.80x | - | - | 7.57x -> 1.73x | 1.30x -> 0.29x | 2856.00 -> 2824.00 KiB (-32.00, -1.12%) | raw 566,312 -> 530,600 B (-35,712, -6.31%)<br>strip 566,296 -> 530,584 B (-35,712, -6.31%) | 2545.17 -> 2596.77 ms (+51.60, +2.03%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-cm` | 100.46 -> 49.40 ms (2.03x, -50.83%) | improvement (mwu-exact p=0.01) | - | - | - | 3.69x -> 1.81x | - | 23180.00 -> 22120.00 KiB (-1060.00, -4.57%) | raw 579,805 -> 500,371 B (-79,434, -13.70%)<br>zst 128,423 -> 118,519 B (-9,904, -7.71%)<br>gz 159,241 -> 145,785 B (-13,456, -8.45%)<br>br 120,591 -> 111,086 B (-9,505, -7.88%) | 2544.92 -> 2588.10 ms (+43.18, +1.70%) |
| suite-std | text_unicode_glob_regex | `tky-wasm-jspi` | 257.88 -> 92.78 ms (2.78x, -64.02%) | improvement (mwu-exact p=0.01) | - | - | - | 9.46x -> 3.40x | - | 74248.00 -> 72612.00 KiB (-1636.00, -2.20%) | raw 551,530 -> 488,518 B (-63,012, -11.42%)<br>zst 127,300 -> 117,733 B (-9,567, -7.52%)<br>gz 158,106 -> 145,307 B (-12,799, -8.10%)<br>br 119,299 -> 110,333 B (-8,966, -7.52%) | 2449.71 -> 2500.76 ms (+51.05, +2.08%) |
| suite-std | text_unicode_glob_regex | `rust-native` | 16.13 -> 15.79 ms (1.02x, -2.11%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 4456.00 -> 4452.00 KiB (-4.00, -0.09%) | raw 3,090,024 -> 3,090,024 B (0, 0.00%)<br>strip 2,377,200 -> 2,377,200 B (0, 0.00%) | 22.19 -> 22.29 ms (+0.10, +0.45%) |
| suite-std | text_unicode_glob_regex | `rust-wasm32-wasip2` | 27.26 -> 27.25 ms (1.00x, -0.04%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 24920.00 -> 23824.00 KiB (-1096.00, -4.40%) | raw 1,713,916 -> 1,520,732 B (-193,184, -11.27%)<br>zst 375,543 -> 350,063 B (-25,480, -6.78%)<br>gz 507,017 -> 476,082 B (-30,935, -6.10%)<br>br 351,222 -> 326,839 B (-24,383, -6.94%) | 15.69 -> 15.23 ms (-0.46, -2.93%) |
| suite-std | text_unicode_glob_regex | `go-native` | 35.06 -> 34.38 ms (1.02x, -1.94%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 8056.00 -> 8296.00 KiB (+240.00, +2.98%) | raw 3,109,860 -> 3,109,860 B (0, 0.00%)<br>strip 2,101,408 -> 2,101,408 B (0, 0.00%) | 51.79 -> 62.28 ms (+10.49, +20.25%) |
| suite-std | text_unicode_glob_regex | `js-node` | 93.98 -> 94.43 ms (1.00x, +0.48%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 77608.00 -> 77176.00 KiB (-432.00, -0.56%) | - | - |
| suite-std | parser_highlight | `tky-native` | 112.06 -> 67.17 ms (1.67x, -40.06%) | improvement (mwu-exact p=0.01) | - | - | - | 3.63x -> 2.19x | - | 8548.00 -> 8040.00 KiB (-508.00, -5.94%) | raw 23,563,520 -> 4,219,224 B (-19,344,296, -82.09%)<br>strip 23,563,512 -> 4,219,216 B (-19,344,296, -82.09%) | 3466.71 -> 2302.52 ms (-1164.19, -33.58%) |
| suite-std | parser_highlight | `rust-native` | 30.88 -> 30.64 ms (1.01x, -0.78%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 6540.00 -> 6680.00 KiB (+140.00, +2.14%) | raw 2,247,624 -> 2,244,808 B (-2,816, -0.13%)<br>strip 1,935,968 -> 1,933,152 B (-2,816, -0.15%) | 28.80 -> 27.42 ms (-1.38, -4.79%) |
| suite-std | serde_schema_formats | `tky-native` | 184.81 -> 96.30 ms (1.92x, -47.89%) | improvement (mwu-exact p=0.01) | 2.22x -> 1.14x | - | - | 2.09x -> 1.08x | - | 3364.00 -> 3288.00 KiB (-76.00, -2.26%) | raw 1,284,992 -> 1,202,624 B (-82,368, -6.41%)<br>strip 1,284,976 -> 1,202,608 B (-82,368, -6.41%) | 3602.99 -> 3563.48 ms (-39.51, -1.10%) |
| suite-std | serde_schema_formats | `tky-wasm-cm` | 284.58 -> 149.11 ms (1.91x, -47.60%) | improvement (mwu-exact p=0.01) | - | - | - | 2.14x -> 1.11x | - | 25172.00 -> 23768.00 KiB (-1404.00, -5.58%) | raw 1,493,961 -> 1,332,666 B (-161,295, -10.80%)<br>zst 261,906 -> 246,658 B (-15,248, -5.82%)<br>gz 373,312 -> 350,936 B (-22,376, -5.99%)<br>br 246,096 -> 231,387 B (-14,709, -5.98%) | 3615.74 -> 3569.11 ms (-46.63, -1.29%) |
| suite-std | serde_schema_formats | `tky-wasm-jspi` | 370.09 -> 218.48 ms (1.69x, -40.97%) | improvement (mwu-exact p=0.01) | - | - | - | 2.78x -> 1.63x | - | 87108.00 -> 82800.00 KiB (-4308.00, -4.95%) | raw 1,400,188 -> 1,263,945 B (-136,243, -9.73%)<br>zst 257,256 -> 241,969 B (-15,287, -5.94%)<br>gz 369,331 -> 345,766 B (-23,565, -6.38%)<br>br 240,933 -> 226,622 B (-14,311, -5.94%) | 3443.49 -> 3436.59 ms (-6.90, -0.20%) |
| suite-std | serde_schema_formats | `rust-native` | 88.60 -> 89.56 ms (0.99x, +1.08%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 4384.00 -> 4516.00 KiB (+132.00, +3.01%) | raw 3,889,000 -> 3,889,000 B (0, 0.00%)<br>strip 2,943,216 -> 2,943,216 B (0, 0.00%) | 5908.13 -> 5894.08 ms (-14.05, -0.24%) |
| suite-std | serde_schema_formats | `rust-wasm32-wasip2` | 133.29 -> 134.29 ms (0.99x, +0.75%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 26780.00 -> 25284.00 KiB (-1496.00, -5.59%) | raw 2,267,407 -> 1,955,663 B (-311,744, -13.75%)<br>zst 486,892 -> 446,500 B (-40,392, -8.30%)<br>gz 660,154 -> 610,722 B (-49,432, -7.49%)<br>br 456,332 -> 419,605 B (-36,727, -8.05%) | 3848.88 -> 3931.63 ms (+82.75, +2.15%) |
| suite-std | serde_schema_formats | `go-native` | 83.29 -> 84.22 ms (0.99x, +1.12%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 11284.00 -> 11040.00 KiB (-244.00, -2.16%) | raw 5,517,914 -> 5,517,914 B (0, 0.00%)<br>strip 3,698,848 -> 3,698,848 B (0, 0.00%) | 64.55 -> 88.14 ms (+23.59, +36.55%) |
| suite-std | serde_schema_formats_canonical | `tky-native` | 186.35 -> 96.12 ms (1.94x, -48.42%) | improvement (mwu-exact p=0.01) | 2.17x -> 1.12x | - | - | 2.10x -> 1.07x | - | 3364.00 -> 3288.00 KiB (-76.00, -2.26%) | raw 1,284,992 -> 1,202,624 B (-82,368, -6.41%)<br>strip 1,284,976 -> 1,202,608 B (-82,368, -6.41%) | 224.81 -> 220.06 ms (-4.75, -2.11%) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-cm` | 285.15 -> 147.40 ms (1.93x, -48.31%) | improvement (mwu-exact p=0.01) | - | - | - | 2.15x -> 1.12x | - | 25232.00 -> 23780.00 KiB (-1452.00, -5.75%) | raw 1,493,961 -> 1,332,666 B (-161,295, -10.80%)<br>zst 261,906 -> 246,658 B (-15,248, -5.82%)<br>gz 373,312 -> 350,936 B (-22,376, -5.99%)<br>br 246,096 -> 231,387 B (-14,709, -5.98%) | 236.02 -> 245.33 ms (+9.31, +3.94%) |
| suite-std | serde_schema_formats_canonical | `tky-wasm-jspi` | 373.32 -> 221.31 ms (1.69x, -40.72%) | improvement (mwu-exact p=0.01) | - | - | - | 2.81x -> 1.68x | - | 84036.00 -> 85056.00 KiB (+1020.00, +1.21%) | raw 1,400,198 -> 1,263,945 B (-136,253, -9.73%)<br>zst 257,258 -> 241,969 B (-15,289, -5.94%)<br>gz 369,335 -> 345,766 B (-23,569, -6.38%)<br>br 241,074 -> 226,622 B (-14,452, -5.99%) | 224.32 -> 233.51 ms (+9.19, +4.10%) |
| suite-std | serde_schema_formats_canonical | `rust-native` | 88.54 -> 90.04 ms (0.98x, +1.69%) | within_noise (mwu-exact p=0.02) | - | - | - | - | - | 4472.00 -> 4340.00 KiB (-132.00, -2.95%) | raw 3,883,080 -> 3,883,080 B (0, 0.00%)<br>strip 2,940,824 -> 2,940,824 B (0, 0.00%) | 23.86 -> 25.02 ms (+1.16, +4.86%) |
| suite-std | serde_schema_formats_canonical | `rust-wasm32-wasip2` | 132.82 -> 131.95 ms (1.01x, -0.66%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 26924.00 -> 25220.00 KiB (-1704.00, -6.33%) | raw 2,268,326 -> 1,959,002 B (-309,324, -13.64%)<br>zst 487,607 -> 447,363 B (-40,244, -8.25%)<br>gz 660,142 -> 611,072 B (-49,070, -7.43%)<br>br 457,124 -> 420,622 B (-36,502, -7.99%) | 22.27 -> 22.40 ms (+0.13, +0.58%) |
| suite-std | serde_schema_formats_canonical | `go-native` | 85.76 -> 85.57 ms (1.00x, -0.22%) | within_noise (mwu-exact p=0.42) | - | - | - | - | - | 11192.00 -> 11044.00 KiB (-148.00, -1.32%) | raw 5,517,914 -> 5,517,914 B (0, 0.00%)<br>strip 3,698,848 -> 3,698,848 B (0, 0.00%) | 70.31 -> 67.38 ms (-2.93, -4.17%) |
| suite-std | binary_codecs | `tky-native` | 64.87 -> 52.44 ms (1.24x, -19.16%) | improvement (mwu-exact p=0.01) | 2.76x -> 2.29x | - | - | 4.16x -> 3.48x | - | 3424.00 -> 3260.00 KiB (-164.00, -4.79%) | raw 877,024 -> 743,280 B (-133,744, -15.25%)<br>strip 877,008 -> 743,264 B (-133,744, -15.25%) | 1935.21 -> 1795.96 ms (-139.25, -7.20%) |
| suite-std | binary_codecs | `tky-wasm-cm` | 77.25 -> 66.27 ms (1.17x, -14.21%) | improvement (mwu-exact p=0.01) | - | - | - | 4.87x -> 4.24x | - | 23092.00 -> 22292.00 KiB (-800.00, -3.46%) | raw 879,221 -> 747,902 B (-131,319, -14.94%)<br>zst 168,554 -> 151,066 B (-17,488, -10.38%)<br>gz 213,507 -> 190,137 B (-23,370, -10.95%)<br>br 158,372 -> 142,006 B (-16,366, -10.33%) | 2672.00 -> 2583.19 ms (-88.81, -3.32%) |
| suite-std | binary_codecs | `tky-wasm-jspi` | 179.04 -> 153.31 ms (1.17x, -14.37%) | improvement (mwu-exact p=0.01) | - | - | - | 11.28x -> 9.81x | - | 80812.00 -> 79064.00 KiB (-1748.00, -2.16%) | raw 765,840 -> 674,623 B (-91,217, -11.91%)<br>zst 167,985 -> 150,825 B (-17,160, -10.22%)<br>gz 209,090 -> 187,674 B (-21,416, -10.24%)<br>br 156,928 -> 141,170 B (-15,758, -10.04%) | 2405.10 -> 2401.24 ms (-3.86, -0.16%) |
| suite-std | binary_codecs | `rust-native` | 15.61 -> 15.06 ms (1.04x, -3.52%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 2612.00 -> 2672.00 KiB (+60.00, +2.30%) | raw 811,872 -> 811,872 B (0, 0.00%)<br>strip 656,152 -> 656,152 B (0, 0.00%) | 27.17 -> 28.44 ms (+1.27, +4.67%) |
| suite-std | binary_codecs | `rust-wasm32-wasip2` | 15.87 -> 15.62 ms (1.02x, -1.58%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 21644.00 -> 20880.00 KiB (-764.00, -3.53%) | raw 390,949 -> 335,370 B (-55,579, -14.22%)<br>zst 122,992 -> 112,390 B (-10,602, -8.62%)<br>gz 139,823 -> 128,549 B (-11,274, -8.06%)<br>br 116,208 -> 106,445 B (-9,763, -8.40%) | 19.90 -> 20.49 ms (+0.59, +2.96%) |
| suite-std | binary_codecs | `go-native` | 23.53 -> 22.89 ms (1.03x, -2.72%) | within_noise (mwu-exact p=0.38) | - | - | - | - | - | 8840.00 -> 8592.00 KiB (-248.00, -2.81%) | raw 3,350,161 -> 3,350,161 B (0, 0.00%)<br>strip 2,183,328 -> 2,183,328 B (0, 0.00%) | 56.60 -> 69.90 ms (+13.30, +23.50%) |
| suite-std | value_parsers | `tky-native` | 27.59 -> 21.78 ms (1.27x, -21.06%) | improvement (mwu-exact p=0.01) | 1.80x -> 1.42x | - | - | 1.77x -> 1.38x | - | 3544.00 -> 3548.00 KiB (+4.00, +0.11%) | raw 917,080 -> 907,984 B (-9,096, -0.99%)<br>strip 917,064 -> 907,968 B (-9,096, -0.99%) | 2796.46 -> 2813.83 ms (+17.37, +0.62%) |
| suite-std | value_parsers | `tky-wasm-cm` | 43.69 -> 34.35 ms (1.27x, -21.38%) | improvement (mwu-exact p=0.01) | - | - | - | 2.24x -> 1.78x | - | 23516.00 -> 22632.00 KiB (-884.00, -3.76%) | raw 944,503 -> 864,022 B (-80,481, -8.52%)<br>zst 188,225 -> 178,466 B (-9,759, -5.18%)<br>gz 237,517 -> 224,846 B (-12,671, -5.33%)<br>br 176,738 -> 167,106 B (-9,632, -5.45%) | 3012.82 -> 2934.76 ms (-78.06, -2.59%) |
| suite-std | value_parsers | `tky-wasm-jspi` | 105.32 -> 98.33 ms (1.07x, -6.64%) | improvement (mwu-exact p=0.01) | - | - | - | 5.39x -> 5.08x | - | 88452.00 -> 87460.00 KiB (-992.00, -1.12%) | raw 834,790 -> 761,478 B (-73,312, -8.78%)<br>zst 186,975 -> 176,030 B (-10,945, -5.85%)<br>gz 228,631 -> 215,862 B (-12,769, -5.58%)<br>br 174,466 -> 164,038 B (-10,428, -5.98%) | 2472.06 -> 2456.80 ms (-15.26, -0.62%) |
| suite-std | value_parsers | `rust-native` | 15.55 -> 15.78 ms (0.99x, +1.48%) | within_noise (mwu-exact p=0.22) | - | - | - | - | - | 3716.00 -> 3956.00 KiB (+240.00, +6.46%) | raw 1,284,560 -> 1,284,560 B (0, 0.00%)<br>strip 1,073,008 -> 1,073,008 B (0, 0.00%) | 37.36 -> 37.92 ms (+0.56, +1.50%) |
| suite-std | value_parsers | `rust-wasm32-wasip2` | 19.53 -> 19.35 ms (1.01x, -0.92%) | within_noise (mwu-exact p=1.00) | - | - | - | - | - | 22308.00 -> 21600.00 KiB (-708.00, -3.17%) | raw 819,280 -> 734,262 B (-85,018, -10.38%)<br>zst 247,767 -> 231,260 B (-16,507, -6.66%)<br>gz 291,186 -> 272,465 B (-18,721, -6.43%)<br>br 231,239 -> 215,346 B (-15,893, -6.87%) | 28.84 -> 29.16 ms (+0.32, +1.11%) |
| suite-std | value_parsers | `go-native` | 15.36 -> 15.31 ms (1.00x, -0.33%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 10672.00 -> 11444.00 KiB (+772.00, +7.23%) | raw 4,464,770 -> 4,464,770 B (0, 0.00%)<br>strip 2,969,863 -> 2,969,863 B (0, 0.00%) | 83.32 -> 118.13 ms (+34.81, +41.78%) |
| suite-std | crypto_compress | `tky-native` | 27.16 -> 27.46 ms (0.99x, +1.10%) | within_noise (mwu-exact p=0.55) | 0.79x -> 0.77x | - | - | 1.42x -> 1.39x | - | 8616.00 -> 8588.00 KiB (-28.00, -0.32%) | raw 5,206,760 -> 5,202,344 B (-4,416, -0.08%)<br>strip 5,206,752 -> 5,202,336 B (-4,416, -0.08%) | 2805.53 -> 2986.32 ms (+180.79, +6.44%) |
| suite-std | crypto_compress | `rust-native` | 19.19 -> 19.79 ms (0.97x, +3.13%) | inconclusive (mwu-exact p=0.84) | - | - | - | - | - | 17096.00 -> 17056.00 KiB (-40.00, -0.23%) | raw 5,627,896 -> 5,644,792 B (+16,896, +0.30%)<br>strip 5,160,888 -> 5,177,912 B (+17,024, +0.33%) | 34.20 -> 34.01 ms (-0.19, -0.56%) |
| suite-std | crypto_compress | `go-native` | 34.29 -> 35.77 ms (0.96x, +4.32%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 44028.00 -> 45212.00 KiB (+1184.00, +2.69%) | raw 7,927,815 -> 7,927,815 B (0, 0.00%)<br>strip 5,447,943 -> 5,447,943 B (0, 0.00%) | 111.45 -> 136.01 ms (+24.56, +22.04%) |
| suite-std | sql_sqlite | `tky-native` | 42.42 -> 28.51 ms (1.49x, -32.79%) | improvement (mwu-exact p=0.01) | 1.09x -> 0.73x | - | - | 1.81x -> 1.25x | 0.62x -> 0.41x | 6020.00 -> 5800.00 KiB (-220.00, -3.65%) | raw 3,198,168 -> 2,954,944 B (-243,224, -7.61%)<br>strip 3,198,160 -> 2,954,936 B (-243,224, -7.61%) | 2505.49 -> 2284.63 ms (-220.86, -8.82%) |
| suite-std | sql_sqlite | `rust-native` | 23.46 -> 22.85 ms (1.03x, -2.60%) | within_noise (mwu-exact p=0.20) | - | - | - | - | - | 4764.00 -> 4660.00 KiB (-104.00, -2.18%) | raw 2,430,744 -> 2,427,176 B (-3,568, -0.15%)<br>strip 2,216,112 -> 2,212,784 B (-3,328, -0.15%) | 19.21 -> 21.94 ms (+2.73, +14.21%) |
| suite-std | sql_sqlite | `go-native` | 38.83 -> 39.02 ms (1.00x, +0.49%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 11224.00 -> 11164.00 KiB (-60.00, -0.53%) | raw 10,339,903 -> 10,339,903 B (0, 0.00%)<br>strip 6,709,511 -> 6,709,511 B (0, 0.00%) | 124.39 -> 145.16 ms (+20.77, +16.70%) |
| suite-std | sql_sqlite | `js-node` | 68.54 -> 68.95 ms (0.99x, +0.60%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 60752.00 -> 60944.00 KiB (+192.00, +0.32%) | - | - |
| suite-std | wasm_boundary_arena | `tky-native` | 4.05 -> 4.15 ms (0.98x, +2.47%) | within_noise (mwu-exact p=0.69) | 0.90x -> 0.93x | 1.00x -> 1.02x | 0.96x -> 0.89x | 0.92x -> 0.98x | 0.13x -> 0.13x | 2032.00 -> 2036.00 KiB (+4.00, +0.20%) | raw 45,552 -> 45,552 B (0, 0.00%)<br>strip 45,536 -> 45,536 B (0, 0.00%) | 421.32 -> 430.04 ms (+8.72, +2.07%) |
| suite-std | wasm_boundary_arena | `tky-wasm-cm` | 6.23 -> 6.17 ms (1.01x, -0.96%) | within_noise (mwu-exact p=0.57) | - | 0.87x -> 0.86x | 1.11x -> 1.08x | 1.04x -> 1.02x | - | 21644.00 -> 20592.00 KiB (-1052.00, -4.86%) | raw 39,291 -> 31,873 B (-7,418, -18.88%)<br>zst 13,595 -> 11,562 B (-2,033, -14.95%)<br>gz 14,321 -> 12,404 B (-1,917, -13.39%)<br>br 12,749 -> 10,895 B (-1,854, -14.54%) | 323.48 -> 374.56 ms (+51.08, +15.79%) |
| suite-std | wasm_boundary_arena | `rust-native` | 4.38 -> 4.23 ms (1.04x, -3.42%) | inconclusive (mwu-exact p=0.42) | - | - | - | - | - | 2220.00 -> 2272.00 KiB (+52.00, +2.34%) | raw 431,280 -> 431,280 B (0, 0.00%)<br>strip 337,752 -> 337,752 B (0, 0.00%) | 13.95 -> 14.86 ms (+0.91, +6.52%) |
| suite-std | wasm_boundary_arena | `rust-wasm32-wasip2` | 5.97 -> 6.05 ms (0.99x, +1.34%) | within_noise (mwu-exact p=0.07) | - | - | - | - | - | 21336.00 -> 20544.00 KiB (-792.00, -3.71%) | raw 78,942 -> 59,601 B (-19,341, -24.50%)<br>zst 25,675 -> 21,048 B (-4,627, -18.02%)<br>gz 28,079 -> 23,256 B (-4,823, -17.18%)<br>br 23,613 -> 19,207 B (-4,406, -18.66%) | 13.34 -> 13.19 ms (-0.15, -1.12%) |
| suite-std | wasm_boundary_arena | `go-native` | 4.48 -> 4.47 ms (1.00x, -0.22%) | within_noise (mwu-exact p=0.84) | - | - | - | - | - | 2120.00 -> 2120.00 KiB (0.00, 0.00%) | raw 2,355,081 -> 2,355,081 B (0, 0.00%)<br>strip 1,519,776 -> 1,519,776 B (0, 0.00%) | 46.50 -> 52.36 ms (+5.86, +12.60%) |
| suite-std | wasm_boundary_arena | `moonbit-native` | 4.06 -> 4.07 ms (1.00x, +0.25%) | within_noise (mwu-exact p=0.73) | - | - | - | - | - | 2132.00 -> 2348.00 KiB (+216.00, +10.13%) | raw 310,360 -> 310,880 B (+520, +0.17%)<br>strip 178,720 -> 178,720 B (0, 0.00%) | 1065.44 -> 1066.88 ms (+1.44, +0.14%) |
| suite-std | wasm_boundary_arena | `moonbit-wasm-gc` | 7.18 -> 7.19 ms (1.00x, +0.14%) | within_noise (mwu-exact p=0.75) | - | - | - | - | - | 18692.00 -> 18200.00 KiB (-492.00, -2.63%) | raw 740 -> 740 B (0, 0.00%)<br>zst 497 -> 497 B (0, 0.00%)<br>gz 501 -> 501 B (0, 0.00%)<br>br 456 -> 456 B (0, 0.00%) | 664.71 -> 681.85 ms (+17.14, +2.58%) |
| suite-std | wasm_boundary_arena | `blood-native` | 4.24 -> 4.66 ms (0.91x, +9.91%) | inconclusive (mwu-exact p=0.22) | - | - | - | - | - | 1916.00 -> 2056.00 KiB (+140.00, +7.31%) | raw 135,424 -> 134,144 B (-1,280, -0.95%)<br>strip 135,416 -> 134,136 B (-1,280, -0.95%) | 493.17 -> 495.94 ms (+2.77, +0.56%) |
| suite-std | wasm_boundary_arena | `blood-wasm` | 5.63 -> 5.73 ms (0.98x, +1.78%) | within_noise (mwu-exact p=0.59) | - | - | - | - | - | 19852.00 -> 19252.00 KiB (-600.00, -3.02%) | raw 21,427 -> 21,395 B (-32, -0.15%)<br>zst 8,521 -> 8,505 B (-16, -0.19%)<br>gz 9,340 -> 9,319 B (-21, -0.22%)<br>br 7,858 -> 7,819 B (-39, -0.50%) | 167.65 -> 175.76 ms (+8.11, +4.84%) |
| suite-std | wasm_boundary_arena | `js-node` | 30.69 -> 31.28 ms (0.98x, +1.92%) | within_noise (mwu-exact p=0.31) | - | - | - | - | - | 64880.00 -> 64292.00 KiB (-588.00, -0.91%) | - | - |
| suite-std | collections_core__dev | `tky-native` | 149.82 -> 113.65 ms (1.32x, -24.14%) | improvement (mwu-exact p=0.01) | 7.09x -> 5.29x | 3.91x -> 2.99x | 5.74x -> 4.30x | 2.82x -> 2.12x | - | 7588.00 -> 7388.00 KiB (-200.00, -2.64%) | raw 1,112,560 -> 901,208 B (-211,352, -19.00%)<br>strip 1,089,776 -> 881,464 B (-208,312, -19.12%) | 1859.07 -> 1709.78 ms (-149.29, -8.03%) |
| suite-std | collections_core__dev | `rust-native` | 53.20 -> 53.59 ms (0.99x, +0.73%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 4060.00 -> 4048.00 KiB (-12.00, -0.30%) | raw 6,126,640 -> 6,126,672 B (+32, 0.00%)<br>strip 579,864 -> 579,864 B (0, 0.00%) | 15.87 -> 15.35 ms (-0.52, -3.28%) |
| suite-std | collections_core__dev | `go-native` | 21.12 -> 21.49 ms (0.98x, +1.75%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 7212.00 -> 7084.00 KiB (-128.00, -1.77%) | raw 2,352,669 -> 2,352,741 B (+72, 0.00%)<br>strip 1,622,168 -> 1,622,168 B (0, 0.00%) | 58.81 -> 67.17 ms (+8.36, +14.22%) |
| suite-std | collections_core__dev | `moonbit-native` | 38.30 -> 38.06 ms (1.01x, -0.63%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 4200.00 -> 4264.00 KiB (+64.00, +1.52%) | raw 1,159,672 -> 1,160,160 B (+488, +0.04%)<br>strip 217,456 -> 217,456 B (0, 0.00%) | 869.94 -> 866.46 ms (-3.48, -0.40%) |
| suite-std | collections_core__dev | `blood-native` | 26.11 -> 26.45 ms (0.99x, +1.30%) | within_noise (mwu-exact p=0.06) | - | - | - | - | - | 3216.00 -> 3348.00 KiB (+132.00, +4.10%) | raw 535,640 -> 535,512 B (-128, -0.02%)<br>strip 405,840 -> 405,712 B (-128, -0.03%) | 356.11 -> 351.88 ms (-4.23, -1.19%) |
| suite-std | cli_tgrep | `tky-native` | 5.94 -> 6.51 ms (0.91x, +9.60%) | inconclusive (mwu-exact p=0.22) | - | - | 1.16x -> 1.07x | - | - | 9212.00 -> 9256.00 KiB (+44.00, +0.48%) | raw 4,621,216 -> 4,604,320 B (-16,896, -0.37%)<br>strip 4,621,208 -> 4,604,312 B (-16,896, -0.37%) | 6365.07 -> 5687.19 ms (-677.88, -10.65%) |
| suite-std | cli_tgrep | `blood-native` | 5.10 -> 6.06 ms (0.84x, +18.82%) | inconclusive (mwu-exact p=0.15) | - | - | - | - | - | 7684.00 -> 7100.00 KiB (-584.00, -7.60%) | raw 4,451,248 -> 4,451,248 B (0, 0.00%)<br>strip 4,451,248 -> 4,451,248 B (0, 0.00%) | - |
| suite-std | cli_tfd | `tky-native` | 4.78 -> 4.97 ms (0.96x, +3.97%) | inconclusive (mwu-exact p=0.06) | - | - | 1.19x -> 1.18x | - | - | 5940.00 -> 5808.00 KiB (-132.00, -2.22%) | raw 2,293,072 -> 2,282,608 B (-10,464, -0.46%)<br>strip 2,293,056 -> 2,282,592 B (-10,464, -0.46%) | 6692.00 -> 6829.69 ms (+137.69, +2.06%) |
| suite-std | cli_tfd | `blood-native` | 4.01 -> 4.20 ms (0.95x, +4.74%) | regression (mwu-exact p=0.02) | - | - | - | - | - | 5028.00 -> 5100.00 KiB (+72.00, +1.43%) | raw 1,801,160 -> 1,801,160 B (0, 0.00%)<br>strip 1,801,160 -> 1,801,160 B (0, 0.00%) | - |
| suite-std | cli_tdu | `tky-native` | 4.11 -> 4.36 ms (0.94x, +6.08%) | regression (mwu-exact p=0.01) | - | - | 1.05x -> 1.02x | - | - | 5336.00 -> 5368.00 KiB (+32.00, +0.60%) | raw 1,939,488 -> 1,959,408 B (+19,920, +1.03%)<br>strip 1,939,472 -> 1,959,392 B (+19,920, +1.03%) | 4813.09 -> 4839.73 ms (+26.64, +0.55%) |
| suite-std | cli_tdu | `blood-native` | 3.91 -> 4.27 ms (0.92x, +9.21%) | regression (mwu-exact p=0.01) | - | - | - | - | - | 4104.00 -> 4020.00 KiB (-84.00, -2.05%) | raw 1,469,432 -> 1,469,432 B (0, 0.00%)<br>strip 1,469,432 -> 1,469,432 B (0, 0.00%) | - |
| suite-std | cli_tjq | `tky-native` | 5.07 -> 5.01 ms (1.01x, -1.18%) | within_noise (mwu-exact p=0.94) | - | - | 1.19x -> 1.08x | - | - | 7304.00 -> 7760.00 KiB (+456.00, +6.24%) | raw 3,422,784 -> 3,359,656 B (-63,128, -1.84%)<br>strip 3,422,768 -> 3,359,640 B (-63,128, -1.84%) | 7387.10 -> 7350.79 ms (-36.31, -0.49%) |
| suite-std | cli_tjq | `blood-native` | 4.27 -> 4.62 ms (0.92x, +8.20%) | inconclusive (mwu-exact p=0.11) | - | - | - | - | - | 5456.00 -> 5084.00 KiB (-372.00, -6.82%) | raw 3,533,512 -> 3,533,512 B (0, 0.00%)<br>strip 3,533,512 -> 3,533,512 B (0, 0.00%) | - |
| suite-std | cli_tawk | `tky-native` | 4.02 -> 4.19 ms (0.96x, +4.23%) | regression (mwu-exact p=0.01) | - | - | 1.08x -> 1.09x | - | - | 5324.00 -> 5376.00 KiB (+52.00, +0.98%) | raw 2,694,752 -> 2,658,664 B (-36,088, -1.34%)<br>strip 2,694,736 -> 2,658,648 B (-36,088, -1.34%) | 5548.87 -> 5530.14 ms (-18.73, -0.34%) |
| suite-std | cli_tawk | `blood-native` | 3.73 -> 3.83 ms (0.97x, +2.68%) | within_noise (mwu-exact p=0.04) | - | - | - | - | - | 3784.00 -> 3744.00 KiB (-40.00, -1.06%) | raw 1,489,752 -> 1,489,752 B (0, 0.00%)<br>strip 1,489,752 -> 1,489,752 B (0, 0.00%) | - |
| suite-ui | pokedex_ui | `tky-native` | 33.79 -> 36.27 ms (0.93x, +7.34%) | inconclusive (mwu-exact p=0.10) | - | - | - | - | - | 4024.00 -> 3964.00 KiB (-60.00, -1.49%) | raw 1,631,552 -> 1,630,608 B (-944, -0.06%)<br>strip 1,631,536 -> 1,630,592 B (-944, -0.06%) | 5440.15 -> 5470.20 ms (+30.05, +0.55%) |
| suite-ui | pokedex_ui | `nsh-native` | 172.48 -> 175.74 ms (0.98x, +1.89%) | within_noise (mwu-exact p=0.15) | - | - | - | - | - | 15528.00 -> 15696.00 KiB (+168.00, +1.08%) | raw 23,302,816 -> 23,308,408 B (+5,592, +0.02%)<br>strip 18,216,672 -> 18,222,304 B (+5,632, +0.03%) | 84.80 -> 88.64 ms (+3.84, +4.53%) |
| suite-ui | pokedex_filter | `tky-native` | 4.84 -> 4.85 ms (1.00x, +0.21%) | within_noise (mwu-exact p=0.55) | - | - | - | 1.24x -> 1.22x | - | 2292.00 -> 2296.00 KiB (+4.00, +0.17%) | raw 120,232 -> 120,248 B (+16, +0.01%)<br>strip 120,216 -> 120,232 B (+16, +0.01%) | 944.76 -> 947.90 ms (+3.14, +0.33%) |
| suite-ui | pokedex_filter | `rust-native` | 3.90 -> 3.96 ms (0.98x, +1.54%) | within_noise (mwu-exact p=0.40) | - | - | - | - | - | 2268.00 -> 2400.00 KiB (+132.00, +5.82%) | raw 564,928 -> 564,928 B (0, 0.00%)<br>strip 446,944 -> 446,944 B (0, 0.00%) | 17.19 -> 17.72 ms (+0.53, +3.08%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-native` | 352.90 -> 38.97 ms (9.06x, -88.96%) | improvement (mwu-exact p=0.01) | - | - | - | 18.87x -> 2.17x | - | 3736.00 -> 3732.00 KiB (-4.00, -0.11%) | raw 1,167,968 -> 1,129,840 B (-38,128, -3.26%)<br>strip 1,167,952 -> 1,129,824 B (-38,128, -3.26%) | 4883.78 -> 4876.83 ms (-6.95, -0.14%) |
| suite-ui | heavy_ui_plot_editor_term | `tky-wasm-cm` | 217.82 -> 92.89 ms (2.34x, -57.35%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 24712.00 -> 23664.00 KiB (-1048.00, -4.24%) | raw 1,261,656 -> 1,155,094 B (-106,562, -8.45%)<br>zst 222,709 -> 209,522 B (-13,187, -5.92%)<br>gz 301,072 -> 283,573 B (-17,499, -5.81%)<br>br 207,325 -> 194,522 B (-12,803, -6.18%) | 4640.77 -> 4658.40 ms (+17.63, +0.38%) |
| suite-ui | heavy_ui_plot_editor_term | `rust-native` | 18.70 -> 18.00 ms (1.04x, -3.74%) | inconclusive (mwu-exact p=0.55) | - | - | - | - | - | 2404.00 -> 2432.00 KiB (+28.00, +1.16%) | raw 618,944 -> 618,944 B (0, 0.00%)<br>strip 492,904 -> 492,904 B (0, 0.00%) | 22.19 -> 22.11 ms (-0.08, -0.36%) |
| suite-ui | media_svg_canvas | `tky-native` | 145.43 -> 141.68 ms (1.03x, -2.58%) | within_noise (mwu-exact p=0.42) | - | - | - | 6.52x -> 6.40x | - | 3996.00 -> 4036.00 KiB (+40.00, +1.00%) | raw 1,106,904 -> 1,104,472 B (-2,432, -0.22%)<br>strip 1,106,888 -> 1,104,456 B (-2,432, -0.22%) | 5293.56 -> 5338.84 ms (+45.28, +0.86%) |
| suite-ui | media_svg_canvas | `tky-wasm-cm` | 238.90 -> 196.95 ms (1.21x, -17.56%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 24848.00 -> 23604.00 KiB (-1244.00, -5.01%) | raw 1,235,295 -> 1,127,287 B (-108,008, -8.74%)<br>zst 199,992 -> 189,510 B (-10,482, -5.24%)<br>gz 288,672 -> 272,138 B (-16,534, -5.73%)<br>br 185,339 -> 175,699 B (-9,640, -5.20%) | 5538.74 -> 5384.96 ms (-153.78, -2.78%) |
| suite-ui | media_svg_canvas | `rust-native` | 22.29 -> 22.13 ms (1.01x, -0.72%) | within_noise (mwu-exact p=0.69) | - | - | - | - | - | 3304.00 -> 3388.00 KiB (+84.00, +2.54%) | raw 792,744 -> 792,744 B (0, 0.00%)<br>strip 647,736 -> 647,736 B (0, 0.00%) | 21.15 -> 20.62 ms (-0.53, -2.51%) |
| suite-ui | ui_markup_base_core | `tky-native` | 138.72 -> 112.15 ms (1.24x, -19.15%) | improvement (mwu-exact p=0.01) | - | - | - | 5.09x -> 4.02x | - | 4292.00 -> 4316.00 KiB (+24.00, +0.56%) | raw 1,563,192 -> 1,556,560 B (-6,632, -0.42%)<br>strip 1,563,176 -> 1,556,544 B (-6,632, -0.42%) | 4144.55 -> 4250.79 ms (+106.24, +2.56%) |
| suite-ui | ui_markup_base_core | `tky-wasm-cm` | 199.46 -> 152.96 ms (1.30x, -23.31%) | improvement (mwu-exact p=0.01) | - | - | - | - | - | 25888.00 -> 24440.00 KiB (-1448.00, -5.59%) | raw 1,645,970 -> 1,473,163 B (-172,807, -10.50%)<br>zst 279,555 -> 264,509 B (-15,046, -5.38%)<br>gz 417,225 -> 387,445 B (-29,780, -7.14%)<br>br 260,307 -> 246,977 B (-13,330, -5.12%) | 5064.87 -> 5077.72 ms (+12.85, +0.25%) |
| suite-ui | ui_markup_base_core | `rust-native` | 27.28 -> 27.88 ms (0.98x, +2.20%) | within_noise (mwu-exact p=0.55) | - | - | - | - | - | 3688.00 -> 3800.00 KiB (+112.00, +3.04%) | raw 1,064,168 -> 1,064,168 B (0, 0.00%)<br>strip 894,584 -> 894,584 B (0, 0.00%) | 26.52 -> 25.11 ms (-1.41, -5.32%) |

## Compile Metric Diffs (`suite-compile`)

| Workload | Target | Cold Release Δ | Warm Leaf Δ | Warm Root Δ | Cold Dev Δ | Warm Leaf Dev Δ | Check Δ | Raw Size Δ | Stripped Size Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minimal_hello | `tky-native` | 257.28 -> 253.77 ms (-3.51, -1.36%) | - | - | 142.94 -> 141.24 ms (-1.70, -1.19%) | - | - | 34,800 -> 34,800 B (0, 0.00%) | 34,784 -> 34,784 B (0, 0.00%) |
| minimal_hello | `tky-wasm-jspi` | 148.28 -> 200.00 ms (+51.72, +34.88%) | - | - | - | - | - | 15,937 -> 18,118 B (+2,181, +13.69%) | - |
| minimal_hello | `tky-wasm-cm` | 139.15 -> 182.32 ms (+43.17, +31.02%) | - | - | - | - | - | 29,230 -> 22,129 B (-7,101, -24.29%) | - |
| minimal_hello | `rust-native` | 1359.03 -> 1375.30 ms (+16.27, +1.20%) | - | - | 75.13 -> 76.08 ms (+0.95, +1.26%) | - | - | 429,712 -> 429,712 B (0, 0.00%) | 336,384 -> 336,384 B (0, 0.00%) |
| minimal_hello | `rust-wasm32-wasip2` | 193.76 -> 193.61 ms (-0.15, -0.08%) | - | - | - | - | - | 77,188 -> 58,093 B (-19,095, -24.74%) | - |
| minimal_hello | `go-native` | 1393.63 -> 1389.14 ms (-4.49, -0.32%) | - | - | 988.70 -> 1013.60 ms (+24.90, +2.52%) | - | - | 2,337,716 -> 2,337,716 B (0, 0.00%) | 1,507,488 -> 1,507,488 B (0, 0.00%) |
| minimal_hello | `moonbit-native` | 986.27 -> 959.50 ms (-26.77, -2.71%) | - | - | 804.82 -> 785.40 ms (-19.42, -2.41%) | - | - | 304,424 -> 304,944 B (+520, +0.17%) | 174,576 -> 174,576 B (0, 0.00%) |
| minimal_hello | `moonbit-wasm-gc` | 648.43 -> 657.13 ms (+8.70, +1.34%) | - | - | - | - | - | 369 -> 369 B (0, 0.00%) | - |
| minimal_hello | `blood-native` | 609.66 -> 595.19 ms (-14.47, -2.37%) | - | - | 227.21 -> 240.75 ms (+13.54, +5.96%) | - | - | 99,656 -> 98,360 B (-1,296, -1.30%) | 99,648 -> 98,352 B (-1,296, -1.30%) |
| minimal_hello | `blood-wasm` | 3374.03 -> 3342.27 ms (-31.76, -0.94%) | - | - | - | - | - | 2,974 -> 2,959 B (-15, -0.50%) | - |
| dag_12pkg | `tky-native` | 312.00 -> 314.62 ms (+2.62, +0.84%) | 116.47 -> 119.12 ms (+2.65, +2.28%) | 49.79 -> 50.87 ms (+1.08, +2.17%) | 208.51 -> 214.71 ms (+6.20, +2.97%) | 58.24 -> 60.72 ms (+2.48, +4.26%) | 66.18 -> 65.64 ms (-0.54, -0.82%) | 75,272 -> 75,272 B (0, 0.00%) | 75,256 -> 75,256 B (0, 0.00%) |
| dag_12pkg | `rust-native` | 1460.68 -> 1472.63 ms (+11.95, +0.82%) | 1372.84 -> 1382.76 ms (+9.92, +0.72%) | - | - | - | - | 468,936 -> 468,936 B (0, 0.00%) | 373,048 -> 373,048 B (0, 0.00%) |
| dag_12pkg | `go-native` | 1400.58 -> 1413.49 ms (+12.91, +0.92%) | - | - | 1010.22 -> 1010.53 ms (+0.31, +0.03%) | - | - | 2,433,484 -> 2,433,484 B (0, 0.00%) | 1,568,928 -> 1,568,928 B (0, 0.00%) |
| dag_12pkg | `moonbit-native` | 1391.51 -> 1378.89 ms (-12.62, -0.91%) | - | - | - | - | - | 345,864 -> 346,224 B (+360, +0.10%) | 211,568 -> 211,568 B (0, 0.00%) |
| dag_12pkg | `moonbit-wasm-gc` | 717.43 -> 721.40 ms (+3.97, +0.55%) | - | - | - | - | - | 14,069 -> 14,069 B (0, 0.00%) | - |
| dag_12pkg | `blood-native` | 722.67 -> 730.95 ms (+8.28, +1.15%) | - | - | - | - | - | 163,136 -> 161,536 B (-1,600, -0.98%) | 163,128 -> 161,528 B (-1,600, -0.98%) |
| dag_12pkg | `blood-wasm` | 3433.43 -> 3478.67 ms (+45.24, +1.32%) | - | - | - | - | - | 52,093 -> 52,176 B (+83, +0.16%) | - |
| dag_65pkg | `tky-native` | 1145.05 -> 1184.66 ms (+39.61, +3.46%) | 274.01 -> 274.54 ms (+0.53, +0.19%) | 240.15 -> 249.50 ms (+9.35, +3.89%) | 646.28 -> 637.97 ms (-8.31, -1.29%) | 224.63 -> 229.69 ms (+5.06, +2.25%) | 461.02 -> 461.40 ms (+0.38, +0.08%) | 947,960 -> 947,960 B (0, 0.00%) | 947,944 -> 947,944 B (0, 0.00%) |
| dag_65pkg | `rust-native` | 1750.70 -> 1789.62 ms (+38.92, +2.22%) | 1496.83 -> 1510.93 ms (+14.10, +0.94%) | - | - | - | - | 1,367,992 -> 1,367,992 B (0, 0.00%) | 1,267,752 -> 1,267,752 B (0, 0.00%) |
| dag_65pkg | `go-native` | 1502.21 -> 1558.88 ms (+56.67, +3.77%) | - | - | 1128.08 -> 1106.41 ms (-21.67, -1.92%) | - | - | 2,797,423 -> 2,797,423 B (0, 0.00%) | 1,872,032 -> 1,872,032 B (0, 0.00%) |
| dag_65pkg | `moonbit-native` | 7112.68 -> 7112.00 ms (-0.68, -0.01%) | - | - | - | - | - | 1,728,544 -> 1,728,904 B (+360, +0.02%) | 1,595,888 -> 1,595,888 B (0, 0.00%) |
| dag_65pkg | `moonbit-wasm-gc` | 844.34 -> 851.68 ms (+7.34, +0.87%) | - | - | - | - | - | 110,183 -> 110,183 B (0, 0.00%) | - |
| dag_65pkg | `blood-native` | 1291.71 -> 1331.54 ms (+39.83, +3.08%) | - | - | - | - | - | 318,912 -> 317,568 B (-1,344, -0.42%) | 318,904 -> 317,560 B (-1,344, -0.42%) |
| dag_65pkg | `blood-wasm` | 4003.50 -> 3993.08 ms (-10.42, -0.26%) | - | - | - | - | - | 185,140 -> 185,121 B (-19, -0.01%) | - |
| selfhost_tky | `tky-native` | - | - | - | - | - | - | 105,593,544 -> 96,872,552 B (-8,720,992, -8.26%) | 105,593,544 -> 96,872,552 B (-8,720,992, -8.26%) |
| selfhost_tky | `tky-wasm-cm` | - | - | - | - | - | - | 79,819,707 -> 66,900,017 B (-12,919,690, -16.19%) | - |

## Basic CLI Command Diffs (fmt / check / test / prove)

| Workload | Command | Target | Invocation | Cold Δ | Warm Δ |
| --- | --- | --- | --- | --- | --- |
| dag_12pkg | `fmt` | `tky-native` | `tky fmt --check` | 5.95 -> 6.52 ms (+0.57, +9.58%) | 4.59 -> 4.96 ms (+0.37, +8.06%) |
| dag_12pkg | `check` | `tky-native` | `tky check` | 64.96 -> 65.40 ms (+0.44, +0.68%) | 4.51 -> 4.54 ms (+0.03, +0.67%) |
| dag_12pkg | `test` | `tky-native` | `tky test` | 225.74 -> 230.42 ms (+4.68, +2.07%) | 9.20 -> 9.46 ms (+0.26, +2.83%) |
| dag_12pkg | `prove` | `tky-native` | `tky prove --no-sync` | 53.60 -> 53.27 ms (-0.33, -0.62%) | 5.04 -> 5.02 ms (-0.02, -0.40%) |
| dag_12pkg | `fmt` | `go-native` | `gofmt -l .` | 2.12 -> 2.20 ms (+0.08, +3.77%) | 1.82 -> 1.74 ms (-0.08, -4.40%) |
| dag_12pkg | `check` | `go-native` | `go vet ./...` | 1661.97 -> 1674.58 ms (+12.61, +0.76%) | 22.60 -> 23.90 ms (+1.30, +5.75%) |
| dag_12pkg | `test` | `go-native` | `go test -count=1 / go test` | 789.84 -> 850.89 ms (+61.05, +7.73%) | 68.47 -> 70.42 ms (+1.95, +2.85%) |
| dag_12pkg | `check` | `rust-native` | `cargo check` | 136.62 -> 140.77 ms (+4.15, +3.04%) | 11.65 -> 12.08 ms (+0.43, +3.69%) |
| dag_12pkg | `test` | `rust-native` | `cargo test` | 318.82 -> 322.63 ms (+3.81, +1.20%) | 94.99 -> 99.22 ms (+4.23, +4.45%) |
| dag_12pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 16.87 -> 17.43 ms (+0.56, +3.32%) | 2.44 -> 2.51 ms (+0.07, +2.87%) |
| dag_12pkg | `check` | `moonbit-native` | `moon check` | 596.62 -> 611.12 ms (+14.50, +2.43%) | 24.38 -> 25.74 ms (+1.36, +5.58%) |
| dag_12pkg | `test` | `moonbit-native` | `moon test --target native` | 1207.77 -> 1212.95 ms (+5.18, +0.43%) | 66.15 -> 65.11 ms (-1.04, -1.57%) |
| dag_12pkg | `check` | `blood-native` | `blood check` | 39.06 -> 39.94 ms (+0.88, +2.25%) | 2.90 -> 2.85 ms (-0.05, -1.72%) |
| dag_12pkg | `test` | `blood-native` | `blood test` | 313.69 -> 311.22 ms (-2.47, -0.79%) | 85.46 -> 84.15 ms (-1.31, -1.53%) |
| dag_12pkg | `prove` | `blood-native` | `blood profile p11_app.main --prove` | 111.23 -> 111.76 ms (+0.53, +0.48%) | 107.19 -> 105.10 ms (-2.09, -1.95%) |
| dag_12pkg | `test` | `js-node` | `node --test` | 65.23 -> 66.42 ms (+1.19, +1.82%) | 63.46 -> 63.91 ms (+0.45, +0.71%) |
| dag_65pkg | `fmt` | `tky-native` | `tky fmt --check` | 10.37 -> 11.21 ms (+0.84, +8.10%) | 5.37 -> 5.93 ms (+0.56, +10.43%) |
| dag_65pkg | `check` | `tky-native` | `tky check` | 452.59 -> 455.97 ms (+3.38, +0.75%) | 5.72 -> 5.76 ms (+0.04, +0.70%) |
| dag_65pkg | `test` | `tky-native` | `tky test` | 861.13 -> 856.09 ms (-5.04, -0.59%) | 8.99 -> 8.78 ms (-0.21, -2.34%) |
| dag_65pkg | `prove` | `tky-native` | `tky prove --no-sync` | 190.08 -> 186.26 ms (-3.82, -2.01%) | 6.21 -> 6.19 ms (-0.02, -0.32%) |
| dag_65pkg | `fmt` | `go-native` | `gofmt -l .` | 8.36 -> 8.18 ms (-0.18, -2.15%) | 8.94 -> 8.74 ms (-0.20, -2.24%) |
| dag_65pkg | `check` | `go-native` | `go vet ./...` | 1822.06 -> 1796.02 ms (-26.04, -1.43%) | 31.63 -> 32.02 ms (+0.39, +1.23%) |
| dag_65pkg | `test` | `go-native` | `go test -count=1 / go test` | 816.22 -> 821.94 ms (+5.72, +0.70%) | 81.84 -> 80.14 ms (-1.70, -2.08%) |
| dag_65pkg | `check` | `rust-native` | `cargo check` | 169.67 -> 176.58 ms (+6.91, +4.07%) | 17.20 -> 16.96 ms (-0.24, -1.40%) |
| dag_65pkg | `test` | `rust-native` | `cargo test` | 1324.56 -> 1319.50 ms (-5.06, -0.38%) | 473.36 -> 484.88 ms (+11.52, +2.43%) |
| dag_65pkg | `fmt` | `moonbit-native` | `moon fmt --check` | 83.57 -> 90.87 ms (+7.30, +8.74%) | 4.59 -> 4.46 ms (-0.13, -2.83%) |
| dag_65pkg | `check` | `moonbit-native` | `moon check` | 742.78 -> 758.72 ms (+15.94, +2.15%) | 52.74 -> 51.08 ms (-1.66, -3.15%) |
| dag_65pkg | `test` | `moonbit-native` | `moon test --target native` | 3066.54 -> 3145.13 ms (+78.59, +2.56%) | 143.47 -> 142.59 ms (-0.88, -0.61%) |
| dag_65pkg | `check` | `blood-native` | `blood check` | 250.10 -> 233.91 ms (-16.19, -6.47%) | 3.85 -> 3.83 ms (-0.02, -0.52%) |
| dag_65pkg | `test` | `blood-native` | `blood test` | 788.60 -> 838.36 ms (+49.76, +6.31%) | 110.17 -> 112.63 ms (+2.46, +2.23%) |
| dag_65pkg | `prove` | `blood-native` | `blood profile p64_app.main --prove` | 291.61 -> 294.79 ms (+3.18, +1.09%) | 285.07 -> 282.01 ms (-3.06, -1.07%) |
| dag_65pkg | `test` | `js-node` | `node --test` | 70.35 -> 68.75 ms (-1.60, -2.27%) | 65.03 -> 70.16 ms (+5.13, +7.89%) |

## Parallel Scaling Diffs (8T Speedup)

| Suite | Workload | Target | 8T Speedup `prev -> curr` | Δ | Break `prev -> curr` |
| --- | --- | --- | ---: | ---: | --- |
| suite-parallel | work_stealing_scale | `tky-native` | 4.53x -> 4.52x | -0.01x | no -> no |
| suite-parallel | work_stealing_scale | `rust-native` | 4.51x -> 4.47x | -0.04x | no -> no |
| suite-parallel | work_stealing_scale | `go-native` | 4.60x -> 4.57x | -0.03x | no -> no |
| suite-parallel | work_stealing_scale | `blood-native` | 4.53x -> 4.47x | -0.06x | no -> no |

## Added Workloads

None.

## Removed Workloads

None.

