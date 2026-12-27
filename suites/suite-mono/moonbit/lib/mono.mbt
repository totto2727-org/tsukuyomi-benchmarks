///|
let mod_val : Int64 = 1000000000039L

///|
priv struct Particle {
  x : Double
  y : Double
  vx : Double
  vy : Double
}

///|
priv struct Sample {
  id : Int64
  score : Int64
  weight : Int64
}

///|
priv struct Item {
  key : Int64
  weight : Double
  tag : Int64
}

///|
pub fn run_aos() -> Int64 {
  let n = 250000
  let passes = 12
  let arr : FixedArray[Particle] = FixedArray::make(n, Particle::{
    x: 0.0,
    y: 0.0,
    vx: 0.0,
    vy: 0.0,
  })
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    let s1 = (ii * 2654435761L + 1013904223L) % 1000000007L
    let s2 = (s1 * 1664525L + 1013904223L) % 1000000007L
    let x = (s1 % 1024L).to_double() * 0.25
    let y = (s1 / 1024L % 1024L).to_double() * 0.25
    let vx = (s2 % 63L - 31L).to_double() * 0.125
    let vy = (s2 / 64L % 63L - 31L).to_double() * 0.125
    arr[i] = Particle::{ x, y, vx, vy, }
  }
  for _pass = 0; _pass < passes; _pass = _pass + 1 {
    for i = 0; i < n; i = i + 1 {
      let p = arr[i]
      let nx0 = p.x + p.vx * 0.5
      let ny0 = p.y + p.vy * 0.5
      let (nx, nvx) = if nx0 < 0.0 {
        (0.0 - nx0, 0.0 - p.vx)
      } else if nx0 >= 256.0 {
        (512.0 - nx0, 0.0 - p.vx)
      } else {
        (nx0, p.vx)
      }
      let (ny, nvy0) = if ny0 < 0.0 {
        (0.0 - ny0, 0.0 - p.vy)
      } else if ny0 >= 256.0 {
        (512.0 - ny0, 0.0 - p.vy)
      } else {
        (ny0, p.vy)
      }
      let nvy = if nvy0 - 0.125 < -16.0 { nvy0 + 15.875 } else { nvy0 - 0.125 }
      arr[i] = Particle::{ x: nx, y: ny, vx: nvx, vy: nvy, }
    }
  }
  let mut acc = 0L
  for i = 0; i < n; i = i + 1 {
    let p = arr[i]
    let ix = (p.x * 16.0).to_int64()
    let iy = (p.y * 16.0).to_int64()
    let ivx = ((p.vx + 32.0) * 16.0).to_int64()
    let ivy = ((p.vy + 32.0) * 16.0).to_int64()
    acc = (acc * 131L + ix * 7L + iy * 13L + ivx * 19L + ivy * 29L + 17L) %
      mod_val
  }
  acc
}

///|
fn narrow_u8_pass(inp : FixedArray[Byte], out : FixedArray[Byte]) -> Unit {
  let n = inp.length()
  out[0] = inp[0]
  out[n - 1] = inp[n - 1]
  for i = 1; i < n - 1; i = i + 1 {
    let a = inp[i - 1].to_int64()
    let b = inp[i].to_int64()
    let c = inp[i + 1].to_int64()
    out[i] = ((a + 2L * b + c) / 4L).to_byte()
  }
}

///|
fn narrow_f32_pass(inp : FixedArray[Float], out : FixedArray[Float]) -> Unit {
  let n = inp.length()
  let q : Float = 0.25
  let h : Float = 0.5
  out[0] = inp[0]
  out[n - 1] = inp[n - 1]
  for i = 1; i < n - 1; i = i + 1 {
    out[i] = inp[i - 1] * q + inp[i] * h + inp[i + 1] * q
  }
}

///|
pub fn run_narrow() -> Int64 {
  let n = 1000000
  let src : FixedArray[Byte] = FixedArray::make(n, b'\x00')
  let dst : FixedArray[Byte] = FixedArray::make(n, b'\x00')
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    src[i] = ((ii * 73L + ii / 17L * 31L + 19L) % 251L).to_byte()
  }
  narrow_u8_pass(src, dst)
  narrow_u8_pass(dst, src)
  narrow_u8_pass(src, dst)
  narrow_u8_pass(dst, src)
  let mut acc_u8 = 0L
  for i = 0; i < n; i = i + 1 {
    let w = i.to_int64() % 251L + 1L
    acc_u8 = (acc_u8 * 131L + src[i].to_int64() * w + 17L) % mod_val
  }
  let fsrc : FixedArray[Float] = FixedArray::make(n, 0.0)
  let fdst : FixedArray[Float] = FixedArray::make(n, 0.0)
  let q : Float = 0.25
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    fsrc[i] = Float::from_int64((ii * 53L + 11L) % 64L - 32L) * q
  }
  narrow_f32_pass(fsrc, fdst)
  narrow_f32_pass(fdst, fsrc)
  narrow_f32_pass(fsrc, fdst)
  narrow_f32_pass(fdst, fsrc)
  let mut acc_f32 = 0L
  for i = 0; i < n; i = i + 1 {
    let iv = ((fsrc[i].to_double() + 16.0) * 1024.0).to_int64()
    let w = i.to_int64() % 251L + 1L
    acc_f32 = (acc_f32 * 131L + iv * w + 17L) % mod_val
  }
  (acc_u8 * 1000003L + acc_f32) % mod_val
}

