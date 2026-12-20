#!/usr/bin/env node
// Automated runtime & 12-package compiler DAG benchmark harness for tsukuyomi-benchmarks.
// Outputs results/latest.json and results/SUMMARY.md.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const TKY_ROOT = "/Users/totto2727/.orca/bots/ai/work/repos/tsukuyomi";

const TOOLS = {
  cargo: "/Users/totto2727/.cargo/bin/cargo",
  rustc: "/Users/totto2727/.cargo/bin/rustc",
  moon: "/Users/totto2727/.moon/bin/moon",
  moonrun: "/Users/totto2727/.moon/bin/moonrun",
  node: "/Users/totto2727/.local/share/vite-plus/bin/node",
  nix: "/nix/var/nix/profiles/default/bin/nix",
  tky: path.join(TKY_ROOT, "_build/bin/tky"),
  tsc: path.join(REPO_ROOT, "node_modules/.bin/tsc"),
};

const TKY_ENV = {
  ...process.env,
  TKY_RT_INCLUDE_DIR: path.join(TKY_ROOT, "crates/tky-runtime/csrc"),
  TKY_RT_LIB_PATH: path.join(TKY_ROOT, "target/release/libtky_rt.a"),
  TKY_STD_DIR: path.join(TKY_ROOT, "std"),
  TKY_CRANELIFT_EMIT_BIN: path.join(TKY_ROOT, "target/release/tky-cranelift-emit"),
  TKY_NODE: TOOLS.node,
};

const WORKLOADS = [
  { id: "w1", key: "w1_pure_cpu", expected: "872746227152" },
  { id: "w2", key: "w2_adt_memory", expected: "397279225400" },
  { id: "w3", key: "w3_buffer_scan", expected: "808221520636" },
  { id: "w4", key: "w4_effect_concurrency", expected: "758682580898" },
];

const EXPECTED_DAG = {
  0: "888820047737",
  1: "652584373618",
};

function parseArgs(argv) {
  let iterations = 1;
  let warmup = null;
  let rebuild = false;
  let skipRuntime = false;
  let skipCompiler = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--iterations" && i + 1 < argv.length) {
      iterations = Number.parseInt(argv[i + 1], 10);
      i += 1;
    } else if (arg.startsWith("--iterations=")) {
      iterations = Number.parseInt(arg.slice("--iterations=".length), 10);
    } else if (arg === "--warmup" && i + 1 < argv.length) {
      warmup = Number.parseInt(argv[i + 1], 10);
      i += 1;
    } else if (arg.startsWith("--warmup=")) {
      warmup = Number.parseInt(arg.slice("--warmup=".length), 10);
    } else if (arg === "--rebuild") {
      rebuild = true;
    } else if (arg === "--skip-runtime") {
      skipRuntime = true;
    } else if (arg === "--skip-compiler") {
      skipCompiler = true;
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  if (!Number.isInteger(iterations) || iterations < 1) {
    throw new Error(`--iterations must be a positive integer, got ${iterations}`);
  }
  if (warmup === null) {
    warmup = iterations === 1 ? 0 : 1;
  }
  if (!Number.isInteger(warmup) || warmup < 0) {
    throw new Error(`--warmup must be a non-negative integer, got ${warmup}`);
  }
  return { iterations, warmup, rebuild, skipRuntime, skipCompiler };
}

