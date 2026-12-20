import assert from "node:assert/strict";
import { Effect, Layer } from "effect";
import { ComputeConfig, loadModule } from "./_build/wasm/tsukuyomi_bench.mjs";

const MOD32 = 1000000007n;
const LEN = 1000000;

const mode = process.argv[2] ?? "all";
const mod = await loadModule();
assert.equal(mod.liveAllocations(), 0n, "initial liveAllocations must be 0n");

const liveComputeConfigLayer = Layer.succeed(ComputeConfig, {
  multiplier: () => Effect.succeed(37n),
  bias: () => Effect.succeed(13n),
});

async function runW1() {
  const res = await Effect.runPromise(mod.effects.workloads_w1PureCpu());
  console.log(`w1_pure_cpu=${res}`);
}

async function runW2() {
  const res = await Effect.runPromise(mod.effects.workloads_w2AdtMemory());
  console.log(`w2_adt_memory=${res}`);
}

async function runW3() {
  const initBuf = new BigInt64Array(LEN);
  for (let i = 0; i < LEN; i++) {
    const bi = BigInt(i);
    initBuf[i] = (bi * 2654435761n + 1013904223n) % MOD32;
  }

  const res = await Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const slab = yield* mod.SlabView.scopedFromBigInts(initBuf);
        assert.equal(slab.magic, "IBSL", "SlabView magic must be 'IBSL'");
        assert.equal(slab.version, 1, "SlabView version must be 1");
        assert.equal(slab.ptr % 64, 0, "SlabView ptr must be 64-byte aligned");
        assert.equal(
          slab.data.buffer,
          mod.memory.buffer,
          "SlabView data must alias mod.memory.buffer zero-copy"
        );

        const data = slab.data;
        for (let i = 0; i < LEN; i++) {
          const bi = BigInt(i);
          data[i] = (data[i] * 7n + (bi % 97n) * 13n + 3n) % MOD32;
        }

        return yield* mod.effects.workloads_w3SumTransformedSlab(slab);
      })
    )
  );
  console.log(`w3_buffer_scan=${res}`);
}

async function runW4() {
  const res = await Effect.runPromise(
    mod.effects.workloads_w4WithConfig().pipe(Effect.provide(liveComputeConfigLayer))
  );
  console.log(`w4_effect_concurrency=${res}`);
}

switch (mode) {
  case "w1":
    await runW1();
    break;
  case "w2":
    await runW2();
    break;
  case "w3":
    await runW3();
    break;
  case "w4":
    await runW4();
    break;
  case "all":
    await runW1();
    await runW2();
    await runW3();
    await runW4();
    break;
  default:
    console.error(`unknown workload: ${mode}`);
    process.exitCode = 1;
}

const leaks = mod.liveAllocations();
assert.equal(leaks, 0n, `expected liveAllocations() === 0n, got ${leaks}`);
