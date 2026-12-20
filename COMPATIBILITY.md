# Compatibility & Design Matrix: Tsukuyomi (`tky`) vs Effect TS (`effect@4.1.5`) vs MoonBit

Recorded on `2026-12-20` against Tsukuyomi `HEAD` (`a37251fce709ab9ede8f1a24d79e0dfebd8bafb2`), `Effect-TS/effect` tag `effect@4.1.5` (`e3aca1f1484e623cee09b7f3fa18d6ff5d66c0e8`), and MoonBit `0.1.20261012` / `moonc v0.10.15+943464bfa` (`moonbitlang/core` `8b563c62242c4355d387a5471dd5adb74ddabc2e`). See [REFERENCES.md](./REFERENCES.md) for all pinned revisions.

> **Status Legend**
>
> - **Implemented (`HEAD` `a37251f`)**: Present and self-hosted in `tsukuyomi` `main` (`a37251fce709ab9ede8f1a24d79e0dfebd8bafb2`).
> - **Active branch / Planned**: Tracked in active feature branches/worktrees (Items 270 / 271 / 273 / 274):
>   - `feat/schema-and-build-cache` (WIP untracked: `std/json`, `std/nullable`, `std/nullish`)
>   - `feat/stdlib-and-platform` (WIP untracked: `std/platform`)
>   - `feat/domain-stream-sql-ai` (WIP untracked: `crates/tky-sqlite-bridge`, `std/ai`, `std/ai_openai`)
>   - `feat/caseyard-and-expect` (planned branch at `a37251f`, zero diff yet)
>   - `feat/ui-foundation` (planned branch at `a37251f`, zero diff yet)
>   - `feat/foreign-swift-kotlin-rt` (bridge scaffolding)
>   - Nix flake packaging (Item 274; `flake.nix` in this repo holds a `TODO` for wiring `tsukuyomi.url`)

---

## Executive Overview

