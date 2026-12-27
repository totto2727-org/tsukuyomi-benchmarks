package main

import (
	"fmt"
	"regexp"
	"strings"
)

const modVal int64 = 1_000_000_000_039

func regexLoop(re *regexp.Regexp, hit, miss string, n int) int64 {
	var acc int64
	for i := 0; i < n; i++ {
		if re.MatchString(hit) {
			acc++
		}
		if re.MatchString(miss) {
			acc++
		}
	}
	return acc
}

func compileGlob(pattern string) (*regexp.Regexp, error) {
	var b strings.Builder
	b.WriteByte('^')
	for i := 0; i < len(pattern); i++ {
		ch := pattern[i]
		if ch == '*' {
			if i+1 < len(pattern) && pattern[i+1] == '*' {
				if i+2 < len(pattern) && pattern[i+2] == '/' {
					b.WriteString("(?:.*/)?")
					i += 2
				} else {
					b.WriteString(".*")
					i++
				}
			} else {
				b.WriteString("[^/]*")
			}
		} else if ch == '?' {
			b.WriteString("[^/]")
		} else {
			b.WriteString(regexp.QuoteMeta(string(ch)))
		}
	}
	b.WriteByte('$')
	return regexp.Compile(b.String())
}

func main() {
	re1 := regexp.MustCompile("status=ready")
	re2 := regexp.MustCompile("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
	re3 := regexp.MustCompile("(GET|POST) /api/[a-z]+")
	re4 := regexp.MustCompile("東京.駅")

	c1 := regexLoop(re1, "worker=5 status=ready", "worker=5 status=queued", 50_000)
	c2 := regexLoop(re2, "2026-12-22", "2026/12/22", 50_000)
	c3 := regexLoop(re3, "09:30 GET /api/orders", "09:30 GET /assets/icon", 50_000)
	c4 := regexLoop(re4, "路線 東京東駅 到着", "路線 東京駅 到着", 50_000)

	g, err := compileGlob("src/**/*.tky")
	if err != nil {
		panic(err)
	}
	c5 := regexLoop(g, "src/compiler/mir/lower.tky", "src/compiler/mir/lower.rs", 20_000)
	total := (c1*1_000_003 + c2*1009 + c3*131 + c4*31 + c5) % modVal
	fmt.Printf("text_unicode_glob_regex=%d\n", total)
}
