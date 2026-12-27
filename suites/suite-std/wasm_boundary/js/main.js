const MOD = 1_000_000_000_039
const HEADER_SIZE = 96
const ITERS = 200_000
const MUL_HASH = 131
const BYTE_T = 84
const BYTE_K = 75
const BYTE_A = 65
const BYTE_R = 82
const OFF_VER = 4
const OFF_KIND = 8
const OFF_DECLS = 12
const OFF_START = 16
const OFF_FLAGS = 20
const OFF_END = 24
const IDX_2 = 2
const IDX_3 = 3
const DECL_COUNT = 42

/**
 * Construct a 96-byte TKAR arena header fixture.
 *
 * @returns {{ buf: Uint8Array; view: DataView }} Byte buffer and little-endian DataView.
 */
const makeArena = () => {
  const buf = new Uint8Array(HEADER_SIZE)
  const view = new DataView(buf.buffer)
  buf[0] = BYTE_T
  buf[1] = BYTE_K
  buf[IDX_2] = BYTE_A
  buf[IDX_3] = BYTE_R
  view.setUint32(OFF_VER, 1, true)
  view.setUint32(OFF_KIND, 1, true)
  view.setUint32(OFF_DECLS, DECL_COUNT, true)
  view.setUint32(OFF_START, HEADER_SIZE, true)
  view.setUint32(OFF_FLAGS, 0, true)
  view.setUint32(OFF_END, HEADER_SIZE, true)
  return { buf, view }
}

/**
 * Validate the 96-byte TKAR arena header layout.
 *
 * @param {Uint8Array} buf - Arena bytes.
 * @param {DataView} view - Little-endian view over `buf`.
 * @returns {boolean} True when header invariants hold.
 */
const arenaValid = (buf, view) => {
  if (buf.length < HEADER_SIZE) {
    return false
  }
  if (buf[0] !== BYTE_T || buf[1] !== BYTE_K || buf[IDX_2] !== BYTE_A || buf[IDX_3] !== BYTE_R) {
    return false
  }
  const ver = view.getUint32(OFF_VER, true)
  const off1 = view.getUint32(OFF_START, true)
  const off2 = view.getUint32(OFF_END, true)
  return ver === 1 && off1 >= HEADER_SIZE && off1 <= buf.length && off2 >= off1 && off2 <= buf.length
}

const runArenaBench = () => {
  const { buf, view } = makeArena()
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator in benchmark loop.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Tight arena header validation benchmark loop.
  for (let idx = 0; idx < ITERS; idx += 1) {
    const ok = arenaValid(buf, view) ? 1 : 0
    const decls = view.getUint32(OFF_DECLS, true)
    acc = (acc * MUL_HASH + ok + decls) % MOD
  }
  return acc
}

export const checksum = runArenaBench()
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`wasm_boundary_arena=${checksum}`)