| #   | Topic                 | Tsukuyomi (`HEAD` `a37251f`)                                                                                   | Status                                                | Effect TS (`effect@4.1.5`)                                                                                  | MoonBit (`0.1.20261012`)                                                                                                           |
| --- | --------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Type system           | Nominal HM + bidirectional, ADTs, opaque `pub record`, `where` refinements                                     | **Implemented**                                       | Structural TS 6.0 + conditional/mapped types, `Brand`, `Newtype`, `HKT`                                     | Nominal HM, traits, `enum`/`struct`, no refinement solver                                                                          |
| 2   | Effect system         | `A ! E with R`, `raise`/`catch` error row subtraction, capabilities                                            | **Implemented**                                       | `Effect.Effect<A, E, R>`, `Context.Service`, `Data.TaggedError`                                             | Checked errors (`raise`/`try`/`catch` / `Result`), no capability row                                                               |
| 3   | `Layer` & `Scope`     | `layer`, `effect layer`, `scoped layer`, `Layer.provideMerge`, LIFO release                                    | **Implemented**                                       | `Layer.Layer<ROut, E, RIn>`, `Layer.provideMerge`, `Scope.Scope`                                            | No built-in DI `Layer` or `Scope` (manual `defer`/cleanup)                                                                         |
| 4   | Concurrency           | M:N stackful fibers, safepoint auto-yields, `@fiber.*`, `Deferred`/`Queue`/`Semaphore`                         | **Implemented**                                       | Single-thread cooperative JS fibers (`Fiber`, `Deferred`, `Queue`, `Semaphore`, `Tx*`)                      | Async/await + single-thread runtime (no M:N OS-thread work-stealing)                                                               |
| 5   | Collections           | Immutable `Array`/`Map k v`/`Set` (Perceus `rc == 1` COW) + `Mutable*`                                         | **Implemented**                                       | Immutable `Array`/`Chunk`/`HashMap`/`HashSet`/`Trie` + `Mutable*`                                           | Mutable `Array`/`Map` default + `@immut/*` persistent structures                                                                   |
| 6   | `@schema` & JSON      | `compiler/json` implemented; `deriving (Schema)`, `Nullable`/`Nullish`, Strict Outputs WIP                     | **Partial / Active**                                  | `Schema` (`NullOr`, `NullishOr`, `UndefinedOr`, `TaggedStruct`, `TaggedUnion`, `ai/OpenAiStructuredOutput`) | `derive(FromJson, ToJson)` / trait-based serialization                                                                             |
| 7   | `@platform`           | Built-in `@fs`/`@env`/`@proc`/`@clock`/`@io`; `std/platform` package WIP                                       | **Partial / Active**                                  | `FileSystem`, `Path`, `Stdio`, `Terminal`, `PlatformError`, `process/*`, `http/*`                           | Target-conditional packages & `@env`/`@fs` ecosystem                                                                               |
| 8   | Domain libraries      | `@schedule`/`@scope`/`@test`/`@rt`; `@stream`, `@resilience`, `@sql`, `@ai`, `@caseyard`/`@expect` WIP/planned | **Planned / Active**                                  | `Stream`, `Channel`, `Schedule`, `sql/*`, `ai/*`, `testing/*`                                               | Ecosystem packages (`moonbitlang/core` + community)                                                                                |
| 9   | Module/package system | `tky.mod`/`tky.pkg`, `@alias.symbol`, `pub` vs `pub(all)`, `_wbtest.tky`/`_test.tky`                           | **Implemented**                                       | ESM packages (`effect/*` subpath exports), TS `export`/`import`                                             | `moon.mod`/`moon.pkg` (`moon.mod.json` removed in `0.1.20261012`), `@alias.symbol`, `pub` vs `pub(all)`, `_wbtest.mbt`/`_test.mbt` |
| 10  | FFI & JS/TS interop   | `IBSL v1` 64-byte-aligned `Slab`, `expo/ibex`, V8 JSPI + `effect@4.1.5`, linear Wasm                           | **Implemented** (DOM handle table **Planned**)        | Native JS/TS; WebAssembly interop manual or via generated wrapper                                           | `wasm`, `wasm-gc`, `js` (ESM), `native` (C backend)                                                                                |
| 11  | Formal verification   | `tky prove` (Fourier-Motzkin LIA + FSL 5 `flow`), TLA+, TSan, AEL                                              | **Implemented**                                       | Runtime `Schema` + property testing (`Arbitrary`, `testing/TestSchema`)                                     | Inline tests, fuzz/QuickCheck libraries, no built-in SMT/LIA/FSL                                                                   |
| 12  | Packaging & bootstrap | Cold Git-history bootstrap + Stage A == Stage B fixed point + single-file Wasm compiler                        | **Implemented** (Worker seed & Nix flake **Planned**) | npm package (`effect@4.1.5`), pure JS/TS distribution                                                       | Prebuilt `moon`/`moonc`/`moonrun` toolchain + `mooncakes.io`                                                                       |

---

## Detailed Comparison (12 Topics)

### 1. Type System

- **Tsukuyomi (`HEAD` `a37251f` — Implemented)**
  - Nominal Hindley-Milner + bidirectional type checker (`compiler/types/ty.tky`, `checker.tky`).
  - Generic algebraic data types (`pub(all) type Option a = | None | Some a`), opaque `pub record` vs transparent `pub(all) record`, tuples, lists, immutable & mutable collection constructors (`TArray`, `TMap`, `TSet`, `TMutableArray`, `TMutableMap`, `TMutableSet`, `TMutableBuffer`), `TSlab`, `TDeferred`, `TQueue`, `TFiber`, `TLayer`, and `TOpTable`.
  - First-class refinement types (`pub type Amount = Int where self > 0 and self <= 1000000`) with generated boundary decoders (`Amount.decode : Int -> Amount ! [RefinementError]`) and statically checked `requires`/`ensures` contracts (`TRefined`).
  - Exhaustiveness checking on `match` and static unused-code checks (`compiler/types/unused.tky`).
  - No `while`/`for` loop syntax and no guaranteed tail-call optimization; uses Haskell/ML offside-rule indentation.
- **Effect TS (`effect@4.1.5`)**
  - Relies on TypeScript 6.0 structural typing, union/intersection types, conditional/mapped types, and inference helpers (`Types`, `Unify`, `HKT`).
  - Nominal branding is opt-in via `Brand` and `Newtype` (zero runtime cost or schema-validated constructors); refinements are checked at runtime via `Schema` rather than a compile-time integer solver.
- **MoonBit (`0.1.20261012`)**
  - Nominal Hindley-Milner with explicit `enum`, `struct`, `type` newtypes, traits, generics, and exhaustive `match`.
  - Supports imperative loops (`while`, `for`, `loop`) and explicit mutation (`let mut`) alongside functional expressions. No built-in refinement predicates or LIA contract solver.

