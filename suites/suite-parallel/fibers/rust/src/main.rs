use futures::StreamExt;
use rayon::prelude::*;
use std::env;
use std::hint::black_box;
use std::sync::Arc;
use tokio::sync::{RwLock, mpsc};
use tokio_stream::wrappers::ReceiverStream;

const MOD: i64 = 1_000_000_000_039;
const PUBSUB_TOPICS: usize = 4;
const PUBSUB_SUBS: usize = 4;
const PUBSUB_MSGS: usize = 2500;
const PUBSUB_CAP: usize = 64;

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

fn combine_hashes(xs: &[i64]) -> i64 {
    let mut acc = 0_i64;
    for &x in xs {
        acc = (acc * 131 + x + 17) % MOD;
    }
    acc
}

struct TopicHub {
    subs: Arc<RwLock<Vec<mpsc::Sender<i64>>>>,
}

impl TopicHub {
    fn new() -> Self {
        Self {
            subs: Arc::new(RwLock::new(Vec::with_capacity(PUBSUB_SUBS))),
        }
    }

    async fn subscribe(&self, cap: usize) -> mpsc::Receiver<i64> {
        let (tx, rx) = mpsc::channel(cap);
        self.subs.write().await.push(tx);
        rx
    }

    async fn publish(&self, msg: i64) {
        let snapshot: Vec<mpsc::Sender<i64>> = self.subs.read().await.clone();
        for tx in snapshot {
            let _ = tx.send(msg).await;
        }
    }

    async fn shutdown(&self) {
        self.subs.write().await.clear();
    }
}

async fn run_topic_pubsub(topic_idx: usize, msg_count: usize) -> i64 {
    let hub = Arc::new(TopicHub::new());
    let mut rxs = Vec::with_capacity(PUBSUB_SUBS);
    for _ in 0..PUBSUB_SUBS {
        rxs.push(hub.subscribe(PUBSUB_CAP).await);
    }

    let mut sub_handles = Vec::with_capacity(PUBSUB_SUBS);
    for (sub_idx, rx) in rxs.into_iter().enumerate() {
        let init = (topic_idx as i64) + 1;
        let offset = ((sub_idx as i64) + 1) * 17;
        sub_handles.push(tokio::spawn(async move {
            ReceiverStream::new(rx)
                .fold(init, |acc, v| async move {
                    (acc * 131 + v + offset) % MOD
                })
                .await
        }));
    }

    let pub_hub = Arc::clone(&hub);
    let pub_handle = tokio::spawn(async move {
        let topic_base = (topic_idx as i64) * 10_007;
        for i in 0..msg_count {
            let v = (topic_base + (i as i64) * 37 + 13) % 1_000_003;
            pub_hub.publish(v).await;
        }
        pub_hub.shutdown().await;
    });

    pub_handle.await.unwrap();
    let mut sub_hashes = Vec::with_capacity(PUBSUB_SUBS);
    for h in sub_handles {
        sub_hashes.push(h.await.unwrap());
    }
    combine_hashes(&sub_hashes)
}

async fn bench_pubsub(msg_count: usize) -> i64 {
    let mut handles = Vec::with_capacity(PUBSUB_TOPICS);
    for t in 0..PUBSUB_TOPICS {
        handles.push(tokio::spawn(run_topic_pubsub(t, msg_count)));
    }
    let mut topic_hashes = Vec::with_capacity(PUBSUB_TOPICS);
    for h in handles {
        topic_hashes.push(h.await.unwrap());
    }
    combine_hashes(&topic_hashes)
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
            let rt = tokio::runtime::Builder::new_multi_thread()
                .worker_threads(threads)
                .build()
                .unwrap();
            println!(
                "rpc_pubsub={}",
                rt.block_on(bench_pubsub(black_box(PUBSUB_MSGS)))
            );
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
            println!(
                "rpc_pubsub={}",
                rt.block_on(bench_pubsub(black_box(PUBSUB_MSGS)))
            );
        }
    }
}
