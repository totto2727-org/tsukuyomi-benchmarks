///|
let mod_val : Int64 = 1000000000039L

///|
fn fib(n : Int64) -> Int64 {
  if n <= 1L {
    n
  } else {
    fib(n - 1L) + fib(n - 2L)
  }
}

///|
fn is_prime(n : Int64) -> Bool {
  if n < 2L {
    return false
  }
  if n == 2L {
    return true
  }
  if n % 2L == 0L {
    return false
  }
  let mut d = 3L
  while d * d <= n {
    if n % d == 0L {
      return false
    }
    d += 2L
  }
  true
}

///|
fn count_primes(limit : Int64) -> Int64 {
  let mut count = 0L
  for p = 2L; p <= limit; p = p + 1L {
    if is_prime(p) {
      count += 1L
    }
  }
  count
}

///|
pub fn run_w1() -> Int64 {
  let f38 = fib(38L)
  let p_count = count_primes(500000L)
  let mut acc = (f38 * 131L + p_count) % mod_val
  for i = 0L; i < 1000000L; i = i + 1L {
    acc = (acc * 131L + i * 31L + 17L) % mod_val
  }
  acc
}

///|
priv enum Tree {
  Leaf
  Node(Int64, Tree, Tree)
}

///|
fn build_tree(n : Int64, seed : Int64) -> Tree {
  if n <= 0L {
    Leaf
  } else {
    let left_n = (n - 1L) / 2L
    let right_n = n - 1L - left_n
    let val = (seed * 131L + n * 17L + 29L) % mod_val
    let left = build_tree(left_n, (seed * 31L + 7L) % mod_val)
    let right = build_tree(right_n, (seed * 37L + 13L) % mod_val)
    Node(val, left, right)
  }
}

///|
fn transform_tree(t : Tree, depth : Int64) -> Tree {
  match t {
    Leaf => Leaf
    Node(val, left, right) => {
      let nv = if depth % 2L == 0L {
        (val * 3L + depth * 11L + 5L) % mod_val
      } else {
        (val * 5L + depth * 7L + 13L) % mod_val
      }
      Node(
        nv,
        transform_tree(left, depth + 1L),
        transform_tree(right, depth + 1L),
      )
    }
  }
}

///|
fn fold_tree(t : Tree, acc : Int64) -> Int64 {
  match t {
    Leaf => (acc * 131L + 1L) % mod_val
    Node(val, left, right) => {
      let a1 = (acc * 131L + val + 17L) % mod_val
      fold_tree(right, fold_tree(left, a1))
    }
  }
}

///|
pub fn run_w2() -> Int64 {
  let t0 = build_tree(200000L, 42L)
  let t1 = transform_tree(t0, 0L)
  fold_tree(t1, 0L)
}

///|
pub fn run_w3() -> Int64 {
  let n = 1000000
  let buf : FixedArray[Int64] = FixedArray::make(n, 0L)
  for i = 0; i < n; i = i + 1 {
    let iv = i.to_int64()
    buf[i] = (iv * 2654435761L + 1013904223L) % 1000000007L
  }
  for i = 0; i < n; i = i + 1 {
    let iv = i.to_int64()
    buf[i] = (buf[i] * 7L + iv % 97L * 13L + 3L) % 1000000007L
  }
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let w = i.to_int64() % 251L + 1L
    acc = (acc * 131L + buf[i] * w + 17L) % mod_val
  }
  acc
}

///|
priv trait ComputeConfig {
  fn multiplier(Self) -> Int64
  fn bias(Self) -> Int64
}

///|
priv struct DefaultConfig {}

///|
impl ComputeConfig for DefaultConfig with fn multiplier(_self) {
  37L
}

///|
impl ComputeConfig for DefaultConfig with fn bias(_self) {
  13L
}

///|
priv trait ResourceTracker {
  fn acquire(Self) -> Unit
  fn release(Self) -> Unit
  fn acquired(Self) -> Int64
  fn released(Self) -> Int64
}

///|
priv struct MemTracker {
  mut acq : Int64
  mut rel : Int64
}