### 2. Effect System

- **Tsukuyomi (`HEAD` `a37251f` — Implemented)**
  - Every function arrow carries a row-polymorphic error set and capability requirement set: `A ! E with R` (represented by `EffectRow { errors, caps, hasLinear }` in `compiler/types/ty.tky`).
  - Built-in error types with fixed ABI tags: `RefinementError` (`900001`), `IoError` (`900002`), `TsEvalError` (`900003`), `TimeoutError` (`900004`). User-defined errors use `pub error Foo { field : Type }`.
  - `raise` adds to the error row; `catch | ErrPat -> ...` **subtracts** handled errors from `E` statically.
  - Built-in capabilities: `Io`, `Clock`, `Fs`, `Env`, `Proc`. User capabilities use `pub capability Name { op : ... }`.
  - Opt-in local multi-shot continuations via `multishot capability` + `handle ... with`, enforced by POPL 2024 control-flow linearity and lowered through selective Perceus-RC CPS (`compiler/mir/`).
  - Lowered via Evidence Passing to C11, Cranelift, and Wasm (no monadic heap-allocated trampoline chain on ordinary calls).
- **Effect TS (`effect@4.1.5`)**
  - First-class immutable description type `Effect.Effect<out A, out E = never, out R = never>` (`dist/Effect.d.ts`).
  - Errors use `Data.TaggedError("Tag")` (`_tag`-discriminated classes) and are narrowed via `Effect.catchTag` / `Effect.catchTags`. Defects (untyped exceptions) live in `Cause`.
  - Services/capabilities are declared with `Context.Service` / `Context.Reference` (`dist/Context.d.ts`) and yielded inside `Effect.gen(function* () { ... })`.
  - Supports composable higher-order effect pipelines; no native multi-shot algebraic-effect `handle` keyword (uses fiber runtime + generator suspension).
- **MoonBit (`0.1.20261012`)**
  - Checked errors (`raise`, `try`/`catch`, `Result[T, E]`) track error types on function signatures (`!E` / `raise E`), with catch-site narrowing.
  - Does **not** have a built-in capability/dependency-injection row (`with R`) or algebraic-effect handler system; dependencies are passed explicitly as parameters or trait objects.

### 3. `Layer` & `Scope`

- **Tsukuyomi (`HEAD` `a37251f` — Implemented)**
  - Native language forms: `layer`, `effect layer` (can fail during construction with `! [E]`), and `scoped layer` (`acquire`, `release`, `make`).
  - Type constructor `TLayer (ROut, E, RIn)` mirrors Effect's `Layer<ROut, E, RIn>`.
  - Composition uses `Layer.provideMerge` (chained in pipelines: `BaseConnLayer |> Layer.provideMerge ChildRepoLayer`), supplied to programs via `Effect.provide`.
  - Resource cleanup uses `@scope.acquireRelease`, `Effect.ensuring`, and `Effect.onInterrupt`. Finalizers execute with `cancel_mask_depth` uninterruptible masking (fixed & verified in `specs/VERIFICATION_REPORT.md`) in **strict LIFO order** on normal exit, error, and cancellation (demonstrated `1 -> 2 -> 3 -> 4` in `examples/effect_stdlib_demo/main.tky`).
- **Effect TS (`effect@4.1.5`)**
  - `Layer.Layer<ROut, E, RIn>` (`dist/Layer.d.ts`) with `Layer.succeed`, `Layer.effect`, `Layer.scoped`, `Layer.effectContext`, `Layer.effectDiscard`, `Layer.fromBuild`, `Layer.fromBuildMemo`, `Layer.unwrap`, `Layer.provideMerge`, `Layer.mergeAll`, `Layer.updateService`, `Layer.build`, and `Layer.launch`.
  - Built-in `MemoMap` deduplicates shared diamond dependencies (`makeMemoMap`, `forkMemoMap`).
  - `Scope.Scope` (`dist/Scope.d.ts`) coordinates finalizers in LIFO order across `Effect.scoped`, `Effect.acquireRelease`, and `Layer` lifecycles.
- **MoonBit (`0.1.20261012`)**
  - No built-in `Layer` or `Scope` DI/finalizer graph. Cleanup uses explicit `defer` or `try { ... } finally { ... }` / helper closures.

