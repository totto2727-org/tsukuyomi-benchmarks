use std::env;
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

#[derive(Clone, Copy)]
struct Particle {
    x: f64,
    y: f64,
    vx: f64,
    vy: f64,
}

#[derive(Clone, Copy)]
struct Sample {
    id: i64,
    score: i64,
    weight: i64,
}

#[derive(Clone, Copy)]
struct Item {
    key: i64,
    weight: f64,
    tag: i64,
}

fn mono_aos_struct_scan() -> i64 {
    let n = black_box(250_000_usize);
    let passes = black_box(12_usize);
    let mut arr = Vec::<Particle>::with_capacity(n);
    for i in 0..n {
        let ii = i as i64;
        let s1 = (ii * 2_654_435_761 + 1_013_904_223) % 1_000_000_007;
        let s2 = (s1 * 1_664_525 + 1_013_904_223) % 1_000_000_007;
        let x = ((s1 % 1024) as f64) * 0.25;
        let y = (((s1 / 1024) % 1024) as f64) * 0.25;
        let vx = (((s2 % 63) - 31) as f64) * 0.125;
        let vy = ((((s2 / 64) % 63) - 31) as f64) * 0.125;
        arr.push(Particle { x, y, vx, vy });
    }
    for _ in 0..passes {
        for p in &mut arr {
            let nx0 = p.x + p.vx * 0.5;
            let ny0 = p.y + p.vy * 0.5;
            let (nx, nvx) = if nx0 < 0.0 {
                (0.0 - nx0, 0.0 - p.vx)
            } else if nx0 >= 256.0 {
                (512.0 - nx0, 0.0 - p.vx)
            } else {
                (nx0, p.vx)
            };
            let (ny, nvy0) = if ny0 < 0.0 {
                (0.0 - ny0, 0.0 - p.vy)
            } else if ny0 >= 256.0 {
                (512.0 - ny0, 0.0 - p.vy)
            } else {
                (ny0, p.vy)
            };
            let nvy = if nvy0 - 0.125 < -16.0 {
                nvy0 + 15.875
            } else {
                nvy0 - 0.125
            };
            *p = Particle {
                x: nx,
                y: ny,
                vx: nvx,
                vy: nvy,
            };
        }
    }
    let mut acc = 0_i64;
    for p in &arr {
        let ix = (p.x * 16.0) as i64;
        let iy = (p.y * 16.0) as i64;
        let ivx = ((p.vx + 32.0) * 16.0) as i64;
        let ivy = ((p.vy + 32.0) * 16.0) as i64;
        acc = (acc * 131 + ix * 7 + iy * 13 + ivx * 19 + ivy * 29 + 17) % MOD;
    }
    acc
}

fn narrow_u8_pass(inp: &[u8], out: &mut [u8]) {
    let n = inp.len();
    out[0] = inp[0];
    out[n - 1] = inp[n - 1];
    for i in 1..(n - 1) {
        let a = inp[i - 1] as i64;
        let b = inp[i] as i64;
        let c = inp[i + 1] as i64;
        out[i] = ((a + 2 * b + c) / 4) as u8;
    }
}

fn narrow_f32_pass(inp: &[f32], out: &mut [f32]) {
    let n = inp.len();
    out[0] = inp[0];
    out[n - 1] = inp[n - 1];
    for i in 1..(n - 1) {
        out[i] = inp[i - 1] * 0.25_f32 + inp[i] * 0.5_f32 + inp[i + 1] * 0.25_f32;
    }
}

fn mono_narrow_array_i8_f32() -> i64 {
    let n = black_box(1_000_000_usize);
    let mut src = Vec::<u8>::with_capacity(n);
    let mut dst = vec![0_u8; n];
    for i in 0..n {
        let ii = i as i64;
        src.push(((ii * 73 + (ii / 17) * 31 + 19) % 251) as u8);
    }
    narrow_u8_pass(&src, &mut dst);
    narrow_u8_pass(&dst, &mut src);
    narrow_u8_pass(&src, &mut dst);
    narrow_u8_pass(&dst, &mut src);
    let mut acc_u8 = 0_i64;
    for (i, &v) in src.iter().enumerate() {
        let w = ((i as i64) % 251) + 1;
        acc_u8 = (acc_u8 * 131 + (v as i64) * w + 17) % MOD;
    }

    let mut fsrc = Vec::<f32>::with_capacity(n);
    let mut fdst = vec![0.0_f32; n];
    for i in 0..n {
        let ii = i as i64;
        fsrc.push(((((ii * 53 + 11) % 64) - 32) as f32) * 0.25_f32);
    }
    narrow_f32_pass(&fsrc, &mut fdst);
    narrow_f32_pass(&fdst, &mut fsrc);
    narrow_f32_pass(&fsrc, &mut fdst);
    narrow_f32_pass(&fdst, &mut fsrc);
    let mut acc_f32 = 0_i64;
    for (i, &v) in fsrc.iter().enumerate() {
        let iv = (((v as f64) + 16.0) * 1024.0) as i64;
        let w = ((i as i64) % 251) + 1;
        acc_f32 = (acc_f32 * 131 + iv * w + 17) % MOD;
    }
    (acc_u8 * 1_000_003 + acc_f32) % MOD
}

fn my_map<A, B, F: Fn(&A) -> B>(arr: &[A], f: F) -> Vec<B> {
    let mut out = Vec::with_capacity(arr.len());
    for item in arr {
        out.push(f(item));
    }
    out
}

fn my_filter<A: Copy, F: Fn(&A) -> bool>(arr: &[A], pred: F) -> Vec<A> {
    let mut out = Vec::with_capacity(arr.len());
    for &item in arr {
        if pred(&item) {
            out.push(item);
        }
    }
    out
}

