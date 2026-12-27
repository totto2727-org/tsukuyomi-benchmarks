package main

import (
	"fmt"
	"math"
	"os"
	"sync/atomic"
)

const modVal int64 = 1_000_000_000_039

//go:noinline
func bbI64(x int64) int64 {
	return x
}

//go:noinline
func bbF32(x float32) float32 {
	return x
}

//go:noinline
func bbF32x4(x [4]float32) [4]float32 {
	return x
}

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
	f38 := fib(bbI64(38))
	pCount := countPrimes(bbI64(500_000))
	iters := bbI64(1_000_000)
	acc := (f38*131 + pCount) % modVal
	for i := int64(0); i < iters; i++ {
		acc = (acc*131 + i*31 + 17) % modVal
	}
	return acc
}

type node struct {
	val   int64
	left  *node
	right *node
}

func buildTree(n, seed int64) *node {
	if n <= 0 {
		return nil
	}
	leftN := (n - 1) / 2
	rightN := n - 1 - leftN
	val := (seed*131 + n*17 + 29) % modVal
	left := buildTree(leftN, (seed*31+7)%modVal)
	right := buildTree(rightN, (seed*37+13)%modVal)
	return &node{val: val, left: left, right: right}
}

func transformTree(t *node, depth int64) *node {
	if t == nil {
		return nil
	}
	var nv int64
	if depth%2 == 0 {
		nv = (t.val*3 + depth*11 + 5) % modVal
	} else {
		nv = (t.val*5 + depth*7 + 13) % modVal
	}
	return &node{
		val:   nv,
		left:  transformTree(t.left, depth+1),
		right: transformTree(t.right, depth+1),
	}
}

func foldTree(t *node, acc int64) int64 {
	if t == nil {
		return (acc*131 + 1) % modVal
	}
	a1 := (acc*131 + t.val + 17) % modVal
	return foldTree(t.right, foldTree(t.left, a1))
}

func w2AdtMemory() int64 {
	t0 := buildTree(bbI64(200_000), bbI64(42))
	t1 := transformTree(t0, 0)
	return foldTree(t1, 0)
}

func w3BufferScan() int64 {
	length := int(bbI64(1_000_000))
	buf := make([]int64, length)
	for i := 0; i < length; i++ {
		iv := int64(i)
		buf[i] = (iv*2_654_435_761 + 1_013_904_223) % 1_000_000_007
	}
	for i, v := range buf {
		iv := int64(i)
		buf[i] = (v*7 + (iv%97)*13 + 3) % 1_000_000_007
	}
	var acc int64
	for i, v := range buf {
		w := (int64(i) % 251) + 1
		acc = (acc*131 + v*w + 17) % modVal
	}
	return acc
}

type ComputeConfig interface {
	Multiplier() int64
	Bias() int64
}

type defaultConfig struct{}

func (defaultConfig) Multiplier() int64 { return 37 }
func (defaultConfig) Bias() int64       { return 13 }

type ResourceTracker interface {
	Acquire()
	Release()
	Acquired() int64
	Released() int64
}

type atomicTracker struct {
	acq atomic.Int64
	rel atomic.Int64
}

func (t *atomicTracker) Acquire()        { t.acq.Add(1) }
func (t *atomicTracker) Release()        { t.rel.Add(1) }
func (t *atomicTracker) Acquired() int64 { return t.acq.Load() }
func (t *atomicTracker) Released() int64 { return t.rel.Load() }

type taskError struct {
	id   int64
	code int64
}

func (e taskError) Error() string {
	return "task rejected"
}

func w4RunTask(id int64, cfg ComputeConfig, tracker ResourceTracker) int64 {
	tracker.Acquire()
	defer tracker.Release()
	x := (id+1)*cfg.Multiplier() + cfg.Bias()
	for k := int64(0); k < 500; k++ {
		x = (x*131 + k*7 + id + 17) % modVal
	}
	var err error
	if id%5 == 0 {
		err = taskError{id: id, code: (x % 997) + 1}
	}
	if err != nil {
		te := err.(taskError)
		return (te.code*1009 + te.id*29 + 7) % modVal
	}
	return x
}

func w4EffectHandlers() int64 {
	var cfg ComputeConfig = defaultConfig{}
	var tracker ResourceTracker = &atomicTracker{}
	n := bbI64(64)
	var acc int64
	for i := int64(0); i < n; i++ {
		acc = (acc*131 + w4RunTask(i, cfg, tracker) + 17) % modVal
	}
	acq := tracker.Acquired()
	rel := tracker.Released()
	if acq != 64 || rel != 64 {
		panic(fmt.Sprintf("resource mismatch: acq=%d rel=%d", acq, rel))
	}
	return (acc + acq*1_000_003 + rel*131) % modVal
}

func w5SimdMath() int64 {
	bias0 := bbF32x4([4]float32{1.0, 2.0, 3.0, 4.0})
	bias1 := bbF32x4([4]float32{0.5, 0.75, 1.25, 1.5})
	y0 := bbF32x4([4]float32{0.5, 0.25, 0.125, 0.0625})
	alpha := bbF32(0.5)
	x := bias0
	y := y0
	var acc int64
	iters := bbI64(200_000)
	for i := int64(0); i < iters; i++ {
		b := bias1
		if (acc+i)%2 == 0 {
			b = bias0
		}
		z := [4]float32{
			float32(math.FMA(float64(x[0]), float64(alpha), float64(b[0]))),
			float32(math.FMA(float64(x[1]), float64(alpha), float64(b[1]))),
			float32(math.FMA(float64(x[2]), float64(alpha), float64(b[2]))),
			float32(math.FMA(float64(x[3]), float64(alpha), float64(b[3]))),
		}
		d := z[0]*y[0] + z[1]*y[1] + z[2]*y[2] + z[3]*y[3]
		di := int64(d * float32(256.0))
		acc = (acc*131 + di + 17) % modVal
		if i%4 == 3 {
			x = bias0
			y = y0
		} else {
			y = x
			x = z
		}
	}
	return acc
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
		fmt.Printf("w2_adt_memory=%d\n", w2AdtMemory())
	case "w3":
		fmt.Printf("w3_buffer_scan=%d\n", w3BufferScan())
	case "w4":
		fmt.Printf("w4_effect_handlers=%d\n", w4EffectHandlers())
	case "w5":
		fmt.Printf("w5_simd_math=%d\n", w5SimdMath())
	default:
		fmt.Printf("w1_pure_cpu=%d\n", w1PureCPU())
		fmt.Printf("w2_adt_memory=%d\n", w2AdtMemory())
		fmt.Printf("w3_buffer_scan=%d\n", w3BufferScan())
		fmt.Printf("w4_effect_handlers=%d\n", w4EffectHandlers())
		fmt.Printf("w5_simd_math=%d\n", w5SimdMath())
	}
}
