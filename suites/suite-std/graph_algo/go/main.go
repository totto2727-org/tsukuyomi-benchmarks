package main

import (
	"container/heap"
	"fmt"
	"slices"
)

const modVal int64 = 1_000_000_000_039

func nextLcg(s int64) int64 {
	return (s * 48_271) % 2_147_483_647
}

func clusterStart(c int) int {
	return c*20 + (c*(c-1))/2
}

type edge struct {
	to     int
	weight int64
}

type graph struct {
	directed bool
	alive    []bool
	adj      [][]edge
}

func newGraph(n int, directed bool) *graph {
	alive := make([]bool, n)
	for i := range alive {
		alive[i] = true
	}
	return &graph{
		directed: directed,
		alive:    alive,
		adj:      make([][]edge, n),
	}
}

func (g *graph) hasEdge(u, v int) bool {
	for _, e := range g.adj[u] {
		if e.to == v {
			return true
		}
	}
	return false
}

func (g *graph) edgeWeight(u, v int) (int64, bool) {
	for _, e := range g.adj[u] {
		if e.to == v {
			return e.weight, true
		}
	}
	return 0, false
}

func (g *graph) addEdge(u, v int, w int64) {
	g.adj[u] = append(g.adj[u], edge{to: v, weight: w})
	if !g.directed && u != v {
		g.adj[v] = append(g.adj[v], edge{to: u, weight: w})
	}
}

func (g *graph) removeNode(rm int) {
	if !g.alive[rm] {
		return
	}
	g.alive[rm] = false
	g.adj[rm] = nil
	for u := range g.adj {
		if !g.alive[u] {
			continue
		}
		kept := g.adj[u][:0]
		for _, e := range g.adj[u] {
			if e.to != rm {
				kept = append(kept, e)
			}
		}
		g.adj[u] = kept
	}
}

func (g *graph) nodeCount() int {
	cnt := 0
	for _, ok := range g.alive {
		if ok {
			cnt++
		}
	}
	return cnt
}

func (g *graph) edgeCount() int {
	raw := 0
	for u, ok := range g.alive {
		if ok {
			raw += len(g.adj[u])
		}
	}
	if g.directed {
		return raw
	}
	return raw / 2
}

func setFingerprint(ids []int) int64 {
	var sumId, xorId, sqId int64
	for _, id := range ids {
		id1 := int64(id) + 1
		sumId += id1
		xorId ^= id1
		sqId = (sqId + ((id1 * id1) % 1_000_000_007)) % modVal
	}
	return (int64(len(ids))*1_000_003 + sumId*131 + xorId*17 + sqId) % modVal
}

func (g *graph) bfs(start int) []int {
	visited := make([]bool, len(g.alive))
	queue := []int{start}
	visited[start] = true
	order := make([]int, 0, len(g.alive))
	for head := 0; head < len(queue); head++ {
		u := queue[head]
		order = append(order, u)
		for _, e := range g.adj[u] {
			if !visited[e.to] {
				visited[e.to] = true
				queue = append(queue, e.to)
			}
		}
	}
	return order
}

func (g *graph) dfs(start int) []int {
	visited := make([]bool, len(g.alive))
	order := make([]int, 0, len(g.alive))
	type frame struct{ u, i int }
	stack := []frame{{u: start, i: 0}}
	for len(stack) > 0 {
		top := stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		if top.i == 0 && visited[top.u] {
			continue
		}
		if top.i == 0 {
			visited[top.u] = true
			order = append(order, top.u)
		}
		if top.i < len(g.adj[top.u]) {
			e := g.adj[top.u][top.i]
			stack = append(stack, frame{u: top.u, i: top.i + 1})
			stack = append(stack, frame{u: e.to, i: 0})
		}
	}
	return order
}

func (g *graph) topoSort() ([]int, bool) {
	n := len(g.alive)
	indeg := make([]int, n)
	for u, ok := range g.alive {
		if !ok {
			continue
		}
		for _, e := range g.adj[u] {
			indeg[e.to]++
		}
	}
	ready := make([]int, 0, n)
	for u, ok := range g.alive {
		if ok && indeg[u] == 0 {
			ready = append(ready, u)
		}
	}
	order := make([]int, 0, n)
	for head := 0; head < len(ready); head++ {
		u := ready[head]
		order = append(order, u)
		for _, e := range g.adj[u] {
			indeg[e.to]--
			if indeg[e.to] == 0 {
				ready = append(ready, e.to)
			}
		}
	}
	if len(order) != g.nodeCount() {
		return nil, false
	}
	return order, true
}

