# Native regex engine comparison

This suite measures Tsukuyomi std/regex, Go regexp, Rust regex, Rust regex-automata PikeVM and C++ RE2. See the [Oracle Linux ARM64 report](../results/regex/SUMMARY.md) and [raw samples](../results/regex/latest.json).

## Build and verify

Run from the repository root with Cargo, Nix and the integrated release `tky` on PATH. For an unpackaged compiler, export `TKY_STD_DIR`, `TKY_RT_INCLUDE_DIR` and `TKY_RT_LIB_PATH` from the same revision. In the managed workspace, use `with-auth-proxy sh regex/build.sh`.

```sh
sh regex/build.sh
sh regex/run.sh verify
```

The build includes verification. Each engine compiles the pattern once and checks both inputs without reading a clock. The shell requires exactly `ok` for every engine and case. All patterns, inputs, pair counts and expected strings come from [run.sh](run.sh).

| Case                              | Pairs per sample | Operation                                          |
| --------------------------------- | ---------------: | -------------------------------------------------- |
| literal                           |          100,000 | Search a status field.                             |
| dated                             |          100,000 | Validate an anchored ASCII date.                   |
| request                           |          100,000 | Search a request with method alternation.          |
| unicode                           |          100,000 | Match one Japanese character between literals.     |
| alternative-256, alternative-1024 |          100,000 | Search `a*b\|a` on runs of a or x.                 |
| nested-256, nested-1024           |            5,000 | Search `(a+)+b` on runs of a followed by b or !.   |
| captures-date                     |           20,000 | Extract year, month and day.                       |
| captures-request                  |           20,000 | Extract method, path prefix and resource.          |
| findAll                           |           20,000 | Collect every non-overlapping digit run, in order. |
| replaceAll                        |           20,000 | Replace every digit run with a literal #.          |

The two stress patterns use fixed expressions and fourfold growth in run length. The alternative can short-circuit on a Boolean match. The nested expression includes a late failure. These cases probe scaling on bounded inputs. Two sizes cannot prove a complexity bound or establish general ReDoS resistance.

For the integrated sweep, build [Ultra](../ultra/README.md#cli-and-regex-verification) and export `ULTRA_EXTRA_DIR` before verification. Its byte-oriented dot misses `東京東駅` for `東京.駅`. The runner excludes Ultra on this case and includes it on the other eleven. Compare each case independently. Keep mismatches distinct from unverified tasks and do not sum different case sets.

## Measurement protocol

Confirm no other benchmark or compiler is active and record per-CPU idle percentages over five seconds. Record revisions, hardware, toolchain versions and UTC start and end times. Pin the whole run to the same core. On the Oracle host use CPU 1.

```sh
for sample in 1 2 3 4 5
do
  taskset -c 1 sh regex/run.sh measure > "_build/regex-$sample.tsv" || exit 1
done
```

Each row contains the case, engine and elapsed whole milliseconds. Keep all five samples and report their median. Compare engines within a row. One pair processes a hit and a miss. Each process verifies the fixtures and warms up with 1% of its timed pair count. The monotonic timer surrounds only the loop. Startup, compilation, warm-up, final checksum checks and printing are excluded.

Boolean loops count one hit per pair. Output loops count two exact comparisons per pair, including the miss. Captures omit group zero and join the three participating groups with `|`. Find-all joins all matched texts with the same separator. The fixtures contain no separator or empty match. A miss produces an empty string for extraction and the original input for replacement. Formatting and comparing these outputs are timed.

Use release builds and the engines' public APIs. PikeVM reuses its cache and capture storage, and builds replacements from its match iterator. RE2 advances through the input with unanchored Match and uses GlobalReplace on a fresh string. Allocation, copying and early exits vary by API. This suite measures the full operations on these fixtures.
