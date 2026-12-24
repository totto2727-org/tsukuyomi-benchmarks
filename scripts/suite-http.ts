// oxlint-disable-next-line rules/no-node-imports -- Spawning and managing long-lived HTTP server processes cleanly.
import { spawn } from 'node:child_process'
// oxlint-disable-next-line rules/no-node-imports -- Reading server READY line from child stdout.
import readline from 'node:readline'

import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Option, Path, Predicate, Schema } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import { round2, runTimed, summarizeMs, toMib } from './exec.ts'
import { BenchmarkReportSchema } from './schema.ts'
import type { HttpBenchPoint, HttpSuiteResult, HttpTargetResult } from './schema.ts'

const ITERATIONS = 5
const WARMUP = 1
const CONC_LOW = 8
const CONC_MID = 32
const CONC_HIGH = 128
const CONCURRENCIES = [1, CONC_LOW, CONC_MID, CONC_HIGH]
const REQ_COUNT_BY_C: Record<number, number> = { 1: 250, 8: 600, 32: 1000, 128: 1600 }
const DEFAULT_REQ_COUNT = 400
const KIB_TO_MIB = 1024
const RADIX_10 = 10
const DEC_3 = 3
const JSON_INDENT = 2
const SERVER_START_TIMEOUT_MS = 15_000
const KILL_GRACE_MS = 1000

const decodeReport = Schema.decodeEffect(Schema.fromJsonString(BenchmarkReportSchema))

const ServerStatsSchema = Schema.Struct({
  accepted_connections: Schema.Number,
  total_requests: Schema.Number,
  h1_requests: Schema.Number,
  h2_requests: Schema.Number,
})
const decodeServerStats = Schema.decodeEffect(Schema.fromJsonString(ServerStatsSchema))

const round3 = (val: number): number => Number(val.toFixed(DEC_3))

const parseKvLine = (line: string): Option.Option<[string, string]> => {
  const idx = line.indexOf('=')
  return idx > 0
    ? Option.some<[string, string]>([line.slice(0, idx).trim(), line.slice(idx + 1).trim()])
    : Option.none<[string, string]>()
}

const validatePoint = (
  kv: Record<string, string>,
  proto: string,
  requests: number,
): Effect.Effect<void, BenchmarkError> =>
  kv['checksum_verified'] === 'true' &&
  Number(kv['total_requests']) === requests &&
  Number(kv['error_rate_pct']) === 0 &&
  kv['negotiated_protocol'] === (proto === 'h2' ? 'HTTP/2' : 'HTTP/1.1')
    ? Effect.void
    : Effect.fail(new BenchmarkError({ message: `Invalid HTTP output for ${proto} requests=${String(requests)}` }))

const parseKv = (stdout: string): Record<string, string> => {
  const entries = Array.getSomes(Array.map(stdout.split(/\r?\n/u), parseKvLine))
  return Object.fromEntries(entries)
}

