package main

import (
	"fmt"
	"sync"
)

const modVal int64 = 1_000_000_000_039

func fibWork(n, seed int64) int64 {
	acc := seed
	for i := int64(0); i < n; i++ {
		acc = (acc*131 + i*7 + 17) % modVal
	}
	return acc
}

func makePattern(n int, mul, add int64) []int64 {
	out := make([]int64, n)
	for i := 0; i < n; i++ {
		out[i] = (int64(i)*mul + add) % 1_000_003
	}
	return out
}

func benchStage1a() int64 {
	a := makePattern(40_000, 37, 13)
	b := makePattern(10_000, 53, 29)

	chA := make(chan int64, 64)
	chB := make(chan int64, 64)
	chOut := make(chan int64, 64)

	go func() {
		defer close(chA)
		var st int64
		for _, raw := range a {
			x := (raw*7 + 11) % 1_000_003
			if x%3 == 0 {
				continue
			}
			st = (st + x) % 1_000_003
			y := (x + st) % 1_000_003
			chA <- y
			chA <- (y*3 + 5) % 1_000_003
		}
	}()

	go func() {
		defer close(chB)
		for _, raw := range b {
			x := (raw*5 + 19) % 1_000_003
			if x%2 == 1 {
				chB <- x
			}
		}
	}()

	go func() {
		defer close(chOut)
		count := 0
		for v := range chA {
			if count >= 50_000 {
				return
			}
			chOut <- v
			count++
		}
		for v := range chB {
			if count >= 50_000 {
				return
			}
			chOut <- v
			count++
		}
	}()

	var acc int64
	for v := range chOut {
		acc = (acc*131 + v + 17) % modVal
	}
	return acc
}

func benchStage1b() int64 {
	l := makePattern(8_000, 19, 3)
	r := makePattern(8_000, 23, 7)

	chL := make(chan int64, 64)
	chR := make(chan int64, 64)
	go func() {
		defer close(chL)
		for _, v := range l {
			chL <- v
		}
	}()
	go func() {
		defer close(chR)
		for _, v := range r {
			chR <- v
		}
	}()

	var acc int64
	for chL != nil || chR != nil {
		select {
		case v, ok := <-chL:
			if !ok {
				chL = nil
				continue
			}
			acc = (acc + (v*131+17)%modVal) % modVal
		case v, ok := <-chR:
			if !ok {
				chR = nil
				continue
			}
			acc = (acc + (v*131+17)%modVal) % modVal
		}
	}
	return acc
}

func benchStage2() int64 {
	src := makePattern(10_000, 41, 17)
	const width = 8
	const total = 10_000

	var acc int64
	for base := 0; base < total; base += width {
		end := min(base+width, total)
		count := end - base
		res := make([]int64, count)
		var wg sync.WaitGroup
		wg.Add(count)
		for j := 0; j < count; j++ {
			go func(idx int, x int64) {
				defer wg.Done()
				res[idx] = fibWork(40, x)
			}(j, src[base+j])
		}
		wg.Wait()
		for _, y := range res {
			if y%2 == 0 {
				acc = (acc*131 + y + 17) % modVal
			}
		}
	}
	return acc
}

func benchStage3() int64 {
	q := make(chan int64, 64)
	go func() {
		defer close(q)
		for i := int64(0); i < 10_000; i++ {
			q <- (i*29 + 11) % 1_000_003
		}
	}()

	var acc int64
	taken := 0
	for v := range q {
		if taken >= 10_000 {
			break
		}
		mv := (v*13 + 7) % 1_000_003
		acc = (acc*131 + mv + 17) % modVal
		taken++
	}
	return acc
}

func main() {
	c1a := benchStage1a()
	c1b := benchStage1b()
	c2 := benchStage2()
	c3 := benchStage3()
	total := (((c1a*131+c1b)%modVal*131+c2)%modVal*131 + c3) % modVal
	fmt.Printf("stream_pipeline=%d\n", total)
}
