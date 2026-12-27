package main

import (
	"fmt"
	"os"
)

const modVal int64 = 1_000_000_000_039

//go:noinline
func bbInt(x int) int {
	return x
}

type Particle struct {
	x  float64
	y  float64
	vx float64
	vy float64
}

type Sample struct {
	id     int64
	score  int64
	weight int64
}

type Item struct {
	key    int64
	weight float64
	tag    int64
}

func monoAosStructScan() int64 {
	n := bbInt(250_000)
	passes := bbInt(12)
	arr := make([]Particle, n)
	for i := 0; i < n; i++ {
		ii := int64(i)
		s1 := (ii*2_654_435_761 + 1_013_904_223) % 1_000_000_007
		s2 := (s1*1_664_525 + 1_013_904_223) % 1_000_000_007
		x := float64(s1%1024) * 0.25
		y := float64((s1/1024)%1024) * 0.25
		vx := float64((s2%63)-31) * 0.125
		vy := float64(((s2/64)%63)-31) * 0.125
		arr[i] = Particle{x: x, y: y, vx: vx, vy: vy}
	}
	for pass := 0; pass < passes; pass++ {
		for i := range arr {
			p := arr[i]
			nx0 := p.x + p.vx*0.5
			ny0 := p.y + p.vy*0.5
			nx, nvx := nx0, p.vx
			if nx0 < 0.0 {
				nx, nvx = 0.0-nx0, 0.0-p.vx
			} else if nx0 >= 256.0 {
				nx, nvx = 512.0-nx0, 0.0-p.vx
			}
			ny, nvy0 := ny0, p.vy
			if ny0 < 0.0 {
				ny, nvy0 = 0.0-ny0, 0.0-p.vy
			} else if ny0 >= 256.0 {
				ny, nvy0 = 512.0-ny0, 0.0-p.vy
			}
			nvy := nvy0 - 0.125
			if nvy < -16.0 {
				nvy = nvy0 + 15.875
			}
			arr[i] = Particle{x: nx, y: ny, vx: nvx, vy: nvy}
		}
	}
	var acc int64
	for _, p := range arr {
		ix := int64(p.x * 16.0)
		iy := int64(p.y * 16.0)
		ivx := int64((p.vx + 32.0) * 16.0)
		ivy := int64((p.vy + 32.0) * 16.0)
		acc = (acc*131 + ix*7 + iy*13 + ivx*19 + ivy*29 + 17) % modVal
	}
	return acc
}

func narrowU8Pass(inp, out []uint8) {
	n := len(inp)
	out[0] = inp[0]
	out[n-1] = inp[n-1]
	for i := 1; i < n-1; i++ {
		a := int64(inp[i-1])
		b := int64(inp[i])
		c := int64(inp[i+1])
		out[i] = uint8((a + 2*b + c) / 4)
	}
}

func narrowF32Pass(inp, out []float32) {
	n := len(inp)
	out[0] = inp[0]
	out[n-1] = inp[n-1]
	for i := 1; i < n-1; i++ {
		out[i] = inp[i-1]*float32(0.25) + inp[i]*float32(0.5) + inp[i+1]*float32(0.25)
	}
}

func monoNarrowArrayI8F32() int64 {
	n := bbInt(1_000_000)
	src := make([]uint8, n)
	dst := make([]uint8, n)
	for i := 0; i < n; i++ {
		ii := int64(i)
		src[i] = uint8((ii*73 + (ii/17)*31 + 19) % 251)
	}
	narrowU8Pass(src, dst)
	narrowU8Pass(dst, src)
	narrowU8Pass(src, dst)
	narrowU8Pass(dst, src)
	var accU8 int64
	for i, v := range src {
		w := (int64(i) % 251) + 1
		accU8 = (accU8*131 + int64(v)*w + 17) % modVal
	}

	fsrc := make([]float32, n)
	fdst := make([]float32, n)
	for i := 0; i < n; i++ {
		ii := int64(i)
		fsrc[i] = float32(((ii*53+11)%64)-32) * float32(0.25)
	}
	narrowF32Pass(fsrc, fdst)
	narrowF32Pass(fdst, fsrc)
	narrowF32Pass(fsrc, fdst)
	narrowF32Pass(fdst, fsrc)
	var accF32 int64
	for i, v := range fsrc {
		iv := int64((float64(v) + 16.0) * 1024.0)
		w := (int64(i) % 251) + 1
		accF32 = (accF32*131 + iv*w + 17) % modVal
	}
	return (accU8*1_000_003 + accF32) % modVal
}

func myMap[A, B any](arr []A, f func(A) B) []B {
	out := make([]B, len(arr))
	for i, item := range arr {
		out[i] = f(item)
	}
	return out
}

func myFilter[A any](arr []A, pred func(A) bool) []A {
	out := make([]A, 0, len(arr))
	for _, item := range arr {
		if pred(item) {
			out = append(out, item)
		}
	}
	return out
}

func myFold[A, B any](arr []A, init B, f func(B, A) B) B {
	acc := init
	for _, item := range arr {
		acc = f(acc, item)
	}
	return acc
}