function runTimed(cmd, args, options = {}) {
  const { cwd = REPO_ROOT, env = process.env, checkLeak = false } = options;
  const isDarwin = process.platform === "darwin";
  const hasTime = fs.existsSync("/usr/bin/time");
  const execCmd = hasTime ? "/usr/bin/time" : cmd;
  const execArgs = hasTime ? [isDarwin ? "-l" : "-v", cmd, ...args] : args;

  const t0 = performance.now();
  const res = spawnSync(execCmd, execArgs, {
    cwd,
    env,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const wallMs = performance.now() - t0;

  if (res.error) {
    throw new Error(`Failed to spawn ${cmd}: ${res.error.message}`);
  }
  const stdout = res.stdout ?? "";
  const stderr = res.stderr ?? "";

  let peakRssBytes = null;
  if (hasTime && isDarwin) {
    const m = stderr.match(/(\d+)\s+maximum resident set size/);
    if (m) peakRssBytes = Number.parseInt(m[1], 10);
  } else if (hasTime) {
    const m = stderr.match(/Maximum resident set size \(kbytes\):\s*(\d+)/);
    if (m) peakRssBytes = Number.parseInt(m[1], 10) * 1024;
  }

  if (res.status !== 0) {
    throw new Error(
      `Command failed (exit ${res.status}): ${cmd} ${args.join(" ")}\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`
    );
  }
  if (checkLeak && stderr.includes("PERCEUS RC LEAK")) {
    throw new Error(
      `PERCEUS RC LEAK detected in: ${cmd} ${args.join(" ")}\nSTDERR:\n${stderr}`
    );
  }
  return { wallMs, peakRssBytes, stdout, stderr };
}

function fileSize(filePath) {
  return fs.statSync(filePath).size;
}

function dirStats(dirPath) {
  if (!fs.existsSync(dirPath)) return { files: 0, bytes: 0 };
  let files = 0;
  let bytes = 0;
  const stack = [dirPath];
  while (stack.length > 0) {
    const cur = stack.pop();
    const entries = fs.readdirSync(cur, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile()) {
        files += 1;
        bytes += fs.statSync(full).size;
      }
    }
  }
  return { files, bytes };
}

function summarizeMs(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const p95Idx = Math.min(n - 1, Math.max(0, Math.ceil(n * 0.95) - 1));
  return {
    min_ms: Number(sorted[0].toFixed(2)),
    median_ms: Number(median.toFixed(2)),
    p95_ms: Number(sorted[p95Idx].toFixed(2)),
    samples_ms: samples.map((x) => Number(x.toFixed(2))),
  };
}

function parseChecksumLine(stdout, expectedKey) {
  for (const line of stdout.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith(`${expectedKey}=`)) {
      return trimmed.slice(expectedKey.length + 1);
    }
  }
  return null;
}

function toKib(bytes) {
  return bytes === null ? null : Number((bytes / 1024).toFixed(2));
}

function toMib(bytes) {
  return bytes === null ? null : Number((bytes / (1024 * 1024)).toFixed(2));
}

function probeTkyBuildStats() {
  const mainTky = path.join(TKY_ROOT, "cmd/tky/main.tky");
  try {
    const src = fs.readFileSync(mainTky, "utf8");
    return src.includes("--build-stats");
  } catch {
    return false;
  }
}

function captureToolVersions() {
  const grab = (cmd, args) => {
    const res = spawnSync(cmd, args, { encoding: "utf8" });
    return (res.stdout || res.stderr || "").trim().split(/\r?\n/)[0] || "unknown";
  };
  return {
    node: grab(TOOLS.node, ["--version"]),
    rustc: grab(TOOLS.rustc, ["--version"]),
    moon: grab(TOOLS.moon, ["--version"]),
    tky_commit: grab("git", ["-C", TKY_ROOT, "rev-parse", "HEAD"]),
    bench_commit: grab("git", ["-C", REPO_ROOT, "rev-parse", "HEAD"]),
    platform: `${os.platform()} ${os.arch()} ${os.release()}`,
    cpu: os.cpus()[0]?.model ?? "unknown",
    cpu_cores: os.cpus().length,
  };
}

