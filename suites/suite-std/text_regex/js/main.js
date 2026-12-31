import { posix } from 'node:path'

const MOD = 1_000_000_000_039
const enc = new TextEncoder()
const dec = new TextDecoder('utf-8', { fatal: true })
const seg = new Intl.Segmenter('en', { granularity: 'grapheme' })

const modNorm = (x) => {
  const r = x % MOD
  return r < 0 ? r + MOD : r
}

const hashBytes = (bs, startAcc) => {
  let acc = startAcc
  for (let i = 0; i < bs.length; i += 1) {
    acc = modNorm(acc * 131 + bs[i])
  }
  return acc
}

const toAsciiLower = (s) => {
  let out = ''
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i)
    out += c >= 65 && c <= 90 ? String.fromCharCode(c + 32) : s[i]
  }
  return out
}

const toAsciiUpper = (s) => {
  let out = ''
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i)
    out += c >= 97 && c <= 122 ? String.fromCharCode(c - 32) : s[i]
  }
  return out
}

const isCjk = (cp) =>
  (cp >= 11904 && cp <= 12031) ||
  (cp >= 12288 && cp <= 12351) ||
  (cp >= 12352 && cp <= 12447) ||
  (cp >= 12448 && cp <= 12543) ||
  (cp >= 12544 && cp <= 12591) ||
  (cp >= 12592 && cp <= 12687) ||
  (cp >= 12688 && cp <= 12799) ||
  (cp >= 12800 && cp <= 13311) ||
  (cp >= 13312 && cp <= 19903) ||
  (cp >= 19968 && cp <= 40959) ||
  (cp >= 44032 && cp <= 55203) ||
  (cp >= 63744 && cp <= 64255) ||
  (cp >= 65072 && cp <= 65103) ||
  (cp >= 131072 && cp <= 196607) ||
  (cp >= 196608 && cp <= 262143)

const reLetter = /\p{L}/u

const charDisplayWidth = (cp) => {
  if (cp < 32 || (cp >= 0x7f && cp < 0xa0)) return 0
  if (cp >= 0x0300 && cp <= 0x036f) return 0
  if (isCjk(cp)) return 2
  if (cp >= 0xff01 && cp <= 0xff60) return 2
  if (cp >= 0xffe0 && cp <= 0xffe6) return 2
  return 1
}

const strLoop = (raw, n) => {
  let acc = 0
  for (let i = n; i >= 1; i -= 1) {
    const trimmed = raw.trim()
    const lower = toAsciiLower(trimmed)
    const upper = toAsciiUpper(trimmed)
    const idx = lower.indexOf('api')
    const has = upper.includes('READY') ? 1 : 0
    const rep1 = lower.replace('alpha', 'omega')
    const repAll = rep1.replaceAll(':', '-')
    const parts = repAll.split(',')
    const joined = parts.join('|')
    const delta = idx * 31 + has * 7 + parts.length * 13 + Buffer.byteLength(joined, 'utf8')
    acc = modNorm(acc * 131 + delta)
    if (i === 1) acc = hashBytes(enc.encode(joined), acc)
  }
  return acc
}

const unicodeLoop = (sample, n) => {
  let acc = 0
  for (let i = n; i >= 1; i -= 1) {
    const trimmed = sample.trim()
    const utf8 = enc.encode(trimmed)
    const reencoded = dec.decode(utf8)
    const nfd = reencoded.normalize('NFD')
    const nfc = nfd.normalize('NFC')
    const nfdBytes = enc.encode(nfd)
    const nfcBytes = enc.encode(nfc)
    let gcnt = 0
    let dw = 0
    for (const part of seg.segment(nfc)) {
      gcnt += 1
      let gw = 0
      for (const ch of part.segment) {
        const w = charDisplayWidth(ch.codePointAt(0))
        if (w > gw) gw = w
      }
      dw += gw
    }
    let letters = 0
    let digits = 0
    let cjk = 0
    for (const ch of reencoded) {
      const cp = ch.codePointAt(0)
      if (reLetter.test(ch)) letters += 1
      if (cp >= 48 && cp <= 57) digits += 1
      if (isCjk(cp)) cjk += 1
    }
    const ucd = letters * 10007 + digits * 131 + cjk
    acc = modNorm(acc * 131 + nfdBytes.length * 1009 + nfcBytes.length * 131 + gcnt * 17 + dw * 7 + ucd)
    if (i === 1) acc = hashBytes(nfcBytes, acc)
  }
  return acc
}

const regexLoop = (re, hit, miss, n) => {
  let acc = 0
  for (let i = 0; i < n; i += 1) {
    if (re.test(hit)) acc += 1
    if (re.test(miss)) acc += 1
  }
  return acc
}

const regexOpsLoop = (reCi, reFind, reCap, reNum, line1, line2, n) => {
  let acc = 0
  for (let i = n; i >= 1; i -= 1) {
    const ciHit = reCi.test(line1) ? 1 : 0
    reFind.lastIndex = 0
    const ms = [...line1.matchAll(reFind)]
    let fHash = ms.length
    for (const m of ms) {
      const start = m.index
      const end = start + m[0].length
      fHash = modNorm(fHash * 31 + start * 7 + end + m[0].length)
    }
    const caps = reCap.exec(line2)
    const capScore = caps ? caps[1].length * 1009 + caps[2].length * 31 + caps[3].length : 0
    const rep = line1.replace(reNum, '#')
    acc = modNorm(acc * 131 + ciHit + fHash + capScore + rep.length)
    if (i === 1) acc = hashBytes(enc.encode(rep), acc)
  }
  return acc
}

