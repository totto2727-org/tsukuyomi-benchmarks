# Blood compatibility

[Blood v0.0.22](https://github.com/anomalyco/blood/releases/tag/v0.0.22)
ships a [self-hosted compiler](https://github.com/anomalyco/blood/tree/v0.0.22/compiler)
written in Blood. On macOS arm64, the release archive matched its SHA-256
and `blood --version` reported 0.0.22 (#609f4152). This checks startup only.
The [compiler](https://github.com/anomalyco/blood#readme) supports incremental
checks. Exclude compiler timings until a Blood port of the same package DAG
passes the same checksum and edit sequence with equivalent cache states.

## CLI

The [official app index](https://github.com/anomalyco/blood/blob/v0.0.22/apps/README.md)
identifies these tools as Blood programs. App releases have independent versions.
[releases.json](releases.json) records archive URLs and SHA-256 values from
the linked manifests. Only macOS arm64 archives were verified and run.

| Release manifest | Reference | Output on small fixtures |
| --- | --- | --- |
| [bgrep 0.1.9](https://anoma.ly/release/bgrep/cli/stable.json) | rg | Literal lines and regex file lists matched |
| [bfd 0.1.5](https://anoma.ly/release/bfd/cli/stable.json) | fd | Extension walk matched |
| [bdu 0.1.3](https://anoma.ly/release/bdu/cli/stable.json) | du | Allocated KiB matched |
| [bjq 0.1.2](https://anoma.ly/release/bjq/cli/stable.json) | jq | Both projections matched in order |
| [bawk 0.1.3](https://anoma.ly/release/bawk/cli/stable.json) | awk | TSV sum matched |

Put the verified binaries and references on PATH. Run `node blood/smoke.mjs`
with Node 24 or later. This checks versions and outputs without timing.
Only file discovery and parallel search permit line reordering.

For [suite-cli](../scripts/suite-cli.ts), pass the invocation whose ID equals
`spec.refTool` to `bloodInvocation` in [cli.ts](cli.ts). Append the returned
invocation once to the same workload. Check versions before the run. Use the
same generated files, environment, warmups, repetitions and output checks
for every entry. Reject mismatches. Full corpus parity and timing are pending.

## UI

The [v0.0.22 native checklist](https://github.com/anomalyco/blood/blob/v0.0.22/pkg/ui/examples/checklist.blood)
is a Blood UI with four toggles and a publish action. The
[terminal app](https://github.com/anomalyco/blood/tree/v0.0.22/apps/bterm)
is also written in Blood. Neither implements the 151-record Pokédex search
and selection workload. No equivalent app was verified in the official app
index. UI execution is untested. Exclude both from Pokédex results.
