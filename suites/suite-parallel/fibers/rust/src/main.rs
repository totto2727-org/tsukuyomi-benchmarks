use rayon::prelude::*;
use std::env;
use std::hint::black_box;

const MOD: i64 = 1_000_000_000_039;

fn fib_work(n: i64, seed: i64) -> i64 {
    let mut acc = seed;
    for i in 0..n {
        acc = (acc * 131 + i * 7 + 17) % MOD;
    }
    acc
}

fn sum_slice(xs: &[i64]) -> i64 {
    let mut acc = 0_i64;
    for &x in xs {
        acc = (acc * 131 + x + 17) % MOD;
    }
    acc
}

async fn bench_fiber_spawn_join(count: usize) -> i64 {
    let mut handles = Vec::with_capacity(count);
    for id in 0..count {
        handles.push(tokio::spawn(async move { fib_work(50, (id as i64) + 1) }));
    }
    let mut results = Vec::with_capacity(count);
    for h in handles {
        results.push(h.await.unwrap());
    }
    sum_slice(&results)
}

fn bench_parallel_map(n: usize) -> i64 {
    let src: Vec<i64> = (0..n).map(|i| ((i as i64) * 37 + 13) % 1_000_003).collect();
    let out: Vec<i64> = src.par_iter().map(|&x| fib_work(80, x)).collect();
    sum_slice(&out)
}

fn bench_work_stealing(threads: usize, n: usize) -> i64 {
    let pool = rayon::ThreadPoolBuilder::new()
        .num_threads(threads)
        .build()
        .unwrap();
    let src: Vec<i64> = (0..n).map(|i| ((i as i64) * 37 + 13) % 1_000_003).collect();
    let out: Vec<i64> = pool.install(|| src.par_iter().map(|&x| fib_work(120, x)).collect());
    sum_slice(&out)
}

fn bench_pubsub(count: usize) -> i64 {
    let (tx, mut rx) = tokio::sync::broadcast::channel::<usize>(count.max(1));
    for i in 0..count {
        let _ = tx.send(i);
    }
    let mut received = 0_usize;
    while rx.try_recv().is_ok() {
        received += 1;
    }
    received as i64
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mode = args.get(1).map(String::as_str).unwrap_or("all");
    let threads: usize = args.get(2).and_then(|s| s.parse().ok()).unwrap_or(8);

    match mode {
        "fiber" => {
            let rt = tokio::runtime::Builder::new_multi_thread()
                .worker_threads(threads)
                .build()
                .unwrap();
            println!(
                "fiber_spawn_join={}",
                rt.block_on(bench_fiber_spawn_join(black_box(10_000)))
            );
        }
        "parmap" => {
            println!(
                "parallel_map_chunked={}",
                bench_parallel_map(black_box(50_000))
            );
        }
        "scale" => {
            println!(
                "work_stealing_scale={}",
                bench_work_stealing(threads, black_box(40_000))
            );
        }
        "pubsub" => {
            println!("rpc_pubsub={}", bench_pubsub(black_box(10_000)));
        }
        _ => {
            let rt = tokio::runtime::Builder::new_multi_thread()
                .worker_threads(threads)
                .build()
                .unwrap();
            println!(
                "fiber_spawn_join={}",
                rt.block_on(bench_fiber_spawn_join(black_box(10_000)))
            );
            println!(
                "parallel_map_chunked={}",
                bench_parallel_map(black_box(50_000))
            );
            println!(
                "work_stealing_scale={}",
                bench_work_stealing(threads, black_box(40_000))
            );
            println!("rpc_pubsub={}", bench_pubsub(black_box(10_000)));
        }
    }
}
