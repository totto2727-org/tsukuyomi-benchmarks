# 単相化ベンチマーク結果 (`suite-mono`, Tsukuyomi `361bed60` vs Rust vs Blood `0.0.22`)

> **単一ホスト直列 ABBA 計測**: すべての数値を **`nixos`** (**`AMD Ryzen 5 9600X 6-Core Processor`**、12 論理 CPU、`linux/x64`、kernel `6.18.71`) 上で、5 ラウンド直列 ABBA + 1 ウォームアップ（合計 15 サンプル / ワークロード、アイドル負荷 `load_avg_before = 0.62, 0.30, 0.21`）により計測。他ホスト・他ベンチとの混在・並列実行なし。

- **構造化結果 JSON**: [`results/monomorphization-361bed60.json`](./monomorphization-361bed60.json)
- **計測時刻 (UTC / JST)**: `2026-12-27T04:44:16.160Z` (`2026-12-27 13:44:16 JST`)
- **基準 `tsukuyomi-benchmarks` コミット**: `3cf9c67c0a76325ccbb0405b4136e66f2e629665`
- **対象スコープ**: `--release` Native 4 本（`tky-native` / `rust-native` / `blood-native`）。任意 Wasm 行は期限優先のため省略。

---

## 1. 計測環境・ツールチェーン

| 項目                          | 値 / パス                                                                                                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ホスト                        | `nixos` (`AMD Ryzen 5 9600X 6-Core Processor`, 12 logical CPUs, `linux/x64`, kernel `6.18.71`)                                                                              |
| Tsukuyomi (`361bed60`)        | `/nix/store/fi4s4vrgjdx3agj5b4p5snyfvvwjhkas-tsukuyomi-0.3.0/bin/tky` (`tky 0.3.0`, commit `361bed60e3198890402b1afb3b98e569201aa42b`, `--release --backend c`)             |
| Rust                          | `rustc 1.98.0 (88d9e12ae 2026-08-18)` / `cargo 1.98.0 (797e8a9bc 2026-08-05)` (`opt-level = 3`, `lto = "thin"`, `edition = "2024"`)                                         |
| Blood                         | `blood 0.0.22 (#22a8a91f, store vintage #97d9c993)` (`--release --opt 3 --lto thin`, `BLOOD_CC=/nix/store/xjvnndnlp58385j5wvb55xzfyvh8zdmp-clang-wrapper-21.1.8/bin/clang`) |
| Blood 0.0.22 取得元 / SHA-256 | `https://github.com/anomalyco/blood/releases/download/v0.0.22/blood-0.0.22-linux-x86_64.tar.gz` / `f2189452575967f00d754e8a9c67dc6a915f9d8e8110b65514dcf52547e20b7b`        |
| RSS 計測                      | `/nix/store/02b6p86rc980734xija9d0c2wafx54vb-time-1.10/bin/time` (`GNU Time 1.10`, `-v`)                                                                                    |
| Strip                         | `GNU strip (GNU Binutils) 2.46.1`                                                                                                                                           |
| Node (ハーネス)               | `v26.15.1`                                                                                                                                                                  |

---

## 2. 型表現・アルゴリズム対比

全 4 ワークロードとも **2 のべき乗（exact dyadic）浮動小数点定数** のみを使用し、IEEE-754 演算の丸め・FMA 差による不一致を排して全言語ビット完全一致を保証している。