const generateTestCerts = Effect.fn('bench.http.generateTestCerts')(function* (certsDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs.remove(certsDir, { recursive: true, force: true })
  yield* fs.makeDirectory(certsDir, { recursive: true })
  const caKey = pathSvc.join(certsDir, 'ca.key')
  const caPem = pathSvc.join(certsDir, 'ca.pem')
  const srvKey = pathSvc.join(certsDir, 'server.key')
  const srvCsr = pathSvc.join(certsDir, 'server.csr')
  const srvPem = pathSvc.join(certsDir, 'server.pem')
  const extFile = pathSvc.join(certsDir, 'ext.cnf')
  yield* fs.writeFileString(
    extFile,
    'subjectAltName=IP:127.0.0.1,DNS:localhost\nbasicConstraints=CA:FALSE\nkeyUsage=digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n',
  )
  yield* runTimed('openssl', [
    'req',
    '-x509',
    '-newkey',
    'ec',
    '-pkeyopt',
    'ec_paramgen_curve:prime256v1',
    '-keyout',
    caKey,
    '-out',
    caPem,
    '-days',
    '1',
    '-nodes',
    '-subj',
    '/CN=Tsukuyomi Bench Test CA',
    '-addext',
    'basicConstraints=critical,CA:TRUE',
    '-addext',
    'keyUsage=critical,keyCertSign,cRLSign',
  ])
  yield* runTimed('openssl', [
    'req',
    '-newkey',
    'ec',
    '-pkeyopt',
    'ec_paramgen_curve:prime256v1',
    '-keyout',
    srvKey,
    '-out',
    srvCsr,
    '-nodes',
    '-subj',
    '/CN=127.0.0.1',
  ])
  yield* runTimed('openssl', [
    'x509',
    '-req',
    '-in',
    srvCsr,
    '-CA',
    caPem,
    '-CAkey',
    caKey,
    '-CAcreateserial',
    '-out',
    srvPem,
    '-days',
    '1',
    '-extfile',
    extFile,
  ])
  return { caPem, srvPem, srvKey }
})

interface RunningServer {
  url: string
  pid: number
  stop: () => Promise<void>
}

const spawnServerPromise = async (cmd: string, args: string[]): Promise<RunningServer> =>
  // oxlint-disable-next-line promise/avoid-new -- Long-lived child server emits READY line on stdout.
  new Promise<RunningServer>((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    const state = { settled: false, stderrBuf: '' }
    const timer = setTimeout(() => {
      if (!state.settled) {
        state.settled = true
        child.kill('SIGKILL')
        reject(
          new BenchmarkError({ message: `Server timed out: ${cmd} ${args.join(' ')}\nSTDERR: ${state.stderrBuf}` }),
        )
      }
    }, SERVER_START_TIMEOUT_MS)

    child.stderr.on('data', (chunk: Buffer) => {
      state.stderrBuf += chunk.toString('utf8')
    })

    const rl = readline.createInterface({ input: child.stdout })
    rl.on('line', (line) => {
      const trimmed = line.trim()
      if (!state.settled && trimmed.startsWith('READY url=')) {
        state.settled = true
        clearTimeout(timer)
        const url = trimmed.slice('READY url='.length)
        resolve({
          url,
          pid: child.pid ?? 0,
          stop: async () =>
            // oxlint-disable-next-line promise/avoid-new -- Wait for graceful SIGTERM exit with SIGKILL fallback.
            new Promise<void>((_resolve) => {
              rl.close()
              child.once('exit', () => {
                _resolve()
              })
              child.kill('SIGTERM')
              setTimeout(() => {
                child.kill('SIGKILL')
                _resolve()
              }, KILL_GRACE_MS)
            }),
        })
      }
    })
    child.once('exit', (code) => {
      if (!state.settled) {
        state.settled = true
        clearTimeout(timer)
        reject(new BenchmarkError({ message: `Server exited early (${code}): ${cmd}\nSTDERR: ${state.stderrBuf}` }))
      }
    })
  })

const startServerProcess = (cmd: string, args: string[]): Effect.Effect<RunningServer, BenchmarkError> =>
  Effect.tryPromise({
    try: async () => spawnServerPromise(cmd, args),
    catch: (cause) => new BenchmarkError({ message: String(cause) }),
  })

const readProcessRssMib = Effect.fn('bench.http.readProcessRssMib')(function* (pid: number) {
  if (pid <= 0) {
    return Option.none<number>()
  }
  const res = yield* runTimed('ps', ['-o', 'rss=', '-p', String(pid)]).pipe(
    Effect.catch(() => Effect.succeed({ wallMs: 0, peakRssBytes: undefined, stdout: '', stderr: '' })),
  )
  const kb = Number.parseInt(res.stdout.trim(), RADIX_10)
  return Number.isNaN(kb) ? Option.none<number>() : Option.some(round2(kb / KIB_TO_MIB))
})

