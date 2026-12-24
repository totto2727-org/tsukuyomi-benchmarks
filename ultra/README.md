# UltraLang native runtime

Use the [v0.83.0 release](https://github.com/leostera/ultralang/releases/tag/v0.83.0) at commit [53fae9faa2dcff69c7b78df326841ebe537624a0](https://github.com/leostera/ultralang/tree/53fae9faa2dcff69c7b78df326841ebe537624a0).
The build script checks the SHA-256 digests of the compiler and the [fiber scheduler](https://github.com/leostera/ultralang/blob/53fae9faa2dcff69c7b78df326841ebe537624a0/lib/fiber/sched.ultra).
The compiler digest comes from the release file `SHA256SUMS.txt`.

Run these commands from the repository root on Linux x86-64.

```sh
d=$(mktemp -d)
with-auth-proxy gh release download v0.83.0 -R leostera/ultralang -p ultrac-linux-x86_64 -D "$d"
with-auth-proxy git clone --depth 1 -b v0.83.0 https://github.com/leostera/ultralang.git "$d/src"
test "$(git -C "$d/src" rev-parse HEAD)" = 53fae9faa2dcff69c7b78df326841ebe537624a0
chmod +x "$d/ultrac-linux-x86_64"
export ULTRA_BENCH_BIN="$d/bench"
bash ultra/build.sh "$d/ultrac-linux-x86_64" "$d/src/lib/fiber/sched.ultra" "$ULTRA_BENCH_BIN"
for w in w1 w2 w3 w4; do "$ULTRA_BENCH_BIN" "$w"; done
```

## Correctness

Each invocation runs one workload from the [Go reference](../go/main.go).
The Linux x86-64 smoke check matched all four [expected values](../scripts/schema.ts).

```text
w1_pure_cpu=872746227152
w2_adt_memory=397279225400
w3_buffer_scan=808221520636
w4_effect_concurrency=758682580898
```

- W1 computes recursive Fibonacci(38), counts primes through 500000 and performs 1000000 modular updates.
- W2 builds 200000 three-word nodes from seed 42, allocates a second tree and folds it in preorder. Zero represents an empty child.
- W3 fills, updates and folds one million 64-bit elements in three passes.
- W4 schedules 64 cooperative fibers on one thread. Each fiber acquires a resource, yields and performs 500 updates. Negative results encode rejection codes. Both paths release the resource before recovery. The program checks both counters and folds results in task order.

## CLI and regex verification

Use the same checkout and compiler as above. This command only checks correctness.

```sh
bash ultra/verify-extra.sh "$d/ultrac-linux-x86_64" "$d/src" "$d/extra"
```

The verifier builds four [official examples](https://github.com/leostera/ultralang/tree/53fae9faa2dcff69c7b78df326841ebe537624a0/examples).
For ultrafind and ultrajq it places the schema first and the entry point last.
The compiler rejected the default directory order for these two tools.

Six [CLI workloads](../scripts/suite-cli.ts) matched on Linux x86-64.
The verifier mirrors the 400-file corpus, 20000 JSON records and 50000 TSV rows.
It compares sorted search results and preserves the order of JSON records.

| Command                                                      | Verified output |
| ------------------------------------------------------------ | --------------- |
| `ultragrep -rF Effect.provide CORPUS`                        | 2824 lines      |
| `ultragrep -rlE 'Schema\.Struct_[0-9]+_Field_1[0-9]' CORPUS` | 200 paths       |
| `ultrafind CORPUS -name '*.tky'`                             | 140 paths       |
| `ultrajq -c '.id' DATA`                                      | 20000 IDs       |
| `ultrajq -c 'select(.active) \| {id, score}' DATA`           | 6667 objects    |
| `ultraawk -F $'\t' '{s+=$2} END{print s}' DATA`              | 249975000       |

The search tools use recursive traversal without the reference tools' four-worker option.
Both grep cases are output checks only. Their worker counts differ. Disk usage remains unverified.
Set `ULTRA_EXTRA_DIR` to the freshly built `$d/extra` directory before running the shared harness.
`node scripts/suite-cli.ts --verify-blood` also checks the four eligible Ultra commands when this variable is set.
File discovery uses one worker for each tool. Both JSON projections and TSV aggregation use the reference arguments.
Every peer reads the same generated files. Compare only rows within the same workload.

The adapter passed 11 of 12 [regex fixtures](../regex/run.sh) in verify mode.
The [official engine](https://github.com/leostera/ultralang/blob/53fae9faa2dcff69c7b78df326841ebe537624a0/lib/std/regex.ultra#L1086-L1111) advances one byte for a dot.
Consequently `東京.駅` matches `東京A駅` but misses `東京東駅`.
The verifier reports this case separately and checks the ASCII control.
This is an output mismatch, distinct from the unverified disk-usage case.
The shared regex runner includes Ultra only on the eleven explicitly listed matching cases.
Verification exits before reading the clock. After clearance, measurement uses the shared pair count, one compiled pattern and a 1% warmup.
Keep the original Unicode case for the other engines. Never compare an eleven-case total with a twelve-case total.

## Unverified workloads

- CLI disk usage needs allocated block counts for `du -ks`. The [find metadata reader](https://github.com/leostera/ultralang/blob/53fae9faa2dcff69c7b78df326841ebe537624a0/examples/ultrafind/stat.ultra) lacks that field.
- The [HTTP reference](../http_bench/go_http/main.go) binds to loopback and serves item JSON with middleware over HTTP/1.1 and HTTP/2 with TLS.
  The [example](https://github.com/leostera/ultralang/blob/53fae9faa2dcff69c7b78df326841ebe537624a0/examples/ultrahttp/main.ultra) serves HTTP/1.1 static files and key-value data.
  Its [Linux listener](https://github.com/leostera/ultralang/blob/53fae9faa2dcff69c7b78df326841ebe537624a0/lib/compiler/x86_64.ultra#L4512-L4527) binds all interfaces.
- The [compiler generators](../compiler_bench/) lack UltraLang package sources and incremental rebuild checks for both DAG sizes.
- The [real-world suite](../realworld_compile/) lacks an equivalent UltraLang HTTP application for its build targets.
- The [Pokédex workload](../pokedex_bench/tky_app/main.tky) requires initial HTML rendering, search, type filtering and detail views. No equivalent UI port was verified.
