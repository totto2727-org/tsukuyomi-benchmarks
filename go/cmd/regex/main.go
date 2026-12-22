package main

import (
	"fmt"
	"log"
	"os"
	"regexp"
	"time"
)

func main() {
	if len(os.Args) != 5 {
		log.Fatal("expected mode, pattern, hit and miss")
	}
	mode, hit, miss := os.Args[1], os.Args[3], os.Args[4]
	re := regexp.MustCompile(os.Args[2])
	if !re.MatchString(hit) || re.MatchString(miss) {
		log.Fatal("fixture mismatch")
	}
	if mode == "verify" {
		fmt.Println("ok")
		return
	}
	pairs := func(n int) int {
		count := 0
		for range n {
			if re.MatchString(hit) {
				count++
			}
			if re.MatchString(miss) {
				count++
			}
		}
		return count
	}
	if mode != "measure" || pairs(1000) != 1000 {
		log.Fatal("mode or warm-up mismatch")
	}
	start := time.Now()
	count := pairs(100000)
	elapsed := time.Since(start).Milliseconds()
	if count != 100000 {
		log.Fatal("checksum mismatch")
	}
	fmt.Println(elapsed)
}