const fetchRefServerStats = Effect.fn('bench.http.fetchRefServerStats')(function* (
  baseUrl: string,
  proto: 'h1' | 'h2',
  caPem: string,
) {
  const args = proto === 'h2' ? ['--cacert', caPem, '-sS', `${baseUrl}/__stats`] : ['-sS', `${baseUrl}/__stats`]
  const res = yield* runTimed('/usr/bin/curl', args)
  const parsed = yield* decodeServerStats(res.stdout.trim()).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: String(cause) })),
  )
  return { accepted_connections: parsed.accepted_connections, total_requests: parsed.total_requests }
})

interface TargetCmd {
  id: string
  label: string
  cmd: string
  buildArgs: (opts: {
    proto: 'h1' | 'h2'
    cert: string
    key: string
    url: string
    ca: string
    concurrency: number
    requests: number
  }) => string[]
  checkLeak?: boolean | undefined
}

const benchServerPoint = Effect.fn('bench.http.benchServerPoint')(function* (opts: {
  target: TargetCmd
  proto: 'h1' | 'h2'
  loadgenBin: string
  caPem: string
  server: RunningServer
  concurrency: number
}) {
  const reqCount = REQ_COUNT_BY_C[opts.concurrency] ?? DEFAULT_REQ_COUNT
  const lgArgs = [
    '--mode',
    'client',
    '--proto',
    opts.proto,
    '--url',
    opts.server.url,
    '--ca',
    opts.caPem,
    '--concurrency',
    String(opts.concurrency),
    '--requests',
    String(reqCount),
  ]
  const allRuns = yield* Effect.forEach(
    Array.makeBy(ITERATIONS + WARMUP, (idx) => idx),
    () => Effect.map(runTimed(opts.loadgenBin, lgArgs), (res) => parseKv(res.stdout)),
  )
  yield* Effect.forEach(allRuns, (kv) => validatePoint(kv, opts.proto, reqCount))
  const runs = allRuns.slice(WARMUP)
  const srvRssMib = Option.getOrUndefined(yield* readProcessRssMib(opts.server.pid))
  const maxErrPct = Math.max(...Array.map(runs, (kv) => Number(kv['error_rate_pct'] ?? '0')), 0)
  const allVerified = Array.every(runs, (kv) => kv['checksum_verified'] === 'true')
  const firstKv = Option.getOrUndefined(Array.head(runs))
  const negProto = firstKv?.['negotiated_protocol'] ?? (opts.proto === 'h2' ? 'HTTP/2' : 'HTTP/1.1')
  const pt: HttpBenchPoint = {
    concurrency: opts.concurrency,
    req_per_sec: round2(summarizeMs(Array.map(runs, (kv) => Number(kv['req_per_sec'] ?? '0'))).median_ms),
    p50_ms: round3(summarizeMs(Array.map(runs, (kv) => Number(kv['p50_ms'] ?? '0'))).median_ms),
    p95_ms: round3(summarizeMs(Array.map(runs, (kv) => Number(kv['p95_ms'] ?? '0'))).median_ms),
    p99_ms: round3(summarizeMs(Array.map(runs, (kv) => Number(kv['p99_ms'] ?? '0'))).median_ms),
    peak_rss_mib: srvRssMib,
    error_rate_pct: round2(maxErrPct),
    checksum_verified: allVerified,
    accepted_connections: undefined,
    total_requests: reqCount,
    reuse_ratio: undefined,
    negotiated_protocol: negProto,
  }
  yield* Console.log(
    `[http-server] ${opts.target.id} ${opts.proto} c=${opts.concurrency}: ${pt.req_per_sec} req/s p50=${pt.p50_ms}ms p95=${pt.p95_ms}ms p99=${pt.p99_ms}ms rss=${pt.peak_rss_mib ?? 'n/a'}MiB proto=${pt.negotiated_protocol} ok=${pt.checksum_verified}`,
  )
  return pt
})

