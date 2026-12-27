const MOD = 1_000_000_000_039
const PRIME_MOD = 1_000_003
const MAP_N = 20_000
const DEQUE_N = 20_000
const HEAP_N = 20_000
const GRAPH_N = 1000
const MUL_HASH = 131
const MUL_KEY = 37
const ADD_KEY = 13
const ADD_STEP = 17
const MUL_DEQUE = 31
const ADD_DEQUE = 7
const DEQUE_FRONT_PERIOD = 3
const HEAP_MUL = 2_654_435_761
const GRAPH_ALT_STEP = 7
const GRAPH_MOD_A = 17
const GRAPH_MOD_B = 13
const EDGES_PER_NODE = 2
const TWO = 2

/**
 * Create a circular-buffer deque.
 *
 * @param {number} capacity - Initial ring capacity.
 * @returns {{ back: () => number; front: () => number; length: () => number; pushBack: (value: number) => void; pushFront: (value: number) => void }} Deque handle.
 */
const createDeque = (capacity) => {
  // oxlint-disable-next-line rules/no-let -- Circular buffer backing array grows in-place.
  let buf = Array.from({ length: Math.max(capacity, 1) }, () => 0)
  // oxlint-disable-next-line rules/no-let -- Circular buffer head index.
  let head = 0
  // oxlint-disable-next-line rules/no-let -- Circular buffer tail index.
  let tail = 0
  // oxlint-disable-next-line rules/no-let -- Circular buffer element count.
  let size = 0

  const grow = () => {
    const next = Array.from({ length: buf.length * TWO }, () => 0)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Tight copy loop when resizing circular buffer.
    for (let idx = 0; idx < size; idx += 1) {
      next[idx] = buf[(head + idx) % buf.length] ?? 0
    }
    buf = next
    head = 0
    tail = size
  }

  return {
    back: () => (size === 0 ? 0 : (buf[(tail - 1 + buf.length) % buf.length] ?? 0)),
    front: () => (size === 0 ? 0 : (buf[head] ?? 0)),
    length: () => size,
    pushBack: (value) => {
      if (size === buf.length) {
        grow()
      }
      buf[tail] = value
      tail = (tail + 1) % buf.length
      size += 1
    },
    pushFront: (value) => {
      if (size === buf.length) {
        grow()
      }
      head = (head - 1 + buf.length) % buf.length
      buf[head] = value
      size += 1
    },
  }
}

/**
 * Push a value onto a binary min-heap.
 *
 * @param {number[]} heap - Backing heap array.
 * @param {number} value - Element to insert.
 */
const minHeapPush = (heap, value) => {
  heap.push(value)
  // oxlint-disable-next-line rules/no-let -- Heap sift-up index in hot loop.
  let idx = heap.length - 1
  while (idx > 0) {
    const parent = Math.trunc((idx - 1) / TWO)
    const parentVal = heap[parent] ?? 0
    const curVal = heap[idx] ?? 0
    if (parentVal <= curVal) {
      break
    }
    heap[parent] = curVal
    heap[idx] = parentVal
    idx = parent
  }
}

/**
 * Benchmark Map insertion and lookup.
 *
 * @param {number} count - Entry count.
 * @returns {number} Rolling checksum.
 */
const benchMaps = (count) => {
  /** @type {Map<string, number>} */
  const table = new Map()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop inserting into Map.
  for (let idx = 0; idx < count; idx += 1) {
    table.set(`k${idx}`, (idx * MUL_KEY + ADD_KEY) % PRIME_MOD)
  }
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator in benchmark loop.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop querying Map.
  for (let idx = 0; idx < count; idx += 1) {
    const val = table.get(`k${idx}`) ?? 0
    acc = (acc * MUL_HASH + val + ADD_STEP) % MOD
  }
  return acc
}

/**
 * Benchmark circular-buffer deque pushes.
 *
 * @param {number} count - Iteration count.
 * @returns {number} Rolling checksum.
 */
const benchDeque = (count) => {
  const deque = createDeque(count + Math.trunc(count / DEQUE_FRONT_PERIOD) + 1)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop pushing into deque.
  for (let idx = 0; idx < count; idx += 1) {
    deque.pushBack((idx * MUL_DEQUE + ADD_DEQUE) % PRIME_MOD)
    if (idx % DEQUE_FRONT_PERIOD === 0) {
      deque.pushFront(idx)
    }
  }
  return (deque.length() * PRIME_MOD + deque.front() * MUL_DEQUE + deque.back()) % MOD
}

/**
 * Benchmark binary min-heap insertion.
 *
 * @param {number} count - Element count.
 * @returns {number} Rolling checksum.
 */
const benchHeap = (count) => {
  /** @type {number[]} */
  const heap = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop pushing into binary min-heap.
  for (let idx = 0; idx < count; idx += 1) {
    minHeapPush(heap, (idx * HEAP_MUL + ADD_STEP) % PRIME_MOD)
  }
  // oxlint-disable-next-line rules/force-array-empty -- Standalone JS benchmark avoids importing Effect.
  const top = heap.length > 0 ? (heap[0] ?? 0) : 0
  return (heap.length * PRIME_MOD + top) % MOD
}

/**
 * Benchmark directed adjacency Map construction.
 *
 * @param {number} count - Node count.
 * @returns {number} Rolling checksum.
 */
const benchGraph = (count) => {
  /** @type {Map<string, Array<[string, number]>>} */
  const adj = new Map()
  // oxlint-disable-next-line rules/no-let -- Edge counter accumulator in benchmark loop.
  let edges = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot loop building adjacency map.
  for (let idx = 0; idx < count; idx += 1) {
    const src = `n${idx}`
    const dstA = `n${(idx + 1) % count}`
    const dstB = `n${(idx + GRAPH_ALT_STEP) % count}`
    const existing = adj.get(src)
    // oxlint-disable-next-line rules/force-predicate -- Standalone JS benchmark avoids importing Effect.
    if (existing === undefined) {
      adj.set(src, [
        [dstA, (idx % GRAPH_MOD_A) + 1],
        [dstB, (idx % GRAPH_MOD_B) + 1],
      ])
    } else {
      existing.push([dstA, (idx % GRAPH_MOD_A) + 1], [dstB, (idx % GRAPH_MOD_B) + 1])
    }
    edges += EDGES_PER_NODE
  }
  return (adj.size * PRIME_MOD + edges * MUL_HASH) % MOD
}

export const checksum = (benchMaps(MAP_N) + benchDeque(DEQUE_N) + benchHeap(HEAP_N) + benchGraph(GRAPH_N)) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`collections_core=${checksum}`)
