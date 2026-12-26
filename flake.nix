{
  description = "Reproducible release-only Native and Wasm benchmark suite for Tsukuyomi vs Blood, Rust, and NSH";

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
            pkgs.brotli
            pkgs.git
            pkgs.gzip
            pkgs.jq
            pkgs.just
            pkgs.nixfmt
            pkgs.time
          ];
          shellHook = ''
            if [ -t 0 ] && [ -t 1 ] && command -v vp >/dev/null 2>&1; then
              vp config --hooks --no-agent
            fi
          '';
        };
        ci = default.overrideAttrs (_: {
          shellHook = "";
        });
      });
    };
}
