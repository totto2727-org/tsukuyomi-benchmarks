// oxlint-disable-next-line rules/no-node-imports -- Node plain HTTP/1.1 and HTTP/2 server benchmark.
import fsPromises from 'node:fs/promises'
// oxlint-disable-next-line rules/no-node-imports -- Node plain HTTP/1.1 server benchmark.
import http from 'node:http'
// oxlint-disable-next-line rules/no-node-imports -- Node plain HTTP/2 server benchmark.
import http2 from 'node:http2'

import { Array, Option, Predicate } from 'effect'

const CHECKSUM_MULT = 131
const CHECKSUM_ADD = 17
const STATUS_OK = 200
const STATUS_NOT_FOUND = 404
const RADIX_10 = 10
const KEEP_ALIVE_MS = 60_000
const ITEM_PREFIX = '/api/item/'

const getArg = (flag: string, fallback: string): string =>
  Option.match(
    Array.findFirstIndex(process.argv, (item) => item === flag),
    { onNone: () => fallback, onSome: (idx) => process.argv[idx + 1] ?? fallback },
  )

const buildBody = (urlPath: string): { status: number; body: string } => {
  if (urlPath.startsWith(ITEM_PREFIX)) {
    const id = Number.parseInt(urlPath.slice(ITEM_PREFIX.length), RADIX_10)
    if (!Number.isNaN(id)) {
      const checksum = id * CHECKSUM_MULT + CHECKSUM_ADD
      return {
        status: STATUS_OK,
        body: JSON.stringify({ id, tag: `item_${id}`, checksum }),
      }
    }
  }
  return { status: STATUS_NOT_FOUND, body: '{"error":"not_found"}' }
}

const proto = getArg('--proto', 'h1')
const certPath = getArg('--cert', '')
const keyPath = getArg('--key', '')

if (proto === 'h2') {
  const [cert, key] = await Promise.all([fsPromises.readFile(certPath), fsPromises.readFile(keyPath)])
  const server = http2.createSecureServer({ cert, key, allowHTTP1: true })
  server.on('stream', (stream: http2.ServerHttp2Stream, headers) => {
    const rawPath = headers[':path']
    const reqPath = Predicate.isString(rawPath) ? rawPath : '/'
    const { status, body } = buildBody(reqPath)
    stream.respond({
      ':status': status,
      'content-type': 'application/json',
      'x-bench-mw': 'ok',
    })
    stream.end(body)
  })
  server.listen(0, '127.0.0.1', () => {
    const addr = server.address()
    const port = Predicate.isObject(addr) && 'port' in addr && Predicate.isNumber(addr.port) ? addr.port : 0
    process.stdout.write(`READY url=https://127.0.0.1:${port}\n`)
  })
} else {
  const server = http.createServer((req, res) => {
    const { status, body } = buildBody(req.url ?? '/')
    res.writeHead(status, {
      'content-type': 'application/json',
      'x-bench-mw': 'ok',
    })
    res.end(body)
  })
  server.keepAliveTimeout = KEEP_ALIVE_MS
  server.listen(0, '127.0.0.1', () => {
    const addr = server.address()
    const port = Predicate.isObject(addr) && 'port' in addr && Predicate.isNumber(addr.port) ? addr.port : 0
    process.stdout.write(`READY url=http://127.0.0.1:${port}\n`)
  })
}
