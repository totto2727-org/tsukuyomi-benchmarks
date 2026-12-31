///|
const ModVal : Int64 = 1_000_000_000_039L

///|
fn next_lcg(s : Int64) -> Int64 {
  s * 48_271L % 2_147_483_647L
}

///|
fn cluster_start(c : Int) -> Int {
  c * 20 + c * (c - 1) / 2
}

///|
priv struct Edge {
  to : Int
  weight : Int64
}

///|
priv struct PQEntry {
  dist : Int64
  node : Int
} derive(Eq)

///|
impl Compare for PQEntry with compare(self, other) {
  let cd = other.dist.compare(self.dist)
  if cd != 0 {
    cd
  } else {
    other.node.compare(self.node)
  }
}

///|
priv struct Graph {
  directed : Bool
  alive : Array[Bool]
  adj : Array[Array[Edge]]
}

///|
fn new_graph(n : Int, directed : Bool) -> Graph {
  let adj : Array[Array[Edge]] = Array(capacity=n)
  for _i = 0; _i < n; _i = _i + 1 {
    adj.push([])
  }
  Graph::{ directed, alive: Array::make(n, true), adj }
}

///|
fn Graph::has_edge(self : Graph, u : Int, v : Int) -> Bool {
  let edges = self.adj[u]
  for i = 0; i < edges.length(); i = i + 1 {
    if edges[i].to == v {
      return true
    }
  }
  false
}

///|
fn Graph::edge_weight(self : Graph, u : Int, v : Int) -> Int64 {
  let edges = self.adj[u]
  for i = 0; i < edges.length(); i = i + 1 {
    if edges[i].to == v {
      return edges[i].weight
    }
  }
  -1L
}

///|
fn Graph::add_edge(self : Graph, u : Int, v : Int, w : Int64) -> Unit {
  self.adj[u].push(Edge::{ to: v, weight: w })
  if !self.directed && u != v {
    self.adj[v].push(Edge::{ to: u, weight: w })
  }
}

///|
fn Graph::remove_node(self : Graph, rm : Int) -> Unit {
  if !self.alive[rm] {
    return
  }
  self.alive[rm] = false
  self.adj[rm] = []
  for u = 0; u < self.adj.length(); u = u + 1 {
    if !self.alive[u] {
      continue
    }
    let old = self.adj[u]
    let kept : Array[Edge] = Array(capacity=old.length())
    for i = 0; i < old.length(); i = i + 1 {
      if old[i].to != rm {
        kept.push(old[i])
      }
    }
    self.adj[u] = kept
  }
}

///|
fn Graph::node_count(self : Graph) -> Int {
  let mut cnt = 0
  for i = 0; i < self.alive.length(); i = i + 1 {
    if self.alive[i] {
      cnt = cnt + 1
    }
  }
  cnt
}

///|
fn Graph::edge_count(self : Graph) -> Int {
  let mut raw = 0
  for i = 0; i < self.alive.length(); i = i + 1 {
    if self.alive[i] {
      raw = raw + self.adj[i].length()
    }
  }
  if self.directed { raw } else { raw / 2 }
}

///|
fn set_fingerprint(ids : Array[Int]) -> Int64 {
  let mut sum_id = 0L
  let mut xor_id = 0L
  let mut sq_id = 0L
  for i = 0; i < ids.length(); i = i + 1 {
    let id1 = ids[i].to_int64() + 1L
    sum_id = sum_id + id1
    xor_id = xor_id ^ id1
    sq_id = (sq_id + id1 * id1 % 1_000_000_007L) % ModVal
  }
  (ids.length().to_int64() * 1_000_003L + sum_id * 131L + xor_id * 17L + sq_id) % ModVal
}

///|
fn Graph::bfs(self : Graph, start : Int) -> Array[Int] {
  let visited = Array::make(self.alive.length(), false)
  let q : @deque.Deque[Int] = @deque.Deque([], capacity=self.alive.length())
  q.push_back(start)
  visited[start] = true
  let order : Array[Int] = []
  while !q.is_empty() {
    let u = q.pop_front().unwrap()
    order.push(u)
    let edges = self.adj[u]
    for i = 0; i < edges.length(); i = i + 1 {
      let v = edges[i].to
      if !visited[v] {
        visited[v] = true
        q.push_back(v)
      }
    }
  }
  order
}

