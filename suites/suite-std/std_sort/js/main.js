const MOD = 1_000_000_000_039
const LCG_A = 48_271
const LCG_MOD = 2_147_483_647
const HASH_MUL = 131
const HASH_ADD = 17
const NOT_FOUND = -1
const TWO = 2

const nextLcg = (s) => (s * LCG_A) % LCG_MOD

const hashIntArr = (xs) => {
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot reduction loop.
  for (let i = 0; i < xs.length; i += 1) {
    acc = (acc * HASH_MUL + xs[i] + HASH_ADD) % MOD
  }
  return acc
}

const hashItemArr = (xs) => {
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot reduction loop.
  for (let i = 0; i < xs.length; i += 1) {
    const it = xs[i]
    const wi = Math.trunc(it.weight * 4)
    acc = (acc * HASH_MUL + it.key * 7 + wi * 13 + it.tag * 19 + HASH_ADD) % MOD
  }
  return acc
}

const hashStrBytes = (s) => {
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- ASCII byte hash loop.
  for (let i = 0; i < s.length; i += 1) {
    acc = (acc * HASH_MUL + s.charCodeAt(i) + 1) % MOD
  }
  return acc
}

const hashStrArr = (xs) => {
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hot string reduction loop.
  for (let i = 0; i < xs.length; i += 1) {
    acc = (acc * HASH_MUL + hashStrBytes(xs[i]) + HASH_ADD) % MOD
  }
  return acc
}

const bsearchInt = (arr, target) => {
  // oxlint-disable-next-line rules/no-let -- Binary search bounds.
  let lo = 0
  // oxlint-disable-next-line rules/no-let -- Binary search bounds.
  let hi = arr.length
  while (lo < hi) {
    const mid = lo + Math.trunc((hi - lo) / TWO)
    const v = arr[mid]
    if (v === target) {
      return mid
    }
    if (v < target) {
      lo = mid + 1
    } else {
      hi = mid
    }
  }
  return NOT_FOUND
}

const bsearchCmp = (arr, target, cmp) => {
  // oxlint-disable-next-line rules/no-let -- Binary search bounds.
  let lo = 0
  // oxlint-disable-next-line rules/no-let -- Binary search bounds.
  let hi = arr.length
  while (lo < hi) {
    const mid = lo + Math.trunc((hi - lo) / TWO)
    const c = cmp(arr[mid], target)
    if (c === 0) {
      return mid
    }
    if (c < 0) {
      lo = mid + 1
    } else {
      hi = mid
    }
  }
  return NOT_FOUND
}

const bsearchStr = (arr, target) => {
  // oxlint-disable-next-line rules/no-let -- Binary search bounds.
  let lo = 0
  // oxlint-disable-next-line rules/no-let -- Binary search bounds.
  let hi = arr.length
  while (lo < hi) {
    const mid = lo + Math.trunc((hi - lo) / TWO)
    const v = arr[mid]
    if (v === target) {
      return mid
    }
    if (v < target) {
      lo = mid + 1
    } else {
      hi = mid
    }
  }
  return NOT_FOUND
}

const benchUniform = () => {
  const n = 50_000
  const orig = new Int32Array(n)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 1_234_567
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill loop.
  for (let i = 0; i < n; i += 1) {
    s = nextLcg(s)
    orig[i] = s
  }
  const sorted = new Int32Array(orig)
  sorted.sort()
  const h = hashIntArr(sorted)
  // oxlint-disable-next-line rules/no-let -- Query checksum accumulator.
  let qAcc = 0
  // oxlint-disable-next-line rules/no-let -- Query LCG state.
  let qs = 7_654_321
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Query loop.
  for (let q = 0; q < 10_000; q += 1) {
    const target = q % TWO === 0 ? orig[(q * 7919) % n] : (qs = nextLcg(qs))
    const pos = bsearchInt(sorted, target)
    const tag = pos >= 0 ? (sorted[pos] === target ? 3 : 9) : 1
    qAcc = (qAcc * HASH_MUL + tag) % MOD
  }
  return (h * HASH_MUL + qAcc) % MOD
}

