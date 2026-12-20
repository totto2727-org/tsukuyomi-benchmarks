const MOD = 1_000_000_000_039n;

function fib(n: number): number {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

function w1PureCpu(): bigint {
  const fib38 = BigInt(fib(38));
  let primeCount = 0n;
  for (let n = 2; n <= 500_000; n += 1) {
    if (isPrime(n)) {
      primeCount += 1n;
    }
  }
  let acc = (fib38 * 131n + primeCount) % MOD;
  for (let i = 0n; i < 1_000_000n; i += 1n) {
    acc = (acc * 131n + i * 31n + 17n) % MOD;
  }
  return acc;
}

type Tree =
  | { tag: "Leaf" }
  | { tag: "Node"; val: bigint; left: Tree; right: Tree };

function buildTree(n: number, seed: bigint): Tree {
  if (n <= 0) return { tag: "Leaf" };
  const leftN = Math.floor((n - 1) / 2);
  const rightN = n - 1 - leftN;
  const val = (seed * 131n + BigInt(n) * 17n + 29n) % MOD;
  const leftSeed = (seed * 31n + 7n) % MOD;
  const rightSeed = (seed * 37n + 13n) % MOD;
  return {
    tag: "Node",
    val,
    left: buildTree(leftN, leftSeed),
    right: buildTree(rightN, rightSeed),
  };
}

function transformTree(t: Tree, depth: number): Tree {
  if (t.tag === "Leaf") return { tag: "Leaf" };
  const d = BigInt(depth);
  const val =
    depth % 2 === 0
      ? (t.val * 3n + d * 11n + 5n) % MOD
      : (t.val * 5n + d * 7n + 13n) % MOD;
  return {
    tag: "Node",
    val,
    left: transformTree(t.left, depth + 1),
    right: transformTree(t.right, depth + 1),
  };
}

function foldTree(t: Tree, acc: bigint): bigint {
  if (t.tag === "Leaf") return (acc * 131n + 1n) % MOD;
  const a1 = (acc * 131n + t.val + 17n) % MOD;
  return foldTree(t.right, foldTree(t.left, a1));
}

function w2AdtMemory(): bigint {
  const t0 = buildTree(200_000, 42n);
  const t1 = transformTree(t0, 0);
  return foldTree(t1, 0n);
}

function w3BufferScan(): bigint {
  const buf = new BigInt64Array(1_000_000);
  for (let i = 0; i < 1_000_000; i += 1) {
    buf[i] = (BigInt(i) * 2_654_435_761n + 1_013_904_223n) % 1_000_000_007n;
  }
  for (let i = 0; i < 1_000_000; i += 1) {
    buf[i] = (buf[i] * 7n + BigInt(i % 97) * 13n + 3n) % 1_000_000_007n;
  }
  let acc = 0n;
  for (let i = 0; i < 1_000_000; i += 1) {
    const w = BigInt((i % 251) + 1);
    acc = (acc * 131n + buf[i] * w + 17n) % MOD;
  }
  return acc;
}

interface ComputeConfig {
  multiplier(): bigint;
  bias(): bigint;
}

interface ResourceTracker {
  acquire(): void;
  release(): void;
  acquiredCount(): bigint;
  releasedCount(): bigint;
}

class TaskRejectedError extends Error {
  id: bigint;
  code: bigint;

  constructor(id: bigint, code: bigint) {
    super(`TaskRejected(${id.toString()}, ${code.toString()})`);
    this.name = "TaskRejectedError";
    this.id = id;
    this.code = code;
  }
}

async function acquireRelease<R, T>(
  acquire: () => R,
  release: (resource: R) => void,
  use: (resource: R) => Promise<T>,
): Promise<T> {
  const resource = acquire();
  try {
    return await use(resource);
  } finally {
    release(resource);
  }
}

function makeComputeConfig(): ComputeConfig {
  return {
    multiplier: () => 37n,
    bias: () => 13n,
  };
}

function makeResourceTracker(): ResourceTracker {
  let acquired = 0n;
  let released = 0n;
  return {
    acquire: () => {
      acquired += 1n;
    },
    release: () => {
      released += 1n;
    },
    acquiredCount: () => acquired,
    releasedCount: () => released,
  };
}

async function runTask(
  id: number,
  config: ComputeConfig,
  tracker: ResourceTracker,
): Promise<bigint> {
  const bid = BigInt(id);
  try {
    return await acquireRelease(
      () => {
        tracker.acquire();
        return bid;
      },
      () => {
        tracker.release();
      },
      async () => {
        const mult = config.multiplier();
        const bias = config.bias();
        let x = (bid + 1n) * mult + bias;
        for (let k = 0n; k < 500n; k += 1n) {
          x = (x * 131n + k * 7n + bid + 17n) % MOD;
        }
        if (id % 5 === 0) {
          throw new TaskRejectedError(bid, (x % 997n) + 1n);
        }
        return x;
      },
    );
  } catch (err) {
    if (err instanceof TaskRejectedError) {
      return (err.code * 1009n + err.id * 29n + 7n) % MOD;
    }
    throw err;
  }
}

async function w4EffectConcurrency(): Promise<bigint> {
  const config = makeComputeConfig();
  const tracker = makeResourceTracker();
  const tasks: Promise<bigint>[] = [];
  for (let id = 0; id < 64; id += 1) {
    tasks.push(runTask(id, config, tracker));
  }
  const results = await Promise.all(tasks);
  const acq = tracker.acquiredCount();
  const rel = tracker.releasedCount();
  if (acq !== 64n || rel !== 64n) {
    throw new Error(`Resource counter mismatch: acq=${acq}, rel=${rel}`);
  }
  let acc = (acq * 1_000_003n + rel * 131n) % MOD;
  for (const v of results) {
    acc = (acc * 131n + v + 17n) % MOD;
  }
  return acc;
}

async function main(): Promise<void> {
  const mode = process.argv[2] ?? "all";
  switch (mode) {
    case "w1":
      console.log(`w1_pure_cpu=${w1PureCpu()}`);
      break;
    case "w2":
      console.log(`w2_adt_memory=${w2AdtMemory()}`);
      break;
    case "w3":
      console.log(`w3_buffer_scan=${w3BufferScan()}`);
      break;
    case "w4":
      console.log(`w4_effect_concurrency=${await w4EffectConcurrency()}`);
      break;
    case "all":
      console.log(`w1_pure_cpu=${w1PureCpu()}`);
      console.log(`w2_adt_memory=${w2AdtMemory()}`);
      console.log(`w3_buffer_scan=${w3BufferScan()}`);
      console.log(`w4_effect_concurrency=${await w4EffectConcurrency()}`);
      break;
    default:
      throw new Error(`Unknown workload: ${mode}`);
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.log(message);
  throw err;
});
