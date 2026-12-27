const MOD = 1_000_000_000_039
const REGEX_ITERS = 50_000
const GLOB_ITERS = 20_000
const WEIGHT_C1 = 1_000_003
const WEIGHT_C2 = 1009
const WEIGHT_C3 = 131
const WEIGHT_C4 = 31
const GLOB_SLASH_OFFSET = 2

/**
 * Escape a single regex metacharacter.
 *
 * @param {string} ch - Character to escape.
 * @returns {string} Escaped regex fragment.
 */
// oxlint-disable-next-line rules/prefer-global-this-string-raw -- Standalone benchmark imports no Effect String shadow.
const escapeRegexChar = (ch) => ch.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`)

/**
 * Compile a glob pattern supporting `**`, `*`, and `?` to a Unicode RegExp.
 *
 * @param {string} pattern - Glob pattern string.
 * @returns {RegExp} Anchored regular expression.
 */
const compileGlob = (pattern) => {
  // oxlint-disable-next-line rules/no-let -- Regex builder accumulator.
  let src = '^'
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Character scanner compiling glob syntax.
  for (let idx = 0; idx < pattern.length; idx += 1) {
    const ch = pattern[idx] ?? ''
    if (ch === '*') {
      if (pattern[idx + 1] === '*') {
        if (pattern[idx + GLOB_SLASH_OFFSET] === '/') {
          src += '(?:.*/)?'
          idx += GLOB_SLASH_OFFSET
        } else {
          src += '.*'
          idx += 1
        }
      } else {
        src += '[^/]*'
      }
    } else if (ch === '?') {
      src += '[^/]'
    } else {
      src += escapeRegexChar(ch)
    }
  }
  src += '$'
  return new RegExp(src, 'u')
}

/**
 * Count regex matches over hit/miss fixture strings.
 *
 * @param {RegExp} re - Compiled regular expression.
 * @param {[string, string]} pair - Matching and non-matching sample strings.
 * @param {number} count - Iteration count.
 * @returns {number} Total matches.
 */
const regexLoop = (re, pair, count) => {
  const [hit, miss] = pair
  // oxlint-disable-next-line rules/no-let -- Match counter accumulator in benchmark hot loop.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Tight regex benchmark loop.
  for (let idx = 0; idx < count; idx += 1) {
    if (re.test(hit)) {
      acc += 1
    }
    if (re.test(miss)) {
      acc += 1
    }
  }
  return acc
}

const re1 = /status=ready/u
const re2 = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/u
const re3 = /(?:GET|POST) \/api\/[a-z]+/u
const re4 = /東京.駅/u

const c1 = regexLoop(re1, ['worker=5 status=ready', 'worker=5 status=queued'], REGEX_ITERS)
const c2 = regexLoop(re2, ['2026-12-22', '2026/12/22'], REGEX_ITERS)
const c3 = regexLoop(re3, ['09:30 GET /api/orders', '09:30 GET /assets/icon'], REGEX_ITERS)
const c4 = regexLoop(re4, ['路線 東京東駅 到着', '路線 東京駅 到着'], REGEX_ITERS)
const globRe = compileGlob('src/**/*.tky')
const c5 = regexLoop(globRe, ['src/compiler/mir/lower.tky', 'src/compiler/mir/lower.rs'], GLOB_ITERS)

export const checksum = (c1 * WEIGHT_C1 + c2 * WEIGHT_C2 + c3 * WEIGHT_C3 + c4 * WEIGHT_C4 + c5) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`text_unicode_glob_regex=${checksum}`)
