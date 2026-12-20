// oxlint-disable-next-line rules/no-node-imports -- Lightweight MoonBit Wasm runner avoids loading Effect runtime to keep startup measurements fair.
import { readFile } from 'node:fs/promises'

interface MoonBitWasmExports {
  _start?: () => void
  run_w1?: () => bigint | number
  run_w2?: () => bigint | number
  run_w3?: () => bigint | number
  run_w4?: () => bigint | number
}

const WASM_PATH_ARG_INDEX = 2
const MODE_ARG_INDEX = 3

const wasmPath = process.argv[WASM_PATH_ARG_INDEX] ?? ''
// oxlint-disable-next-line rules/force-string-empty -- Lightweight MoonBit runner omits Effect String to keep startup timing fair.
if (wasmPath === '') {
  // oxlint-disable-next-line rules/require-tagged-error -- Lightweight MoonBit runner omits Effect runtime for fair startup timing.
  throw new Error('Usage: node moonbit/run-wasm.ts <wasmPath> [w1|w2|w3|w4|all]')
}
const mode = process.argv[MODE_ARG_INDEX] ?? 'all'

const bytes = await readFile(wasmPath)
const { instance } = await WebAssembly.instantiate(bytes, {
  spectest: {
    print_char: () => {
      // Ignore MoonBit stdout character output during checksum capture.
    },
  },
})

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Compiled MoonBit Wasm module defines the exported benchmark functions.
const wasmExports = instance.exports as unknown as MoonBitWasmExports
// oxlint-disable-next-line eslint/no-underscore-dangle -- WebAssembly runtime entrypoint is named _start.
const startFn = wasmExports._start
// oxlint-disable-next-line rules/force-predicate -- Lightweight MoonBit runner omits Effect Predicate to keep startup timing fair.
if (typeof startFn === 'function') {
  startFn()
}

const workloads: Record<string, [string, (() => bigint | number) | undefined]> = {
  w1: ['w1_pure_cpu', wasmExports.run_w1],
  w2: ['w2_adt_memory', wasmExports.run_w2],
  w3: ['w3_buffer_scan', wasmExports.run_w3],
  w4: ['w4_effect_concurrency', wasmExports.run_w4],
}

const runOne = (key: string): void => {
  const entry = Object.hasOwn(workloads, key) ? workloads[key] : undefined
  if (!entry) {
    // oxlint-disable-next-line rules/require-tagged-error -- Lightweight MoonBit runner omits Effect runtime for fair startup timing.
    throw new Error(`unknown workload: ${key}`)
  }
  const [name, runFn] = entry
  if (!runFn) {
    // oxlint-disable-next-line rules/require-tagged-error -- Lightweight MoonBit runner omits Effect runtime for fair startup timing.
    throw new Error(`missing export for workload: ${key}`)
  }
  const value = runFn()
  // oxlint-disable-next-line no-console -- Lightweight runner writes checksum output to stdout.
  console.log(`${name}=${value.toString()}`)
}

if (mode === 'all') {
  Object.keys(workloads).forEach((key) => {
    runOne(key)
  })
} else {
  runOne(mode)
}
