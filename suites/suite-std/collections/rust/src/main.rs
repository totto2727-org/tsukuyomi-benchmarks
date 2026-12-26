use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap, VecDeque};
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

fn bench_maps(n: usize) -> i64 {
    let mut m = HashMap::with_capacity(n);
    for i in 0..n {
        m.insert(format!("k{i}"), ((i as i64) * 37 + 13) % 1_000_003);
    }
    let mut acc = 0_i64;
    for i in 0..n {
        let v = m.get(&format!("k{i}")).copied().unwrap_or(0);
        acc = (acc * 131 + v + 17) % MOD;
    }
    acc
}

fn bench_deque(n: usize) -> i64 {
    let mut d = VecDeque::with_capacity(n + n / 3 + 1);
    for i in 0..n {
        d.push_back(((i as i64) * 31 + 7) % 1_000_003);
        if i % 3 == 0 {
            d.push_front(i as i64);
        }
    }
    let f = d.front().copied().unwrap_or(0);
    let b = d.back().copied().unwrap_or(0);
    ((d.len() as i64) * 1_000_003 + f * 31 + b) % MOD
}

fn bench_heap(n: usize) -> i64 {
    let mut h = BinaryHeap::with_capacity(n);
    for i in 0..n {
        h.push(Reverse(((i as i64) * 2_654_435_761 + 17) % 1_000_003));
    }
    let top = h.peek().map(|r| r.0).unwrap_or(0);
    ((h.len() as i64) * 1_000_003 + top) % MOD
}

fn bench_graph(n: usize) -> i64 {
    let mut adj: HashMap<String, Vec<(String, i64)>> = HashMap::with_capacity(n);
    let mut edges = 0_i64;
    for i in 0..n {
        let u = format!("n{i}");
        let v = format!("n{}", (i + 1) % n);
        let w = format!("n{}", (i + 7) % n);
        let entry = adj.entry(u).or_default();
        entry.push((v, ((i % 17) + 1) as i64));
        entry.push((w, ((i % 13) + 1) as i64));
        edges += 2;
    }
    ((adj.len() as i64) * 1_000_003 + edges * 131) % MOD
}

fn main() {
    let c1 = bench_maps(black_box(20_000));
    let c2 = bench_deque(black_box(20_000));
    let c3 = bench_heap(black_box(20_000));
    let c4 = bench_graph(black_box(1_000));
    let total = (c1 + c2 + c3 + c4) % MOD;
    println!("collections_core={total}");
}