function getRuntimeTargets() {
  const r = (p) => path.join(REPO_ROOT, p);
  return [
    {
      id: "rust-native",
      label: "Rust (native --release)",
      category: "native",
      buildNeeded: () => !fs.existsSync(r("rust/target/release/tsukuyomi-bench")),
      build: () => runTimed(TOOLS.cargo, ["build", "--release", "--manifest-path", r("rust/Cargo.toml")]),
      artifactPaths: [r("rust/target/release/tsukuyomi-bench")],
      run: (wId) => ({ cmd: r("rust/target/release/tsukuyomi-bench"), args: [wId], env: process.env, checkLeak: false }),
    },
    {
      id: "haskell-native",
      label: "Haskell (GHC 9.10.3 -O2)",
      category: "native",
      buildNeeded: () => !fs.existsSync(r("haskell/_build/bench")),
      build: () => {
        fs.mkdirSync(r("haskell/_build"), { recursive: true });
        return runTimed(TOOLS.nix, [
          "develop",
          "--command",
          "ghc",
          "-O2",
          "-Wall",
          "-threaded",
          "-rtsopts",
          "-outputdir",
          "haskell/_build",
          "-o",
          "haskell/_build/bench",
          "haskell/Main.hs",
        ]);
      },
      artifactPaths: [r("haskell/_build/bench")],
      run: (wId) => ({ cmd: r("haskell/_build/bench"), args: [wId, "+RTS", "-N"], env: process.env, checkLeak: false }),
    },
    {
      id: "moonbit-native",
      label: "MoonBit (native --release)",
      category: "native",
      buildNeeded: () => !fs.existsSync(r("moonbit/_build/native/release/build/cmd/cli/cli.exe")),
      build: () => runTimed(TOOLS.moon, ["build", "--release", "--target", "native"], { cwd: r("moonbit") }),
      artifactPaths: [r("moonbit/_build/native/release/build/cmd/cli/cli.exe")],
      run: (wId) => ({
        cmd: r("moonbit/_build/native/release/build/cmd/cli/cli.exe"),
        args: [wId],
        env: process.env,
        checkLeak: false,
      }),
    },
    {
      id: "moonbit-wasm",
      label: "MoonBit (wasm --release, Node v26)",
      category: "wasm",
      buildNeeded: () => !fs.existsSync(r("moonbit/_build/wasm/release/build/cmd/exports/exports.wasm")),
      build: () => runTimed(TOOLS.moon, ["build", "--release", "--target", "wasm"], { cwd: r("moonbit") }),
      artifactPaths: [r("moonbit/_build/wasm/release/build/cmd/exports/exports.wasm")],
      run: (wId) => ({
        cmd: TOOLS.node,
        args: [r("moonbit/run_wasm.mjs"), r("moonbit/_build/wasm/release/build/cmd/exports/exports.wasm"), wId],
        env: process.env,
        checkLeak: false,
      }),
    },
    {
      id: "moonbit-wasm-gc",
      label: "MoonBit (wasm-gc --release, Node v26)",
      category: "wasm",
      buildNeeded: () => !fs.existsSync(r("moonbit/_build/wasm-gc/release/build/cmd/exports/exports.wasm")),
      build: () => runTimed(TOOLS.moon, ["build", "--release", "--target", "wasm-gc"], { cwd: r("moonbit") }),
      artifactPaths: [r("moonbit/_build/wasm-gc/release/build/cmd/exports/exports.wasm")],
      run: (wId) => ({
        cmd: TOOLS.node,
        args: [r("moonbit/run_wasm.mjs"), r("moonbit/_build/wasm-gc/release/build/cmd/exports/exports.wasm"), wId],
        env: process.env,
        checkLeak: false,
      }),
    },
    {
      id: "moonbit-js",
      label: "MoonBit (js --release, Node v26)",
      category: "js",
      buildNeeded: () => !fs.existsSync(r("moonbit/_build/js/release/build/cmd/exports/exports.js")),
      build: () => runTimed(TOOLS.moon, ["build", "--release", "--target", "js"], { cwd: r("moonbit") }),
      artifactPaths: [r("moonbit/_build/js/release/build/cmd/exports/exports.js")],
      run: (wId) => ({
        cmd: TOOLS.node,
        args: [r("moonbit/run_js.mjs"), wId],
        env: process.env,
        checkLeak: false,
      }),
    },
    {
      id: "ts-plain",
      label: "TypeScript (plain, Node v26)",
      category: "js",
      buildNeeded: () => !fs.existsSync(r("typescript/dist/plain.js")),
      build: () => runTimed(TOOLS.tsc, ["-p", r("typescript/tsconfig.json")]),
      artifactPaths: [r("typescript/dist/plain.js")],
      run: (wId) => ({ cmd: TOOLS.node, args: [r("typescript/dist/plain.js"), wId], env: process.env, checkLeak: false }),
    },
    {
      id: "ts-effect",
      label: "TypeScript (effect@4.1.5, Node v26)",
      category: "js",
      buildNeeded: () => !fs.existsSync(r("typescript/dist/effect_bench.js")),
      build: () => runTimed(TOOLS.tsc, ["-p", r("typescript/tsconfig.json")]),
      artifactPaths: [r("typescript/dist/effect_bench.js")],
      run: (wId) => ({ cmd: TOOLS.node, args: [r("typescript/dist/effect_bench.js"), wId], env: process.env, checkLeak: false }),
    },
    {
      id: "tsukuyomi-native-c",
      label: "Tsukuyomi (native C11 -O2)",
      category: "native",
      buildNeeded: () => !fs.existsSync(r("tsukuyomi/_build/tsukuyomi_bench")),
      build: () => runTimed(TOOLS.tky, ["build", r("tsukuyomi")], { env: TKY_ENV }),
      artifactPaths: [r("tsukuyomi/_build/tsukuyomi_bench")],
      run: (wId) => ({ cmd: r("tsukuyomi/_build/tsukuyomi_bench"), args: [wId], env: TKY_ENV, checkLeak: true }),
    },
    {
      id: "tsukuyomi-native-cranelift",
      label: "Tsukuyomi (native Cranelift)",
      category: "native",
      buildNeeded: () => !fs.existsSync(r("tsukuyomi/_build/tsukuyomi_bench_cranelift")),
      build: () => runTimed(TOOLS.tky, ["build", "--backend", "cranelift", r("tsukuyomi")], { env: TKY_ENV }),
      artifactPaths: [r("tsukuyomi/_build/tsukuyomi_bench_cranelift")],
      run: (wId) => ({ cmd: r("tsukuyomi/_build/tsukuyomi_bench_cranelift"), args: [wId], env: TKY_ENV, checkLeak: true }),
    },
    {
      id: "tsukuyomi-wasm",
      label: "Tsukuyomi (wasm standalone, Node v26)",
      category: "wasm",
      buildNeeded: () => !fs.existsSync(r("tsukuyomi/_build/wasm/tsukuyomi_bench.wasm")),
      build: () => runTimed(TOOLS.tky, ["build", "--target", "wasm", r("tsukuyomi")], { env: TKY_ENV }),
      artifactPaths: [
        r("tsukuyomi/_build/wasm/tsukuyomi_bench.wasm"),
        r("tsukuyomi/_build/wasm/tsukuyomi_bench.mjs"),
      ],
      run: (wId) => ({
        cmd: TOOLS.node,
        args: [r("tsukuyomi/_build/wasm/tsukuyomi_bench.mjs"), wId],
        env: TKY_ENV,
        checkLeak: true,
      }),
    },
    {
      id: "tsukuyomi-wasm-js",
      label: "Tsukuyomi (wasm+JSPI+effect@4.1.5+SlabView)",
      category: "wasm",
      buildNeeded: () => !fs.existsSync(r("tsukuyomi/_build/wasm/tsukuyomi_bench.wasm")),
      build: () => runTimed(TOOLS.tky, ["build", "--target", "wasm", r("tsukuyomi")], { env: TKY_ENV }),
      artifactPaths: [
        r("tsukuyomi/_build/wasm/tsukuyomi_bench.wasm"),
        r("tsukuyomi/_build/wasm/tsukuyomi_bench.mjs"),
      ],
      run: (wId) => ({
        cmd: TOOLS.node,
        args: [r("tsukuyomi/run_wasm_js.mjs"), wId],
        env: TKY_ENV,
        checkLeak: true,
      }),
    },
  ];
}

