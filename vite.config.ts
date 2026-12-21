import { generateIgnorePatterns } from '@totto2727/gitignore-patterns'
import preset from '@totto2727/oxlint/preset'
import { defineConfig } from 'vite-plus'

const generatedIgnorePatterns = await generateIgnorePatterns(new URL('.', import.meta.url))
const ignorePatterns = [
  ...generatedIgnorePatterns,
  '**/_build/**',
  '**/target/**',
  '**/dist/**',
  'result',
  'result/**',
  'result-*',
  'node_modules/**',
  'compiler_bench/workspaces/**',
  'compiler_bench/workspaces_large/**',
  'compiler_bench/_generated/**',
]

export default defineConfig({
  fmt: {
    arrowParens: 'always',
    experimentalSortImports: {
      ignoreCase: true,
      newlinesBetween: true,
      order: 'asc',
    },
    experimentalSortPackageJson: true,
    ignorePatterns,
    jsxSingleQuote: true,
    printWidth: 120,
    proseWrap: 'preserve',
    semi: false,
    singleQuote: true,
  },
  lint: {
    ...preset,
    env: { node: true },
    ignorePatterns,
    options: { ...preset.options, typeAware: true, typeCheck: true },
  },
  run: {
    tasks: {
      bench: {
        cache: false,
        command: 'node scripts/run-benchmarks.ts --iterations 5 --warmup 1 --rebuild',
        dependsOn: ['build'],
      },
      build: {
        command: '',
        dependsOn: ['build:ts', 'build:rust', 'build:go', 'build:moon', 'build:haskell'],
      },
      charts: {
        cache: false,
        command: 'node scripts/charts.ts',
      },
      'build:go': {
        cache: false,
        command: globalThis.String
          .raw`sh -c 'mkdir -p go/_build && if command -v go >/dev/null 2>&1; then (cd go && go build -trimpath -ldflags="-s -w" -o _build/bench .); elif command -v nix >/dev/null 2>&1; then nix develop .#ci --command sh -c "cd go && go build -trimpath -ldflags=\"-s -w\" -o _build/bench ."; else echo "skip build:go (go/nix not found)"; fi'`,
        dependsOn: ['check:go'],
      },
      'build:haskell': {
        cache: false,
        command:
          'sh -c \'mkdir -p haskell/_build && if command -v ghc >/dev/null 2>&1; then ghc -O2 -Wall -Werror -threaded -rtsopts -outputdir haskell/_build -o haskell/_build/bench haskell/Main.hs; elif command -v nix >/dev/null 2>&1; then nix develop .#ci --command ghc -O2 -Wall -Werror -threaded -rtsopts -outputdir haskell/_build -o haskell/_build/bench haskell/Main.hs; else echo "skip build:haskell (ghc/nix not found)"; fi\'',
        dependsOn: ['check:haskell'],
      },
      'build:moon': {
        cache: false,
        command:
          'sh -c \'if command -v moon >/dev/null 2>&1; then (cd moonbit && moon build --release --target native && moon build --release --target wasm && moon build --release --target wasm-gc && moon build --release --target js); else echo "skip build:moon (moon not found)"; fi\'',
        dependsOn: ['check:moon'],
      },
      'build:rust': {
        cache: false,
        command: 'cargo build --release --manifest-path rust/Cargo.toml',
        dependsOn: ['check:rust'],
      },
      'build:ts': {
        cache: {
          input: ['typescript/tsconfig.json', 'typescript/src/**', 'package.json', 'pnpm-lock.yaml'],
          output: ['typescript/dist/**'],
        },
        command: 'tsc -p typescript/tsconfig.json',
        dependsOn: ['check:js'],
      },
      check: {
        command: '',
        dependsOn: ['check:js', 'check:nix', 'check:rust', 'check:go', 'check:moon', 'check:haskell'],
      },
      'check:go': {
        cache: false,
        command:
          'sh -c \'if command -v go >/dev/null 2>&1; then test -z "$(gofmt -l go)" && (cd go && go vet ./...); elif command -v nix >/dev/null 2>&1; then test -z "$(nix develop .#ci --command gofmt -l go)" && nix develop .#ci --command sh -c "cd go && go vet ./..."; else echo "skip check:go (go/nix not found)"; fi\'',
      },
      'check:haskell': {
        cache: false,
        command:
          'sh -c \'if command -v ghc >/dev/null 2>&1; then ghc -Wall -Werror -fno-code haskell/Main.hs; elif command -v nix >/dev/null 2>&1; then nix develop .#ci --command ghc -Wall -Werror -fno-code haskell/Main.hs; else echo "skip check:haskell (ghc/nix not found)"; fi\'',
      },
      'check:js': {
        command: 'vp check',
      },
      'check:moon': {
        cache: false,
        command:
          'sh -c \'if command -v moon >/dev/null 2>&1; then (cd moonbit && moon check); else echo "skip check:moon (moon not found)"; fi\'',
      },
      'check:nix': {
        cache: {
          input: ['flake.nix'],
        },
        command: 'nixfmt --check flake.nix',
      },
      'check:rust': {
        cache: false,
        command:
          'cargo fmt --manifest-path rust/Cargo.toml --check && cargo clippy --manifest-path rust/Cargo.toml --all-targets -- -D warnings',
      },
      ci: {
        command: '',
        dependsOn: ['check', 'build', 'test'],
      },
      fix: {
        command: '',
        dependsOn: ['fix:js', 'fix:nix', 'fix:rust', 'fix:go'],
      },
      'fix:go': {
        command:
          "sh -c 'if command -v gofmt >/dev/null 2>&1; then gofmt -w go; elif command -v nix >/dev/null 2>&1; then nix develop .#ci --command gofmt -w go; fi'",
      },
      'fix:js': {
        command: 'vp check --fix',
      },
      'fix:nix': {
        command: 'nixfmt flake.nix',
      },
      'fix:rust': {
        command: 'cargo fmt --manifest-path rust/Cargo.toml',
      },
      test: {
        cache: false,
        command: 'node scripts/run-benchmarks.ts --iterations 1 --skip-compiler --no-write',
        dependsOn: ['build'],
      },
    },
  },
})
