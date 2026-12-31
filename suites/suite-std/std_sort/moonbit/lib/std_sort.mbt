///|
const ModVal : Int64 = 1_000_000_000_039L

///|
priv struct Item {
  key : Int64
  weight : Double
  tag : Int64
}

///|
priv struct StableItem {
  key : Int64
  weight : Double
  tag : Int64
}

///|
impl Eq for StableItem with equal(self, other) {
  self.key == other.key
}

///|
impl Compare for StableItem with compare(self, other) {
  self.key.compare(other.key)
}

///|
fn next_lcg(s : Int64) -> Int64 {
  s * 48_271L % 2_147_483_647L
}

///|
fn hash_int_arr(xs : Array[Int64]) -> Int64 {
  let mut acc = 0L
  for i = 0; i < xs.length(); i = i + 1 {
    acc = (acc * 131L + xs[i] + 17L) % ModVal
  }
  acc
}

///|
fn hash_item_arr(xs : Array[Item]) -> Int64 {
  let mut acc = 0L
  for i = 0; i < xs.length(); i = i + 1 {
    let it = xs[i]
    let wi = (it.weight * 4.0).to_int64()
    acc = (acc * 131L + it.key * 7L + wi * 13L + it.tag * 19L + 17L) % ModVal
  }
  acc
}

///|
fn hash_stable_arr(xs : Array[StableItem]) -> Int64 {
  let mut acc = 0L
  for i = 0; i < xs.length(); i = i + 1 {
    let it = xs[i]
    let wi = (it.weight * 4.0).to_int64()
    acc = (acc * 131L + it.key * 7L + wi * 13L + it.tag * 19L + 17L) % ModVal
  }
  acc
}

///|
fn hash_str_bytes(s : String) -> Int64 {
  let mut acc = 0L
  for i = 0; i < s.length(); i = i + 1 {
    acc = (acc * 131L + s[i].to_int().to_int64() + 1L) % ModVal
  }
  acc
}

///|
fn hash_str_arr(xs : Array[String]) -> Int64 {
  let mut acc = 0L
  for i = 0; i < xs.length(); i = i + 1 {
    acc = (acc * 131L + hash_str_bytes(xs[i]) + 17L) % ModVal
  }
  acc
}

///|
fn pad_left_zeros(s : String, width : Int) -> String {
  let mut cur = s
  while cur.length() < width {
    cur = "0" + cur
  }
  cur
}

///|
fn bench_uniform() -> Int64 {
  let n = 50_000
  let orig : Array[Int64] = Array(capacity=n)
  let mut s = 1_234_567L
  for _i = 0; _i < n; _i = _i + 1 {
    s = next_lcg(s)
    orig.push(s)
  }
  let sorted = orig.copy()
  sorted.sort()
  let h = hash_int_arr(sorted)
  let mut q_acc = 0L
  let mut qs = 7_654_321L
  for q = 0; q < 10_000; q = q + 1 {
    let target = if q % 2 == 0 {
      orig[q * 7919 % n]
    } else {
      qs = next_lcg(qs)
      qs
    }
    let tag = match sorted.binary_search(target) {
      Ok(idx) => if sorted[idx] == target { 3L } else { 9L }
      Err(_) => 1L
    }
    q_acc = (q_acc * 131L + tag) % ModVal
  }
  (h * 131L + q_acc) % ModVal
}

///|
fn bench_nearly_sorted() -> Int64 {
  let n = 50_000
  let arr : Array[Int64] = Array(capacity=n)
  for i = 0; i < n; i = i + 1 {
    arr.push(i.to_int64())
  }
  let mut s = 2_345_671L
  for _i = 0; _i < n / 50; _i = _i + 1 {
    s = next_lcg(s)
    let u = (s % n.to_int64()).to_int()
    s = next_lcg(s)
    let v = (s % n.to_int64()).to_int()
    let tmp = arr[u]
    arr[u] = arr[v]
    arr[v] = tmp
  }
  arr.sort()
  let h = hash_int_arr(arr)
  let mut q_acc = 0L
  for q = 0; q < 10_000; q = q + 1 {
    let target = if q % 2 == 0 {
      (q * 7919 % n).to_int64()
    } else {
      (n + q).to_int64()
    }
    let pos = match arr.binary_search(target) {
      Ok(idx) => idx.to_int64()
      Err(_) => -1L
    }
    q_acc = (q_acc * 131L + (pos + 2L)) % ModVal
  }
  (h * 131L + q_acc) % ModVal
}