func monoGenericHofPipeline() int64 {
	n := bbInt(200_000)
	base := make([]int64, n)
	for i := 0; i < n; i++ {
		ii := int64(i)
		base[i] = (ii*2_654_435_761 + 1_013_904_223) % 1_000_003
	}
	a1 := myMap(base, func(v int64) int64 { return (v*7 + 13) % 1_000_003 })
	a2 := myFilter(a1, func(v int64) bool { return v%3 != 0 })
	a3 := myMap(a2, func(v int64) Sample {
		return Sample{
			id:     v % 997,
			score:  (v*11 + 5) % 1_000_003,
			weight: (v % 17) + 1,
		}
	})
	a4 := myMap(a3, func(s Sample) Sample {
		return Sample{
			id:     s.id,
			score:  (s.score*3 + s.weight*19) % 1_000_003,
			weight: s.weight + (s.id % 5),
		}
	})
	a5 := myFilter(a4, func(s Sample) bool { return s.score%2 == 0 })
	c1 := myFold(a5, int64(0), func(acc int64, s Sample) int64 {
		return (acc*131 + s.score*s.weight + s.id + 17) % modVal
	})
	c2 := myFold(a2, int64(0), func(acc, v int64) int64 {
		return (acc*131 + v + 7) % modVal
	})
	return (c1*1_000_003 + c2) % modVal
}

func cmpItem(a, b Item) int64 {
	if a.key < b.key {
		return -1
	}
	if a.key > b.key {
		return 1
	}
	if a.tag < b.tag {
		return -1
	}
	if a.tag > b.tag {
		return 1
	}
	return 0
}

func genericMergeSort[T any](arr, buf []T, lo, hi int, cmp func(T, T) int64) {
	if hi-lo <= 1 {
		return
	}
	mid := lo + (hi-lo)/2
	genericMergeSort(arr, buf, lo, mid, cmp)
	genericMergeSort(arr, buf, mid, hi, cmp)
	i, j, k := lo, mid, lo
	for k < hi {
		if i >= mid {
			buf[k] = arr[j]
			j++
		} else if j >= hi || cmp(arr[i], arr[j]) <= 0 {
			buf[k] = arr[i]
			i++
		} else {
			buf[k] = arr[j]
			j++
		}
		k++
	}
	copy(arr[lo:hi], buf[lo:hi])
}

func genericBSearch[T any](arr []T, target T, cmp func(T, T) int64) int64 {
	lo, hi := 0, len(arr)
	for lo < hi {
		mid := lo + (hi-lo)/2
		c := cmp(arr[mid], target)
		if c == 0 {
			return int64(mid)
		}
		if c < 0 {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return -1
}

func monoGenericContainerSort() int64 {
	n := bbInt(100_000)
	arr := make([]Item, n)
	for i := 0; i < n; i++ {
		ii := int64(i)
		s := (ii*2_654_435_761 + 1_013_904_223) % 1_000_000_007
		key := s % 500_000
		weight := float64((s/500_000)%1024) * 0.25
		arr[i] = Item{key: key, weight: weight, tag: ii}
	}
	buf := make([]Item, n)
	genericMergeSort(arr, buf, 0, n, cmpItem)
	var sAcc int64
	for _, it := range arr {
		wi := int64(it.weight * 4.0)
		sAcc = (sAcc*131 + it.key*7 + wi*13 + it.tag*19 + 17) % modVal
	}
	var qAcc int64
	for q := 0; q < n; q++ {
		qi := int64(q)
		var target Item
		if qi%2 == 0 {
			idx := (qi * 7919) % int64(n)
			s := (idx*2_654_435_761 + 1_013_904_223) % 1_000_000_007
			target = Item{key: s % 500_000, weight: 0.0, tag: idx}
		} else {
			target = Item{key: (qi * 104_729) % 500_000, weight: 0.0, tag: 999_999}
		}
		pos := genericBSearch(arr, target, cmpItem)
		qAcc = (qAcc*131 + (pos + 2) + 17) % modVal
	}
	return (sAcc*1_000_003 + qAcc) % modVal
}

func main() {
	mode := "all"
	if len(os.Args) > 1 {
		mode = os.Args[1]
	}
	switch mode {
	case "aos":
		fmt.Printf("mono_aos_struct_scan=%d\n", monoAosStructScan())
	case "narrow":
		fmt.Printf("mono_narrow_array_i8_f32=%d\n", monoNarrowArrayI8F32())
	case "hof":
		fmt.Printf("mono_generic_hof_pipeline=%d\n", monoGenericHofPipeline())
	case "sort":
		fmt.Printf("mono_generic_container_sort=%d\n", monoGenericContainerSort())
	default:
		fmt.Printf("mono_aos_struct_scan=%d\n", monoAosStructScan())
		fmt.Printf("mono_narrow_array_i8_f32=%d\n", monoNarrowArrayI8F32())
		fmt.Printf("mono_generic_hof_pipeline=%d\n", monoGenericHofPipeline())
		fmt.Printf("mono_generic_container_sort=%d\n", monoGenericContainerSort())
	}
}
