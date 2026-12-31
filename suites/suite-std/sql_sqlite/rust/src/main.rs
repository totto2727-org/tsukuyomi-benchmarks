use rusqlite::{Connection, params};

const MOD: i64 = 1_000_000_000_039;

fn mod_norm(x: i64) -> i64 {
    let r = x % MOD;
    if r < 0 { r + MOD } else { r }
}

fn hash_bytes(bs: &[u8], mut acc: i64) -> i64 {
    for &b in bs {
        acc = mod_norm(acc * 131 + i64::from(b));
    }
    acc
}

fn region_name(idx: i64) -> &'static str {
    match idx % 4 {
        0 => "ap-ne-1",
        1 => "us-east-1",
        2 => "eu-west-1",
        _ => "ap-se-1",
    }
}

fn category_name(idx: i64) -> &'static str {
    match idx % 5 {
        0 => "compute",
        1 => "storage",
        2 => "network",
        3 => "database",
        _ => "security",
    }
}

fn status_name(idx: i64) -> &'static str {
    match idx % 3 {
        0 => "paid",
        1 => "pending",
        _ => "refunded",
    }
}

fn main() {
    let mut conn = Connection::open_in_memory().unwrap();
    conn.execute_batch(
        "CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, region TEXT NOT NULL, tier INTEGER NOT NULL, active INTEGER NOT NULL);
         CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, category TEXT NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL);
         CREATE INDEX idx_users_region_tier ON users (region, tier);
         CREATE INDEX idx_orders_user_status ON orders (user_id, status);",
    )
    .unwrap();

    {
        let tx = conn.transaction().unwrap();
        {
            let mut ins_user = tx
                .prepare("INSERT INTO users (id, name, region, tier, active) VALUES (?, ?, ?, ?, ?)")
                .unwrap();
            for i in 1..=1_000_i64 {
                let name = format!("user_{i}");
                let region = region_name(i);
                let tier = (i % 4) + 1;
                let active = i64::from(i % 5 != 0);
                ins_user.execute(params![i, name, region, tier, active]).unwrap();
            }
        }
        {
            let mut ins_order = tx
                .prepare("INSERT INTO orders (id, user_id, category, amount_cents, status) VALUES (?, ?, ?, ?, ?)")
                .unwrap();
            for i in 1..=4_000_i64 {
                let user_id = ((i * 7) % 1000) + 1;
                let category = category_name(i);
                let amount_cents = ((i * 37 + 13) % 50_000) + 100;
                let status = status_name(i);
                ins_order
                    .execute(params![i, user_id, category, amount_cents, status])
                    .unwrap();
            }
        }
        tx.commit().unwrap();
    }

    let mut q_user = conn
        .prepare("SELECT id, region, tier FROM users WHERE id = ?")
        .unwrap();
    let mut q_orders = conn
        .prepare("SELECT id, amount_cents FROM orders WHERE user_id = ? AND status = ? ORDER BY id")
        .unwrap();
    let mut s1 = 0_i64;
    for i in 0..200_i64 {
        let uid = ((i * 13) % 1000) + 1;
        let st = if i % 2 == 0 { "paid" } else { "pending" };
        let u_hash = q_user
            .query_row(params![uid], |row| {
                let reg: String = row.get(1)?;
                let tier: i64 = row.get(2)?;
                Ok(mod_norm(hash_bytes(reg.as_bytes(), 0) + tier * 17))
            })
            .unwrap_or(0);
        let rows: Vec<(i64, i64)> = q_orders
            .query_map(params![uid, st], |row| Ok((row.get(0)?, row.get(1)?)))
            .unwrap()
            .map(Result::unwrap)
            .collect();
        let mut o_hash = rows.len() as i64;
        for (oid, amt) in rows {
            o_hash = mod_norm(o_hash * 31 + oid * 7 + amt);
        }
        s1 = mod_norm(s1 * 131 + u_hash + o_hash);
    }

    let mut q_agg = conn
        .prepare(
            "SELECT u.region AS region, o.category AS category, COUNT(*) AS cnt, SUM(o.amount_cents) AS total_cents \
             FROM orders o INNER JOIN users u ON o.user_id = u.id \
             WHERE u.active = 1 AND o.status = ? AND u.tier >= ? \
             GROUP BY u.region, o.category ORDER BY u.region, o.category",
        )
        .unwrap();
    let mut s2 = 0_i64;
    for i in 0..50_i64 {
        let st = if i % 2 == 0 { "paid" } else { "pending" };
        let min_tier = (i % 3) + 1;
        let rows: Vec<(String, String, i64, i64)> = q_agg
            .query_map(params![st, min_tier], |row| {
                Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?))
            })
            .unwrap()
            .map(Result::unwrap)
            .collect();
        let mut h = rows.len() as i64;
        for (reg, cat, cnt, tot) in rows {
            let h1 = hash_bytes(reg.as_bytes(), h);
            let h2 = hash_bytes(cat.as_bytes(), h1);
            h = mod_norm(h2 * 131 + cnt * 31 + mod_norm(tot));
        }
        s2 = mod_norm(s2 * 131 + h);
    }

    let total = mod_norm(s1 + s2);
    println!("sql_sqlite={total}");
}