///|
impl ResourceTracker for MemTracker with fn acquire(self) {
  self.acq += 1L
}

///|
impl ResourceTracker for MemTracker with fn release(self) {
  self.rel += 1L
}

///|
impl ResourceTracker for MemTracker with fn acquired(self) {
  self.acq
}

///|
impl ResourceTracker for MemTracker with fn released(self) {
  self.rel
}

///|
priv suberror TaskRejected {
  Rejected(id~ : Int64, code~ : Int64)
}

///|
fn w4_task_body(id : Int64, cfg : &ComputeConfig) -> Int64 raise TaskRejected {
  let mut x = (id + 1L) * cfg.multiplier() + cfg.bias()
  for k = 0L; k < 500L; k = k + 1L {
    x = (x * 131L + k * 7L + id + 17L) % mod_val
  }
  if id % 5L == 0L {
    raise Rejected(id~, code=x % 997L + 1L)
  }
  x
}

///|
fn w4_run_task(
  id : Int64,
  cfg : &ComputeConfig,
  tracker : &ResourceTracker,
) -> Int64 {
  tracker.acquire()
  let res : Result[Int64, TaskRejected] = Ok(w4_task_body(id, cfg)) catch {
    err => Err(err)
  }
  tracker.release()
  match res {
    Ok(v) => v
    Err(Rejected(id=rid, code~)) => (code * 1009L + rid * 29L + 7L) % mod_val
  }
}

///|
pub fn run_w4() -> Int64 {
  let cfg : &ComputeConfig = DefaultConfig::{ }
  let tracker : &ResourceTracker = MemTracker::{ acq: 0L, rel: 0L, }
  let mut acc = 0L
  for i = 0L; i < 64L; i = i + 1L {
    acc = (acc * 131L + w4_run_task(i, cfg, tracker) + 17L) % mod_val
  }
  let acq = tracker.acquired()
  let rel = tracker.released()
  if acq != 64L || rel != 64L {
    return -1L
  }
  (acc + acq * 1000003L + rel * 131L) % mod_val
}

///|
fn fma_f32(x : Float, alpha : Float, b : Float) -> Float {
  Float::from_double(x.to_double() * alpha.to_double() + b.to_double())
}

///|
pub fn run_w5() -> Int64 {
  let b00 : Float = 1.0
  let b01 : Float = 2.0
  let b02 : Float = 3.0
  let b03 : Float = 4.0
  let b10 : Float = 0.5
  let b11 : Float = 0.75
  let b12 : Float = 1.25
  let b13 : Float = 1.5
  let y00 : Float = 0.5
  let y01 : Float = 0.25
  let y02 : Float = 0.125
  let y03 : Float = 0.0625
  let alpha : Float = 0.5
  let mut x0 = b00
  let mut x1 = b01
  let mut x2 = b02
  let mut x3 = b03
  let mut y0 = y00
  let mut y1 = y01
  let mut y2 = y02
  let mut y3 = y03
  let mut acc = 0L
  for i = 0L; i < 200000L; i = i + 1L {
    let even = (acc + i) % 2L == 0L
    let z0 = fma_f32(x0, alpha, if even { b00 } else { b10 })
    let z1 = fma_f32(x1, alpha, if even { b01 } else { b11 })
    let z2 = fma_f32(x2, alpha, if even { b02 } else { b12 })
    let z3 = fma_f32(x3, alpha, if even { b03 } else { b13 })
    let d = z0 * y0 + z1 * y1 + z2 * y2 + z3 * y3
    let di = (d.to_double() * 256.0).to_int64()
    acc = (acc * 131L + di + 17L) % mod_val
    if i % 4L == 3L {
      x0 = b00
      x1 = b01
      x2 = b02
      x3 = b03
      y0 = y00
      y1 = y01
      y2 = y02
      y3 = y03
    } else {
      y0 = x0
      y1 = x1
      y2 = x2
      y3 = x3
      x0 = z0
      x1 = z1
      x2 = z2
      x3 = z3
    }
  }
  acc
}
