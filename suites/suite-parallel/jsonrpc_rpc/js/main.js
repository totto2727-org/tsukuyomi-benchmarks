// oxlint-disable-next-line rules/no-node-imports -- Standalone Node benchmark uses built-in Buffer.
import { Buffer } from 'node:buffer'

const MOD = 1_000_000_000_039n
const CODE_METHOD_NOT_FOUND = -32601n
const CODE_INVALID_PARAMS = -32602n
const CODE_UNAUTHORIZED = -32002n

const normMod = (x) => {
  const m = x % MOD
  return m < 0n ? m + MOD : m
}

const encodeFrame = (msg) => {
  const body = JSON.stringify(msg)
  return `Content-Length: ${Buffer.byteLength(body, 'utf8')}\r\n\r\n${body}`
}

const createFrameDecoder = () => {
  // oxlint-disable-next-line rules/no-let -- Incremental stream framing buffer.
  let buf = Buffer.alloc(0)
  // oxlint-disable-next-line rules/no-let -- Pending Content-Length value.
  let contentLen = null

  return {
    feedMessages(chunk) {
      buf = Buffer.concat([buf, chunk])
      const out = []
      while (true) {
        if (contentLen === null) {
          const sep = buf.indexOf('\r\n\r\n')
          if (sep < 0) break
          const header = buf.subarray(0, sep).toString('utf8')
          for (const line of header.split('\r\n')) {
            if (line.startsWith('Content-Length:')) {
              contentLen = Number.parseInt(line.slice('Content-Length:'.length).trim(), 10)
            }
          }
          buf = buf.subarray(sep + 4)
        }
        if (contentLen !== null) {
          if (buf.length < contentLen) break
          const body = buf.subarray(0, contentLen).toString('utf8')
          buf = buf.subarray(contentLen)
          contentLen = null
          out.push(JSON.parse(body))
        }
      }
      return out
    },
    isClean() {
      return buf.length === 0 && contentLen === null
    },
  }
}

const dispatchJsonRpc = (msg) => {
  if (msg.id === undefined) return null
  if (msg.method === 'math.score') {
    if (!msg.params) {
      return { jsonrpc: '2.0', id: msg.id, error: { code: Number(CODE_INVALID_PARAMS), message: 'missing params' } }
    }
    const res = (msg.params.a * 131 + msg.params.b * 17 + 7) % 1_000_003
    return { jsonrpc: '2.0', id: msg.id, result: res }
  }
  if (msg.method === 'text.digest') {
    if (!msg.params) {
      return { jsonrpc: '2.0', id: msg.id, error: { code: Number(CODE_INVALID_PARAMS), message: 'missing params' } }
    }
    const res = (msg.params.tag.length * 97 + msg.params.seed * 31 + 13) % 1_000_003
    return { jsonrpc: '2.0', id: msg.id, result: res }
  }
  return {
    jsonrpc: '2.0',
    id: msg.id,
    error: { code: Number(CODE_METHOD_NOT_FOUND), message: `method not found: ${msg.method}` },
  }
}

