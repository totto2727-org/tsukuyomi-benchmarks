use std::env;
use std::hint::black_box;
use std::sync::atomic::{AtomicI64, Ordering};
use std::thread;

const MOD: i64 = 1_000_000_000_039;

fn fib(n: i64) -> i64 {
    if n <= 1 {
        n
    } else {
        fib(n - 1) + fib(n - 2)
    }
}

fn is_prime(n: i64) -> bool {
    if n < 2 {
        false
    } else if n == 2 {
        true
    } else if n % 2 == 0 {
        false
    } else {
        let mut d: i64 = 3;
        while d * d <= n {
            if n % d == 0 {
                return false;
            }
            d += 2;
        }
        true
    }
}

fn count_primes(limit: i64) -> i64 {
    let mut count: i64 = 0;
    let mut p: i64 = 2;
    while p <= limit {
        if is_prime(p) {
            count += 1;
        }
        p += 1;
    }
    count
}

fn w1_pure_cpu() -> i64 {
    let fib38 = fib(black_box(38));
    let prime_count = count_primes(black_box(500_000));
    let iters = black_box(1_000_000_i64);
    let mut acc = (fib38 * 131 + prime_count) % MOD;
    for i in 0..iters {
        acc = (acc * 131 + i * 31 + 17) % MOD;
    }
    acc
}

enum Tree {
    Leaf,
    Node {
        val: i64,
        left: Box<Tree>,
        right: Box<Tree>,
    },
}

fn build_tree(n: i64, seed: i64) -> Tree {
    if n <= 0 {
        Tree::Leaf
    } else {
        let left_n = (n - 1) / 2;
        let right_n = n - 1 - left_n;
        let v = (seed * 131 + n * 17 + 29) % MOD;
        let left_seed = (seed * 31 + 7) % MOD;
        let right_seed = (seed * 37 + 13) % MOD;
        Tree::Node {
            val: v,
            left: Box::new(build_tree(left_n, left_seed)),
            right: Box::new(build_tree(right_n, right_seed)),
        }
    }
}

fn transform_tree(t: &Tree, depth: i64) -> Tree {
    match t {
        Tree::Leaf => Tree::Leaf,
        Tree::Node { val, left, right } => {
            let nv = if depth % 2 == 0 {
                (val * 3 + depth * 11 + 5) % MOD
            } else {
                (val * 5 + depth * 7 + 13) % MOD
            };
            Tree::Node {
                val: nv,
                left: Box::new(transform_tree(left, depth + 1)),
                right: Box::new(transform_tree(right, depth + 1)),
            }
        }
    }
}

fn fold_tree(t: &Tree, acc: i64) -> i64 {
    match t {
        Tree::Leaf => (acc * 131 + 1) % MOD,
        Tree::Node { val, left, right } => {
            let a1 = (acc * 131 + val + 17) % MOD;
            let a2 = fold_tree(left, a1);
            fold_tree(right, a2)
        }
    }
}

fn w2_adt_memory() -> i64 {
    let t0 = build_tree(black_box(200_000), black_box(42));
    let t1 = transform_tree(&t0, 0);
    fold_tree(&t1, 0)
}

fn w3_buffer_scan() -> i64 {
    let len = black_box(1_000_000_usize);
    let mut buf = Vec::<i64>::with_capacity(len);
    for i in 0..len {
        let i64_val = i as i64;
        buf.push((i64_val * 2_654_435_761 + 1_013_904_223) % 1_000_000_007);
    }
    for (i, slot) in buf.iter_mut().enumerate() {
        let i64_val = i as i64;
        *slot = (*slot * 7 + (i64_val % 97) * 13 + 3) % 1_000_000_007;
    }
    let mut acc: i64 = 0;
    for (i, &val) in buf.iter().enumerate() {
        let w = ((i as i64) % 251) + 1;
        acc = (acc * 131 + val * w + 17) % MOD;
    }
    acc
}

trait ComputeConfig: Send + Sync {
    fn multiplier(&self) -> i64;
    fn bias(&self) -> i64;
}

struct DefaultConfig;

impl ComputeConfig for DefaultConfig {
    fn multiplier(&self) -> i64 {
        37
    }

