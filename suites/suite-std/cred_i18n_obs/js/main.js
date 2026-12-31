import crypto from "node:crypto"

const MOD = 1_000_000_000_039
const HASH_MUL = 131
const NOW = 1_700_000_000
const TWO = 2

const CERT1_PEM = [
  "-----BEGIN CERTIFICATE-----",
  "MIH4MIGroAMCAQICAwEjRTAFBgMrZXAwJTEjMCEGA1UEAwwaYmVuY2gtbGVhZi50",
  "c3VrdXlvbWkubG9jYWwwHhcNMjMwMTAxMDAwMDAwWhcNMjYwMTAxMDAwMDAwWjAl",
  "MSMwIQYDVQQDDBpiZW5jaC1sZWFmLnRzdWt1eW9taS5sb2NhbDAqMAUGAytlcAMh",
  "AHm1Vi6P5lT5QHixEuipi6eQH4U65pW+1+DjkQutBJZkMAUGAytlcANBACJDbMgv",
  "FISII82OzBsqyB+D1ijEOXxGMmZKolByTbmRolTjeSIedVueOj3510xvj2j60iu9",
  "VkTNbtdFIqBIRw0=",
  "-----END CERTIFICATE-----",
  "",
].join("\n")

const CERT2_PEM = [
  "-----BEGIN CERTIFICATE-----",
  "MIH+MIGxoAMCAQICAwEjRTAFBgMrZXAwKDEmMCQGA1UEAwwdYmVuY2gtZXhwaXJl",
  "ZC50c3VrdXlvbWkubG9jYWwwHhcNMjAwMTAxMDAwMDAwWhcNMjIwMTAxMDAwMDAw",
  "WjAoMSYwJAYDVQQDDB1iZW5jaC1leHBpcmVkLnRzdWt1eW9taS5sb2NhbDAqMAUG",
  "AytlcAMhAHm1Vi6P5lT5QHixEuipi6eQH4U65pW+1+DjkQutBJZkMAUGAytlcANB",
  "ALr+qSv3Qeaxn+q2ho4zCrBEumuOUgX1euD7iRbzHb17h8pec0Jwrl+dXA7mAhZj",
  "gc3cFpfa+8W38dsZrqOc+w0=",
  "-----END CERTIFICATE-----",
  "",
].join("\n")

const nextLcg = (s) => (s * 48_271) % 2_147_483_647

const mixMod = (acc, v) => {
  const vm = v % MOD
  const vp = vm < 0 ? vm + MOD : vm
  return (acc * HASH_MUL + vp) % MOD
}

const strHash = (s) => {
  // oxlint-disable-next-line rules/no-let -- Rolling string hash.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- ASCII byte hash loop.
  for (let i = 0; i < s.length; i += 1) {
    acc = (acc * HASH_MUL + s.charCodeAt(i)) % MOD
  }
  return acc
}

const bytesHash = (buf) => {
  // oxlint-disable-next-line rules/no-let -- Rolling byte hash.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Byte scan loop.
  for (let i = 0; i < buf.length; i += 1) {
    acc = (acc * HASH_MUL + buf[i]) % MOD
  }
  return acc
}

const b64uEncode = (buf) => buf.toString("base64url")
const b64uDecode = (s) => Buffer.from(s, "base64url")

const signJwt = (alg, kid, claims, sec256, sec512, edPriv) => {
  const hB64 = b64uEncode(Buffer.from(JSON.stringify({ alg, kid, typ: "JWT" })))
  const pB64 = b64uEncode(Buffer.from(JSON.stringify(claims)))
  const input = `${hB64}.${pB64}`
  // oxlint-disable-next-line rules/no-let -- Signature buffer.
  let sig = null
  if (alg === "HS256") {
    sig = crypto.createHmac("sha256", sec256).update(input).digest()
  } else if (alg === "HS512") {
    sig = crypto.createHmac("sha512", sec512).update(input).digest()
  } else {
    sig = crypto.sign(null, Buffer.from(input), edPriv)
  }
  return `${input}.${b64uEncode(sig)}`
}

const parseUnverified = (tok) => {
  const parts = tok.split(".")
  if (parts.length !== 3) {
    return null
  }
  try {
    const header = JSON.parse(b64uDecode(parts[0]).toString("utf8"))
    const claims = JSON.parse(b64uDecode(parts[1]).toString("utf8"))
    const sig = b64uDecode(parts[2])
    return { claims, header, input: `${parts[0]}.${parts[1]}`, sig }
  } catch {
    return null
  }
}

