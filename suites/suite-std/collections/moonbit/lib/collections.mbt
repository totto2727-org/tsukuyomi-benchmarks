///|
const ModVal : Int64 = 1_000_000_000_039L

///|
fn next_lcg(s : Int64) -> Int64 {
  s * 48_271L % 2_147_483_647L
}

///|
priv struct RevInt64(Int64) derive(Eq)

///|
impl Compare for RevInt64 with compare(self, other) {
  other.0.compare(self.0)
}

///|
fn bench_persistent_map(n : Int) -> Int64 {
  let mut m : @hashmap.HashMap[String, Int64] = @hashmap.new()
  for i = 0; i < n; i = i + 1 {
    m = m.add("m" + i.to_string(), (i.to_int64() * 37L + 13L) % 1_000_003L)
  }
  for i = 0; i < n; i = i + 1 {
    if i % 3 == 0 {
      m = m.add("m" + i.to_string(), (i.to_int64() * 73L + 29L) % 1_000_003L)
    }
  }
  for i = 0; i < n; i = i + 1 {
    if i % 5 == 0 {
      m = m.remove("m" + i.to_string())
    }
  }
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let v = m.get("m" + i.to_string()).unwrap_or(-1L)
    acc = (acc * 131L + (v + 2L)) % ModVal
  }
  (acc * 131L + m.length().to_int64()) % ModVal
}

///|
fn bench_mutable_map(n : Int) -> Int64 {
  let m : Map[String, Int64] = Map([], capacity=n)
  for i = 0; i < n; i = i + 1 {
    m["m" + i.to_string()] = (i.to_int64() * 37L + 13L) % 1_000_003L
  }
  for i = 0; i < n; i = i + 1 {
    if i % 3 == 0 {
      m["m" + i.to_string()] = (i.to_int64() * 73L + 29L) % 1_000_003L
    }
  }
  for i = 0; i < n; i = i + 1 {
    if i % 5 == 0 {
      m.remove("m" + i.to_string())
    }
  }
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let v = m.get("m" + i.to_string()).unwrap_or(-1L)
    acc = (acc * 131L + (v + 2L)) % ModVal
  }
  (acc * 131L + m.length().to_int64()) % ModVal
}

///|
fn bench_persistent_set(n : Int) -> Int64 {
  let half = n / 2
  let limit = n + half
  let mut a : @immut_hashset.HashSet[Int64] = @immut_hashset.new()
  for i = 0; i < n; i = i + 1 {
    a = a.add(i.to_int64())
  }
  for i = 0; i < n; i = i + 1 {
    if i % 7 == 0 {
      a = a.remove(i.to_int64())
    }
  }
  let mut b : @immut_hashset.HashSet[Int64] = @immut_hashset.new()
  for i = half; i < limit; i = i + 1 {
    b = b.add(i.to_int64())
  }
  for i = half; i < limit; i = i + 1 {
    if i % 11 == 0 {
      b = b.remove(i.to_int64())
    }
  }
  let u = a.union(b)
  let d = a.difference(b)
  let inter = a.intersection(b)
  let mut acc = 0L
  for i = 0; i < limit; i = i + 1 {
    let x = i.to_int64()
    let b1 = if u.contains(x) { 1L } else { 0L }
    let b2 = if inter.contains(x) { 2L } else { 0L }
    let b3 = if d.contains(x) { 4L } else { 0L }
    acc = (acc * 131L + b1 + b2 + b3 + 1L) % ModVal
  }
  (acc * 131L + u.length().to_int64() * 7L + inter.length().to_int64() * 13L + d.length().to_int64() * 19L) % ModVal
}

///|
fn bench_mutable_set(n : Int) -> Int64 {
  let s : @hashset.HashSet[String] = @hashset.HashSet([], capacity=n)
  for i = 0; i < n; i = i + 1 {
    s.add("s" + i.to_string())
  }
  for i = 0; i < n; i = i + 1 {
    if i % 4 == 0 {
      s.remove("s" + i.to_string())
    }
  }
  for i = 0; i < n; i = i + 1 {
    if i % 12 == 0 {
      s.add("s" + i.to_string())
    }
  }
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let bit = if s.contains("s" + i.to_string()) { 3L } else { 1L }
    acc = (acc * 131L + bit) % ModVal
  }
  (acc * 131L + s.length().to_int64()) % ModVal
}

