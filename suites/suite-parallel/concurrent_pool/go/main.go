package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

const modVal int64 = 1_000_000_000_039

func fibWork(n, seed int64) int64 {
	acc := seed
	for i := int64(0); i < n; i++ {
		acc = (acc*131 + i*7 + 17) % modVal
	}
	return acc
}

func sumSlice(xs []int64) int64 {
	var acc int64
	for _, x := range xs {
		acc = (acc*131 + x + 17) % modVal
	}
	return acc
}

type mapStripe struct {
	mu   sync.Mutex
	data map[int64]int64
}

type stripedMap struct {
	stripes [64]mapStripe
}

func newStripedMap() *stripedMap {
	m := &stripedMap{}
	for i := range m.stripes {
		m.stripes[i].data = make(map[int64]int64)
	}
	return m
}

func (m *stripedMap) stripeIdx(k int64) int {
	h := uint64(k)
	h ^= h >> 33
	h *= 0xff51afd7ed558ccd
	return int(h & 63)
}

func (m *stripedMap) add(k, delta int64) {
	s := &m.stripes[m.stripeIdx(k)]
	s.mu.Lock()
	s.data[k] += delta
	s.mu.Unlock()
}

func (m *stripedMap) getOr(k, fallback int64) int64 {
	s := &m.stripes[m.stripeIdx(k)]
	s.mu.Lock()
	v, ok := s.data[k]
	s.mu.Unlock()
	if !ok {
		return fallback
	}
	return v
}

func benchPhase1() int64 {
	counters := make([]atomic.Int64, 256)
	cmap := newStripedMap()

	var wg sync.WaitGroup
	wg.Add(8)
	var sink atomic.Int64
	for w := int64(0); w < 8; w++ {
		go func(worker int64) {
			defer wg.Done()
			var probeAcc int64
			for iter := int64(0); iter < 2500; iter++ {
				k := (worker*97 + iter*37) % 1024
				delta := (worker*13 + iter*7 + 1) % 997
				cmap.add(k, delta)
				probe := cmap.getOr((k+17)%1024, 0)
				counters[k%256].Add(delta)
				probeAcc = (probeAcc + probe) % modVal
			}
			sink.Add(probeAcc)
		}(w)
	}
	wg.Wait()
	_ = sink.Load()

	var h1a int64
	for i := range counters {
		h1a = (h1a*131 + counters[i].Load() + 17) % modVal
	}
	var h1b int64
	for k := int64(0); k < 1024; k++ {
		h1b = (h1b*131 + cmap.getOr(k, 0) + 17) % modVal
	}
	return (h1a*131 + h1b) % modVal
}

func benchPhase2() int64 {
	sem := make(chan struct{}, 8)
	mapped := make([]int64, 2000)
	var wg sync.WaitGroup
	wg.Add(2000)
	for idx := int64(0); idx < 2000; idx++ {
		go func(i int64) {
			defer wg.Done()
			sem <- struct{}{}
			mapped[i] = fibWork(40, i+1)
			<-sem
		}(idx)
	}
	wg.Wait()
	h2a := sumSlice(mapped)

	ch := make(chan int64, 64)
	var prodWg sync.WaitGroup
	prodWg.Add(4)
	for p := int64(0); p < 4; p++ {
		go func(prod int64) {
			defer prodWg.Done()
			for i := int64(0); i < 1000; i++ {
				ch <- (prod*1009 + i*37 + 13) % 1_000_003
			}
		}(p)
	}

	var h2b int64
	done := make(chan struct{})
	go func() {
		defer close(done)
		var s1, s2 int64
		for v := range ch {
			s1 = (s1 + v) % modVal
			s2 = (s2 + (v*131+17)%modVal) % modVal
		}
		h2b = (s1*131 + s2) % modVal
	}()

	prodWg.Wait()
	close(ch)
	<-done
	return (h2a*131 + h2b) % modVal
}

type resourcePool struct {
	permits chan struct{}
	mu      sync.Mutex
	idle    []int
	created int
}

func newResourcePool(maxSize int) *resourcePool {
	return &resourcePool{
		permits: make(chan struct{}, maxSize),
		idle:    make([]int, 0, maxSize),
	}
}

func (p *resourcePool) withResource(fn func(int) int64) int64 {
	p.permits <- struct{}{}
	defer func() { <-p.permits }()

	p.mu.Lock()
	var slot int
	if n := len(p.idle); n > 0 {
		slot = p.idle[n-1]
		p.idle = p.idle[:n-1]
	} else {
		slot = p.created
		p.created++
	}
	p.mu.Unlock()

	res := fn(slot)

	p.mu.Lock()
	p.idle = append(p.idle, slot)
	p.mu.Unlock()
	return res
}

func benchPhase3() int64 {
	pool := newResourcePool(8)
	workerHashes := make([]int64, 16)
	var wg sync.WaitGroup
	wg.Add(16)
	for w := int64(0); w < 16; w++ {
		go func(worker int64) {
			defer wg.Done()
			var acc int64
			for iter := int64(0); iter < 250; iter++ {
				taskID := worker*250 + iter
				acc = pool.withResource(func(_ int) int64 {
					r := fibWork(30, taskID+1)
					return (acc*131 + r + 17) % modVal
				})
			}
			workerHashes[worker] = acc
		}(w)
	}
	wg.Wait()
	combined := sumSlice(workerHashes)
	pool.mu.Lock()
	created := pool.created
	idle := len(pool.idle)
	pool.mu.Unlock()
	var okFlag int64
	if created <= 8 && idle == created {
		okFlag = 1
	}
	return (combined*131 + okFlag) % modVal
}

func main() {
	c1 := benchPhase1()
	c2 := benchPhase2()
	c3 := benchPhase3()
	total := ((c1*131+c2)%modVal*131 + c3) % modVal
	fmt.Printf("concurrent_sync_pool=%d\n", total)
}