const verifyJwt = (tok, expectedAlg, sec256, sec512, edPub) => {
  const parsed = parseUnverified(tok)
  if (parsed === null || parsed.header.alg !== expectedAlg) {
    return null
  }
  // oxlint-disable-next-line rules/no-let -- Signature verdict.
  let ok = false
  if (expectedAlg === "HS256") {
    const exp = crypto.createHmac("sha256", sec256).update(parsed.input).digest()
    ok = exp.length === parsed.sig.length && crypto.timingSafeEqual(exp, parsed.sig)
  } else if (expectedAlg === "HS512") {
    const exp = crypto.createHmac("sha512", sec512).update(parsed.input).digest()
    ok = exp.length === parsed.sig.length && crypto.timingSafeEqual(exp, parsed.sig)
  } else {
    ok = crypto.verify(null, Buffer.from(parsed.input), edPub, parsed.sig)
  }
  const c = parsed.claims
  if (!ok || NOW >= c.exp || NOW < c.nbf || c.iat > NOW || c.iss !== "https://auth.tsukuyomi.bench" || c.aud[0] !== "api.bench") {
    return null
  }
  return parsed
}

const hashVerified = (acc0, parsed) => {
  // oxlint-disable-next-line rules/no-let -- Accumulator.
  let acc = mixMod(acc0, strHash(parsed.claims.iss))
  acc = mixMod(acc, strHash(parsed.claims.sub))
  acc = mixMod(acc, strHash(parsed.claims.aud[0]))
  acc = mixMod(acc, parsed.claims.exp)
  acc = mixMod(acc, parsed.claims.iat)
  acc = mixMod(acc, strHash(parsed.claims.jti))
  return mixMod(acc, strHash(parsed.header.kid))
}

const jwkThumbprint = (jwk) => {
  const canon =
    jwk.kty === "oct"
      ? `{"k":${JSON.stringify(jwk.k)},"kty":"oct"}`
      : `{"crv":${JSON.stringify(jwk.crv)},"kty":"OKP","x":${JSON.stringify(jwk.x)}}`
  return b64uEncode(crypto.createHash("sha256").update(canon).digest())
}

const pemToDer = (pem) => {
  const body = pem
    .split("\n")
    .filter((ln) => ln.length > 0 && !ln.startsWith("-----"))
    .join("")
  return Buffer.from(body, "base64")
}

const extractCn = (dn) => {
  const hit = dn.split("\n").find((ln) => ln.startsWith("CN="))
  return hit === undefined ? "" : hit.slice(3)
}

const hashX509 = (acc0, der, expectedCn) => {
  const cert = new crypto.X509Certificate(der)
  const sCn = extractCn(cert.subject)
  const iCn = extractCn(cert.issuer)
  const nb = Math.trunc(Date.parse(cert.validFrom) / 1000)
  const na = Math.trunc(Date.parse(cert.validTo) / 1000)
  const valid = NOW >= nb && NOW <= na ? 1 : 0
  const siOk = sCn === expectedCn && iCn === expectedCn ? 1 : 0
  const spki = cert.publicKey.export({ format: "der", type: "spki" })
  const rawPk = spki.subarray(spki.length - 32)
  const fp = crypto.createHash("sha256").update(der).digest("hex")
  // oxlint-disable-next-line rules/no-let -- Accumulator.
  let acc = mixMod(acc0, 3)
  acc = mixMod(acc, strHash(sCn))
  acc = mixMod(acc, strHash(iCn))
  acc = mixMod(acc, nb)
  acc = mixMod(acc, na)
  acc = mixMod(acc, bytesHash(rawPk))
  acc = mixMod(acc, strHash(fp))
  acc = mixMod(acc, valid)
  return mixMod(acc, siOk)
}

