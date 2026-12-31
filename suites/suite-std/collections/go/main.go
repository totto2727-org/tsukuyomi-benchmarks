package main

import (
	"container/heap"
	"container/list"
	"fmt"
	"math/rand/v2"
	"strconv"
)

const modVal int64 = 1_000_000_000_039

func nextLcg(s int64) int64 {
	return (s * 48_271) % 2_147_483_647
}

func benchMap(n int) int64 {
	m := make(map[string]int64, n)
	for i := 0; i < n; i++ {
		ii := int64(i)
		m["m"+strconv.Itoa(i)] = (ii*37 + 13) % 1_000_003
	}
	for i := 0; i < n; i++ {
		if i%3 == 0 {
			ii := int64(i)
			m["m"+strconv.Itoa(i)] = (ii*73 + 29) % 1_000_003
		}
	}
	for i := 0; i < n; i++ {
		if i%5 == 0 {
			delete(m, "m"+strconv.Itoa(i))
		}
	}
	var acc int64
	for i := 0; i < n; i++ {
		v, ok := m["m"+strconv.Itoa(i)]
		if !ok {
			v = -1
		}
		acc = (acc*131 + (v + 2)) % modVal
	}
	return (acc*131 + int64(len(m))) % modVal
}

func benchPersistentSet(n int) int64 {
	half := n / 2
	limit := n + half
	a := make(map[int64]struct{}, n)
	for i := 0; i < n; i++ {
		a[int64(i)] = struct{}{}
	}
	for i := 0; i < n; i++ {
		if i%7 == 0 {
			delete(a, int64(i))
		}
	}
	b := make(map[int64]struct{}, n)
	for i := half; i < limit; i++ {
		b[int64(i)] = struct{}{}
	}
	for i := half; i < limit; i++ {
		if i%11 == 0 {
			delete(b, int64(i))
		}
	}
	u := make(map[int64]struct{}, len(a)+len(b))
	d := make(map[int64]struct{}, len(a))
	inter := make(map[int64]struct{}, len(a))
	for k := range a {
		u[k] = struct{}{}
		if _, ok := b[k]; ok {
			inter[k] = struct{}{}
		} else {
			d[k] = struct{}{}
		}
	}
	for k := range b {
		u[k] = struct{}{}
	}
	var acc int64
	for i := 0; i < limit; i++ {
		x := int64(i)
		var b1, b2, b3 int64
		if _, ok := u[x]; ok {
			b1 = 1
		}
		if _, ok := inter[x]; ok {
			b2 = 2
		}
		if _, ok := d[x]; ok {
			b3 = 4
		}
		acc = (acc*131 + b1 + b2 + b3 + 1) % modVal
	}
	return (acc*131 + int64(len(u))*7 + int64(len(inter))*13 + int64(len(d))*19) % modVal
}

func benchMutableSet(n int) int64 {
	s := make(map[string]struct{}, n)
	for i := 0; i < n; i++ {
		s["s"+strconv.Itoa(i)] = struct{}{}
	}
	for i := 0; i < n; i++ {
		if i%4 == 0 {
			delete(s, "s"+strconv.Itoa(i))
		}
	}
	for i := 0; i < n; i++ {
		if i%12 == 0 {
			s["s"+strconv.Itoa(i)] = struct{}{}
		}
	}
	var acc int64
	for i := 0; i < n; i++ {
		var bit int64 = 1
		if _, ok := s["s"+strconv.Itoa(i)]; ok {
			bit = 3
		}
		acc = (acc*131 + bit) % modVal
	}
	return (acc*131 + int64(len(s))) % modVal
}

type deque struct {
	buf  []int64
	head int
	tail int
	size int
}

