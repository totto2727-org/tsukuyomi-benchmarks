package main

import (
	"fmt"
	"log"
	"os"
	"regexp"
	"strconv"
	"strings"
	"time"
)

func main() {
	if len(os.Args) != 9 {
		log.Fatal("expected mode, pattern, hit, miss, operation, pairs and two outputs")
	}
	mode, hit, miss, op := os.Args[1], os.Args[3], os.Args[4], os.Args[5]
	n, err := strconv.Atoi(os.Args[6])
	if err != nil || n < 100 {
		log.Fatal("invalid pair count")
	}
	re := regexp.MustCompile(os.Args[2])
	var check func(string, string) bool
	switch op {
	case "boolean":
		check = func(s, _ string) bool { return re.MatchString(s) }
	case "captures":
		check = func(s, want string) bool {
			m := re.FindStringSubmatch(s)
			if m == nil {
				return want == ""
			}
			return strings.Join(m[1:], "|") == want
		}
	case "findAll":
		check = func(s, want string) bool { return strings.Join(re.FindAllString(s, -1), "|") == want }
	case "replaceAll":
		check = func(s, want string) bool { return re.ReplaceAllLiteralString(s, "#") == want }
	default:
		log.Fatal("unknown operation")
	}
	a, b := os.Args[7], os.Args[8]
	factor := 2
	if op == "boolean" {
		factor = 1
	}
	pairs := func(k int) int {
		count := 0
		for range k {
			if check(hit, a) {
				count++
			}
			if check(miss, b) {
				count++
			}
		}
		return count
	}
	if !check(hit, a) || check(miss, b) != (factor == 2) {
		log.Fatal("fixture mismatch")
	}
	if mode == "verify" {
		fmt.Println("ok")
		return
	}
	if mode != "measure" || pairs(n/100) != factor*(n/100) {
		log.Fatal("mode or warm-up mismatch")
	}
	start := time.Now()
	count := pairs(n)
	elapsed := time.Since(start).Milliseconds()
	if count != factor*n {
		log.Fatal("checksum mismatch")
	}
	fmt.Println(elapsed)
}
