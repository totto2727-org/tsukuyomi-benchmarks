// oxlint-disable-next-line rules/no-node-imports -- Node HTTP/2 client session for Effect HTTP/2 client benchmark.
import fsPromises from 'node:fs/promises'
// oxlint-disable-next-line rules/no-node-imports -- Node HTTP/2 client session for Effect HTTP/2 client benchmark.
import http2 from 'node:http2'

import { NodeRuntime } from '@effect/platform-node'
import { Array, Console, Effect, Exit, Option, Order, Predicate, Schema } from 'effect'
import { FetchHttpClient, HttpClient, HttpClientResponse } from 'effect/http'

const CHECKSUM_MULT = 131
const CHECKSUM_ADD = 17
const STATUS_OK = 200
const RADIX_10 = 10
const ID_MOD = 1000
const MS_PER_SEC = 1000
const PCT_50 = 0.5
const PCT_95 = 0.95
const PCT_99 = 0.99
const PCT_100 = 100
const DEC_2 = 2
const DEC_3 = 3

const ItemSchema = Schema.Struct({
  id: Schema.Number,
  tag: Schema.String,
  checksum: Schema.Number,
})
const decodeItemExit = Schema.decodeExit(Schema.fromJsonString(ItemSchema))
const decodeBodyJson = HttpClientResponse.schemaBodyJson(ItemSchema)

const getArg = (flag: string, fallback: string): string =>
  Option.match(
    Array.findFirstIndex(process.argv, (item) => item === flag),
    { onNone: () => fallback, onSome: (idx) => process.argv[idx + 1] ?? fallback },
  )

const percentile = (sorted: number[], pct: number): number => {
  if (Array.isArrayEmpty(sorted)) {
    return 0
  }
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * pct) - 1))
  return sorted[idx] ?? 0
}

const proto = getArg('--proto', 'h1')
const baseUrl = getArg('--url', 'http://127.0.0.1:8080').replace(/\/+$/u, '')
const caPath = getArg('--ca', '')
const concurrency = Number.parseInt(getArg('--concurrency', '1'), RADIX_10)
const totalRequests = Number.parseInt(getArg('--requests', '400'), RADIX_10)

const verifyPayload = (rawText: string, id: number): boolean => {
  const exit = decodeItemExit(rawText)
  if (Exit.isFailure(exit)) {
    return false
  }
  const parsed = exit.value
  return parsed.id === id && parsed.checksum === id * CHECKSUM_MULT + CHECKSUM_ADD
}

const runH2Effect = (session: http2.ClientHttp2Session, id: number): Effect.Effect<number | undefined> =>
  Effect.callback<number | undefined>((resume) => {
    const reqT0 = performance.now()
    const stream = session.request({ ':path': `/api/item/${id}`, ':method': 'GET' })
    const meta = { status: 0, mwOk: false }
    const chunks: Buffer[] = []
    stream.on('response', (headers) => {
      meta.status = headers[':status'] ?? 0
      meta.mwOk = headers['x-bench-mw'] === 'ok'
    })
    stream.on('data', (chunk: Buffer) => {
      chunks.push(chunk)
    })
    stream.on('end', () => {
      const elapsed = performance.now() - reqT0
      const valid = meta.status === STATUS_OK && meta.mwOk && verifyPayload(Buffer.concat(chunks).toString('utf8'), id)
      resume(Effect.succeed(valid ? elapsed : undefined))
    })
    stream.on('error', () => {
      resume(Effect.succeed(undefined))
    })
    stream.end()
  })

const summarizeBatch = (results: (number | undefined)[]): { lats: number[]; errors: number } => {
  const lats = Array.filter(results, Predicate.isNumber)
  return { lats, errors: results.length - lats.length }
}

const runH1Batch = Effect.fn('bench.effectClient.h1')(function* (indices: number[]) {
  const client = yield* HttpClient.HttpClient
  const results = yield* Effect.forEach(
    indices,
    (idx) =>
      Effect.gen(function* () {
        const id = (idx % ID_MOD) + 1
        const reqT0 = performance.now()
        return yield* client.get(`${baseUrl}/api/item/${id}`).pipe(
          Effect.flatMap((resp) =>
            Effect.gen(function* () {
              const body = yield* decodeBodyJson(resp)
              const elapsed = performance.now() - reqT0
              const mwOk = resp.headers['x-bench-mw'] === 'ok'
              const valid =
                resp.status === STATUS_OK &&
                mwOk &&
                body.id === id &&
                body.checksum === id * CHECKSUM_MULT + CHECKSUM_ADD
              return valid ? elapsed : undefined
            }),
          ),
          Effect.catch(() => Effect.succeed(undefined)),
        )
      }),
    { concurrency },
  )
  return summarizeBatch(results)
})

const runH2Batch = Effect.fn('bench.effectClient.h2')(function* (indices: number[]) {
  const caPem = yield* Effect.promise(async () => fsPromises.readFile(caPath))
  const session = http2.connect(baseUrl, { ca: caPem })
  const results = yield* Effect.forEach(indices, (idx) => runH2Effect(session, (idx % ID_MOD) + 1), { concurrency })
  session.close()
  return summarizeBatch(results)
})

const program = Effect.gen(function* () {
  const indices = Array.makeBy(totalRequests, (idx) => idx)
  const startMs = performance.now()
  const outcome = proto === 'h2' ? yield* runH2Batch(indices) : yield* runH1Batch(indices)
  const totalSecs = (performance.now() - startMs) / MS_PER_SEC
  const sorted = Array.sort(outcome.lats, Order.Number)
  const rps = totalSecs > 0 ? sorted.length / totalSecs : 0
  const errPct = totalRequests > 0 ? (outcome.errors * PCT_100) / totalRequests : 0

  yield* Console.log(`req_per_sec=${rps.toFixed(DEC_2)}`)
  yield* Console.log(`p50_ms=${percentile(sorted, PCT_50).toFixed(DEC_3)}`)
  yield* Console.log(`p95_ms=${percentile(sorted, PCT_95).toFixed(DEC_3)}`)
  yield* Console.log(`p99_ms=${percentile(sorted, PCT_99).toFixed(DEC_3)}`)
  yield* Console.log(`error_rate_pct=${errPct.toFixed(DEC_2)}`)
  yield* Console.log(`total_requests=${sorted.length}`)
  yield* Console.log(`negotiated_protocol=${proto === 'h2' ? 'HTTP/2' : 'HTTP/1.1'}`)
  yield* Console.log(`checksum_verified=${outcome.errors === 0 && sorted.length === totalRequests}`)
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level Effect HTTP client benchmark composition root.
NodeRuntime.runMain(program.pipe(Effect.provide(FetchHttpClient.layer)))