function runRuntimeSuite(opts) {
  const targets = getRuntimeTargets();
  const builtShared = new Set();
  const results = [];

  for (const target of targets) {
    const needsBuild = opts.rebuild || target.buildNeeded();
    if (needsBuild) {
      if (
        (target.id === "ts-effect" && builtShared.has("tsc")) ||
        (target.id === "tsukuyomi-wasm-js" && builtShared.has("tky-wasm"))
      ) {
        // Already rebuilt cleanly in this sweep.
      } else {
        console.log(`[runtime] building ${target.id}...`);
        target.build();
        if (target.id === "ts-plain") builtShared.add("tsc");
        if (target.id === "tsukuyomi-wasm") builtShared.add("tky-wasm");
      }
    }

    const artifactBreakdown = {};
    let artifactBytes = 0;
    for (const p of target.artifactPaths) {
      const sz = fileSize(p);
      artifactBreakdown[path.relative(REPO_ROOT, p)] = sz;
      artifactBytes += sz;
    }

    const workloads = {};
    for (const wl of WORKLOADS) {
      for (let w = 0; w < opts.warmup; w += 1) {
        const spec = target.run(wl.id);
        const warm = runTimed(spec.cmd, spec.args, { env: spec.env, checkLeak: spec.checkLeak });
        const got = parseChecksumLine(warm.stdout, wl.key);
        if (got !== wl.expected) {
          throw new Error(`Warmup checksum mismatch for ${target.id} ${wl.key}: got ${got}, expected ${wl.expected}`);
        }
      }

      const samples = [];
      let maxRss = 0;
      let sawRss = false;
      let verifiedChecksum = null;

      for (let it = 0; it < opts.iterations; it += 1) {
        const spec = target.run(wl.id);
        const res = runTimed(spec.cmd, spec.args, { env: spec.env, checkLeak: spec.checkLeak });
        const got = parseChecksumLine(res.stdout, wl.key);
        if (got !== wl.expected) {
          throw new Error(
            `CHECKSUM MISMATCH for ${target.id} ${wl.key} (iter ${it + 1}): got ${got}, expected ${wl.expected}\nSTDOUT:\n${res.stdout}`
          );
        }
        verifiedChecksum = got;
        samples.push(res.wallMs);
        if (res.peakRssBytes !== null) {
          sawRss = true;
          if (res.peakRssBytes > maxRss) maxRss = res.peakRssBytes;
        }
      }

      const stats = summarizeMs(samples);
      workloads[wl.key] = {
        ...stats,
        peak_rss_bytes: sawRss ? maxRss : null,
        peak_rss_mib: sawRss ? toMib(maxRss) : null,
        checksum: verifiedChecksum,
        verified: verifiedChecksum === wl.expected,
      };
      console.log(
        `[runtime] ${target.id} ${wl.key}: median=${stats.median_ms}ms rss=${sawRss ? toMib(maxRss) + "MiB" : "n/a"} checksum=${verifiedChecksum} OK`
      );
    }

    results.push({
      id: target.id,
      label: target.label,
      category: target.category,
      artifact_bytes: artifactBytes,
      artifact_kib: toKib(artifactBytes),
      artifact_breakdown: artifactBreakdown,
      workloads,
    });
  }

  return results;
}