func newDeque(capacity int) *deque {
	return &deque{buf: make([]int64, max(capacity, 1))}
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

func (d *deque) popFront() (int64, bool) {
	if d.size == 0 {
		return 0, false
	}
	v := d.buf[d.head]
	d.head = (d.head + 1) % len(d.buf)
	d.size--
	return v, true
}

func (d *deque) popBack() (int64, bool) {
	if d.size == 0 {
		return 0, false
	}
	d.tail = (d.tail - 1 + len(d.buf)) % len(d.buf)
	v := d.buf[d.tail]
	d.size--
	return v, true
}

func runDequePhase(n int) int64 {
	d := newDeque(n)
	var acc int64
	for i := 0; i < n; i++ {
		ii := int64(i)
		d.pushBack((ii*31 + 7) % 1_000_003)
		if i%3 == 0 {
			d.pushFront(ii)
		}
		if i%4 == 1 {
			if v, ok := d.popFront(); ok {
				acc = (acc*131 + v + 1) % modVal
			}
		}
		if i%5 == 2 {
			if v, ok := d.popBack(); ok {
				acc = (acc*131 + v + 3) % modVal
			}
		}
	}
	step := 0
	for d.size > 0 {
		var v int64
		var ok bool
		if step%2 == 0 {
			v, ok = d.popFront()
		} else {
			v, ok = d.popBack()
		}
		if ok {
			acc = (acc*131 + v + 5) % modVal
		}
		step++
	}
	return acc
}

func benchDeque() int64 {
	return (runDequePhase(15_000)*131 + runDequePhase(20_000)) % modVal
}

type int64MinHeap []int64

func (h int64MinHeap) Len() int           { return len(h) }
func (h int64MinHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h int64MinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *int64MinHeap) Push(x any)        { *h = append(*h, x.(int64)) }
func (h *int64MinHeap) Pop() any {
	old := *h
	n := len(old)
	v := old[n-1]
	*h = old[:n-1]
	return v
}

func runHeapPhase(n int) int64 {
	h := make(int64MinHeap, 0, n)
	heap.Init(&h)
	var acc int64
	for i := 0; i < n; i++ {
		ii := int64(i)
		heap.Push(&h, (ii*2_654_435_761+17)%1_000_003)
		if i%3 == 2 {
			v := heap.Pop(&h).(int64)
			acc = (acc*131 + v + 1) % modVal
		}
	}
	for h.Len() > 0 {
		v := heap.Pop(&h).(int64)
		acc = (acc*131 + v + 3) % modVal
	}
	return acc
}

func benchHeap() int64 {
	return (runHeapPhase(10_000)*131 + runHeapPhase(20_000)) % modVal
}

type slotEntry struct {
	val  int64
	used bool
}

type slotSlab struct {
	entries []slotEntry
	free    []int
	count   int
}

func newSlotSlab(capacity int) *slotSlab {
	return &slotSlab{
		entries: make([]slotEntry, 0, capacity),
		free:    make([]int, 0),
	}
}

func (s *slotSlab) insert(v int64) int {
	if len(s.free) > 0 {
		idx := s.free[len(s.free)-1]
		s.free = s.free[:len(s.free)-1]
		s.entries[idx] = slotEntry{val: v, used: true}
		s.count++
		return idx
	}
	idx := len(s.entries)
	s.entries = append(s.entries, slotEntry{val: v, used: true})
	s.count++
	return idx
}

func (s *slotSlab) remove(idx int) (int64, bool) {
	if idx < 0 || idx >= len(s.entries) || !s.entries[idx].used {
		return 0, false
	}
	v := s.entries[idx].val
	s.entries[idx] = slotEntry{}
	s.free = append(s.free, idx)
	s.count--
	return v, true
}

func (s *slotSlab) set(idx int, v int64) bool {
	if idx < 0 || idx >= len(s.entries) || !s.entries[idx].used {
		return false
	}
	s.entries[idx].val = v
	return true
}

func (s *slotSlab) contains(idx int) bool {
	return idx >= 0 && idx < len(s.entries) && s.entries[idx].used
}

func benchSlab(n int) int64 {
	s := newSlotSlab(n)
	handles := make([]int, n)
	for i := 0; i < n; i++ {
		handles[i] = s.insert((int64(i)*41 + 19) % 1_000_003)
	}
	var remAcc int64
	for i, h := range handles {
		if i%3 == 0 {
			v, ok := s.remove(h)
			if !ok {
				v = -1
			}
			remAcc = (remAcc*131 + (v + 2)) % modVal
		}
	}
	var reused int64
	for k := 0; k < n/3; k++ {
		h := s.insert((int64(k)*97 + 11) % 1_000_003)
		handles[k*3] = h
		if h >= 0 && h < n {
			reused++
		}
	}
	for i, h := range handles {
		if i%2 == 0 {
			s.set(h, (int64(i)*53+7)%1_000_003)
		}
	}
	for i, h := range handles {
		if i%5 == 0 {
			s.remove(h)
		}
	}
	var probeAcc int64
	for _, h := range handles {
		var v int64 = -1
		if s.contains(h) {
			v = s.entries[h].val
		}
		probeAcc = (probeAcc*131 + (v + 2)) % modVal
	}
	return (remAcc*131 + probeAcc + int64(s.count)*7 + reused*13) % modVal
}

type lruEntry struct {
	key int64
	val int64
}

func benchCache() int64 {
	const capLen = 512
	ll := list.New()
	m := make(map[int64]*list.Element, capLen)
	s := int64(9_876_543)
	var acc, hits, misses, evictionsCap int64
	for t := int64(0); t < 20_000; t++ {
		s = nextLcg(s)
		hot := (s % 10) < 7
		s = nextLcg(s)
		var key int64
		if hot {
			key = s % 384
		} else {
			key = 384 + (s % 1664)
		}
		if elem, ok := m[key]; ok {
			hits++
			ll.MoveToBack(elem)
			v := elem.Value.(lruEntry).val
			acc = (acc*131 + v*2 + 1) % modVal
		} else {
			misses++
			v := (key*37 + t) % 1_000_003
			if len(m) >= capLen {
				front := ll.Front()
				if front != nil {
					old := ll.Remove(front).(lruEntry)
					delete(m, old.key)
					evictionsCap++
				}
			}
			elem := ll.PushBack(lruEntry{key: key, val: v})
			m[key] = elem
			acc = (acc*131 + v*3 + 2) % modVal
		}
		if t%500 == 250 {
			invKey := (t / 500) % 512
			if elem, ok := m[invKey]; ok {
				ll.Remove(elem)
				delete(m, invKey)
			}
		}
	}
	return (acc*131 + hits*7 + misses*13 + evictionsCap*19 + int64(len(m))*29) % modVal
}

func benchRandom() int64 {
	rng := rand.New(rand.NewPCG(42, 42))
	var valid int64
	var minV int64 = 1_000_000
	var maxV int64 = -1
	for i := 0; i < 20_000; i++ {
		r := rng.Int64N(1_000_000)
		if r >= 0 && r < 1_000_000 {
			valid++
		}
		if r < minV {
			minV = r
		}
		if r > maxV {
			maxV = r
		}
	}
	arr := make([]int64, 20_000)
	for i := range arr {
		arr[i] = int64(i)
	}
	rng.Shuffle(len(arr), func(i, j int) { arr[i], arr[j] = arr[j], arr[i] })
	rng.Shuffle(len(arr), func(i, j int) { arr[i], arr[j] = arr[j], arr[i] })
	var permSum, permXor, permSq, moved int64
	for i, v := range arr {
		permSum += v
		permXor ^= v
		permSq = (permSq + ((v * v) % 1_000_000_007)) % modVal
		if v != int64(i) {
			moved = 1
		}
	}
	var nonDeg int64
	if minV < maxV {
		nonDeg = 1
	}
	return (permSum%modVal + permXor*131 + permSq*17 + valid*7 + nonDeg*3 + moved) % modVal
}

func main() {
	c1 := benchMap(10_000)
	c2 := benchMap(20_000)
	c3 := benchPersistentSet(8_000)
	c4 := benchMutableSet(15_000)
	c5 := benchDeque()
	c6 := benchHeap()
	c7 := benchSlab(12_000)
	c8 := benchCache()
	c9 := benchRandom()
	total := (c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8 + c9) % modVal
	fmt.Printf("collections_core=%d\n", total)
}
