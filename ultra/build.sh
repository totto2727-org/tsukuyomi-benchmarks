#!/usr/bin/env bash
set -euo pipefail

compiler=${1:?Pass the path to ultrac-linux-x86_64}
scheduler=${2:?Pass the path to lib/fiber/sched.ultra}
output=${3:?Pass the output binary path}
printf '%s  %s\n' \
  9ca8a02eb040202811ccba2cbb112cee3261f823265a2fc129e5600a5120b87b "$compiler" \
  b2926ceb9dcfe238aff71492fb579a725ac17a80ca3998f1b9def132a517b5f5 "$scheduler" |
  sha256sum --check -
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cat "$scheduler" ultra/main.ultra > "$tmp/bench.ultra"
"$compiler" build --native --target linux-x86_64 "$tmp/bench.ultra" -o "$output"
