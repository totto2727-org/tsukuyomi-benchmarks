{
  description = "Reproducible benchmark suite and compatibility matrix for Tsukuyomi, Rust, Haskell, MoonBit, and TypeScript";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.05";
    # tsukuyomi.url = "path:../tsukuyomi"; # TODO: wire once Tsukuyomi flake.nix (Item 274) lands
  };

  outputs = { self, nixpkgs }:
    let
      systems = [
        "aarch64-darwin"
        "aarch64-linux"
        "x86_64-linux"
      ];
      forAllSystems = f:
        nixpkgs.lib.genAttrs systems (system: f (import nixpkgs { inherit system; }));
    in
    {
      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.ghc
            pkgs.nodejs
            pkgs.just
            pkgs.git
          ];
        };
      });
    };
}
