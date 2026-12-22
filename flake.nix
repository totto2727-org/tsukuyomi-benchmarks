{
  description = "Reproducible benchmark suite and compatibility matrix for Tsukuyomi, Rust, Go, Haskell, MoonBit, and TypeScript";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.05";
  };

  outputs =
    { self, nixpkgs }:
    let
      systems = [
        "aarch64-darwin"
        "aarch64-linux"
        "x86_64-linux"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f (import nixpkgs { inherit system; }));
    in
    {
      devShells = forAllSystems (pkgs: rec {
        default = pkgs.mkShell {
          packages = [
            pkgs.ghc
            pkgs.go
            pkgs.just
            pkgs.git
            pkgs.nixfmt
          ];
          shellHook = ''
            if [ -t 0 ] && [ -t 1 ] && command -v vp >/dev/null 2>&1; then
              vp config --hooks --no-agent
            fi
          '';
        };
        regex = pkgs.mkShell {
          packages = [
            pkgs.pkg-config
            pkgs.re2
          ];
        };
        ci = default.overrideAttrs (_: {
          shellHook = "";
        });
      });
    };
}
