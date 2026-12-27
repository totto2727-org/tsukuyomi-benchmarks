const MOD = 1_000_000_000_039
const PRIME_MOD = 1_000_003
const ITERS = 50_000
const MUL_HASH = 131
const BASE_MS = 1_766_707_200_000
const OFFSET_MS = 42_000
const UUID_STR_LEN = 36
const UUID_BYTES_LEN = 16
const DASH_CODE = 45
const DASH_1 = 8
const DASH_2 = 13
const DASH_3 = 18
const DASH_4 = 23
const FMT_DASH_1 = 4
const FMT_DASH_2 = 6
const FMT_DASH_3 = 8
const FMT_DASH_4 = 10
const CODE_0 = 48
const CODE_9 = 57
const CODE_A_LOWER = 97
const CODE_F_LOWER = 102
const CODE_A_UPPER = 65
const CODE_F_UPPER = 70
const HEX_TEN = 10
const HEX_RADIX = 16
const BYTE_STEP = 2
const INVALID_CODE = -1
const HEX_CHARS = '0123456789abcdef'
const EMPTY_BYTES = new Uint8Array(0)

/**
 * Decode an ASCII hex digit code point.
 *
 * @param {number} code - ASCII code point.
 * @returns {number} Nibble value or `-1` on invalid input.
 */
const hexNibble = (code) => {
  if (code >= CODE_0 && code <= CODE_9) {
    return code - CODE_0
  }
  if (code >= CODE_A_LOWER && code <= CODE_F_LOWER) {
    return code - CODE_A_LOWER + HEX_TEN
  }
  if (code >= CODE_A_UPPER && code <= CODE_F_UPPER) {
    return code - CODE_A_UPPER + HEX_TEN
  }
  return INVALID_CODE
}

/**
 * Check whether an index is a hyphen position in a canonical UUID string.
 *
 * @param {number} idx - Character index.
 * @returns {boolean} True when a hyphen belongs at `idx`.
 */
const isDashPos = (idx) => idx === DASH_1 || idx === DASH_2 || idx === DASH_3 || idx === DASH_4

/**
 * Parse a canonical hyphenated UUID into 16 bytes.
 *
 * @param {string} raw - UUID text.
 * @returns {Uint8Array} Parsed 16-byte buffer or empty buffer if invalid.
 */
const parseUuid = (raw) => {
  if (raw.length !== UUID_STR_LEN) {
    return EMPTY_BYTES
  }
  if (
    raw.codePointAt(DASH_1) !== DASH_CODE ||
    raw.codePointAt(DASH_2) !== DASH_CODE ||
    raw.codePointAt(DASH_3) !== DASH_CODE ||
    raw.codePointAt(DASH_4) !== DASH_CODE
  ) {
    return EMPTY_BYTES
  }
  const out = new Uint8Array(UUID_BYTES_LEN)
  // oxlint-disable-next-line rules/no-let -- Output byte cursor in UUID parser loop.
  let byteIdx = 0
  // oxlint-disable-next-line rules/no-let -- Input character cursor in UUID parser loop.
  let pos = 0
  while (pos < UUID_STR_LEN) {
    if (isDashPos(pos)) {
      pos += 1
    } else {
      const hi = hexNibble(raw.codePointAt(pos) ?? INVALID_CODE)
      const lo = hexNibble(raw.codePointAt(pos + 1) ?? INVALID_CODE)
      if (hi < 0 || lo < 0) {
        return EMPTY_BYTES
      }
      out[byteIdx] = hi * HEX_RADIX + lo
      byteIdx += 1
      pos += BYTE_STEP
    }
  }
  return out
}

/**
 * Format 16 UUID bytes into canonical lowercase hyphenated text.
 *
 * @param {Uint8Array} bytes - Raw 16-byte UUID buffer.
 * @returns {string} Canonical UUID string.
 */
const formatUuid = (bytes) => {
  // oxlint-disable-next-line rules/no-let -- Formatted UUID string accumulator.
  let out = ''
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop formatting 16 UUID bytes.
  for (let idx = 0; idx < UUID_BYTES_LEN; idx += 1) {
    if (idx === FMT_DASH_1 || idx === FMT_DASH_2 || idx === FMT_DASH_3 || idx === FMT_DASH_4) {
      out += '-'
    }
    const byte = bytes[idx] ?? 0
    const hi = Math.trunc(byte / HEX_RADIX)
    const lo = byte % HEX_RADIX
    out += (HEX_CHARS[hi] ?? '') + (HEX_CHARS[lo] ?? '')
  }
  return out
}

const rawUuid = '550e8400-e29b-41d4-a716-446655440000'
const rawUrl = 'https://example.com/api/v1/search?q=tsukuyomi lang&page=2'

// oxlint-disable-next-line rules/no-let -- Rolling hash accumulator in benchmark loop.
let part1 = 0
// oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop benchmarking UUID parse/format.
for (let idx = 0; idx < ITERS; idx += 1) {
  const parsed = parseUuid(rawUuid)
  const ok = parsed.length === UUID_BYTES_LEN ? formatUuid(parsed).length : 0
  part1 = (part1 * MUL_HASH + ok) % MOD
}

// oxlint-disable-next-line rules/no-let -- Rolling hash accumulator in benchmark loop.
let part2 = 0
// oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop benchmarking percent encoding (fixture matches RFC3986).
for (let idx = 0; idx < ITERS; idx += 1) {
  const enc = encodeURIComponent(rawUrl)
  part2 = (part2 * MUL_HASH + enc.length) % MOD
}

// oxlint-disable-next-line rules/no-let -- Rolling hash accumulator in benchmark loop.
let part3 = 0
// oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop benchmarking JS Date epoch millis.
for (let num = ITERS; num >= 1; num -= 1) {
  // oxlint-disable-next-line rules/no-js-date -- Benchmark intentionally measures built-in JS Date.
  const dtMs = new Date(BASE_MS + num + OFFSET_MS).getTime()
  part3 = (part3 * MUL_HASH + (dtMs % PRIME_MOD)) % MOD
}

export const checksum = (part1 + part2 + part3) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`value_parsers=${checksum}`)