const benchServerProto = Effect.fn('bench.http.benchServerProto')(function* (opts: {
  target: TargetCmd
  proto: 'h1' | 'h2'
  loadgenBin: string
  caPem: string
  srvPem: string
  srvKey: string
}) {
  const srvArgs = opts.target.buildArgs({
    proto: opts.proto,
    cert: opts.srvPem,
    key: opts.srvKey,
    url: '',
    ca: opts.caPem,
    concurrency: 1,
    requests: 0,
  })
  const server = yield* startServerProcess(opts.target.cmd, srvArgs)
  return yield* Effect.ensuring(
    Effect.forEach(CONCURRENCIES, (concurrency) =>
      benchServerPoint({
        target: opts.target,
        proto: opts.proto,
        loadgenBin: opts.loadgenBin,
        caPem: opts.caPem,
        server,
        concurrency,
      }),
    ),
    Effect.promise(async () => server.stop()),
  )
})

const benchClientPoint = Effect.fn('bench.http.benchClientPoint')(function* (opts: {
  target: TargetCmd
  proto: 'h1' | 'h2'
  refServerBin: string
  caPem: string
  srvPem: string
  srvKey: string
  concurrency: number
}) {
  const reqCount = REQ_COUNT_BY_C[opts.concurrency] ?? DEFAULT_REQ_COUNT
  const server = yield* startServerProcess(opts.refServerBin, [
    '--mode',
    'server',
    '--proto',
    opts.proto,
    '--cert',
    opts.srvPem,
    '--key',
    opts.srvKey,
  ])
  return yield* Effect.ensuring(
    Effect.gen(function* () {
      const cliArgs = opts.target.buildArgs({
        proto: opts.proto,
        cert: opts.srvPem,
        key: opts.srvKey,
        url: server.url,
        ca: opts.caPem,
        concurrency: opts.concurrency,
        requests: reqCount,
      })
      const cliEnv = { SSL_CERT_FILE: opts.caPem, NODE_EXTRA_CA_CERTS: opts.caPem }
      const allRuns = yield* Effect.forEach(
        Array.makeBy(ITERATIONS + WARMUP, (idx) => idx),
        () =>
          Effect.gen(function* () {
            const before = yield* fetchRefServerStats(server.url, opts.proto, opts.caPem)
            const res = yield* runTimed(opts.target.cmd, cliArgs, { env: cliEnv, checkLeak: opts.target.checkLeak })
            const after = yield* fetchRefServerStats(server.url, opts.proto, opts.caPem)
            const deltaConns = Math.max(1, after.accepted_connections - before.accepted_connections - 1)
            return { kv: parseKv(res.stdout), deltaConns, rss: res.peakRssBytes }
          }),
      )
      yield* Effect.forEach(allRuns, (item) => validatePoint(item.kv, opts.proto, reqCount))
      const runs = allRuns.slice(WARMUP)
      const connMed = summarizeMs(Array.map(runs, (item) => item.deltaConns)).median_ms
      const medConns = Math.max(1, Math.round(connMed))
      const rssVals = Array.filter(
        Array.map(runs, (item) => item.rss),
        Predicate.isNumber,
      )
      const maxRss = Array.isArrayNonEmpty(rssVals) ? Math.max(...rssVals) : undefined
      const firstRun = Option.getOrUndefined(Array.head(runs))
      const pt: HttpBenchPoint = {
        concurrency: opts.concurrency,
        req_per_sec: round2(summarizeMs(Array.map(runs, (item) => Number(item.kv['req_per_sec'] ?? '0'))).median_ms),
        p50_ms: round3(summarizeMs(Array.map(runs, (item) => Number(item.kv['p50_ms'] ?? '0'))).median_ms),
        p95_ms: round3(summarizeMs(Array.map(runs, (item) => Number(item.kv['p95_ms'] ?? '0'))).median_ms),
        p99_ms: round3(summarizeMs(Array.map(runs, (item) => Number(item.kv['p99_ms'] ?? '0'))).median_ms),
        peak_rss_mib: toMib(maxRss),
        error_rate_pct: round2(Math.max(...Array.map(runs, (item) => Number(item.kv['error_rate_pct'] ?? '0')), 0)),
        checksum_verified: Array.every(runs, (item) => item.kv['checksum_verified'] === 'true'),
        accepted_connections: medConns,
        total_requests: reqCount,
        reuse_ratio: round2(reqCount / medConns),
        negotiated_protocol: firstRun?.kv['negotiated_protocol'] ?? (opts.proto === 'h2' ? 'HTTP/2' : 'HTTP/1.1'),
      }
      yield* Console.log(
        `[http-client] ${opts.target.id} ${opts.proto} c=${opts.concurrency}: ${pt.req_per_sec} req/s conns=${medConns} reuse=${pt.reuse_ratio}x rss=${pt.peak_rss_mib ?? 'n/a'}MiB ok=${pt.checksum_verified}`,
      )
      return pt
    }),
    Effect.promise(async () => server.stop()),
  )
})