type pqItem struct {
	dist int64
	node int
}

type minPQ []pqItem

func (pq minPQ) Len() int           { return len(pq) }
func (pq minPQ) Less(i, j int) bool { return pq[i].dist < pq[j].dist }
func (pq minPQ) Swap(i, j int)      { pq[i], pq[j] = pq[j], pq[i] }
func (pq *minPQ) Push(x any)        { *pq = append(*pq, x.(pqItem)) }
func (pq *minPQ) Pop() any {
	old := *pq
	n := len(old)
	it := old[n-1]
	*pq = old[:n-1]
	return it
}

func (g *graph) dijkstra(start int, goal int) ([]int64, []int) {
	n := len(g.alive)
	dist := make([]int64, n)
	prev := make([]int, n)
	settled := make([]bool, n)
	for i := 0; i < n; i++ {
		dist[i] = -1
		prev[i] = -1
	}
	dist[start] = 0
	pq := minPQ{{dist: 0, node: start}}
	heap.Init(&pq)
	for pq.Len() > 0 {
		cur := heap.Pop(&pq).(pqItem)
		if settled[cur.node] {
			continue
		}
		settled[cur.node] = true
		if goal >= 0 && cur.node == goal {
			break
		}
		for _, e := range g.adj[cur.node] {
			if settled[e.to] {
				continue
			}
			cand := cur.dist + e.weight
			if dist[e.to] < 0 || cand < dist[e.to] {
				dist[e.to] = cand
				prev[e.to] = cur.node
				heap.Push(&pq, pqItem{dist: cand, node: e.to})
			}
		}
	}
	if goal < 0 || dist[goal] < 0 {
		return dist, nil
	}
	rev := []int{}
	for cur := goal; ; {
		rev = append(rev, cur)
		if cur == start || prev[cur] < 0 {
			break
		}
		cur = prev[cur]
	}
	slices.Reverse(rev)
	return dist, rev
}

func (g *graph) kosarajuScc() [][]int {
	n := len(g.alive)
	visited := make([]bool, n)
	finish := make([]int, 0, n)
	type frame struct{ u, i int }
	for start := 0; start < n; start++ {
		if !g.alive[start] || visited[start] {
			continue
		}
		stack := []frame{{u: start, i: 0}}
		for len(stack) > 0 {
			top := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			if top.i == 0 && visited[top.u] {
				continue
			}
			if top.i == 0 {
				visited[top.u] = true
			}
			if top.i < len(g.adj[top.u]) {
				e := g.adj[top.u][top.i]
				stack = append(stack, frame{u: top.u, i: top.i + 1})
				stack = append(stack, frame{u: e.to, i: 0})
			} else {
				finish = append(finish, top.u)
			}
		}
	}
	revAdj := make([][]int, n)
	for u := 0; u < n; u++ {
		if !g.alive[u] {
			continue
		}
		for _, e := range g.adj[u] {
			revAdj[e.to] = append(revAdj[e.to], u)
		}
	}
	visited2 := make([]bool, n)
	comps := [][]int{}
	for i := len(finish) - 1; i >= 0; i-- {
		start := finish[i]
		if visited2[start] {
			continue
		}
		comp := []int{}
		stack := []frame{{u: start, i: 0}}
		for len(stack) > 0 {
			top := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			if top.i == 0 && visited2[top.u] {
				continue
			}
			if top.i == 0 {
				visited2[top.u] = true
				comp = append(comp, top.u)
			}
			if top.i < len(revAdj[top.u]) {
				to := revAdj[top.u][top.i]
				stack = append(stack, frame{u: top.u, i: top.i + 1})
				stack = append(stack, frame{u: to, i: 0})
			}
		}
		comps = append(comps, comp)
	}
	return comps
}

func hashDists(dist []int64, limit int) int64 {
	var acc int64
	for i := 0; i < limit; i++ {
		acc = (acc*131 + (dist[i] + 2)) % modVal
	}
	return acc
}

