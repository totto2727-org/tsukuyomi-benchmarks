# References & Pinned Revisions

Recorded on `2026-12-21`.

> **Wave 1–2 stdlib coverage update (`2026-12-31`)**: The 50-workload catalog and exhaustive `toolchain/std/*` coverage matrix in [COMPARISONS.md](./COMPARISONS.md) are pinned against `tsukuyomi-lang` `origin/main` (`4275e579`, `tky 0.3.0`). Per-workload Rust crate and Go module versions are locked directly inside each suite's `Cargo.lock` and `go.sum` files and summarized in [COMPARISONS.md](./COMPARISONS.md).

Every external repository, package version, checksum, internal Tsukuyomi bootstrap anchor, Nixpkgs revision, and local toolchain observed for this benchmark suite is pinned here.
For the canonical 514-entry ecosystem matrix and full upstream SHA list, see [COMPATIBILITY.md](./COMPATIBILITY.md) and `docs/REFERENCES.md` in `totto2727-org/tsukuyomi-lang`.

## External Repositories & Packages

| Repository / Package                                       | URL                                                 | Ref / Version                                                              | Exact Commit SHA / Checksum                                                | Role in Benchmarks & Compatibility                                                                  |
| ---------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `anomalyco/blood`                                          | https://github.com/anomalyco/blood                  | tag `v0.0.28` (`2026-12-30`)                                               | `c3b7430d145ebedb7248e0b92a86780d14c8c211`                                 | Blood compiler toolchain (`suite-compile`/`core`/`mono`/`parallel`/`std`)                           |
| `longbridge/nsh`                                           | https://github.com/longbridge/nsh                   | tag `v0.6.0` (`nsh-core`/`nsh-engine`/`nsh-testing =0.6.0`)                | `554163758e30d2f62f814096a6327937dcb4fe49`                                 | Suite 1 Pokédex UI benchmark baseline (`pokedex_bench/nsh_app`)                                     |
| `hyperium/hyper` / `seanmonstar/reqwest` / `rustls/rustls` | https://crates.io/crates/hyper                      | `hyper 1.13.1`, `reqwest 0.12.28`, `rustls 0.23.49`, `tokio-rustls 0.26.6` | locked in `http_bench/rust_http/Cargo.lock`                                | Suite 2A/2B HTTP server/client & Suite 3A Rust real-world compile baseline                          |
| `Effect-TS/effect`                                         | https://github.com/Effect-TS/effect                 | tag `effect@4.1.5`                                                         | `e3aca1f1484e623cee09b7f3fa18d6ff5d66c0e8`                                 | TypeScript benchmark dependency (`package.json`), Wasm JSPI wrapper target, compatibility reference |
| `Effect-TS/effect`                                         | https://github.com/Effect-TS/effect                 | `main` (2026-12-20)                                                        | `53597b351b6677a2a6e8f7b84cfebd960aaafe11`                                 | Design-time upstream reference check                                                                |
| `Effect-TS/effect-smol`                                    | https://github.com/Effect-TS/effect-smol            | `main` (2026-12-20)                                                        | `3a1128c7684e04d34d9f541f77adaac38a513056`                                 | Design-time upstream reference check                                                                |
| `moonbitlang/core`                                         | https://github.com/moonbitlang/core                 | `main` (2026-12-20)                                                        | `8b563c62242c4355d387a5471dd5adb74ddabc2e`                                 | MoonBit package model, collection, and stdlib compatibility reference                               |
| `expo/ibex`                                                | https://github.com/expo/ibex                        | embedded snapshot                                                          | `df84f720a958faaaaff78c425be40b92bf6266e7`                                 | Tsukuyomi `crates/tky-ibex-bridge` (`foreign ts` VM, zero-copy `IBSL v1` `Slab`, CapSec)            |
| `golang/go`                                                | https://github.com/golang/go                        | reference pin                                                              | `203c30e5a71d9c7be4c271af79364a1120c6c541`                                 | Go benchmark target upstream reference (`go/`)                                                      |
| `totto2727-org/e2e` (Caseyard)                             | https://github.com/totto2727-org/e2e                | PR #31 (`unkernel-rs` + `.ukram`)                                          | `6a7f908dd70b9214aa0484724062c8ceec60d06b`                                 | Planned `std/caseyard`, `std/caseyard_unkernel`, `std/expect` design                                |
| `totto2727-org/e2e` (Caseyard)                             | https://github.com/totto2727-org/e2e                | `main` (2026-12-20)                                                        | `43e2846302be924c31c66237eb4c5edd909308fc`                                 | Baseline reference check for Caseyard and multi-language `vp` / `flake.nix` conventions             |
| `totto2727-org/oxlint`                                     | https://github.com/totto2727-org/oxlint             | `main` (`@totto2727/oxlint@0.14.0`)                                        | `2175605dc51ff8245ef376d0d083d2fd2697f21b`                                 | Shared `@totto2727/oxlint/preset` lint policy                                                       |
| `totto2727-org/gitignore-patterns`                         | https://github.com/totto2727-org/gitignore-patterns | `main` (`@totto2727/gitignore-patterns@0.1.0`)                             | `e1691bb4975abc3e6ca8fa10b22675ff5c0466a4`                                 | Gitignore-to-Vite+ `ignorePatterns` generator                                                       |
| `totto2727-org/infra`                                      | https://github.com/totto2727-org/infra              | `main` (PR #70, 2026-12-20)                                                | `a0d5659302d1076b780df7d6c911b0887795ec63`                                 | Registers `tsukuyomi-benchmarks` with required status checks `check` and `verify`                   |
| `totto2727-org/monorepo`                                   | https://github.com/totto2727-org/monorepo           | `main` (2026-12-20)                                                        | `861558b6b4e6d636e67ad5c8827c7bf5f6fd3afe`                                 | Shared `setup-nix`, `setup-typescript`, `setup-rust`, and `setup-moonbit` GitHub Actions            |
| `totto2727-org/unkernel-nixos`                             | https://github.com/totto2727-org/unkernel-nixos     | tag `v0.2.1`                                                               | `a42037596628c8487d413bf12d46b7b68cbb2034`                                 | Default `nixos-kw-init-slim` EROFS guest image for Caseyard backend                                 |
| `totto2727-org/unkernel-nixos`                             | https://github.com/totto2727-org/unkernel-nixos     | `main` (2026-12-20)                                                        | `9eb1031eaa63d7d0f6f1a941aa6dd38fe99af7f6`                                 | Design-time upstream reference check                                                                |
| `totto2727-org/oxlint-docs`                                | https://github.com/totto2727-org/oxlint-docs        | `main` (2026-12-20)                                                        | `8a6a3e61bc55306d975ca5c793a9629c62a12fb5`                                 | Alchemy + Effect Cloudflare Worker pattern for versioned `tky.wasm` distribution                    |
| `unkernel-rs` (crates.io)                                  | https://crates.io/crates/unkernel-rs                | `0.12.0`                                                                   | SHA-256 `4b8ff2b3e84a4e64701d0613cbfaaa3054b401bd2dbcfe92d8a2beac692b7254` | Planned `crates/tky-unkernel-bridge` dependency                                                     |

