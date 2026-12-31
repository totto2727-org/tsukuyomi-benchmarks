use lru::LruCache;
use rand::rngs::SmallRng;
use rand::seq::SliceRandom;
use rand::{Rng, SeedableRng};
use slab::Slab;
use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap, HashSet, VecDeque};
use std::hint::black_box;
use std::num::NonZeroUsize;

const MOD: i64 = 1_000_000_000_039;

#[inline]
fn next_lcg(s: i64) -> i64 {
    (s * 48_271) % 2_147_483_647
}

fn bench_map(n: usize) -> i64 {
    let mut m = HashMap::with_capacity(n);
    for i in 0..n {
        let ii = i as i64;
        m.insert(format!("m{i}"), (ii * 37 + 13) % 1_000_003);
    }
    for i in 0..n {
        if i % 3 == 0 {
            let ii = i as i64;
            m.insert(format!("m{i}"), (ii * 73 + 29) % 1_000_003);
        }
    }
    for i in 0..n {
        if i % 5 == 0 {
            m.remove(&format!("m{i}"));
        }
    }
    let mut acc = 0_i64;
    for i in 0..n {
        let v = m.get(&format!("m{i}")).copied().unwrap_or(-1);
        acc = (acc * 131 + (v + 2)) % MOD;
    }
    (acc * 131 + (m.len() as i64)) % MOD
}

fn bench_persistent_set(n: usize) -> i64 {
    let half = n / 2;
    let limit = n + half;
    let mut a = HashSet::with_capacity(n);
    for i in 0..n {
        a.insert(i as i64);
    }
    for i in 0..n {
        if i % 7 == 0 {
            a.remove(&(i as i64));
        }
    }
    let mut b = HashSet::with_capacity(n);
    for i in half..limit {
        b.insert(i as i64);
    }
    for i in half..limit {
        if i % 11 == 0 {
            b.remove(&(i as i64));
        }
    }
    let u: HashSet<i64> = a.union(&b).copied().collect();
    let d: HashSet<i64> = a.difference(&b).copied().collect();
    let inter: HashSet<i64> = a.intersection(&b).copied().collect();
    let mut acc = 0_i64;
    for i in 0..limit {
        let x = i as i64;
        let b1 = if u.contains(&x) { 1 } else { 0 };
        let b2 = if inter.contains(&x) { 2 } else { 0 };
        let b3 = if d.contains(&x) { 4 } else { 0 };
        acc = (acc * 131 + b1 + b2 + b3 + 1) % MOD;
    }
    (acc * 131 + (u.len() as i64) * 7 + (inter.len() as i64) * 13 + (d.len() as i64) * 19) % MOD
}

fn bench_mutable_set(n: usize) -> i64 {
    let mut s = HashSet::with_capacity(n);
    for i in 0..n {
        s.insert(format!("s{i}"));
    }
    for i in 0..n {
        if i % 4 == 0 {
            s.remove(&format!("s{i}"));
        }
    }
    for i in 0..n {
        if i % 12 == 0 {
            s.insert(format!("s{i}"));
        }
    }
    let mut acc = 0_i64;
    for i in 0..n {
        let bit = if s.contains(&format!("s{i}")) { 3 } else { 1 };
        acc = (acc * 131 + bit) % MOD;
    }
    (acc * 131 + (s.len() as i64)) % MOD
}

fn run_deque_phase(n: usize) -> i64 {
    let mut d = VecDeque::with_capacity(n);
    let mut acc = 0_i64;
    for i in 0..n {
        let ii = i as i64;
        d.push_back((ii * 31 + 7) % 1_000_003);
        if i % 3 == 0 {
            d.push_front(ii);
        }
        if i % 4 == 1
            && let Some(v) = d.pop_front()
        {
            acc = (acc * 131 + v + 1) % MOD;
        }
        if i % 5 == 2
            && let Some(v) = d.pop_back()
        {
            acc = (acc * 131 + v + 3) % MOD;
        }
    }
    let mut step = 0_usize;
    while !d.is_empty() {
        let popped = if step % 2 == 0 {
            d.pop_front()
        } else {
            d.pop_back()
        };
        if let Some(v) = popped {
            acc = (acc * 131 + v + 5) % MOD;
        }
        step += 1;
    }
    acc
}

fn bench_deque() -> i64 {
    let p_acc = run_deque_phase(15_000);
    let m_acc = run_deque_phase(20_000);
    (p_acc * 131 + m_acc) % MOD
}

fn run_heap_phase(n: usize) -> i64 {
    let mut h = BinaryHeap::with_capacity(n);
    let mut acc = 0_i64;
    for i in 0..n {
        let ii = i as i64;
        h.push(Reverse((ii * 2_654_435_761 + 17) % 1_000_003));
        if i % 3 == 2
            && let Some(Reverse(v)) = h.pop()
        {
            acc = (acc * 131 + v + 1) % MOD;
        }
    }
    while let Some(Reverse(v)) = h.pop() {
        acc = (acc * 131 + v + 3) % MOD;
    }
    acc
}