func benchDag() int64 {
	g := newGraph(800, true)
	s := int64(1_357_913)
	for u := 0; u < 799; u++ {
		rem := 799 - u
		maxOff := min(rem, 40)
		target := min(rem, 3)
		added := 0
		for added < target {
			s = nextLcg(s)
			v := u + 1 + int(s%int64(maxOff))
			if g.hasEdge(u, v) {
				continue
			}
			s = nextLcg(s)
			g.addEdge(u, v, 1+(s%31))
			added++
		}
	}
	for i := 795; i < 800; i++ {
		g.removeNode(i)
	}
	var hasRem, hasRoot int64
	if g.alive[795] {
		hasRem = 1
	}
	if g.alive[0] {
		hasRoot = 1
	}
	nc := int64(g.nodeCount())
	ec := int64(g.edgeCount())
	n0Deg := int64(len(g.adj[0]))
	bfsFp := setFingerprint(g.bfs(0))
	dfsFp := setFingerprint(g.dfs(0))
	var topoValid, topoFp, cyc int64
	if ord, ok := g.topoSort(); ok {
		pos := make([]int, 800)
		for idx, id := range ord {
			pos[id] = idx
		}
		valid := true
		for u, ok := range g.alive {
			if !ok {
				continue
			}
			for _, e := range g.adj[u] {
				if pos[u] >= pos[e.to] {
					valid = false
					break
				}
			}
		}
		if valid {
			topoValid = 1
		}
		topoFp = setFingerprint(ord)
	} else {
		cyc = 1
		topoFp = -1
	}
	dist, _ := g.dijkstra(0, -1)
	dAcc := hashDists(dist, 795)
	return (nc*1_000_003 + ec*131 + n0Deg*17 + hasRem*7 + hasRoot*3 + bfsFp + dfsFp + topoValid*19 + topoFp + cyc*29 + dAcc) % modVal
}

func benchCyclic() int64 {
	g := newGraph(800, true)
	s := int64(2_468_135)
	for c := 0; c < 25; c++ {
		lo := clusterStart(c)
		sz := 20 + c
		for j := 0; j < sz; j++ {
			u := lo + j
			v := lo + ((j + 1) % sz)
			s = nextLcg(s)
			g.addEdge(u, v, 1+(s%50))
		}
		span := sz - 2
		for j := 0; j < sz; j++ {
			u := lo + j
			s = nextLcg(s)
			off1 := 2 + int(s%int64(span))
			v1 := lo + ((j + off1) % sz)
			s = nextLcg(s)
			g.addEdge(u, v1, 1+(s%50))
			s = nextLcg(s)
			off2 := 2 + int(s%int64(span))
			if off2 != off1 {
				v2 := lo + ((j + off2) % sz)
				s = nextLcg(s)
				g.addEdge(u, v2, 1+(s%50))
			}
		}
	}
	for c := 0; c < 24; c++ {
		lo := clusterStart(c)
		sz1 := 20 + c
		for b := 0; b < 6; b++ {
			s = nextLcg(s)
			u := lo + int(s%int64(sz1))
			s = nextLcg(s)
			c2 := c + 1 + int(s%int64(24-c))
			sz2 := 20 + c2
			s = nextLcg(s)
			v := clusterStart(c2) + int(s%int64(sz2))
			if g.hasEdge(u, v) {
				continue
			}
			s = nextLcg(s)
			g.addEdge(u, v, 1+(s%50))
		}
	}
	g.addEdge(clusterStart(6), clusterStart(3), 17)
	g.addEdge(clusterStart(18), clusterStart(14), 23)
	nc := int64(g.nodeCount())
	ec := int64(g.edgeCount())
	_, topoOk := g.topoSort()
	var cyc, topoErr int64
	if !topoOk {
		cyc = 1
		topoErr = 1
	}
	bfsFp := setFingerprint(g.bfs(0))
	dfsFp := setFingerprint(g.dfs(0))
	dist, _ := g.dijkstra(0, -1)
	dAll := hashDists(dist, 800)
	var dPairs int64
	for p := 0; p < 24; p++ {
		src := clusterStart(p)
		dst := clusterStart((p + 5) % 25)
		dp, path := g.dijkstra(src, dst)
		var stepVal int64 = 1
		if path != nil {
			endsOk := len(path) >= 1 && path[0] == src && path[len(path)-1] == dst
			var wSum int64
			edgesOk := true
			for i := 0; i+1 < len(path); i++ {
				w, ok := g.edgeWeight(path[i], path[i+1])
				if !ok {
					edgesOk = false
					break
				}
				wSum += w
			}
			var valid int64
			if endsOk && edgesOk && wSum == dp[dst] {
				valid = 1
			}
			stepVal = dp[dst]*7 + valid
		}
		dPairs = (dPairs*131 + stepVal) % modVal
	}
	comps := g.kosarajuScc()
	fps := make([]int64, len(comps))
	for i, comp := range comps {
		fps[i] = setFingerprint(comp)
	}
	slices.Sort(fps)
	var fpHash int64
	for _, fp := range fps {
		fpHash = (fpHash*131 + fp + 17) % modVal
	}
	sccHash := (int64(len(comps))*1_000_003 + fpHash) % modVal
	return (nc*1_000_003 + ec*131 + cyc*7 + topoErr*13 + bfsFp + dfsFp + dAll + dPairs + sccHash) % modVal
}

