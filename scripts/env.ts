// oxlint-disable-next-line rules/no-node-imports -- Host OS metadata is read for environment provenance.
import os from 'node:os'

// oxlint-disable-next-line node/no-process-env -- Benchmark CLI resolves host PATH, HOME, and TKY_ROOT from process.env.
export const readEnvVar = (key: string): string | undefined => process.env[key]

export const getHomeDir = (): string => readEnvVar('HOME') ?? os.homedir()