const benchCred = () => {
  const sec256 = Buffer.from("tsukuyomi-bench-hs256-secret-032")
  const sec512 = Buffer.from("tsukuyomi-bench-hs512-secret-key-064-bytes-deterministic-padding")
  const seed = Buffer.from(Array.from({ length: 32 }, (_, i) => i + 1))
  const pkcs8Prefix = Buffer.from("302e020100300506032b657004220420", "hex")
  const edPriv = crypto.createPrivateKey({ format: "der", key: Buffer.concat([pkcs8Prefix, seed]), type: "pkcs8" })
  const edPub = crypto.createPublicKey(edPriv)
  const spki = edPub.export({ format: "der", type: "spki" })
  const edRawPub = spki.subarray(spki.length - 32)
  // oxlint-disable-next-line rules/no-let -- Checksum accumulator.
  let acc = mixMod(0, bytesHash(edRawPub))

  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- JWT loop.
  for (let i = 0; i < 60; i += 1) {
    const claims = {
      aud: ["api.bench"],
      exp: NOW + 300 + i,
      iat: NOW - 10,
      iss: "https://auth.tsukuyomi.bench",
      jti: `jti-${i}`,
      nbf: NOW - 60,
      sub: `user-${i}`,
    }
    const expClaims = {
      aud: ["api.bench"],
      exp: NOW - 5,
      iat: NOW - 90,
      iss: "https://auth.tsukuyomi.bench",
      jti: `exp-${i}`,
      nbf: NOW - 100,
      sub: `user-${i}`,
    }
    const t256 = signJwt("HS256", "hs256-k1", claims, sec256, sec512, edPriv)
    const t512 = signJwt("HS512", "hs512-k1", claims, sec256, sec512, edPriv)
    const tEd = signJwt("EdDSA", "ed-k1", claims, sec256, sec512, edPriv)
    acc = hashVerified(acc, verifyJwt(t256, "HS256", sec256, sec512, edPub))
    acc = hashVerified(acc, verifyJwt(t512, "HS512", sec256, sec512, edPub))
    acc = hashVerified(acc, verifyJwt(tEd, "EdDSA", sec256, sec512, edPub))
    acc = hashVerified(acc, parseUnverified(tEd))
    const tampRej = verifyJwt(`${t256}A`, "HS256", sec256, sec512, edPub) === null ? 1 : 0
    const tExp = signJwt("HS256", "hs256-k1", expClaims, sec256, sec512, edPriv)
    const expRej = verifyJwt(tExp, "HS256", sec256, sec512, edPub) === null ? 1 : 0
    acc = mixMod(mixMod(acc, tampRej), expRej)
  }

  const jwksJson = JSON.stringify({
    keys: [
      { alg: "HS256", k: b64uEncode(sec256), kid: "hs256-k1", kty: "oct" },
      { alg: "HS512", k: b64uEncode(sec512), kid: "hs512-k1", kty: "oct" },
      { alg: "EdDSA", crv: "Ed25519", kid: "ed-k1", kty: "OKP", x: b64uEncode(edRawPub) },
    ],
  })
  const sc = {
    aud: ["api.bench"],
    exp: 1_700_000_600,
    iat: 1_699_999_990,
    iss: "https://auth.tsukuyomi.bench",
    jti: "jwks-jti",
    nbf: 1_699_999_940,
    sub: "jwks-user",
  }
  const tok256 = signJwt("HS256", "hs256-k1", sc, sec256, sec512, edPriv)
  const tokEd = signJwt("EdDSA", "ed-k1", sc, sec256, sec512, edPriv)
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- JWKS loop.
  for (let i = 0; i < 40; i += 1) {
    const doc = JSON.parse(jwksJson)
    const j1 = doc.keys.find((k) => k.kid === "hs256-k1")
    const j2 = doc.keys.find((k) => k.kid === "hs512-k1")
    const j3 = doc.keys.find((k) => k.kid === "ed-k1")
    const tp1 = jwkThumbprint(j1)
    const tp2 = jwkThumbprint(j2)
    const tp3 = jwkThumbprint(j3)
    const f1 = doc.keys.some((k) => jwkThumbprint(k) === tp1) ? 1 : 0
    const f3 = doc.keys.some((k) => jwkThumbprint(k) === tp3) ? 1 : 0
    acc = mixMod(acc, strHash(tp1))
    acc = mixMod(acc, strHash(tp2))
    acc = mixMod(acc, strHash(tp3))
    acc = mixMod(acc, f1)
    acc = mixMod(acc, f3)
    acc = hashVerified(acc, verifyJwt(tok256, "HS256", sec256, sec512, edPub))
    acc = hashVerified(acc, verifyJwt(tokEd, "EdDSA", sec256, sec512, edPub))
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- X.509 loop.
  for (let i = 0; i < 80; i += 1) {
    const d1 = pemToDer(CERT1_PEM)
    const d2 = pemToDer(CERT2_PEM)
    acc = hashX509(acc, d1, "bench-leaf.tsukuyomi.local")
    acc = hashX509(acc, d1, "bench-leaf.tsukuyomi.local")
    acc = hashX509(acc, d2, "bench-expired.tsukuyomi.local")
    acc = hashX509(acc, d2, "bench-expired.tsukuyomi.local")
  }
  return acc
}

const fallbackChain = (loc) => {
  const out = []
  const seen = new Set()
  const push = (s) => {
    if (!seen.has(s)) {
      seen.add(s)
      out.push(s)
    }
  }
  push(loc.toString())
  if (loc.script !== undefined && loc.region !== undefined) {
    push(`${loc.language}-${loc.script}`)
  }
  push(loc.language)
  return out
}

const parseMilliWeight = (raw) => {
  const s = raw.trim()
  if (s === "1" || s === "1.0" || s === "1.00" || s === "1.000") {
    return 1000
  }
  if (s === "0") {
    return 0
  }
  if (s.startsWith("0.")) {
    // oxlint-disable-next-line rules/no-let -- Weight accumulator.
    let w = 0
    // oxlint-disable-next-line rules/no-let -- Decimal multiplier.
    let mul = 100
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fraction digit loop.
    for (let i = TWO; i < s.length && i < 5; i += 1) {
      const code = s.charCodeAt(i)
      if (code >= 48 && code <= 57) {
        w += (code - 48) * mul
        mul = Math.trunc(mul / 10)
      }
    }
    return w
  }
  return 1000
}

const parseAcceptLanguage = (header) => {
  const items = []
  const parts = header.split(",")
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Header entry loop.
  for (let i = 0; i < parts.length; i += 1) {
    const entry = parts[i].trim()
    if (entry.length === 0) {
      continue
    }
    const segs = entry.split(";")
    const tag = segs[0].trim()
    // oxlint-disable-next-line rules/no-let -- Default quality factor.
    let w = 1000
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Param scan loop.
    for (let j = 1; j < segs.length; j += 1) {
      const st = segs[j].trim()
      if (st.startsWith("q=") || st.startsWith("Q=")) {
        w = parseMilliWeight(st.slice(TWO))
        break
      }
    }
    if (w > 0 && tag !== "*" && tag.length > 0) {
      items.push([tag, w])
    }
  }
  items.sort((a, b) => b[1] - a[1])
  return items.map((it) => it[0])
}

const negotiate = (requested, avail, def) => {
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Candidate loop.
  for (let i = 0; i < requested.length; i += 1) {
    const loc = new Intl.Locale(requested[i].trim().replaceAll("_", "-"))
    const chain = fallbackChain(loc)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Fallback check loop.
    for (let j = 0; j < chain.length; j += 1) {
      if (avail.has(chain[j])) {
        return chain[j]
      }
    }
  }
  return def
}

const interpolate = (tmpl, params) => {
  // oxlint-disable-next-line rules/no-let -- Rendered string.
  let out = ""
  // oxlint-disable-next-line rules/no-let -- Cursor.
  let i = 0
  while (i < tmpl.length) {
    const ch = tmpl[i]
    if (ch === "{") {
      if (i + 1 < tmpl.length && tmpl[i + 1] === "{") {
        out += "{"
        i += TWO
      } else {
        const close = tmpl.indexOf("}", i + 1)
        if (close < 0) {
          break
        }
        const key = tmpl.slice(i + 1, close).trim()
        out += params[key] ?? ""
        i = close + 1
      }
    } else if (ch === "}" && i + 1 < tmpl.length && tmpl[i + 1] === "}") {
      out += "}"
      i += TWO
    } else {
      out += ch
      i += 1
    }
  }
  return out
}

const benchI18n = () => {
  const tags = ["en_us", "zh_hant_tw", "sr-latn-rs", "fr-CA", "ar-EG", "pl-PL", "ru-RU", "ja-JP", "de-DE", "cs-CZ", "pt-BR", "es-419"]
  const avail = new Set(["en", "fr", "zh-Hant", "ru", "pl", "ar", "ja"])
  const headers = [
    "fr-CA,fr;q=0.9,en-US;q=0.8,en;q=0.7",
    "zh-Hant-TW;q=0.9,zh;q=0.5,*;q=0.1",
    "de-DE,de;q=0.8,ar-EG;q=0.95",
    "pl-PL;q=0.6,ru-RU;q=0.85,ja-JP;q=0.4",
    "zz-ZZ;q=0,en-GB;q=0.7",
    "es-419,pt-BR;q=0.8,fr;q=0.3",
  ]
  // oxlint-disable-next-line rules/no-let -- Checksum accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- BCP 47 loop.
  for (let r = 0; r < 120; r += 1) {
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Tag loop.
    for (let i = 0; i < tags.length; i += 1) {
      const loc = new Intl.Locale(tags[i].trim().replaceAll("_", "-"))
      acc = mixMod(acc, strHash(loc.toString()))
      const chain = fallbackChain(loc)
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Chain hash loop.
      for (let j = 0; j < chain.length; j += 1) {
        acc = mixMod(acc, strHash(chain[j]))
      }
      acc = mixMod(acc, strHash(negotiate([tags[i]], avail, "en")))
    }
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Accept-Language loop.
    for (let i = 0; i < headers.length; i += 1) {
      const p = parseAcceptLanguage(headers[i])
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Parsed header loop.
      for (let j = 0; j < p.length; j += 1) {
        acc = mixMod(acc, strHash(p[j]))
      }
      acc = mixMod(acc, strHash(negotiate(p, avail, "en")))
    }
  }
  const pLocs = ["en", "fr", "ru", "pl", "ar", "ja"]
  const rules = new Map()
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Plural locale loop.
  for (let i = 0; i < pLocs.length; i += 1) {
    const pr = new Intl.PluralRules(pLocs[i], { type: "cardinal" })
    rules.set(pLocs[i], pr)
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Plural count loop.
    for (let n = 0; n < 200; n += 1) {
      acc = mixMod(acc, strHash(pr.select(n)))
    }
  }
  const enOrd = new Intl.PluralRules("en", { type: "ordinal" })
  rules.set("de", new Intl.PluralRules("de", { type: "cardinal" }))
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Ordinal count loop.
  for (let n = 0; n < 100; n += 1) {
    acc = mixMod(acc, strHash(enOrd.select(n)))
  }
  const texts = {
    ar: "Marhaba {name} min {region} {{v1}}",
    en: "Hello {name} from {region} {{v1}}",
    fr: "Bonjour {name} de {region} {{v1}}",
    ja: "Konnichiwa {name} {region} {{v1}}",
    pl: "Czesc {name} z {region} {{v1}}",
    ru: "Privet {name} iz {region} {{v1}}",
    "zh-Hant": "NiHao {name} {region} {{v1}}",
  }
  const plurals = {
    ar: { few: "{count} few", many: "{count} many", one: "1", other: "{count} other", two: "2", zero: "0" },
    en: { one: "{count} item for {name}", other: "{count} items for {name}" },
    fr: { one: "{count} element pour {name}", other: "{count} elements pour {name}" },
    ja: { other: "{count} ko" },
    pl: { few: "{count} pliki", many: "{count} plikow", one: "{count} plik", other: "{count} plk" },
    ru: { few: "{count} shtuki", many: "{count} shtuk", one: "{count} shtuka", other: "{count} sht" },
    "zh-Hant": { other: "{count} xiang" },
  }
  const reqs = ["en-US", "fr-CA", "ru-RU", "pl-PL", "ar-EG", "zh-Hant-TW", "ja-JP", "de-DE"]
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Catalog translation loop.
  for (let i = 0; i < 200; i += 1) {
    const loc = new Intl.Locale(reqs[i % 8])
    const chain = fallbackChain(loc)
    const locKey = chain.find((c) => texts[c] !== undefined) ?? "en"
    const cnt = i % 25
    const params = { count: String(cnt), name: `u${i}`, region: `r${i % 5}` }
    const s1 = interpolate(texts[locKey], params)
    const pr = rules.get(loc.language)
    const cat = pr === undefined ? "other" : pr.select(cnt)
    const forms = plurals[locKey]
    const s2 = interpolate(forms[cat] ?? forms.other, params)
    const s3 = interpolate("req={{id}} user={name} n={count}", params)
    acc = mixMod(mixMod(mixMod(acc, strHash(s1)), strHash(s2)), strHash(s3))
  }
  return acc
}

const formatMillis = (m) => {
  if (m === 0) {
    return "0"
  }
  const neg = m < 0
  const abs = neg ? -m : m
  const whole = Math.trunc(abs / 1000)
  const frac = abs % 1000
  const sign = neg ? "-" : ""
  if (frac === 0) {
    return `${sign}${whole}`
  }
  return `${sign}${whole}.${String(frac).padStart(3, "0").replace(/0+$/, "")}`
}

const formatQuantile = (p) => {
  if (p <= 0) {
    return "0"
  }
  if (p >= 1000) {
    return "1"
  }
  return `0.${String(p).padStart(3, "0").replace(/0+$/, "")}`
}

const benchMetrics = () => {
  const counters = { http_requests_total: new Map(), jobs_processed_total: new Map() }
  const gauges = { active_workers: new Map(), queue_depth: new Map() }
  const hBounds = { db_query_seconds: [5, 20, 50, 200], req_duration_seconds: [10, 25, 50, 100, 250, 500, 1000] }
  const hists = { db_query_seconds: new Map(), req_duration_seconds: new Map() }
  const sQs = [500, 900, 950, 990]
  const sums = new Map()
  const methods = ["GET", "POST"]
  const routes = ["/api/items", "/api/search", "/health"]
  const statuses = ["200", "404", "500"]
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 4_455_667
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Metrics observe loop.
  for (let i = 0; i < 1200; i += 1) {
    s = nextLcg(s)
    const m = methods[s % TWO]
    s = nextLcg(s)
    const r = routes[s % 3]
    s = nextLcg(s)
    const st = statuses[s % 3]
    s = nextLcg(s)
    const lat = 1 + (s % 1500)
    s = nextLcg(s)
    const q = (s % 50) - 10
    const l1 = `method="${m}",route="${r}",status="${st}"`
    const rk = `route="${r}"`
    counters.http_requests_total.set(l1, (counters.http_requests_total.get(l1) ?? 0) + 1000)
    if (i % 3 === 0) {
      counters.jobs_processed_total.set(rk, (counters.jobs_processed_total.get(rk) ?? 0) + 2000)
    }
    gauges.queue_depth.set(rk, q * 1000)
    gauges.active_workers.set("", ((i % 16) + 1) * 1000)
    const pairs = [
      ["req_duration_seconds", lat],
      ["db_query_seconds", (lat % 300) + 1],
    ]
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Histogram observe loop.
    for (let p = 0; p < pairs.length; p += 1) {
      const [hn, val] = pairs[p]
      const bs = hBounds[hn]
      // oxlint-disable-next-line rules/no-let -- Histogram series state.
      let hs = hists[hn].get(rk)
      if (hs === undefined) {
        hs = { buckets: new Int32Array(bs.length), count: 0, sum: 0 }
        hists[hn].set(rk, hs)
      }
      // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Bucket increment loop.
      for (let bi = 0; bi < bs.length; bi += 1) {
        if (val <= bs[bi]) {
          hs.buckets[bi] += 1
        }
      }
      hs.sum += val
      hs.count += 1
    }
    // oxlint-disable-next-line rules/no-let -- Summary series state.
    let ss = sums.get(rk)
    if (ss === undefined) {
      ss = { count: 0, obs: [], sum: 0 }
      sums.set(rk, ss)
    }
    if (ss.obs.length < 256) {
      ss.obs.push(lat)
    } else {
      ss.obs[ss.count % 256] = lat
    }
    ss.sum += lat
    ss.count += 1
  }
  const order = [
    ["active_workers", "Active worker count", "gauge"],
    ["db_query_seconds", "DB query duration", "histogram"],
    ["http_requests_total", "Total HTTP requests", "counter"],
    ["jobs_processed_total", "Total jobs processed", "counter"],
    ["queue_depth", "Current queue depth", "gauge"],
    ["req_duration_seconds", "Request duration", "histogram"],
    ["rpc_latency_seconds", "RPC latency", "summary"],
  ]
  const render = () => {
    const lines = []
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Metric group render loop.
    for (let i = 0; i < order.length; i += 1) {
      const [name, help, kind] = order[i]
      lines.push(`# HELP ${name} ${help}`, `# TYPE ${name} ${kind}`)
      if (kind === "counter") {
        const ks = Array.from(counters[name].keys()).sort()
        // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Counter render loop.
        for (let j = 0; j < ks.length; j += 1) {
          lines.push(`${name}{${ks[j]}} ${formatMillis(counters[name].get(ks[j]))}`)
        }
      } else if (kind === "gauge") {
        const ks = Array.from(gauges[name].keys()).sort()
        // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Gauge render loop.
        for (let j = 0; j < ks.length; j += 1) {
          const lbl = ks[j]
          lines.push(lbl === "" ? `${name} ${formatMillis(gauges[name].get(lbl))}` : `${name}{${lbl}} ${formatMillis(gauges[name].get(lbl))}`)
        }
      } else if (kind === "histogram") {
        const ks = Array.from(hists[name].keys()).sort()
        const bs = hBounds[name]
        // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Histogram render loop.
        for (let j = 0; j < ks.length; j += 1) {
          const lbl = ks[j]
          const hs = hists[name].get(lbl)
          // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Bucket render loop.
          for (let bi = 0; bi < bs.length; bi += 1) {
            lines.push(`${name}_bucket{${lbl},le="${formatMillis(bs[bi])}"} ${hs.buckets[bi]}`)
          }
          lines.push(`${name}_bucket{${lbl},le="+Inf"} ${hs.count}`, `${name}_sum{${lbl}} ${formatMillis(hs.sum)}`, `${name}_count{${lbl}} ${hs.count}`)
        }
      } else {
        const ks = Array.from(sums.keys()).sort()
        // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Summary render loop.
        for (let j = 0; j < ks.length; j += 1) {
          const lbl = ks[j]
          const ss = sums.get(lbl)
          const sorted = Float64Array.from(ss.obs).sort()
          // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Quantile render loop.
          for (let qi = 0; qi < sQs.length; qi += 1) {
            const q = sQs[qi]
            const rawIdx = Math.trunc((q * sorted.length + 999) / 1000) - 1
            const idx = rawIdx < 0 ? 0 : rawIdx >= sorted.length ? sorted.length - 1 : rawIdx
            lines.push(`${name}{${lbl},quantile="${formatQuantile(q)}"} ${formatMillis(sorted[idx])}`)
          }
          lines.push(`${name}_sum{${lbl}} ${formatMillis(ss.sum)}`, `${name}_count{${lbl}} ${ss.count}`)
        }
      }
    }
    return `${lines.join("\n")}\n`
  }
  // oxlint-disable-next-line rules/no-let -- Render hash accumulator.
  let acc = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Repeated render loop.
  for (let i = 0; i < 20; i += 1) {
    acc = mixMod(acc, strHash(render()))
  }
  const snap = render()
  const lines = snap.split("\n")
  // oxlint-disable-next-line rules/no-let -- Help count.
  let helps = 0
  // oxlint-disable-next-line rules/no-let -- Type count.
  let types = 0
  // oxlint-disable-next-line rules/no-let -- Non-empty line count.
  let nonEmpty = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Line count loop.
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].startsWith("# HELP ")) {
      helps += 1
    }
    if (lines[i].startsWith("# TYPE ")) {
      types += 1
    }
    if (lines[i].length > 0) {
      nonEmpty += 1
    }
  }
  acc = mixMod(acc, strHash(snap))
  acc = mixMod(acc, helps)
  acc = mixMod(acc, types)
  return mixMod(acc, nonEmpty)
}