///|
fn[A, B] my_map(arr : Array[A], f : (A) -> B) -> Array[B] {
  let out : Array[B] = Array(capacity=arr.length())
  for i = 0; i < arr.length(); i = i + 1 {
    out.push(f(arr[i]))
  }
  out
}

///|
fn[A] my_filter(arr : Array[A], pred : (A) -> Bool) -> Array[A] {
  let out : Array[A] = Array(capacity=arr.length())
  for i = 0; i < arr.length(); i = i + 1 {
    let item = arr[i]
    if pred(item) {
      out.push(item)
    }
  }
  out
}

///|
fn[A, B] my_fold(arr : Array[A], init : B, f : (B, A) -> B) -> B {
  let mut acc = init
  for i = 0; i < arr.length(); i = i + 1 {
    acc = f(acc, arr[i])
  }
  acc
}

///|
pub fn run_hof() -> Int64 {
  let n = 200000
  let base : Array[Int64] = Array(capacity=n)
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    base.push((ii * 2654435761L + 1013904223L) % 1000003L)
  }
  let a1 = my_map(base, v => (v * 7L + 13L) % 1000003L)
  let a2 = my_filter(a1, v => v % 3L != 0L)
  let a3 = my_map(a2, v => Sample::{
    id: v % 997L,
    score: (v * 11L + 5L) % 1000003L,
    weight: v % 17L + 1L,
  })
  let a4 = my_map(a3, s => Sample::{
    id: s.id,
    score: (s.score * 3L + s.weight * 19L) % 1000003L,
    weight: s.weight + s.id % 5L,
  })
  let a5 = my_filter(a4, s => s.score % 2L == 0L)
  let c1 = my_fold(a5, 0L, (acc, s) => {
    (acc * 131L + s.score * s.weight + s.id + 17L) % mod_val
  })
  let c2 = my_fold(a2, 0L, (acc, v) => (acc * 131L + v + 7L) % mod_val)
  (c1 * 1000003L + c2) % mod_val
}

///|
fn cmp_item(a : Item, b : Item) -> Int64 {
  if a.key < b.key {
    -1L
  } else if a.key > b.key {
    1L
  } else if a.tag < b.tag {
    -1L
  } else if a.tag > b.tag {
    1L
  } else {
    0L
  }
}

///|
fn[T] generic_merge_sort(
  arr : FixedArray[T],
  buf : FixedArray[T],
  lo : Int32,
  hi : Int32,
  cmp : (T, T) -> Int64,
) -> Unit {
  if hi - lo <= 1 {
    return
  }
  let mid = lo + (hi - lo) / 2
  generic_merge_sort(arr, buf, lo, mid, cmp)
  generic_merge_sort(arr, buf, mid, hi, cmp)
  let mut i = lo
  let mut j = mid
  let mut k = lo
  while k < hi {
    if i >= mid {
      buf[k] = arr[j]
      j += 1
    } else if j >= hi || cmp(arr[i], arr[j]) <= 0L {
      buf[k] = arr[i]
      i += 1
    } else {
      buf[k] = arr[j]
      j += 1
    }
    k += 1
  }
  for c = lo; c < hi; c = c + 1 {
    arr[c] = buf[c]
  }
}

///|
fn[T] generic_bsearch(
  arr : FixedArray[T],
  target : T,
  cmp : (T, T) -> Int64,
) -> Int64 {
  let mut lo = 0
  let mut hi = arr.length()
  while lo < hi {
    let mid = lo + (hi - lo) / 2
    let c = cmp(arr[mid], target)
    if c == 0L {
      return mid.to_int64()
    } else if c < 0L {
      lo = mid + 1
    } else {
      hi = mid
    }
  }
  -1L
}

///|
pub fn run_sort() -> Int64 {
  let n = 100000
  let zero = Item::{ key: 0L, weight: 0.0, tag: 0L, }
  let arr : FixedArray[Item] = FixedArray::make(n, zero)
  let buf : FixedArray[Item] = FixedArray::make(n, zero)
  for i = 0; i < n; i = i + 1 {
    let ii = i.to_int64()
    let s = (ii * 2654435761L + 1013904223L) % 1000000007L
    let key = s % 500000L
    let weight = (s / 500000L % 1024L).to_double() * 0.25
    arr[i] = Item::{ key, weight, tag: ii, }
  }
  generic_merge_sort(arr, buf, 0, n, cmp_item)
  let mut s_acc = 0L
  for i = 0; i < n; i = i + 1 {
    let it = arr[i]
    let wi = (it.weight * 4.0).to_int64()
    s_acc = (s_acc * 131L + it.key * 7L + wi * 13L + it.tag * 19L + 17L) %
      mod_val
  }
  let mut q_acc = 0L
  for q = 0; q < n; q = q + 1 {
    let qi = q.to_int64()
    let target = if qi % 2L == 0L {
      let idx = qi * 7919L % n.to_int64()
      let s = (idx * 2654435761L + 1013904223L) % 1000000007L
      Item::{ key: s % 500000L, weight: 0.0, tag: idx, }
    } else {
      Item::{ key: qi * 104729L % 500000L, weight: 0.0, tag: 999999L, }
    }
    let pos = generic_bsearch(arr, target, cmp_item)
    q_acc = (q_acc * 131L + (pos + 2L) + 17L) % mod_val
  }
  (s_acc * 1000003L + q_acc) % mod_val
}