///|
fn Graph::dfs(self : Graph, start : Int) -> Array[Int] {
  let visited = Array::make(self.alive.length(), false)
  let order : Array[Int] = []
  let stack : Array[(Int, Int)] = [(start, 0)]
  while !stack.is_empty() {
    let (u, idx) = stack.pop().unwrap()
    if idx == 0 && visited[u] {
      continue
    }
    if idx == 0 {
      visited[u] = true
      order.push(u)
    }
    let edges = self.adj[u]
    if idx < edges.length() {
      stack.push((u, idx + 1))
      stack.push((edges[idx].to, 0))
    }
  }
  order
}

///|
fn Graph::topo_sort(self : Graph) -> Array[Int]? {
  let n = self.alive.length()
  let indeg = Array::make(n, 0)
  for u = 0; u < n; u = u + 1 {
    if !self.alive[u] {
      continue
    }
    let edges = self.adj[u]
    for i = 0; i < edges.length(); i = i + 1 {
      indeg[edges[i].to] = indeg[edges[i].to] + 1
    }
  }
  let ready : @deque.Deque[Int] = @deque.Deque([], capacity=n)
  for u = 0; u < n; u = u + 1 {
    if self.alive[u] && indeg[u] == 0 {
      ready.push_back(u)
    }
  }
  let order : Array[Int] = []
  while !ready.is_empty() {
    let u = ready.pop_front().unwrap()
    order.push(u)
    let edges = self.adj[u]
    for i = 0; i < edges.length(); i = i + 1 {
      let v = edges[i].to
      indeg[v] = indeg[v] - 1
      if indeg[v] == 0 {
        ready.push_back(v)
      }
    }
  }
  if order.length() == self.node_count() { Some(order) } else { None }
}

///|
fn Graph::dijkstra(
  self : Graph,
  start : Int,
  goal : Int,
) -> (Array[Int64], Array[Int]?) {
  let n = self.alive.length()
  let dist = Array::make(n, -1L)
  let prev = Array::make(n, -1)
  let settled = Array::make(n, false)
  dist[start] = 0L
  let pq : @priority_queue.PriorityQueue[PQEntry] = @priority_queue.PriorityQueue([])
  pq.push(PQEntry::{ dist: 0L, node: start })
  while !pq.is_empty() {
    let cur = pq.pop().unwrap()
    if settled[cur.node] {
      continue
    }
    settled[cur.node] = true
    if goal >= 0 && cur.node == goal {
      break
    }
    let edges = self.adj[cur.node]
    for i = 0; i < edges.length(); i = i + 1 {
      let e = edges[i]
      if settled[e.to] {
        continue
      }
      let cand = cur.dist + e.weight
      if dist[e.to] < 0L || cand < dist[e.to] {
        dist[e.to] = cand
        prev[e.to] = cur.node
        pq.push(PQEntry::{ dist: cand, node: e.to })
      }
    }
  }
  if goal < 0 || dist[goal] < 0L {
    return (dist, None)
  }
  let rev : Array[Int] = []
  let mut cur = goal
  while true {
    rev.push(cur)
    if cur == start || prev[cur] < 0 {
      break
    }
    cur = prev[cur]
  }
  rev.rev_in_place()
  (dist, Some(rev))
}

