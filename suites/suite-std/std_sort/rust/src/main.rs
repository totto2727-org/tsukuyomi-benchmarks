use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

#[derive(Clone, Copy)]
struct Item {
    key: i64,
    weight: f64,
    tag: i64,
}

#[inline]
fn next_lcg(s: i64) -> i64 {
    (s * 48_271) % 2_147_483_647
}

fn hash_int_slice(xs: &[i64]) -> i64 {
    let mut acc = 0_i64;
    for &v in xs {
        acc = (acc * 131 + v + 17) % MOD;
    }
    acc
}

fn hash_item_slice(xs: &[Item]) -> i64 {
    let mut acc = 0_i64;
    for it in xs {
        let wi = (it.weight * 4.0) as i64;
        acc = (acc * 131 + it.key * 7 + wi * 13 + it.tag * 19 + 17) % MOD;
    }
    acc
}

fn hash_str_bytes(s: &str) -> i64 {
    let mut acc = 0_i64;
    for &b in s.as_bytes() {
        acc = (acc * 131 + (b as i64) + 1) % MOD;
    }
    acc
}

fn hash_str_slice(xs: &[String]) -> i64 {
    let mut acc = 0_i64;
    for s in xs {
        acc = (acc * 131 + hash_str_bytes(s) + 17) % MOD;
    }
    acc
}

fn bench_uniform() -> i64 {
    let n = black_box(50_000_usize);
    let mut orig = Vec::with_capacity(n);
    let mut s = 1_234_567_i64;
    for _ in 0..n {
        s = next_lcg(s);
        orig.push(s);
    }
    let mut sorted = orig.clone();
    sorted.sort_unstable();
    let h = hash_int_slice(&sorted);
    let mut q_acc = 0_i64;
    let mut qs = 7_654_321_i64;
    for q in 0..10_000_usize {
        let target = if q % 2 == 0 {
            orig[(q * 7919) % n]
        } else {
            qs = next_lcg(qs);
            qs
        };
        let tag = match sorted.binary_search(&target) {
            Ok(idx) if sorted[idx] == target => 3,
            Ok(_) => 9,
            Err(_) => 1,
        };
        q_acc = (q_acc * 131 + tag) % MOD;
    }
    (h * 131 + q_acc) % MOD
}

fn bench_nearly_sorted() -> i64 {
    let n = black_box(50_000_usize);
    let mut arr: Vec<i64> = (0..(n as i64)).collect();
    let mut s = 2_345_671_i64;
    for _ in 0..(n / 50) {
        s = next_lcg(s);
        let u = (s as usize) % n;
        s = next_lcg(s);
        let v = (s as usize) % n;
        arr.swap(u, v);
    }
    arr.sort();
    let h = hash_int_slice(&arr);
    let mut q_acc = 0_i64;
    for q in 0..10_000_usize {
        let target = if q % 2 == 0 {
            ((q * 7919) % n) as i64
        } else {
            (n + q) as i64
        };
        let pos = match arr.binary_search(&target) {
            Ok(idx) => idx as i64,
            Err(_) => -1,
        };
        q_acc = (q_acc * 131 + (pos + 2)) % MOD;
    }
    (h * 131 + q_acc) % MOD
}

fn bench_rev_pipe() -> i64 {
    let n = black_box(50_000_usize);
    let mut arr = Vec::with_capacity(n);
    for i in 0..n {
        let ii = i as i64;
        let v = if i < 25_000 {
            50_000 - ii
        } else if i < 37_500 {
            (ii - 25_000) * 2
        } else {
            (50_000 - ii) * 2 + 1
        };
        arr.push(v);
    }
    arr.sort();
    hash_int_slice(&arr)
}

fn bench_few_unique() -> i64 {
    let n = black_box(50_000_usize);
    let mut arr = Vec::with_capacity(n);
    let mut s = 3_456_781_i64;
    for _ in 0..n {
        s = next_lcg(s);
        arr.push(s % 16);
    }
    arr.sort_unstable();
    hash_int_slice(&arr)
}

fn bench_items_stable() -> i64 {
    let n = black_box(20_000_usize);
    let mut items = Vec::with_capacity(n);
    let mut s = 4_567_891_i64;
    for i in 0..n {
        s = next_lcg(s);
        let key = s % 256;
        let weight = (((s / 256) % 1024) as f64) * 0.25;
        items.push(Item {
            key,
            weight,
            tag: i as i64,
        });
    }
    items.sort_by_key(|it| it.key);
    hash_item_slice(&items)
}

fn bench_items_total() -> i64 {
    let n = black_box(20_000_usize);
    let mut items = Vec::with_capacity(n);
    let mut orig_keys = Vec::with_capacity(n);
    let mut s = 5_678_911_i64;
    for i in 0..n {
        s = next_lcg(s);
        let key = s % 100_000;
        let weight = (((s / 100_000) % 1024) as f64) * 0.25;
        orig_keys.push(key);
        items.push(Item {
            key,
            weight,
            tag: i as i64,
        });
    }
    items.sort_unstable_by(|a, b| a.key.cmp(&b.key).then(a.tag.cmp(&b.tag)));
    let h = hash_item_slice(&items);
    let mut q_acc = 0_i64;
    for q in 0..10_000_usize {
        let (tk, tt) = if q % 2 == 0 {
            let idx = (q * 7919) % n;
            (orig_keys[idx], idx as i64)
        } else {
            (((q * 104_729) % 100_000) as i64, 999_999)
        };
        let pos = match items.binary_search_by(|it| it.key.cmp(&tk).then(it.tag.cmp(&tt))) {
            Ok(idx) => idx as i64,
            Err(_) => -1,
        };
        q_acc = (q_acc * 131 + (pos + 2)) % MOD;
    }
    (h * 131 + q_acc) % MOD
}

fn bench_strings() -> i64 {
    let n = black_box(15_000_usize);
    let mut orig = Vec::with_capacity(n);
    let mut s = 6_789_121_i64;
    for i in 0..n {
        s = next_lcg(s);
        orig.push(format!("k{:06}_{:05}", s % 500_000, i));
    }
    let mut sorted = orig.clone();
    sorted.sort();
    let h = hash_str_slice(&sorted);
    let mut q_acc = 0_i64;
    for q in 0..5_000_usize {
        let target = if q % 2 == 0 {
            orig[(q * 7919) % n].clone()
        } else {
            format!("z{q:06}")
        };
        let pos = match sorted.binary_search(&target) {
            Ok(idx) => idx as i64,
            Err(_) => -1,
        };
        q_acc = (q_acc * 131 + (pos + 2)) % MOD;
    }
    (h * 131 + q_acc) % MOD
}

fn main() {
    let c1 = bench_uniform();
    let c2 = bench_nearly_sorted();
    let c3 = bench_rev_pipe();
    let c4 = bench_few_unique();
    let c5a_stable = bench_items_stable();
    let c5a_total = bench_items_total();
    let c5b_str = bench_strings();
    let total = (c1 + c2 + c3 + c4 + c5a_stable + c5a_total + c5b_str) % MOD;
    println!("std_sort={total}");
}
