package main

import (
	"database/sql"
	"fmt"
	"strconv"

	_ "modernc.org/sqlite"
)

const modVal int64 = 1_000_000_000_039

func modNorm(x int64) int64 {
	r := x % modVal
	if r < 0 {
		return r + modVal
	}
	return r
}

func hashStr(s string, acc int64) int64 {
	for i := 0; i < len(s); i++ {
		acc = modNorm(acc*131 + int64(s[i]))
	}
	return acc
}

func regionName(idx int) string {
	switch idx % 4 {
	case 0:
		return "ap-ne-1"
	case 1:
		return "us-east-1"
	case 2:
		return "eu-west-1"
	default:
		return "ap-se-1"
	}
}

func categoryName(idx int) string {
	switch idx % 5 {
	case 0:
		return "compute"
	case 1:
		return "storage"
	case 2:
		return "network"
	case 3:
		return "database"
	default:
		return "security"
	}
}

func statusName(idx int) string {
	switch idx % 3 {
	case 0:
		return "paid"
	case 1:
		return "pending"
	default:
		return "refunded"
	}
}

func main() {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		panic(err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)

	_, err = db.Exec(`
		CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, region TEXT NOT NULL, tier INTEGER NOT NULL, active INTEGER NOT NULL);
		CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, category TEXT NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL);
		CREATE INDEX idx_users_region_tier ON users (region, tier);
		CREATE INDEX idx_orders_user_status ON orders (user_id, status);
	`)
	if err != nil {
		panic(err)
	}

	tx, err := db.Begin()
	if err != nil {
		panic(err)
	}
	insUser, err := tx.Prepare("INSERT INTO users (id, name, region, tier, active) VALUES (?, ?, ?, ?, ?)")
	if err != nil {
		panic(err)
	}
	for i := 1; i <= 1000; i++ {
		active := 1
		if i%5 == 0 {
			active = 0
		}
		if _, err := insUser.Exec(i, "user_"+strconv.Itoa(i), regionName(i), (i%4)+1, active); err != nil {
			panic(err)
		}
	}
	_ = insUser.Close()

	insOrder, err := tx.Prepare("INSERT INTO orders (id, user_id, category, amount_cents, status) VALUES (?, ?, ?, ?, ?)")
	if err != nil {
		panic(err)
	}
	for i := 1; i <= 4000; i++ {
		userID := ((i * 7) % 1000) + 1
		amountCents := ((i*37 + 13) % 50000) + 100
		if _, err := insOrder.Exec(i, userID, categoryName(i), amountCents, statusName(i)); err != nil {
			panic(err)
		}
	}
	_ = insOrder.Close()
	if err := tx.Commit(); err != nil {
		panic(err)
	}

	qUser, err := db.Prepare("SELECT id, region, tier FROM users WHERE id = ?")
	if err != nil {
		panic(err)
	}
	defer qUser.Close()
	qOrders, err := db.Prepare("SELECT id, amount_cents FROM orders WHERE user_id = ? AND status = ? ORDER BY id")
	if err != nil {
		panic(err)
	}
	defer qOrders.Close()

	var s1 int64
	for i := 0; i < 200; i++ {
		uid := ((i * 13) % 1000) + 1
		st := "pending"
		if i%2 == 0 {
			st = "paid"
		}
		var id, tier int64
		var reg string
		if err := qUser.QueryRow(uid).Scan(&id, &reg, &tier); err != nil {
			panic(err)
		}
		uHash := modNorm(hashStr(reg, 0) + tier*17)

		rows, err := qOrders.Query(uid, st)
		if err != nil {
			panic(err)
		}
		type ord struct {
			id  int64
			amt int64
		}
		var ords []ord
		for rows.Next() {
			var o ord
			if err := rows.Scan(&o.id, &o.amt); err != nil {
				panic(err)
			}
			ords = append(ords, o)
		}
		_ = rows.Close()
		oHash := int64(len(ords))
		for _, o := range ords {
			oHash = modNorm(oHash*31 + o.id*7 + o.amt)
		}
		s1 = modNorm(s1*131 + uHash + oHash)
	}

	qAgg, err := db.Prepare(`
		SELECT u.region AS region, o.category AS category, COUNT(*) AS cnt, SUM(o.amount_cents) AS total_cents
		FROM orders o INNER JOIN users u ON o.user_id = u.id
		WHERE u.active = 1 AND o.status = ? AND u.tier >= ?
		GROUP BY u.region, o.category
		ORDER BY u.region, o.category
	`)
	if err != nil {
		panic(err)
	}
	defer qAgg.Close()

	var s2 int64
	for i := 0; i < 50; i++ {
		st := "pending"
		if i%2 == 0 {
			st = "paid"
		}
		minTier := (i % 3) + 1
		rows, err := qAgg.Query(st, minTier)
		if err != nil {
			panic(err)
		}
		type aggRow struct {
			reg string
			cat string
			cnt int64
			tot int64
		}
		var aggs []aggRow
		for rows.Next() {
			var a aggRow
			if err := rows.Scan(&a.reg, &a.cat, &a.cnt, &a.tot); err != nil {
				panic(err)
			}
			aggs = append(aggs, a)
		}
		_ = rows.Close()
		h := int64(len(aggs))
		for _, a := range aggs {
			h1 := hashStr(a.reg, h)
			h2 := hashStr(a.cat, h1)
			h = modNorm(h2*131 + a.cnt*31 + modNorm(a.tot))
		}
		s2 = modNorm(s2*131 + h)
	}

	total := modNorm(s1 + s2)
	fmt.Printf("sql_sqlite=%d\n", total)
}
