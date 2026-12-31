package main

import (
	"cmp"
	"fmt"
	"slices"
)

const modVal int64 = 1_000_000_000_039

type Item struct {
	key    int64
	weight float64
	tag    int64
}

func nextLcg(s int64) int64 {
	return (s * 48_271) % 2_147_483_647
}

func hashIntSlice(xs []int64) int64 {
	var acc int64
	for _, v := range xs {
		acc = (acc*131 + v + 17) % modVal
	}
	return acc
}

func hashItemSlice(xs []Item) int64 {
	var acc int64
	for _, it := range xs {
		wi := int64(it.weight * 4.0)
		acc = (acc*131 + it.key*7 + wi*13 + it.tag*19 + 17) % modVal
	}
	return acc
}

func hashStrBytes(s string) int64 {
	var acc int64
	for i := 0; i < len(s); i++ {
		acc = (acc*131 + int64(s[i]) + 1) % modVal
	}
	return acc
}

func hashStrSlice(xs []string) int64 {
	var acc int64
	for _, s := range xs {
		acc = (acc*131 + hashStrBytes(s) + 17) % modVal
	}
	return acc
}

func benchUniform() int64 {
	const n = 50_000
	orig := make([]int64, n)
	s := int64(1_234_567)
	for i := 0; i < n; i++ {
		s = nextLcg(s)
		orig[i] = s
	}
	sorted := make([]int64, n)
	copy(sorted, orig)
	slices.Sort(sorted)
	h := hashIntSlice(sorted)
	var qAcc int64
	qs := int64(7_654_321)
	for q := 0; q < 10_000; q++ {
		var target int64
		if q%2 == 0 {
			target = orig[(q*7919)%n]
		} else {
			qs = nextLcg(qs)
			target = qs
		}
		idx, ok := slices.BinarySearch(sorted, target)
		var tag int64 = 1
		if ok {
			if sorted[idx] == target {
				tag = 3
			} else {
				tag = 9
			}
		}
		qAcc = (qAcc*131 + tag) % modVal
	}
	return (h*131 + qAcc) % modVal
}

func benchNearlySorted() int64 {
	const n = 50_000
	arr := make([]int64, n)
	for i := 0; i < n; i++ {
		arr[i] = int64(i)
	}
	s := int64(2_345_671)
	for i := 0; i < n/50; i++ {
		s = nextLcg(s)
		u := int(s % n)
		s = nextLcg(s)
		v := int(s % n)
		arr[u], arr[v] = arr[v], arr[u]
	}
	slices.Sort(arr)
	h := hashIntSlice(arr)
	var qAcc int64
	for q := 0; q < 10_000; q++ {
		var target int64
		if q%2 == 0 {
			target = int64((q * 7919) % n)
		} else {
			target = int64(n + q)
		}
		idx, ok := slices.BinarySearch(arr, target)
		var pos int64 = -1
		if ok {
			pos = int64(idx)
		}
		qAcc = (qAcc*131 + (pos + 2)) % modVal
	}
	return (h*131 + qAcc) % modVal
}

func benchRevPipe() int64 {
	const n = 50_000
	arr := make([]int64, n)
	for i := 0; i < n; i++ {
		ii := int64(i)
		if i < 25_000 {
			arr[i] = 50_000 - ii
		} else if i < 37_500 {
			arr[i] = (ii - 25_000) * 2
		} else {
			arr[i] = (50_000-ii)*2 + 1
		}
	}
	slices.Sort(arr)
	return hashIntSlice(arr)
}

func benchFewUnique() int64 {
	const n = 50_000
	arr := make([]int64, n)
	s := int64(3_456_781)
	for i := 0; i < n; i++ {
		s = nextLcg(s)
		arr[i] = s % 16
	}
	slices.Sort(arr)
	return hashIntSlice(arr)
}

func benchItemsStable() int64 {
	const n = 20_000
	items := make([]Item, n)
	s := int64(4_567_891)
	for i := 0; i < n; i++ {
		s = nextLcg(s)
		key := s % 256
		weight := float64((s/256)%1024) * 0.25
		items[i] = Item{key: key, weight: weight, tag: int64(i)}
	}
	slices.SortStableFunc(items, func(a, b Item) int {
		return cmp.Compare(a.key, b.key)
	})
	return hashItemSlice(items)
}

func cmpItemTotal(a, b Item) int {
	if c := cmp.Compare(a.key, b.key); c != 0 {
		return c
	}
	return cmp.Compare(a.tag, b.tag)
}

func benchItemsTotal() int64 {
	const n = 20_000
	items := make([]Item, n)
	origKeys := make([]int64, n)
	s := int64(5_678_911)
	for i := 0; i < n; i++ {
		s = nextLcg(s)
		key := s % 100_000
		weight := float64((s/100_000)%1024) * 0.25
		origKeys[i] = key
		items[i] = Item{key: key, weight: weight, tag: int64(i)}
	}
	slices.SortFunc(items, cmpItemTotal)
	h := hashItemSlice(items)
	var qAcc int64
	for q := 0; q < 10_000; q++ {
		var target Item
		if q%2 == 0 {
			idx := (q * 7919) % n
			target = Item{key: origKeys[idx], tag: int64(idx)}
		} else {
			target = Item{key: int64((q * 104_729) % 100_000), tag: 999_999}
		}
		idx, ok := slices.BinarySearchFunc(items, target, cmpItemTotal)
		var pos int64 = -1
		if ok {
			pos = int64(idx)
		}
		qAcc = (qAcc*131 + (pos + 2)) % modVal
	}
	return (h*131 + qAcc) % modVal
}

func benchStrings() int64 {
	const n = 15_000
	orig := make([]string, n)
	s := int64(6_789_121)
	for i := 0; i < n; i++ {
		s = nextLcg(s)
		orig[i] = fmt.Sprintf("k%06d_%05d", s%500_000, i)
	}
	sorted := make([]string, n)
	copy(sorted, orig)
	slices.Sort(sorted)
	h := hashStrSlice(sorted)
	var qAcc int64
	for q := 0; q < 5_000; q++ {
		var target string
		if q%2 == 0 {
			target = orig[(q*7919)%n]
		} else {
			target = fmt.Sprintf("z%06d", q)
		}
		idx, ok := slices.BinarySearch(sorted, target)
		var pos int64 = -1
		if ok {
			pos = int64(idx)
		}
		qAcc = (qAcc*131 + (pos + 2)) % modVal
	}
	return (h*131 + qAcc) % modVal
}

func main() {
	c1 := benchUniform()
	c2 := benchNearlySorted()
	c3 := benchRevPipe()
	c4 := benchFewUnique()
	c5aStable := benchItemsStable()
	c5aTotal := benchItemsTotal()
	c5bStr := benchStrings()
	total := (c1 + c2 + c3 + c4 + c5aStable + c5aTotal + c5bStr) % modVal
	fmt.Printf("std_sort=%d\n", total)
}