const benchNearlySorted = () => {
  const n = 50_000
  const arr = new Int32Array(n)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill loop.
  for (let i = 0; i < n; i += 1) {
    arr[i] = i
  }
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 2_345_671
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Swap loop.
  for (let i = 0; i < n / 50; i += 1) {
    s = nextLcg(s)
    const u = s % n
    s = nextLcg(s)
    const v = s % n
    const tmp = arr[u]
    arr[u] = arr[v]
    arr[v] = tmp
  }
  arr.sort()
  const h = hashIntArr(arr)
  // oxlint-disable-next-line rules/no-let -- Query checksum accumulator.
  let qAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Query loop.
  for (let q = 0; q < 10_000; q += 1) {
    const target = q % TWO === 0 ? (q * 7919) % n : n + q
    const pos = bsearchInt(arr, target)
    qAcc = (qAcc * HASH_MUL + (pos + TWO)) % MOD
  }
  return (h * HASH_MUL + qAcc) % MOD
}

const benchRevPipe = () => {
  const n = 50_000
  const arr = new Int32Array(n)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill loop.
  for (let i = 0; i < n; i += 1) {
    if (i < 25_000) {
      arr[i] = 50_000 - i
    } else if (i < 37_500) {
      arr[i] = (i - 25_000) * TWO
    } else {
      arr[i] = (50_000 - i) * TWO + 1
    }
  }
  arr.sort()
  return hashIntArr(arr)
}

const benchFewUnique = () => {
  const n = 50_000
  const arr = new Int32Array(n)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 3_456_781
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill loop.
  for (let i = 0; i < n; i += 1) {
    s = nextLcg(s)
    arr[i] = s % 16
  }
  arr.sort()
  return hashIntArr(arr)
}

const benchItemsStable = () => {
  const n = 20_000
  const items = new Array(n)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 4_567_891
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill loop.
  for (let i = 0; i < n; i += 1) {
    s = nextLcg(s)
    items[i] = {
      key: s % 256,
      weight: (Math.trunc(s / 256) % 1024) * 0.25,
      tag: i,
    }
  }
  items.sort((a, b) => a.key - b.key)
  return hashItemArr(items)
}

const cmpItemTotal = (a, b) => {
  if (a.key !== b.key) {
    return a.key - b.key
  }
  return a.tag - b.tag
}

const benchItemsTotal = () => {
  const n = 20_000
  const items = new Array(n)
  const origKeys = new Int32Array(n)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 5_678_911
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill loop.
  for (let i = 0; i < n; i += 1) {
    s = nextLcg(s)
    const key = s % 100_000
    origKeys[i] = key
    items[i] = {
      key,
      weight: (Math.trunc(s / 100_000) % 1024) * 0.25,
      tag: i,
    }
  }
  items.sort(cmpItemTotal)
  const h = hashItemArr(items)
  // oxlint-disable-next-line rules/no-let -- Query checksum accumulator.
  let qAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Query loop.
  for (let q = 0; q < 10_000; q += 1) {
    const target =
      q % TWO === 0
        ? { key: origKeys[(q * 7919) % n], tag: (q * 7919) % n, weight: 0 }
        : { key: (q * 104_729) % 100_000, tag: 999_999, weight: 0 }
    const pos = bsearchCmp(items, target, cmpItemTotal)
    qAcc = (qAcc * HASH_MUL + (pos + TWO)) % MOD
  }
  return (h * HASH_MUL + qAcc) % MOD
}

const benchStrings = () => {
  const n = 15_000
  const orig = new Array(n)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 6_789_121
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fill loop.
  for (let i = 0; i < n; i += 1) {
    s = nextLcg(s)
    orig[i] = `k${String(s % 500_000).padStart(6, '0')}_${String(i).padStart(5, '0')}`
  }
  const sorted = orig.slice()
  sorted.sort()
  const h = hashStrArr(sorted)
  // oxlint-disable-next-line rules/no-let -- Query checksum accumulator.
  let qAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Query loop.
  for (let q = 0; q < 5_000; q += 1) {
    const target = q % TWO === 0 ? orig[(q * 7919) % n] : `z${String(q).padStart(6, '0')}`
    const pos = bsearchStr(sorted, target)
    qAcc = (qAcc * HASH_MUL + (pos + TWO)) % MOD
  }
  return (h * HASH_MUL + qAcc) % MOD
}

export const checksum =
  (benchUniform() +
    benchNearlySorted() +
    benchRevPipe() +
    benchFewUnique() +
    benchItemsStable() +
    benchItemsTotal() +
    benchStrings()) %
  MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`std_sort=${checksum}`)
