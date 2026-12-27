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
  'suites/suite-compile/dag/workspaces/**',
  'suites/suite-compile/dag/workspaces_large/**',
  'suites/suite-compile/dag/_generated/**',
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
        command: 'node scripts/run-benchmarks.ts --iterations 5 --warmup 1',
      },
      'bench:compare': {
        cache: false,
        command: 'node scripts/compare-runs.ts',
      },
      'bench:dry': {
        cache: false,
        command: 'node scripts/run-benchmarks.ts --dry-run',
      },
      'bench:run': {
        cache: false,
        command: 'node scripts/run-pipeline.ts',
      },
      check: {
        command: '',
        dependsOn: ['check:js', 'check:nix', 'test:unit'],
      },
      'check:js': {
        command: 'vp check',
      },
      'check:nix': {
        cache: {
          input: ['flake.nix'],
        },
        command: 'nixfmt --check flake.nix',
      },
      ci: {
        command: '',
        dependsOn: ['check'],
      },
      'test:unit': {
        cache: false,
        command:
          'node --test scripts/test-triage.ts scripts/test-manifest.ts scripts/test-pipeline.ts scripts/test-compare.ts',
      },
    },
  },
})