func benchUndir() int64 {
	g := newGraph(400, false)
	s := int64(9_753_123)
	for i := 0; i < 400; i++ {
		s = nextLcg(s)
		g.addEdge(i, (i+1)%400, 1+(s%40))
	}
	added := 0
	for added < 600 {
		s = nextLcg(s)
		a := int(s % 400)
		s = nextLcg(s)
		b := int(s % 400)
		if a == b || g.hasEdge(a, b) {
			continue
		}
		s = nextLcg(s)
		g.addEdge(a, b, 1+(s%40))
		added++
	}
	nc := int64(g.nodeCount())
	ec := int64(g.edgeCount())
	bfsFp := setFingerprint(g.bfs(0))
	dfsFp := setFingerprint(g.dfs(0))
	dist, _ := g.dijkstra(0, -1)
	dAll := hashDists(dist, 400)
	return (nc*1_000_003 + ec*131 + bfsFp + dfsFp + dAll) % modVal
}

func strHash(s string) int64 {
	var acc int64
	for i := 0; i < len(s); i++ {
		acc = (acc*131 + int64(s[i])) % modVal
	}
	return acc
}

// Idiomatic left-leaning Red-Black Tree (Go stdlib has no ordered tree map).
type rbtNode struct {
	key         int64
	val         int64
	red         bool
	left, right *rbtNode
}

type rbTree struct {
	root *rbtNode
	size int64
}

func isRed(h *rbtNode) bool { return h != nil && h.red }

func rotateLeft(h *rbtNode) *rbtNode {
	x := h.right
	h.right = x.left
	x.left = h
	x.red = h.red
	h.red = true
	return x
}

func rotateRight(h *rbtNode) *rbtNode {
	x := h.left
	h.left = x.right
	x.right = h
	x.red = h.red
	h.red = true
	return x
}

func flipColors(h *rbtNode) {
	h.red = !h.red
	if h.left != nil {
		h.left.red = !h.left.red
	}
	if h.right != nil {
		h.right.red = !h.right.red
	}
}

func (t *rbTree) insert(k, v int64) {
	var added bool
	t.root, added = rbtPut(t.root, k, v)
	t.root.red = false
	if added {
		t.size++
	}
}

func rbtPut(h *rbtNode, k, v int64) (*rbtNode, bool) {
	if h == nil {
		return &rbtNode{key: k, val: v, red: true}, true
	}
	var added bool
	if k < h.key {
		h.left, added = rbtPut(h.left, k, v)
	} else if k > h.key {
		h.right, added = rbtPut(h.right, k, v)
	} else {
		h.val = v
		return h, false
	}
	if isRed(h.right) && !isRed(h.left) {
		h = rotateLeft(h)
	}
	if isRed(h.left) && isRed(h.left.left) {
		h = rotateRight(h)
	}
	if isRed(h.left) && isRed(h.right) {
		flipColors(h)
	}
	return h, added
}

func (t *rbTree) get(k int64) (int64, bool) {
	for cur := t.root; cur != nil; {
		if k < cur.key {
			cur = cur.left
		} else if k > cur.key {
			cur = cur.right
		} else {
			return cur.val, true
		}
	}
	return 0, false
}

func moveRedLeft(h *rbtNode) *rbtNode {
	flipColors(h)
	if h.right != nil && isRed(h.right.left) {
		h.right = rotateRight(h.right)
		h = rotateLeft(h)
		flipColors(h)
	}
	return h
}

