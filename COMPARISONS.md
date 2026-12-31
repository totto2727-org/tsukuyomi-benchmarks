# Comparisons & Justified N/A Matrix

All comparisons use `--release` builds only, strict serial ABBA ordering on a single idle host, deterministic output/checksum verification, Perceus RC leak freedom (`TKY_RT_STATS=1`, zero `PERCEUS RC LEAK` errors / zero live allocations), and identical `strip` / `wasm-opt` conditions.

## Practical Standard-Library Comparison Policy

| Suites | Axis 3 Policy | Meaning |
| --- | --- | --- |
| `suite-core`, `suite-mono` | Strict `algorithm_equivalence` | Identical algorithms, data layouts, and loop structures across every language to isolate compiler, monomorphization, effect, SIMD, and runtime codegen quality. |
| `suite-std`, `suite-parallel`, `suite-ui` | Practical `idiomatic_stdlib_parity` (`semantic_equivalence`) | Each language uses its idiomatic standard library or standard ecosystem crates/modules (locked in committed `Cargo.lock` / `go.sum`, or built-in Node.js APIs where available) verified by bit-exact cross-language checksums. Peers lacking equivalent stdlib/ecosystem coverage without hand-rolled polyfills are marked justified `N/A`. |

## Suite Overview

| Suite | Competitors & Key Ecosystem Packages | N/A Justifications |
| --- | --- | --- |
| `suite-compile` | Rust (`cargo build --release`), Go, MoonBit, Blood (`0.0.28`) | NSH is UI-only; self-host `cmd/tky` & `tky.wasm` are Tsukuyomi-specific |
| `suite-core` | Rust (`--release`, `lto = "thin"`), Go, MoonBit, Blood (`0.0.28`), Node.js | NSH is UI-only (Blood `0.0.28` provides `std.simd.f32x4` and runs all 5 core workloads including `w5_simd_math`) |
| `suite-mono` | Rust (`--release`, `lto = "thin"`), Go, MoonBit, Blood (`0.0.28`), Node.js | `mono_generic_container_sort` removed (moved to `suite-std/std_sort`); NSH is UI-only |
| `suite-parallel` | Rust (`tokio`, `tokio-stream`, `futures`, `rayon`, `dashmap`, `matchit`, `http`, `cookie`, `httpdate`, `eventsource-stream`, `tungstenite`, `hmac`, `sha2`, `subtle`, `serde`, `serde_json`, `bytes`, `time`, `base64`), Go (stdlib `net/http`, `crypto/*`, `encoding/*`, `container/heap`), Blood (`0.0.28` for fibers/parmap/scaling), Node.js (`node:stream`, `node:events`, JSON-RPC/RPC) | Blood `0.0.28` lacks multi-subscriber PubSub, striped concurrent map/pool, lazy async stream pipelines (`mapPar`), JSON-RPC/RPC router, and HTTP/SSE/WS/HTTP2 guard; MoonBit lacks multi-threaded task/pool/stream/HTTP equivalents; Wasm targets are single-threaded (and `std/crypto_backend/backend_wasm_cm.tky` lacks SHA-1 `op=11` required by WebSocket handshake) |
| `suite-std` | Rust (`std`, `lru`, `rand`, `slab`, `petgraph`, `glam`, `libm`, `base64`, `ed25519-dalek`, `hex`, `hmac`, `icu_locale_core`, `icu_plurals`, `pem`, `serde_json`, `sha2`, `x509-parser`, `regex`, `globset`, `unicode-segmentation`, `unicode-width`, `unicode-normalization`, `memchr`, `winnow`, `pulldown-cmark`, `syntect`, `serde_yaml_ng`, `toml`, `quick-xml`, `csv`, `prost`, `leb128fmt`, `plist`, `crc32fast`, `adler2`, `flate2`, `zstd`, `brotli`, `tar`, `zip`, `aws-lc-rs`, `chrono`, `uuid`, `url`, `semver`, `ipnet`, `mime`, `multer`, `croner`, `num-bigint`, `bigdecimal`, `bytes`, `futures-util`, `rusqlite`), Go (`slices`, `container/heap`, `container/list`, `math/rand/v2`, `math`, `crypto/*`, `doublestar/v4`, `uniseg`, `x/text`, `yaml.v3`, `go-toml/v2`, `protobuf`, `howett.net/plist`, `klauspost/compress`, `andybalholm/brotli`, `google/uuid`, `Masterminds/semver/v3`, `robfig/cron/v3`, `shopspring/decimal`, `modernc.org/sqlite`), MoonBit (`std_sort`, `collections`, `graph_algo`, `math_stats_spatial`, `wasm_boundary`), Blood `0.0.28` (`std_sort`, `collections`, `wasm_boundary`, CLI `bgrep`/`bfd`/`bdu`/`bjq`/`bawk`), Node.js (`Intl`, `node:crypto`, `node:sqlite`, `std_sort`, `collections`, `graph_algo`, `math_stats_spatial`, `text_unicode_glob_regex`, `wasm_boundary`) | See per-workload N/A details below (`tky-wasm-cm` crypto `op=4/6..8/10/11` fail-closed traps, native-only `sql_sqlite` and `parser_highlight`, `crypto_compress` `js-node` missing built-in tar/zip, and missing stdlib/ecosystem peers in MoonBit/Blood/JS) |
| `suite-ui` | NSH (`longbridge/nsh 0.6.0`), Rust (`serde_json`, `similar`, `vte`, `png`, `quick-xml`, `palette`, `pulldown-cmark`) | NSH `0.6.0` lacks `ui_plot`/`ui_editor`/`ui_term`, offscreen SVG/CanvasOp, and `ui_markup`/`ui_base_core` modules; Go/MoonBit/JS restricted out of UI comparison per owner policy |

