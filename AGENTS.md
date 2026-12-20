# tsukuyomi-benchmarks

## Repository structure

| Path                      | Maintained content                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `scripts/`                | Effect TypeScript benchmark runner, schemas, tool discovery, and report writer.       |
| `compiler_bench/`         | Effect TypeScript 12-package DAG generator (`generate.ts`) and source modules.        |
| `rust/`                   | Rust native release benchmark (`Cargo.toml`, `src/main.rs`).                          |
| `go/`                     | Go native release benchmark (`go.mod`, `main.go`) built with `-trimpath`.             |
| `haskell/`                | GHC native benchmark (`Main.hs`), checked with `-Wall -Werror -fno-code`.             |
| `moonbit/`                | MoonBit benchmark targets (`moon.mod`, `bench/`, `cmd/`, `run-js.ts`, `run-wasm.ts`). |
| `tsukuyomi/`              | Tsukuyomi workloads and `run-wasm-js.ts` JSPI + `effect@4.1.5` runner.                |
| `typescript/`             | Plain and `effect@4.1.5` TypeScript benchmark sources (`src/`).                       |
| `results/`                | Recorded smoke report (`SUMMARY.md`, `latest.json`).                                  |
| `.github/workflows/`      | CI (`check`), actions lockfile check (`verify`), and `actions.lock`.                  |
| `flake.nix`, `flake.lock` | Nix devShells (`default` and hook-free `ci`) for `ghc`, `go`, `nixfmt`, `just`.       |

## Development commands

### Execution rules

- Run all commands from the repository root.
- Do not modify `/Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi` or any other external repository.
- Use `nix develop .#ci --command ...` for automated Go, Haskell, and Nix commands to avoid interactive hook prompts.
- Keep `results/SUMMARY.md` and `results/latest.json` unchanged during CI smoke checks (pass `--no-write`).

### Standard tasks

- `vp install --frozen-lockfile` — install locked JavaScript dependencies (`pnpm-lock.yaml`).
- `vp check` — run formatting (`oxfmt`), `@totto2727/oxlint` lint, and TypeScript type checks without edits.
- `vp run check` — run `check:js`, `check:nix`, `check:rust`, `check:go`, `check:moon`, and `check:haskell`.
- `vp run fix` — run `fix:js`, `fix:nix`, `fix:rust`, and `fix:go`.
- `vp run build` — build TypeScript, Rust, Go (`-trimpath -ldflags="-s -w"`), MoonBit, and Haskell artifacts after checks pass.
- `vp run test` — run one smoke iteration (`--iterations 1 --skip-compiler --no-write`) and verify 52/52 checksums and 0 Perceus leaks.
- `vp run bench` — run the heavyweight 5-iteration rebuild sweep and write `results/latest.json` and `results/SUMMARY.md`.
- `vp run --no-cache ci` — run `check`, `build`, and `test` without task cache hits.

## Architecture

### Task graph and cache boundaries

- `vite.config.ts` declares explicit `dependsOn` edges from `build:*` to the matching `check:*` task to prevent `_build/` and `target/` races.
- `build:ts` caches `typescript/dist/**` keyed on `typescript/tsconfig.json`, `typescript/src/**`, `package.json`, and `pnpm-lock.yaml`.
- `check:nix` caches on `flake.nix`.
- `test`, `bench`, and native multi-language builds set `cache: false`.
- `ci` runs `check`, `build`, and `test`; `bench` stays outside `ci`.

### Naming and toolchain resolution

- Standardize all documentation references on `tky.wasm`, not `tsukuyomi.wasm`.
- `scripts/tools.ts` checks `_build/wasm/tky.wasm` first with a temporary fallback to `_build/wasm/tsukuyomi.wasm` until CLI cutover completes.
- `scripts/runtime-suite.ts` and `scripts/compiler-suite.ts` skip unavailable external toolchains unless `--require-all` is set.
- `flake.nix` omits `pkgs.nodejs` so Vite+'s managed `node`, `pnpm`, and `vp` binaries are never shadowed.

## Development tools

- **Vite+ (`vp`)**: Unified formatter, linter, type-check runner, and multi-language task DAG runner.
- **`@totto2727/oxlint`**: Shared lint preset imported via `@totto2727/oxlint/preset` with zero project-specific rule weakenings.
- **`@totto2727/gitignore-patterns`**: Supplies root-anchored ignore patterns to `fmt.ignorePatterns` and `lint.ignorePatterns`.
- **`gh-actions-lock`**: Pins direct and transitive GitHub Actions in `.github/workflows/actions.lock` (`verify-lockfile.yaml`).
- **Nix (`flake.nix`)**: Supplies `ghc`, `go`, `nixfmt`, `just`, and `git` via `default` and hook-free `ci` devShells.

## Package-specific rules

- Keep `CLAUDE.md` as the relative symlink `CLAUDE.md -> AGENTS.md`.
- Keep `effect` pinned to `4.1.5` and `typescript` pinned to `6.0.3` for benchmark parity.
- Do not add `readonly`, `Readonly*`, `Layer.merge`, `Layer.mergeAll`, `Reflect.*`, `allow(`, `#[allow(`, or shell heredocs (`<<`).
- Use `BigInt('...')` string literals for values other than `0` and `1` and derive immutable data types from Effect `Schema`.
- Put at most one class per TypeScript file.
- Use `oxlint-disable-next-line <rule> -- <reason>` only for unavoidable hot benchmark loops, CLI boundaries, or generated-wrapper imports.
- Keep `go/main.go` free of `gofmt` diffs and `go vet ./...` findings; keep `rust/src/main.rs` free of `cargo fmt --check` and `clippy -D warnings` findings.
- Keep `haskell/Main.hs` clean under `ghc -Wall -Werror -fno-code`.
- Ensure generated files in `compiler_bench/workspaces/`, `compiler_bench/_generated/`, `_build/`, `target/`, `dist/`, `result/`, and `node_modules/` stay gitignored.

## Task-specific documentation

- When verifying target parity or adding a language target: [README.md](./README.md).
- When updating feature comparisons across Tsukuyomi, `effect@4.1.5`, and MoonBit: [COMPATIBILITY.md](./COMPATIBILITY.md).
- When updating external revisions, CI action SHAs, or observed toolchains: [REFERENCES.md](./REFERENCES.md).
- When checking or refreshing `.github/workflows/actions.lock`: [.github/workflows/verify-lockfile.yaml](./.github/workflows/verify-lockfile.yaml).

_This AGENTS.md was generated from the [write-agents-md skill](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-agents-md/SKILL.md) and [AGENTS template](https://github.com/totto2727-org/agent/blob/main/plugins/totto2727-documentation/skills/write-agents-md/assets/template.md.jinja)._
