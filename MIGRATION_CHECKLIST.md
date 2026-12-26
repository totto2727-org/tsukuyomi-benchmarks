# Migration Checklist (v2: Blood + Rust + NSH)

## Integration Policy

- **No PR**: Integrate `feat/bench-v2-blood-rust-nsh` directly into `origin/main` via fast-forward push once Phase 2 ABBA verification and fairness reverse-audits complete.
- **No Python / No custom `.mjs`**: `git ls-files '*.py' '*.mjs'` must stay empty.

## Alignment Checklist

- [x] Retired Go, Haskell, MoonBit, TypeScript, UltraLang, Cranelift, `-O0` dev benchmarks, duplicate directories, `.py`, and `.mjs`.
- [x] Preserved `tmp/partial-557616aa-latest.json`.
- [x] Centralized `tky` CLI invocations in `scripts/tky-cli-config.ts` (`hierarchical-24`, Item 460 + Item 464 default ThinLTO `--release --no-cache` vs `--single-c`).
- [x] Post-Step-B `std/` API alignment verified against `tsukuyomi-lang` `b34ca10e5cb3a6e4b141045a3a5dd2db0ac14b42`.
- [x] First-class Native (`raw` + `stripped`) and Wasm (`raw` + `gzip` + `brotli` + imports) size metrics in `scripts/size-metrics.ts`.
- [x] Bidirectional `P0`/`P1`/`FAIRNESS_AUDIT_NEEDED` triage aggregator in `scripts/triage.ts` with `node:test` boundary tests in `scripts/test-triage.ts`.
- [ ] Run full 5-suite serial ABBA on idle `nixos` (`AMD Ryzen 5 9600X`) and audit every `FAIRNESS_AUDIT_NEEDED` task across all 4 axes.
- [ ] Feed uncovered P0/P1 findings into `tsukuyomi-lang` `SHARED_BASE_SHA` optimization tracks.
