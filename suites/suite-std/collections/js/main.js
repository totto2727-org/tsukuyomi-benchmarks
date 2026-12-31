const MOD = 1_000_000_000_039
const PRIME_MOD = 1_000_003
const HASH_MUL = 131
const TWO = 2

const nextLcg = (s) => (s * 48_271) % 2_147_483_647

const benchMap = (n) => {
  const m = new Map()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Map insert loop.
  for (let i = 0; i < n; i += 1) {
    m.set(`m${i}`, (i * 37 + 13) % PRIME_MOD)
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Map update loop.
  for (let i = 0; i < n; i += 1) {
    if (i % 3 === 0) {
      m.set(`m${i}`, (i * 73 + 29) % PRIME_MOD)
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Map delete loop.
  for (let i = 0; i < n; i += 1) {
    if (i % 5 === 0) {
      m.delete(`m${i}`)
    }
  }
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Map probe loop.
  for (let i = 0; i < n; i += 1) {
    const v = m.get(`m${i}`) ?? -1
    acc = (acc * HASH_MUL + (v + TWO)) % MOD
  }
  return (acc * HASH_MUL + m.size) % MOD
}

const benchPersistentSet = (n) => {
  const half = Math.trunc(n / TWO)
  const limit = n + half
  const a = new Set()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set A build loop.
  for (let i = 0; i < n; i += 1) {
    a.add(i)
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set A remove loop.
  for (let i = 0; i < n; i += 1) {
    if (i % 7 === 0) {
      a.delete(i)
    }
  }
  const b = new Set()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set B build loop.
  for (let i = half; i < limit; i += 1) {
    b.add(i)
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set B remove loop.
  for (let i = half; i < limit; i += 1) {
    if (i % 11 === 0) {
      b.delete(i)
    }
  }
  const u = a.union(b)
  const d = a.difference(b)
  const inter = a.intersection(b)
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set probe loop.
  for (let i = 0; i < limit; i += 1) {
    const b1 = u.has(i) ? 1 : 0
    const b2 = inter.has(i) ? TWO : 0
    const b3 = d.has(i) ? 4 : 0
    acc = (acc * HASH_MUL + b1 + b2 + b3 + 1) % MOD
  }
  return (acc * HASH_MUL + u.size * 7 + inter.size * 13 + d.size * 19) % MOD
}

const benchMutableSet = (n) => {
  const s = new Set()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set add loop.
  for (let i = 0; i < n; i += 1) {
    s.add(`s${i}`)
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set remove loop.
  for (let i = 0; i < n; i += 1) {
    if (i % 4 === 0) {
      s.delete(`s${i}`)
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set re-add loop.
  for (let i = 0; i < n; i += 1) {
    if (i % 12 === 0) {
      s.add(`s${i}`)
    }
  }
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Set probe loop.
  for (let i = 0; i < n; i += 1) {
    const bit = s.has(`s${i}`) ? 3 : 1
    acc = (acc * HASH_MUL + bit) % MOD
  }
  return (acc * HASH_MUL + s.size) % MOD
}

const createDeque = (capacity) => {
  // oxlint-disable-next-line rules/no-let -- Circular buffer backing array.
  let buf = new Array(Math.max(capacity, 1)).fill(0)
  // oxlint-disable-next-line rules/no-let -- Circular buffer head index.
  let head = 0
  // oxlint-disable-next-line rules/no-let -- Circular buffer tail index.
  let tail = 0
  // oxlint-disable-next-line rules/no-let -- Circular buffer length.
  let size = 0

  const grow = () => {
    const next = new Array(buf.length * TWO).fill(0)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Resize copy loop.
    for (let i = 0; i < size; i += 1) {
      next[i] = buf[(head + i) % buf.length]
    }
    buf = next
    head = 0
    tail = size
  }

  return {
    isEmpty: () => size === 0,
    popBack: () => {
      if (size === 0) {
        return undefined
      }
      tail = (tail - 1 + buf.length) % buf.length
      size -= 1
      return buf[tail]
    },
    popFront: () => {
      if (size === 0) {
        return undefined
      }
      const v = buf[head]
      head = (head + 1) % buf.length
      size -= 1
      return v
    },
    pushBack: (v) => {
      if (size === buf.length) {
        grow()
      }
      buf[tail] = v
      tail = (tail + 1) % buf.length
      size += 1
    },
    pushFront: (v) => {
      if (size === buf.length) {
        grow()
      }
      head = (head - 1 + buf.length) % buf.length
      buf[head] = v
      size += 1
    },
  }
}

const runDequePhase = (n) => {
  const d = createDeque(n)
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Deque interleave loop.
  for (let i = 0; i < n; i += 1) {
    d.pushBack((i * 31 + 7) % PRIME_MOD)
    if (i % 3 === 0) {
      d.pushFront(i)
    }
    if (i % 4 === 1) {
      const v = d.popFront()
      if (v !== undefined) {
        acc = (acc * HASH_MUL + v + 1) % MOD
      }
    }
    if (i % 5 === TWO) {
      const v = d.popBack()
      if (v !== undefined) {
        acc = (acc * HASH_MUL + v + 3) % MOD
      }
    }
  }
  // oxlint-disable-next-line rules/no-let -- Alternating drain step.
  let step = 0
  while (!d.isEmpty()) {
    const v = step % TWO === 0 ? d.popFront() : d.popBack()
    if (v !== undefined) {
      acc = (acc * HASH_MUL + v + 5) % MOD
    }
    step += 1
  }
  return acc
}

const benchDeque = () => (runDequePhase(15_000) * HASH_MUL + runDequePhase(20_000)) % MOD

const minHeapPush = (h, v) => {
  h.push(v)
  // oxlint-disable-next-line rules/no-let -- Heap sift-up index.
  let idx = h.length - 1
  while (idx > 0) {
    const parent = Math.trunc((idx - 1) / TWO)
    if (h[parent] <= h[idx]) {
      break
    }
    const tmp = h[parent]
    h[parent] = h[idx]
    h[idx] = tmp
    idx = parent
  }
}

const minHeapPop = (h) => {
  if (h.length === 0) {
    return undefined
  }
  const top = h[0]
  const last = h.pop()
  if (h.length > 0) {
    h[0] = last
    // oxlint-disable-next-line rules/no-let -- Heap sift-down index.
    let idx = 0
    while (true) {
      const left = idx * TWO + 1
      if (left >= h.length) {
        break
      }
      const right = left + 1
      const smallest = right < h.length && h[right] < h[left] ? right : left
      if (h[idx] <= h[smallest]) {
        break
      }
      const tmp = h[idx]
      h[idx] = h[smallest]
      h[smallest] = tmp
      idx = smallest
    }
  }
  return top
}

const runHeapPhase = (n) => {
  const h = []
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Heap interleave loop.
  for (let i = 0; i < n; i += 1) {
    minHeapPush(h, (i * 2_654_435_761 + 17) % PRIME_MOD)
    if (i % 3 === TWO) {
      const v = minHeapPop(h)
      if (v !== undefined) {
        acc = (acc * HASH_MUL + v + 1) % MOD
      }
    }
  }
  while (h.length > 0) {
    const v = minHeapPop(h)
    acc = (acc * HASH_MUL + v + 3) % MOD
  }
  return acc
}

const benchHeap = () => (runHeapPhase(10_000) * HASH_MUL + runHeapPhase(20_000)) % MOD

const benchSlab = (n) => {
  const entries = new Array(n)
  const used = new Uint8Array(n)
  const free = []
  // oxlint-disable-next-line rules/no-let -- Active slab entry count.
  let count = 0
  // oxlint-disable-next-line rules/no-let -- Next fresh slab index.
  let len = 0
  const handles = new Int32Array(n)
  const insert = (v) => {
    const idx = free.length > 0 ? free.pop() : len++
    entries[idx] = v
    used[idx] = 1
    count += 1
    return idx
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Slab alloc loop.
  for (let i = 0; i < n; i += 1) {
    handles[i] = insert((i * 41 + 19) % PRIME_MOD)
  }
  // oxlint-disable-next-line rules/no-let -- Removed values checksum.
  let remAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Slab remove loop.
  for (let i = 0; i < n; i += 1) {
    if (i % 3 === 0) {
      const h = handles[i]
      // oxlint-disable-next-line rules/no-let -- Popped slab value.
      let v = -1
      if (used[h] === 1) {
        v = entries[h]
        used[h] = 0
        free.push(h)
        count -= 1
      }
      remAcc = (remAcc * HASH_MUL + (v + TWO)) % MOD
    }
  }
  // oxlint-disable-next-line rules/no-let -- Reused slot counter.
  let reused = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Slab realloc loop.
  for (let k = 0; k < Math.trunc(n / 3); k += 1) {
    const h = insert((k * 97 + 11) % PRIME_MOD)
    handles[k * 3] = h
    if (h >= 0 && h < n) {
      reused += 1
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Slab update loop.
  for (let i = 0; i < n; i += 1) {
    if (i % TWO === 0) {
      const h = handles[i]
      if (used[h] === 1) {
        entries[h] = (i * 53 + 7) % PRIME_MOD
      }
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Slab second remove loop.
  for (let i = 0; i < n; i += 1) {
    if (i % 5 === 0) {
      const h = handles[i]
      if (used[h] === 1) {
        used[h] = 0
        free.push(h)
        count -= 1
      }
    }
  }
  // oxlint-disable-next-line rules/no-let -- Probe checksum.
  let probeAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Slab probe loop.
  for (let i = 0; i < n; i += 1) {
    const h = handles[i]
    const v = used[h] === 1 ? entries[h] : -1
    probeAcc = (probeAcc * HASH_MUL + (v + TWO)) % MOD
  }
  return (remAcc * HASH_MUL + probeAcc + count * 7 + reused * 13) % MOD
}

const benchCache = () => {
  const cap = 512
  const m = new Map()
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 9_876_543
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-let -- Hit counter.
  let hits = 0
  // oxlint-disable-next-line rules/no-let -- Miss counter.
  let misses = 0
  // oxlint-disable-next-line rules/no-let -- Capacity eviction counter.
  let evictionsCap = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Cache simulation loop.
  for (let t = 0; t < 20_000; t += 1) {
    s = nextLcg(s)
    const hot = s % 10 < 7
    s = nextLcg(s)
    const key = hot ? s % 384 : 384 + (s % 1664)
    const hitVal = m.get(key)
    if (hitVal !== undefined) {
      hits += 1
      m.delete(key)
      m.set(key, hitVal)
      acc = (acc * HASH_MUL + hitVal * TWO + 1) % MOD
    } else {
      misses += 1
      const v = (key * 37 + t) % PRIME_MOD
      if (m.size >= cap) {
        const oldest = m.keys().next().value
        m.delete(oldest)
        evictionsCap += 1
      }
      m.set(key, v)
      acc = (acc * HASH_MUL + v * 3 + TWO) % MOD
    }
    if (t % 500 === 250) {
      m.delete(Math.trunc(t / 500) % 512)
    }
  }
  return (acc * HASH_MUL + hits * 7 + misses * 13 + evictionsCap * 19 + m.size * 29) % MOD
}

const benchRandom = () => {
  // oxlint-disable-next-line rules/no-let -- Valid draw count.
  let valid = 0
  // oxlint-disable-next-line rules/no-let -- Min draw tracker.
  let minV = 1_000_000
  // oxlint-disable-next-line rules/no-let -- Max draw tracker.
  let maxV = -1
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- PRNG draw loop.
  for (let i = 0; i < 20_000; i += 1) {
    const r = Math.floor(Math.random() * 1_000_000)
    if (r >= 0 && r < 1_000_000) {
      valid += 1
    }
    if (r < minV) {
      minV = r
    }
    if (r > maxV) {
      maxV = r
    }
  }
  const arr = new Int32Array(20_000)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Range fill loop.
  for (let i = 0; i < 20_000; i += 1) {
    arr[i] = i
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Double Fisher-Yates shuffle.
  for (let round = 0; round < TWO; round += 1) {
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fisher-Yates shuffle loop.
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = arr[i]
      arr[i] = arr[j]
      arr[j] = tmp
    }
  }
  // oxlint-disable-next-line rules/no-let -- Permutation sum.
  let permSum = 0
  // oxlint-disable-next-line rules/no-let -- Permutation xor.
  let permXor = 0
  // oxlint-disable-next-line rules/no-let -- Permutation sum of squares mod MOD.
  let permSq = 0
  // oxlint-disable-next-line rules/no-let -- Moved flag.
  let moved = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Permutation verification loop.
  for (let i = 0; i < arr.length; i += 1) {
    const v = arr[i]
    permSum += v
    permXor ^= v
    permSq = (permSq + ((v * v) % 1_000_000_007)) % MOD
    if (v !== i) {
      moved = 1
    }
  }
  const nonDeg = minV < maxV ? 1 : 0
  return (permSum % MOD + permXor * HASH_MUL + permSq * 17 + valid * 7 + nonDeg * 3 + moved) % MOD
}

export const checksum =
  (benchMap(10_000) +
    benchMap(20_000) +
    benchPersistentSet(8_000) +
    benchMutableSet(15_000) +
    benchDeque() +
    benchHeap() +
    benchSlab(12_000) +
    benchCache() +
    benchRandom()) %
  MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`collections_core=${checksum}`)