///|
fn run_deque_phase(n : Int) -> Int64 {
  let d : @deque.Deque[Int64] = @deque.Deque([], capacity=n)
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    d.push_back((ii * 31L + 7L) % 1_000_003L)
    if i % 3 == 0 {
      d.push_front(ii)
    }
    if i % 4 == 1 {
      match d.pop_front() {
        Some(v) => acc = (acc * 131L + v + 1L) % ModVal
        None => ()
      }
    }
    if i % 5 == 2 {
      match d.pop_back() {
        Some(v) => acc = (acc * 131L + v + 3L) % ModVal
        None => ()
      }
    }
  }
  let mut step = 0
  while !d.is_empty() {
    let popped = if step % 2 == 0 { d.pop_front() } else { d.pop_back() }
    match popped {
      Some(v) => acc = (acc * 131L + v + 5L) % ModVal
      None => ()
    }
    step = step + 1
  }
  acc
}

///|
fn bench_deque() -> Int64 {
  (run_deque_phase(15_000) * 131L + run_deque_phase(20_000)) % ModVal
}

///|
fn run_heap_phase(n : Int) -> Int64 {
  let h : @priority_queue.PriorityQueue[RevInt64] = @priority_queue.PriorityQueue([])
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    h.push(RevInt64((ii * 2_654_435_761L + 17L) % 1_000_003L))
    if i % 3 == 2 {
      match h.pop() {
        Some(RevInt64(v)) => acc = (acc * 131L + v + 1L) % ModVal
        None => ()
      }
    }
  }
  while !h.is_empty() {
    match h.pop() {
      Some(RevInt64(v)) => acc = (acc * 131L + v + 3L) % ModVal
      None => ()
    }
  }
  acc
}

///|
fn bench_heap() -> Int64 {
  (run_heap_phase(10_000) * 131L + run_heap_phase(20_000)) % ModVal
}

///|
fn bench_slab(n : Int) -> Int64 {
  let entries : Array[Int64?] = Array(capacity=n)
  let free : Array[Int] = []
  let mut count = 0
  let handles : Array[Int] = Array(capacity=n)
  for i = 0; i < n; i = i + 1 {
    let v = (i.to_int64() * 41L + 19L) % 1_000_003L
    let h = entries.length()
    entries.push(Some(v))
    count = count + 1
    handles.push(h)
  }
  let mut rem_acc = 0L
  for i = 0; i < n; i = i + 1 {
    if i % 3 == 0 {
      let h = handles[i]
      let v = match entries[h] {
        Some(x) => {
          entries[h] = None
          free.push(h)
          count = count - 1
          x
        }
        None => -1L
      }
      rem_acc = (rem_acc * 131L + (v + 2L)) % ModVal
    }
  }
  let mut reused = 0L
  for k = 0; k < n / 3; k = k + 1 {
    let v = (k.to_int64() * 97L + 11L) % 1_000_003L
    let h = match free.pop() {
      Some(idx) => {
        entries[idx] = Some(v)
        idx
      }
      None => {
        let idx = entries.length()
        entries.push(Some(v))
        idx
      }
    }
    count = count + 1
    handles[k * 3] = h
    if h >= 0 && h < n {
      reused = reused + 1L
    }
  }
  for i = 0; i < n; i = i + 1 {
    if i % 2 == 0 {
      let h = handles[i]
      match entries[h] {
        Some(_) => entries[h] = Some((i.to_int64() * 53L + 7L) % 1_000_003L)
        None => ()
      }
    }
  }
  for i = 0; i < n; i = i + 1 {
    if i % 5 == 0 {
      let h = handles[i]
      match entries[h] {
        Some(_) => {
          entries[h] = None
          free.push(h)
          count = count - 1
        }
        None => ()
      }
    }
  }
  let mut probe_acc = 0L
  for i = 0; i < n; i = i + 1 {
    let h = handles[i]
    let v = entries[h].unwrap_or(-1L)
    probe_acc = (probe_acc * 131L + (v + 2L)) % ModVal
  }
  (rem_acc * 131L + probe_acc + count.to_int64() * 7L + reused * 13L) % ModVal
}

///|
fn lru_unlink(
  prev : Array[Int],
  next : Array[Int],
  head : Ref[Int],
  tail : Ref[Int],
  idx : Int,
) -> Unit {
  let p = prev[idx]
  let nx = next[idx]
  if p >= 0 {
    next[p] = nx
  } else {
    head.val = nx
  }
  if nx >= 0 {
    prev[nx] = p
  } else {
    tail.val = p
  }
  prev[idx] = -1
  next[idx] = -1
}

///|
fn lru_push_back(
  prev : Array[Int],
  next : Array[Int],
  head : Ref[Int],
  tail : Ref[Int],
  idx : Int,
) -> Unit {
  prev[idx] = tail.val
  next[idx] = -1
  if tail.val >= 0 {
    next[tail.val] = idx
  } else {
    head.val = idx
  }
  tail.val = idx
}

