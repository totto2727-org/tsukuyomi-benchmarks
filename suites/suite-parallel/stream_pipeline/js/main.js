// oxlint-disable-next-line rules/no-node-imports -- Standalone Node benchmark uses built-in stream backpressure.
import { once } from 'node:events'
// oxlint-disable-next-line rules/no-node-imports -- Standalone Node benchmark uses built-in Readable/PassThrough streams.
import { PassThrough, Readable } from 'node:stream'

const MOD = 1_000_000_000_039n
const PRIME = 1_000_003n

/**
 * Deterministic work kernel matching Tsukuyomi, Rust, and Go peers.
 *
 * @param {number} n
 * @param {bigint} seed
 * @returns {bigint}
 */
const fibWork = (n, seed) => {
  // oxlint-disable-next-line rules/no-let -- Hot loop accumulator.
  let acc = seed
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Deterministic work loop.
  for (let i = 0; i < n; i += 1) {
    acc = (acc * 131n + BigInt(i * 7 + 17)) % MOD
  }
  return acc
}

/**
 * Build deterministic pattern array.
 *
 * @param {number} n
 * @param {bigint} mul
 * @param {bigint} add
 * @returns {bigint[]}
 */
const makePattern = (n, mul, add) =>
  Array.from({ length: n }, (_, i) => (BigInt(i) * mul + add) % PRIME)

const benchStage1a = async () => {
  const a = makePattern(40_000, 37n, 13n)
  const b = makePattern(10_000, 53n, 29n)

  // oxlint-disable-next-line rules/no-let -- Running scan state for mapAccum parity.
  let st = 0n
  const sa = Readable.from(a)
    .map((x) => (x * 7n + 11n) % PRIME)
    .filter((x) => x % 3n !== 0n)
    .flatMap((x) => {
      st = (st + x) % PRIME
      const y = (x + st) % PRIME
      return [y, (y * 3n + 5n) % PRIME]
    })

  const sb = Readable.from(b)
    .map((x) => (x * 5n + 19n) % PRIME)
    .filter((x) => x % 2n === 1n)

  async function* concatStreams() {
    for await (const v of sa) {
      yield v
    }
    for await (const v of sb) {
      yield v
    }
  }

  return Readable.from(concatStreams())
    .take(50_000)
    .reduce((acc, x) => (acc * 131n + x + 17n) % MOD, 0n)
}

const benchStage1b = async () => {
  const l = makePattern(8_000, 19n, 3n)
  const r = makePattern(8_000, 23n, 7n)
  const merged = new PassThrough({ objectMode: true, highWaterMark: 64 })

  const pump = async (items) => {
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Ordered stream pump.
    for (let i = 0; i < items.length; i += 1) {
      if (!merged.write(items[i])) {
        await once(merged, 'drain')
      }
    }
  }

  const writer = Promise.all([pump(l), pump(r)]).then(() => {
    merged.end()
  })

  const sum = merged.reduce((acc, x) => (acc + ((x * 131n + 17n) % MOD)) % MOD, 0n)
  const [, total] = await Promise.all([writer, sum])
  return total
}

const benchStage2 = async () => {
  const src = makePattern(10_000, 41n, 17n)
  return Readable.from(src)
    .map(async (x) => fibWork(40, x), { concurrency: 8 })
    .filter((y) => y % 2n === 0n)
    .reduce((acc, y) => (acc * 131n + y + 17n) % MOD, 0n)
}

const benchStage3 = async () => {
  const q = new PassThrough({ objectMode: true, highWaterMark: 64 })
  const prod = (async () => {
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Bounded queue producer.
    for (let i = 0; i < 10_000; i += 1) {
      const v = (BigInt(i) * 29n + 11n) % PRIME
      if (!q.write(v)) {
        await once(q, 'drain')
      }
    }
    q.end()
  })()

  const cons = q
    .take(10_000)
    .map((x) => (x * 13n + 7n) % PRIME)
    .reduce((acc, x) => (acc * 131n + x + 17n) % MOD, 0n)

  const [, h] = await Promise.all([prod, cons])
  return h
}

const c1a = await benchStage1a()
const c1b = await benchStage1b()
const c2 = await benchStage2()
const c3 = await benchStage3()
export const checksum = (((c1a * 131n + c1b) % MOD * 131n + c2) % MOD * 131n + c3) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`stream_pipeline=${checksum.toString()}`)
