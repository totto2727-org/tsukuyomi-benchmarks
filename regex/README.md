# Regex engine comparison

This separate suite compares native Boolean search in Tsukuyomi, Go regexp, Rust regex, Rust regex-automata PikeVM and C++ RE2. It leaves the main suite and published results unchanged.

See the [Oracle Linux ARM64 results](../results/regex/SUMMARY.md) for medians, raw samples and toolchain details.

Run commands from the repository root. Install Cargo and Nix. Put the integrated release compiler on PATH. If you use an unpackaged compiler, export TKY_STD_DIR, TKY_RT_INCLUDE_DIR and TKY_RT_LIB_PATH from the same build. In the managed workspace, run the build with `with-auth-proxy sh regex/build.sh`.

```sh
sh regex/build.sh
sh regex/run.sh verify
```

The build script also runs verification. Each engine receives the same pattern, matching string and nonmatching string from `regex/run.sh`. Verification checks both outcomes before it returns `ok`. It never reads the benchmark clock.

| Workload | Operation                                          |
| -------- | -------------------------------------------------- |
| literal  | Find a status field in a log entry.                |
| dated    | Validate the shape of a date with ASCII digits.    |
| request  | Find a method and API path in a request log.       |
| unicode  | Match one Japanese character between two literals. |

## Measurement protocol

Only run this step on an idle Oracle host after integration. Record the host, both repository revisions and toolchain versions. Use the same CPU assignment for each process. Keep the raw samples.

```sh
for sample in 1 2 3 4 5
do
	sh regex/run.sh measure > "_build/regex-$sample.tsv" || exit 1
done
```

Each row contains the workload, engine and elapsed milliseconds. Report the median of five rows per workload and engine. Each process compiles once, checks the fixtures and warms up with 1,000 hit/miss pairs. It then times 100,000 identical pairs with a monotonic clock. The timer excludes process startup, compilation, fixture setup, warm-up, checksum validation and output. The timed loop includes the Boolean call and hit counter. A valid sample has exactly 100,000 hits in 200,000 calls.

Use the native release build for each engine. The Rust PikeVM reuses its cache. Other engines manage scratch space through their public search APIs. The suite measures short, repeated inputs. It does not measure compilation, captures, replacements, streams or end-to-end command latency.
