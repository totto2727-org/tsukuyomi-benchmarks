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

## Coverage limits

The [upstream examples](https://github.com/leostera/ultralang/tree/53fae9faa2dcff69c7b78df326841ebe537624a0/examples) include CLI tools and HTTP servers.
Their command options, output and HTTP responses still need fixture checks against [CLI](../scripts/suite-cli.ts) and [HTTP](../scripts/suite-http.ts).
The [compiler generators](../compiler_bench/) lack UltraLang package sources for both DAG sizes.
The [real-world](../realworld_compile/) and [Pokédex](../pokedex_bench/) suites lack equivalent UltraLang applications.
The [regex suite](../regex/) needs an adapter for the [UltraLang regex library](https://github.com/leostera/ultralang/blob/53fae9faa2dcff69c7b78df326841ebe537624a0/lib/std/regex.ultra) and matching fixture counts.
These suites remain unverified.
