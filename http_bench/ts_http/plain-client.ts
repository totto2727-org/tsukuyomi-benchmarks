// oxlint-disable-next-line rules/no-node-imports -- Node plain HTTP/2 client benchmark.
import fsPromises from 'node:fs/promises'
// oxlint-disable-next-line rules/no-node-imports -- Node plain HTTP/2 client benchmark.
import http2 from 'node:http2'

import { Array, Exit, Option, Order, Schema } from 'effect'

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

const state = { nextIdx: 0, errors: 0 }
const lats: number[] = []

const verifyPayload = (rawText: string, id: number): boolean => {
  const exit = decodeItemExit(rawText)
  if (Exit.isFailure(exit)) {
    return false
  }
  const parsed = exit.value
  return parsed.id === id && parsed.checksum === id * CHECKSUM_MULT + CHECKSUM_ADD
}

const runH2Request = async (session: http2.ClientHttp2Session, id: number): Promise<void> =>
  // oxlint-disable-next-line promise/avoid-new -- Node http2.ClientHttp2Stream uses EventEmitter callbacks.
  new Promise((resolve) => {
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
      if (meta.status === STATUS_OK && meta.mwOk && verifyPayload(Buffer.concat(chunks).toString('utf8'), id)) {
        lats.push(elapsed)
      } else {
        state.errors += 1
      }
      resolve()
    })
    stream.on('error', () => {
      state.errors += 1
      resolve()
    })
    stream.end()
  })

const runH1One = async (id: number): Promise<void> => {
  const reqT0 = performance.now()
  try {
    // oxlint-disable-next-line rules/no-fetch, rules/no-global-this -- Plain Node fetch/undici benchmark target.
    const resp = await globalThis.fetch(`${baseUrl}/api/item/${id}`)
    const text = await resp.text()
    const elapsed = performance.now() - reqT0
    if (resp.status === STATUS_OK && resp.headers.get('x-bench-mw') === 'ok' && verifyPayload(text, id)) {
      lats.push(elapsed)
    } else {
      state.errors += 1
    }
  } catch {
    state.errors += 1
  }
}

const drainWorker = async (runOne: (id: number) => Promise<void>): Promise<void> => {
  if (state.nextIdx >= totalRequests) {
    return
  }
  const idx = state.nextIdx
  state.nextIdx += 1
  await runOne((idx % ID_MOD) + 1)
  await drainWorker(runOne)
}

const startMs = performance.now()

if (proto === 'h2') {
  const caPem = await fsPromises.readFile(caPath)
  const session = http2.connect(baseUrl, { ca: caPem })
  await Promise.all(Array.makeBy(concurrency, async () => drainWorker(async (id) => runH2Request(session, id))))
  session.close()
} else {
  await Promise.all(Array.makeBy(concurrency, async () => drainWorker(runH1One)))
}

const totalSecs = (performance.now() - startMs) / MS_PER_SEC
const sorted = Array.sort(lats, Order.Number)
const rps = totalSecs > 0 ? sorted.length / totalSecs : 0
const errPct = totalRequests > 0 ? (state.errors * PCT_100) / totalRequests : 0

process.stdout.write(`req_per_sec=${rps.toFixed(DEC_2)}\n`)
process.stdout.write(`p50_ms=${percentile(sorted, PCT_50).toFixed(DEC_3)}\n`)
process.stdout.write(`p95_ms=${percentile(sorted, PCT_95).toFixed(DEC_3)}\n`)
process.stdout.write(`p99_ms=${percentile(sorted, PCT_99).toFixed(DEC_3)}\n`)
process.stdout.write(`error_rate_pct=${errPct.toFixed(DEC_2)}\n`)
process.stdout.write(`total_requests=${sorted.length}\n`)
process.stdout.write(`negotiated_protocol=${proto === 'h2' ? 'HTTP/2' : 'HTTP/1.1'}\n`)
process.stdout.write(`checksum_verified=${state.errors === 0 && sorted.length === totalRequests}\n`)