## Runtime Execution Notes

- **`tky-wasm-jspi` direct-run execution**: When a generated JSPI wrapper (`.mjs`) omits `effect` imports (for example, direct-run binaries with `isDirectRun && ENTRY_CAPS == []`), the runner invokes Node.js without setting `TKY_EFFECT_ENTRY`. Legacy toolchains and capability-export wrappers that import `effect` retain the `TKY_EFFECT_ENTRY` fallback.
- **`suite-std` CLI benchmarks**: The five Tsukuyomi CLI benchmarks (`tgrep`, `tfd`, `tdu`, `tjq`, `tawk`) live under `suites/suite-std/cli/` and are built in `--release` mode automatically when running CLI comparisons (`TKY_CLI_BIN_DIR` remains supported as an optional prebuilt binary override).
- **`TKY_RT_STATS=1` silent clean-exit behavior (`tky 0.3.0+`)**: In `tsukuyomi-lang` (`toolchain/compiler/codegen_llvm_rt/llvm_flat_emit.tky`), `emitMainWrapperIrL` unconditionally calls `@tky_live_allocations()` at program exit and exits `2` with `PERCEUS RC LEAK DETECTED: <N> live allocations remaining` (native) or `PERCEUS RC LEAK live_allocations=<N>` (Wasm) whenever `live_allocations != 0`. Clean runs (`live_allocations == 0`) exit `0` with empty stderr. The runner parses both leak formats and keeps `evaluateRcLeakGate` fail-closed (any non-zero exit, non-zero `live_allocations`, stderr `PERCEUS RC LEAK` hit, unverified row, or missing `rcLeakStderrHits` evidence fails the gate).
- **`std/content` exclusion verdict**: Confirmed via read-only inspection of `tsukuyomi-lang` `origin/main` (`4275e579`) that all 4 files under `toolchain/std/content/` (`collection.tky`, `links.tky`, `query.tky`, `router.tky`) are thin static-site-generator composition glue over `@yaml`, `@schema`, `@ui`, `@glob`, `@http`, `@ui_web`, and `@content_nav`. Underlying algorithmic cores are covered by `text_unicode_glob_regex`, `serde_schema_formats`, `parser_highlight`, `http_router_event_loop`, and `ui_markup_base_core`.
- **`std/sorted_map` wiring**: `std/sorted_map` (pure `.tky` Hirai-Yamamoto `(3, 2)` weight-balanced BST) is wired into `suites/suite-std/graph_algo/tky/main.tky`, replacing the `std/graph/rbtree.tky` bridge while keeping checksum `978289964189` unchanged across all 9 targets.

## Per-Workload Parity & Structural Notes

The two previously flagged unfair structural mismatches (`suite-ui / heavy_ui_plot_editor_term` and `suite-parallel / rpc_pubsub`) have been **resolved** and removed from this table:

- `heavy_ui_plot_editor_term` (`399683282854`): Rust now uses `vte 0.15` and `similar 2.7` plus matching `ui_plot` layout/treemap/hit-test logic; `tky-wasm-cm` is also enabled and verified.
- `rpc_pubsub` (`549590487166`): Rust (`tokio` + `tokio-stream` + `futures`), Go, and Node.js (`node:stream` `PassThrough` + `node:events` `once`) now execute genuine 4-topic × 4-subscriber bounded (cap-64) fan-out with backpressure semantics; `blood-native` is marked justified `N/A`.