///|
fn Graph::kosaraju_scc(self : Graph) -> Array[Array[Int]] {
  let n = self.alive.length()
  let visited = Array::make(n, false)
  let finish : Array[Int] = []
  for start = 0; start < n; start = start + 1 {
    if !self.alive[start] || visited[start] {
      continue
    }
    let stack : Array[(Int, Int)] = [(start, 0)]
    while !stack.is_empty() {
      let (u, idx) = stack.pop().unwrap()
      if idx == 0 && visited[u] {
        continue
      }
      if idx == 0 {
        visited[u] = true
      }
      let edges = self.adj[u]
      if idx < edges.length() {
        stack.push((u, idx + 1))
        stack.push((edges[idx].to, 0))
      } else {
        finish.push(u)
      }
    }
  }
  let rev_adj : Array[Array[Int]] = Array(capacity=n)
  for _i = 0; _i < n; _i = _i + 1 {
    rev_adj.push([])
  }
  for u = 0; u < n; u = u + 1 {
    if !self.alive[u] {
      continue
    }
    let edges = self.adj[u]
    for i = 0; i < edges.length(); i = i + 1 {
      rev_adj[edges[i].to].push(u)
    }
  }
  let visited2 = Array::make(n, false)
  let comps : Array[Array[Int]] = []
  for i = finish.length() - 1; i >= 0; i = i - 1 {
    let start = finish[i]
    if visited2[start] {
      continue
    }
    let comp : Array[Int] = []
    let stack : Array[(Int, Int)] = [(start, 0)]
    while !stack.is_empty() {
      let (u, idx) = stack.pop().unwrap()
      if idx == 0 && visited2[u] {
        continue
      }
      if idx == 0 {
        visited2[u] = true
        comp.push(u)
      }
      let edges = rev_adj[u]
      if idx < edges.length() {
        stack.push((u, idx + 1))
        stack.push((edges[idx], 0))
      }
    }
    comps.push(comp)
  }
  comps
}

///|
fn hash_dists(dist : Array[Int64], limit : Int) -> Int64 {
  let mut acc = 0L
  for i = 0; i < limit; i = i + 1 {
    acc = (acc * 131L + (dist[i] + 2L)) % ModVal
  }
  acc
}

///|
fn bench_dag() -> Int64 {
  let g = new_graph(800, true)
  let mut s = 1_357_913L
  for u = 0; u < 799; u = u + 1 {
    let rem = 799 - u
    let max_off = if rem < 40 { rem } else { 40 }
    let target = if rem < 3 { rem } else { 3 }
    let mut added = 0
    while added < target {
      s = next_lcg(s)
      let v = u + 1 + (s % max_off.to_int64()).to_int()
      if g.has_edge(u, v) {
        continue
      }
      s = next_lcg(s)
      g.add_edge(u, v, 1L + s % 31L)
      added = added + 1
    }
  }
  for i = 795; i < 800; i = i + 1 {
    g.remove_node(i)
  }
  let has_rem = if g.alive[795] { 1L } else { 0L }
  let has_root = if g.alive[0] { 1L } else { 0L }
  let nc = g.node_count().to_int64()
  let ec = g.edge_count().to_int64()
  let n0_deg = g.adj[0].length().to_int64()
  let bfs_fp = set_fingerprint(g.bfs(0))
  let dfs_fp = set_fingerprint(g.dfs(0))
  let mut topo_valid = 0L
  let mut topo_fp = -1L
  let mut cyc = 0L
  match g.topo_sort() {
    Some(ord) => {
      let pos = Array::make(800, -1)
      for idx = 0; idx < ord.length(); idx = idx + 1 {
        pos[ord[idx]] = idx
      }
      let mut ok = true
      for u = 0; u < 800; u = u + 1 {
        if !g.alive[u] {
          continue
        }
        let edges = g.adj[u]
        for i = 0; i < edges.length(); i = i + 1 {
          if pos[u] >= pos[edges[i].to] {
            ok = false
          }
        }
      }
      if ok {
        topo_valid = 1L
      }
      topo_fp = set_fingerprint(ord)
    }
    None => cyc = 1L
  }
  let (dist, _) = g.dijkstra(0, -1)
  let d_acc = hash_dists(dist, 795)
  (nc * 1_000_003L + ec * 131L + n0_deg * 17L + has_rem * 7L + has_root * 3L + bfs_fp + dfs_fp + topo_valid * 19L + topo_fp + cyc * 29L + d_acc) % ModVal
}

