import { readFile } from "node:fs/promises";

const [, , wasmPath, modeArg] = process.argv;
if (!wasmPath) {
  console.error("Usage: node run_wasm.mjs <wasmPath> [w1|w2|w3|w4|all]");
  process.exit(1);
}
const mode = modeArg ?? "all";

const bytes = await readFile(wasmPath);
const { instance } = await WebAssembly.instantiate(bytes, {
  spectest: {
    print_char: () => {},
  },
});

const exports = instance.exports;
if (typeof exports._start === "function") {
  exports._start();
}

const workloads = {
  w1: ["w1_pure_cpu", exports.run_w1],
  w2: ["w2_adt_memory", exports.run_w2],
  w3: ["w3_buffer_scan", exports.run_w3],
  w4: ["w4_effect_concurrency", exports.run_w4],
};

function runOne(key) {
  const entry = workloads[key];
  if (!entry) {
    console.error(`unknown workload: ${key}`);
    process.exit(1);
  }
  const [name, fn] = entry;
  if (typeof fn !== "function") {
    console.error(`missing export for workload: ${key}`);
    process.exit(1);
  }
  const value = fn();
  console.log(`${name}=${value.toString()}`);
}

if (mode === "all") {
  for (const key of ["w1", "w2", "w3", "w4"]) {
    runOne(key);
  }
} else {
  runOne(mode);
}
