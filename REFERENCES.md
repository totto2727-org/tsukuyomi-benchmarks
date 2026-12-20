# References & Pinned Revisions

Recorded on `2026-12-20`.

Every external repository, package version, checksum, internal Tsukuyomi bootstrap anchor, Nixpkgs revision, and local toolchain observed for this benchmark suite and compatibility matrix is pinned here.

## External Repositories & Packages

| Repository / Package | URL | Ref / Version | Exact Commit SHA / Checksum | Role in Benchmarks & Compatibility |
| --- | --- | --- | --- | --- |
| `Effect-TS/effect` | https://github.com/Effect-TS/effect | tag `effect@4.1.5` | `e3aca1f1484e623cee09b7f3fa18d6ff5d66c0e8` | TypeScript benchmark dependency (`package.json`), Wasm JSPI wrapper target, compatibility reference |
| `Effect-TS/effect` | https://github.com/Effect-TS/effect | `main` (2026-12-20) | `53597b351b6677a2a6e8f7b84cfebd960aaafe11` | Design-time upstream reference check |
| `Effect-TS/effect-smol` | https://github.com/Effect-TS/effect-smol | `main` (2026-12-20) | `3a1128c7684e04d34d9f541f77adaac38a513056` | Design-time upstream reference check |
| `moonbitlang/core` | https://github.com/moonbitlang/core | `main` (2026-12-20) | `8b563c62242c4355d387a5471dd5adb74ddabc2e` | MoonBit package model, collection, and stdlib compatibility reference |
| `expo/ibex` | https://github.com/expo/ibex | embedded snapshot | `df84f720a958faaaaff78c425be40b92bf6266e7` | Tsukuyomi `crates/tky-ibex-bridge` (`foreign ts` VM, zero-copy `IBSL v1` `Slab`, CapSec) |
| `totto2727-org/e2e` (Caseyard) | https://github.com/totto2727-org/e2e | PR #31 (`unkernel-rs` + `.ukram`) | `6a7f908dd70b9214aa0484724062c8ceec60d06b` | Planned `std/caseyard`, `std/caseyard_unkernel`, `std/expect` design |
| `totto2727-org/e2e` (Caseyard) | https://github.com/totto2727-org/e2e | `main` (2026-12-20) | `43e2846302be924c31c66237eb4c5edd909308fc` | Baseline reference check for Caseyard |
| `totto2727-org/unkernel-nixos` | https://github.com/totto2727-org/unkernel-nixos | tag `v0.2.1` | `a42037596628c8487d413bf12d46b7b68cbb2034` | Default `nixos-kw-init-slim` EROFS guest image for Caseyard backend |
| `totto2727-org/unkernel-nixos` | https://github.com/totto2727-org/unkernel-nixos | `main` (2026-12-20) | `9eb1031eaa63d7d0f6f1a941aa6dd38fe99af7f6` | Design-time upstream reference check |
| `totto2727-org/oxlint-docs` | https://github.com/totto2727-org/oxlint-docs | `main` (2026-12-20) | `8a6a3e61bc55306d975ca5c793a9629c62a12fb5` | Alchemy + Effect Cloudflare Worker pattern for versioned `.wasm` distribution |
| `totto2727-org/infra` | https://github.com/totto2727-org/infra | `main` (2026-12-20) | `b9df75e518af3dd789dcf63f4064ddeca2828882` | GitHub & Cloudflare infrastructure conventions |
| `unkernel-rs` (crates.io) | https://crates.io/crates/unkernel-rs | `0.12.0` | SHA-256 `4b8ff2b3e84a4e64701d0613cbfaaa3054b401bd2dbcfe92d8a2beac692b7254` | Planned `crates/tky-unkernel-bridge` dependency |

## Tsukuyomi Repository & Bootstrap Anchors

| Ref / Tag | Exact Commit SHA | Role |
| --- | --- | --- |
| `main` (`HEAD`) | `a37251fce709ab9ede8f1a24d79e0dfebd8bafb2` | Self-hosted `.tky` compiler, immutable-default & `Mutable*` collections, C11/Cranelift/Wasm backends, `tky-runtime`, `tky-cranelift-bridge`, `tky-ibex-bridge` |
| `stage0-rust-bootstrap` | `7e8522f9dcee45c4beb13265a7ed5d3b20a11cd3` | Frozen final Rust Stage 0 bootstrap compiler prior to Stage 2 self-hosting cutover |
| `stage2-selfhost-cutover` | `558b8b520f87bbbb11145e7ad5ac245514b079bb` | First 100% self-hosted `.tky` compiler (Stage 0 Rust compiler crates removed) |
| Collection bridge | `03dc2d470e061dacec483566bf6817883e9854aa` | Transitional commit adding immutable `Array`/`Map k v`/`Set` (Perceus `rc == 1` COW) and `Mutable*` while keeping legacy types for bootstrap |

## Nixpkgs Pin (`flake.lock`)

| Input | Branch | Last Modified | Exact Commit SHA | `narHash` |
| --- | --- | --- | --- | --- |
| `nixpkgs` | `nixos-26.05` | `2026-12-18` | `048a61b1bf7f1d58f3103da0f7f4b2da8e5c261c` | `sha256-pv6XUMHcBT2kuCpkmNAsArwMfWVDijc7woXOC/LqjFI=` |

## Local Toolchains Observed (`2026-12-20`)

| Tool | Exact Version Output | Notes |
| --- | --- | --- |
| `ghc` | `The Glorious Glasgow Haskell Compilation System, version 9.10.3` | Supplied via `nix develop` |
| `rustc` | `1.97.1 (8bab26f4f 2026-07-14)` | Host toolchain |
| `cargo` | `1.97.1 (c980f4866 2026-06-30)` | Host toolchain |
| `moon` | `0.1.20261012 (748b63c 2026-10-12)` | Feature flags: `rr_moon_mod,rr_moon_pkg` |
| `moonc` | `v0.10.15+943464bfa (2026-10-12)` | MoonBit compiler |
| `moonrun` | `0.1.20261012 (748b63c 2026-10-12)` | MoonBit Wasm runner |
| `node` | `v26.15.1` | Host binary used for **all** JS/Wasm targets (devShell also ships `nodejs` `v24.22.3` and `just` `1.51.0`) |
| `bun` | `1.5.0` | Package manager / lockfile (`bun.lock`) and optional JS runtime target |
| `clang` | `Apple clang version 21.0.0 (clang-2100.1.1.101)` | Host C11 compiler & linker for Tsukuyomi C backend and `libtky_rt.a` |
| `nix` | `nix (Determinate Nix 3.16.0) 2.33.3` | Flake devShell & reproducibility |

## NPM Benchmark Dependencies (`package.json`)

| Package | Version |
| --- | --- |
| `effect` | `4.1.5` |
| `typescript` | `6.0.3` |
