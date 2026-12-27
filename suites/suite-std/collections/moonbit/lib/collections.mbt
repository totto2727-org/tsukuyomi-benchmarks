///|
const ModVal : Int64 = 1_000_000_000_039L

///|
fn min_heap_push(heap : Array[Int64], value : Int64) -> Unit {
  heap.push(value)
  let mut i = heap.length() - 1
  while i > 0 {
    let parent = (i - 1) / 2
    if heap[parent] <= heap[i] {
      break
    }
    let tmp = heap[parent]
    heap[parent] = heap[i]
    heap[i] = tmp
    i = parent
  }
}

///|
fn bench_maps(n : Int32) -> Int64 {
  let m : Map[String, Int64] = Map([], capacity=n)
  for i = 0; i < n; i = i + 1 {
    let key = "k" + i.to_string()
    m[key] = (i.to_int64() * 37L + 13L) % 1_000_003L
  }
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let key = "k" + i.to_string()
    let v = m.get(key).unwrap_or(0L)
    acc = (acc * 131L + v + 17L) % ModVal
  }
  acc
}

///|
fn bench_deque(n : Int32) -> Int64 {
  let d : @deque.Deque[Int64] = @deque.Deque([], capacity=n + n / 3 + 1)
  for i = 0; i < n; i = i + 1 {
    d.push_back((i.to_int64() * 31L + 7L) % 1_000_003L)
    if i % 3 == 0 {
      d.push_front(i.to_int64())
    }
  }
  let f = d.front().unwrap_or(0L)
  let b = d.back().unwrap_or(0L)
  (d.length().to_int64() * 1_000_003L + f * 31L + b) % ModVal
}

///|
fn bench_heap(n : Int32) -> Int64 {
  let heap : Array[Int64] = Array(capacity=n)
  for i = 0; i < n; i = i + 1 {
    min_heap_push(heap, (i.to_int64() * 2_654_435_761L + 17L) % 1_000_003L)
  }
  let top = if heap.length() > 0 { heap[0] } else { 0L }
  (heap.length().to_int64() * 1_000_003L + top) % ModVal
}

///|
fn bench_graph(n : Int32) -> Int64 {
  let adj : Map[String, Array[(String, Int64)]] = Map([], capacity=n)
  let mut edges = 0L
  for i = 0; i < n; i = i + 1 {
    let u = "n" + i.to_string()
    let v = "n" + ((i + 1) % n).to_string()
    let w = "n" + ((i + 7) % n).to_string()
    let list = match adj.get(u) {
      Some(existing) => existing
      None => {
        let created : Array[(String, Int64)] = []
        adj[u] = created
        created
      }
    }
    list.push((v, (i % 17 + 1).to_int64()))
    list.push((w, (i % 13 + 1).to_int64()))
    edges = edges + 2L
  }
  (adj.length().to_int64() * 1_000_003L + edges * 131L) % ModVal
}

///|
pub fn run_collections() -> Int64 {
  let c1 = bench_maps(20_000)
  let c2 = bench_deque(20_000)
  let c3 = bench_heap(20_000)
  let c4 = bench_graph(1_000)
  (c1 + c2 + c3 + c4) % ModVal
}
