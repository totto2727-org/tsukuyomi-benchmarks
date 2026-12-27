# Before/After Report: `f403e071` → `361bed60` (`nixos`, AMD Ryzen 5 9600X)

> **Single-host ABBA integrity**: Both baseline (`f403e0710e40c41f82a53e0de40eb98ae08a25f8`) and final (`361bed60e3198890402b1afb3b98e569201aa42b`) were measured strictly on **`nixos`** (**`AMD Ryzen 5 9600X 6-Core Processor`**, 12 logical CPUs, `linux/x64`, kernel `6.18.71`, 30 GiB RAM / 25 GiB avail) with 5 ABBA rounds + 1 warmup under idle load (`cosmic-comp <= 2.7%`, `steam <= 1.4%`). Zero numbers mixed with `nixos-server`.

- **Baseline JSON**: `results/nixos-baseline-f403e071.json`
- **Final JSON**: `results/nixos-final-361bed60.json`
- **Machine-readable diff**: `results/nixos-before-after-f403e071-to-361bed60.json`
- **Perceus RC Leaks**: `0` in `f403e071`, `0` in `361bed60` (`live_allocations == 0` across all executed `tky-native` rows)
- **4-Axis Fairness Reverse-Audit**: `34/34 verified_fair` (`f403e071`) → **`92/92 verified_fair`** (`361bed60`, `0 pending`)

---

## 1. Triage Scoreboard Delta

| Metric                                     | `f403e071` (Baseline) |   `361bed60` (Final) | Delta                                                                                                        |
| ------------------------------------------ | --------------------: | -------------------: | ------------------------------------------------------------------------------------------------------------ |
| Triage `P0` findings                       |                    27 |               **19** | **-8 (-29.6%)** (12 baseline P0s resolved; +1 `SIGSEGV` crash + 3 newly passing `collections_core` Wasm P0s) |
| ├ `P0 CRITICAL >=10x`                      |                    18 |               **13** | **-5 (-27.8%)**                                                                                              |
| Extra Wasm compiler/runtime P0 bugs        |                     2 |                **0** | **2/2 resolved** (`wasm_release.tky` + `f99cfff6` iterative drop)                                            |
| Triage `P1` findings                       |                    33 |               **16** | **-17 (-51.5%)**                                                                                             |
| `FAIRNESS_AUDIT_NEEDED` (`verified_fair`)  |      34 (`0` pending) | **92 (`0` pending)** | **+58 `<= 0.5x` wins** (massive binary shrinkage)                                                            |
| Perceus RC leaks (`live_allocations != 0`) |                     0 |                **0** | clean                                                                                                        |
| Verified rows                              |                 79/79 |            **80/81** | `crypto_compress` `tky-native` `SIGSEGV` crash                                                               |

---

## 2. Highlighted Improvements (`f403e071` → `361bed60`)

### 2.1 Toolchain & Compile Metrics (`suite-compile`)

| Workload / Artifact                  |                    `f403e071` |                      `361bed60` | Delta / Speedup                                                                                         |
| ------------------------------------ | ----------------------------: | ------------------------------: | ------------------------------------------------------------------------------------------------------- |
| `libexec/tsukuyomi/tky`              |               `136,757,944 B` |              **`77,978,296 B`** | **-42.98% (-58.78 MB)** (even with `std/git` + `gix`)                                                   |
| `libexec/tsukuyomi/tkyx`             |                 `8,986,104 B` |               **`4,899,608 B`** | **-45.48%**                                                                                             |
| `share/tsukuyomi/wasm/tky.wasm`      |                `19,302,041 B` |              **`17,421,838 B`** | **-9.74% (-1.88 MB)**                                                                                   |
| `selfhost_tky` `tky check`           |                `40,135.22 ms` |              **`14,400.39 ms`** | **2.79x faster**                                                                                        |
| `minimal_hello` `tky-native` raw     |                   `740,464 B` |                  **`33,880 B`** | **-95.42%** (12.7x smaller than Rust `429,712 B`, 5.2x smaller than Blood `175,400 B`)                  |
| `minimal_hello` `tky-native` cold    |                    `82.82 ms` |                  **`75.55 ms`** | **1.10x faster**                                                                                        |
| `dag_12pkg` `tky-native` raw / check |     `835,048 B` / `116.39 ms` |    **`104,856 B` / `36.48 ms`** | **-87.44% size / 3.19x faster check** (cold `304.15 -> 247.62 ms`)                                      |
| `dag_65pkg` `tky-native` raw / check | `3,007,888 B` / `1,399.68 ms` | **`2,491,080 B` / `249.92 ms`** | **-17.18% size / 5.60x faster check** (cold `4,099.73 -> 3,839.15 ms`, warm root `634.54 -> 334.53 ms`) |