fn bench_heap() -> i64 {
    let p_acc = run_heap_phase(10_000);
    let m_acc = run_heap_phase(20_000);
    (p_acc * 131 + m_acc) % MOD
}

fn bench_slab(n: usize) -> i64 {
    let mut s = Slab::with_capacity(n);
    let mut handles = Vec::with_capacity(n);
    for i in 0..n {
        let ii = i as i64;
        handles.push(s.insert((ii * 41 + 19) % 1_000_003));
    }
    let mut rem_acc = 0_i64;
    for (i, &h) in handles.iter().enumerate() {
        if i % 3 == 0 {
            let v = s.remove(h);
            rem_acc = (rem_acc * 131 + (v + 2)) % MOD;
        }
    }
    let mut reused = 0_i64;
    for k in 0..(n / 3) {
        let h = s.insert(((k as i64) * 97 + 11) % 1_000_003);
        handles[k * 3] = h;
        if h < n {
            reused += 1;
        }
    }
    for (i, &h) in handles.iter().enumerate() {
        if i % 2 == 0
            && let Some(slot) = s.get_mut(h)
        {
            *slot = ((i as i64) * 53 + 7) % 1_000_003;
        }
    }
    for (i, &h) in handles.iter().enumerate() {
        if i % 5 == 0 && s.contains(h) {
            let _ = s.remove(h);
        }
    }
    let mut probe_acc = 0_i64;
    for &h in &handles {
        let v = if s.contains(h) {
            s.get(h).copied().unwrap_or(-1)
        } else {
            -1
        };
        probe_acc = (probe_acc * 131 + (v + 2)) % MOD;
    }
    (rem_acc * 131 + probe_acc + (s.len() as i64) * 7 + reused * 13) % MOD
}

fn bench_cache() -> i64 {
    let cap = 512_usize;
    let mut c = LruCache::new(NonZeroUsize::new(cap).unwrap());
    let mut s = 9_876_543_i64;
    let mut acc = 0_i64;
    let mut hits = 0_i64;
    let mut misses = 0_i64;
    let mut evictions_cap = 0_i64;
    for t in 0..20_000_i64 {
        s = next_lcg(s);
        let hot = (s % 10) < 7;
        s = next_lcg(s);
        let key = if hot { s % 384 } else { 384 + (s % 1664) };
        if let Some(&v) = c.get(&key) {
            hits += 1;
            acc = (acc * 131 + v * 2 + 1) % MOD;
        } else {
            misses += 1;
            let v = (key * 37 + t) % 1_000_003;
            if c.len() >= cap && !c.contains(&key) {
                evictions_cap += 1;
            }
            c.put(key, v);
            acc = (acc * 131 + v * 3 + 2) % MOD;
        }
        if t % 500 == 250 {
            let inv_key = (t / 500) % 512;
            let _ = c.pop(&inv_key);
        }
    }
    (acc * 131 + hits * 7 + misses * 13 + evictions_cap * 19 + (c.len() as i64) * 29) % MOD
}

fn bench_random() -> i64 {
    let mut rng = SmallRng::seed_from_u64(42);
    let mut valid = 0_i64;
    let mut min_v = 1_000_000_i64;
    let mut max_v = -1_i64;
    for _ in 0..20_000 {
        let r = rng.random_range(0..1_000_000_i64);
        if (0..1_000_000).contains(&r) {
            valid += 1;
        }
        if r < min_v {
            min_v = r;
        }
        if r > max_v {
            max_v = r;
        }
    }
    let mut arr: Vec<i64> = (0..20_000_i64).collect();
    arr.shuffle(&mut rng);
    arr.shuffle(&mut rng);
    let mut perm_sum = 0_i64;
    let mut perm_xor = 0_i64;
    let mut perm_sq = 0_i64;
    let mut moved = 0_i64;
    for (i, &v) in arr.iter().enumerate() {
        perm_sum += v;
        perm_xor ^= v;
        perm_sq = (perm_sq + ((v * v) % 1_000_000_007)) % MOD;
        if v != (i as i64) {
            moved = 1;
        }
    }
    let non_deg = if min_v < max_v { 1 } else { 0 };
    (perm_sum % MOD + perm_xor * 131 + perm_sq * 17 + valid * 7 + non_deg * 3 + moved) % MOD
}

fn main() {
    let c1 = bench_map(black_box(10_000));
    let c2 = bench_map(black_box(20_000));
    let c3 = bench_persistent_set(black_box(8_000));
    let c4 = bench_mutable_set(black_box(15_000));
    let c5 = bench_deque();
    let c6 = bench_heap();
    let c7 = bench_slab(black_box(12_000));
    let c8 = bench_cache();
    let c9 = bench_random();
    let total = (c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8 + c9) % MOD;
    println!("collections_core={total}");
}
