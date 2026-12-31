package main

import (
	"fmt"
	"os"
	"runtime"
	"strconv"
	"sync"
	"sync/atomic"
)

const (
	modVal       int64 = 1_000_000_000_039
	chunkSize          = 256
	pubsubTopics       = 4
	pubsubSubs         = 4
	pubsubMsgs         = 2500
	pubsubCap          = 64
)

func fibWork(n int64, seed int64) int64 {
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

func benchFiberSpawnJoin(threads, count int) int64 {
	runtime.GOMAXPROCS(threads)
	results := make([]int64, count)
	var wg sync.WaitGroup
	wg.Add(count)
	for id := 0; id < count; id++ {
		go func(idx int) {
			defer wg.Done()
			results[idx] = fibWork(50, int64(idx)+1)
		}(id)
	}
	wg.Wait()
	return sumSlice(results)
}

func makeInputs(n int) []int64 {
	src := make([]int64, n)
	for i := 0; i < n; i++ {
		src[i] = (int64(i)*37 + 13) % 1_000_003
	}
	return src
}

func benchParallelMap(n int) int64 {
	src := makeInputs(n)
	out := make([]int64, n)
	workers := max(runtime.GOMAXPROCS(0), 1)
	chunk := (n + workers - 1) / workers
	var wg sync.WaitGroup
	for w := 0; w < workers; w++ {
		start := w * chunk
		if start >= n {
			break
		}
		end := min(start+chunk, n)
		wg.Add(1)
		go func(lo, hi int) {
			defer wg.Done()
			for i := lo; i < hi; i++ {
				out[i] = fibWork(80, src[i])
			}
		}(start, end)
	}
	wg.Wait()
	return sumSlice(out)
}

func benchWorkStealing(threads, n int) int64 {
	runtime.GOMAXPROCS(threads)
	src := makeInputs(n)
	out := make([]int64, n)
	var next atomic.Int64
	var wg sync.WaitGroup
	workers := max(threads, 1)
	wg.Add(workers)
	for w := 0; w < workers; w++ {
		go func() {
			defer wg.Done()
			for {
				start := int(next.Add(chunkSize) - chunkSize)
				if start >= n {
					return
				}
				end := min(start+chunkSize, n)
				for i := start; i < end; i++ {
					out[i] = fibWork(120, src[i])
				}
			}
		}()
	}
	wg.Wait()
	return sumSlice(out)
}

func combineHashes(xs []int64) int64 {
	var acc int64
	for _, x := range xs {
		acc = (acc*131 + x + 17) % modVal
	}
	return acc
}

type topicHub struct {
	mu   sync.RWMutex
	subs []chan int64
}

func (h *topicHub) subscribe(cap int) chan int64 {
	ch := make(chan int64, cap)
	h.mu.Lock()
	h.subs = append(h.subs, ch)
	h.mu.Unlock()
	return ch
}

func (h *topicHub) publish(msg int64) {
	h.mu.RLock()
	snapshot := make([]chan int64, len(h.subs))
	copy(snapshot, h.subs)
	h.mu.RUnlock()
	for _, ch := range snapshot {
		ch <- msg
	}
}

func (h *topicHub) shutdown() {
	h.mu.Lock()
	subs := h.subs
	h.subs = nil
	h.mu.Unlock()
	for _, ch := range subs {
		close(ch)
	}
}

func runTopicPubSub(topicIdx, msgCount int) int64 {
	hub := &topicHub{}
	subChans := make([]chan int64, pubsubSubs)
	for s := 0; s < pubsubSubs; s++ {
		subChans[s] = hub.subscribe(pubsubCap)
	}

	subHashes := make([]int64, pubsubSubs)
	var wg sync.WaitGroup
	wg.Add(pubsubSubs + 1)

	for s := 0; s < pubsubSubs; s++ {
		go func(subIdx int, ch chan int64) {
			defer wg.Done()
			acc := int64(topicIdx + 1)
			offset := int64(subIdx+1) * 17
			for v := range ch {
				acc = (acc*131 + v + offset) % modVal
			}
			subHashes[subIdx] = acc
		}(s, subChans[s])
	}

	go func() {
		defer wg.Done()
		topicBase := int64(topicIdx) * 10_007
		for i := 0; i < msgCount; i++ {
			v := (topicBase + int64(i)*37 + 13) % 1_000_003
			hub.publish(v)
		}
		hub.shutdown()
	}()

	wg.Wait()
	return combineHashes(subHashes)
}

func benchPubSub(msgCount int) int64 {
	topicHashes := make([]int64, pubsubTopics)
	var wg sync.WaitGroup
	wg.Add(pubsubTopics)
	for t := 0; t < pubsubTopics; t++ {
		go func(topicIdx int) {
			defer wg.Done()
			topicHashes[topicIdx] = runTopicPubSub(topicIdx, msgCount)
		}(t)
	}
	wg.Wait()
	return combineHashes(topicHashes)
}

func main() {
	mode := "all"
	if len(os.Args) > 1 {
		mode = os.Args[1]
	}
	threads := 8
	if len(os.Args) > 2 {
		if parsed, err := strconv.Atoi(os.Args[2]); err == nil && parsed > 0 {
			threads = parsed
		}
	}
	switch mode {
	case "fiber":
		fmt.Printf("fiber_spawn_join=%d\n", benchFiberSpawnJoin(threads, 10_000))
	case "parmap":
		fmt.Printf("parallel_map_chunked=%d\n", benchParallelMap(50_000))
	case "scale":
		fmt.Printf("work_stealing_scale=%d\n", benchWorkStealing(threads, 40_000))
	case "pubsub":
		fmt.Printf("rpc_pubsub=%d\n", benchPubSub(pubsubMsgs))
	default:
		fmt.Printf("fiber_spawn_join=%d\n", benchFiberSpawnJoin(threads, 10_000))
		fmt.Printf("parallel_map_chunked=%d\n", benchParallelMap(50_000))
		fmt.Printf("work_stealing_scale=%d\n", benchWorkStealing(threads, 40_000))
		fmt.Printf("rpc_pubsub=%d\n", benchPubSub(pubsubMsgs))
	}
}