fn my_fold<A, B, F: Fn(B, &A) -> B>(arr: &[A], init: B, f: F) -> B {
    let mut acc = init;
    for item in arr {
        acc = f(acc, item);
    }
    acc
}

fn mono_generic_hof_pipeline() -> i64 {
    let n = black_box(200_000_usize);
    let mut base = Vec::<i64>::with_capacity(n);
    for i in 0..n {
        let ii = i as i64;
        base.push((ii * 2_654_435_761 + 1_013_904_223) % 1_000_003);
    }
    let a1 = my_map(&base, |&v| (v * 7 + 13) % 1_000_003);
    let a2 = my_filter(&a1, |&v| v % 3 != 0);
    let a3: Vec<Sample> = a2
        .iter()
        .map(|&v| Sample {
            id: v % 997,
            score: (v * 11 + 5) % 1_000_003,
            weight: (v % 17) + 1,
        })
        .collect();
    let a4 = my_map(&a3, |s| Sample {
        id: s.id,
        score: (s.score * 3 + s.weight * 19) % 1_000_003,
        weight: s.weight + (s.id % 5),
    });
    let a5 = my_filter(&a4, |s| s.score % 2 == 0);
    let c1 = my_fold(&a5, 0_i64, |acc, s| {
        (acc * 131 + s.score * s.weight + s.id + 17) % MOD
    });
    let c2 = a2.iter().fold(0_i64, |acc, &v| (acc * 131 + v + 7) % MOD);
    (c1 * 1_000_003 + c2) % MOD
}

fn cmp_item(a: &Item, b: &Item) -> i64 {
    if a.key < b.key {
        -1
    } else if a.key > b.key {
        1
    } else if a.tag < b.tag {
        -1
    } else if a.tag > b.tag {
        1
    } else {
        0
    }
}

fn generic_merge_sort<T: Copy, F: Fn(&T, &T) -> i64>(
    arr: &mut [T],
    buf: &mut [T],
    lo: usize,
    hi: usize,
    cmp: &F,
) {
    if hi - lo <= 1 {
        return;
    }
    let mid = lo + (hi - lo) / 2;
    generic_merge_sort(arr, buf, lo, mid, cmp);
    generic_merge_sort(arr, buf, mid, hi, cmp);
    let mut i = lo;
    let mut j = mid;
    let mut k = lo;
    while k < hi {
        if i >= mid {
            buf[k] = arr[j];
            j += 1;
        } else if j >= hi || cmp(&arr[i], &arr[j]) <= 0 {
            buf[k] = arr[i];
            i += 1;
        } else {
            buf[k] = arr[j];
            j += 1;
        }
        k += 1;
    }
    arr[lo..hi].copy_from_slice(&buf[lo..hi]);
}

fn generic_bsearch<T, F: Fn(&T, &T) -> i64>(arr: &[T], target: &T, cmp: &F) -> i64 {
    let mut lo = 0_usize;
    let mut hi = arr.len();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        let c = cmp(&arr[mid], target);
        if c == 0 {
            return mid as i64;
        } else if c < 0 {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    -1
}

fn mono_generic_container_sort() -> i64 {
    let n = black_box(100_000_usize);
    let mut arr = Vec::<Item>::with_capacity(n);
    for i in 0..n {
        let ii = i as i64;
        let s = (ii * 2_654_435_761 + 1_013_904_223) % 1_000_000_007;
        let key = s % 500_000;
        let weight = (((s / 500_000) % 1024) as f64) * 0.25;
        arr.push(Item {
            key,
            weight,
            tag: ii,
        });
    }
    let mut buf = vec![
        Item {
            key: 0,
            weight: 0.0,
            tag: 0,
        };
        n
    ];
    generic_merge_sort(&mut arr, &mut buf, 0, n, &cmp_item);
    let mut s_acc = 0_i64;
    for it in &arr {
        let wi = (it.weight * 4.0) as i64;
        s_acc = (s_acc * 131 + it.key * 7 + wi * 13 + it.tag * 19 + 17) % MOD;
    }
    let mut q_acc = 0_i64;
    for q in 0..n {
        let qi = q as i64;
        let target = if qi % 2 == 0 {
            let idx = (qi * 7919) % (n as i64);
            let s = (idx * 2_654_435_761 + 1_013_904_223) % 1_000_000_007;
            Item {
                key: s % 500_000,
                weight: 0.0,
                tag: idx,
            }
        } else {
            Item {
                key: (qi * 104_729) % 500_000,
                weight: 0.0,
                tag: 999_999,
            }
        };
        let pos = generic_bsearch(&arr, &target, &cmp_item);
        q_acc = (q_acc * 131 + (pos + 2) + 17) % MOD;
    }
    (s_acc * 1_000_003 + q_acc) % MOD
}

fn main() {
    let mode = env::args().nth(1).unwrap_or_else(|| "all".to_owned());
    match mode.as_str() {
        "aos" => println!("mono_aos_struct_scan={}", mono_aos_struct_scan()),
        "narrow" => println!("mono_narrow_array_i8_f32={}", mono_narrow_array_i8_f32()),
        "hof" => println!("mono_generic_hof_pipeline={}", mono_generic_hof_pipeline()),
        "sort" => println!(
            "mono_generic_container_sort={}",
            mono_generic_container_sort()
        ),
        _ => {
            println!("mono_aos_struct_scan={}", mono_aos_struct_scan());
            println!("mono_narrow_array_i8_f32={}", mono_narrow_array_i8_f32());
            println!("mono_generic_hof_pipeline={}", mono_generic_hof_pipeline());
            println!(
                "mono_generic_container_sort={}",
                mono_generic_container_sort()
            );
        }
    }
}