function generateDag(lang, salt) {
  runTimed(TOOLS.node, [
    path.join(REPO_ROOT, "compiler_bench/generate.mjs"),
    "--target",
    lang,
    "--leaf-salt",
    String(salt),
  ]);
}

function verifyMoonWasmGcDag(wasmPath, expectedChecksum) {
  const code = `
    import fs from "node:fs";
    const bytes = fs.readFileSync(process.argv[1]);
    const { instance } = await WebAssembly.instantiate(bytes, { spectest: { print_char: () => {} } });
    if (typeof instance.exports._start === "function") instance.exports._start();
    const got = instance.exports.run_dag().toString();
    console.log("dag_checksum=" + got);
  `;
  const res = runTimed(TOOLS.node, ["--input-type=module", "-e", code, wasmPath]);
  const got = parseChecksumLine(res.stdout, "dag_checksum");
  if (got !== expectedChecksum) {
    throw new Error(`MoonBit wasm-gc DAG checksum mismatch: got ${got}, expected ${expectedChecksum}`);
  }
}

function verifyDagChecksum(target, salt) {
  const expected = EXPECTED_DAG[salt];
  const res = target.verifyRun();
  const got = parseChecksumLine(res.stdout, "dag_checksum");
  if (got !== expected) {
    throw new Error(`DAG checksum mismatch for ${target.id} (salt=${salt}): got ${got}, expected ${expected}`);
  }
  return got;
}

