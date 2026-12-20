import { Context, Data, Effect, Layer, Ref } from "effect";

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

const w1PureCpu: Effect.Effect<bigint> = Effect.sync(() => {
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
});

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

const w2AdtMemory: Effect.Effect<bigint> = Effect.gen(function* () {
  const t0 = yield* Effect.sync(() => buildTree(200_000, 42n));
  const t1 = yield* Effect.sync(() => transformTree(t0, 0));
  return yield* Effect.sync(() => foldTree(t1, 0n));
});

const w3BufferScan: Effect.Effect<bigint> = Effect.sync(() => {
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
});

interface ComputeConfigService {
  multiplier: () => Effect.Effect<bigint>;
  bias: () => Effect.Effect<bigint>;
}

class ComputeConfig extends Context.Service<
  ComputeConfig,
  ComputeConfigService
>()("ComputeConfig") {}

interface ResourceTrackerService {
  acquire: () => Effect.Effect<void>;
  release: () => Effect.Effect<void>;
  counts: () => Effect.Effect<{ acquired: bigint; released: bigint }>;
}

class ResourceTracker extends Context.Service<
  ResourceTracker,
  ResourceTrackerService
>()("ResourceTracker") {}

class TaskRejected extends Data.TaggedError("TaskRejected")<{
  id: bigint;
  code: bigint;
}> {}

const computeConfigLayer: Layer.Layer<ComputeConfig> = Layer.succeed(
  ComputeConfig,
  {
    multiplier: () => Effect.succeed(37n),
    bias: () => Effect.succeed(13n),
  },
);

const resourceTrackerLayer: Layer.Layer<ResourceTracker> = Layer.effect(
  ResourceTracker,
  Effect.gen(function* () {
    const acquired = yield* Ref.make(0n);
    const released = yield* Ref.make(0n);
    return {
      acquire: () => Ref.update(acquired, (n) => n + 1n),
      release: () => Ref.update(released, (n) => n + 1n),
      counts: () =>
        Effect.gen(function* () {
          const acq = yield* Ref.get(acquired);
          const rel = yield* Ref.get(released);
          return { acquired: acq, released: rel };
        }),
    };
  }),
);

const appLayer: Layer.Layer<ResourceTracker | ComputeConfig> =
  resourceTrackerLayer.pipe(Layer.provideMerge(computeConfigLayer));

function runTask(
  id: number,
): Effect.Effect<bigint, never, ComputeConfig | ResourceTracker> {
  return Effect.scoped(
    Effect.gen(function* () {
      const config = yield* ComputeConfig;
      const tracker = yield* ResourceTracker;
      yield* Effect.acquireRelease(tracker.acquire(), () => tracker.release());
      const bid = BigInt(id);
      const mult = yield* config.multiplier();
      const bias = yield* config.bias();
      let x = (bid + 1n) * mult + bias;
      for (let k = 0n; k < 500n; k += 1n) {
        x = (x * 131n + k * 7n + bid + 17n) % MOD;
      }
      if (id % 5 === 0) {
        return yield* new TaskRejected({ id: bid, code: (x % 997n) + 1n });
      }
      return x;
    }),
  ).pipe(
    Effect.catchTag("TaskRejected", (err) =>
      Effect.succeed((err.code * 1009n + err.id * 29n + 7n) % MOD),
    ),
  );
}

const w4EffectConcurrency: Effect.Effect<bigint> = Effect.gen(function* () {
  const tracker = yield* ResourceTracker;
  const tasks: Effect.Effect<bigint, never, ComputeConfig | ResourceTracker>[] =
    [];
  for (let id = 0; id < 64; id += 1) {
    tasks.push(runTask(id));
  }
  const results = yield* Effect.all(tasks, { concurrency: "unbounded" });
  const { acquired: acq, released: rel } = yield* tracker.counts();
  if (acq !== 64n || rel !== 64n) {
    return yield* Effect.die(
      new Error(`Resource counter mismatch: acq=${acq}, rel=${rel}`),
    );
  }
  let acc = (acq * 1_000_003n + rel * 131n) % MOD;
  for (const v of results) {
    acc = (acc * 131n + v + 17n) % MOD;
  }
  return acc;
}).pipe(Effect.provide(appLayer));

const printLine = (line: string): Effect.Effect<void> =>
  Effect.sync(() => {
    console.log(line);
  });

const main: Effect.Effect<void> = Effect.gen(function* () {
  const mode = process.argv[2] ?? "all";
  switch (mode) {
    case "w1":
      yield* printLine(`w1_pure_cpu=${yield* w1PureCpu}`);
      break;
    case "w2":
      yield* printLine(`w2_adt_memory=${yield* w2AdtMemory}`);
      break;
    case "w3":
      yield* printLine(`w3_buffer_scan=${yield* w3BufferScan}`);
      break;
    case "w4":
      yield* printLine(`w4_effect_concurrency=${yield* w4EffectConcurrency}`);
      break;
    case "all":
      yield* printLine(`w1_pure_cpu=${yield* w1PureCpu}`);
      yield* printLine(`w2_adt_memory=${yield* w2AdtMemory}`);
      yield* printLine(`w3_buffer_scan=${yield* w3BufferScan}`);
      yield* printLine(`w4_effect_concurrency=${yield* w4EffectConcurrency}`);
      break;
    default:
      return yield* Effect.die(new Error(`Unknown workload: ${mode}`));
  }
});

Effect.runPromise(main).catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.log(message);
  throw err;
});
