use dashmap::DashMap;
use std::hint::black_box;
use std::sync::atomic::{AtomicI64, AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use tokio::sync::{Semaphore, mpsc};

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

async fn bench_phase1() -> i64 {
    let counters: Arc<Vec<AtomicI64>> = Arc::new((0..256).map(|_| AtomicI64::new(0)).collect());
    let cmap: Arc<DashMap<i64, i64>> = Arc::new(DashMap::with_shard_amount(64));

    let mut handles = Vec::with_capacity(8);
    for w in 0..8_i64 {
        let counters_c = Arc::clone(&counters);
        let cmap_c = Arc::clone(&cmap);
        handles.push(tokio::spawn(async move {
            let mut probe_acc = 0_i64;
            for iter in 0..2500_i64 {
                let k = (w * 97 + iter * 37) % 1024;
                let delta = (w * 13 + iter * 7 + 1) % 997;
                cmap_c
                    .entry(k)
                    .and_modify(|v| *v += delta)
                    .or_insert(delta);
                let probe = cmap_c.get(&((k + 17) % 1024)).map_or(0, |r| *r);
                counters_c[(k % 256) as usize].fetch_add(delta, Ordering::AcqRel);
                probe_acc = (probe_acc + probe) % MOD;
            }
            black_box(probe_acc)
        }));
    }
    for h in handles {
        let _ = h.await.unwrap();
    }

    let mut h1a = 0_i64;
    for c in counters.iter() {
        let v = c.load(Ordering::Acquire);
        h1a = (h1a * 131 + v + 17) % MOD;
    }
    let mut h1b = 0_i64;
    for k in 0..1024_i64 {
        let v = cmap.get(&k).map_or(0, |r| *r);
        h1b = (h1b * 131 + v + 17) % MOD;
    }
    cmap.clear();
    (h1a * 131 + h1b) % MOD
}

async fn bench_phase2() -> i64 {
    let sem = Arc::new(Semaphore::new(8));
    let mut handles = Vec::with_capacity(2000);
    for idx in 0..2000_i64 {
        let sem_c = Arc::clone(&sem);
        handles.push(tokio::spawn(async move {
            let _permit = sem_c.acquire().await.unwrap();
            fib_work(40, idx + 1)
        }));
    }
    let mut mapped = Vec::with_capacity(2000);
    for h in handles {
        mapped.push(h.await.unwrap());
    }
    let h2a = sum_slice(&mapped);

    let (tx, mut rx) = mpsc::channel::<i64>(64);
    let mut prod_handles = Vec::with_capacity(4);
    for p in 0..4_i64 {
        let tx_c = tx.clone();
        prod_handles.push(tokio::spawn(async move {
            for i in 0..1000_i64 {
                let v = (p * 1009 + i * 37 + 13) % 1_000_003;
                tx_c.send(v).await.unwrap();
            }
        }));
    }
    drop(tx);

    let cons_handle = tokio::spawn(async move {
        let mut s1 = 0_i64;
        let mut s2 = 0_i64;
        while let Some(v) = rx.recv().await {
            s1 = (s1 + v) % MOD;
            s2 = (s2 + (v * 131 + 17) % MOD) % MOD;
        }
        (s1 * 131 + s2) % MOD
    });

    for h in prod_handles {
        h.await.unwrap();
    }
    let h2b = cons_handle.await.unwrap();
    (h2a * 131 + h2b) % MOD
}

struct ResourcePool {
    permits: Semaphore,
    idle: Mutex<Vec<usize>>,
    created: AtomicUsize,
}

impl ResourcePool {
    fn new(max_size: usize) -> Self {
        Self {
            permits: Semaphore::new(max_size),
            idle: Mutex::new(Vec::with_capacity(max_size)),
            created: AtomicUsize::new(0),
        }
    }

    async fn with_resource<F, R>(&self, f: F) -> R
    where
        F: FnOnce(usize) -> R,
    {
        let _permit = self.permits.acquire().await.unwrap();
        let slot = {
            let mut guard = self.idle.lock().unwrap();
            if let Some(id) = guard.pop() {
                id
            } else {
                self.created.fetch_add(1, Ordering::Relaxed)
            }
        };
        let res = f(slot);
        self.idle.lock().unwrap().push(slot);
        res
    }

    fn created_count(&self) -> usize {
        self.created.load(Ordering::Relaxed)
    }

    fn idle_count(&self) -> usize {
        self.idle.lock().unwrap().len()
    }
}

async fn bench_phase3() -> i64 {
    let pool = Arc::new(ResourcePool::new(8));
    let mut handles = Vec::with_capacity(16);
    for w in 0..16_i64 {
        let pool_c = Arc::clone(&pool);
        handles.push(tokio::spawn(async move {
            let mut acc = 0_i64;
            for iter in 0..250_i64 {
                let task_id = w * 250 + iter;
                acc = pool_c
                    .with_resource(|_slot| {
                        let r = fib_work(30, task_id + 1);
                        (acc * 131 + r + 17) % MOD
                    })
                    .await;
            }
            acc
        }));
    }
    let mut worker_hashes = Vec::with_capacity(16);
    for h in handles {
        worker_hashes.push(h.await.unwrap());
    }
    let combined = sum_slice(&worker_hashes);
    let created = pool.created_count();
    let idle = pool.idle_count();
    let ok_flag = i64::from(created <= 8 && idle == created);
    (combined * 131 + ok_flag) % MOD
}

#[tokio::main(flavor = "multi_thread", worker_threads = 8)]
async fn main() {
    let c1 = bench_phase1().await;
    let c2 = bench_phase2().await;
    let c3 = bench_phase3().await;
    let total = ((c1 * 131 + c2) % MOD * 131 + c3) % MOD;
    println!("concurrent_sync_pool={total}");
}
