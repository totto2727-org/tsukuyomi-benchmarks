package main

import (
	"errors"
	"fmt"
	"os"
	"sync"
	"sync/atomic"
)

const (
	mod   int64 = 1_000_000_000_039
	mod32 int64 = 1_000_000_007
)

func fib(n int64) int64 {
	if n <= 1 {
		return n
	}
	return fib(n-1) + fib(n-2)
}

func isPrime(n int64) bool {
	if n < 2 {
		return false
	}
	if n == 2 {
		return true
	}
	if n%2 == 0 {
		return false
	}
	for d := int64(3); d*d <= n; d += 2 {
		if n%d == 0 {
			return false
		}
	}
	return true
}

func countPrimes(limit int64) int64 {
	var count int64
	for p := int64(2); p <= limit; p++ {
		if isPrime(p) {
			count++
		}
	}
	return count
}

func w1PureCPU() int64 {
	fib38 := fib(38)
	primeCount := countPrimes(500_000)
	acc := (fib38*131 + primeCount) % mod
	for i := int64(0); i < 1_000_000; i++ {
		acc = (acc*131 + i*31 + 17) % mod
	}
	return acc
}

type treeNode struct {
	val   int64
	left  *treeNode
	right *treeNode
}

func buildTree(n, seed int64) *treeNode {
	if n <= 0 {
		return nil
	}
	leftN := (n - 1) / 2
	rightN := n - 1 - leftN
	val := (seed*131 + n*17 + 29) % mod
	leftSeed := (seed*31 + 7) % mod
	rightSeed := (seed*37 + 13) % mod
	return &treeNode{
		val:   val,
		left:  buildTree(leftN, leftSeed),
		right: buildTree(rightN, rightSeed),
	}
}

func transformTree(node *treeNode, depth int64) *treeNode {
	if node == nil {
		return nil
	}
	var nextVal int64
	if depth%2 == 0 {
		nextVal = (node.val*3 + depth*11 + 5) % mod
	} else {
		nextVal = (node.val*5 + depth*7 + 13) % mod
	}
	return &treeNode{
		val:   nextVal,
		left:  transformTree(node.left, depth+1),
		right: transformTree(node.right, depth+1),
	}
}

func foldTree(node *treeNode, acc int64) int64 {
	if node == nil {
		return (acc*131 + 1) % mod
	}
	nextAcc := (acc*131 + node.val + 17) % mod
	return foldTree(node.right, foldTree(node.left, nextAcc))
}

func w2ADTMemory() int64 {
	t0 := buildTree(200_000, 42)
	t1 := transformTree(t0, 0)
	return foldTree(t1, 0)
}

func w3BufferScan() int64 {
	const length = 1_000_000
	buf := make([]int64, length)
	for i := range buf {
		iv := int64(i)
		buf[i] = (iv*2_654_435_761 + 1_013_904_223) % mod32
	}
	for i, val := range buf {
		iv := int64(i)
		buf[i] = (val*7 + (iv%97)*13 + 3) % mod32
	}
	var acc int64
	for i, val := range buf {
		weight := (int64(i) % 251) + 1
		acc = (acc*131 + val*weight + 17) % mod
	}
	return acc
}

type computeConfig interface {
	multiplier() int64
	bias() int64
}

type defaultConfig struct{}

func (defaultConfig) multiplier() int64 { return 37 }
func (defaultConfig) bias() int64       { return 13 }

type resourceTracker interface {
	acquire()
	release()
	acquired() int64
	released() int64
}

type atomicResourceTracker struct {
	acquiredCount atomic.Int64
	releasedCount atomic.Int64
}

func (t *atomicResourceTracker) acquire()        { t.acquiredCount.Add(1) }
func (t *atomicResourceTracker) release()        { t.releasedCount.Add(1) }
func (t *atomicResourceTracker) acquired() int64 { return t.acquiredCount.Load() }
func (t *atomicResourceTracker) released() int64 { return t.releasedCount.Load() }

type taskRejectedError struct {
	id   int64
	code int64
}

func (e *taskRejectedError) Error() string {
	return fmt.Sprintf("TaskRejected(%d, %d)", e.id, e.code)
}

func acquireRelease(tracker resourceTracker, body func() (int64, error)) (int64, error) {
	tracker.acquire()
	defer tracker.release()
	return body()
}

func runTask(id int64, config computeConfig, tracker resourceTracker) (int64, error) {
	val, err := acquireRelease(tracker, func() (int64, error) {
		x := (id+1)*config.multiplier() + config.bias()
		for k := int64(0); k < 500; k++ {
			x = (x*131 + k*7 + id + 17) % mod
		}
		if id%5 == 0 {
			return 0, &taskRejectedError{id: id, code: (x % 997) + 1}
		}
		return x, nil
	})
	if err != nil {
		var rejected *taskRejectedError
		if errors.As(err, &rejected) {
			return (rejected.code*1009 + rejected.id*29 + 7) % mod, nil
		}
		return 0, err
	}
	return val, nil
}

func w4EffectConcurrency() (int64, error) {
	const taskCount = 64
	var config computeConfig = defaultConfig{}
	var tracker resourceTracker = &atomicResourceTracker{}

	results := make([]int64, taskCount)
	errs := make([]error, taskCount)

	var wg sync.WaitGroup
	wg.Add(taskCount)
	for id := range taskCount {
		go func(taskID int) {
			defer wg.Done()
			results[taskID], errs[taskID] = runTask(int64(taskID), config, tracker)
		}(id)
	}
	wg.Wait()

	for _, err := range errs {
		if err != nil {
			return 0, err
		}
	}

	acq := tracker.acquired()
	rel := tracker.released()
	if acq != taskCount || rel != taskCount {
		return 0, fmt.Errorf("resource counter mismatch: acq=%d rel=%d", acq, rel)
	}

	acc := (acq*1_000_003 + rel*131) % mod
	for _, val := range results {
		acc = (acc*131 + val + 17) % mod
	}
	return acc, nil
}

func main() {
	mode := "all"
	if len(os.Args) > 1 {
		mode = os.Args[1]
	}
	switch mode {
	case "w1":
		fmt.Printf("w1_pure_cpu=%d\n", w1PureCPU())
	case "w2":
		fmt.Printf("w2_adt_memory=%d\n", w2ADTMemory())
	case "w3":
		fmt.Printf("w3_buffer_scan=%d\n", w3BufferScan())
	case "w4":
		val, err := w4EffectConcurrency()
		if err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		fmt.Printf("w4_effect_concurrency=%d\n", val)
	case "all":
		fmt.Printf("w1_pure_cpu=%d\n", w1PureCPU())
		fmt.Printf("w2_adt_memory=%d\n", w2ADTMemory())
		fmt.Printf("w3_buffer_scan=%d\n", w3BufferScan())
		val, err := w4EffectConcurrency()
		if err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		fmt.Printf("w4_effect_concurrency=%d\n", val)
	default:
		fmt.Fprintf(os.Stderr, "unknown workload: %s (expected w1, w2, w3, w4, or all)\n", mode)
		os.Exit(1)
	}
}
