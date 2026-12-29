# Migration Checklist (Pure-Tsukuyomi Runner)

## Integration Policy

- All benchmark runner, comparison, triage, DAG generation, and automation scripts are implemented in pure Tsukuyomi under `runner/`.
- `git ls-files '*.py' '*.mjs'` stays empty outside benchmark target workloads.

## Alignment Checklist

- [x] Migrated runner packages (`runner/model`, `runner/blood`, `runner/dag_sources`, `runner/dag_sources_extra`, `runner/dag`, `runner/exec`, `runner/suites`, `runner/report`, `runner/pipeline`, `runner/cli`) to pure `.tky`.
- [x] Wired live execution to `@clock.monoNs`, structured `@proc`, atomic `@fs.mkdir`/`@fs.cwd`/`@fs.rename`/`@fs.readBytes`/`@fs.writeBytes`, `@sys` PID/signals/host metadata, and `std/compress` compression levels.
- [x] Unified `runner/report` comparison verdicts with 3-tier `std/math/stats` significance rules (`significant` default vs `--strict`).
- [x] Added declarative `tky test --bench --adapter` manifests (`suites/adapter-manifest.json`, `suites/adapter-manifest.tky.json`).
- [x] Removed legacy TypeScript runner scripts (`scripts/*.ts`, `blood/cli.ts`, `suites/suite-compile/dag/*.ts`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `vite.config.ts`).
- [x] Removed `vp` references from `flake.nix` and `.github/workflows/ci.yml`.
- [x] Preserved historical `results/` data and comparison benchmark target workloads.
- [ ] Run full 6-suite serial ABBA on dedicated benchmark hardware and audit any new `FAIRNESS_AUDIT_NEEDED` items across all 4 axes.
