// oxlint-disable-next-line rules/no-node-imports -- Standalone Node benchmark reads CLI argv and exitCode.
import nodeProcess from 'node:process'

const PUBSUB_COUNT = 10_000
const ARG_MODE_INDEX = 2

/**
 * Measure a bounded ring-buffer pubsub queue.
 *
 * @param {number} count - Number of messages to publish and drain.
 * @returns {number} Number of received messages.
 */
const benchPubSub = (count) => {
  const queue = Array.from({ length: Math.max(count, 1) }, () => 0)
  // oxlint-disable-next-line rules/no-let -- Ring-buffer queue head index in benchmark hot loop.
  let head = 0
  // oxlint-disable-next-line rules/no-let -- Ring-buffer queue tail index in benchmark hot loop.
  let tail = 0
  // oxlint-disable-next-line rules/no-let -- Ring-buffer queue size counter in benchmark hot loop.
  let size = 0

  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop publishing benchmark messages.
  for (let idx = 0; idx < count; idx += 1) {
    queue[tail] = idx
    tail = (tail + 1) % queue.length
    size += 1
  }

  // oxlint-disable-next-line rules/no-let -- Hot loop receiving benchmark messages.
  let received = 0
  while (size > 0) {
    const val = queue[head]
    if (Number.isFinite(val)) {
      received += 1
    }
    head = (head + 1) % queue.length
    size -= 1
  }
  return received
}

/** @type {{ argv: string[]; exitCode?: number }} */
// oxlint-disable-next-line typescript/no-unsafe-assignment -- Standalone .js file is outside tsconfig.json include so @types/node is unavailable here.
const proc = nodeProcess
const mode = proc.argv[ARG_MODE_INDEX] ?? 'pubsub'
export const checksum = mode === 'pubsub' ? benchPubSub(PUBSUB_COUNT) : 0
if (mode === 'pubsub') {
  // oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
  console.log(`rpc_pubsub=${checksum}`)
} else {
  // oxlint-disable-next-line no-console -- Benchmark CLI reports unsupported mode on stderr.
  console.error(`unsupported js-node mode: ${mode}`)
  proc.exitCode = 1
}
