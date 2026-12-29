# tsukuyomi-benchmarks

## Strict pure-Tsukuyomi policy

- All benchmark runner, comparison, triage, DAG generation, and automation scripts MUST be written in Tsukuyomi (`.tky` / `.tkyx`), except minimal bootstrap scripts when required to launch the toolchain.
- Only comparison benchmark target workloads under `suites/*/{rust,go,moonbit,blood,js,nsh}` remain in comparison languages.
- When `tky` or `std/` lacks a required runtime or stdlib API, do NOT escape to Node/TS, Python, or shell scripts as a workaround. First verify whether existing `std/` packages solve it cleanly; if the gap is in `tky` or `std/` itself, document and escalate the exact API requirements so they are added to `tsukuyomi-lang`.

## Repository structure

| Path | Maintained content |
| --- | --- |
| `runner/tky.mod` | Multi-package pure Tsukuyomi runner workspace (`module "tky_bench"`). |
| `runner/model/` | v1/v2 report schema, JSON codecs, suite manifest, run ID helpers, and baseline discovery. |
| `runner/blood/` | Blood CLI tool mapping and release manifest parser. |
| `runner/dag_sources/` | 12-package (`tky`/`rust`/`blood`) and 65-package DAG topology, checksum evaluator, and templates. |
| `runner/dag_sources_extra/` | 12-package Go and MoonBit DAG source templates. |
| `runner/dag/` | Multi-language 12/65-package workspace generator (`generate-dag`). |
| `runner/report/` | Bidirectional triage, fail-closed gates, `--tsukuyomi-only` merge, comparison engine, and Markdown renderers. |
| `runner/exec/` | Execution types, capability layers, ABBA/statistics/RSS/RC-leak/checksum parsers, and `tky` arg builders. |
| `runner/pipeline/` | Exclusive lock metadata, conflict checks, suite CSV parser, and POSIX remote command builder. |
| `runner/cli/` | Native CLI binary (`compare`, `triage`, `generate-dag`, `blood`, `run --dry-run`). |
| `suites/` | Benchmark suites (`suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`, `suite-std`, `suite-ui`). |
| `blood/` | Blood release manifest (`releases.json`) and transitional `cli.ts`. |
| `results/` | Saved historical benchmark reports, comparisons, and fairness audit manifests (preserve untouched). |
| `scripts/` | Transitional v2 TypeScript runner kept solely until Pass 2 wires live execution APIs. |
| `.github/workflows/` | CI workflows and `actions.lock`. |
| `flake.nix`, `flake.lock` | Nix development shells (`nixfmt`, Go, Git, benchmark tooling). |

> **Migration status (Option B Pass 1):** All pure-`.tky` runner packages under `runner/` are active and verified. Legacy `scripts/*.ts`, `blood/cli.ts`, `suites/suite-compile/dag/*.ts`, `package.json`, and `pnpm-lock.yaml` remain only for differential verification until Pass 2 connects `runner/exec` and `runner/pipeline` to five new `tky` runtime APIs (`@clock.monoNs`, structured `@proc`, `@fs.mkdir`/`@fs.cwd`/`@fs.rename`, `@sys` PID/kill/signals/host metadata, and `std/compress` compression levels), after which legacy TypeScript runner files are removed together.

## Development commands

Run commands from the repository root (`TKY` points to the `tky 0.3.0+` toolchain binary):

- `tky fmt --check runner` — verify formatting across all runner packages.
- `tky check --no-fmt --no-plugins --deny-warn --output-json runner` — verify 0 warnings and 0 diagnostics.
- `tky prove --no-sync runner` — prove all contract and bounds obligations.
- `TKY_RT_STATS=1 tky test runner` — run all blackbox unit tests and verify 0 Perceus RC leaks.
- `tky build --release runner/cli` — build the native `tky-bench` CLI binary.
- `nixfmt --check flake.nix` — verify Nix formatting.

## Guardrails and repository rules

- Keep the `@AGENTS.md` import in `CLAUDE.md`.
- Keep every non-generated `.tky` file `<= 2,000` lines and each package's production and test totals each `<= 10,000` lines.
- Use explicit `import` entries in `tky.pkg` (no `using`, no lint-suppression pragmas, no shell heredocs `<<`).
- Use `@platform.pathJoin` instead of concatenating filesystem paths with `++ "/"`.
- Never compare computed `F64` values with `==` or `!=`; use `@float.isApproxEq` or ordering comparisons.
- Do not modify `results/` historical reports during verification runs; direct temporary build/test outputs to `/tmp/tky-bench-*` and delete them when done.
- Do not introduce Python scripts (`*.py`), ad-hoc `.mjs`/`.sh` helpers, or `vp` tooling references.
- Do not push when `origin` push URL is `DISABLED_NO_PUSH`; do not modify external repositories such as `tsukuyomi-lang`.
- Maintain strict public hygiene: omit private host paths, internal IPs, and sensitive internal details.

## Task-specific documentation

- [README.md](./README.md) — benchmark overview and target parity notes.
- [COMPATIBILITY.md](./COMPATIBILITY.md) — compatibility matrix pointer.
- [REFERENCES.md](./REFERENCES.md) — external revisions and toolchains.