func moveRedRight(h *rbtNode) *rbtNode {
	flipColors(h)
	if h.left != nil && isRed(h.left.left) {
		h = rotateRight(h)
		flipColors(h)
	}
	return h
}

func balance(h *rbtNode) *rbtNode {
	if isRed(h.right) {
		h = rotateLeft(h)
	}
	if isRed(h.left) && isRed(h.left.left) {
		h = rotateRight(h)
	}
	if isRed(h.left) && isRed(h.right) {
		flipColors(h)
	}
	return h
}

func rbtMinNode(h *rbtNode) *rbtNode {
	for h.left != nil {
		h = h.left
	}
	return h
}

func rbtDeleteMin(h *rbtNode) *rbtNode {
	if h.left == nil {
		return nil
	}
	if !isRed(h.left) && !isRed(h.left.left) {
		h = moveRedLeft(h)
	}
	h.left = rbtDeleteMin(h.left)
	return balance(h)
}

func rbtDelete(h *rbtNode, k int64) *rbtNode {
	if k < h.key {
		if !isRed(h.left) && !isRed(h.left.left) {
			h = moveRedLeft(h)
		}
		h.left = rbtDelete(h.left, k)
	} else {
		if isRed(h.left) {
			h = rotateRight(h)
		}
		if k == h.key && h.right == nil {
			return nil
		}
		if !isRed(h.right) && !isRed(h.right.left) {
			h = moveRedRight(h)
		}
		if k == h.key {
			x := rbtMinNode(h.right)
			h.key = x.key
			h.val = x.val
			h.right = rbtDeleteMin(h.right)
		} else {
			h.right = rbtDelete(h.right, k)
		}
	}
	return balance(h)
}

func (t *rbTree) remove(k int64) {
	if _, ok := t.get(k); !ok {
		return
	}
	if !isRed(t.root.left) && !isRed(t.root.right) {
		t.root.red = true
	}
	t.root = rbtDelete(t.root, k)
	t.size--
	if t.root != nil {
		t.root.red = false
	}
}

func (t *rbTree) minPair() (int64, int64, bool) {
	if t.root == nil {
		return 0, 0, false
	}
	x := rbtMinNode(t.root)
	return x.key, x.val, true
}

func (t *rbTree) maxPair() (int64, int64, bool) {
	if t.root == nil {
		return 0, 0, false
	}
	x := t.root
	for x.right != nil {
		x = x.right
	}
	return x.key, x.val, true
}

func rbtRangeWalk(h *rbtNode, lo, hi int64, cnt, acc *int64) {
	if h == nil {
		return
	}
	if h.key > lo {
		rbtRangeWalk(h.left, lo, hi, cnt, acc)
	}
	if h.key >= lo && h.key <= hi {
		*cnt++
		*acc = (*acc*131 + h.key*7 + h.val + 1) % modVal
	}
	if h.key < hi {
		rbtRangeWalk(h.right, lo, hi, cnt, acc)
	}
}

type kvPair struct{ k, v int64 }

func rbtEntriesWalk(h *rbtNode, out *[]kvPair) {
	if h == nil {
		return
	}
	rbtEntriesWalk(h.left, out)
	*out = append(*out, kvPair{k: h.key, v: h.val})
	rbtEntriesWalk(h.right, out)
}

