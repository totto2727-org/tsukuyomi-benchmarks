const MOD = 1_000_000_000_039
const HASH_MUL = 131
const TWO = 2

const nextLcg = (s) => (s * 48_271) % 2_147_483_647
const clusterStart = (c) => c * 20 + Math.trunc((c * (c - 1)) / TWO)

const setFingerprint = (ids) => {
  // oxlint-disable-next-line rules/no-let -- Sum of node IDs.
  let sumId = 0
  // oxlint-disable-next-line rules/no-let -- Xor of node IDs.
  let xorId = 0
  // oxlint-disable-next-line rules/no-let -- Sum of squared node IDs mod MOD.
  let sqId = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Node fingerprint loop.
  for (let i = 0; i < ids.length; i += 1) {
    const id1 = ids[i] + 1
    sumId += id1
    xorId ^= id1
    sqId = (sqId + ((id1 * id1) % 1_000_000_007)) % MOD
  }
  return (ids.length * 1_000_003 + sumId * HASH_MUL + xorId * 17 + sqId) % MOD
}

const createGraph = (n, directed) => ({
  adj: Array.from({ length: n }, () => []),
  alive: new Uint8Array(n).fill(1),
  directed,
})

const hasEdge = (g, u, v) => g.adj[u].some((e) => e.to === v)

const edgeWeight = (g, u, v) => {
  const hit = g.adj[u].find((e) => e.to === v)
  return hit === undefined ? -1 : hit.w
}

const addEdge = (g, u, v, w) => {
  g.adj[u].push({ to: v, w })
  if (!g.directed && u !== v) {
    g.adj[v].push({ to: u, w })
  }
}

const removeNode = (g, rm) => {
  if (g.alive[rm] === 0) {
    return
  }
  g.alive[rm] = 0
  g.adj[rm] = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Prune incoming edges loop.
  for (let u = 0; u < g.adj.length; u += 1) {
    if (g.alive[u] === 1) {
      g.adj[u] = g.adj[u].filter((e) => e.to !== rm)
    }
  }
}

const nodeCount = (g) => {
  // oxlint-disable-next-line rules/no-let -- Active node counter.
  let cnt = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Count alive nodes.
  for (let i = 0; i < g.alive.length; i += 1) {
    cnt += g.alive[i]
  }
  return cnt
}

const edgeCount = (g) => {
  // oxlint-disable-next-line rules/no-let -- Edge counter.
  let raw = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Sum edge list lengths.
  for (let i = 0; i < g.alive.length; i += 1) {
    if (g.alive[i] === 1) {
      raw += g.adj[i].length
    }
  }
  return g.directed ? raw : Math.trunc(raw / TWO)
}

const runBfs = (g, start) => {
  const visited = new Uint8Array(g.alive.length)
  const queue = [start]
  visited[start] = 1
  const order = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- BFS queue drain loop.
  for (let head = 0; head < queue.length; head += 1) {
    const u = queue[head]
    order.push(u)
    const edges = g.adj[u]
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Neighbor scan loop.
    for (let i = 0; i < edges.length; i += 1) {
      const v = edges[i].to
      if (visited[v] === 0) {
        visited[v] = 1
        queue.push(v)
      }
    }
  }
  return order
}

const runDfs = (g, start) => {
  const visited = new Uint8Array(g.alive.length)
  const order = []
  const stack = [[start, 0]]
  while (stack.length > 0) {
    const [u, idx] = stack.pop()
    if (idx === 0 && visited[u] === 1) {
      continue
    }
    if (idx === 0) {
      visited[u] = 1
      order.push(u)
    }
    const edges = g.adj[u]
    if (idx < edges.length) {
      stack.push([u, idx + 1])
      stack.push([edges[idx].to, 0])
    }
  }
  return order
}

const runTopoSort = (g) => {
  const n = g.alive.length
  const indeg = new Int32Array(n)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Indegree init loop.
  for (let u = 0; u < n; u += 1) {
    if (g.alive[u] === 1) {
      const edges = g.adj[u]
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Neighbor indegree loop.
      for (let i = 0; i < edges.length; i += 1) {
        indeg[edges[i].to] += 1
      }
    }
  }
  const ready = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Zero-indegree enqueue loop.
  for (let u = 0; u < n; u += 1) {
    if (g.alive[u] === 1 && indeg[u] === 0) {
      ready.push(u)
    }
  }
  const order = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Kahn loop.
  for (let head = 0; head < ready.length; head += 1) {
    const u = ready[head]
    order.push(u)
    const edges = g.adj[u]
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Edge relax loop.
    for (let i = 0; i < edges.length; i += 1) {
      const v = edges[i].to
      indeg[v] -= 1
      if (indeg[v] === 0) {
        ready.push(v)
      }
    }
  }
  return order.length === nodeCount(g) ? order : null
}