## Tsukuyomi Repository & Bootstrap Anchors

| Ref / Tag                 | Exact Commit SHA                           | Role                                                                                                                                                                                                                                                                       |
| ------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main` (`HEAD`)           | `f73442b1f3c50aab10cb060ba71ca17426f8af44` | Self-hosted `tky 0.2.0` compiler + `crates/tky-tls-bridge` (`rustls` + HTTP/2 client & `LoopbackHttpServerLayer`), one-shot continuation & `--release` `TKY_RT_STATS=0`, `w1_pure_cpu` / Wasm DCE / sync `Effect.sync` JSPI bypass, and isolated-VM defensive QA hardening |
| `stage0-rust-bootstrap`   | `7e8522f9dcee45c4beb13265a7ed5d3b20a11cd3` | Frozen final Rust Stage 0 bootstrap compiler prior to Stage 2 self-hosting cutover                                                                                                                                                                                         |
| `stage2-selfhost-cutover` | `558b8b520f87bbbb11145e7ad5ac245514b079bb` | First 100% self-hosted `.tky` compiler (Stage 0 Rust compiler crates removed)                                                                                                                                                                                              |
| Collection bridge         | `03dc2d470e061dacec483566bf6817883e9854aa` | Transitional commit adding immutable `Array`/`Map k v`/`Set` (Perceus `rc == 1` COW) and `Mutable*` while keeping legacy types for bootstrap                                                                                                                               |

## Nixpkgs Pin (`flake.lock`)

| Input     | Branch        | Last Modified | Exact Commit SHA                           | `narHash`                                             |
| --------- | ------------- | ------------- | ------------------------------------------ | ----------------------------------------------------- |
| `nixpkgs` | `nixos-26.05` | `2026-12-18`  | `048a61b1bf7f1d58f3103da0f7f4b2da8e5c261c` | `sha256-pv6XUMHcBT2kuCpkmNAsArwMfWVDijc7woXOC/LqjFI=` |

## Local Toolchains Observed (`2026-12-21`)

| Tool       | Exact Version Output                                              | Notes                                                                         |
| ---------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `vp`       | `vp v1.4.0` (`vite-plus v1.11.1`)                                 | Unified formatter, linter, type-check, and task runner                        |
| `pnpm`     | `12.30.1`                                                         | Package manager and lockfile (`pnpm-lock.yaml`)                               |
| `node`     | `v26.15.1`                                                        | Managed by Vite+; used for all JS/Wasm targets (not shadowed by Nix devShell) |
| `go`       | `go version go1.26.10 darwin/arm64`                               | Supplied via `nix develop .#ci` (`pkgs.go`)                                   |
| `ghc`      | `The Glorious Glasgow Haskell Compilation System, version 9.10.3` | Supplied via `nix develop .#ci` (`pkgs.ghc`)                                  |
| `nixfmt`   | `1.5.0`                                                           | Supplied via `nix develop .#ci` (`pkgs.nixfmt`)                               |
| `rustc`    | `1.97.1 (8bab26f4f 2026-07-14)`                                   | Host toolchain                                                                |
| `cargo`    | `1.97.1 (c980f4866 2026-06-30)`                                   | Host toolchain                                                                |
| `moon`     | `0.1.20261012 (748b63c 2026-10-12)`                               | Feature flags: `rr_moon_mod,rr_moon_pkg`                                      |
| `moonc`    | `v0.10.15+943464bfa (2026-10-12)`                                 | MoonBit compiler                                                              |
| `moonrun`  | `0.1.20261012 (748b63c 2026-10-12)`                               | MoonBit Wasm runner                                                           |
| `tky`      | `tky 0.2.0`                                                       | Self-hosted Tsukuyomi compiler CLI (`_build/bin/tky`, `_build/wasm/tky.wasm`) |
| `wasm-opt` | `wasm-opt version 129`                                            | Binaryen 129 from Nix store; passed via `PATH` and `TKY_WASM_OPT`             |
| `clang`    | `Apple clang version 21.0.0 (clang-2100.1.1.101)`                 | Host C11 compiler & linker for Tsukuyomi C backend and `libtky_rt.a`          |
| `nix`      | `nix (Determinate Nix 3.16.0) 2.33.3`                             | Flake devShells (`default` and `ci`) & reproducibility                        |

## NPM Dependencies (`package.json`)

| Package                         | Version              | Role                                              |
| ------------------------------- | -------------------- | ------------------------------------------------- |
| `@effect/platform-node`         | `4.1.5`              | Node platform services for TypeScript CLI scripts |
| `effect`                        | `4.1.5`              | TypeScript benchmark dependency & CLI runtime     |
| `typescript`                    | `6.0.3`              | Benchmark compiler & type checker                 |
| `vite-plus`                     | `^1.11.1` (`1.11.1`) | Unified toolchain and task runner                 |
| `@totto2727/oxlint`             | `^0.14.0` (`0.14.0`) | Shared lint preset                                |
| `@totto2727/gitignore-patterns` | `^0.1.0` (`0.1.0`)   | Gitignore snapshot helper for `vite.config.ts`    |
| `@tsconfig/node-ts`             | `^23.6.5`            | Base TypeScript config                            |
| `@tsconfig/strictest`           | `^2.0.9`             | Strict TypeScript config                          |
| `@types/node`                   | `^26.6.12`           | Node type declarations                            |