function runCompilerSuite() {
  const wsMoon = path.join(REPO_ROOT, "compiler_bench/workspaces/moonbit");
  const wsTky = path.join(REPO_ROOT, "compiler_bench/workspaces/tsukuyomi");
  const tkyHasBuildStats = probeTkyBuildStats();

  const moonWasmExe = path.join(wsMoon, "_build/wasm/release/build/p11_app/p11_app.wasm");
  const moonWasmGcExe = path.join(wsMoon, "_build/wasm-gc/release/build/p11_app/p11_app.wasm");
  const moonNativeExe = path.join(wsMoon, "_build/native/release/build/p11_app/p11_app.exe");
  const tkyCExe = path.join(wsTky, "_build/dag_bench");
  const tkyClExe = path.join(wsTky, "_build/dag_bench_cranelift");
  const tkyWasmPath = path.join(wsTky, "_build/wasm/dag_bench.wasm");
  const tkyMjsPath = path.join(wsTky, "_build/wasm/dag_bench.mjs");

  const specs = [
    // Native vs Native
    {
      group: "native_vs_native",
      id: "moonbit-native",
      label: "MoonBit (native --release)",
      lang: "moonbit",
      wsDir: wsMoon,
      buildCmd: () => runTimed(TOOLS.moon, ["build", "--release", "--target", "native"], { cwd: wsMoon }),
      artifactPaths: [moonNativeExe],
      verifyRun: () => runTimed(moonNativeExe, []),
    },
    {
      group: "native_vs_native",
      id: "tsukuyomi-native-c",
      label: "Tsukuyomi (native C11 -O2)",
      lang: "tsukuyomi",
      wsDir: wsTky,
      buildCmd: () => runTimed(TOOLS.tky, ["build", wsTky], { env: TKY_ENV }),
      artifactPaths: [tkyCExe],
      verifyRun: () => runTimed(tkyCExe, [], { env: TKY_ENV, checkLeak: true }),
    },
    {
      group: "native_vs_native",
      id: "tsukuyomi-native-cranelift",
      label: "Tsukuyomi (native Cranelift)",
      lang: "tsukuyomi",
      wsDir: wsTky,
      buildCmd: () => runTimed(TOOLS.tky, ["build", "--backend", "cranelift", wsTky], { env: TKY_ENV }),
      artifactPaths: [tkyClExe],
      verifyRun: () => runTimed(tkyClExe, [], { env: TKY_ENV, checkLeak: true }),
    },
    // Wasm vs Wasm
    {
      group: "wasm_vs_wasm",
      id: "moonbit-wasm",
      label: "MoonBit (wasm --release)",
      lang: "moonbit",
      wsDir: wsMoon,
      buildCmd: () => runTimed(TOOLS.moon, ["build", "--release", "--target", "wasm"], { cwd: wsMoon }),
      artifactPaths: [moonWasmExe],
      verifyRun: () => runTimed(TOOLS.moonrun, [moonWasmExe]),
    },
    {
      group: "wasm_vs_wasm",
      id: "moonbit-wasm-gc",
      label: "MoonBit (wasm-gc --release)",
      lang: "moonbit",
      wsDir: wsMoon,
      buildCmd: () => runTimed(TOOLS.moon, ["build", "--release", "--target", "wasm-gc"], { cwd: wsMoon }),
      artifactPaths: [moonWasmGcExe],
      verifyRun: () => {
        // Handled explicitly in loop via salt.
        return { stdout: "" };
      },
      customVerify: (salt) => {
        verifyMoonWasmGcDag(moonWasmGcExe, EXPECTED_DAG[salt]);
        return EXPECTED_DAG[salt];
      },
    },
    {
      group: "wasm_vs_wasm",
      id: "tsukuyomi-wasm",
      label: "Tsukuyomi (wasm --target wasm)",
      lang: "tsukuyomi",
      wsDir: wsTky,
      buildCmd: () => runTimed(TOOLS.tky, ["build", "--target", "wasm", wsTky], { env: TKY_ENV }),
      artifactPaths: [tkyWasmPath, tkyMjsPath],
      verifyRun: () => runTimed(TOOLS.node, [tkyMjsPath], { env: TKY_ENV, checkLeak: true }),
    },
  ];

  const output = {
    native_vs_native: [],
    wasm_vs_wasm: [],
  };

  for (const spec of specs) {
    console.log(`[compiler] ${spec.group} :: ${spec.id} (cold -> leaf-inc -> cache-hit)...`);
    generateDag(spec.lang, 0);
    fs.rmSync(path.join(spec.wsDir, "_build"), { recursive: true, force: true });

    const cold = spec.buildCmd();
    const coldChecksum = spec.customVerify ? spec.customVerify(0) : verifyDagChecksum(spec, 0);

    const artifactBreakdown = {};
    let artifactBytes = 0;
    for (const p of spec.artifactPaths) {
      const sz = fileSize(p);
      artifactBreakdown[path.relative(REPO_ROOT, p)] = sz;
      artifactBytes += sz;
    }

    generateDag(spec.lang, 1);
    const inc = spec.buildCmd();
    const incChecksum = spec.customVerify ? spec.customVerify(1) : verifyDagChecksum(spec, 1);

    const hit = spec.buildCmd();
    const buildDirInfo = dirStats(path.join(spec.wsDir, "_build"));

    const cacheStats =
      spec.lang === "tsukuyomi" && !tkyHasBuildStats
        ? {
            status: "unsupported",
            reason: "tky --build-stats not yet implemented; awaiting Item 271",
            files: buildDirInfo.files,
            bytes: buildDirInfo.bytes,
            hit_rate: "unsupported",
          }
        : {
            status: "measured_build_dir",
            files: buildDirInfo.files,
            bytes: buildDirInfo.bytes,
            hit_rate: "unsupported",
          };

    output[spec.group].push({
      id: spec.id,
      label: spec.label,
      lang: spec.lang,
      cold_ms: Number(cold.wallMs.toFixed(2)),
      cold_peak_rss_bytes: cold.peakRssBytes,
      cold_peak_rss_mib: toMib(cold.peakRssBytes),
      incremental_leaf_ms: Number(inc.wallMs.toFixed(2)),
      incremental_leaf_peak_rss_bytes: inc.peakRssBytes,
      incremental_leaf_peak_rss_mib: toMib(inc.peakRssBytes),
      cache_hit_ms: Number(hit.wallMs.toFixed(2)),
      cache_hit_peak_rss_bytes: hit.peakRssBytes,
      cache_hit_peak_rss_mib: toMib(hit.peakRssBytes),
      artifact_bytes: artifactBytes,
      artifact_kib: toKib(artifactBytes),
      artifact_breakdown: artifactBreakdown,
      cache_stats: cacheStats,
      checksum_salt_0: coldChecksum,
      checksum_salt_1: incChecksum,
    });

    console.log(
      `[compiler] ${spec.id}: cold=${cold.wallMs.toFixed(1)}ms inc=${inc.wallMs.toFixed(1)}ms hit=${hit.wallMs.toFixed(1)}ms art=${toKib(artifactBytes)}KiB`
    );
  }

  // Restore generated workspaces to canonical --leaf-salt 0 state.
  generateDag("both", 0);
  return output;
}

