use std::env;
use std::hint::black_box;
use std::sync::atomic::{AtomicI64, Ordering};

const MOD: i64 = 1_000_000_000_039;

fn fib(n: i64) -> i64 {
    if n <= 1 { n } else { fib(n - 1) + fib(n - 2) }
}

fn is_prime(n: i64) -> bool {
    if n < 2 {
        return false;
    }
    if n == 2 {
        return true;
    }
    if n % 2 == 0 {
        return false;
    }
    let mut d = 3_i64;
    while d * d <= n {
        if n % d == 0 {
            return false;
        }
        d += 2;
    }
    true
}

fn count_primes(limit: i64) -> i64 {
    let mut count = 0_i64;
    for p in 2..=limit {
        if is_prime(p) {
            count += 1;
        }
    }
    count
}

fn w1_pure_cpu() -> i64 {
    let f38 = fib(black_box(38));
    let p_count = count_primes(black_box(500_000));
    let iters = black_box(1_000_000_i64);
    let mut acc = (f38 * 131 + p_count) % MOD;
    for i in 0..iters {
        acc = (acc * 131 + i * 31 + 17) % MOD;
    }
    acc
}

type Tree = Option<Box<Node>>;

struct Node {
    val: i64,
    left: Tree,
    right: Tree,
}

fn build_tree(n: i64, seed: i64) -> Tree {
    if n <= 0 {
        None
    } else {
        let left_n = (n - 1) / 2;
        let right_n = n - 1 - left_n;
        let val = (seed * 131 + n * 17 + 29) % MOD;
        let left = build_tree(left_n, (seed * 31 + 7) % MOD);
        let right = build_tree(right_n, (seed * 37 + 13) % MOD);
        Some(Box::new(Node { val, left, right }))
    }
}

fn transform_tree(t: &Tree, depth: i64) -> Tree {
    match t.as_deref() {
        None => None,
        Some(Node { val, left, right }) => {
            let nv = if depth % 2 == 0 {
                (val * 3 + depth * 11 + 5) % MOD
            } else {
                (val * 5 + depth * 7 + 13) % MOD
            };
            Some(Box::new(Node {
                val: nv,
                left: transform_tree(left, depth + 1),
                right: transform_tree(right, depth + 1),
            }))
        }
    }
}

fn fold_tree(t: &Tree, acc: i64) -> i64 {
    match t.as_deref() {
        None => (acc * 131 + 1) % MOD,
        Some(Node { val, left, right }) => {
            let a1 = (acc * 131 + val + 17) % MOD;
            fold_tree(right, fold_tree(left, a1))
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
        let iv = i as i64;
        buf.push((iv * 2_654_435_761 + 1_013_904_223) % 1_000_000_007);
    }
    for (i, slot) in buf.iter_mut().enumerate() {
        let iv = i as i64;
        *slot = (*slot * 7 + (iv % 97) * 13 + 3) % 1_000_000_007;
    }
    let mut acc = 0_i64;
    for (i, &v) in buf.iter().enumerate() {
        let w = ((i as i64) % 251) + 1;
        acc = (acc * 131 + v * w + 17) % MOD;
    }
    acc
}

trait ComputeConfig {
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

trait ResourceTracker {
    fn acquire(&self);
    fn release(&self);
    fn acquired(&self) -> i64;
    fn released(&self) -> i64;
}

struct AtomicTracker {
    acq: AtomicI64,
    rel: AtomicI64,
}

impl ResourceTracker for AtomicTracker {
    fn acquire(&self) {
        self.acq.fetch_add(1, Ordering::AcqRel);
    }
    fn release(&self) {
        self.rel.fetch_add(1, Ordering::AcqRel);
    }
    fn acquired(&self) -> i64 {
        self.acq.load(Ordering::Acquire)
    }
    fn released(&self) -> i64 {
        self.rel.load(Ordering::Acquire)
    }
}

struct Guard<'a>(&'a dyn ResourceTracker);
impl Drop for Guard<'_> {
    fn drop(&mut self) {
        self.0.release();
    }
}

