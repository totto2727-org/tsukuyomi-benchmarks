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
| `runner/report/` | Bidirectional triage, fail-closed gates, `--tsukuyomi-only` merge, 3-tier statistical comparison engine (`std/math/stats`), pure-`.tky` SVG chart generator, and Markdown renderers. |
| `runner/exec/` | Live execution via `@clock.monoNs`, `@proc.exec`, `@sys`, `@fs.readBytes`/`writeBytes`, `std/compress` with levels, ABBA runner, tool discovery, and `tky` arg builders. |
| `runner/suites/` | Pure `.tky` runners for all 6 suites (`suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`, `suite-std`, `suite-ui`) with `--tsukuyomi-only` and `--filter`. |
| `runner/pipeline/` | Live atomic directory lock (`@fs.mkdir` + `@sys.isPidAlive`), OS signal traps (`@sys.trapSignals`), SSH streaming (`@proc.pipe`), gates, and auto-comparison. |
| `runner/cli/` | Native `tky-bench` CLI binary (`run`, `charts`, `compare`, `triage`, `generate-dag`, `blood`). |
| `suites/` | Benchmark suites, self-contained Tsukuyomi CLI benchmarks under `suites/suite-std/cli/{tawk,tdu,tfd,tgrep,tjq}`, and declarative `tky test --bench --adapter` manifests (`adapter-manifest.json`, `adapter-manifest.tky.json`). |
| `blood/releases.json` | Blood release manifest metadata. |
| `results/` | Submitted latest report (`results/reports/latest.md`), SVG charts (`results/charts/`), saved historical benchmark reports, comparisons, and fairness audit manifests. |
| `.github/workflows/` | CI workflows and `actions.lock`. |
| `flake.nix`, `flake.lock` | Nix development shells (`nixfmt`, Git, compression and benchmark tooling). |

## Development commands

Run commands from the repository root (`tky` points to the `tky 0.3.0+` toolchain binary):

- `tky fmt --check runner` — verify formatting across all runner packages.
- `tky check --no-fmt --no-plugins --deny-warn --output-json runner` — verify 0 warnings and 0 diagnostics.
- `tky prove --no-sync runner` — prove all contract and bounds obligations.
- `TKY_RT_STATS=1 tky test --no-sync runner` — run all blackbox unit tests and verify 0 Perceus RC leaks.
- `tky build --release runner/cli` — build the native `tky-bench` CLI binary.
- `tky test --bench --adapter suites/adapter-manifest.tky.json --record none runner/model` — verify declarative adapter bench integration.
- `nixfmt --check flake.nix` — verify Nix formatting.

## Runner modes

- `--tsukuyomi-only`: build and run only `tky-*` targets, verify checksums against `--prev` (or latest same-CPU saved run), verify 0 Perceus RC leaks, and inherit competitor metrics transparently.
- `--compare-mode significant` (default): 3-tier statistical comparison using `std/math/stats` (`MWU` + `pooledMAD` + dual size/RSS/compile floors) with zero tolerance for correctness signals and a dedicated `Inconclusive / High-Variance` bucket.
- `--strict` / `--compare-mode strict`: report every non-zero diff including noise.
- `--cpu-pin <off|auto|cpulist>`: defaults to `off` (no `taskset` wrapping; OS scheduler managed). Pass `--cpu-pin auto` (Linux hybrid P-core auto-detection) or `--cpu-pin <cpulist>` explicitly to opt in for single-threaded workload suites (`suite-parallel` and `suite-compile` are never pinned).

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

- [README.md](./README.md) — benchmark overview, `tky-bench` usage, and adapter manifests.
- [COMPATIBILITY.md](./COMPATIBILITY.md) — compatibility matrix pointer.
- [REFERENCES.md](./REFERENCES.md) — external revisions and toolchains.