| Suite | Workload | Checksum | Tsukuyomi Implementation & Parity Notes | Competitor Implementation & Justified `N/A` |
| --- | --- | --- | --- | --- |
| `suite-std` | `std_sort` | `261672473511` | `@array.sort`, `@array.sortBy` (allocating top-down merge sort), `@arrays.stableSortBy` (aliased to avoid built-in shadowing); local `bsearch*` helper (missing `std/array` binary search). | All 11 targets: Rust `slice::sort` / `sort_unstable` / `binary_search*`; Go `slices.Sort*` / `BinarySearch*`; MoonBit `Array::sort` / `stable_sort` / `sort_by` / `binary_search*`; Blood `0.0.28` `Vec.sort*` / `binary_search*`; JS `Int32Array.sort` / `Array.prototype.sort` + local bsearch. |
| `suite-std` | `collections_core` | `980976775965` | Persistent CHAMP `@map`/`@set` (`intersect` synthesized via `@set.diff a (@set.diff a b)`), mutable SoA `@mutableMap`/`@mutableSet`, persistent Banker's `@deque.Deque` + ring `@deque.MutableDeque`, persistent Leftist `@heap.Heap` + binary `@heap.MutableHeap`, `@slotSlab.SlotSlab` (aliased to avoid built-in `@slab` shadowing), and `Semaphore`-synchronized `@cache.WeightedCache` (strict LRU) & `@random.withSeeded`/`shuffle`. `std/sorted_map` is covered in `graph_algo`. | All 11 targets: Rust mutable `HashMap`/`HashSet`/`VecDeque`/`BinaryHeap<Reverse<i64>>`, `slab::Slab`, `lru::LruCache`, `rand::SmallRng`; Go built-in `map`, ring deque, `container/heap`, slot-slab, `container/list`+`map` LRU, `math/rand/v2`; MoonBit `@immut/hash*`, `Map`, `@hashset`, `@deque`, `@priority_queue`, slot-slab, LRU, `@random.Rand::chacha8`; Blood `0.0.28` `std.Map`/`Set`/`VecDeque`/`BinaryHeap`/`SlotMap`/`OrderedMap`/`rand.seeded`; JS `Map`/`Set`, ring deque, binary heap, slot-slab, `Math.random`. |
| `suite-std` | `graph_algo` | `978289964189` | Pure immutable COW `@graph.Graph` (`bfs`, `dfs`, `topoSort`, `hasCycle`, `dijkstraAll`, `dijkstra`, `scc`) plus `@sorted_map.SortedMap` (`std/sorted_map`, Hirai-Yamamoto `(3, 2)` weight-balanced BST replacing `std/graph/rbtree.tky` bridge) and `trie.tky` (`:` separator avoids `TKY-LINT-014`). | 9 targets: Rust `petgraph 0.8` + `BTreeMap` + byte-keyed trie; MoonBit `@deque`/`@priority_queue` + `@sorted_map.SortedMap` + trie; Go/JS adjacency-list graph + LLRB tree + trie. Blood `0.0.28`: `N/A` (no graph, ordered tree map, or trie stdlib). |
| `suite-std` | `math_stats_spatial` | `852686222097` | `std/math`, `std/math/spatial`, and `std/math/stats` (`stats.tky` legacy bit-packed `Array Int -> Int` float functions alongside `infer.tky` native `Array F64 -> F64`). `infer.tky` uses Abramowitz & Stegun 7.1.26 `erfc` (`|err| < 1.5e-7`); quantized at `1e-3` for `erfc`/`normalCdf`/`mannWhitneyU.pValue` and `1e-4` for spatial/descriptive/quantile/MAD/HL/z-score so all peers match bit-exactly. | 9 targets: Rust `glam 0.30` + `libm 0.2`; Go `math.Erfc`/`math.Sqrt`/`slices.Sort`; MoonBit & JS use A&S 7.1.26 `erfc` via `@math.exp`/`Math.exp` (no stdlib `erfc`). Blood `0.0.28`: `N/A`. |
| `suite-std` | `cred_i18n_obs` | `154931243356` | `std/cred` (JWT HS256/HS512/EdDSA, JWK/JWKS, RFC 7638 thumbprints, X.509 Ed25519 certs), `std/i18n` (BCP 47, CLDR plurals, catalog interpolation), `std/metrics` (Prometheus Text 0.0.4; note **256-sample rolling ring buffer** for nearest-rank summary quantiles while `sum`/`count` are cumulative), `std/otel` (W3C Trace Context + 400-span tree; `MemoryTracerLayer` exports LIFO and caps at 1024 spans). | 6 targets (`tky-native`, `tky-wasm-jspi`, `rust-native`, `rust-wasm32-wasip2`, `go-native`, `js-node`). Rust uses `base64`, `ed25519-dalek`, `hex`, `hmac`, `icu_locale_core 2`, `icu_plurals 2` (avoiding `intl_pluralrules 7.0.2` Arabic `% 100` bug), `pem`, `serde_json`, `sha2`, `x509-parser` + exact 256-sample summary/W3C tracer. Go uses stdlib only. Node uses `node:crypto` + `Intl`. `tky-wasm-cm`: `N/A` (`backend_wasm_cm.tky` intentionally traps fail-closed on Ed25519 `op=6..8` and HMAC-SHA512 `op=4` to preserve 17-import WASI 0.2 invariant). MoonBit/Blood: `N/A`. |
| `suite-std` | `text_unicode_glob_regex` | `686851846597` | `std/str`, `std/unicode` (UTF-8, NFD/NFC, graphemeCount, displayWidth, UCD), `std/regex`, `std/glob` (`compile`, `matches`, `parseGitignore`, `isIgnored`), `std/bytes`, `std/mutable_buffer` (SIMD count/index). | 7 targets: Rust (`regex`, `globset`, `unicode-segmentation`, `unicode-width`, `unicode-normalization`, `memchr`), Go (`doublestar/v4`, `uniseg`, `x/text`), Node.js. MoonBit/Blood: `N/A` (no stdlib regex/glob/unicode-width/normalization). |
| `suite-std` | `parser_highlight` | `906827164034` | `std/parser` (Pratt + combinator), `std/markdown` (GFM), `std/highlight` (`LayerLive` Tree-sitter highlighting for `rust`/`javascript`/`json` + HTML entity escaping). | 2 targets (`tky-native`, `rust-native` with `winnow`, `pulldown-cmark`, `syntect`). Wasm & other peers: `N/A` (native-only Tree-sitter bridge / no combined peer). |
| `suite-std` | `serde_schema_formats` | `382713406873` | Unordered JSON default pair: `@json.stringify` (unordered CHAMP `std/map`), `@yaml.stringify` (`sortKeys = false`), `@toml.stringify` (sorted tables), `@xml.parse`/`stringify`/`findByTag` (full DOM round-trip, superseding the pre-Wave-2 `s3` `@xml.tokenize` vs `quick_xml::Reader::read_event` streaming asymmetry), `@csv` (RFC 4180), `@schema.encodeString` (`@json.stringify`), `@validation`. | 6 targets: Rust (`serde_json` `--features preserve_order` -> `IndexMap`, `std` uses SipHash-1-3 `RandomState` rather than `foldhash` which is `no_std`-only; `serde_yaml_ng` `IndexMap`; `toml` `BTreeMap`; `quick-xml` DOM; `csv`), Go (`encoding/json` unconditionally sorts `map[string]any` keys alphabetically with no stdlib unordered opt-out; `yaml.v3` sorted map; `go-toml/v2`; `encoding/xml` DOM; `encoding/csv`). MoonBit/Blood/JS: `N/A`. |
| `suite-std` | `serde_schema_formats_canonical` | `382713406873` | Canonical sorted JSON pair (`--canonical`): `@json.stringifyCanonical` (lexicographically sorted keys) with exact 3-way sorted-map JSON parity; YAML, TOML, XML DOM, CSV, Schema, and Validation identical to `serde_schema_formats`. | 6 targets: Rust (default `serde_json` `BTreeMap`, `serde_yaml_ng`, `toml`, `quick-xml` DOM, `csv`), Go (`encoding/json` sorted `map[string]any`, `yaml.v3`, `go-toml/v2`, `encoding/xml` DOM, `encoding/csv`). MoonBit/Blood/JS: `N/A`. |
| `suite-std` | `binary_codecs` | `538307335891` | `std/encoding` (Base64 std/url, Hex), `std/proto` (Protobuf v3 wire), `std/varint` (LEB128/ZigZag), `std/binary` (BE/LE 16/32/64, CRC32, Adler32), `std/plist` (XML round-trip + `bplist00` decode). | 6 targets: Rust (`base64`, `hex`, `prost`, `leb128fmt`, `plist`, `crc32fast`, `adler2`), Go (`protobuf`, `howett.net/plist`, stdlib). JS/MoonBit/Blood: `N/A`. |
| `suite-std` | `value_parsers` | `434067860812` | `std/datetime` (incl. Vixie `cron.tky`), `std/duration`, `std/uuid` (pure `parse`/`compare`/`isNil` — `std/uuid.v5` traps on `wasm-cm` because `backend_wasm_cm.tky` omits SHA-1 `op=11` / MD5 `op=10`), `std/id`, `std/url`, `std/semver`, `std/ip` (IPv4/IPv6 CIDR), `std/mime` (media type + streaming `multipart.tky`), `std/num` (`BigInt`/`BigDecimal`), `std/math`, `std/float`. | 6 targets (removed stale hand-rolled JS/MoonBit polyfills!): Rust (`chrono`, `uuid`, `url`, `semver`, `ipnet`, `mime`, `croner 5`, `multer 3`, `bytes`, `futures-util`, `num-bigint`, `bigdecimal`), Go (`google/uuid`, `Masterminds/semver/v3`, `robfig/cron/v3`, `shopspring/decimal`, stdlib `mime/multipart`). JS/MoonBit/Blood: `N/A`. |
| `suite-std` | `crypto_compress` | `114035882412` | Updated from raw `gzLen` hash to **round-trip decompressed content checksum** across `std/crypto` (SHA-256/512, HMAC-SHA256/512, HKDF-SHA256, timingSafeEqual, Ed25519), `std/compress` (gzip/zstd/brotli), and `std/archive` (tar/tar.gz/zip Deflate). | 3 targets (`tky-native`, `rust-native` [`aws-lc-rs`, `flate2`, `zstd`, `brotli`, `tar`, `zip`], `go-native` [`klauspost/compress`, `andybalholm/brotli`, stdlib `crypto/*`, `archive/*`]). `tky-wasm-cm`: `N/A` (SHA-512/HMAC-SHA512/Ed25519 trap + WIT compress plug). `tky-wasm-jspi`: `N/A` (HKDF-Expand needs external `@noble/hashes`). `rust-wasm32-wasip2`: `N/A` (native-only `aws-lc-rs`/`zstd`). `js-node`: `N/A` (built-ins lack TAR/ZIP archive codecs). MoonBit/Blood: `N/A`. |
| `suite-std` | `sql_sqlite` | `131178734585` | `std/sql` + `std/sql_sqlite` (`LayerNativeMemory` `:memory:` DDL, 2 indexes, 1k users + 4k orders bulk insert, 200 PK/composite lookups, 50 JOIN+GROUP BY). | 4 native targets: Rust (`rusqlite`), Go (`modernc.org/sqlite`, `CGO_ENABLED=0`), Node.js (`node:sqlite`). All Wasm targets & MoonBit/Blood: `N/A`. |
| `suite-parallel` | `concurrent_sync_pool` | `813552851516` | `std/concurrent` (`AtomicIntArray`, 64-stripe `ConcurrentMap`, `mapBounded`, `@queue`) + `std/pool` (`scoped`, `withResource`, stats). Phase 1 uses `@fiber.all` (see `forkJoinAll` `Mut` effect-row note). | 3 targets: Rust (`dashmap 6.2`, `tokio`), Go (`sync`/channels). Wasm/Blood/MoonBit/JS: `N/A`. |
| `suite-parallel` | `stream_pipeline` | `998343031801` | `std/stream` (`fromArrayChunked`, `map`, `filter`, `mapAccum`, `flatMap`, `concat`, `merge`, `take`, `runFold`, `mapPar 8`, pull stream adapters). | 4 targets: Rust (`futures`, `tokio`, `tokio-stream`), Go, Node.js (`node:stream`). Wasm/Blood/MoonBit: `N/A`. |
| `suite-parallel` | `jsonrpc_rpc_dispatch` | `883983772366` | `std/jsonrpc` (Content-Length framing, 53B incremental decode, router, `PendingTracker`) + `std/rpc` (typed endpoints, metrics/tracing/auth middleware, unary + batch dispatch). | 5 targets (`tky-native`, `tky-wasm-cm`, `rust-native` [`serde`, `serde_json`], `go-native`, `js-node`). Blood/MoonBit: `N/A`. |
| `suite-parallel` | `http_router_event_loop` | `694476645987` | `std/http` (Sans-IO router/sub-router/middleware chain, RFC 6265/HMAC cookies, RFC 9110 Accept negotiation, SSE chunked decoder, RFC 6455 WebSocket handshake/frames, HTTP/2 DoS guard) + deterministic zero-delay (`Wait 0`) `std/event_loop` FIFO scheduling (non-zero `Wait ms` uses OS `@clock.sleepMs` with no virtual clock). | 3 targets: Rust (`matchit`, `http`, `cookie`, `httpdate`, `hmac`, `sha2`, `subtle`, `eventsource-stream`, `futures`, `tungstenite`, `bytes`, `time`, `base64`), Go (stdlib `net/http`, `net/http/httptest`, `crypto/*`, `encoding/*`, `container/heap`). `tky-wasm-cm`/`tky-wasm-jspi`: `N/A` (`@http.wsComputeAcceptKey` calls `@uuid.sha1Bytes` -> `backend_wasm_cm.tky` missing SHA-1 `op=11`). JS/Blood/MoonBit: `N/A`. |
| `suite-ui` | `heavy_ui_plot_editor_term` | `399683282854` | `std/ui_term` (`vtParserFeed`), `std/ui_editor` (`computeInlineDiff`, unified diff, find/replace, wrap), `std/ui_plot` (scales, ticks, treemap layout, render, hit-test). | 3 targets (`tky-native`, `tky-wasm-cm`, `rust-native` [`similar 2.7`, `vte 0.15`]). NSH/Go/MoonBit/JS: `N/A`. |
| `suite-ui` | `media_svg_canvas` | `509388279855` | `std/ui` (SVG escape/sanitize, `CanvasOp` TCNV v1 wire codec, damage rects), `std/ui_canvas` (geometry, winding, stroke hit-test, pure PNG encode/decode/resize), `std/ui_media` (`renderNodeToSvg`, dirty-rect Porter-Duff video frame step). | 3 targets (`tky-native`, `tky-wasm-cm`, `rust-native` [`png 0.17`, `quick-xml 0.37`]). NSH/Go/MoonBit/JS: `N/A`. |
| `suite-ui` | `ui_markup_base_core` | `426122144768` | `std/ui_markup` + `std/ui` (HTML parse/sanitize/plaintext, GFM Markdown + TOC, slugify, table cells), `std/ui_base_core` (`calendar_math`, `color_math`, `collection_nav`, `data_grid_math`), `std/ui` (tree layout, reactive `mountTemplate`/`batch`, roving tabindex, anchor positioning). | 3 targets (`tky-native`, `tky-wasm-cm`, `rust-native` [`palette 0.7`, `pulldown-cmark 0.13`, `quick-xml 0.37`]). NSH/Go/MoonBit/JS: `N/A`. |
| `suite-ui` | `pokedex_ui` | `6328830141` | `suites/suite-ui/pokedex/tky_app`: reactive `std/ui` + `std/ui_web` app decoding 7 fields (`id`, `name`, `types`, `hp`, `attack`, `defense`, `speed`) via idiomatic `@json.parseDoc` (Method B, retaining `"std/json"` dependency; hand-written custom RFC 8259 parser Method C rejected under the Practical Stdlib Comparison Policy). Runtime `@fs.readFile`. | 2 targets (`tky-native`, `nsh-native` [`longbridge/nsh 0.6.0`, `serde_json`, decodes 9 fields, embeds dataset with `include_str!`]). Engine difference (Tsukuyomi virtual list + `WebDomStateLayer` vs NSH Taffy layout + a11y + headless press dispatch) and field-count asymmetry (`tky` 7 / `nsh` 9) documented. Go/MoonBit/JS/Blood: `N/A`. |
| `suite-ui` | `pokedex_filter` | `6328830141` | Standalone non-UI package `suites/suite-ui/pokedex/tky_filter` depending only on `"std/json"` (NO `std/ui` or `std/ui_web`, resolving the UI bundle binary-size bloat in `pokedex_filter`). Decodes 7 fields via idiomatic `@json.parseDoc` (Method B); runtime `@fs.readFile`. | 2 targets (`tky-native`, `rust-native` [`serde`/`serde_json`, decodes 3 fields `id`, `name`, `types` directly with `IgnoredAny` skip]). Field-count asymmetry (`rust` 3 / `tky` 7) documented. NSH/Blood/Go/MoonBit/JS: `N/A`. |