_(Note: `dag_12pkg` warm leaf went `104.11 -> 253.18 ms` and `dag_65pkg` warm leaf went `634.19 -> 3,935.15 ms` due to `generate-dag --salt 2` rewriting leaf + ThinLTO cache miss behavior; warm root improved sharply: `dag_12pkg` `105.37 -> 70.80 ms`, `dag_65pkg` `634.54 -> 334.53 ms`.)_

### 2.2 Runtime Speed, RSS & Binary Size (`tky-*` Targets)

| Suite          | Workload                    | Target          | `f403e071` ms | `361bed60` ms |       Speedup | RSS Before → After              | Raw Size Before → After                   |
| -------------- | --------------------------- | --------------- | ------------: | ------------: | ------------: | ------------------------------- | ----------------------------------------- |
| suite-std      | `cli_tawk`                  | `tky-native`    |         44.03 |      **1.48** |    **29.75x** | `9.99 → 6.48 MiB` (-35.1%)      | `6.12 → 5.55 MB` (-9.3%)                  |
| suite-parallel | `fiber_spawn_join`          | `tky-native`    |         63.41 |      **4.73** |    **13.41x** | `88.84 → 7.30 MiB` (**-91.8%**) | `839K → 181K` (-78.4%)                    |
| suite-std      | `value_parsers`             | `tky-native`    |        132.56 |      **9.90** |    **13.39x** | `6.57 → 2.52 MiB` (-61.6%)      | `780K → 45.9K` (**-94.1%**)               |
| suite-std      | `text_unicode_glob_regex`   | `tky-native`    |      1,632.04 |    **138.01** |    **11.83x** | `8.23 → 3.30 MiB` (-59.9%)      | `2.10M → 353K` (-83.2%)                   |
| suite-std      | `wasm_boundary_arena`       | `tky-native`    |         91.50 |      **9.03** |    **10.13x** | `6.41 → 2.50 MiB` (-61.0%)      | `749K → 41.8K` (**-94.4%**)               |
| suite-std      | `cli_tjq`                   | `tky-native`    |         15.91 |      **3.21** |     **4.96x** | `14.83 → 10.35 MiB` (-30.2%)    | `6.59M → 3.75M` (-43.0%)                  |
| suite-std      | `serde_schema_formats`      | `tky-native`    |        182.88 |     **48.38** |     **3.78x** | `7.42 → 3.06 MiB` (-58.8%)      | `1.70M → 402K` (-76.4%)                   |
| suite-std      | `wasm_boundary_arena`       | `tky-wasm-cm`   |        167.78 |     **45.40** |     **3.70x** | `19.68 → 19.68 MiB`             | `31.4K → 29.5K` (-5.9%)                   |
| suite-core     | `w3_buffer_scan`            | `tky-native`    |         52.89 |     **16.42** |     **3.22x** | `21.44 → 9.72 MiB` (-54.7%)     | `821K → 77.6K` (**-90.6%**)               |
| suite-ui       | `heavy_ui_plot_editor_term` | `tky-native`    |         25.86 |      **8.52** |     **3.04x** | `6.55 → 2.66 MiB` (-59.4%)      | `815K → 98.3K` (-87.9%)                   |
| suite-core     | `w3_buffer_scan`            | `tky-wasm-cm`   |         60.81 |     **28.00** |     **2.17x** | `35.00 → 27.37 MiB` (-21.8%)    | `60.2K → 43.7K` (-27.4%)                  |
| suite-std      | `cli_tfd`                   | `tky-native`    |          4.82 |      **2.43** |     **1.98x** | `11.48 → 6.77 MiB` (-41.0%)     | `4.23M → 3.19M` (-24.6%)                  |
| suite-std      | `text_unicode_glob_regex`   | `tky-wasm-jspi` |      1,152.94 |    **600.65** |     **1.92x** | `112.15 → 105.18 MiB` (-6.2%)   | `260K → 157K` (-39.5%)                    |
| suite-std      | `collections_core`          | `tky-native`    |         31.50 |     **17.62** |     **1.79x** | `15.45 → 7.93 MiB` (-48.7%)     | `834K → 82.8K` (-90.1%)                   |
| suite-ui       | `pokedex_filter`            | `tky-native`    |          4.75 |      **2.74** |     **1.73x** | `7.23 → 3.23 MiB` (-55.3%)      | `3.25M → 2.30M` (-29.3%)                  |
| suite-ui       | `media_svg_canvas`          | `tky-native`    |         15.68 |      **9.29** |     **1.69x** | `6.39 → 2.55 MiB` (-60.1%)      | `746K → 42.9K` (**-94.3%**)               |
| suite-core     | `w4_effect_handlers`        | `tky-native`    |          1.85 |      **1.21** |     **1.53x** | `6.64 → 2.57 MiB` (-61.3%)      | `821K → 77.6K` (-90.6%)                   |
| suite-std      | `value_parsers`             | `tky-wasm-jspi` |        200.08 |    **137.48** |     **1.46x** | `99.29 → 99.53 MiB`             | `12.1K → 9.9K` (-18.0%)                   |
| suite-parallel | `rpc_pubsub`                | `tky-native`    |          5.47 |      **3.80** |     **1.44x** | `7.02 → 2.97 MiB` (-57.7%)      | `839K → 181K` (-78.4%)                    |
| suite-core     | `w1_pure_cpu`               | `tky-wasm-cm`   |        175.25 |    **143.01** |     **1.23x** | `19.91 → 19.89 MiB`             | `60.2K → 43.7K` (-27.4%)                  |
| suite-std      | `cli_tdu`                   | `tky-native`    |          1.91 |      **1.57** |     **1.22x** | `9.71 → 5.55 MiB` (-42.8%)      | `2.79M → 1.91M` (-31.7%)                  |
| suite-core     | `w3_buffer_scan`            | `tky-wasm-jspi` |        156.09 |    **131.76** |     **1.18x** | `114.06 → 106.54 MiB` (-6.6%)   | `24.9K → 24.3K` (-2.3%)                   |
| suite-ui       | `pokedex_ui`                | `tky-native`    |         68.26 |     **57.79** |     **1.18x** | `9.39 → 5.46 MiB` (-41.9%)      | `3.25M → 2.30M` (-29.3%)                  |
| suite-std      | `cli_tgrep`                 | `tky-native`    |          3.98 |      **3.46** |     **1.15x** | `15.02 → 10.85 MiB` (-27.8%)    | `9.28M → 5.21M` (-43.9%)                  |
| suite-parallel | `parallel_map_chunked`      | `tky-native`    |          3.03 |      **2.67** |     **1.13x** | `8.65 → 4.83 MiB` (-44.2%)      | `839K → 181K` (-78.4%)                    |
| suite-core     | `w2_adt_memory`             | `tky-native`    |         25.65 |     **23.87** |     **1.07x** | `42.94 → 39.11 MiB` (-8.9%)     | `821K → 77.6K` (-90.6%)                   |
| suite-parallel | `work_stealing_scale` (8T)  | `tky-native`    |          3.57 |      **3.33** |     **1.07x** | `7.19 → 4.14 MiB` (-42.4%)      | `839K → 181K` (-78.4%)                    |
| suite-core     | `w5_simd_math`              | `tky-native`    |          3.92 |      **3.77** |     **1.04x** | `6.39 → 2.55 MiB` (-60.1%)      | `821K → 77.6K` (-90.6%)                   |
| suite-std      | `collections_core`          | `tky-wasm-jspi` |       _CRASH_ |    **164.23** |     **FIXED** | `105.18 MiB`                    | `22,781 B` (gz `7,793 B`, br `6,638 B`)   |
| suite-std      | `collections_core`          | `tky-wasm-cm`   |       _CRASH_ |     **65.76** |     **FIXED** | `25.84 MiB`                     | `44,271 B` (gz `15,891 B`, br `13,874 B`) |
| suite-std      | `crypto_compress`           | `tky-native`    |          4.92 |   **SIGSEGV** | **REGRESSED** | -                               | `8.82M → 5.18M` (-41.3%)                  |