const genHex = (len, s0) => {
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = s0
  // oxlint-disable-next-line rules/no-let -- Output hex string.
  let out = ""
  // oxlint-disable-next-line rules/no-let -- Non-zero flag.
  let nz = false
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Hex generation loop.
  for (let i = 0; i < len; i += 1) {
    s = nextLcg(s)
    const d = s % 16
    if (d !== 0) {
      nz = true
    }
    out += d.toString(16)
  }
  if (!nz) {
    out = `${out.slice(0, len - 1)}1`
  }
  return { hex: out, s }
}

const isValidHexNonZero = (s, want) => s.length === want && /^[0-9a-f]+$/.test(s) && /[^0]/.test(s)

const parseTraceParent = (raw) => {
  if (raw.length < 55 || raw[2] !== "-" || raw[35] !== "-" || raw[52] !== "-") {
    return null
  }
  const verS = raw.slice(0, TWO)
  if (!/^[0-9a-f]{2}$/.test(verS) || verS === "ff" || (verS === "00" && raw.length !== 55)) {
    return null
  }
  const tid = raw.slice(3, 35)
  const sid = raw.slice(36, 52)
  const flS = raw.slice(53, 55)
  if (!isValidHexNonZero(tid, 32) || !isValidHexNonZero(sid, 16) || !/^[0-9a-f]{2}$/.test(flS)) {
    return null
  }
  return { flags: Number.parseInt(flS, 16), spanId: sid, traceId: tid }
}

