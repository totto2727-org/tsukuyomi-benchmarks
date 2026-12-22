#!/bin/sh
set -eu

mkdir -p _build
tky build --release -o "$PWD/_build/tsukuyomi" tsukuyomi/cmd/regex
cargo build --locked --release --manifest-path regex/rust/Cargo.toml
nix develop .#ci --command sh -ec '
  cd go
  go build -trimpath -ldflags="-s -w" -o ../_build/go ./cmd/regex
'
nix develop .#regex --command sh -ec '
  c++ -std=c++17 -O3 -Wall -Wextra -Werror regex/re2.cc $(pkg-config --cflags --libs re2) -o _build/re2
'
sh regex/run.sh verify