///|
fn bench_cache() -> Int64 {
  let cap = 512
  let keys : Array[Int64] = Array::make(cap, 0L)
  let vals : Array[Int64] = Array::make(cap, 0L)
  let prev : Array[Int] = Array::make(cap, -1)
  let next : Array[Int] = Array::make(cap, -1)
  let free : Array[Int] = Array(capacity=cap)
  for i = cap - 1; i >= 0; i = i - 1 {
    free.push(i)
  }
  let head : Ref[Int] = Ref(-1)
  let tail : Ref[Int] = Ref(-1)
  let table : Map[Int64, Int] = Map([], capacity=cap)
  let mut s = 9_876_543L
  let mut acc = 0L
  let mut hits = 0L
  let mut misses = 0L
  let mut evictions_cap = 0L
  for t = 0; t < 20_000; t = t + 1 {
    s = next_lcg(s)
    let hot = s % 10L < 7L
    s = next_lcg(s)
    let key = if hot { s % 384L } else { 384L + s % 1664L }
    match table.get(key) {
      Some(idx) => {
        hits = hits + 1L
        if idx != tail.val {
          lru_unlink(prev, next, head, tail, idx)
          lru_push_back(prev, next, head, tail, idx)
        }
        acc = (acc * 131L + vals[idx] * 2L + 1L) % ModVal
      }
      None => {
        misses = misses + 1L
        let v = (key * 37L + t.to_int64()) % 1_000_003L
        let idx = if table.length() >= cap {
          let victim = head.val
          lru_unlink(prev, next, head, tail, victim)
          table.remove(keys[victim])
          evictions_cap = evictions_cap + 1L
          victim
        } else {
          free.pop().unwrap()
        }
        keys[idx] = key
        vals[idx] = v
        lru_push_back(prev, next, head, tail, idx)
        table[key] = idx
        acc = (acc * 131L + v * 3L + 2L) % ModVal
      }
    }
    if t % 500 == 250 {
      let inv_key = (t / 500 % 512).to_int64()
      match table.get(inv_key) {
        Some(idx) => {
          lru_unlink(prev, next, head, tail, idx)
          table.remove(inv_key)
          free.push(idx)
        }
        None => ()
      }
    }
  }
  (acc * 131L + hits * 7L + misses * 13L + evictions_cap * 19L + table.length().to_int64() * 29L) % ModVal
}

///|
fn bench_random() -> Int64 {
  let seed = Bytes::makei(32, i => (i + 1).to_byte())
  let rng = @random.Rand::chacha8(seed~)
  let mut valid = 0L
  let mut min_v = 1_000_000
  let mut max_v = -1
  for _i = 0; _i < 20_000; _i = _i + 1 {
    let r = rng.int(limit=1_000_000)
    if r >= 0 && r < 1_000_000 {
      valid = valid + 1L
    }
    if r < min_v {
      min_v = r
    }
    if r > max_v {
      max_v = r
    }
  }
  let arr : Array[Int64] = Array(capacity=20_000)
  for i = 0; i < 20_000; i = i + 1 {
    arr.push(i.to_int64())
  }
  arr.shuffle_in_place(rand=lim => rng.int(limit=lim))
  arr.shuffle_in_place(rand=lim => rng.int(limit=lim))
  let mut perm_sum = 0L
  let mut perm_xor = 0L
  let mut perm_sq = 0L
  let mut moved = 0L
  for i = 0; i < 20_000; i = i + 1 {
    let v = arr[i]
    perm_sum = perm_sum + v
    perm_xor = perm_xor ^ v
    perm_sq = (perm_sq + v * v % 1_000_000_007L) % ModVal
    if v != i.to_int64() {
      moved = 1L
    }
  }
  let non_deg = if min_v < max_v { 1L } else { 0L }
  (perm_sum % ModVal + perm_xor * 131L + perm_sq * 17L + valid * 7L + non_deg * 3L + moved) % ModVal
}

///|
pub fn run_collections() -> Int64 {
  let c1 = bench_persistent_map(10_000)
  let c2 = bench_mutable_map(20_000)
  let c3 = bench_persistent_set(8_000)
  let c4 = bench_mutable_set(15_000)
  let c5 = bench_deque()
  let c6 = bench_heap()
  let c7 = bench_slab(12_000)
  let c8 = bench_cache()
  let c9 = bench_random()
  (c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8 + c9) % ModVal
}