const buildServerTargets = (pathSvc: Path.Path, repoRoot: string): TargetCmd[] => {
  const buildDir = pathSvc.join(repoRoot, '_build', 'http-bench')
  const rustBin = pathSvc.join(repoRoot, 'http_bench', 'rust_http', 'target', 'release', 'rust-http-bench')
  const tsDir = pathSvc.join(repoRoot, 'http_bench', 'ts_http')
  return [
    {
      id: 'tsukuyomi',
      label: 'Tsukuyomi (std/http_server)',
      cmd: pathSvc.join(buildDir, 'tky-http-server'),
      buildArgs: ({ proto, cert, key }) => ['--proto', proto, '--cert', cert, '--key', key],
      checkLeak: true,
    },
    {
      id: 'rust',
      label: 'Rust (hyper + rustls)',
      cmd: rustBin,
      buildArgs: ({ proto, cert, key }) => ['--mode', 'server', '--proto', proto, '--cert', cert, '--key', key],
    },
    {
      id: 'go',
      label: 'Go (net/http)',
      cmd: pathSvc.join(buildDir, 'go-http-bench'),
      buildArgs: ({ proto, cert, key }) => ['--mode', 'server', '--proto', proto, '--cert', cert, '--key', key],
    },
    {
      id: 'ts-plain',
      label: 'Node TS (node:http / http2)',
      cmd: process.execPath,
      buildArgs: ({ proto, cert, key }) => [
        pathSvc.join(tsDir, 'plain-server.ts'),
        '--proto',
        proto,
        '--cert',
        cert,
        '--key',
        key,
      ],
    },
    {
      id: 'ts-effect',
      label: 'Effect TS (@effect/platform-node)',
      cmd: process.execPath,
      buildArgs: ({ proto, cert, key }) => [
        pathSvc.join(tsDir, 'effect-server.ts'),
        '--proto',
        proto,
        '--cert',
        cert,
        '--key',
        key,
      ],
    },
  ]
}

