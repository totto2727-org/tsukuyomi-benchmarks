// oxlint-disable-next-line rules/no-node-imports -- Node HTTP/1.1 & HTTP/2 server constructors for NodeHttpServer.layer.
import fsPromises from 'node:fs/promises'
// oxlint-disable-next-line rules/no-node-imports -- Node HTTP/1.1 server constructor for NodeHttpServer.layer.
import http from 'node:http'
// oxlint-disable-next-line rules/no-node-imports -- Node HTTP/2 server constructor for NodeHttpServer.layer.
import http2 from 'node:http2'

import { NodeHttpServer, NodeRuntime } from '@effect/platform-node'
import { Array, Console, Effect, Option, Predicate } from 'effect'
import { HttpMiddleware, HttpRouter, HttpServer, HttpServerRequest, HttpServerResponse } from 'effect/http'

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

const proto = getArg('--proto', 'h1')
const certPath = getArg('--cert', '')
const keyPath = getArg('--key', '')

const benchMiddleware = HttpMiddleware.make((app) =>
  Effect.map(app, (resp) => HttpServerResponse.setHeader(resp, 'x-bench-mw', 'ok')),
)

const itemHandler = Effect.gen(function* () {
  const req = yield* HttpServerRequest.HttpServerRequest
  const rawPath = req.url.split('?')[0] ?? ''
  if (rawPath.startsWith(ITEM_PREFIX)) {
    const id = Number.parseInt(rawPath.slice(ITEM_PREFIX.length), RADIX_10)
    if (!Number.isNaN(id)) {
      const checksum = id * CHECKSUM_MULT + CHECKSUM_ADD
      return HttpServerResponse.jsonUnsafe({ id, tag: `item_${id}`, checksum }, { status: STATUS_OK })
    }
  }
  return HttpServerResponse.jsonUnsafe({ error: 'not_found' }, { status: STATUS_NOT_FOUND })
})

const routeLayer = HttpRouter.add('GET', '/api/item/:id', itemHandler)

const tlsMaterials =
  proto === 'h2' ? await Promise.all([fsPromises.readFile(certPath), fsPromises.readFile(keyPath)]) : undefined

const serverFactory =
  proto === 'h2' && Predicate.isNotNullish(tlsMaterials)
    ? () =>
        http2.createSecureServer({
          cert: tlsMaterials[0],
          key: tlsMaterials[1],
          allowHTTP1: true,
        })
    : () => {
        const srv = http.createServer()
        srv.keepAliveTimeout = KEEP_ALIVE_MS
        return srv
      }

const serverLayer = NodeHttpServer.layer(serverFactory, { host: '127.0.0.1', port: 0 })

const serveProgram = Effect.gen(function* () {
  const srv = yield* HttpServer.HttpServer
  const app = yield* HttpRouter.toHttpEffect(routeLayer)
  yield* srv.serve(benchMiddleware(app))
  const addr = srv.address
  const port = 'port' in addr ? addr.port : 0
  const scheme = proto === 'h2' ? 'https' : 'http'
  yield* Console.log(`READY url=${scheme}://127.0.0.1:${port}`)
  return yield* Effect.never
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level Effect HTTP server benchmark composition root.
NodeRuntime.runMain(Effect.scoped(serveProgram).pipe(Effect.provide(serverLayer)))
