// oxlint-disable-next-line rules/no-node-imports -- Standalone Node benchmark reads CLI argv and exitCode.
import { once } from 'node:events'
// oxlint-disable-next-line rules/no-node-imports -- Standalone Node benchmark uses built-in stream backpressure.
import { PassThrough } from 'node:stream'
// oxlint-disable-next-line rules/no-node-imports -- Standalone Node benchmark reads CLI argv and exitCode.
import nodeProcess from 'node:process'

const MOD = 1_000_000_000_039n
const NUM_TOPICS = 4
const SUBS_PER_TOPIC = 4
const MSGS_PER_TOPIC = 2500
const QUEUE_CAP = 64
const ARG_MODE_INDEX = 2

/**
 * Combine an array of deterministic hashes in index order.
 *
 * @param {bigint[]} arr
 * @returns {bigint}
 */
const combineHashes = (arr) => {
  // oxlint-disable-next-line rules/no-let -- Rolling checksum accumulator.
  let acc = 0n
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Deterministic ordered fold.
  for (let i = 0; i < arr.length; i += 1) {
    acc = (acc * 131n + arr[i] + 17n) % MOD
  }
  return acc
}

/**
 * Run one bounded fan-out topic using Node built-in PassThrough streams with highWaterMark backpressure.
 *
 * @param {number} topicIdx
 * @param {number} msgCount
 * @returns {Promise<bigint>}
 */
const runTopicPubSub = async (topicIdx, msgCount) => {
  const subs = Array.from(
    { length: SUBS_PER_TOPIC },
    () => new PassThrough({ objectMode: true, highWaterMark: QUEUE_CAP }),
  )

  const consumerTasks = subs.map(async (sub, subIdx) => {
    // oxlint-disable-next-line rules/no-let -- Rolling subscriber checksum.
    let acc = BigInt(topicIdx + 1)
    const offset = BigInt((subIdx + 1) * 17)
    for await (const val of sub) {
      acc = (acc * 131n + BigInt(val) + offset) % MOD
    }
    return acc
  })

  const publisherTask = (async () => {
    const topicBase = topicIdx * 10_007
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Bounded publish loop with drain backpressure.
    for (let i = 0; i < msgCount; i += 1) {
      const v = (topicBase + i * 37 + 13) % 1_000_003
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fan out to each subscriber in order.
      for (let s = 0; s < subs.length; s += 1) {
        if (!subs[s].write(v)) {
          await once(subs[s], 'drain')
        }
      }
    }
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Close all topic subscribers on shutdown.
    for (let s = 0; s < subs.length; s += 1) {
      subs[s].end()
    }
  })()

  const [, subHashes] = await Promise.all([publisherTask, Promise.all(consumerTasks)])
  return combineHashes(subHashes)
}

/**
 * Run multi-topic bounded fan-out PubSub matching Tsukuyomi, Rust, and Go peers.
 *
 * @param {number} msgCount
 * @returns {Promise<bigint>}
 */
const benchPubSub = async (msgCount) => {
  const topicHashes = await Promise.all(
    Array.from({ length: NUM_TOPICS }, (_, topicIdx) => runTopicPubSub(topicIdx, msgCount)),
  )
  return combineHashes(topicHashes)
}

/** @type {{ argv: string[]; exitCode?: number }} */
// oxlint-disable-next-line typescript/no-unsafe-assignment -- Standalone .js file is outside tsconfig.json include so @types/node is unavailable here.
const proc = nodeProcess
const mode = proc.argv[ARG_MODE_INDEX] ?? 'pubsub'
export const checksum = mode === 'pubsub' ? await benchPubSub(MSGS_PER_TOPIC) : 0n
if (mode === 'pubsub') {
  // oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
  console.log(`rpc_pubsub=${checksum.toString()}`)
} else {
  // oxlint-disable-next-line no-console -- Benchmark CLI reports unsupported mode on stderr.
  console.error(`unsupported js-node mode: ${mode}`)
  proc.exitCode = 1
}