///|
fn bench_cyclic() -> Int64 {
  let g = new_graph(800, true)
  let mut s = 2_468_135L
  for c = 0; c < 25; c = c + 1 {
    let lo = cluster_start(c)
    let sz = 20 + c
    for j = 0; j < sz; j = j + 1 {
      let u = lo + j
      let v = lo + (j + 1) % sz
      s = next_lcg(s)
      g.add_edge(u, v, 1L + s % 50L)
    }
    let span = sz - 2
    for j = 0; j < sz; j = j + 1 {
      let u = lo + j
      s = next_lcg(s)
      let off1 = 2 + (s % span.to_int64()).to_int()
      let v1 = lo + (j + off1) % sz
      s = next_lcg(s)
      g.add_edge(u, v1, 1L + s % 50L)
      s = next_lcg(s)
      let off2 = 2 + (s % span.to_int64()).to_int()
      if off2 != off1 {
        let v2 = lo + (j + off2) % sz
        s = next_lcg(s)
        g.add_edge(u, v2, 1L + s % 50L)
      }
    }
  }
  for c = 0; c < 24; c = c + 1 {
    let lo = cluster_start(c)
    let sz1 = 20 + c
    for _b = 0; _b < 6; _b = _b + 1 {
      s = next_lcg(s)
      let u = lo + (s % sz1.to_int64()).to_int()
      s = next_lcg(s)
      let c2 = c + 1 + (s % (24 - c).to_int64()).to_int()
      let sz2 = 20 + c2
      s = next_lcg(s)
      let v = cluster_start(c2) + (s % sz2.to_int64()).to_int()
      if g.has_edge(u, v) {
        continue
      }
      s = next_lcg(s)
      g.add_edge(u, v, 1L + s % 50L)
    }
  }
  g.add_edge(cluster_start(6), cluster_start(3), 17L)
  g.add_edge(cluster_start(18), cluster_start(14), 23L)
  let nc = g.node_count().to_int64()
  let ec = g.edge_count().to_int64()
  let (cyc, topo_err) = match g.topo_sort() {
    None => (1L, 1L)
    Some(_) => (0L, 0L)
  }
  let bfs_fp = set_fingerprint(g.bfs(0))
  let dfs_fp = set_fingerprint(g.dfs(0))
  let (dist, _) = g.dijkstra(0, -1)
  let d_all = hash_dists(dist, 800)
  let mut d_pairs = 0L
  for p = 0; p < 24; p = p + 1 {
    let src = cluster_start(p)
    let dst = cluster_start((p + 5) % 25)
    let (dp, path_opt) = g.dijkstra(src, dst)
    let step_val = match path_opt {
      Some(path) => {
        let ends_ok = path.length() >= 1 && path[0] == src && path[path.length() - 1] == dst
        let mut w_sum = 0L
        let mut edges_ok = true
        for i = 0; i + 1 < path.length(); i = i + 1 {
          let w = g.edge_weight(path[i], path[i + 1])
          if w < 0L {
            edges_ok = false
            break
          }
          w_sum = w_sum + w
        }
        let valid = if ends_ok && edges_ok && w_sum == dp[dst] { 1L } else { 0L }
        dp[dst] * 7L + valid
      }
      None => 1L
    }
    d_pairs = (d_pairs * 131L + step_val) % ModVal
  }
  let comps = g.kosaraju_scc()
  let fps : Array[Int64] = Array(capacity=comps.length())
  for i = 0; i < comps.length(); i = i + 1 {
    fps.push(set_fingerprint(comps[i]))
  }
  fps.sort()
  let mut fp_hash = 0L
  for i = 0; i < fps.length(); i = i + 1 {
    fp_hash = (fp_hash * 131L + fps[i] + 17L) % ModVal
  }
  let scc_hash = (comps.length().to_int64() * 1_000_003L + fp_hash) % ModVal
  (nc * 1_000_003L + ec * 131L + cyc * 7L + topo_err * 13L + bfs_fp + dfs_fp + d_all + d_pairs + scc_hash) % ModVal
}

///|
fn bench_undir() -> Int64 {
  let g = new_graph(400, false)
  let mut s = 9_753_123L
  for i = 0; i < 400; i = i + 1 {
    s = next_lcg(s)
    g.add_edge(i, (i + 1) % 400, 1L + s % 40L)
  }
  let mut added = 0
  while added < 600 {
    s = next_lcg(s)
    let a = (s % 400L).to_int()
    s = next_lcg(s)
    let b = (s % 400L).to_int()
    if a == b || g.has_edge(a, b) {
      continue
    }
    s = next_lcg(s)
    g.add_edge(a, b, 1L + s % 40L)
    added = added + 1
  }
  let nc = g.node_count().to_int64()
  let ec = g.edge_count().to_int64()
  let bfs_fp = set_fingerprint(g.bfs(0))
  let dfs_fp = set_fingerprint(g.dfs(0))
  let (dist, _) = g.dijkstra(0, -1)
  let d_all = hash_dists(dist, 400)
  (nc * 1_000_003L + ec * 131L + bfs_fp + dfs_fp + d_all) % ModVal
}

