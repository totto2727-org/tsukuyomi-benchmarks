# Compatibility Matrix Pointer

The canonical two-tier, 514-entry compatibility matrix lives in `totto2727-org/tsukuyomi-lang` at commit `a82c7d75ae82d222cd797f0badc7e3414945503a`.
Do not duplicate package-level tables in this repository.

## Canonical Documents

- [Compatibility index (`docs/COMPATIBILITY.md`)](https://github.com/totto2727-org/tsukuyomi-lang/blob/a82c7d75ae82d222cd797f0badc7e3414945503a/docs/COMPATIBILITY.md)
- [Tier 1 full matrix (`docs/compatibility/README.md`)](https://github.com/totto2727-org/tsukuyomi-lang/blob/a82c7d75ae82d222cd797f0badc7e3414945503a/docs/compatibility/README.md)

Structured data sources live in `docs/compatibility/data/` (`ecosystems.json`, `namespaces.csv`, and `details/*.json`) inside `totto2727-org/tsukuyomi-lang`.
Pinned external commit SHAs for those ecosystems are recorded in `docs/REFERENCES.md` in that repository and summarized in [REFERENCES.md](./REFERENCES.md).

## Coverage Summary (Snapshot `2026-12-21`)

| Ecosystem              | Display Name                       | Pinned SHA     | Total | Implemented | In Progress | Planned | Out of Scope |
| ---------------------- | ---------------------------------- | -------------- | ----: | ----------: | ----------: | ------: | -----------: |
| `moonbitlang-core`     | MoonBit Core (moonbitlang/core)    | `a11aff7557b4` |   119 |         100 |           0 |      19 |            0 |
| `moonbitlang-x`        | MoonBit Extended (moonbitlang/x)   | `b690ab151440` |    19 |          16 |           0 |       3 |            0 |
| `moonbitstack`         | moonbitstack Organization          | `73d537355d65` |   138 |          72 |           0 |      32 |           34 |
| `effect-ts`            | Effect TS (Effect-TS/effect)       | `e3aca1f1484e` |   228 |         142 |           0 |      79 |            7 |
| `platform-and-editors` | Platform, Editors, and Cloud Specs | `8c3cad4a1460` |    10 |           9 |           0 |       1 |            0 |
| **TOTAL**              | All tracked ecosystems             | -              |   514 |         339 |           0 |     134 |           41 |