## Complete Exhaustive `toolchain/std/*` Coverage Matrix (`tsukuyomi-lang` `56d107e1`)

Verified directly against `git ls-tree origin/main toolchain/std/` in `tsukuyomi-lang` (`56d107e1`): **131 top-level entries** (**127 directories** + **4 Nix files**), plus **3 nested subpackages** (`math/spatial`, `math/stats`, `internal/num_core`) and **2 `std/graph` sub-exports** (`graph/rbtree.tky`, `graph/trie.tky`).

**Coverage verdict: 0 unassigned algorithmic gaps.** Every algorithmic, codec, parser, crypto, data-structure, math, concurrency, networking, and headless UI package maps to a concrete workload; every excluded entry has an explicit justification below.

| `toolchain/std/*` entry | Kind | Classification | Suite / Workload or Exclusion Rationale |
| --- | --- | --- | --- |
| `ai` | dir | Excluded | High-level LLM/decision client abstraction (external API service) |
| `ai_openai` | dir | Excluded | External OpenAI HTTP provider wire client |
| `archive` | dir | Benchmarked | `suite-std/crypto_compress` (`tar`, `tar.gz`, `zip` Deflate round-trip) |
| `array` | dir | Benchmarked | `suite-std/std_sort`, `suite-mono`, `suite-parallel` |
| `bench` | dir | Excluded | Benchmark harness meta-library |
| `binary` | dir | Benchmarked | `suite-std/binary_codecs` (BE/LE 16/32/64, CRC32, Adler32) |
| `bridges` | dir | Excluded | Native Rust FFI bridge crates directory (exercised via `crypto`, `compress`, `sql_sqlite`, `highlight`, `ui_media`) |
| `bridges.nix` | file | Excluded | Nix build definition for native bridges |
| `bytes` | dir | Benchmarked | `suite-std/text_unicode_glob_regex`, `suite-std/wasm_boundary`, `suite-std/cli/*` |
| `cache` | dir | Benchmarked | `suite-std/collections_core` (`WeightedCache` strict LRU) |
| `check_plugin` | dir | Benchmarked | `suite-std/wasm_boundary_arena` (TKAR v1 AST arena check-plugin ABI) |
| `cli` | dir | Benchmarked | `suite-std/cli/{tawk,tdu,tfd,tgrep,tjq}` |
| `clipboard` | dir | Excluded | OS clipboard FFI wrapper (`arboard`) |
| `cloudflare` | dir | Excluded | Cloudflare Workers host SDK/bindings |
| `compress` | dir | Benchmarked | `suite-std/crypto_compress` (gzip/zstd/brotli round-trip checksum) |
| `concurrent` | dir | Benchmarked | `suite-parallel/concurrent_sync_pool` (`AtomicIntArray`, 64-stripe `ConcurrentMap`, `mapBounded`) |
| `config` | dir | Excluded | Thin JSON/env config loader + secret redaction glue over `std/json` |
| `content` | dir | Excluded | Static-site-generator glue over `@yaml`, `@schema`, `@ui`, `@glob`, `@http`, `@ui_web`, `@content_nav` |
| `content_nav` | dir | Excluded | Trivial 19-line array `map` + linear `neighbors` helper |
| `core` | dir | Excluded | Core language utility/re-export package |
| `cred` | dir | Benchmarked | `suite-std/cred_i18n_obs` (JWT HS256/HS512/EdDSA, JWK/JWKS, RFC 7638, X.509 Ed25519) |
| `crypto` | dir | Benchmarked | `suite-std/crypto_compress`, `suite-std/cred_i18n_obs` |
| `crypto_backend` | dir | Excluded | Target-scoped host delegation layer backing `std/crypto` |
| `csv` | dir | Benchmarked | `suite-std/serde_schema_formats{,_canonical}` (RFC 4180 parse/stringify round-trip) |
| `datetime` | dir | Benchmarked | `suite-std/value_parsers` (ISO/date ops + Vixie `cron.tky`), `suite-parallel/http_router_event_loop` |
| `deque` | dir | Benchmarked | `suite-std/collections_core` (`Deque` + `MutableDeque`) |
| `duration` | dir | Benchmarked | `suite-std/collections_core`, `suite-std/value_parsers` |
| `encoding` | dir | Benchmarked | `suite-std/binary_codecs` (Base64 std/url, Hex), `suite-parallel/http_router_event_loop` |
| `event_loop` | dir | Benchmarked | `suite-parallel/http_router_event_loop` (deterministic `Wait 0` FIFO scheduling) |
| `expect` | dir | Excluded | Test assertion and snapshot store framework |
| `flake.lock` | file | Excluded | Nix flake lockfile |
| `flake.nix` | file | Excluded | Nix flake definition for stdlib bridges/toolchain |
| `float` | dir | Benchmarked | `suite-core`, `suite-mono`, `suite-std/value_parsers`, `suite-std/std_sort`, `suite-ui` |
| `fs_walk` | dir | Benchmarked | `suite-std/cli/{tawk,tdu,tfd,tgrep,tjq}` |
| `git` | dir | Excluded | Target-scoped local Git bridge (`gix` / host glue) |
| `glob` | dir | Benchmarked | `suite-std/text_unicode_glob_regex`, `suite-std/cli/{tdu,tfd,tgrep}` |
| `go_bridge` | dir | Excluded | Go cgo FFI glue package |
| `graph` | dir | Benchmarked | `suite-std/graph_algo` (`graph.tky`, `trie.tky`; `rbtree.tky` superseded as ordered-map target by `std/sorted_map`) |
| `heap` | dir | Benchmarked | `suite-std/collections_core` (`Heap` + `MutableHeap`) |
| `highlight` | dir | Benchmarked | `suite-std/parser_highlight` (Tree-sitter native `LayerLive` highlighting) |
| `hot_reload` | dir | Excluded | Host dynamic library loader and dev server protocol |
| `http` | dir | Benchmarked | `suite-parallel/http_router_event_loop` (router, middleware, cookies, accepts, SSE, WS, HTTP/2 guard) |
| `http_native` | dir | Excluded | Native TLS/HTTP host bridge (`rustls`/`reqwest`/`ntex`) |
| `i18n` | dir | Benchmarked | `suite-std/cred_i18n_obs` (BCP 47, CLDR plurals, catalog interpolation) |
| `id` | dir | Benchmarked | `suite-std/value_parsers` (prefixed UUIDv4 parse + validation) |
| `integration` | dir | Excluded | Cross-package integration test suite package |
| `internal` | dir | Excluded | Private shared stdlib internals directory (`internal/num_core`) |
| `ip` | dir | Benchmarked | `suite-std/value_parsers` (IPv4/IPv6 RFC 5952, CIDR algebra) |
| `json` | dir | Benchmarked | `suite-std/serde_schema_formats{,_canonical}`, `suite-parallel/jsonrpc_rpc_dispatch`, `suite-ui/pokedex*`, `suite-std/cli/tjq` |
| `jsonrpc` | dir | Benchmarked | `suite-parallel/jsonrpc_rpc_dispatch` (Content-Length framing, incremental decode, router, `PendingTracker`) |
| `log` | dir | Excluded | Thin structured log formatting / console / memory sink wrapper |
| `lsp` | dir | Excluded | LSP 3.17 protocol type definitions and framing glue atop `jsonrpc` |
| `map` | dir | Benchmarked | `suite-std/collections_core` (persistent 32-way CHAMP `Map`) |
| `markdown` | dir | Benchmarked | `suite-std/parser_highlight` (GFM Markdown parse + HTML render) |
| `math` | dir | Benchmarked | `suite-std/math_stats_spatial`, `suite-std/value_parsers` |
| `mcp` | dir | Excluded | Model Context Protocol schema/router glue atop `jsonrpc` |
| `metrics` | dir | Benchmarked | `suite-std/cred_i18n_obs`, `suite-parallel/jsonrpc_rpc_dispatch`, `suite-parallel/http_router_event_loop` |
| `mime` | dir | Benchmarked | `suite-std/value_parsers` (media type + streaming `multipart/form-data`) |
| `mut` | dir | Benchmarked | `suite-std/collections_core`, `suite-std/graph_algo`, across suites (`withLocalMut`) |
| `mutable_buffer` | dir | Benchmarked | `suite-std/text_unicode_glob_regex`, `suite-std/cli/*`, runner |
| `mutable_map` | dir | Benchmarked | `suite-std/collections_core`, `suite-std/graph_algo` |
| `mutable_set` | dir | Benchmarked | `suite-std/collections_core` |
| `nix` | dir | Excluded | Nix build file (`hermetic-llvm-noclang.nix` + sources JSON) |
| `nullable` | dir | Excluded | Core ADT wrapper (prelude re-export) |
| `nullish` | dir | Excluded | Core ADT wrapper (prelude re-export) |
| `num` | dir | Benchmarked | `suite-std/value_parsers` (`BigInt`, `BigDecimal`) |
| `option` | dir | Excluded | Core ADT (`Option`, prelude re-export) |
| `oracle` | dir | Excluded | Model-based testing & deterministic concurrency explorer meta-library |
| `otel` | dir | Benchmarked | `suite-std/cred_i18n_obs`, `suite-parallel/jsonrpc_rpc_dispatch`, `suite-parallel/http_router_event_loop` |
| `parallelism` | dir | Benchmarked | `suite-parallel/{fiber_spawn_join,parallel_map_chunked,work_stealing_scale}`, `suite-std/cli/*` |
| `parser` | dir | Benchmarked | `suite-std/parser_highlight` (Pratt + combinator grammar), `suite-std/cli/tjq` |
| `pbt` | dir | Excluded | Property-based testing framework meta-library |
| `platform` | dir | Excluded | OS/path interface definitions |
| `platform_native` | dir | Excluded | Native OS filesystem/process Layer implementation |
| `platform_wasm` | dir | Excluded | Virtual Wasm host Layer implementation |
| `plist` | dir | Benchmarked | `suite-std/binary_codecs` (XML plist round-trip + `bplist00` decode) |
| `pool` | dir | Benchmarked | `suite-parallel/concurrent_sync_pool` (`scoped`, `withResource`, stats) |
| `posix` | dir | Excluded | POSIX syscall/errno constants wrapper |
| `prelude` | dir | Excluded | Default prelude re-exporting core ADTs |
| `proto` | dir | Benchmarked | `suite-std/binary_codecs` (Protobuf v3 wire encode/decode) |
| `pubsub` | dir | Benchmarked | `suite-parallel/rpc_pubsub` (4-topic × 4-subscriber bounded fan-out) |
| `quote` | dir | Excluded | Typed expression quoting DSL helper |
| `random` | dir | Benchmarked | `suite-std/collections_core` (`withSeeded`, `nextRange`, `shuffle`), `suite-parallel/jsonrpc_rpc_dispatch` |
| `regex` | dir | Benchmarked | `suite-std/text_unicode_glob_regex`, `suite-std/cli/{tawk,tfd,tgrep,tjq}` |
| `resilience` | dir | Excluded | Async retry/schedule/circuit-breaker/bulkhead orchestration wrappers |
| `result` | dir | Excluded | Core ADT (`Result`, prelude re-export) |
| `rpc` | dir | Benchmarked | `suite-parallel/jsonrpc_rpc_dispatch` (typed unary/batch endpoints + middleware) |
| `sandbox` | dir | Excluded | Sandbox VM protocol/types/`GuestEnv` capability glue |
| `sandbox_guest_driver` | dir | Excluded | Linux static guest VM binary |
| `sandbox_local` | dir | Excluded | Local host-sandbox and in-memory `GuestEnv` Layer |
| `sandbox_vm` | dir | Excluded | Sandbox VM `GuestEnv` adapter |
| `schema` | dir | Benchmarked | `suite-std/serde_schema_formats{,_canonical}`, `suite-parallel/jsonrpc_rpc_dispatch` |
| `semver` | dir | Benchmarked | `suite-std/value_parsers` (SemVer 2.0.0 parse/compare/ranges) |
| `set` | dir | Benchmarked | `suite-std/collections_core` (persistent CHAMP `Set`) |
| `simd` | dir | Benchmarked | `suite-core/w5_simd_math` |
| `slab` | dir | Benchmarked | `suite-std/collections_core` (`@slotSlab.SlotSlab`) |
| `sorted_map` | dir | Benchmarked | `suite-std/graph_algo` (persistent Hirai-Yamamoto `(3, 2)` weight-balanced BST `SortedMap`) |
| `sql` | dir | Benchmarked | `suite-std/sql_sqlite` (SQL query/schema DSL) |
| `sql_sqlite` | dir | Benchmarked | `suite-std/sql_sqlite` (native `:memory:` SQLite bridge) |
| `str` | dir | Benchmarked | `suite-std/text_unicode_glob_regex`, `suite-std/std_sort`, `suite-std/cli/*` |
| `stream` | dir | Benchmarked | `suite-parallel/stream_pipeline`, `suite-parallel/rpc_pubsub`, `suite-parallel/http_router_event_loop` |
| `stream_pubsub` | dir | Benchmarked | `suite-parallel/rpc_pubsub` (`PullStream` adapter for `std/pubsub`) |
| `term` | dir | Excluded | Terminal color policy, ANSI SGR styling, and mock terminal I/O glue |
| `toml` | dir | Benchmarked | `suite-std/serde_schema_formats{,_canonical}` |
| `ui` | dir | Benchmarked | `suite-ui/{pokedex_ui,heavy_ui_plot_editor_term,media_svg_canvas,ui_markup_base_core}` (`pokedex_filter` uses standalone non-UI `tky_filter`) |
| `ui_base` | dir | Excluded | UI component library wrappers built atop `ui` and `ui_base_core` |
| `ui_base_core` | dir | Benchmarked | `suite-ui/ui_markup_base_core` (`calendar_math`, `color_math`, `collection_nav`, `data_grid_math`) |
| `ui_canvas` | dir | Benchmarked | `suite-ui/media_svg_canvas` (geometry, winding, stroke hit-test, PNG raster) |
| `ui_desktop` | dir | Excluded | Native desktop OS window/FFI command protocol host |
| `ui_desktop_macos` | dir | Excluded | Live macOS AppKit / Swift host permissions bridge |
| `ui_editor` | dir | Benchmarked | `suite-ui/heavy_ui_plot_editor_term` (inline/unified diff, find/replace, wrap) |
| `ui_markup` | dir | Benchmarked | `suite-ui/media_svg_canvas` (SVG sanitizer), `suite-ui/ui_markup_base_core` (HTML/Markdown) |
| `ui_media` | dir | Benchmarked | `suite-ui/media_svg_canvas` (`renderNodeToSvg`, dirty-rect video compositor) |
| `ui_mobile` | dir | Excluded | Native iOS/Android command-protocol host |
| `ui_plot` | dir | Benchmarked | `suite-ui/heavy_ui_plot_editor_term` (scales, ticks, treemap, render, hit-test) |
| `ui_term` | dir | Benchmarked | `suite-ui/heavy_ui_plot_editor_term` (`vtParserNew`/`vtParserFeed`) |
| `ui_test` | dir | Excluded | Headless UI test driver & matchers meta-library |
| `ui_tui` | dir | Excluded | TUI terminal host + Taffy FFI target adapter |
| `ui_web` | dir | Benchmarked | `suite-ui/pokedex_ui` (SSR/DOM/Web target) |
| `unicode` | dir | Benchmarked | `suite-std/text_unicode_glob_regex` (UTF-8, NFD/NFC, graphemes, displayWidth, UCD) |
| `url` | dir | Benchmarked | `suite-std/value_parsers` (parse/normalize/resolve/query/percent) |
| `uuid` | dir | Benchmarked | `suite-std/value_parsers` (pure `parse`/`compare`/`isNil`) |
| `validation` | dir | Benchmarked | `suite-std/serde_schema_formats{,_canonical}` |
| `varint` | dir | Benchmarked | `suite-std/binary_codecs` (LEB128 unsigned + ZigZag signed) |
| `vscode` | dir | Excluded | VS Code extension host JS bridge and mock layers |
| `wasm` | dir | Excluded | Thin Wasm Virtual DOM host wrapper |
| `wasm-components` | dir | Excluded | Rust Wasm Component builds backing `compress`/`ui_media` (build infra) |
| `wasm-components.nix` | file | Excluded | Nix build definition for `wasm-components` |
| `webext` | dir | Excluded | Browser extension host JS bridge and mock layers |
| `xml` | dir | Benchmarked | `suite-std/serde_schema_formats{,_canonical}` |
| `yaml` | dir | Benchmarked | `suite-std/serde_schema_formats{,_canonical}` |

### Nested Subpackages & `std/graph` Sub-Exports

| Nested Path | Parent | Classification | Suite / Workload or Rationale |
| --- | --- | --- | --- |
| `toolchain/std/math/spatial` | `math` | Benchmarked | `suite-std/math_stats_spatial` (`Vec2`/spatial math) |
| `toolchain/std/math/stats` | `math` | Benchmarked | `suite-std/math_stats_spatial` (`stats.tky` + `infer.tky`) |
| `toolchain/std/internal/num_core` | `internal` | Excluded | Private shared numeric internals used by `std/num` |
| `toolchain/std/graph/rbtree.tky` | `graph` | Excluded | Superseded as primary ordered-map benchmark target by dedicated `std/sorted_map` in `suite-std/graph_algo` |
| `toolchain/std/graph/trie.tky` | `graph` | Benchmarked | `suite-std/graph_algo` (byte-keyed prefix `Trie` + autocomplete) |