///|
fn str_hash(s : String) -> Int64 {
  let mut acc = 0L
  for i = 0; i < s.length(); i = i + 1 {
    acc = (acc * 131L + s[i].to_int().to_int64()) % ModVal
  }
  acc
}

///|
fn bench_rbtree() -> Int64 {
  let map : @sorted_map.SortedMap[Int64, Int64] = @sorted_map.SortedMap([])
  let mut s = 3_141_592L
  for i = 0L; i < 2000L; i = i + 1L {
    s = next_lcg(s)
    let k = s % 3000L
    let v = (i * 17L + k) % 1_000_003L
    map.set(k, v)
  }
  let mut hits = 0L
  let mut hit_acc = 0L
  for _q = 0; _q < 1000; _q = _q + 1 {
    s = next_lcg(s)
    let k = s % 3500L
    let has = map.contains(k)
    match map.get(k) {
      Some(v) => {
        if has {
          hits = hits + 1L
        }
        hit_acc = (hit_acc * 131L + v + 2L) % ModVal
      }
      None => hit_acc = (hit_acc * 131L + 1L) % ModVal
    }
  }
  let min1 = match map.first() {
    Some((k, v)) => k * 17L + v
    None => 0L
  }
  let max1 = match map.last() {
    Some((k, v)) => k * 17L + v
    None => 0L
  }
  let mut r1_cnt = 0L
  let mut r1_acc = 0L
  for k, v in map.range(500L, 1500L) {
    r1_cnt = r1_cnt + 1L
    r1_acc = (r1_acc * 131L + k * 7L + v + 1L) % ModVal
  }
  let range1 = (r1_cnt * 1_000_003L + r1_acc) % ModVal
  for _d = 0; _d < 800; _d = _d + 1 {
    s = next_lcg(s)
    map.remove(s % 3000L)
  }
  let sz = map.length().to_int64()
  let min2 = match map.first() {
    Some((k, v)) => k * 17L + v
    None => 0L
  }
  let max2 = match map.last() {
    Some((k, v)) => k * 17L + v
    None => 0L
  }
  let mut r2_cnt = 0L
  let mut r2_acc = 0L
  for k, v in map.range(1000L, 2200L) {
    r2_cnt = r2_cnt + 1L
    r2_acc = (r2_acc * 131L + k * 7L + v + 1L) % ModVal
  }
  let range2 = (r2_cnt * 1_000_003L + r2_acc) % ModVal
  let mut e_acc = 0L
  for kv in map.iter() {
    let (k, v) = kv
    e_acc = (e_acc * 131L + k * 13L + v + 3L) % ModVal
  }
  let mut k_len = 0L
  for _k in map.keys() {
    k_len = k_len + 1L
  }
  let mut v_sum = 0L
  for v in map.values() {
    v_sum = (v_sum + v) % ModVal
  }
  (sz * 1_000_003L + hits * 131L + hit_acc + min1 * 3L + max1 * 5L + range1 + min2 * 7L + max2 * 11L + range2 + e_acc + k_len * 19L + v_sum + 29L) % ModVal
}

///|
priv struct TrieNode {
  mut value : Int64?
  children : @sorted_map.SortedMap[Int, TrieNode]
}

///|
fn new_trie_node() -> TrieNode {
  TrieNode::{ value: None, children: @sorted_map.SortedMap([]) }
}

///|
fn TrieNode::insert(self : TrieNode, key : String, val : Int64) -> Unit {
  let mut cur = self
  for i = 0; i < key.length(); i = i + 1 {
    let b = key[i].to_int()
    match cur.children.get(b) {
      Some(ch) => cur = ch
      None => {
        let ch = new_trie_node()
        cur.children.set(b, ch)
        cur = ch
      }
    }
  }
  cur.value = Some(val)
}

