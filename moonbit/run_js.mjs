import {
  run_w1_str,
  run_w2_str,
  run_w3_str,
  run_w4_str,
} from "./_build/js/release/build/cmd/exports/exports.js";

const mode = process.argv[2] ?? "all";

const workloads = {
  w1: ["w1_pure_cpu", run_w1_str],
  w2: ["w2_adt_memory", run_w2_str],
  w3: ["w3_buffer_scan", run_w3_str],
  w4: ["w4_effect_concurrency", run_w4_str],
};

function runOne(key) {
  const entry = workloads[key];
  if (!entry) {
    console.error(`unknown workload: ${key}`);
    process.exit(1);
  }
  const [name, fn] = entry;
  console.log(`${name}=${fn()}`);
}

if (mode === "all") {
  for (const key of ["w1", "w2", "w3", "w4"]) {
    runOne(key);
  }
} else {
  runOne(mode);
}