    fn bias(&self) -> i64 {
        13
    }
}

trait ResourceTracker: Send + Sync {
    fn acquire(&self);
    fn release(&self);
    fn acquired(&self) -> i64;
    fn released(&self) -> i64;
}

struct AtomicResourceTracker {
    acquired_count: AtomicI64,
    released_count: AtomicI64,
}

impl AtomicResourceTracker {
    fn new() -> Self {
        Self {
            acquired_count: AtomicI64::new(0),
            released_count: AtomicI64::new(0),
        }
    }
}

impl ResourceTracker for AtomicResourceTracker {
    fn acquire(&self) {
        self.acquired_count.fetch_add(1, Ordering::AcqRel);
    }

    fn release(&self) {
        self.released_count.fetch_add(1, Ordering::AcqRel);
    }

    fn acquired(&self) -> i64 {
        self.acquired_count.load(Ordering::Acquire)
    }

    fn released(&self) -> i64 {
        self.released_count.load(Ordering::Acquire)
    }
}

enum TaskError {
    TaskRejected { id: i64, code: i64 },
}

struct ScopeGuard<'a> {
    tracker: &'a dyn ResourceTracker,
}

impl<'a> ScopeGuard<'a> {
    fn new(tracker: &'a dyn ResourceTracker) -> Self {
        tracker.acquire();
        Self { tracker }
    }
}

impl Drop for ScopeGuard<'_> {
    fn drop(&mut self) {
        self.tracker.release();
    }
}

fn acquire_release<T, F>(tracker: &dyn ResourceTracker, body: F) -> Result<T, TaskError>
where
    F: FnOnce() -> Result<T, TaskError>,
{
    let _guard = ScopeGuard::new(tracker);
    body()
}

fn run_task(id: i64, config: &dyn ComputeConfig, tracker: &dyn ResourceTracker) -> i64 {
    let outcome = acquire_release(tracker, || {
        let mult = config.multiplier();
        let bias = config.bias();
        let mut x = (id + 1) * mult + bias;
        for k in 0..500_i64 {
            x = (x * 131 + k * 7 + id + 17) % MOD;
        }
        if id % 5 == 0 {
            Err(TaskError::TaskRejected {
                id,
                code: (x % 997) + 1,
            })
        } else {
            Ok(x)
        }
    });

    match outcome {
        Ok(v) => v,
        Err(TaskError::TaskRejected { id, code }) => (code * 1009 + id * 29 + 7) % MOD,
    }
}

fn w4_effect_concurrency() -> i64 {
    let config = DefaultConfig;
    let config_ref: &dyn ComputeConfig = &config;
    let tracker = AtomicResourceTracker::new();
    let tracker_ref: &dyn ResourceTracker = &tracker;
    let task_count = black_box(64_i64);

    let results: Vec<i64> = thread::scope(|s| {
        let handles: Vec<_> = (0..task_count)
            .map(|id| s.spawn(move || run_task(id, config_ref, tracker_ref)))
            .collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let acq = tracker.acquired();
    let rel = tracker.released();
    assert_eq!(acq, 64);
    assert_eq!(rel, 64);

    let mut acc = (acq * 1_000_003 + rel * 131) % MOD;
    for v in results {
        acc = (acc * 131 + v + 17) % MOD;
    }
    acc
}

fn main() {
    let arg = env::args().nth(1).unwrap_or_else(|| "all".to_string());
    match arg.as_str() {
        "w1" => println!("w1_pure_cpu={}", w1_pure_cpu()),
        "w2" => println!("w2_adt_memory={}", w2_adt_memory()),
        "w3" => println!("w3_buffer_scan={}", w3_buffer_scan()),
        "w4" => println!("w4_effect_concurrency={}", w4_effect_concurrency()),
        "all" => {
            println!("w1_pure_cpu={}", w1_pure_cpu());
            println!("w2_adt_memory={}", w2_adt_memory());
            println!("w3_buffer_scan={}", w3_buffer_scan());
            println!("w4_effect_concurrency={}", w4_effect_concurrency());
        }
        other => {
            eprintln!("unknown workload: {other} (expected w1, w2, w3, w4, or all)");
            std::process::exit(1);
        }
    }
}
