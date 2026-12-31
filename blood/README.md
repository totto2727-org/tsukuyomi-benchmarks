# Blood compatibility

[Blood v0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28) (`c3b7430d145ebedb7248e0b92a86780d14c8c211`, released `2026-12-30`)
ships a [self-hosted compiler](https://github.com/anomalyco/blood/tree/v0.0.28/compiler)
written in Blood. On Linux x86_64, the release archive matched its SHA-256
(`6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b`) and
`blood --version` reported `blood 0.0.28 (#de7e0ab5, store vintage #b6a0044a)`.
[releases.json](releases.json) records the pinned compiler and CLI archive URLs
and SHA-256 values from the `anoma.ly` stable manifests.
The [compiler](https://github.com/anomalyco/blood#readme) supports incremental
checks, and all `suite-compile`, `suite-core`, `suite-mono`, `suite-parallel`,
and `suite-std` Blood targets pass bit-exact checksum parity on `v0.0.28`.

## CLI

The [official app index](https://github.com/anomalyco/blood/blob/v0.0.28/apps/README.md)
identifies these tools as Blood programs. App releases have independent versions.
[releases.json](releases.json) records archive URLs and SHA-256 values from
the linked manifests. The macOS arm64 and Linux x64 archives were verified and run.

| Release manifest                                              | Reference | Output on small fixtures                   |
| ------------------------------------------------------------- | --------- | ------------------------------------------ |
| [bgrep 0.1.9](https://anoma.ly/release/bgrep/cli/stable.json) | rg        | Literal lines and regex file lists matched |
| [bfd 0.1.5](https://anoma.ly/release/bfd/cli/stable.json)     | fd        | Extension walk matched                     |
| [bdu 0.1.3](https://anoma.ly/release/bdu/cli/stable.json)     | du        | Allocated KiB matched                      |
| [bjq 0.1.2](https://anoma.ly/release/bjq/cli/stable.json)     | jq        | Both projections matched in order          |
| [bawk 0.1.3](https://anoma.ly/release/bawk/cli/stable.json)   | awk       | TSV sum matched                            |

Inspect the pinned compiler and CLI manifests with the pure-Tsukuyomi runner:

```sh
tky-bench blood manifest --app blood --target linux-x64
tky-bench blood list
```

## UI

The [v0.0.28 native checklist](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ui/examples/checklist.blood)
is a Blood UI with four toggles and a publish action. The
[terminal app](https://github.com/anomalyco/blood/tree/v0.0.28/apps/bterm)
is also written in Blood. Neither implements the 151-record Pokédex search
and selection workload. No equivalent app was verified in the official app
index. UI execution is untested. Exclude both from Pokédex results.
