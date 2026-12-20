interface MoonBitJsExports {
  run_w1_str: () => string
  run_w2_str: () => string
  run_w3_str: () => string
  run_w4_str: () => string
}

const MODE_ARG_INDEX = 2
const EXPORT_PATH = './_build/js/release/build/cmd/exports/exports.js'

export const mode = process.argv[MODE_ARG_INDEX] ?? 'all'
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Generated gitignored MoonBit ESM module has no checked-in declaration.
const exportsModule = (await import(EXPORT_PATH)) as MoonBitJsExports

const workloads: Record<string, [string, () => string]> = {
  w1: ['w1_pure_cpu', exportsModule.run_w1_str],
  w2: ['w2_adt_memory', exportsModule.run_w2_str],
  w3: ['w3_buffer_scan', exportsModule.run_w3_str],
  w4: ['w4_effect_concurrency', exportsModule.run_w4_str],
}

const runOne = (key: string): void => {
  const entry = Object.hasOwn(workloads, key) ? workloads[key] : undefined
  if (!entry) {
    // oxlint-disable-next-line rules/require-tagged-error -- Lightweight MoonBit runner omits Effect runtime for fair startup timing.
    throw new Error(`unknown workload: ${key}`)
  }
  const [name, runFn] = entry
  // oxlint-disable-next-line no-console -- Lightweight runner writes checksum output to stdout.
  console.log(`${name}=${runFn()}`)
}

if (mode === 'all') {
  Object.keys(workloads).forEach((key) => {
    runOne(key)
  })
} else {
  runOne(mode)
}
