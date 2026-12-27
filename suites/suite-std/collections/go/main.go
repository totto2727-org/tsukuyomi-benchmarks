package main

import (
	"container/heap"
	"fmt"
	"strconv"
)

const modVal int64 = 1_000_000_000_039

type deque struct {
	buf  []int64
	head int
	tail int
	size int
}

func newDeque(capacity int) *deque {
	capLen := max(capacity, 1)
	return &deque{buf: make([]int64, capLen)}
}

func (d *deque) grow() {
	next := make([]int64, len(d.buf)*2)
	for i := 0; i < d.size; i++ {
		next[i] = d.buf[(d.head+i)%len(d.buf)]
	}
	d.buf = next
	d.head = 0
	d.tail = d.size
}

func (d *deque) pushBack(v int64) {
	if d.size == len(d.buf) {
		d.grow()
	}
	d.buf[d.tail] = v
	d.tail = (d.tail + 1) % len(d.buf)
	d.size++
}

func (d *deque) pushFront(v int64) {
	if d.size == len(d.buf) {
		d.grow()
	}
	d.head = (d.head - 1 + len(d.buf)) % len(d.buf)
	d.buf[d.head] = v
	d.size++
}

func (d *deque) front() int64 {
	if d.size == 0 {
		return 0
	}
	return d.buf[d.head]
}

func (d *deque) back() int64 {
	if d.size == 0 {
		return 0
	}
	return d.buf[(d.tail-1+len(d.buf))%len(d.buf)]
}

type int64MinHeap []int64

func (h int64MinHeap) Len() int           { return len(h) }
func (h int64MinHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h int64MinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }

func (h *int64MinHeap) Push(x any) {
	*h = append(*h, x.(int64))
}

func (h *int64MinHeap) Pop() any {
	old := *h
	n := len(old)
	item := old[n-1]
	*h = old[:n-1]
	return item
}

type edge struct {
	to     string
	weight int64
}

func benchMaps(n int) int64 {
	m := make(map[string]int64, n)
	for i := 0; i < n; i++ {
		m["k"+strconv.Itoa(i)] = (int64(i)*37 + 13) % 1_000_003
	}
	var acc int64
	for i := 0; i < n; i++ {
		v := m["k"+strconv.Itoa(i)]
		acc = (acc*131 + v + 17) % modVal
	}
	return acc
}

func benchDeque(n int) int64 {
	d := newDeque(n + n/3 + 1)
	for i := 0; i < n; i++ {
		d.pushBack((int64(i)*31 + 7) % 1_000_003)
		if i%3 == 0 {
			d.pushFront(int64(i))
		}
	}
	return (int64(d.size)*1_000_003 + d.front()*31 + d.back()) % modVal
}

func benchHeap(n int) int64 {
	h := make(int64MinHeap, 0, n)
	heap.Init(&h)
	for i := 0; i < n; i++ {
		heap.Push(&h, (int64(i)*2_654_435_761+17)%1_000_003)
	}
	var top int64
	if len(h) > 0 {
		top = h[0]
	}
	return (int64(len(h))*1_000_003 + top) % modVal
}

func benchGraph(n int) int64 {
	adj := make(map[string][]edge, n)
	var edges int64
	for i := 0; i < n; i++ {
		u := "n" + strconv.Itoa(i)
		v := "n" + strconv.Itoa((i+1)%n)
		w := "n" + strconv.Itoa((i+7)%n)
		list := adj[u]
		list = append(list, edge{to: v, weight: int64((i % 17) + 1)})
		list = append(list, edge{to: w, weight: int64((i % 13) + 1)})
		adj[u] = list
		edges += 2
	}
	return (int64(len(adj))*1_000_003 + edges*131) % modVal
}

func main() {
	c1 := benchMaps(20_000)
	c2 := benchDeque(20_000)
	c3 := benchHeap(20_000)
	c4 := benchGraph(1_000)
	total := (c1 + c2 + c3 + c4) % modVal
	fmt.Printf("collections_core=%d\n", total)
}