### 4. Concurrency

- **Tsukuyomi (`HEAD` `a37251f` — Implemented)**
  - **M:N multi-core stackful fiber runtime** (`crates/tky-runtime`, `libtky_rt.a`) written in C11 + `aarch64`/`x86_64` assembly with `mmap` guard pages, work-stealing across `TKY_WORKERS` OS threads, POSIX `pthread_key_t` worker lookup (avoiding TLS CSE across stack switches), non-blocking timer min-heap, and TSan fiber hooks.
  - Compiler inserts `tky_safepoint(ctx)` checks into pure CPU code so long-running recursion auto-yields cooperatively even on 1 worker without explicit `sleep`/`yield`.
  - Structured concurrency: `@fiber.zip`, `@fiber.all` (prioritizing `TKY_DONE_ERR` over `TKY_DONE_CANCELLED`), `@fiber.race` (cancels and joins loser with finalizers before returning), `@fiber.fork`, `@fiber.join`, `@fiber.yieldNow`, `@fiber.workerId`.
  - Fiber-parking sync primitives: `@deferred` (`make`/`succeed`/`await`), `@queue` (`bounded` with backpressure / `unbounded`, `offer`/`take`/`size`), `@semaphore` (`make`/`withPermits`), `@ref` (`new`/`get`/`set`/`inc`).
  - On Wasm (`compiler/codegen_wasm/`), fibers map onto linear memory + V8 JSPI (`WebAssembly.promising` / `Suspending`) so `@clock.sleepMs`, safepoint yields, `@fiber.race`, and cancellation interop seamlessly with JS `Effect.timeoutOption` / `Fiber.interrupt`.
- **Effect TS (`effect@4.1.5`)**
  - Cooperative single-threaded virtual fibers on the JS event loop (`Fiber`, `FiberHandle`, `FiberMap`, `FiberSet`).
  - Rich primitives: `Deferred`, `Queue`, `PubSub`, `Semaphore`, `PartitionedSemaphore`, `Latch`, `Pool`, `Resource`, `SubscriptionRef`, `SynchronizedRef`, plus transactional memory modules (`TxRef`, `TxQueue`, `TxSemaphore`, `TxDeferred`, `TxHashMap`, `TxHashSet`, `TxPubSub`, `TxPriorityQueue`, `TxReentrantLock`, `TxSubscriptionRef`).
  - Automatic interruption propagation and structured supervision scopes; CPU-bound JS code does not auto-yield unless chunked or run in Worker threads.
- **MoonBit (`0.1.20261012`)**
  - First-class `async` / `await` support in the compiler/runtime with target-specific event loops (JS promises, native async runtime); no general M:N OS-thread stackful fiber scheduler with compiler-inserted pure-CPU safepoint preemption.

### 5. Collections

- **Tsukuyomi (`HEAD` `a37251f` — Implemented)**
  - Commit `ed48cd5` migrated the compiler, stdlib, and examples to **immutable-by-default collections with Perceus `rc == 1` COW in-place reuse** and explicit `Mutable*` types (removing legacy `Vec`, `Buf`, and 1-arg `Map` — note that `tsukuyomi/README.md` still lists legacy `@vec`/`@buf` names, whereas `compiler/types/builtins.tky` on `HEAD` is authoritative):
    - Immutable: `List a` (`@list`: `len`, `get`, `map`, `fold`), `Array a` (`@array`: `empty`, `fromList`, `toList`, `len`, `get`, `getOpt`, `push`, `set`, `slice`, `concat`, `map`, `fold`, `filter`), `Map k v` (`@map`: `empty`, `len`, `has`, `getOr`, `getOpt`, `set`, `remove`, `keys`, `values`, `entries`, `toList`, `fromList`), `Set a` (`@set`: `empty`, `len`, `has`, `add`, `remove`, `union`, `diff`, `fromList`, `toList`, `toArray`).
    - Explicit mutable: `MutableArray a` (`@mutableArray`), `MutableMap k v` (`@mutableMap`), `MutableSet a` (`@mutableSet`), `MutableBuffer` (`@mutableBuffer`, also used by `@fs.writeBuffer`).
    - Zero-copy FFI slab: `Slab a` (`@slab`: `fromList`, `len`, `get`) backed by 64-byte-aligned `IBSL v1`.
    - Runtime telemetry: `@rt.liveAllocations` and `@rt.cowReuses` verify zero leaks and in-place COW reuse counts.