const pqPush = (pq, dist, node) => {
  pq.push({ dist, node })
  // oxlint-disable-next-line rules/no-let -- Sift-up index.
  let idx = pq.length - 1
  while (idx > 0) {
    const parent = Math.trunc((idx - 1) / TWO)
    if (pq[parent].dist <= pq[idx].dist) {
      break
    }
    const tmp = pq[parent]
    pq[parent] = pq[idx]
    pq[idx] = tmp
    idx = parent
  }
}

const pqPop = (pq) => {
  const top = pq[0]
  const last = pq.pop()
  if (pq.length > 0) {
    pq[0] = last
    // oxlint-disable-next-line rules/no-let -- Sift-down index.
    let idx = 0
    while (true) {
      const left = idx * TWO + 1
      if (left >= pq.length) {
        break
      }
      const right = left + 1
      const small = right < pq.length && pq[right].dist < pq[left].dist ? right : left
      if (pq[idx].dist <= pq[small].dist) {
        break
      }
      const tmp = pq[idx]
      pq[idx] = pq[small]
      pq[small] = tmp
      idx = small
    }
  }
  return top
}

const runDijkstra = (g, start, goal) => {
  const n = g.alive.length
  const dist = new Float64Array(n).fill(-1)
  const prev = new Int32Array(n).fill(-1)
  const settled = new Uint8Array(n)
  dist[start] = 0
  const pq = []
  pqPush(pq, 0, start)
  while (pq.length > 0) {
    const cur = pqPop(pq)
    if (settled[cur.node] === 1) {
      continue
    }
    settled[cur.node] = 1
    if (goal >= 0 && cur.node === goal) {
      break
    }
    const edges = g.adj[cur.node]
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Dijkstra relax loop.
    for (let i = 0; i < edges.length; i += 1) {
      const e = edges[i]
      if (settled[e.to] === 1) {
        continue
      }
      const cand = cur.dist + e.w
      if (dist[e.to] < 0 || cand < dist[e.to]) {
        dist[e.to] = cand
        prev[e.to] = cur.node
        pqPush(pq, cand, e.to)
      }
    }
  }
  if (goal < 0 || dist[goal] < 0) {
    return { dist, path: null }
  }
  const rev = []
  // oxlint-disable-next-line rules/no-let -- Path backtrack cursor.
  let cur = goal
  while (true) {
    rev.push(cur)
    if (cur === start || prev[cur] < 0) {
      break
    }
    cur = prev[cur]
  }
  rev.reverse()
  return { dist, path: rev }
}

const runKosarajuScc = (g) => {
  const n = g.alive.length
  const visited = new Uint8Array(n)
  const finish = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Pass 1 outer loop.
  for (let start = 0; start < n; start += 1) {
    if (g.alive[start] === 0 || visited[start] === 1) {
      continue
    }
    const stack = [[start, 0]]
    while (stack.length > 0) {
      const [u, idx] = stack.pop()
      if (idx === 0 && visited[u] === 1) {
        continue
      }
      if (idx === 0) {
        visited[u] = 1
      }
      const edges = g.adj[u]
      if (idx < edges.length) {
        stack.push([u, idx + 1])
        stack.push([edges[idx].to, 0])
      } else {
        finish.push(u)
      }
    }
  }
  const revAdj = Array.from({ length: n }, () => [])
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Transpose outer loop.
  for (let u = 0; u < n; u += 1) {
    if (g.alive[u] === 1) {
      const edges = g.adj[u]
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Transpose inner loop.
      for (let i = 0; i < edges.length; i += 1) {
        revAdj[edges[i].to].push(u)
      }
    }
  }
  const visited2 = new Uint8Array(n)
  const comps = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Pass 2 outer loop.
  for (let i = finish.length - 1; i >= 0; i -= 1) {
    const start = finish[i]
    if (visited2[start] === 1) {
      continue
    }
    const comp = []
    const stack = [[start, 0]]
    while (stack.length > 0) {
      const [u, idx] = stack.pop()
      if (idx === 0 && visited2[u] === 1) {
        continue
      }
      if (idx === 0) {
        visited2[u] = 1
        comp.push(u)
      }
      const edges = revAdj[u]
      if (idx < edges.length) {
        stack.push([u, idx + 1])
        stack.push([edges[idx], 0])
      }
    }
    comps.push(comp)
  }
  return comps
}