///|
fn bench_rev_pipe() -> Int64 {
  let n = 50_000
  let arr : Array[Int64] = Array(capacity=n)
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    let v = if i < 25_000 {
      50_000L - ii
    } else if i < 37_500 {
      (ii - 25_000L) * 2L
    } else {
      (50_000L - ii) * 2L + 1L
    }
    arr.push(v)
  }
  arr.sort()
  hash_int_arr(arr)
}

///|
fn bench_few_unique() -> Int64 {
  let n = 50_000
  let arr : Array[Int64] = Array(capacity=n)
  let mut s = 3_456_781L
  for _i = 0; _i < n; _i = _i + 1 {
    s = next_lcg(s)
    arr.push(s % 16L)
  }
  arr.sort()
  hash_int_arr(arr)
}

///|
fn bench_items_stable() -> Int64 {
  let n = 20_000
  let items : Array[StableItem] = Array(capacity=n)
  let mut s = 4_567_891L
  for i = 0; i < n; i = i + 1 {
    s = next_lcg(s)
    let key = s % 256L
    let weight = (s / 256L % 1024L).to_double() * 0.25
    items.push(StableItem::{ key, weight, tag: i.to_int64() })
  }
  items.mut_view().stable_sort()
  hash_stable_arr(items)
}

///|
fn cmp_item_total(a : Item, b : Item) -> Int {
  let ck = a.key.compare(b.key)
  if ck != 0 {
    ck
  } else {
    a.tag.compare(b.tag)
  }
}

///|
fn bench_items_total() -> Int64 {
  let n = 20_000
  let items : Array[Item] = Array(capacity=n)
  let orig_keys : Array[Int64] = Array(capacity=n)
  let mut s = 5_678_911L
  for i = 0; i < n; i = i + 1 {
    s = next_lcg(s)
    let key = s % 100_000L
    let weight = (s / 100_000L % 1024L).to_double() * 0.25
    orig_keys.push(key)
    items.push(Item::{ key, weight, tag: i.to_int64() })
  }
  items.sort_by(cmp_item_total)
  let h = hash_item_arr(items)
  let mut q_acc = 0L
  for q = 0; q < 10_000; q = q + 1 {
    let (tk, tt) = if q % 2 == 0 {
      let idx = q * 7919 % n
      (orig_keys[idx], idx.to_int64())
    } else {
      ((q * 104_729 % 100_000).to_int64(), 999_999L)
    }
    let pos = match items.binary_search_by(it => {
      let ck = it.key.compare(tk)
      if ck != 0 {
        ck
      } else {
        it.tag.compare(tt)
      }
    }) {
      Ok(idx) => idx.to_int64()
      Err(_) => -1L
    }
    q_acc = (q_acc * 131L + (pos + 2L)) % ModVal
  }
  (h * 131L + q_acc) % ModVal
}

///|
fn bench_strings() -> Int64 {
  let n = 15_000
  let orig : Array[String] = Array(capacity=n)
  let mut s = 6_789_121L
  for i = 0; i < n; i = i + 1 {
    s = next_lcg(s)
    let k = pad_left_zeros((s % 500_000L).to_string(), 6)
    let idx = pad_left_zeros(i.to_string(), 5)
    orig.push("k" + k + "_" + idx)
  }
  let sorted = orig.copy()
  sorted.sort()
  let h = hash_str_arr(sorted)
  let mut q_acc = 0L
  for q = 0; q < 5_000; q = q + 1 {
    let target = if q % 2 == 0 {
      orig[q * 7919 % n]
    } else {
      "z" + pad_left_zeros(q.to_string(), 6)
    }
    let pos = match sorted.binary_search(target) {
      Ok(idx) => idx.to_int64()
      Err(_) => -1L
    }
    q_acc = (q_acc * 131L + (pos + 2L)) % ModVal
  }
  (h * 131L + q_acc) % ModVal
}

///|
pub fn run_std_sort() -> Int64 {
  let c1 = bench_uniform()
  let c2 = bench_nearly_sorted()
  let c3 = bench_rev_pipe()
  let c4 = bench_few_unique()
  let c5a_stable = bench_items_stable()
  let c5a_total = bench_items_total()
  let c5b_str = bench_strings()
  (c1 + c2 + c3 + c4 + c5a_stable + c5a_total + c5b_str) % ModVal
}