| ワークロード                  | 要素数 / パス                                  | Tsukuyomi (`361bed60`)                                                                                                            | Rust (`1.98.0`)                                                                     | Blood (`0.0.22`)                                                                                        | 意図的な設計・表現差                                                                                                                                                                                                                                                    |
| ----------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mono_aos_struct_scan`        | 250,000 × 12 passes                            | `MutableArray Particle` / `Array Particle` (`F64`×4)                                                                              | `Vec<Particle>` (`f64`×4, `Copy`)                                                   | `Vec<Particle>` (`f64`×4, `@derive(Copy)`)                                                              | Tky はポインタ＋ヒープ確保レコード配列。Rust/Blood は平坦 32 B AoS 配列                                                                                                                                                                                                 |
| `mono_narrow_array_i8_f32`    | 1,000,000 (`U8`/`u8` + `F32`/`f32`) × 4 passes | `MutableArray U8` / `Array U8`, `MutableArray F32` / `Array F32` (`@float.toU8`/`@float.fromU8`, `@float.toF32`/`@float.fromF32`) | `Vec<u8>`, `Vec<f32>`                                                               | `Vec<u8>`, `Vec<f32>`                                                                                   | **意図的に `Bytes`/`MutableBuffer` 未使用**。Tky は型レベルで `U8`/`F32` を使用できたが、実行時 RSS が 33.00 MiB（Rust 11.49 / Blood 9.59 MiB）であり、ジェネリック配列要素のボクシング／ワイドスロット格納のオーバーヘッドが顕著に出ている（Rust/Blood は 1B/4B 詰め） |
| `mono_generic_hof_pipeline`   | 200,000 (5 段パイプライン)                     | 自作多相 `myMap`/`myFilter`/`myFold` + `@array.map`/`@array.fold` (`Sample { id, score, weight }`)                                | ジェネリック `my_map`/`my_filter`/`my_fold` + `.iter().map().collect()` / `.fold()` | ジェネリック `my_map`/`my_filter`/`my_fold` (`@derive(Copy) Sample`)                                    | 全言語で各中間配列を実体化（フュージョン禁止）。Tky は `stepSample`/`isEvenScore`/`foldSample` のトップレベル関数を渡して型推論を確定                                                                                                                                   |
| `mono_generic_container_sort` | 100,000 ソート + 100,000 二分探索              | 明示ジェネリック `genericMergeSort` + `genericBSearchLoop` + `cmpItem` (`Item { key, weight, tag }`)                              | 明示ジェネリック `generic_merge_sort` + `generic_bsearch` + `cmp_item`              | 明示ジェネリック `generic_merge_sort` (`SortState<T>`, `T: std.Clone`) + `generic_bsearch` + `cmp_item` | 標準ライブラリ sort を一切使わず、単一事前確保バッファ `buf` を用いたトップダウン再帰マージソートで統一。Blood はエイリアス検査回避のため `SortState { arr, buf }` を `move` 受渡し・内部展開                                                                           |

---

## 3. チェックサム完全一致 & Perceus RC リーク `0` 証明

| ワークロード                  |   `tky-native` |  `rust-native` | `blood-native` |  一致  | `tky` `live_allocations` |
| ----------------------------- | -------------: | -------------: | -------------: | :----: | -----------------------: |
| `mono_aos_struct_scan`        | `290840730132` | `290840730132` | `290840730132` | **OK** |                  **`0`** |
| `mono_narrow_array_i8_f32`    | `975099413608` | `975099413608` | `975099413608` | **OK** |                  **`0`** |
| `mono_generic_hof_pipeline`   | `960118124459` | `960118124459` | `960118124459` | **OK** |                  **`0`** |
| `mono_generic_container_sort` | `110107654299` | `110107654299` | `110107654299` | **OK** |                  **`0`** |

- dev ビルド（`tky build --backend c`、`PERCEUS RC LEAK DETECTED: %ld live allocations remaining` / `tky_live_allocations` 含有確認済み）および release ビルドの双方で `TKY_RT_STATS=1` 付き `all` 実行を実施し、**全 4 ワークロード終了コード `0`・stderr 空（Perceus RC リーク `0`）**を確認。
- ABBA 計測ランナーの `checkLeak: true` でも全 4 行 `live_allocations: 0`・`verified: true`。

---

## 4. 計測結果比較表（中央値・倍率・ピーク RSS・バイナリサイズ）

### 4.1 実行時間・倍率・ピーク RSS

| ワークロード                  | Target         |  Median ms | Min ms | P95 ms | `tky/rust` | `tky/blood` | Peak RSS KiB | Peak RSS MiB |
| ----------------------------- | -------------- | ---------: | -----: | -----: | ---------: | ----------: | -----------: | -----------: |
| `mono_aos_struct_scan`        | `tky-native`   | **109.51** | 107.83 | 111.05 | **13.45x** |  **17.72x** |       37,440 |        36.56 |
| `mono_aos_struct_scan`        | `rust-native`  |       8.14 |   7.50 |   8.38 |      1.00x |           - |        9,844 |         9.61 |
| `mono_aos_struct_scan`        | `blood-native` |       6.18 |   5.69 |   6.25 |          - |       1.00x |        9,836 |         9.61 |
| `mono_narrow_array_i8_f32`    | `tky-native`   | **133.77** | 131.91 | 134.00 |  **9.62x** |  **13.03x** |       33,788 |        33.00 |
| `mono_narrow_array_i8_f32`    | `rust-native`  |      13.90 |  12.88 |  14.35 |      1.00x |           - |       11,764 |        11.49 |
| `mono_narrow_array_i8_f32`    | `blood-native` |      10.27 |   9.48 |  10.53 |          - |       1.00x |        9,824 |         9.59 |
| `mono_generic_hof_pipeline`   | `tky-native`   |  **20.07** |  19.01 |  20.73 |  **4.07x** |   **5.23x** |       33,556 |        32.77 |
| `mono_generic_hof_pipeline`   | `rust-native`  |       4.93 |   4.72 |   5.23 |      1.00x |           - |       13,996 |        13.67 |
| `mono_generic_hof_pipeline`   | `blood-native` |       3.84 |   3.47 |   4.29 |          - |       1.00x |        9,836 |         9.61 |
| `mono_generic_container_sort` | `tky-native`   | **156.14** | 155.35 | 161.17 | **12.50x** |   **9.69x** |       24,256 |        23.69 |
| `mono_generic_container_sort` | `rust-native`  |      12.49 |  12.19 |  12.68 |      1.00x |           - |        6,764 |         6.61 |
| `mono_generic_container_sort` | `blood-native` |      16.11 |  15.87 |  16.33 |          - |       1.00x |        6,636 |         6.48 |

_(ピーク RSS 倍率 `tky/rust`: `aos` `3.80x`、`narrow` `2.87x`、`hof` `2.40x`、`sort` `3.58x`。`tky/blood`: `aos` `3.81x`、`narrow` `3.44x`、`hof` `3.41x`、`sort` `3.66x`。)_

### 4.2 バイナリサイズ（全 4 ワークロード統合バイナリ）

| Target         |   Raw bytes | Stripped bytes | `tky/target` (Raw) | `tky/target` (Stripped) | 備考                                                         |
| -------------- | ----------: | -------------: | -----------------: | ----------------------: | ------------------------------------------------------------ |
| `tky-native`   | **170,376** |    **170,360** |              1.00x |                   1.00x | `tky build --release --backend c`（スリムな C/Zig `tky_rt`） |
| `rust-native`  |     447,840 |        351,424 |          **0.38x** |               **0.48x** | `opt-level = 3`, `lto = "thin"`（Rust `std` 含む）           |
| `blood-native` |     245,032 |        245,032 |              0.70x |                   0.70x | `--release --opt 3 --lto thin`                               |

_(注: JSON 内の `rust-native` `compile_ms = 10.29 ms` は事前チェックで生成済みの Cargo release キャッシュを再利用したためであり、コールドビルド時間の比較対象ではない。)_

---

## 5. 4 軸双方向公正監査（倍率 `<= 0.5x` または `>= 2.0x` の全行）

| ワークロード                  | 対象ペア                                       | 指標                         |                        倍率 | 判定            | アルゴリズム同等性                                                     | 最適化フラグ                                                          | 入力・境界チェック                                                      | 計測境界                       |
| ----------------------------- | ---------------------------------------------- | ---------------------------- | --------------------------: | --------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------ |
| 全 4 本                       | `tky-native` vs `rust-native`                  | `size_raw` / `size_stripped` |           `0.38x` / `0.48x` | `verified_fair` | 全 4 本同一バイナリに収録、チェックサム一致                            | `tky --release` vs Rust `opt-level=3 lto=thin`、同一 GNU strip 2.46.1 | `Bytes`/`MutableBuffer` 未使用、同一要素数                              | 実行ファイル全体の bytes       |
| `mono_aos_struct_scan`        | `tky-native` vs `rust-native` / `blood-native` | `speed`                      |         `13.45x` / `17.72x` | 実差 (P0)       | 同一 LCG・12 パス・チェックサム `290840730132`                         | 同等リリース最適化                                                    | Rust/Blood は `[]` 境界チェック、Tky は `getOr`/`set` 境界チェック      | プロセス起動〜チェックサム出力 |
| `mono_narrow_array_i8_f32`    | `tky-native` vs `rust-native` / `blood-native` | `speed`                      |          `9.62x` / `13.03x` | 実差 (P0)       | 同一 4 パス 3-tap 畳み込み・チェックサム `975099413608`                | 同等リリース最適化                                                    | Tky も型上 `U8`/`F32` を使用、Rust は `black_box(n)` で定数畳み込み抑止 | プロセス起動〜チェックサム出力 |
| `mono_generic_hof_pipeline`   | `tky-native` vs `rust-native` / `blood-native` | `speed`                      | `4.07x` (P1) / `5.23x` (P0) | 実差            | 同一 5 段パイプライン（全段配列実体化）・チェックサム `960118124459`   | 同等リリース最適化                                                    | Tky/Rust/Blood とも自作多相 `myMap`/`myFilter`/`myFold`                 | プロセス起動〜チェックサム出力 |
| `mono_generic_container_sort` | `tky-native` vs `rust-native` / `blood-native` | `speed`                      |          `12.50x` / `9.69x` | 実差 (P0)       | 同一明示再帰マージソート・10 万回二分探索・チェックサム `110107654299` | 同等リリース最適化                                                    | 標準ライブラリ sort 未使用・単一事前確保 `buf`                          | プロセス起動〜チェックサム出力 |

---

## 6. 考察（単相化が与える影響の定量整理）

1. **平坦 AoS vs ヒープ確保・間接参照 (`mono_aos_struct_scan`: `13.45x` vs Rust / `17.72x` vs Blood)**
   - Rust/Blood は `Particle { x, y, vx, vy }` を連続した 32 B スロットに配置し、12 パス更新も in-place で行う（RSS `9.61 MiB`）。
   - Tsukuyomi は `Array Particle` の要素ごとにボックス化／RC 制御＋毎回の `Particle` レコード再確保が発生し、**実行時間 `13.45x–17.72x`・ピーク RSS `3.8x`** の差が生じた。単相化による平坦値配列（unboxed struct array）と in-place 更新の導入が最大の改善余地。
2. **狭整数・`f32` 標準ジェネリック配列 (`mono_narrow_array_i8_f32`: `9.62x` vs Rust / `13.03x` vs Blood)**
   - Tsukuyomi `361bed60` はソース上で `MutableArray U8` / `MutableArray F32` を受け付けたものの、RSS が `33.00 MiB`（`1M × 4 配列` が約 `32 MiB` 相当、すなわち 1 要素あたり 8B 級スロット）となり、Rust (`11.49 MiB`) / Blood (`9.59 MiB`) の 1B/4B 詰め表現と明確な差が出た。
   - 帯域消費・キャッシュ効率・自動ベクトル化のすべてが阻害され、`9.62x–13.03x` の差として現れた。さらに `narrowU8PassSmall` 内の `@float.toU8 (@float.fromInt nv)` のような変換ヘルパ経由コストも重なっている。
3. **多相高階関数パイプライン (`mono_generic_hof_pipeline`: `4.07x` vs Rust / `5.23x` vs Blood)**
   - 4 本の中で最も差が小さい（`4.07x–5.23x`）。全言語で各段の配列実体化を強制しているためメモリアロケーションと帯域が共通下限になり、間接クロージャ呼出＋ボックス化差が約 4–5 倍に収まった。
   - なお Blood はこのワークロードでも `3.84 ms` と Rust (`4.93 ms`) を上回り、単相化＋ゼロ RC バッファの効きを示した。
4. **ジェネリック・コンテナ＋比較器ソート (`mono_generic_container_sort`: `12.50x` vs Rust / `9.69x` vs Blood)**
   - `O(N log N)` のマージソートと比較器呼出・二分探索では、比較器 `cmp` の間接呼出＋`Item` 構造体のボックス化／RC 増減がホットループ全体に掛け算で効き、`156.14 ms`（Rust `12.49 ms` / Blood `16.11 ms`）となった。
   - 興味深い点として、Blood は `generic_merge_sort` で `T: std.Clone` と `SortState { arr, buf }` を経由しても `16.11 ms`（Rust の `1.29x`）に留まっており、単相化で比較器インライン展開が効く効果が明瞭に観測できた。
5. **バイナリサイズの優位性は維持**
   - `tky-native` は 4 本すべてを含んで **`170,376 B` raw / `170,360 B` stripped** と、Blood (`245,032 B`, `0.70x`)・Rust (`447,840 B` raw `0.38x` / `351,424 B` stripped `0.48x`) より大幅に小さい。今後の最適化課題は「サイズ優位を保ったまま、ホットなジェネリック型・構造体配列を選択的単相化＋アンボックス化すること」と明確に位置づけられる。