const benchPhase1 = () => {
  const parts = []
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Deterministic message build.
  for (let i = 0; i < 1000; i += 1) {
    if (i % 25 === 24) {
      parts.push(encodeFrame({ jsonrpc: '2.0', id: i + 1, method: 'unknown.op' }))
    } else if (i % 2 === 0) {
      parts.push(
        encodeFrame({
          jsonrpc: '2.0',
          id: i + 1,
          method: 'math.score',
          params: { a: (i * 37 + 13) % 10_007, b: (i * 19 + 5) % 10_007 },
        }),
      )
    } else {
      parts.push(
        encodeFrame({
          jsonrpc: '2.0',
          id: i + 1,
          method: 'text.digest',
          params: { tag: `item_${i % 97}`, seed: (i * 23 + 11) % 10_007 },
        }),
      )
    }
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Deterministic notifications.
  for (let j = 0; j < 200; j += 1) {
    parts.push(
      encodeFrame({
        jsonrpc: '2.0',
        method: 'metrics.tick',
        params: { delta: (j * 7 + 3) % 100 },
      }),
    )
  }

  const wireBuf = Buffer.from(parts.join(''), 'utf8')
  const decoder = createFrameDecoder()
  const pending = new Map()
  // oxlint-disable-next-line rules/no-let -- Rolling checksum.
  let acc = 0n
  // oxlint-disable-next-line rules/no-let -- Decoded message count.
  let count = 0

  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Incremental 53-byte chunk feed.
  for (let pos = 0; pos < wireBuf.length; pos += 53) {
    const msgs = decoder.feedMessages(wireBuf.subarray(pos, Math.min(pos + 53, wireBuf.length)))
    for (const msg of msgs) {
      if (msg.id !== undefined) {
        const key = `i:${msg.id}`
        pending.set(key, msg.method)
        const resp = dispatchJsonRpc(msg)
        if (resp) {
          const methodName = pending.get(key) ?? ''
          pending.delete(key)
          const round = JSON.parse(JSON.stringify(resp))
          const valOrCode = BigInt(round.result !== undefined ? round.result : round.error.code)
          const step1 = (acc * 131n + BigInt(msg.id)) % MOD
          acc = (step1 * 131n + normMod(valOrCode) + BigInt(methodName.length)) % MOD
        }
      } else {
        acc = (acc * 131n + BigInt(msg.method.length) + 1n) % MOD
      }
      count += 1
    }
  }

  const okFlag = decoder.isClean() && pending.size === 0 && count === 1200 ? 1n : 0n
  return (acc * 131n + okFlag) % MOD
}

const dispatchOne = (tel, req) => {
  const auth = req.headers.Authorization ?? ''
  // oxlint-disable-next-line rules/no-let -- Response value.
  let resp
  if (auth !== 'Bearer bench-tok-42') {
    resp = { id: req.id, outcome: { RpcFailure: { kind: 'Unauthorized', code: Number(CODE_UNAUTHORIZED), message: 'unauthorized' } } }
  } else if (req.tag === 'order.price') {
    const v = (req.payload[0] * req.payload[1] + req.payload[2]) % 1_000_003
    resp = { id: req.id, outcome: { RpcSuccess: v } }
  } else if (req.tag === 'order.check') {
    const v = (req.payload.length * 131 + 17) % 1_000_003
    resp = { id: req.id, outcome: { RpcSuccess: v } }
  } else {
    resp = { id: req.id, outcome: { RpcFailure: { kind: 'MethodNotFound', code: Number(CODE_METHOD_NOT_FOUND), message: `unknown RPC method: ${req.tag}` } } }
  }
  const status = resp.outcome.RpcSuccess !== undefined ? 'ok' : 'error'
  tel.spans.push(`svc/${req.tag}`)
  tel.counters.set(`rpc_calls_total:${status}`, (tel.counters.get(`rpc_calls_total:${status}`) ?? 0) + 1)
  return resp
}

const extractRpcVal = (resp) =>
  resp.outcome.RpcSuccess !== undefined ? BigInt(resp.outcome.RpcSuccess) : BigInt(resp.outcome.RpcFailure.code)

const benchPhase2 = () => {
  const tel = { spans: [], counters: new Map() }
  const authHdr = { Authorization: 'Bearer bench-tok-42' }

  // oxlint-disable-next-line rules/no-let -- Rolling checksum.
  let c2a = 0n
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Unary RPC loop.
  for (let i = 0; i < 500; i += 1) {
    const headers = i % 10 === 9 ? {} : authHdr
    const req =
      i % 2 === 0
        ? { id: `u-${i}`, tag: 'order.price', payload: [(i * 13 + 7) % 997, (i * 17 + 3) % 997, i % 97], headers }
        : { id: `u-${i}`, tag: 'order.check', payload: `ord_${i % 199}`, headers }
    const decReq = JSON.parse(JSON.stringify(req))
    const resp = dispatchOne(tel, decReq)
    const decResp = JSON.parse(JSON.stringify(resp))
    c2a = (c2a * 131n + normMod(extractRpcVal(decResp)) + BigInt(i + 1)) % MOD
  }

  // oxlint-disable-next-line rules/no-let -- Rolling checksum.
  let c2bRaw = 0n
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Batch RPC loop.
  for (let b = 0; b < 50; b += 1) {
    const requests = []
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Build 10-item batch.
    for (let k = 0; k < 10; k += 1) {
      const idx = b * 10 + k
      if (k === 9) {
        requests.push({ id: `b-${idx}`, tag: 'missing.op', payload: null, headers: authHdr })
      } else if (idx % 2 === 0) {
        requests.push({ id: `b-${idx}`, tag: 'order.price', payload: [(idx * 13 + 7) % 997, (idx * 17 + 3) % 997, idx % 97], headers: authHdr })
      } else {
        requests.push({ id: `b-${idx}`, tag: 'order.check', payload: `ord_${idx % 199}`, headers: authHdr })
      }
    }
    const decReq = JSON.parse(JSON.stringify({ requests }))
    const batchResp = { responses: decReq.requests.map((r) => dispatchOne(tel, r)) }
    const decResp = JSON.parse(JSON.stringify(batchResp))
    for (const resp of decResp.responses) {
      c2bRaw = (c2bRaw * 131n + normMod(extractRpcVal(resp))) % MOD
    }
  }

  const c2b = (c2bRaw * 131n + BigInt(tel.spans.length)) % MOD
  return [c2a, c2b]
}

const c1 = benchPhase1()
const [c2a, c2b] = benchPhase2()
export const checksum = ((c1 * 131n + c2a) % MOD * 131n + c2b) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`jsonrpc_rpc_dispatch=${checksum.toString()}`)
