use futures::StreamExt;
use futures::stream;
use tokio::sync::mpsc;
use tokio_stream::wrappers::ReceiverStream;

const MOD: i64 = 1_000_000_000_039;

fn fib_work(n: i64, seed: i64) -> i64 {
    let mut acc = seed;
    for i in 0..n {
        acc = (acc * 131 + i * 7 + 17) % MOD;
    }
    acc
}

fn make_pattern(n: usize, mul: i64, add: i64) -> Vec<i64> {
    (0..n)
        .map(|i| ((i as i64) * mul + add) % 1_000_003)
        .collect()
}

fn bench_stage1a() -> i64 {
    let a = make_pattern(40_000, 37, 13);
    let b = make_pattern(10_000, 53, 29);

    let sa = a
        .into_iter()
        .map(|x| (x * 7 + 11) % 1_000_003)
        .filter(|&x| x % 3 != 0)
        .scan(0_i64, |st, x| {
            let ns = (*st + x) % 1_000_003;
            *st = ns;
            Some((x + ns) % 1_000_003)
        })
        .flat_map(|x| [x, (x * 3 + 5) % 1_000_003]);

    let sb = b
        .into_iter()
        .map(|x| (x * 5 + 19) % 1_000_003)
        .filter(|&x| x % 2 == 1);

    sa.chain(sb)
        .take(50_000)
        .fold(0_i64, |acc, x| (acc * 131 + x + 17) % MOD)
}

async fn bench_stage1b() -> i64 {
    let l = stream::iter(make_pattern(8_000, 19, 3));
    let r = stream::iter(make_pattern(8_000, 23, 7));
    stream::select(l, r)
        .fold(0_i64, |acc, x| async move {
            (acc + (x * 131 + 17) % MOD) % MOD
        })
        .await
}

async fn bench_stage2() -> i64 {
    let src = make_pattern(10_000, 41, 17);
    stream::iter(src)
        .map(|x| tokio::spawn(async move { fib_work(40, x) }))
        .buffered(8)
        .map(|r| r.unwrap())
        .filter(|&y| {
            let keep = y % 2 == 0;
            async move { keep }
        })
        .fold(0_i64, |acc, y| async move { (acc * 131 + y + 17) % MOD })
        .await
}

async fn bench_stage3() -> i64 {
    let (tx, rx) = mpsc::channel::<i64>(64);
    let prod = tokio::spawn(async move {
        for i in 0..10_000_i64 {
            tx.send((i * 29 + 11) % 1_000_003).await.unwrap();
        }
    });
    let h = ReceiverStream::new(rx)
        .take(10_000)
        .map(|x| (x * 13 + 7) % 1_000_003)
        .fold(0_i64, |acc, x| async move { (acc * 131 + x + 17) % MOD })
        .await;
    prod.await.unwrap();
    h
}

#[tokio::main(flavor = "multi_thread", worker_threads = 8)]
async fn main() {
    let c1a = bench_stage1a();
    let c1b = bench_stage1b().await;
    let c2 = bench_stage2().await;
    let c3 = bench_stage3().await;
    let total = (((c1a * 131 + c1b) % MOD * 131 + c2) % MOD * 131 + c3) % MOD;
    println!("stream_pipeline={total}");
}