enum TaskError {
    Rejected { id: i64, code: i64 },
}

fn w4_run_task(id: i64, cfg: &dyn ComputeConfig, tracker: &dyn ResourceTracker) -> i64 {
    tracker.acquire();
    let _g = Guard(tracker);
    let mut x = (id + 1) * cfg.multiplier() + cfg.bias();
    for k in 0..500_i64 {
        x = (x * 131 + k * 7 + id + 17) % MOD;
    }
    let outcome: Result<i64, TaskError> = if id % 5 == 0 {
        Err(TaskError::Rejected {
            id,
            code: (x % 997) + 1,
        })
    } else {
        Ok(x)
    };
    match outcome {
        Ok(v) => v,
        Err(TaskError::Rejected { id: rid, code }) => (code * 1009 + rid * 29 + 7) % MOD,
    }
}

fn w4_effect_handlers() -> i64 {
    let cfg = DefaultConfig;
    let tracker = AtomicTracker {
        acq: AtomicI64::new(0),
        rel: AtomicI64::new(0),
    };
    let n = black_box(64_i64);
    let mut acc = 0_i64;
    for i in 0..n {
        acc = (acc * 131 + w4_run_task(i, &cfg, &tracker) + 17) % MOD;
    }
    let acq = tracker.acquired();
    let rel = tracker.released();
    assert_eq!(acq, 64);
    assert_eq!(rel, 64);
    (acc + acq * 1_000_003 + rel * 131) % MOD
}

fn w5_simd_math() -> i64 {
    let bias0 = black_box([1.0_f32, 2.0, 3.0, 4.0]);
    let bias1 = black_box([0.5_f32, 0.75, 1.25, 1.5]);
    let y0 = black_box([0.5_f32, 0.25, 0.125, 0.0625]);
    let alpha = black_box(0.5_f32);
    let mut x = bias0;
    let mut y = y0;
    let mut acc = 0_i64;
    for i in 0..black_box(200_000_i64) {
        let b = if (acc + i) % 2 == 0 { bias0 } else { bias1 };
        let z = [
            x[0].mul_add(alpha, b[0]),
            x[1].mul_add(alpha, b[1]),
            x[2].mul_add(alpha, b[2]),
            x[3].mul_add(alpha, b[3]),
        ];
        let d = z[0] * y[0] + z[1] * y[1] + z[2] * y[2] + z[3] * y[3];
        let di = (d * 256.0_f32) as i64;
        acc = (acc * 131 + di + 17) % MOD;
        if i % 4 == 3 {
            x = bias0;
            y = y0;
        } else {
            y = x;
            x = z;
        }
    }
    acc
}

fn main() {
    let mode = env::args().nth(1).unwrap_or_else(|| "all".to_string());
    match mode.as_str() {
        "w1" => println!("w1_pure_cpu={}", w1_pure_cpu()),
        "w2" => println!("w2_adt_memory={}", w2_adt_memory()),
        "w3" => println!("w3_buffer_scan={}", w3_buffer_scan()),
        "w4" => println!("w4_effect_handlers={}", w4_effect_handlers()),
        "w5" => println!("w5_simd_math={}", w5_simd_math()),
        _ => {
            println!("w1_pure_cpu={}", w1_pure_cpu());
            println!("w2_adt_memory={}", w2_adt_memory());
            println!("w3_buffer_scan={}", w3_buffer_scan());
            println!("w4_effect_handlers={}", w4_effect_handlers());
            println!("w5_simd_math={}", w5_simd_math());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn canonical_checksums_stable() {
        assert_eq!(w1_pure_cpu(), 872_746_227_152);
        assert_eq!(w2_adt_memory(), 397_279_225_400);
        assert_eq!(w3_buffer_scan(), 808_221_520_636);
        assert_eq!(w4_effect_handlers(), 331_736_786_331);
        assert_eq!(w5_simd_math(), 670_937_163_787);
    }
}