- **Effect TS (`effect@4.1.5`)**
  - Immutable defaults: `Array`, `Chunk`, `HashMap`, `HashSet`, `Trie`, `Record`, `Struct`, `Tuple`, `NonEmptyIterable`. Note JS runtime uses GC with structural copying/HAMT rather than Perceus `rc == 1` in-place mutation.
  - Explicit mutable counterparts: `MutableList`, `MutableHashMap`, `MutableHashSet`, `MutableRef`.
- **MoonBit (`0.1.20261012`)**
  - Core `Array[T]`, `Map[K, V]`, `Set[T]`, `StringBuilder`, and `Bytes` are mutable by default; persistent immutable structures live in `@immut/*` packages in `moonbitlang/core` (`8b563c62242c4355d387a5471dd5adb74ddabc2e`).
  - Uses GC (`wasm-gc`, JS GC) or RC/GC on native without Perceus `rc == 1` functional COW semantics by default.

### 6. `@schema` & `deriving (Schema)`

- **Tsukuyomi**
  - **Implemented (`HEAD` `a37251f`)**: Pure-`.tky` JSON AST, recursive-descent parser, escaped serializer, and object helpers in `compiler/json/` (internal to compiler). Refinement types generate `Type.decode` runtime boundary checks returning `! [RefinementError]`.
  - **Active branch (`feat/schema-and-build-cache` — Item 270)**: Untracked WIP packages `std/json/`, `std/nullable/`, `std/nullish/`. Planned design covers:
    - `@schema` and `deriving (Schema)` generating bidirectional codecs + JSON Schema ASTs.
    - Explicit 4-way absence/nullability mapping matching JS/TS/JSON: `Option a` (absent/present), `Nullable a` (`T | null`), `Nullish a` (`T | null | undefined`), and `Option (Nullable a)` (absent vs `null` vs value).
    - Wire representation: pure unit-constructor ADTs encode as bare JSON enum strings; payload-bearing ADTs encode as `"_tag"`-discriminated objects.
    - OpenAI Strict Structured Outputs projection (all fields required, `additionalProperties: false`, nullable optional fields) paired with authoritative decoding back to Tsukuyomi ADTs.
- **Effect TS (`effect@4.1.5`)**
  - Comprehensive `Schema` ecosystem (`Schema`, `SchemaAST`, `SchemaGetter`, `SchemaIssue`, `SchemaParser`, `SchemaRepresentation`, `SchemaTransformation`, `JsonSchema`, `StandardSchema`, `schema/Model`, `schema/SchemaCompiler`, `schema/SchemaAOTCompiler`, `schema/SchemaJITCompiler`, `schema/VariantSchema`).
  - Explicit absence/nullability combinators (`dist/Schema.d.ts`): `Schema.NullOr`, `Schema.NullishOr`, `Schema.UndefinedOr`, `Schema.optional` (`optionalKey<UndefinedOr<S>>`), plus `Literal` / `Literals` / `Union` / `TaggedStruct` / `TaggedUnion` / `toTaggedUnion`.
  - OpenAI Structured Output adapter exists at `effect/ai/OpenAiStructuredOutput` (`dist/ai/OpenAiStructuredOutput.d.ts`): converts a `Schema.Codec` into a provider-compatible lossy JSON Schema plus an authoritative codec for decoding responses.
- **MoonBit (`0.1.20261012`)**
  - Built-in JSON literal/pattern support and `derive(FromJson, ToJson)` in ecosystem/core, mapping `Option[T]` (`None`/`Some`) by convention; no built-in OpenAI Strict Structured Outputs adapter or 4-way `Nullish`/`Option (Nullable a)` schema codec library in core.

### 7. `@platform` & Platform-Specific Layers

- **Tsukuyomi**
  - **Implemented (`HEAD` `a37251f`)**: Built-in capability-gated host APIs `@io`, `@clock`, `@fs`, `@env`, `@proc` directly in compiler builtins + C11 runtime + conditional Wasm host imports (`WrapperFeatures` in `compiler/codegen_wasm/features.tky` omits unused `fs`/`proc`/`stdio` imports from generated `.mjs` wrappers).
  - **Active branch (`feat/stdlib-and-platform` — Item 271)**: Untracked WIP `std/platform/` (`platform.tky`, `path.tky`, `platform_test.tky`). Planned package split provides portable `@platform` capability interfaces backed by target-specific Layers: `@platform_native` / `@posix` (native OS) and `@platform_wasm` / `@wasm` (browser/Wasm host).
