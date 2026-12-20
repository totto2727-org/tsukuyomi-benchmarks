///|
let mod_val : Int64 = 1_000_000_000_039L

///|
fn fib(n : Int64) -> Int64 {
  if n <= 1L {
    n
  } else {
    fib(n - 1L) + fib(n - 2L)
  }
}

///|
fn is_prime(n : Int32) -> Bool {
  if n < 2 {
    false
  } else if n == 2 {
    true
  } else if n % 2 == 0 {
    false
  } else {
    let mut d = 3
    while d * d <= n {
      if n % d == 0 {
        return false
      }
      d = d + 2
    }
    true
  }
}

///|
pub fn run_w1() -> Int64 {
  let fib38 = fib(38L)
  let mut prime_count = 0L
  for n = 2; n <= 500_000; n = n + 1 {
    if is_prime(n) {
      prime_count = prime_count + 1L
    }
  }
  let mut acc = (fib38 * 131L + prime_count) % mod_val
  for i = 0; i < 1_000_000; i = i + 1 {
    acc = (acc * 131L + i.to_int64() * 31L + 17L) % mod_val
  }
  acc
}

///|
priv enum Tree {
  Leaf
  Node(Int64, Tree, Tree)
}

///|
fn build_tree(n : Int32, seed : Int64) -> Tree {
  if n <= 0 {
    Leaf
  } else {
    let left_n = (n - 1) / 2
    let right_n = n - 1 - left_n
    let v = (seed * 131L + n.to_int64() * 17L + 29L) % mod_val
    let left_seed = (seed * 31L + 7L) % mod_val
    let right_seed = (seed * 37L + 13L) % mod_val
    Node(v, build_tree(left_n, left_seed), build_tree(right_n, right_seed))
  }
}

///|
fn transform_tree(t : Tree, depth : Int32) -> Tree {
  match t {
    Leaf => Leaf
    Node(v, l, r) => {
      let nv = if depth % 2 == 0 {
        (v * 3L + depth.to_int64() * 11L + 5L) % mod_val
      } else {
        (v * 5L + depth.to_int64() * 7L + 13L) % mod_val
      }
      Node(nv, transform_tree(l, depth + 1), transform_tree(r, depth + 1))
    }
  }
}

///|
fn fold_tree(t : Tree, acc : Int64) -> Int64 {
  match t {
    Leaf => (acc * 131L + 1L) % mod_val
    Node(v, l, r) => {
      let a1 = (acc * 131L + v + 17L) % mod_val
      let a2 = fold_tree(l, a1)
      fold_tree(r, a2)
    }
  }
}

///|
pub fn run_w2() -> Int64 {
  let t0 = build_tree(200_000, 42L)
  let t1 = transform_tree(t0, 0)
  fold_tree(t1, 0L)
}

///|
pub fn run_w3() -> Int64 {
  let len = 1_000_000
  let buf_mod = 1_000_000_007L
  let buf : FixedArray[Int64] = FixedArray::make(len, 0L)
  for i = 0; i < len; i = i + 1 {
    buf[i] = (i.to_int64() * 2_654_435_761L + 1_013_904_223L) % buf_mod
  }
  for i = 0; i < len; i = i + 1 {
    buf[i] = (buf[i] * 7L + (i % 97).to_int64() * 13L + 3L) % buf_mod
  }
  let mut acc = 0L
  for i = 0; i < len; i = i + 1 {
    let w = (i % 251 + 1).to_int64()
    acc = (acc * 131L + buf[i] * w + 17L) % mod_val
  }
  acc
}

///|
priv struct ComputeConfig {
  multiplier : () -> Int64
  bias : () -> Int64
}

///|
priv struct ResourceTracker {
  mut acquired : Int64
  mut released : Int64
}

///|
priv suberror TaskRejected {
  TaskRejected(Int64, Int64)
}

///|
priv enum TaskPhase {
  Ready
  Running(Int32, Int64)
  Done(Int64)
}

///|
priv struct TaskState {
  id : Int64
  mut phase : TaskPhase
  mut leased : Bool
}

///|
fn default_config() -> ComputeConfig {
  { multiplier: fn() { 37L }, bias: fn() { 13L }, }
}

///|
fn release_if_leased(tracker : ResourceTracker, task : TaskState) -> Unit {
  if task.leased {
    tracker.released = tracker.released + 1L
    task.leased = false
  }
}

///|
fn[T] acquire_release(
  tracker : ResourceTracker,
  task : TaskState,
  step : () -> T raise TaskRejected,
) -> T raise TaskRejected {
  if !task.leased {
    tracker.acquired = tracker.acquired + 1L
    task.leased = true
  }
  errdefer release_if_leased(tracker, task)
  let out = step()
  if task.phase is Done(_) {
    release_if_leased(tracker, task)
  }
  out
}

///|
fn step_task(
  config : ComputeConfig,
  task : TaskState,
  chunk_size : Int32,
) -> Unit raise TaskRejected {
  let id = task.id
  let total_iters = 500
  match task.phase {
    Ready => {
      let mult = (config.multiplier)()
      let bias = (config.bias)()
      let x0 = (id + 1L) * mult + bias
      task.phase = Running(0, x0)
    }
    Running(start_k, x_in) => {
      let mut x = x_in
      let end_k = if start_k + chunk_size < total_iters {
        start_k + chunk_size
      } else {
        total_iters
      }
      for k = start_k; k < end_k; k = k + 1 {
        x = (x * 131L + k.to_int64() * 7L + id + 17L) % mod_val
      }
      if end_k < total_iters {
        task.phase = Running(end_k, x)
      } else if id % 5L == 0L {
        raise TaskRejected(id, x % 997L + 1L)
      } else {
        task.phase = Done(x)
      }
    }
    Done(_) => ()
  }
}

///|
pub fn run_w4() -> Int64 {
  let config = default_config()
  let tracker : ResourceTracker = { acquired: 0L, released: 0L, }
  let task_count = 64
  let chunk_size = 50
  let tasks : FixedArray[TaskState] = FixedArray::makei(task_count, fn(i) {
    { id: i.to_int64(), phase: Ready, leased: false, }
  })
  let results : FixedArray[Int64] = FixedArray::make(task_count, 0L)
  let mut remaining = task_count
  while remaining > 0 {
    for i = 0; i < task_count; i = i + 1 {
      let task = tasks[i]
      match task.phase {
        Done(_) => ()
        Ready | Running(_, _) =>
          try {
            acquire_release(tracker, task, fn() raise TaskRejected {
              step_task(config, task, chunk_size)
            })
            match task.phase {
              Done(val) => {
                results[i] = val
                remaining = remaining - 1
              }
              Ready | Running(_, _) => ()
            }
          } catch {
            TaskRejected(id, code) => {
              let recovered = (code * 1009L + id * 29L + 7L) % mod_val
              task.phase = Done(recovered)
              results[i] = recovered
              remaining = remaining - 1
            }
          }
      }
    }
  }
  if tracker.acquired != 64L || tracker.released != 64L {
    abort(
      "resource count mismatch: acquired=\{tracker.acquired}, released=\{tracker.released}",
    )
  }
  let mut acc = (tracker.acquired * 1_000_003L + tracker.released * 131L) %
    mod_val
  for i = 0; i < task_count; i = i + 1 {
    acc = (acc * 131L + results[i] + 17L) % mod_val
  }
  acc
}