**Parallel scaling (`work_stealing_scale`, 1/2/4/8T)**:

- `tky-native`: `14.28 → 8.14 → 5.00 → 3.53 ms` (`4.05x`) in `f403e071` → `14.92 → 8.24 → 4.85 → 3.34 ms` (**`4.47x`**) in `361bed60` (vs `rust-native` `4.86x`, no scaling break).

**`pokedex_ui` `initial_render` sub-timing**:

- `pokedex_tky`: `initial_render_total_ms` **`19 ms → 5 ms`** (20 iters, **3.8x faster**; `search_filter` `13 → 16 ms`, `type_filter` `27 → 28 ms`, `detail_switch` `3 → 4 ms`, `ssr_bytes=574`, `live_dom_handles=0`).

**Minor regressions noted**:

- `suite-core` `w2_adt_memory` `tky-wasm-cm`: `26.33 → 40.74 ms` (`0.65x`, `tky-wasm-jspi` `135.64 → 154.39 ms`, `0.88x`) — likely cost of iterative linear-memory drop worklist (`f99cfff6`) on 200k-node binary tree.
- `suite-compile` `dag_{12,65}pkg` `warm_leaf_ms`: `104.11 → 253.18 ms` and `634.19 → 3,935.15 ms` (investigate ThinLTO cache invalidation when leaf file changes).
- `suite-compile` `minimal_hello` `tky-wasm-jspi`: `3,205 → 4,573 B` (`+42.7%`, likely iterative drop worklist helper).