///|
fn TrieNode::find(self : TrieNode, key : String) -> TrieNode? {
  let mut cur = self
  for i = 0; i < key.length(); i = i + 1 {
    let b = key[i].to_int()
    match cur.children.get(b) {
      Some(ch) => cur = ch
      None => return None
    }
  }
  Some(cur)
}

///|
fn TrieNode::get(self : TrieNode, key : String) -> Int64? {
  match self.find(key) {
    Some(n) => n.value
    None => None
  }
}

///|
fn TrieNode::has_prefix(self : TrieNode, prefix : String) -> Bool {
  match self.find(prefix) {
    Some(_) => true
    None => false
  }
}

///|
fn TrieNode::remove(self : TrieNode, key : String, idx : Int) -> Bool {
  if idx >= key.length() {
    self.value = None
  } else {
    let b = key[idx].to_int()
    match self.children.get(b) {
      Some(ch) =>
        if ch.remove(key, idx + 1) {
          self.children.remove(b)
        }
      None => ()
    }
  }
  self.value is None && self.children.is_empty()
}

///|
fn TrieNode::collect(
  self : TrieNode,
  prefix : String,
  limit : Int,
  out : Array[(String, Int64)],
) -> Unit {
  if limit >= 0 && out.length() >= limit {
    return
  }
  match self.value {
    Some(v) => out.push((prefix, v))
    None => ()
  }
  for b, child in self.children.iter2() {
    if limit >= 0 && out.length() >= limit {
      return
    }
    child.collect(prefix + b.unsafe_to_char().to_string(), limit, out)
  }
}

///|
fn TrieNode::autocomplete(
  self : TrieNode,
  prefix : String,
  limit : Int,
) -> Array[(String, Int64)] {
  if limit == 0 {
    return []
  }
  match self.find(prefix) {
    None => []
    Some(node) => {
      let out : Array[(String, Int64)] = []
      node.collect(prefix, limit, out)
      out
    }
  }
}

///|
fn TrieNode::size(self : TrieNode) -> Int64 {
  let mut cnt = match self.value {
    Some(_) => 1L
    None => 0L
  }
  for child in self.children.values() {
    cnt = cnt + child.size()
  }
  cnt
}

