import { DatabaseSync } from 'node:sqlite'

const MOD = 1_000_000_000_039
const enc = new TextEncoder()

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

const hashStr = (s, startAcc) => hashBytes(enc.encode(s), startAcc)

const regionName = (idx) => {
  const r = idx % 4
  if (r === 0) return 'ap-ne-1'
  if (r === 1) return 'us-east-1'
  if (r === 2) return 'eu-west-1'
  return 'ap-se-1'
}

const categoryName = (idx) => {
  const c = idx % 5
  if (c === 0) return 'compute'
  if (c === 1) return 'storage'
  if (c === 2) return 'network'
  if (c === 3) return 'database'
  return 'security'
}

const statusName = (idx) => {
  const s = idx % 3
  if (s === 0) return 'paid'
  if (s === 1) return 'pending'
  return 'refunded'
}

const db = new DatabaseSync(':memory:')
db.exec(`
  CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, region TEXT NOT NULL, tier INTEGER NOT NULL, active INTEGER NOT NULL);
  CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, category TEXT NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL);
  CREATE INDEX idx_users_region_tier ON users (region, tier);
  CREATE INDEX idx_orders_user_status ON orders (user_id, status);
`)

db.exec('BEGIN')
const insUser = db.prepare('INSERT INTO users (id, name, region, tier, active) VALUES (?, ?, ?, ?, ?)')
for (let i = 1; i <= 1000; i += 1) {
  insUser.run(i, `user_${i}`, regionName(i), (i % 4) + 1, i % 5 === 0 ? 0 : 1)
}
const insOrder = db.prepare('INSERT INTO orders (id, user_id, category, amount_cents, status) VALUES (?, ?, ?, ?, ?)')
for (let i = 1; i <= 4000; i += 1) {
  insOrder.run(i, ((i * 7) % 1000) + 1, categoryName(i), ((i * 37 + 13) % 50000) + 100, statusName(i))
}
db.exec('COMMIT')

const qUser = db.prepare('SELECT id, region, tier FROM users WHERE id = ?')
const qOrders = db.prepare('SELECT id, amount_cents FROM orders WHERE user_id = ? AND status = ? ORDER BY id')
let s1 = 0
for (let i = 0; i < 200; i += 1) {
  const uid = ((i * 13) % 1000) + 1
  const st = i % 2 === 0 ? 'paid' : 'pending'
  const uRow = qUser.get(uid)
  const uHash = uRow ? modNorm(hashStr(uRow.region, 0) + uRow.tier * 17) : 0
  const oRows = qOrders.all(uid, st)
  let oHash = oRows.length
  for (const row of oRows) {
    oHash = modNorm(oHash * 31 + row.id * 7 + row.amount_cents)
  }
  s1 = modNorm(s1 * 131 + uHash + oHash)
}

const qAgg = db.prepare(`
  SELECT u.region AS region, o.category AS category, COUNT(*) AS cnt, SUM(o.amount_cents) AS total_cents
  FROM orders o INNER JOIN users u ON o.user_id = u.id
  WHERE u.active = 1 AND o.status = ? AND u.tier >= ?
  GROUP BY u.region, o.category
  ORDER BY u.region, o.category
`)
let s2 = 0
for (let i = 0; i < 50; i += 1) {
  const st = i % 2 === 0 ? 'paid' : 'pending'
  const minTier = (i % 3) + 1
  const rows = qAgg.all(st, minTier)
  let h = rows.length
  for (const row of rows) {
    const h1 = hashStr(row.region, h)
    const h2 = hashStr(row.category, h1)
    h = modNorm(h2 * 131 + row.cnt * 31 + modNorm(row.total_cents))
  }
  s2 = modNorm(s2 * 131 + h)
}

db.close()
export const checksum = modNorm(s1 + s2)
console.log(`sql_sqlite=${checksum}`)