---

## 3. Baseline P0s Resolved (`12/27` + `2/2` Extra Wasm P0s)

1. `suite-core:w3_buffer_scan:tky-native:rust-native:speed` (was `6.878x` → now `2.13x` P1)
2. `suite-core:w3_buffer_scan:tky-native:blood-native:speed` (was `7.346x` → now `2.33x` P1)
3. `suite-core:w3_buffer_scan:tky-wasm-cm:rust-wasm32-wasip2:speed` (was `6.341x` → now `2.87x` P1)
4. `suite-parallel:fiber_spawn_join:tky-native:rust-native:speed` (was `15.316x` → now **`1.30x`**, cleared!)
5. `suite-parallel:fiber_spawn_join:tky-native:rust-native:rss` (was `15.75x` → now **`1.30x`**, cleared!)
6. `suite-std:collections_core:tky-native:rust-native:speed` (was `9.184x` → now `4.95x` P1)
7. `suite-std:serde_schema_formats:tky-native:rust-native:speed` (was `12.727x` → now `3.35x` P1)
8. `suite-std:value_parsers:tky-native:rust-native:speed` (was `19.844x` → now **`1.49x`**, cleared!)
9. `suite-std:value_parsers:tky-wasm-jspi:rust-wasm32-wasip2:rss` (was `5.026x` → now `4.99x`, cleared!)
10. `suite-std:cli_tjq:tky-native:blood-native:speed` (was `9.47x` → now **`1.96x`**, cleared!)
11. `suite-std:cli_tawk:tky-native:blood-native:speed` (was `36.692x` → now **`1.33x`**, cleared!)
12. `suite-ui:pokedex_filter:tky-native:rust-native:size_raw` (was `5.75x` → now `4.07x` P1)
13. **[Extra Wasm P0 #1] `wasm_release.tky` missing `--enable-nontrapping-float-to-int`**: FIXED (zero fallback warnings in `suite-core`).
14. **[Extra Wasm P0 #2] `collections_core` Wasm recursive drop stack overflow**: FIXED by `f99cfff6` (both Node 26 JSPI and Wasmtime CM pass `781410422131`).

---

## 4. CRITICAL New Regression (For Item 365 & Post-Freeze Hotfix)

- **`suite-std` / `crypto_compress` (`tky-native`)**: **`SIGSEGV` (exit 139)** in `--release`, dev, and `--single-c` builds (`5,182,208 B`).
- **Deterministic minimal isolation** (zero edits to frozen `tsukuyomi-lang`):
  - `shaLoop(2000)` alone: **exit 0** (`745951847162`).
  - `compressLoop(100)` alone: **exit 0** (`75765504457`).
  - 1x `@crypto.sha256StringHex` + 1x `@compress.compress`: **exit 0**.
  - `shaLoop(2000)` followed by `compressLoop(100)`: prints `step1_before_sha`, `step2_after_sha=745951847162`, `step3_before_compress`, then **`SIGSEGV`** inside `@compress.compress`.
- Likely root cause: heap/slab/bridge state corruption triggered by 2,000 SHA-256 calls before calling the compress bridge (or `tky-crypto-bridge` / `tky-compress-bridge` interaction with unified Zig `tky_rt` in `361bed60`).

---

## 5. Remaining P0 (`19`) & P1 (`16`) Classification

- **Native Crash P0 (`1`)**: `crypto_compress` `tky-native` `SIGSEGV` (highest priority post-freeze fix).
- **Native Speed P0 (`3`)**: `text_unicode_glob_regex` (`14.03x`, down from `164.69x`), `heavy_ui_plot_editor_term` (`7.22x`, down from `23.30x`), `wasm_boundary_arena` (`5.86x`, down from `55.45x`).
- **Native Size P0 (`3`)**: `crypto_compress` `size_raw` `8.93x` / `size_stripped` `11.09x` (`5.18M` vs `581K`/`467K`), `pokedex_filter` `size_stripped` `5.14x` (`2.30M` vs `447K`).
- **Wasm Speed/RSS P0 (`12`)**:
  - `tky-wasm-jspi` vs `rust-wasm32-wasip2` (includes ~100 ms / ~98 MiB Node.js V8 startup floor vs Wasmtime ~2 ms / ~20 MiB): `w4` `35.93x`, `collections_core` `28.96x` (RSS `5.04x`), `text_unicode_glob_regex` `24.30x`, `w5` `18.67x`, `w3` `13.51x`, `value_parsers` `12.34x`, `w2` `12.11x`, `serde_schema_formats` `11.36x` (RSS `6.19x`).
  - `tky-wasm-cm` vs `rust-wasm32-wasip2`: `wasm_boundary_arena` `14.19x` (`45.40` vs `3.20 ms`), `collections_core` `11.60x` (`65.76` vs `5.67 ms`).
- **Remaining P1 (`16`)**: `collections_core` native `4.95x`, `pokedex_filter` raw `4.07x`, `cli_tawk` raw/stripped `3.73x`, `w1` JSPI `3.61x`, `serde_schema_formats` native `3.35x`, `media_svg_canvas` CM `3.33x` / native `2.31x`, `w2` CM `3.19x` / native `2.00x` (Rust) / `2.10x` (Blood), `w3` CM `2.87x` / native `2.13x` (Rust) / `2.33x` (Blood), `rpc_pubsub` `2.77x`, `cli_tgrep` `2.10x`.
- **Wasm Imports Gap (structural note)**: `tky-wasm-cm` imports `47–49` functions vs `rust-wasm32-wasip2` `30–32` (`L3-P14`).