- **Effect TS (`effect@4.1.5`)**
  - Platform abstractions ship directly inside `effect`: `FileSystem`, `Path`, `Stdio`, `Terminal`, `PlatformError`, `process/*`, `http/*` (`FetchHttpClient`, `HttpClient`, `HttpServer`, `HttpRouter`, `HttpMiddleware`, `HttpPlatform`), `net/*`, `socket/*`, `crypto/*`. Target-specific implementations are injected via `Layer` (e.g., Node/Bun vs browser `FetchHttpClient`).
- **MoonBit (`0.1.20261012`)**
  - Uses conditional compilation (`targets` in `moon.pkg`) and separate host packages (e.g., `moonbitlang/core/env` vs `moonbitlang/x/*` for filesystem/sys/http) rather than DI `Layer`s.

### 8. Domain Libraries

- **Tsukuyomi**
  - **Implemented (`HEAD` `a37251f`)**: Bundled `std/` packages `@core`, `@option`, `@result` (with implicit prelude `Option`/`Result`), plus built-in `@schedule` (`recurs`, `spaced`, `exponential`, `maxRetries`) with `Effect.retry`, `Effect.timeout`, `@test` (`assertEq`, `assertTrue`), and `@rt`.
  - **Active branches / Planned**:
    - `feat/domain-stream-sql-ai` (WIP untracked: `crates/tky-sqlite-bridge`, `std/ai`, `std/ai_openai`): `@stream` (pull/push effectful streams), `@resilience` (circuit breaker/rate limit/bulkhead beyond `@schedule`), `@sql` / `@sql_sqlite` (backed by `tky-sqlite-bridge`), and `@ai` / `@ai_openai` (OpenAI API client + structured outputs).
    - `feat/caseyard-and-expect` (planned branch at `a37251f`): `@caseyard`, `@caseyard_unkernel` (targeting `totto2727-org/e2e` PR #31 `6a7f908dd70b9214aa0484724062c8ceec60d06b`, `unkernel-rs` `0.12.0`, and `unkernel-nixos` `v0.2.1` `nixos-kw-init-slim`), and `@expect` (typed E2E assertions).
    - `feat/ui-foundation` (planned branch at `a37251f`): UI primitives foundation.
- **Effect TS (`effect@4.1.5`)**
  - Ships integrated modules in `effect` (`dist/`): `Stream`, `Channel`, `Sink`, `Pull`, `Schedule`, `ExecutionPlan`, `Cache`, `sql/*` (`SqlClient`, `SqlConnection`, `SqlError`, `SqlModel`, `SqlResolver`, `SqlSchema`, `SqlStream`, `Migrator`, `Statement`), `ai/*` (`LanguageModel`, `Chat`, `Tool`, `Toolkit`, `OpenAiStructuredOutput`, `AnthropicStructuredOutput`, `EmbeddingModel`, `Decision`, `DecisionModel`, `McpClient`, `McpServer`, `Prompt`, `Response`), `http-api/*`, `rpc/*`, `cluster/*`, `workflow/*`, `cli/*`, `reactivity/*`, and `testing/*` (`TestClock`, `TestConsole`, `TestSchema`).
- **MoonBit (`0.1.20261012`)**
  - `moonbitlang/core` focuses on core data structures, formatting, JSON, math, and testing; streaming, SQL, AI clients, and E2E harnesses come from external `mooncakes.io` packages.

### 9. Module / Package System

- **Tsukuyomi (`HEAD` `a37251f` — Implemented)**
  - Module manifest `tky.mod` (`module "ns/name"`, `version "0.1.0"`) and per-package manifest `tky.pkg` (`is_main`, `import { "path" as @alias }`, optional `c_sources`, `native_libs`).
  - Multi-file packages share an implicit namespace (no intra-package import); cross-package references use `@alias.symbol`.
  - MoonBit-inspired visibility: `pub` (public signature/opaque record or abstract type) vs `pub(all)` (public constructors and record field construction/destructuring across packages).
  - Package discovery, topological sort, cycle detection (`compiler/pkg/pkg.tky`), and bundled `std/` auto-discovery (`TKY_STD_DIR`).
  - Test files follow MoonBit's split: `*_wbtest.tky` (white-box, sees private package symbols) and `*_test.tky` (black-box, sees only `pub`/`pub(all)`).
  - **Active branch (`feat/schema-and-build-cache`)**: Incremental per-package compilation cache planned (on `HEAD`, builds compile the workspace graph directly).
- **Effect TS (`effect@4.1.5`)**
  - Standard npm/ESM module graph (`package.json` `exports`: `.`, `./ai`, `./sql`, `./schema`, `./http`, `./cli`, `./testing`, `./*`), barrel re-exports, and TypeScript `export`/`import` visibility (no package-private `pub` vs `pub(all)` split — JS runtime privacy uses `#field` or closures).
  - Test layout follows Vitest/Node conventions outside language syntax.
- **MoonBit (`0.1.20261012`)**
  - Direct design inspiration for Tsukuyomi: `moon.mod` and `moon.pkg` (`is-main`, `import`, `link` exports — note `moon 0.1.20261012` with `rr_moon_mod,rr_moon_pkg` rejects legacy `moon.mod.json`), multi-file packages sharing one namespace, `@alias.symbol` qualified access, `pub` vs `pub(all)` (plus `pub(open)` for extensible traits/types), and built-in `_wbtest.mbt` / `_test.mbt` separation.
  - Incremental per-package `.mi` interface files and parallel DAG builds are built into `moon`.

### 10. FFI & JS/TS Interop

- **Tsukuyomi (`HEAD` `a37251f` — Implemented; DOM handle table Planned)**
  - **Native C/Rust FFI (`TKY-ABI`)**: `foreign c` / `foreign rust` declarations, optional `--emit-header` (`<module>_abi.h`), and zero-copy **`IBSL v1`** 64-byte-aligned `Slab` header (`TKY_OBJ_SLAB = 7`, magic `0x4c534249` `"IBSL"` LE, version `1`, `len`, `elem_size`, payload at `ptr + 64`).
  - **Embedded `foreign ts` via `expo/ibex` (`df84f720a958faaaaff78c425be40b92bf6266e7`)**: `crates/tky-ibex-bridge` (`libtky_ibex.a`) executes TypeScript in-process with zero Node dependency, zero-copy `IBSL v1` `Slab`, `.tky` `Layer` callbacks, and Ibex CapSec isolation (denying unauthorized ambient `process.env` and ungranted capabilities/effects at static + runtime boundaries, tested in `examples/ibex_sideload_demo/`).
  - **Zero-LLVM Wasm + V8 JSPI + real `effect@4.1.5` wrappers**: `compiler/codegen_wasm/` emits linear-memory WebAssembly (no `wasm-gc`) plus conditional `WrapperFeatures`-driven `.mjs` / `.d.ts` wrappers using `WebAssembly.promising` / `WebAssembly.Suspending`. Tested end-to-end on Node `v26.15.1` (`examples/wasm_jspi_demo/verify_js_consumer.mjs`):
    - `SlabView.scopedFromBigInts` / `SlabView.scoped` alias `wasm.memory.buffer` directly with deterministic Perceus RC release on `Effect.Scope` exit (`liveAllocations() === 0n`).
    - Capabilities map to `Context.Service` + `Layer.succeed` (composed via `Layer.provideMerge`).
    - Tsukuyomi errors map to `Data.TaggedError` (`instanceof RiskRejectedError`, `_tag: "RiskRejected"`), caught with `Effect.catchTag`.
    - `Effect.timeoutOption` and `Fiber.interrupt` propagate cancellation into Wasm `@scope.acquireRelease` finalizers.
  - **Planned (`feat/ui-foundation`, `feat/foreign-swift-kotlin-rt`)**:
    - DOM handle table over linear `wasm` (integer handles without requiring `wasm-gc`), avoiding GC-boundary copying.
    - Native Swift/Kotlin runtime bridges (`feat/foreign-swift-kotlin-rt` currently holds bridge directory scaffolding).
- **Effect TS (`effect@4.1.5`)**
  - Direct JS/TS runtime calls; interop with WebAssembly or native addons goes through standard `WebAssembly.*` / Node-API / Bun FFI or generated Effect wrappers (like Tsukuyomi's `.mjs`/`.d.ts` output).
- **MoonBit (`0.1.20261012`)**
  - Multi-target compilation to `native` (C backend), linear `wasm`, `wasm-gc` (leveraging Wasm GC structs/arrays for smaller runtimes and JS host interop), and `js` (ESM). Supports `extern "wasm"` / `extern "js"` / `extern "c"` declarations, but does not emit `effect@4.1.5` JSPI wrappers or embed `expo/ibex`.

### 11. Formal Verification

- **Tsukuyomi (`HEAD` `a37251f` — Implemented)**
  - Built-in `tky prove` (`compiler/prove/`):
    - Pure-`.tky` Fourier-Motzkin linear integer arithmetic (LIA) solver (`solver.tky`, `contracts.tky`) checking `where` refinements and `requires`/`ensures` contracts with counterexample witness extraction.
    - Native `flow` state-machine declarations transpiled to FSL 5 and verified via `fslc verify` (`fsl.tky`).
  - Runtime verification stack (`specs/VERIFICATION_REPORT.md`):
    - FSL 5 explicit + inductive proofs for `runtime_fiber_lifecycle.fsl` (201 states full closure @ depth 11) and `runtime_perceus_rc.fsl` (25 states @ depth 4), replayed via 747 conformance testplan cases against `libtky_rt.a`.
    - TLA+ multi-worker scheduler proof (`mn_scheduler_wakeup.tla`: 18,461 generated / 8,293 distinct states, depth 29).
    - ThreadSanitizer stress suite (`tsan_stress.c`, 6 OS workers, 5/5 clean, `live_allocations=0`).
    - AEL linkage check (`ael check --no-daemon`: 15 entities, 178/178 symbols, 19/19 verifier anchors).
- **Effect TS (`effect@4.1.5`)**
  - No static contract prover or model checker. Verification relies on TypeScript's type system, runtime `Schema` decoding, property-based testing (`Arbitrary`, `testing/TestSchema`), and deterministic virtual time (`testing/TestClock`).
- **MoonBit (`0.1.20261012`)**
  - Built-in `test` blocks, inline snapshot assertions, and external QuickCheck/property-testing packages. No built-in LIA contract solver, FSL state-machine transpiler, or shipped TLA+/TSan runtime proofs.

### 12. Packaging & Bootstrap

- **Tsukuyomi**
  - **Implemented (`HEAD` `a37251f`)**: 100% self-hosted compiler (`compiler/*` + `cmd/tky/`) with all 10 Stage 0 Rust compiler crates removed. Cold bootstrap (`scripts/bootstrap.sh`, `BOOTSTRAP.md`) walks Git history from `stage0-rust-bootstrap` (`7e8522f9dcee45c4beb13265a7ed5d3b20a11cd3`) -> `stage2-selfhost-cutover` (`558b8b520f87bbbb11145e7ad5ac245514b079bb`) -> collection bridge (`03dc2d470e061dacec483566bf6817883e9854aa`) -> `HEAD` (`a37251fce709ab9ede8f1a24d79e0dfebd8bafb2`), asserting byte-for-byte SHA-256 fixed point (`stageA.c == stageB.c`) and compiling itself to a single-file Wasm compiler (`_build/wasm/tky.wasm`). Only 3 minimal native/bridge crates remain: `tky-runtime`, `tky-cranelift-bridge`, `tky-ibex-bridge`.
  - **Planned (Item 274)**:
    - Versioned `.wasm` compiler seed distribution via Alchemy + Effect Cloudflare Worker (following `totto2727-org/oxlint-docs` `8a6a3e61bc55306d975ca5c793a9629c62a12fb5` and `totto2727-org/infra` `b9df75e518af3dd789dcf63f4064ddeca2828882`) paired with on-the-fly Nix native builds (`flake.nix` in `tsukuyomi`).
- **Effect TS (`effect@4.1.5`)**
  - Distributed as a standard npm package (`effect@4.1.5`) with zero native bootstrap; built via TypeScript (`6.0.3` in this repo) / JS bundler.
- **MoonBit (`0.1.20261012`)**
  - Distributed as prebuilt toolchain binaries (`moon`, `moonc`, `moonrun`); compiler itself is closed/separate OCaml/native build rather than a cold-source self-hosting `.wasm` seed. Packages publish via `mooncakes.io`.
