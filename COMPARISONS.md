# Comparison ledger

Use a fresh linked worktree and one host per sweep. The [report checks](scripts/comparison.ts) list the exact target IDs. Historical reports can be rendered separately. They do not establish parity for a new revision.

| Suite              | Shared input and work                                                                                                                                                        | Acceptance                                                                                                                                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime            | 14 targets, W1 CPU, W2 trees, W3 three passes over 1M elements, W4 64 tasks. Both JSPI entry points call the same W3 implementation.                                         | All 56 [canonical checksums](scripts/schema.ts) in warmups and samples. Include [Ultra](ultra/README.md) only after verification.                                                                                                                                               |
| Compiler           | 12 packages, three native and four Wasm configurations. Change only the executable package from salt 0 to 1.                                                                 | Run the built program after cold, edit and unchanged builds. Require salt 1 in the second worktree and zero `packages_rebuilt` when stats are available (`--release` intentionally re-checks source bodies in `557616aa`; dev also requires zero `timingsMs.packagesCompiled`). |
| 1 · Pokédex        | Same Gen 1 JSON, 151 records, 20 initial renders and 200 operations per filter or selection. Native, JSPI and nsh.                                                           | Checksum 6328830141. Report build phases separately from interactions.                                                                                                                                                                                                          |
| 2 · HTTP           | Five servers and five clients against the same Rust peer. HTTP/1.1 and HTTP/2 at concurrency 1, 8, 32, 128 with 250, 600, 1000, 1600 requests respectively. Native tky only. | Require the requested protocol, successful request count, zero errors and matching response checksum on every run.                                                                                                                                                              |
| 3A · HTTP builds   | The MoonBit application differs from the network servers. Server binaries lack a common standalone checksum.                                                                 | Exclude from comparisons. Optional `--diagnostic-3a` writes separate diagnostics under `_build/suite3a`.                                                                                                                                                                        |
| 3B · Compiler      | 64 libraries plus the application, nine configurations. Change only the application salt.                                                                                    | All languages must match both generator expectations.                                                                                                                                                                                                                           |
| 4 · CLI            | Generate one 400-file corpus, 20k NDJSON rows and 50k TSV rows. Run seven operations with C11 dev and release, [Blood](blood/README.md) and the reference tools.             | Check pinned Blood versions. Compare complete output before sampling and every repetition. Sort only parallel search and file discovery.                                                                                                                                        |
| Regex              | [Five engines](regex/README.md), identical patterns, pairs, expected values and operation counts.                                                                            | One compilation per case. Save raw samples and the independent regex report.                                                                                                                                                                                                    |
| Linux before/after | HTTP, fibers (live, churn, switching, parallel arrays), CLI, runtime and compilation.                                                                                        | Historical paired experiment only. A new pair needs both revisions, identical host limits, worker counts, inputs and tooling. Never combine the old pair with a fresh sweep.                                                                                                    |
| Source tokens      | [Verified source ranges](scripts/source_tokens.md) per workload.                                                                                                             | Report language/tky ratios with tokenizer name, version and scope. Model-dependent estimates use a local dictionary. No inference.                                                                                                                                              |

## Ultra eligibility

| Workload                                     | Output                                                      | Performance                                | Source tokens                  |
| -------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------ | ------------------------------ |
| W1–4                                         | Matched                                                     | Compare each workload                      | Reviewed implementation ranges |
| File discovery, both jq projections, TSV sum | Matched                                                     | Compare per task with one traversal worker | Excluded, external tools       |
| Literal and regex grep                       | Matched                                                     | Excluded, worker counts differ             | Excluded                       |
| Allocated disk usage                         | Unverified                                                  | Excluded                                   | Excluded                       |
| Regex except Unicode dot                     | 11 matched                                                  | Compare within each case                   | Excluded, external engine      |
| Unicode dot                                  | Mismatch. `東京.駅` misses `東京東駅` but matches `東京A駅` | Excluded for Ultra only                    | Excluded                       |

Build the [extra adapters](ultra/README.md#cli-and-regex-verification) and export `ULTRA_EXTRA_DIR` pointing at their output directory. The full report requires all four eligible CLI entries. Compare matching task sets only. The [token table](scripts/source_tokens.md) keeps W1–4 and HTTP unions separate and reports Pokédex filtering independently.

## Untimed checks

Use the compiler and runtime from one revision. Set `TKY_ROOT`, `TKY_BIN`, `TKY_NATIVE_LIB_DIR`, `TKY_RT_LIB_PATH`, `TKY_RT_INCLUDE_DIR` and `TKY_STD_DIR` to the matching paths. Build [Ultra](ultra/README.md) and export `ULTRA_BENCH_BIN`. Install [Blood](blood/README.md) and reference tools on PATH.

```sh
node scripts/verify-runtime.ts
node blood/smoke.mjs
node scripts/suite-cli.ts --verify-blood
sh regex/run.sh verify
```

## Full sweep after clearance

Wait for explicit completion of item 378. Reserve the dedicated Linux slot for the entire sequence. Record both Git revisions, UTC interval, CPU affinity, idle load, tool versions and dependency paths. Stop on contention or any failed check. Use direct cache-enabled tky builds. Use Nix only to supply dependencies. Pre-fetch dependencies before sampling.

Use the same filesystem, CPU set and environment for each peer. Keep OS page caches warm. For compiler tests clear only each target's isolated build outputs and compiler cache. Seed each incremental pair with a clean original build, apply one edit, then repeat without changes. Never alternate two previously cached edits. The 12-package suite runs five triplets. Pokédex and 3B discard one warmup before three cold and five incremental/hit samples.

Run from the repository root in an isolated checkout. The first command that writes a report replaces the previous sweep. Subsequent suites extend that file. Build all peers from the selected revisions and keep the full sequence serial.

```sh
set -eu
mkdir -p _build/http-bench
"$TKY_BIN" build --release -o "$PWD/_build/http-bench/tky-http-server" http_bench/tky_server
"$TKY_BIN" build --release -o "$PWD/_build/http-bench/tky-http-client" http_bench/tky_client
cargo build --release --locked --manifest-path http_bench/rust_http/Cargo.toml
(cd http_bench/go_http && go build -trimpath -o ../../_build/http-bench/go-http-bench .)
node scripts/run-benchmarks.ts --require-all --iterations 5 --warmup 1 --rebuild
node scripts/suite-pokedex.ts
node scripts/suite-http.ts
node scripts/suite-compile.ts
node scripts/suite-cli.ts
node scripts/charts.ts --require-complete --with-summary
```

Prepare the [pinned offline token environment](scripts/source_tokens.md) before the chart step. Follow the [regex procedure](regex/README.md) separately on the same host. Review the generated summary, source token table and SVGs against raw JSON before updating README tables. Remove obsolete charts from the new report. Keep unsupported ports and missing data out of ratios.
