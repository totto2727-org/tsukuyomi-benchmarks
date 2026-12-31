# Comparisons & Justified N/A Matrix

All comparisons use `--release` builds only, strict serial ABBA ordering on a single idle host, deterministic output/checksum verification, `live_allocations=0` Perceus checks for Tsukuyomi, and identical `strip` / `wasm-opt` conditions.

| Suite            | Competitors                                                                                                                                                                             | N/A Justifications                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `suite-compile`  | Rust (`cargo build --release`), Blood (`0.0.28`)                                                                                                                                        | NSH is UI-only; self-host `cmd/tky` & `tky.wasm` are Tsukuyomi-specific                              |
| `suite-core`     | Rust (`--release`, `lto = "thin"`), Blood (`0.0.28`)                                                                                                                                    | Blood `0.0.28` lacks portable `Simd`; NSH is UI-only                                                 |
| `suite-parallel` | Rust (`tokio`, `rayon`, `hyper`/`reqwest`/`aws-lc-rs`)                                                                                                                                  | Blood `0.0.28` lacks multi-threaded work-stealing/HTTP/2 TLS/RPC stdlib                              |
| `suite-std`      | Rust (`std`, `regex`, `globset`, `serde_json`, `quick-xml`, `toml`, `base64`, `uuid`, `percent-encoding`, `aws-lc-rs`, `flate2`), Blood `0.0.28` CLI (`bgrep`/`bfd`/`bdu`/`bjq`/`bawk`) | Blood non-CLI modules & Wasm Component ABI marked N/A; `aws-lc-rs`/`rusqlite`/CLI marked native-only |
| `suite-ui`       | NSH (`longbridge/nsh 0.6.0`), Rust (`serde_json`)                                                                                                                                       | NSH `0.6.0` lacks `ui_plot`/`ui_editor`/`ui_term` and offscreen SVG/CanvasOp                         |

## Runtime Execution Notes

- **`tky-wasm-jspi` direct-run execution**: When a generated JSPI wrapper (`.mjs`) omits `effect` imports (for example, direct-run binaries with `isDirectRun && ENTRY_CAPS == []`), the runner invokes Node.js without setting `TKY_EFFECT_ENTRY`. Legacy toolchains and capability-export wrappers that import `effect` retain the `TKY_EFFECT_ENTRY` fallback.
- **`suite-std` CLI benchmarks**: The five Tsukuyomi CLI benchmarks (`tgrep`, `tfd`, `tdu`, `tjq`, `tawk`) live under `suites/suite-std/cli/` and are built in `--release` mode automatically when running CLI comparisons (`TKY_CLI_BIN_DIR` remains supported as an optional prebuilt binary override).

## Known Structural Parity Notes

The workloads below verify deterministic checksums, but code audits confirmed structural API/data-structure differences relative to competitor implementations. Existing benchmark workloads and recorded numbers are kept unchanged for traceability:

| Suite | Workload | Tsukuyomi implementation | Competitor implementation |
| --- | --- | --- | --- |
| `suite-ui` | `heavy_ui_plot_editor_term` | Full stateful VT100/ANSI parser (`@ui_term.vtParserFeed` returning `(VtParserState, Array VtAction)`) and full inline diff (`@ui_editor.computeInlineDiff` constructing left/right diff segment arrays). | Rust (`suites/suite-ui/heavy_ui/rust/src/main.rs`) runs minimal zero-allocation byte loops counting CSI/byte actions and prefix/suffix segment counts in place. |
| `suite-parallel` | `rpc_pubsub` | `std/pubsub` (`@pubsub.bounded`, `subscribe`, `publishAll`, `take`) providing topic PubSub fan-out and configurable `bounded`/`sliding`/`dropping` backpressure strategy abstraction. | Rust uses `tokio::sync::broadcast::channel` (single-receiver `try_recv()` drain); Go uses a single buffered SPSC `chan int` drained via `select`. |
| `suite-std` | `collections_core` | Persistent immutable `@deque.Deque` and `@heap.Heap` (alongside persistent `@graph.Graph` and mutable `MutableMap`). | Rust uses mutable in-place `std::collections::VecDeque` / `BinaryHeap` (`with_capacity`); Go uses mutable in-place ring-buffer slice deque and `container/heap` slice min-heap. |