func benchRbtree() int64 {
	var t rbTree
	s := int64(3_141_592)
	for i := int64(0); i < 2000; i++ {
		s = nextLcg(s)
		k := s % 3000
		v := (i*17 + k) % 1_000_003
		t.insert(k, v)
	}
	var hits, hitAcc int64
	for q := 0; q < 1000; q++ {
		s = nextLcg(s)
		k := s % 3500
		if v, ok := t.get(k); ok {
			hits++
			hitAcc = (hitAcc*131 + v + 2) % modVal
		} else {
			hitAcc = (hitAcc*131 + 1) % modVal
		}
	}
	var min1, max1 int64
	if k, v, ok := t.minPair(); ok {
		min1 = k*17 + v
	}
	if k, v, ok := t.maxPair(); ok {
		max1 = k*17 + v
	}
	var r1Cnt, r1Acc int64
	rbtRangeWalk(t.root, 500, 1500, &r1Cnt, &r1Acc)
	range1 := (r1Cnt*1_000_003 + r1Acc) % modVal
	for d := 0; d < 800; d++ {
		s = nextLcg(s)
		t.remove(s % 3000)
	}
	sz := t.size
	var min2, max2 int64
	if k, v, ok := t.minPair(); ok {
		min2 = k*17 + v
	}
	if k, v, ok := t.maxPair(); ok {
		max2 = k*17 + v
	}
	var r2Cnt, r2Acc int64
	rbtRangeWalk(t.root, 1000, 2200, &r2Cnt, &r2Acc)
	range2 := (r2Cnt*1_000_003 + r2Acc) % modVal
	entries := make([]kvPair, 0, sz)
	rbtEntriesWalk(t.root, &entries)
	var eAcc int64
	keys := make([]int64, len(entries))
	vals := make([]int64, len(entries))
	for i, e := range entries {
		eAcc = (eAcc*131 + e.k*13 + e.v + 3) % modVal
		keys[i] = e.k
		vals[i] = e.v
	}
	kLen := int64(len(keys))
	var vSum int64
	for _, v := range vals {
		vSum = (vSum + v) % modVal
	}
	return (sz*1_000_003 + hits*131 + hitAcc + min1*3 + max1*5 + range1 + min2*7 + max2*11 + range2 + eAcc + kLen*19 + vSum + 29) % modVal
}

type trieNode struct {
	hasVal   bool
	val      int64
	children map[byte]*trieNode
}

type trieKV struct {
	k string
	v int64
}

func newTrieNode() *trieNode {
	return &trieNode{children: make(map[byte]*trieNode)}
}

func (n *trieNode) insert(key string, val int64) {
	cur := n
	for i := 0; i < len(key); i++ {
		b := key[i]
		ch, ok := cur.children[b]
		if !ok {
			ch = newTrieNode()
			cur.children[b] = ch
		}
		cur = ch
	}
	cur.hasVal = true
	cur.val = val
}

func (n *trieNode) find(key string) *trieNode {
	cur := n
	for i := 0; i < len(key); i++ {
		ch, ok := cur.children[key[i]]
		if !ok {
			return nil
		}
		cur = ch
	}
	return cur
}

func (n *trieNode) get(key string) (int64, bool) {
	hit := n.find(key)
	if hit == nil || !hit.hasVal {
		return 0, false
	}
	return hit.val, true
}

func (n *trieNode) hasPrefix(prefix string) bool {
	return n.find(prefix) != nil
}

func (n *trieNode) remove(key string, idx int) bool {
	if idx >= len(key) {
		n.hasVal = false
		n.val = 0
	} else {
		b := key[idx]
		if ch, ok := n.children[b]; ok {
			if ch.remove(key, idx+1) {
				delete(n.children, b)
			}
		}
	}
	return !n.hasVal && len(n.children) == 0
}

func (n *trieNode) collect(buf []byte, limit int, out *[]trieKV) {
	if limit >= 0 && len(*out) >= limit {
		return
	}
	if n.hasVal {
		*out = append(*out, trieKV{k: string(buf), v: n.val})
	}
	if len(n.children) == 0 {
		return
	}
	bs := make([]byte, 0, len(n.children))
	for b := range n.children {
		bs = append(bs, b)
	}
	slices.Sort(bs)
	for _, b := range bs {
		if limit >= 0 && len(*out) >= limit {
			return
		}
		buf = append(buf, b)
		n.children[b].collect(buf, limit, out)
		buf = buf[:len(buf)-1]
	}
}

func (n *trieNode) autocomplete(prefix string, limit int) []trieKV {
	if limit == 0 {
		return nil
	}
	hit := n.find(prefix)
	if hit == nil {
		return nil
	}
	out := make([]trieKV, 0)
	buf := []byte(prefix)
	hit.collect(buf, limit, &out)
	return out
}

func (n *trieNode) size() int64 {
	var cnt int64
	if n.hasVal {
		cnt = 1
	}
	for _, ch := range n.children {
		cnt += ch.size()
	}
	return cnt
}

