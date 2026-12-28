export interface TkyBuildArgsOptions {
  target: 'native' | 'wasm-jspi' | 'wasm-cm'
  outputPath: string
  projectDir: string
  noCache?: boolean | undefined
  buildStats?: boolean | undefined
}

// Centralized Tsukuyomi 24-command CLI hierarchy (Item 460) and release build flags (LLVM 23 backend).
export const TKY_CLI_CONFIG = {
  layout: 'hierarchical-24',
  defaultReleaseThinLto: true,
  commands: {
    build: ['build'],
    run: ['run'],
    check: ['check'],
    prove: ['prove'],
    test: ['test'],
    fmtCheck: ['fmt', '--check'],
    emitLlvm: ['lang', 'llvm', 'emit'],
    appBuild: ['app', 'build'],
    docBuild: ['doc', 'build'],
    cfBuild: ['platform', 'cf', 'build'],
  },
}

export const buildTkyCommandArgs = (opts: TkyBuildArgsOptions): string[] => {
  const args = [...TKY_CLI_CONFIG.commands.build, '--release']
  if (opts.noCache === true) {
    args.push('--no-cache')
  }
  if (opts.target === 'wasm-jspi') {
    args.push('--target', 'wasm-jspi', '--emit-js')
  } else if (opts.target === 'wasm-cm') {
    args.push('--target', 'wasm-cm')
  }
  if (opts.buildStats === true) {
    args.push('--build-stats')
  }
  args.push('-o', opts.outputPath, opts.projectDir)
  return args
}

export const buildTkyDevCommandArgs = (opts: Omit<TkyBuildArgsOptions, 'target'>): string[] => {
  const args = [...TKY_CLI_CONFIG.commands.build]
  if (opts.noCache === true) {
    args.push('--no-cache')
  }
  if (opts.buildStats === true) {
    args.push('--build-stats')
  }
  args.push('-o', opts.outputPath, opts.projectDir)
  return args
}

export const buildTkyFmtCheckArgs = (projectDir: string): string[] => [...TKY_CLI_CONFIG.commands.fmtCheck, projectDir]

export const buildTkyCheckArgs = (projectDir: string): string[] => [...TKY_CLI_CONFIG.commands.check, projectDir]

export const buildTkyTestArgs = (projectDir: string): string[] => [...TKY_CLI_CONFIG.commands.test, projectDir]

export const buildTkyProveArgs = (projectDir: string): string[] => [
  ...TKY_CLI_CONFIG.commands.prove,
  '--check-sync',
  projectDir,
]