const buildClientTargets = (pathSvc: Path.Path, repoRoot: string): TargetCmd[] => {
  const buildDir = pathSvc.join(repoRoot, '_build', 'http-bench')
  const rustBin = pathSvc.join(repoRoot, 'http_bench', 'rust_http', 'target', 'release', 'rust-http-bench')
  const tsDir = pathSvc.join(repoRoot, 'http_bench', 'ts_http')
  return [
    {
      id: 'tsukuyomi',
      label: 'Tsukuyomi (std/http_tls rustls)',
      cmd: pathSvc.join(buildDir, 'tky-http-client'),
      buildArgs: ({ proto, url, ca, concurrency, requests }) => [
        '--proto',
        proto,
        '--url',
        url,
        '--ca',
        ca,
        '--concurrency',
        String(concurrency),
        '--requests',
        String(requests),
      ],
      checkLeak: true,
    },
    {
      id: 'rust',
      label: 'Rust (reqwest + rustls)',
      cmd: rustBin,
      buildArgs: ({ proto, url, ca, concurrency, requests }) => [
        '--mode',
        'client',
        '--proto',
        proto,
        '--url',
        url,
        '--ca',
        ca,
        '--concurrency',
        String(concurrency),
        '--requests',
        String(requests),
      ],
    },
    {
      id: 'go',
      label: 'Go (net/http)',
      cmd: pathSvc.join(buildDir, 'go-http-bench'),
      buildArgs: ({ proto, url, ca, concurrency, requests }) => [
        '--mode',
        'client',
        '--proto',
        proto,
        '--url',
        url,
        '--ca',
        ca,
        '--concurrency',
        String(concurrency),
        '--requests',
        String(requests),
      ],
    },
    {
      id: 'ts-plain',
      label: 'Node TS (fetch / http2)',
      cmd: process.execPath,
      buildArgs: ({ proto, url, ca, concurrency, requests }) => [
        pathSvc.join(tsDir, 'plain-client.ts'),
        '--proto',
        proto,
        '--url',
        url,
        '--ca',
        ca,
        '--concurrency',
        String(concurrency),
        '--requests',
        String(requests),
      ],
    },
    {
      id: 'ts-effect',
      label: 'Effect TS (HttpClient)',
      cmd: process.execPath,
      buildArgs: ({ proto, url, ca, concurrency, requests }) => [
        pathSvc.join(tsDir, 'effect-client.ts'),
        '--proto',
        proto,
        '--url',
        url,
        '--ca',
        ca,
        '--concurrency',
        String(concurrency),
        '--requests',
        String(requests),
      ],
    },
  ]
}

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const repoRoot = pathSvc.resolve(import.meta.dirname, '..')
  const buildDir = pathSvc.join(repoRoot, '_build', 'http-bench')
  const rustBin = pathSvc.join(repoRoot, 'http_bench', 'rust_http', 'target', 'release', 'rust-http-bench')
  const serverTargets = buildServerTargets(pathSvc, repoRoot)
  const clientTargets = buildClientTargets(pathSvc, repoRoot)
  const { caPem, srvPem, srvKey } = yield* generateTestCerts(pathSvc.join(buildDir, 'certs'))

  const servers: HttpTargetResult[] = yield* Effect.forEach(serverTargets, (target) =>
    Effect.gen(function* () {
      const http1 = yield* benchServerProto({ target, proto: 'h1', loadgenBin: rustBin, caPem, srvPem, srvKey })
      const http2 = yield* benchServerProto({ target, proto: 'h2', loadgenBin: rustBin, caPem, srvPem, srvKey })
      return { id: target.id, label: target.label, http1, http2 }
    }),
  )
  const clients: HttpTargetResult[] = yield* Effect.forEach(clientTargets, (target) =>
    Effect.gen(function* () {
      const http1 = yield* Effect.forEach(CONCURRENCIES, (concurrency) =>
        benchClientPoint({ target, proto: 'h1', refServerBin: rustBin, caPem, srvPem, srvKey, concurrency }),
      )
      const http2 = yield* Effect.forEach(CONCURRENCIES, (concurrency) =>
        benchClientPoint({ target, proto: 'h2', refServerBin: rustBin, caPem, srvPem, srvKey, concurrency }),
      )
      return { id: target.id, label: target.label, http1, http2 }
    }),
  )
  const httpSuite: HttpSuiteResult = { servers, clients }
  const latestPath = pathSvc.join(repoRoot, 'results', 'latest.json')
  const report = yield* decodeReport(yield* fs.readFileString(latestPath))
  yield* fs.writeFileString(latestPath, `${JSON.stringify({ ...report, http: httpSuite }, undefined, JSON_INDENT)}\n`)
  yield* Console.log(`[http] Updated ${latestPath} with ${servers.length} servers and ${clients.length} clients.`)
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
