# Runtime source tokens

This is a model-dependent estimate of source size. It measures neither inference cost nor runtime performance. No inference or API calls are needed. Setup downloads a tokenizer package and a public dictionary. Counting is offline.

## Reproduce

From the repository root, prepare a Python 3.9+ environment once.

```sh
python3 -m venv _build/token-env
_build/token-env/bin/python -m pip install tiktoken==0.9.0
mkdir -p _build/dict
curl -fsSL https://openaipublic.blob.core.windows.net/encodings/cl100k_base.tiktoken -o _build/dict/cl100k_base.tiktoken
_build/token-env/bin/python -B -m unittest discover -s scripts -p test_source_tokens.py
```

After item 378, use a fresh results/latest.json from the same integrated checkout, including Ultra commit 643bc40. Run under the shared item 386 lock on the dedicated host. Publish only after success.

```sh
flock /tmp/harness386.duUbpt/slot.lock nice -n 15 _build/token-env/bin/python -B scripts/source_tokens.py results/latest.json --markdown > _build/source-tokens.md && mv _build/source-tokens.md results/SOURCE_TOKENS.md
```

Omit `--markdown` for JSON on stdout. Missing values are null. The script verifies tiktoken 0.9.0 and cl100k_base SHA-256 `223921b76ee99bde995b7ff738513eef100fb51d18c93597a113bcffe865b2a7`. It uses the ordinary-text pattern from that release's tiktoken_ext/openai_public.py.

## Scope

Runtime covers W1 pure CPU, W2 ADT memory, W3 buffer scan and W4 effect concurrency. See the other suites below for HTTP, Pokédex and exclusions.

The [source manifest](source_tokens.py) gives inclusive line ranges, canonical target IDs and source hashes. Review ranges before updating any digest. Use one native implementation per language where available. Alternate backends reuse source and do not supply extra observations. TS plain and TS Effect are distinct implementations.

| Source    | Included code                                                                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tky       | tsukuyomi/workloads/workloads.tky including Tree, capabilities, layers and task helpers. Excludes the separate slab probe.                                 |
| Rust      | rust/src/main.rs including MOD, tree and resource guards                                                                                                   |
| Go        | go/main.go including the const block, mod32 for W3, tracker and errors                                                                                     |
| Haskell   | haskell/Main.hs including modVal and task types, excluding runW wrappers                                                                                   |
| MoonBit   | moonbit/bench/bench.mbt including mod_val and task state machine                                                                                           |
| TS plain  | typescript/src/plain.ts including referenced constants and local W4 helpers                                                                                |
| TS Effect | typescript/src/effect-bench.ts including referenced constants and W4 modules benchmark-invariant-error, compute-config, resource-tracker and task-rejected |
| Ultra     | ultra/main.ultra including fib, prime, tree routines and task. Excludes main and upstream fiber scheduler library.                                         |
| Blood     | No runtime source                                                                                                                                          |

Exclude module headers, imports, dependency code, generated files, build scripts, dispatch, printing and benchmark harnesses. Keep internal whitespace and comments in selected ranges. Read UTF-8 with LF normalization, concatenate selected lines in original order per file, encode each file separately and sum lengths. Each task includes its required shared definitions. Union uses unique source lines across all four tasks, so adding individual cells can overcount.

Each runtime cell requires runtime.workloads verified true and the exact canonical checksum from scripts/schema.ts for both the candidate and tky. The report's expected checksum must also match. The baseline needs a comparable peer. Union requires all four matches for the same pair. Ratios divide source tokens by tky tokens for that column. Missing source or evidence yields N/A. Source hashes protect range boundaries but cannot establish when a report was generated.

## Other suites

[HTTP checks](suite-http.ts) cover HTTP/1.1 and HTTP/2 at concurrency/request pairs 1/250, 8/600, 32/1000 and 128/1600. Require all eight points per role, correct negotiated protocol, verified checksum and zero errors for both tky and the peer. Report only the following components of tky, Rust, Go, TS plain and TS Effect.

- Server includes item routing, ID parsing, payload types, JSON serialization, response status and middleware header. Both protocol paths count when distinct. Exclude listeners, TLS setup, statistics and unrelated endpoints.
- Client includes response body collection and decoding, schema, status, header, ID and checksum checks. Inline predicates include the source line containing the condition. Exclude request generation, transport setup, load scheduling, timers, error counters and latency reports.
- HTTP union requires both roles. It merges overlapping lines in the same file before encoding, including Go and Rust payload definitions. Separate TS files count separately. HTTP/1.1 and HTTP/2 share one column per role.

[Pokédex checks](suite-pokedex.ts) verify aggregate checksum 6328830141. Require 151 records and verified native tky and nsh Rust entries. Count the record type and the combined query/type filter once, including tky exact and substring helpers and recursion. Rust ranges are relative to the reviewed block from the Pokemon derive through filter_pokemon. The checksum covers filter counts on the fixed queries and selected IDs. It does not establish general query equivalence or identical rendered UI. Exclude dataset loading, UI and event wiring, rendering, selection, benchmark loops and the Wasm host.

The [manifest](source_tokens.py) lists the exact ranges in SERVER, CLIENT and FILTER. Each role uses one source observation per implementation. Duplicate target IDs, missing files or incomplete validation yield N/A. A changed reviewed digest stops publication. There is no cross-suite total.

## Excluded comparisons

- [CLI](suite-cli.ts) checks tgrep literal and regex file search, tfd walk, tdu disk usage, tjq identity and filter, and tawk TSV aggregation. [Blood releases](../blood/README.md) supply bgrep, bfd, bdu, bjq and bawk binaries with matching reference outputs. The checkout contains invocations and fixtures. It lacks corresponding reviewed implementation sources and helper boundaries for the distributed binaries and reference tools. tky tools are built from a separate checkout. Counting command adapters would measure the harness. Blood also has no matching Pokédex app, HTTP pair or runtime port.
- The 12- and 64-package compiler DAGs use generated inputs. Shared generators, compiler binaries and build drivers are excluded. Real-world compilation lacks a matched verified task in the integrated comparison.
- [Regex](../regex/README.md) checks library engines through drivers. Engine sources belong to dependencies or standard libraries. Counting the drivers would omit the implementations.
- Additional backends and targets without paired verified implementations have no separate source comparison.
- Ultra commit 3dec270 verifies six CLI outputs using external examples. The checkout contains the verifier, with no reviewed task-level boundaries for those multi-purpose tools or the external tky counterparts. Disk usage lacks allocated blocks. The Ultra regex driver passes 11 of 12 cases and misses a multibyte dot match. Neither the driver nor the verification script counts as an implementation.