func benchTrie() int64 {
	ns := []string{"api", "app", "auth", "cfg", "db", "net", "svc", "sys"}
	mids := []string{"alpha", "beta", "cache", "core", "data", "edge", "http", "index", "node", "query", "route", "store"}
	t := newTrieNode()
	for j := 0; j < 8; j++ {
		t.insert(ns[j]+":"+mids[j], int64(j*101+5))
	}
	s := int64(7_654_321)
	keys := make([]string, 1200)
	for i := int64(0); i < 1200; i++ {
		s = nextLcg(s)
		nsIdx := s % 8
		s = nextLcg(s)
		midIdx := s % 12
		s = nextLcg(s)
		c1 := byte(97 + (s % 8))
		s = nextLcg(s)
		c2 := byte(97 + (s % 8))
		s = nextLcg(s)
		num := s % 50
		k := fmt.Sprintf("%s:%s:%c%c%d", ns[nsIdx], mids[midIdx], c1, c2, num)
		v := (i*31 + 7) % 1_000_003
		t.insert(k, v)
		keys[i] = k
	}
	var lookupHits, lookupAcc int64
	for i := 0; i < 400; i++ {
		var k string
		if i%2 == 0 {
			k = keys[i*3]
		} else {
			k = fmt.Sprintf("zzz:none:%d", i)
		}
		if v, ok := t.get(k); ok {
			lookupHits++
			lookupAcc = (lookupAcc*131 + v + 2) % modVal
		} else {
			lookupAcc = (lookupAcc*131 + 1) % modVal
		}
	}
	var prefHits int64
	for i := 0; i < 200; i++ {
		var p string
		switch i % 3 {
		case 0:
			p = ns[i%8] + ":" + mids[i%12]
		case 1:
			p = ns[i%8] + ":"
		default:
			p = fmt.Sprintf("nope:%d", i)
		}
		if t.hasPrefix(p) {
			prefHits++
		}
	}
	var acCnt, acAcc int64
	for p := 0; p < 24; p++ {
		prefix := ns[p%8] + ":" + mids[p%12]
		for _, kv := range t.autocomplete(prefix, -1) {
			acCnt++
			acAcc = (acAcc*131 + strHash(kv.k) + kv.v + 1) % modVal
		}
	}
	var limCnt, limAcc int64
	for p := 0; p < 24; p++ {
		var prefix string
		if p%2 == 0 {
			prefix = ns[p%8] + ":"
		} else {
			prefix = ns[p%8] + ":" + mids[(p*5)%12]
		}
		for _, kv := range t.autocomplete(prefix, 10) {
			limCnt++
			limAcc = (limAcc*131 + strHash(kv.k) + kv.v + 1) % modVal
		}
	}
	var kpCnt, kpAcc int64
	for p := 0; p < 24; p++ {
		prefix := ns[p%8] + ":" + mids[p%12]
		for _, kv := range t.autocomplete(prefix, -1) {
			kpCnt++
			kpAcc = (kpAcc*131 + strHash(kv.k) + 1) % modVal
		}
	}
	sz1 := t.size()
	for r := 0; r < 300; r++ {
		t.remove(keys[r*4], 0)
	}
	for _, j := range []int{0, 2, 4, 6} {
		t.remove(ns[j]+":"+mids[j], 0)
	}
	sz2 := t.size()
	var postAcCnt, postAcAcc, postKpAcc, postPrefHits int64
	for p := 0; p < 12; p++ {
		prefix := ns[p%8] + ":" + mids[p%12]
		for _, kv := range t.autocomplete(prefix, 8) {
			postAcCnt++
			postAcAcc = (postAcAcc*131 + strHash(kv.k) + kv.v + 1) % modVal
		}
		for _, kv := range t.autocomplete(prefix, -1) {
			postKpAcc = (postKpAcc*131 + strHash(kv.k) + 1) % modVal
		}
		if t.hasPrefix(prefix) {
			postPrefHits++
		}
	}
	return (sz1*1_000_003 + sz2*997 + lookupHits*131 + lookupAcc + prefHits*17 + acCnt*23 + acAcc + limCnt*29 + limAcc + kpCnt*31 + kpAcc + postAcCnt*37 + postAcAcc + postKpAcc + postPrefHits*41) % modVal
}

func main() {
	c1 := benchDag()
	c2 := benchCyclic()
	c3 := benchUndir()
	c4 := benchRbtree()
	c5 := benchTrie()
	total := (c1 + c2 + c3 + c4 + c5) % modVal
	fmt.Printf("graph_algo=%d\n", total)
}