const hashDists = (dist, limit) => {
  // oxlint-disable-next-line rules/no-let -- Rolling hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Distance hash loop.
  for (let i = 0; i < limit; i += 1) {
    acc = (acc * HASH_MUL + (dist[i] + TWO)) % MOD
  }
  return acc
}

const benchDag = () => {
  const g = createGraph(800, true)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 1_357_913
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- DAG edge build loop.
  for (let u = 0; u < 799; u += 1) {
    const rem = 799 - u
    const maxOff = Math.min(rem, 40)
    const target = Math.min(rem, 3)
    // oxlint-disable-next-line rules/no-let -- Added edge counter.
    let added = 0
    while (added < target) {
      s = nextLcg(s)
      const v = u + 1 + (s % maxOff)
      if (hasEdge(g, u, v)) {
        continue
      }
      s = nextLcg(s)
      addEdge(g, u, v, 1 + (s % 31))
      added += 1
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Node removal loop.
  for (let i = 795; i < 800; i += 1) {
    removeNode(g, i)
  }
  const hasRem = g.alive[795]
  const hasRoot = g.alive[0]
  const nc = nodeCount(g)
  const ec = edgeCount(g)
  const n0Deg = g.adj[0].length
  const bfsFp = setFingerprint(runBfs(g, 0))
  const dfsFp = setFingerprint(runDfs(g, 0))
  const ord = runTopoSort(g)
  // oxlint-disable-next-line rules/no-let -- Topo validity flag.
  let topoValid = 0
  // oxlint-disable-next-line rules/no-let -- Topo fingerprint.
  let topoFp = -1
  // oxlint-disable-next-line rules/no-let -- Cycle flag.
  let cyc = 0
  if (ord === null) {
    cyc = 1
  } else {
    const pos = new Int32Array(800).fill(-1)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Record topo positions.
    for (let i = 0; i < ord.length; i += 1) {
      pos[ord[i]] = i
    }
    // oxlint-disable-next-line rules/no-let -- Edge order check flag.
    let ok = true
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Verify edges obey topo order.
    for (let u = 0; u < 800; u += 1) {
      if (g.alive[u] === 1) {
        const edges = g.adj[u]
        // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Inner edge check loop.
        for (let i = 0; i < edges.length; i += 1) {
          if (pos[u] >= pos[edges[i].to]) {
            ok = false
          }
        }
      }
    }
    topoValid = ok ? 1 : 0
    topoFp = setFingerprint(ord)
  }
  const { dist } = runDijkstra(g, 0, -1)
  const dAcc = hashDists(dist, 795)
  return (
    (nc * 1_000_003 +
      ec * HASH_MUL +
      n0Deg * 17 +
      hasRem * 7 +
      hasRoot * 3 +
      bfsFp +
      dfsFp +
      topoValid * 19 +
      topoFp +
      cyc * 29 +
      dAcc) %
    MOD
  )
}

const benchCyclic = () => {
  const g = createGraph(800, true)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 2_468_135
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Cluster build loop.
  for (let c = 0; c < 25; c += 1) {
    const lo = clusterStart(c)
    const sz = 20 + c
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Cycle edge loop.
    for (let j = 0; j < sz; j += 1) {
      const u = lo + j
      const v = lo + ((j + 1) % sz)
      s = nextLcg(s)
      addEdge(g, u, v, 1 + (s % 50))
    }
    const span = sz - TWO
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Chord edge loop.
    for (let j = 0; j < sz; j += 1) {
      const u = lo + j
      s = nextLcg(s)
      const off1 = TWO + (s % span)
      s = nextLcg(s)
      addEdge(g, u, lo + ((j + off1) % sz), 1 + (s % 50))
      s = nextLcg(s)
      const off2 = TWO + (s % span)
      if (off2 !== off1) {
        s = nextLcg(s)
        addEdge(g, u, lo + ((j + off2) % sz), 1 + (s % 50))
      }
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Bridge cluster loop.
  for (let c = 0; c < 24; c += 1) {
    const lo = clusterStart(c)
    const sz1 = 20 + c
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Bridge edge loop.
    for (let b = 0; b < 6; b += 1) {
      s = nextLcg(s)
      const u = lo + (s % sz1)
      s = nextLcg(s)
      const c2 = c + 1 + (s % (24 - c))
      const sz2 = 20 + c2
      s = nextLcg(s)
      const v = clusterStart(c2) + (s % sz2)
      if (hasEdge(g, u, v)) {
        continue
      }
      s = nextLcg(s)
      addEdge(g, u, v, 1 + (s % 50))
    }
  }
  addEdge(g, clusterStart(6), clusterStart(3), 17)
  addEdge(g, clusterStart(18), clusterStart(14), 23)
  const nc = nodeCount(g)
  const ec = edgeCount(g)
  const topoOk = runTopoSort(g) !== null
  const cyc = topoOk ? 0 : 1
  const topoErr = topoOk ? 0 : 1
  const bfsFp = setFingerprint(runBfs(g, 0))
  const dfsFp = setFingerprint(runDfs(g, 0))
  const { dist } = runDijkstra(g, 0, -1)
  const dAll = hashDists(dist, 800)
  // oxlint-disable-next-line rules/no-let -- Dijkstra pair checksum.
  let dPairs = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Dijkstra pair loop.
  for (let p = 0; p < 24; p += 1) {
    const src = clusterStart(p)
    const dst = clusterStart((p + 5) % 25)
    const { dist: dp, path } = runDijkstra(g, src, dst)
    // oxlint-disable-next-line rules/no-let -- Pair step score.
    let stepVal = 1
    if (path !== null) {
      const endsOk = path.length >= 1 && path[0] === src && path[path.length - 1] === dst
      // oxlint-disable-next-line rules/no-let -- Path weight sum.
      let wSum = 0
      // oxlint-disable-next-line rules/no-let -- Edge validity flag.
      let edgesOk = true
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Path check loop.
      for (let i = 0; i + 1 < path.length; i += 1) {
        const w = edgeWeight(g, path[i], path[i + 1])
        if (w < 0) {
          edgesOk = false
          break
        }
        wSum += w
      }
      const valid = endsOk && edgesOk && wSum === dp[dst] ? 1 : 0
      stepVal = dp[dst] * 7 + valid
    }
    dPairs = (dPairs * HASH_MUL + stepVal) % MOD
  }
  const comps = runKosarajuScc(g)
  const fps = comps.map(setFingerprint).sort((a, b) => a - b)
  // oxlint-disable-next-line rules/no-let -- SCC fingerprint hash.
  let fpHash = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- SCC hash loop.
  for (let i = 0; i < fps.length; i += 1) {
    fpHash = (fpHash * HASH_MUL + fps[i] + 17) % MOD
  }
  const sccHash = (comps.length * 1_000_003 + fpHash) % MOD
  return (nc * 1_000_003 + ec * HASH_MUL + cyc * 7 + topoErr * 13 + bfsFp + dfsFp + dAll + dPairs + sccHash) % MOD
}

const benchUndir = () => {
  const g = createGraph(400, false)
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 9_753_123
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Ring edge loop.
  for (let i = 0; i < 400; i += 1) {
    s = nextLcg(s)
    addEdge(g, i, (i + 1) % 400, 1 + (s % 40))
  }
  // oxlint-disable-next-line rules/no-let -- Added chord count.
  let added = 0
  while (added < 600) {
    s = nextLcg(s)
    const a = s % 400
    s = nextLcg(s)
    const b = s % 400
    if (a === b || hasEdge(g, a, b)) {
      continue
    }
    s = nextLcg(s)
    addEdge(g, a, b, 1 + (s % 40))
    added += 1
  }
  const nc = nodeCount(g)
  const ec = edgeCount(g)
  const bfsFp = setFingerprint(runBfs(g, 0))
  const dfsFp = setFingerprint(runDfs(g, 0))
  const { dist } = runDijkstra(g, 0, -1)
  const dAll = hashDists(dist, 400)
  return (nc * 1_000_003 + ec * HASH_MUL + bfsFp + dfsFp + dAll) % MOD
}

const strHash = (s) => {
  // oxlint-disable-next-line rules/no-let -- Rolling string hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- ASCII byte hash loop.
  for (let i = 0; i < s.length; i += 1) {
    acc = (acc * HASH_MUL + s.charCodeAt(i)) % MOD
  }
  return acc
}

// Idiomatic left-leaning Red-Black Tree (JS stdlib has no ordered tree map).
const isRed = (h) => h !== null && h.red

const rotateLeft = (h) => {
  const x = h.right
  h.right = x.left
  x.left = h
  x.red = h.red
  h.red = true
  return x
}

const rotateRight = (h) => {
  const x = h.left
  h.left = x.right
  x.right = h
  x.red = h.red
  h.red = true
  return x
}

const flipColors = (h) => {
  h.red = !h.red
  if (h.left !== null) {
    h.left.red = !h.left.red
  }
  if (h.right !== null) {
    h.right.red = !h.right.red
  }
}

const rbtPut = (h, k, v, state) => {
  if (h === null) {
    state.added = true
    return { key: k, left: null, red: true, right: null, val: v }
  }
  // oxlint-disable-next-line rules/no-let -- Current subtree root during LLRB rebalance.
  let cur = h
  if (k < cur.key) {
    cur.left = rbtPut(cur.left, k, v, state)
  } else if (k > cur.key) {
    cur.right = rbtPut(cur.right, k, v, state)
  } else {
    cur.val = v
    return cur
  }
  if (isRed(cur.right) && !isRed(cur.left)) {
    cur = rotateLeft(cur)
  }
  if (isRed(cur.left) && isRed(cur.left.left)) {
    cur = rotateRight(cur)
  }
  if (isRed(cur.left) && isRed(cur.right)) {
    flipColors(cur)
  }
  return cur
}

const rbtGet = (root, k) => {
  // oxlint-disable-next-line rules/no-let -- Tree cursor.
  let cur = root
  while (cur !== null) {
    if (k < cur.key) {
      cur = cur.left
    } else if (k > cur.key) {
      cur = cur.right
    } else {
      return cur.val
    }
  }
  return undefined
}

const moveRedLeft = (h) => {
  // oxlint-disable-next-line rules/no-let -- Subtree root during delete rebalance.
  let cur = h
  flipColors(cur)
  if (cur.right !== null && isRed(cur.right.left)) {
    cur.right = rotateRight(cur.right)
    cur = rotateLeft(cur)
    flipColors(cur)
  }
  return cur
}

const moveRedRight = (h) => {
  // oxlint-disable-next-line rules/no-let -- Subtree root during delete rebalance.
  let cur = h
  flipColors(cur)
  if (cur.left !== null && isRed(cur.left.left)) {
    cur = rotateRight(cur)
    flipColors(cur)
  }
  return cur
}

const balance = (h) => {
  // oxlint-disable-next-line rules/no-let -- Subtree root during LLRB fixup.
  let cur = h
  if (isRed(cur.right)) {
    cur = rotateLeft(cur)
  }
  if (isRed(cur.left) && isRed(cur.left.left)) {
    cur = rotateRight(cur)
  }
  if (isRed(cur.left) && isRed(cur.right)) {
    flipColors(cur)
  }
  return cur
}

const rbtMinNode = (h) => {
  // oxlint-disable-next-line rules/no-let -- Leftmost walk cursor.
  let cur = h
  while (cur.left !== null) {
    cur = cur.left
  }
  return cur
}

const rbtMaxNode = (h) => {
  // oxlint-disable-next-line rules/no-let -- Rightmost walk cursor.
  let cur = h
  while (cur.right !== null) {
    cur = cur.right
  }
  return cur
}

const rbtDeleteMin = (h) => {
  // oxlint-disable-next-line rules/no-let -- Subtree root.
  let cur = h
  if (cur.left === null) {
    return null
  }
  if (!isRed(cur.left) && !isRed(cur.left.left)) {
    cur = moveRedLeft(cur)
  }
  cur.left = rbtDeleteMin(cur.left)
  return balance(cur)
}

const rbtDelete = (h, k) => {
  // oxlint-disable-next-line rules/no-let -- Subtree root.
  let cur = h
  if (k < cur.key) {
    if (!isRed(cur.left) && !isRed(cur.left.left)) {
      cur = moveRedLeft(cur)
    }
    cur.left = rbtDelete(cur.left, k)
  } else {
    if (isRed(cur.left)) {
      cur = rotateRight(cur)
    }
    if (k === cur.key && cur.right === null) {
      return null
    }
    if (!isRed(cur.right) && !isRed(cur.right.left)) {
      cur = moveRedRight(cur)
    }
    if (k === cur.key) {
      const x = rbtMinNode(cur.right)
      cur.key = x.key
      cur.val = x.val
      cur.right = rbtDeleteMin(cur.right)
    } else {
      cur.right = rbtDelete(cur.right, k)
    }
  }
  return balance(cur)
}

const rbtRangeWalk = (h, lo, hi, accState) => {
  if (h === null) {
    return
  }
  if (h.key > lo) {
    rbtRangeWalk(h.left, lo, hi, accState)
  }
  if (h.key >= lo && h.key <= hi) {
    accState.cnt += 1
    accState.acc = (accState.acc * HASH_MUL + h.key * 7 + h.val + 1) % MOD
  }
  if (h.key < hi) {
    rbtRangeWalk(h.right, lo, hi, accState)
  }
}

const rbtEntriesWalk = (h, out) => {
  if (h === null) {
    return
  }
  rbtEntriesWalk(h.left, out)
  out.push([h.key, h.val])
  rbtEntriesWalk(h.right, out)
}

const benchRbtree = () => {
  // oxlint-disable-next-line rules/no-let -- Root pointer.
  let root = null
  // oxlint-disable-next-line rules/no-let -- Size counter.
  let sz = 0
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 3_141_592
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- RBTree insert loop.
  for (let i = 0; i < 2000; i += 1) {
    s = nextLcg(s)
    const k = s % 3000
    const v = (i * 17 + k) % 1_000_003
    const st = { added: false }
    root = rbtPut(root, k, v, st)
    root.red = false
    if (st.added) {
      sz += 1
    }
  }
  // oxlint-disable-next-line rules/no-let -- Lookup hit counter.
  let hits = 0
  // oxlint-disable-next-line rules/no-let -- Lookup hash accumulator.
  let hitAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- RBTree lookup loop.
  for (let q = 0; q < 1000; q += 1) {
    s = nextLcg(s)
    const k = s % 3500
    const v = rbtGet(root, k)
    if (v !== undefined) {
      hits += 1
      hitAcc = (hitAcc * HASH_MUL + v + TWO) % MOD
    } else {
      hitAcc = (hitAcc * HASH_MUL + 1) % MOD
    }
  }
  const minNode1 = root === null ? null : rbtMinNode(root)
  const maxNode1 = root === null ? null : rbtMaxNode(root)
  const min1 = minNode1 === null ? 0 : minNode1.key * 17 + minNode1.val
  const max1 = maxNode1 === null ? 0 : maxNode1.key * 17 + maxNode1.val
  const r1 = { acc: 0, cnt: 0 }
  rbtRangeWalk(root, 500, 1500, r1)
  const range1 = (r1.cnt * 1_000_003 + r1.acc) % MOD
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- RBTree delete loop.
  for (let d = 0; d < 800; d += 1) {
    s = nextLcg(s)
    const k = s % 3000
    if (rbtGet(root, k) !== undefined) {
      if (!isRed(root.left) && !isRed(root.right)) {
        root.red = true
      }
      root = rbtDelete(root, k)
      sz -= 1
      if (root !== null) {
        root.red = false
      }
    }
  }
  const minNode2 = root === null ? null : rbtMinNode(root)
  const maxNode2 = root === null ? null : rbtMaxNode(root)
  const min2 = minNode2 === null ? 0 : minNode2.key * 17 + minNode2.val
  const max2 = maxNode2 === null ? 0 : maxNode2.key * 17 + maxNode2.val
  const r2 = { acc: 0, cnt: 0 }
  rbtRangeWalk(root, 1000, 2200, r2)
  const range2 = (r2.cnt * 1_000_003 + r2.acc) % MOD
  const entries = []
  rbtEntriesWalk(root, entries)
  // oxlint-disable-next-line rules/no-let -- Entries hash.
  let eAcc = 0
  // oxlint-disable-next-line rules/no-let -- Value sum mod MOD.
  let vSum = 0
  const keys = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Entries scan loop.
  for (let i = 0; i < entries.length; i += 1) {
    const [k, v] = entries[i]
    eAcc = (eAcc * HASH_MUL + k * 13 + v + 3) % MOD
    keys.push(k)
    vSum = (vSum + v) % MOD
  }
  return (
    (sz * 1_000_003 +
      hits * HASH_MUL +
      hitAcc +
      min1 * 3 +
      max1 * 5 +
      range1 +
      min2 * 7 +
      max2 * 11 +
      range2 +
      eAcc +
      keys.length * 19 +
      vSum +
      29) %
    MOD
  )
}

const makeTrieNode = () => ({ children: new Map(), hasVal: false, val: 0 })

const trieInsert = (root, key, val) => {
  // oxlint-disable-next-line rules/no-let -- Trie cursor.
  let cur = root
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Trie insert loop.
  for (let i = 0; i < key.length; i += 1) {
    const b = key.charCodeAt(i)
    // oxlint-disable-next-line rules/no-let -- Child node lookup.
    let ch = cur.children.get(b)
    if (ch === undefined) {
      ch = makeTrieNode()
      cur.children.set(b, ch)
    }
    cur = ch
  }
  cur.hasVal = true
  cur.val = val
}

const trieFind = (root, key) => {
  // oxlint-disable-next-line rules/no-let -- Trie cursor.
  let cur = root
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Trie lookup loop.
  for (let i = 0; i < key.length; i += 1) {
    const ch = cur.children.get(key.charCodeAt(i))
    if (ch === undefined) {
      return null
    }
    cur = ch
  }
  return cur
}

const trieGet = (root, key) => {
  const n = trieFind(root, key)
  return n !== null && n.hasVal ? n.val : undefined
}

const trieRemove = (node, key, idx) => {
  if (idx >= key.length) {
    node.hasVal = false
    node.val = 0
  } else {
    const b = key.charCodeAt(idx)
    const ch = node.children.get(b)
    if (ch !== undefined && trieRemove(ch, key, idx + 1)) {
      node.children.delete(b)
    }
  }
  return !node.hasVal && node.children.size === 0
}

const trieCollect = (node, prefix, limit, out) => {
  if (limit >= 0 && out.length >= limit) {
    return
  }
  if (node.hasVal) {
    out.push([prefix, node.val])
  }
  if (node.children.size === 0) {
    return
  }
  const bs = Array.from(node.children.keys()).sort((a, b) => a - b)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Sorted child DFS loop.
  for (let i = 0; i < bs.length; i += 1) {
    if (limit >= 0 && out.length >= limit) {
      return
    }
    const b = bs[i]
    trieCollect(node.children.get(b), prefix + String.fromCharCode(b), limit, out)
  }
}

const trieAutocomplete = (root, prefix, limit) => {
  if (limit === 0) {
    return []
  }
  const node = trieFind(root, prefix)
  if (node === null) {
    return []
  }
  const out = []
  trieCollect(node, prefix, limit, out)
  return out
}

const trieSize = (node) => {
  // oxlint-disable-next-line rules/no-let -- Subtree value count.
  let cnt = node.hasVal ? 1 : 0
  for (const ch of node.children.values()) {
    cnt += trieSize(ch)
  }
  return cnt
}

const benchTrie = () => {
  const ns = ["api", "app", "auth", "cfg", "db", "net", "svc", "sys"]
  const mids = ["alpha", "beta", "cache", "core", "data", "edge", "http", "index", "node", "query", "route", "store"]
  const root = makeTrieNode()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Interior keys loop.
  for (let j = 0; j < 8; j += 1) {
    trieInsert(root, `${ns[j]}:${mids[j]}`, j * 101 + 5)
  }
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 7_654_321
  const keys = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Generated key insert loop.
  for (let i = 0; i < 1200; i += 1) {
    s = nextLcg(s)
    const nsIdx = s % 8
    s = nextLcg(s)
    const midIdx = s % 12
    s = nextLcg(s)
    const c1 = String.fromCharCode(97 + (s % 8))
    s = nextLcg(s)
    const c2 = String.fromCharCode(97 + (s % 8))
    s = nextLcg(s)
    const num = s % 50
    const k = `${ns[nsIdx]}:${mids[midIdx]}:${c1}${c2}${num}`
    const v = (i * 31 + 7) % 1_000_003
    trieInsert(root, k, v)
    keys.push(k)
  }
  // oxlint-disable-next-line rules/no-let -- Lookup hit count.
  let lookupHits = 0
  // oxlint-disable-next-line rules/no-let -- Lookup hash.
  let lookupAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Exact lookup loop.
  for (let i = 0; i < 400; i += 1) {
    const k = i % TWO === 0 ? keys[i * 3] : `zzz:none:${i}`
    const v = trieGet(root, k)
    if (v !== undefined) {
      lookupHits += 1
      lookupAcc = (lookupAcc * HASH_MUL + v + TWO) % MOD
    } else {
      lookupAcc = (lookupAcc * HASH_MUL + 1) % MOD
    }
  }
  // oxlint-disable-next-line rules/no-let -- Prefix hit count.
  let prefHits = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Prefix check loop.
  for (let i = 0; i < 200; i += 1) {
    const rem = i % 3
    const p = rem === 0 ? `${ns[i % 8]}:${mids[i % 12]}` : rem === 1 ? `${ns[i % 8]}:` : `nope:${i}`
    if (trieFind(root, p) !== null) {
      prefHits += 1
    }
  }
  // oxlint-disable-next-line rules/no-let -- Autocomplete count.
  let acCnt = 0
  // oxlint-disable-next-line rules/no-let -- Autocomplete hash.
  let acAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Autocomplete query loop.
  for (let p = 0; p < 24; p += 1) {
    const pairs = trieAutocomplete(root, `${ns[p % 8]}:${mids[p % 12]}`, -1)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Pair hash loop.
    for (let i = 0; i < pairs.length; i += 1) {
      acCnt += 1
      acAcc = (acAcc * HASH_MUL + strHash(pairs[i][0]) + pairs[i][1] + 1) % MOD
    }
  }
  // oxlint-disable-next-line rules/no-let -- Limited autocomplete count.
  let limCnt = 0
  // oxlint-disable-next-line rules/no-let -- Limited autocomplete hash.
  let limAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Limited autocomplete loop.
  for (let p = 0; p < 24; p += 1) {
    const prefix = p % TWO === 0 ? `${ns[p % 8]}:` : `${ns[p % 8]}:${mids[(p * 5) % 12]}`
    const pairs = trieAutocomplete(root, prefix, 10)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Pair hash loop.
    for (let i = 0; i < pairs.length; i += 1) {
      limCnt += 1
      limAcc = (limAcc * HASH_MUL + strHash(pairs[i][0]) + pairs[i][1] + 1) % MOD
    }
  }
  // oxlint-disable-next-line rules/no-let -- Keys-with-prefix count.
  let kpCnt = 0
  // oxlint-disable-next-line rules/no-let -- Keys-with-prefix hash.
  let kpAcc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Keys-with-prefix loop.
  for (let p = 0; p < 24; p += 1) {
    const pairs = trieAutocomplete(root, `${ns[p % 8]}:${mids[p % 12]}`, -1)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Key hash loop.
    for (let i = 0; i < pairs.length; i += 1) {
      kpCnt += 1
      kpAcc = (kpAcc * HASH_MUL + strHash(pairs[i][0]) + 1) % MOD
    }
  }
  const sz1 = trieSize(root)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Remove keys loop.
  for (let r = 0; r < 300; r += 1) {
    trieRemove(root, keys[r * 4], 0)
  }
  const remIdx = [0, TWO, 4, 6]
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Remove interior keys loop.
  for (let i = 0; i < remIdx.length; i += 1) {
    const j = remIdx[i]
    trieRemove(root, `${ns[j]}:${mids[j]}`, 0)
  }
  const sz2 = trieSize(root)
  // oxlint-disable-next-line rules/no-let -- Post-remove count.
  let postAcCnt = 0
  // oxlint-disable-next-line rules/no-let -- Post-remove autocomplete hash.
  let postAcAcc = 0
  // oxlint-disable-next-line rules/no-let -- Post-remove keys hash.
  let postKpAcc = 0
  // oxlint-disable-next-line rules/no-let -- Post-remove prefix hits.
  let postPrefHits = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Post-remove query loop.
  for (let p = 0; p < 12; p += 1) {
    const prefix = `${ns[p % 8]}:${mids[p % 12]}`
    const pLim = trieAutocomplete(root, prefix, 8)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Pair hash loop.
    for (let i = 0; i < pLim.length; i += 1) {
      postAcCnt += 1
      postAcAcc = (postAcAcc * HASH_MUL + strHash(pLim[i][0]) + pLim[i][1] + 1) % MOD
    }
    const pAll = trieAutocomplete(root, prefix, -1)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Key hash loop.
    for (let i = 0; i < pAll.length; i += 1) {
      postKpAcc = (postKpAcc * HASH_MUL + strHash(pAll[i][0]) + 1) % MOD
    }
    if (trieFind(root, prefix) !== null) {
      postPrefHits += 1
    }
  }
  return (
    (sz1 * 1_000_003 +
      sz2 * 997 +
      lookupHits * HASH_MUL +
      lookupAcc +
      prefHits * 17 +
      acCnt * 23 +
      acAcc +
      limCnt * 29 +
      limAcc +
      kpCnt * 31 +
      kpAcc +
      postAcCnt * 37 +
      postAcAcc +
      postKpAcc +
      postPrefHits * 41) %
    MOD
  )
}

export const checksum = (benchDag() + benchCyclic() + benchUndir() + benchRbtree() + benchTrie()) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`graph_algo=${checksum}`)
