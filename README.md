# tsukuyomi-benchmarks

Reproducible runtime benchmarks, a 12-package compiler DAG generator, and a compatibility matrix for Tsukuyomi (`tky.wasm`), Rust, Go, Haskell, MoonBit, and TypeScript.

See [COMPATIBILITY.md](./COMPATIBILITY.md) for the design matrix and [REFERENCES.md](./REFERENCES.md) for pinned revisions.
See [results/SUMMARY.md](./results/SUMMARY.md) for recorded smoke-run output.

## Usage

Run one smoke iteration across all available runtime targets without modifying saved reports:

```bash
vp run test
```

Expected result:

```text
Verified 52/52 runtime checksums across 13 targets with 0 Perceus RC leaks.
```

Generate the 12-package compiler DAG workspaces for MoonBit and Tsukuyomi:

```bash
node compiler_bench/generate.ts --target both --leaf-salt 0
```

Expected result:

```text
moonbit: <repo>/compiler_bench/workspaces/moonbit (updated 24 files: ...)
tsukuyomi: <repo>/compiler_bench/workspaces/tsukuyomi (updated 24 files: ...)
```

## Key features

- Compares 13 runtime targets across Rust, Go, Haskell, MoonBit, TypeScript (plain and `effect@4.1.5`), and Tsukuyomi.
- Verifies identical 64-bit checksums for four workloads: `w1_pure_cpu`, `w2_adt_memory`, `w3_buffer_scan`, and `w4_effect_concurrency`.
- Checks zero Perceus reference-counting leaks on all Tsukuyomi native and Wasm targets.
- Generates deterministic 12-package diamond DAG workspaces for cold-build and 1-leaf incremental rebuild benchmarks.
- Resolves the Tsukuyomi compiler seed as `_build/wasm/tky.wasm` with a temporary fallback to `_build/wasm/tsukuyomi.wasm`.
- Documents a 12-topic compatibility matrix across Tsukuyomi, `effect@4.1.5`, and MoonBit.

## Prerequisites

- **Node.js 24 or later**: Executes the TypeScript CLI tools and all JavaScript and WebAssembly benchmark targets.
- **Vite+ (`vp`)**: Installs locked dependencies and executes project tasks.
- **Language toolchains (optional per target)**: Nix (`nix develop .#ci` supplies `ghc`, `go`, `just`, `git`, and `nixfmt`), Rust (`cargo` and `rustc`), MoonBit (`moon` and `moonrun`), and a local Tsukuyomi checkout (`TKY_ROOT` with `_build/bin/tky` and `_build/wasm/tky.wasm`).

## Setup

### Install

```bash
vp install --frozen-lockfile
```

### Nix flake

```nix
{
	inputs.tsukuyomi-benchmarks.url = "github:totto2727-org/tsukuyomi-benchmarks";
}
```

Enter the pinned shell locally with `nix develop` or `nix develop .#ci`.

## API

### `scripts/run-benchmarks.ts`

Runs the runtime suite and compiler DAG suite, verifies canonical checksums, and optionally writes `results/latest.json` and `results/SUMMARY.md`.

```bash
node scripts/run-benchmarks.ts [--iterations <n>] [--warmup <n>] [--rebuild] [--skip-runtime] [--skip-compiler] [--no-write] [--require-all]
```

### `compiler_bench/generate.ts`

Generates matching 12-package MoonBit and Tsukuyomi workspaces (`p00_base` through `p11_app`). Only `p11_app` changes when `--leaf-salt` changes.

```bash
node compiler_bench/generate.ts [--target moonbit|tsukuyomi|both] [--leaf-salt <int>] [--out-dir <path>]
```

### Canonical checksums

All 13 runtime targets must print these exact 64-bit checksums:

```text
w1_pure_cpu=872746227152
w2_adt_memory=397279225400
w3_buffer_scan=808221520636
w4_effect_concurrency=758682580898
dag_checksum(--leaf-salt 0)=888820047737
dag_checksum(--leaf-salt 1)=652584373618
```

### Benchmark targets (13 configurations)

```text
1.  rust-native                  rust/target/release/tsukuyomi-bench
2.  go-native                    go/_build/bench
3.  haskell-native               haskell/_build/bench (+RTS -N)
4.  moonbit-native               moonbit/_build/native/release/build/cmd/cli/cli.exe
5.  moonbit-wasm                 node moonbit/run-wasm.ts <wasm> [mode]
6.  moonbit-wasm-gc              node moonbit/run-wasm.ts <wasm> [mode]
7.  moonbit-js                   node moonbit/run-js.ts [mode]
8.  ts-plain                     node typescript/dist/plain.js [mode]
9.  ts-effect                    node typescript/dist/effect-bench.js [mode]
10. tsukuyomi-native-c           tsukuyomi/_build/tsukuyomi_bench [mode]
11. tsukuyomi-native-cranelift   tsukuyomi/_build/tsukuyomi_bench_cranelift [mode]
12. tsukuyomi-wasm               node tsukuyomi/_build/wasm/tsukuyomi_bench.mjs [mode]
13. tsukuyomi-wasm-js            node tsukuyomi/run-wasm-js.ts [mode]
```

## Development

For repository structure, maintainer commands, and coding rules, see [AGENTS.md](./AGENTS.md).

## License

[MIT](./LICENSE).

_This README was generated from the [write-readme skill](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-readme/SKILL.md) and [README template](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-readme/assets/template.md.jinja)._