///|
fn bench_trie() -> Int64 {
  let ns = ["api", "app", "auth", "cfg", "db", "net", "svc", "sys"]
  let mids = [
    "alpha", "beta", "cache", "core", "data", "edge", "http", "index", "node", "query",
    "route", "store",
  ]
  let trie = new_trie_node()
  for j = 0; j < 8; j = j + 1 {
    trie.insert(ns[j] + ":" + mids[j], (j * 101 + 5).to_int64())
  }
  let mut s = 7_654_321L
  let keys : Array[String] = Array(capacity=1200)
  for i = 0L; i < 1200L; i = i + 1L {
    s = next_lcg(s)
    let ns_idx = (s % 8L).to_int()
    s = next_lcg(s)
    let mid_idx = (s % 12L).to_int()
    s = next_lcg(s)
    let c1 = (97 + (s % 8L).to_int()).unsafe_to_char().to_string()
    s = next_lcg(s)
    let c2 = (97 + (s % 8L).to_int()).unsafe_to_char().to_string()
    s = next_lcg(s)
    let num = s % 50L
    let k = ns[ns_idx] + ":" + mids[mid_idx] + ":" + c1 + c2 + num.to_string()
    let v = (i * 31L + 7L) % 1_000_003L
    trie.insert(k, v)
    keys.push(k)
  }
  let mut lookup_hits = 0L
  let mut lookup_acc = 0L
  for i = 0; i < 400; i = i + 1 {
    let k = if i % 2 == 0 { keys[i * 3] } else { "zzz:none:" + i.to_string() }
    match trie.get(k) {
      Some(v) => {
        lookup_hits = lookup_hits + 1L
        lookup_acc = (lookup_acc * 131L + v + 2L) % ModVal
      }
      None => lookup_acc = (lookup_acc * 131L + 1L) % ModVal
    }
  }
  let mut pref_hits = 0L
  for i = 0; i < 200; i = i + 1 {
    let p = match i % 3 {
      0 => ns[i % 8] + ":" + mids[i % 12]
      1 => ns[i % 8] + ":"
      _ => "nope:" + i.to_string()
    }
    if trie.has_prefix(p) {
      pref_hits = pref_hits + 1L
    }
  }
  let mut ac_cnt = 0L
  let mut ac_acc = 0L
  for p = 0; p < 24; p = p + 1 {
    let prefix = ns[p % 8] + ":" + mids[p % 12]
    let pairs = trie.autocomplete(prefix, -1)
    for i = 0; i < pairs.length(); i = i + 1 {
      let (k, v) = pairs[i]
      ac_cnt = ac_cnt + 1L
      ac_acc = (ac_acc * 131L + str_hash(k) + v + 1L) % ModVal
    }
  }
  let mut lim_cnt = 0L
  let mut lim_acc = 0L
  for p = 0; p < 24; p = p + 1 {
    let prefix = if p % 2 == 0 {
      ns[p % 8] + ":"
    } else {
      ns[p % 8] + ":" + mids[p * 5 % 12]
    }
    let pairs = trie.autocomplete(prefix, 10)
    for i = 0; i < pairs.length(); i = i + 1 {
      let (k, v) = pairs[i]
      lim_cnt = lim_cnt + 1L
      lim_acc = (lim_acc * 131L + str_hash(k) + v + 1L) % ModVal
    }
  }
  let mut kp_cnt = 0L
  let mut kp_acc = 0L
  for p = 0; p < 24; p = p + 1 {
    let prefix = ns[p % 8] + ":" + mids[p % 12]
    let pairs = trie.autocomplete(prefix, -1)
    for i = 0; i < pairs.length(); i = i + 1 {
      let (k, _) = pairs[i]
      kp_cnt = kp_cnt + 1L
      kp_acc = (kp_acc * 131L + str_hash(k) + 1L) % ModVal
    }
  }
  let sz1 = trie.size()
  for r = 0; r < 300; r = r + 1 {
    let _ = trie.remove(keys[r * 4], 0)
  }
  let rem_idx = [0, 2, 4, 6]
  for i = 0; i < rem_idx.length(); i = i + 1 {
    let j = rem_idx[i]
    let _ = trie.remove(ns[j] + ":" + mids[j], 0)
  }
  let sz2 = trie.size()
  let mut post_ac_cnt = 0L
  let mut post_ac_acc = 0L
  let mut post_kp_acc = 0L
  let mut post_pref_hits = 0L
  for p = 0; p < 12; p = p + 1 {
    let prefix = ns[p % 8] + ":" + mids[p % 12]
    let p_lim = trie.autocomplete(prefix, 8)
    for i = 0; i < p_lim.length(); i = i + 1 {
      let (k, v) = p_lim[i]
      post_ac_cnt = post_ac_cnt + 1L
      post_ac_acc = (post_ac_acc * 131L + str_hash(k) + v + 1L) % ModVal
    }
    let p_all = trie.autocomplete(prefix, -1)
    for i = 0; i < p_all.length(); i = i + 1 {
      let (k, _) = p_all[i]
      post_kp_acc = (post_kp_acc * 131L + str_hash(k) + 1L) % ModVal
    }
    if trie.has_prefix(prefix) {
      post_pref_hits = post_pref_hits + 1L
    }
  }
  (sz1 * 1_000_003L + sz2 * 997L + lookup_hits * 131L + lookup_acc + pref_hits * 17L + ac_cnt * 23L + ac_acc + lim_cnt * 29L + lim_acc + kp_cnt * 31L + kp_acc + post_ac_cnt * 37L + post_ac_acc + post_kp_acc + post_pref_hits * 41L) % ModVal
}

///|
pub fn run_graph_algo() -> Int64 {
  let c1 = bench_dag()
  let c2 = bench_cyclic()
  let c3 = bench_undir()
  let c4 = bench_rbtree()
  let c5 = bench_trie()
  (c1 + c2 + c3 + c4 + c5) % ModVal
}