const isIgnoredRules = (p) => {
  const base = posix.basename(p)
  let ignored = false
  if (posix.matchesGlob(base, '*.lock')) ignored = true
  if (posix.matchesGlob(p, 'target/**')) ignored = true
  if (posix.matchesGlob(base, 'keep.lock')) ignored = false
  return ignored
}

const bytesLoop = (buf, n) => {
  const needle = Buffer.from('status=ready', 'utf8')
  let acc = 0
  for (let i = 0; i < n; i += 1) {
    let nlCount = 0
    for (let j = 0; j < buf.length; j += 1) {
      if (buf[j] === 10) nlCount += 1
    }
    const firstPipe = buf.indexOf(124)
    const readyOff = buf.indexOf(needle)
    let lineHash = 0
    let pos = 0
    while (pos < buf.length) {
      let nl = buf.indexOf(10, pos)
      if (nl < 0) nl = buf.length
      let end = nl
      if (end > pos && buf[end - 1] === 13) end -= 1
      let fcnt = 1
      let fStart = pos
      let f3Len = 0
      for (let j = pos; j < end; j += 1) {
        if (buf[j] === 124) {
          if (fcnt === 4) f3Len = j - fStart
          fcnt += 1
          fStart = j + 1
        }
      }
      if (fcnt === 4) f3Len = end - fStart
      lineHash = modNorm(lineHash * 31 + fcnt * 7 + f3Len + (end - pos))
      pos = nl < buf.length ? nl + 1 : buf.length
    }
    const hdr = buf.length >= 10 ? 10 : 0
    const delta = modNorm(nlCount * 1009 + firstPipe * 31 + readyOff * 7 + hdr + lineHash)
    acc = modNorm(acc * 131 + delta)
  }
  return acc
}

const s1 = strLoop('  alpha:ready,beta:/api/v1,gamma:ok,alpha:42  ', 5000)
const s2 = unicodeLoop('  café e\u0301 東京 ガ 한글 2026  ', 3000)

const re1 = /status=ready/u
const re2 = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/u
const re3 = /(?:GET|POST) \/api\/[a-z]+/u
const re4 = /東京.駅/u
const c1 = regexLoop(re1, 'worker=5 status=ready', 'worker=5 status=queued', 20000)
const c2 = regexLoop(re2, '2026-12-22', '2026/12/22', 20000)
const c3 = regexLoop(re3, '09:30 GET /api/orders', '09:30 GET /assets/icon', 20000)
const c4 = regexLoop(re4, '路線 東京東駅 到着', '路線 東京駅 到着', 20000)
const reCi = /status=ready/iu
const reFind = /[a-z]+=[0-9]+/gu
const reCap = /([A-Z]+) (\/api\/[a-z0-9/]+) ([0-9]{3})/u
const reNum = /[0-9]+/gu
const s3a = modNorm(c1 * 1_000_003 + c2 * 1009 + c3 * 131 + c4 * 31)
const s3b = regexOpsLoop(
  reCi,
  reFind,
  reCap,
  reNum,
  'worker=5 STATUS=READY code=200 retry=3',
  'POST /api/v1/orders 201',
  3000,
)

let s4 = 0
for (let i = 0; i < 5000; i += 1) {
  const m1 = posix.matchesGlob('src/compiler/mir/lower.tky', 'src/**/*.tky') ? 1 : 0
  const m2 = posix.matchesGlob('src/compiler/mir/lower.rs', 'src/**/*.tky') ? 1 : 0
  const m3 = posix.matchesGlob('suites/suite-std/rust/Cargo.toml', 'suites/*/rust/Cargo.toml') ? 1 : 0
  const m4 = posix.matchesGlob('suites/a/b/rust/Cargo.toml', 'suites/*/rust/Cargo.toml') ? 1 : 0
  const m5 = posix.matchesGlob('docs/a/README.md', 'docs/?/README.md') ? 1 : 0
  const m6 = posix.matchesGlob('docs/ab/README.md', 'docs/?/README.md') ? 1 : 0
  const i1 = isIgnoredRules('build.lock') ? 1 : 0
  const i2 = isIgnoredRules('keep.lock') ? 1 : 0
  const i3 = isIgnoredRules('target/release/app') ? 1 : 0
  const i4 = isIgnoredRules('src/main.tky') ? 1 : 0
  const score = m1 + m2 * 2 + m3 * 4 + m4 * 8 + m5 * 16 + m6 * 32 + i1 * 64 + i2 * 128 + i3 * 256 + i4 * 512
  s4 = modNorm(s4 + score)
}

const chunks = []
for (let i = 0; i < 120; i += 1) {
  const st = i % 3 === 0 ? 'ready' : 'queued'
  chunks.push(`row|${i}|status=${st}|${(i * 37 + 13) % 1000}\n`)
}
const buf = Buffer.from(chunks.join(''), 'utf8')
const s5 = bytesLoop(buf, 300)

const b4 = Buffer.alloc(4)
b4.writeUInt32BE(305419896, 0)
const s6 = b4[0] * 16777216 + b4[1] * 65536 + b4[2] * 256 + b4[3]

export const checksum = modNorm(s1 + s2 + s3a + s3b + s4 + s5 + s6)
console.log(`text_unicode_glob_regex=${checksum}`)