function renderSummary(data) {
  const lines = [];
  lines.push("# Benchmark Summary (`tsukuyomi-benchmarks`)");
  lines.push("");
  lines.push(`- Generated: \`${data.timestamp}\``);
  lines.push(`- Iterations: \`${data.config.iterations}\` (warmup: \`${data.config.warmup}\`)`);
  lines.push(`- Host: \`${data.environment.platform}\` — ${data.environment.cpu} (${data.environment.cpu_cores} cores)`);
  lines.push(`- Node (ALL JS/Wasm): \`${data.environment.node}\``);
  lines.push(`- Rust: \`${data.environment.rustc}\``);
  lines.push(`- MoonBit: \`${data.environment.moon}\``);
  lines.push(`- Tsukuyomi commit: \`${data.environment.tky_commit}\``);
  lines.push("");
  if (data.config.iterations === 1) {
    lines.push(
      "> **Smoke run notice**: Captured with `--iterations 1` to validate harness operation and checksum parity across all targets. Final multi-iteration timed sweep should be executed on an idle CPU after Tsukuyomi Items 270/271/273/274 complete."
    );
    lines.push("");
  }

  if (data.runtime.length > 0) {
    const totalChecks = data.runtime.length * WORKLOADS.length;
    const passedChecks = data.runtime.reduce(
      (sum, t) => sum + WORKLOADS.filter((w) => t.workloads[w.key]?.verified).length,
      0
    );
    lines.push(`## Checksum Verification (${passedChecks}/${totalChecks} Passed)`);
    lines.push("");
    lines.push("| Target | Artifact (KiB) | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |");
    lines.push("| --- | ---: | --- | --- | --- | --- |");
    for (const t of data.runtime) {
      const cells = WORKLOADS.map((w) => {
        const wr = t.workloads[w.key];
        return wr?.verified ? `\`${wr.checksum}\` (OK)` : `FAIL`;
      });
      lines.push(`| ${t.label} | ${t.artifact_kib} | ${cells.join(" | ")} |`);
    }
    lines.push("");

    lines.push("## Runtime Benchmarks (ms: median / min / p95, peak RSS MiB)");
    lines.push("");
    lines.push("| Target | `w1_pure_cpu` | `w2_adt_memory` | `w3_buffer_scan` | `w4_effect_concurrency` |");
    lines.push("| --- | ---: | ---: | ---: | ---: |");
    for (const t of data.runtime) {
      const cells = WORKLOADS.map((w) => {
        const wr = t.workloads[w.key];
        const rss = wr.peak_rss_mib !== null ? `${wr.peak_rss_mib} MiB` : "n/a";
        return `${wr.median_ms} / ${wr.min_ms} / ${wr.p95_ms} ms (${rss})`;
      });
      lines.push(`| ${t.label} | ${cells.join(" | ")} |`);
    }
    lines.push("");
  }

  if (data.compiler) {
    lines.push("## Compiler Benchmarks — 12-Package DAG (Native vs Native)");
    lines.push("");
    lines.push("| Target | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats |");
    lines.push("| --- | ---: | ---: | ---: | ---: | ---: | --- |");
    for (const c of data.compiler.native_vs_native) {
      const cacheLabel =
        c.cache_stats.status === "unsupported"
          ? `unsupported (${c.cache_stats.files} files, ${toKib(c.cache_stats.bytes)} KiB in \`_build\`)`
          : `${c.cache_stats.files} files, ${toKib(c.cache_stats.bytes)} KiB (hit_rate: ${c.cache_stats.hit_rate})`;
      lines.push(
        `| ${c.label} | ${c.cold_ms} | ${c.cold_peak_rss_mib ?? "n/a"} | ${c.incremental_leaf_ms} | ${c.cache_hit_ms} | ${c.artifact_kib} | ${cacheLabel} |`
      );
    }
    lines.push("");

    lines.push("## Compiler Benchmarks — 12-Package DAG (Wasm vs Wasm)");
    lines.push("");
    lines.push("| Target | Cold (ms) | Cold RSS (MiB) | 1-Leaf Inc (ms) | Cache Hit (ms) | Artifact (KiB) | Cache Stats |");
    lines.push("| --- | ---: | ---: | ---: | ---: | ---: | --- |");
    for (const c of data.compiler.wasm_vs_wasm) {
      const cacheLabel =
        c.cache_stats.status === "unsupported"
          ? `unsupported (${c.cache_stats.files} files, ${toKib(c.cache_stats.bytes)} KiB in \`_build\`)`
          : `${c.cache_stats.files} files, ${toKib(c.cache_stats.bytes)} KiB (hit_rate: ${c.cache_stats.hit_rate})`;
      lines.push(
        `| ${c.label} | ${c.cold_ms} | ${c.cold_peak_rss_mib ?? "n/a"} | ${c.incremental_leaf_ms} | ${c.cache_hit_ms} | ${c.artifact_kib} | ${cacheLabel} |`
      );
    }
    lines.push("");
    lines.push(
      `DAG parity verified: \`--leaf-salt 0\` = \`${EXPECTED_DAG[0]}\`, \`--leaf-salt 1\` = \`${EXPECTED_DAG[1]}\`.`
    );
    lines.push("");
  }

  return lines.join("\n");
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const data = {
    timestamp: new Date().toISOString(),
    config: opts,
    environment: captureToolVersions(),
    expected_checksums: Object.fromEntries(WORKLOADS.map((w) => [w.key, w.expected])),
    runtime: [],
    compiler: null,
  };

  if (!opts.skipRuntime) {
    data.runtime = runRuntimeSuite(opts);
  }
  if (!opts.skipCompiler) {
    data.compiler = runCompilerSuite();
  }

  const resultsDir = path.join(REPO_ROOT, "results");
  fs.mkdirSync(resultsDir, { recursive: true });
  fs.writeFileSync(path.join(resultsDir, "latest.json"), JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.writeFileSync(path.join(resultsDir, "SUMMARY.md"), renderSummary(data), "utf8");
  console.log(`Wrote ${path.join(resultsDir, "latest.json")} and ${path.join(resultsDir, "SUMMARY.md")}`);
}

main();