const parseTraceState = (raw) => {
  const out = []
  const seen = new Set()
  const segs = raw.split(",")
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- TraceState parse loop.
  for (let i = 0; i < segs.length; i += 1) {
    const t = segs[i].replace(/^[ \t]+|[ \t]+$/g, "")
    if (t.length === 0) {
      continue
    }
    const eq = t.indexOf("=")
    if (eq <= 0) {
      return null
    }
    const k = t.slice(0, eq)
    const v = t.slice(eq + 1)
    if (!/^[a-z0-9][a-z0-9_\-*/]{0,255}$/.test(k) || v.length === 0 || v.length > 256 || v.endsWith(" ") || seen.has(k) || out.length >= 32) {
      return null
    }
    seen.add(k)
    out.push([k, v])
  }
  return out
}

const formatTraceState = (es) => es.map(([k, v]) => `${k}=${v}`).join(",")

const benchOtel = () => {
  // oxlint-disable-next-line rules/no-let -- LCG state.
  let s = 8_899_001
  // oxlint-disable-next-line rules/no-let -- Context checksum.
  let ctxAcc = 0
  // oxlint-disable-next-line rules/no-let -- Reject count.
  let rej = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Trace context loop.
  for (let i = 0; i < 500; i += 1) {
    const g1 = genHex(32, s)
    const g2 = genHex(16, g1.s)
    s = g2.s
    const flags = i % TWO === 0 ? "01" : "00"
    const tp = `00-${g1.hex}-${g2.hex}-${flags}`
    const tsRaw = `rojo=00f067aa0ba902b7,congo=t61rcWkgMzE,bench=v${i % 17}`
    const ctx = parseTraceParent(tp)
    const vOk = isValidHexNonZero(ctx.traceId, 32) && isValidHexNonZero(ctx.spanId, 16) ? 1 : 0
    const samp = ctx.flags & 1
    const fmt1 = `00-${ctx.traceId}-${ctx.spanId}-${String(ctx.flags.toString(16)).padStart(TWO, "0")}`
    const fmt2 = `00-${ctx.traceId}-${ctx.spanId}-${String((ctx.flags ^ 1).toString(16)).padStart(TWO, "0")}`
    ctxAcc = mixMod(mixMod(mixMod(mixMod(ctxAcc, vOk), samp), strHash(fmt1)), strHash(fmt2))
    const ts = parseTraceState(tsRaw)
    const hit = ts.find(([k]) => k === "congo")
    const gv = hit === undefined ? 0 : strHash(hit[1])
    const ts1 = [["rojo", `updated-${i % 7}`], ...ts.filter(([k]) => k !== "rojo")]
    const ts2 = [["newk", "ok"], ...ts1.filter(([k]) => k !== "newk")]
    const ts3 = ts2.filter(([k]) => k !== "congo")
    ctxAcc = mixMod(mixMod(ctxAcc, gv), strHash(formatTraceState(ts3)))
    ctxAcc = mixMod(mixMod(ctxAcc, strHash(fmt1)), strHash(formatTraceState(ts)))
    if (parseTraceParent("ff-00000000000000000000000000000000-0000000000000000-01") === null) {
      rej += 1
    }
    if (parseTraceState("Bad=val") === null) {
      rej += 1
    }
  }
  // oxlint-disable-next-line rules/no-let -- Deterministic tick clock.
  let tick = 1000
  const nextMs = () => {
    tick += 1
    return tick
  }
  const exported = []
  // oxlint-disable-next-line rules/no-let -- Monotonic ID counter.
  let idSeq = 1
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Span tree loop.
  for (let i = 0; i < 100; i += 1) {
    const tid = idSeq.toString(16).padStart(32, "0")
    const rsid = idSeq.toString(16).padStart(16, "0")
    idSeq += 1
    const rStart = nextMs()
    nextMs()
    // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Child span loop.
    for (let c = 0; c < 3; c += 1) {
      const csid = idSeq.toString(16).padStart(16, "0")
      idSeq += 1
      const cStart = nextMs()
      nextMs()
      const cEnd = nextMs()
      exported.push({ attrs: 1, dur: cEnd - cStart, events: 1, parent: rsid, sid: csid, stat: c === TWO ? TWO : 1, tid })
    }
    const rEnd = nextMs()
    exported.push({ attrs: 1, dur: rEnd - rStart, events: 1, parent: null, sid: rsid, stat: 1, tid })
  }
  const s2t = new Map()
  // oxlint-disable-next-line rules/no-let -- Counters.
  let validTid = 0
  // oxlint-disable-next-line rules/no-let -- Counters.
  let validSid = 0
  // oxlint-disable-next-line rules/no-let -- Counters.
  let matchPar = 0
  // oxlint-disable-next-line rules/no-let -- Counters.
  let matchRoot = 0
  // oxlint-disable-next-line rules/no-let -- Counters.
  let attrs = 0
  // oxlint-disable-next-line rules/no-let -- Counters.
  let events = 0
  // oxlint-disable-next-line rules/no-let -- Counters.
  let oks = 0
  // oxlint-disable-next-line rules/no-let -- Counters.
  let errs = 0
  // oxlint-disable-next-line rules/no-let -- Duration sum.
  let durSum = 0
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Index span IDs first.
  for (let i = 0; i < exported.length; i += 1) {
    s2t.set(exported[i].sid, exported[i].tid)
  }
  // oxlint-disable-next-line rules/no-for-loops, rules/no-let -- Exported span summarize loop.
  for (let i = 0; i < exported.length; i += 1) {
    const sp = exported[i]
    if (isValidHexNonZero(sp.tid, 32)) {
      validTid += 1
    }
    if (isValidHexNonZero(sp.sid, 16)) {
      validSid += 1
    }
    if (sp.parent !== null && s2t.get(sp.parent) === sp.tid) {
      matchPar += 1
      matchRoot += 1
    }
    attrs += sp.attrs
    events += sp.events
    if (sp.stat === 1) {
      oks += 1
    } else if (sp.stat === TWO) {
      errs += 1
    }
    durSum += sp.dur
  }
  // oxlint-disable-next-line rules/no-let -- Span checksum accumulator.
  let spanAcc = mixMod(0, exported.length)
  spanAcc = mixMod(spanAcc, validTid)
  spanAcc = mixMod(spanAcc, validSid)
  spanAcc = mixMod(spanAcc, matchPar)
  spanAcc = mixMod(spanAcc, matchRoot)
  spanAcc = mixMod(spanAcc, attrs)
  spanAcc = mixMod(spanAcc, events)
  spanAcc = mixMod(spanAcc, oks)
  spanAcc = mixMod(spanAcc, errs)
  spanAcc = mixMod(spanAcc, durSum)
  return mixMod(mixMod(ctxAcc, rej), spanAcc)
}

export const checksum = (benchCred() + benchI18n() + benchMetrics() + benchOtel()) % MOD
// oxlint-disable-next-line no-console -- Benchmark CLI emits checksum line to stdout.
console.log(`cred_i18n_obs=${checksum}`)
