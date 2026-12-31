package main

import (
	"fmt"
	"math"
	"slices"
)

const modVal int64 = 1_000_000_000_039

func nextLcg(s int64) int64 {
	return (s * 48_271) % 2_147_483_647
}

func mixMod(acc, v int64) int64 {
	vm := v % modVal
	if vm < 0 {
		vm += modVal
	}
	return (acc*131 + vm) % modVal
}

func qScale(x, scale float64) int64 {
	scaled := x * scale
	if scaled >= 0 {
		return int64(scaled + 0.5)
	}
	return int64(scaled - 0.5)
}

type vec2i struct{ x, y int64 }
type vec2f struct{ x, y float64 }
type vec3f struct{ x, y, z float64 }
type vec4f struct{ x, y, z, w float64 }

func benchSpatial() int64 {
	s := int64(1_122_334)
	var acc int64
	for i := 0; i < 4000; i++ {
		s = nextLcg(s)
		maxMag := 1 + (s % 63)
		s = nextLcg(s)
		mayMag := 1 + (s % 63)
		s = nextLcg(s)
		mazMag := 1 + (s % 63)
		s = nextLcg(s)
		mawMag := 1 + (s % 63)
		s = nextLcg(s)
		mbxMag := 1 + (s % 63)
		s = nextLcg(s)
		mbyMag := 1 + (s % 63)
		s = nextLcg(s)
		mbzMag := 1 + (s % 63)
		s = nextLcg(s)
		mbwMag := 1 + (s % 63)

		i2a := vec2i{maxMag, mayMag}
		i2b := vec2i{-mbxMag, -mbyMag}
		i2s := vec2i{i2a.x + i2b.x, i2a.y + i2b.y}
		i2d := vec2i{i2a.x - i2b.x, i2a.y - i2b.y}
		i2m := vec2i{i2a.x * i2b.x, i2a.y * i2b.y}
		i2sc := vec2i{i2s.x * 3, i2s.y * 3}
		i2n := vec2i{-i2d.x, -i2d.y}
		i2Score := (i2m.x*i2sc.x + i2m.y*i2sc.y) + (i2n.x*i2n.x + i2n.y*i2n.y) + (i2d.x*i2d.x + i2d.y*i2d.y) + (2*i2s.x + 2*i2s.y)

		ax, ay, az, aw := float64(maxMag)*0.25, float64(mayMag)*0.25, float64(mazMag)*0.25, float64(mawMag)*0.25
		bx, by, bz, bw := float64(-mbxMag)*0.25, float64(-mbyMag)*0.25, float64(-mbzMag)*0.25, float64(-mbwMag)*0.25

		u2 := vec2f{ax, ay}
		v2 := vec2f{bx, by}
		a2 := vec2f{u2.x + v2.x, u2.y + v2.y}
		d2 := vec2f{u2.x - v2.x, u2.y - v2.y}
		m2 := vec2f{u2.x * v2.x, u2.y * v2.y}
		sc2 := vec2f{a2.x * 0.5, a2.y * 0.5}
		n2 := vec2f{-m2.x + 1.25, -m2.y + 1.25}
		dot2 := u2.x*v2.x + u2.y*v2.y
		lsq2 := d2.x*d2.x + d2.y*d2.y
		len2 := math.Sqrt(lsq2)
		invU2 := 1.0 / math.Sqrt(u2.x*u2.x+u2.y*u2.y)
		norm2 := vec2f{u2.x * invU2, u2.y * invU2}
		lrp2 := vec2f{u2.x + (v2.x-u2.x)*0.25, u2.y + (v2.y-u2.y)*0.25}
		f2Score := qScale(dot2+lsq2+lsq2+len2+norm2.x+norm2.y+len2+lrp2.x+lrp2.y+(sc2.x*n2.x+sc2.y*n2.y), 10000.0)

		u3 := vec3f{ax, ay, az}
		v3 := vec3f{bx, by, bz}
		a3 := vec3f{u3.x + v3.x, u3.y + v3.y, u3.z + v3.z}
		d3 := vec3f{u3.x - v3.x, u3.y - v3.y, u3.z - v3.z}
		m3 := vec3f{u3.x * v3.x, u3.y * v3.y, u3.z * v3.z}
		sc3 := vec3f{a3.x * 0.5, a3.y * 0.5, a3.z * 0.5}
		n3 := vec3f{-m3.x + 1.25, -m3.y + 1.25, -m3.z + 1.25}
		cr3 := vec3f{u3.y*v3.z - u3.z*v3.y, u3.z*v3.x - u3.x*v3.z, u3.x*v3.y - u3.y*v3.x}
		dot3 := (u3.x*v3.x + u3.y*v3.y) + u3.z*v3.z
		lsq3 := (d3.x*d3.x + d3.y*d3.y) + d3.z*d3.z
		len3 := math.Sqrt(lsq3)
		invV3 := 1.0 / math.Sqrt((v3.x*v3.x+v3.y*v3.y)+v3.z*v3.z)
		norm3 := vec3f{v3.x * invV3, v3.y * invV3, v3.z * invV3}
		lrp3 := vec3f{u3.x + (v3.x-u3.x)*0.25, u3.y + (v3.y-u3.y)*0.25, u3.z + (v3.z-u3.z)*0.25}
		f3Score := qScale(dot3+cr3.x+cr3.y+cr3.z+lsq3+lsq3+len3+norm3.x+norm3.y+norm3.z+len3+lrp3.x+lrp3.y+lrp3.z+((sc3.x*n3.x+sc3.y*n3.y)+sc3.z*n3.z), 10000.0)

		u4 := vec4f{ax, ay, az, aw}
		v4 := vec4f{bx, by, bz, bw}
		a4 := vec4f{u4.x + v4.x, u4.y + v4.y, u4.z + v4.z, u4.w + v4.w}
		d4 := vec4f{u4.x - v4.x, u4.y - v4.y, u4.z - v4.z, u4.w - v4.w}
		m4 := vec4f{u4.x * v4.x, u4.y * v4.y, u4.z * v4.z, u4.w * v4.w}
		sc4 := vec4f{a4.x * 0.5, a4.y * 0.5, a4.z * 0.5, a4.w * 0.5}
		n4 := vec4f{-m4.x + 1.25, -m4.y + 1.25, -m4.z + 1.25, -m4.w + 1.25}
		dot4 := (u4.x*v4.x + u4.y*v4.y) + (u4.z*v4.z + u4.w*v4.w)
		lsq4 := (d4.x*d4.x + d4.y*d4.y) + (d4.z*d4.z + d4.w*d4.w)
		len4 := math.Sqrt(lsq4)
		invD4 := 1.0 / len4
		norm4 := vec4f{d4.x * invD4, d4.y * invD4, d4.z * invD4, d4.w * invD4}
		lrp4 := vec4f{u4.x + (v4.x-u4.x)*0.25, u4.y + (v4.y-u4.y)*0.25, u4.z + (v4.z-u4.z)*0.25, u4.w + (v4.w-u4.w)*0.25}
		f4Score := qScale(dot4+lsq4+lsq4+len4+norm4.x+norm4.y+norm4.z+norm4.w+len4+lrp4.x+lrp4.y+lrp4.z+lrp4.w+((sc4.x*n4.x+sc4.y*n4.y)+(sc4.z*n4.z+sc4.w*n4.w)), 10000.0)

		acc = mixMod(acc, i2Score)
		acc = mixMod(acc, f2Score)
		acc = mixMod(acc, f3Score)
		acc = mixMod(acc, f4Score)
	}
	return acc
}

func genSample(n int, s, modBase, offset int64, scale float64) ([]float64, int64) {
	out := make([]float64, n)
	for i := 0; i < n; i++ {
		s = nextLcg(s)
		out[i] = float64((s%modBase)+offset) * scale
	}
	return out, s
}

func sortedCopy(xs []float64) []float64 {
	v := slices.Clone(xs)
	slices.Sort(v)
	return v
}

func quantileSorted(sorted []float64, q float64) float64 {
	n := len(sorted)
	if n == 1 {
		return sorted[0]
	}
	pos := q * float64(n-1)
	lo := int(math.Floor(pos))
	hi := min(lo+1, n-1)
	return sorted[lo] + (pos-float64(lo))*(sorted[hi]-sorted[lo])
}

func median(xs []float64) float64 { return quantileSorted(sortedCopy(xs), 0.5) }

func mad(xs []float64) float64 {
	m := median(xs)
	devs := make([]float64, len(xs))
	for i, x := range xs {
		devs[i] = math.Abs(x - m)
	}
	return median(devs)
}

func pooledMad(xs, ys []float64) float64 {
	n1, n2 := float64(len(xs)), float64(len(ys))
	return (n1*mad(xs) + n2*mad(ys)) / (n1 + n2)
}

func hodgesLehmann(xs, ys []float64) float64 {
	if len(xs)*len(ys) > 400 {
		return median(ys) - median(xs)
	}
	diffs := make([]float64, 0, len(xs)*len(ys))
	for _, x := range xs {
		for _, y := range ys {
			diffs = append(diffs, y-x)
		}
	}
	return quantileSorted(sortedCopy(diffs), 0.5)
}

func normalCdf(x float64) float64 {
	raw := 0.5 * math.Erfc((-x)/math.Sqrt2)
	if raw < 0 {
		return 0
	}
	if raw > 1 {
		return 1
	}
	return raw
}

type mwuResult struct {
	u1, u2, uMin, pValue, zScore float64
	usedExact, hasTies           bool
}

func exactMwuP(twoRanks []int, kTarget, rObsTwice int) float64 {
	nTotal := len(twoRanks)
	maxS := kTarget * (2 * nTotal)
	stride := maxS + 1
	dp := make([]int64, (kTarget+1)*stride)
	dp[0] = 1
	for i, v := range twoRanks {
		kTop := min(i+1, kTarget)
		for k := kTop; k >= 1; k-- {
			for s := maxS; s >= v; s-- {
				prev := dp[(k-1)*stride+(s-v)]
				if prev > 0 {
					dp[k*stride+s] += prev
				}
			}
		}
	}
	center := kTarget * (nTotal + 1)
	dist := rObsTwice - center
	if dist < 0 {
		dist = -dist
	}
	offset := kTarget * stride
	var tot, ext int64
	for s := 0; s <= maxS; s++ {
		cnt := dp[offset+s]
		tot += cnt
		d := s - center
		if d < 0 {
			d = -d
		}
		if d >= dist {
			ext += cnt
		}
	}
	if tot <= 0 {
		return 1.0
	}
	return min(float64(ext)/float64(tot), 1.0)
}

func mannWhitneyU(xs, ys []float64, allowExact bool) mwuResult {
	n1, n2 := len(xs), len(ys)
	targetGroup, kTarget := 1, n1
	if n1 > n2 {
		targetGroup, kTarget = 2, n2
	}
	type pair struct {
		v float64
		g int
	}
	combined := make([]pair, 0, n1+n2)
	for _, x := range xs {
		combined = append(combined, pair{x, 1})
	}
	for _, y := range ys {
		combined = append(combined, pair{y, 2})
	}
	slices.SortStableFunc(combined, func(a, b pair) int {
		if a.v < b.v {
			return -1
		}
		if a.v > b.v {
			return 1
		}
		return 0
	})
	twoRanks := make([]int, 0, n1+n2)
	rTargetTwice := 0
	var tieSum int64
	hasTies := false
	for i := 0; i < len(combined); {
		j := i + 1
		for j < len(combined) && combined[j].v == combined[i].v {
			j++
		}
		t := j - i
		rankTwice := 2*i + t + 1
		if t > 1 {
			hasTies = true
			tf := int64(t)
			tieSum += tf * (tf*tf - 1)
		}
		for k := i; k < j; k++ {
			twoRanks = append(twoRanks, rankTwice)
			if combined[k].g == targetGroup {
				rTargetTwice += rankTwice
			}
		}
		i = j
	}
	prod := float64(n1) * float64(n2)
	uTarget := float64(rTargetTwice-kTarget*(kTarget+1)) * 0.5
	u1 := uTarget
	if targetGroup != 1 {
		u1 = prod - uTarget
	}
	u2 := prod - u1
	uMin := min(u1, u2)
	nTotal := n1 + n2
	nf := float64(nTotal)
	denomTie := nf * (nf - 1.0)
	varVal := 0.0
	if denomTie > 0 {
		varVal = (prod / 12.0) * ((nf + 1.0) - float64(tieSum)/denomTie)
	}
	z := 0.0
	if varVal > 0 {
		diff := math.Abs(u1 - prod*0.5)
		adj := 0.0
		if diff > 0.5 {
			adj = diff - 0.5
		}
		z = adj / math.Sqrt(varVal)
	}
	useExact := allowExact && nTotal <= 20
	pVal := 1.0
	if useExact {
		pVal = exactMwuP(twoRanks, kTarget, rTargetTwice)
	} else if varVal > 0 {
		pVal = min(math.Erfc(z/math.Sqrt2), 1.0)
	}
	return mwuResult{u1: u1, u2: u2, uMin: uMin, pValue: pVal, zScore: z, usedExact: useExact, hasTies: hasTies}
}

func mixMwu(acc int64, r mwuResult) int64 {
	acc = mixMod(acc, qScale(r.u1, 10000.0))
	acc = mixMod(acc, qScale(r.u2, 10000.0))
	acc = mixMod(acc, qScale(r.uMin, 10000.0))
	acc = mixMod(acc, qScale(r.zScore, 10000.0))
	acc = mixMod(acc, qScale(r.pValue, 1000.0))
	if r.usedExact {
		acc = mixMod(acc, 1)
	} else {
		acc = mixMod(acc, 0)
	}
	if r.hasTies {
		return mixMod(acc, 1)
	}
	return mixMod(acc, 0)
}

func benchStatsInfer() int64 {
	var acc int64
	s := int64(2_233_445)
	for r := 0; r < 20; r++ {
		xs, s1 := genSample(128, s, 200, -50, 0.25)
		ys, s2 := genSample(128, s1, 200, -30, 0.25)
		s = s2
		sorted := sortedCopy(xs)
		acc = mixMod(acc, qScale(sorted[0], 10000.0))
		acc = mixMod(acc, qScale(sorted[64], 10000.0))
		acc = mixMod(acc, qScale(sorted[127], 10000.0))
		for _, q := range []float64{0.1, 0.25, 0.5, 0.75, 0.9, 0.95} {
			acc = mixMod(acc, qScale(quantileSorted(sorted, q), 10000.0))
		}
		acc = mixMod(acc, qScale(quantileSorted(sorted, 0.5), 10000.0))
		acc = mixMod(acc, qScale(quantileSorted(sorted, 0.75)-quantileSorted(sorted, 0.25), 10000.0))
		acc = mixMod(acc, qScale(mad(xs), 10000.0))
		acc = mixMod(acc, qScale(pooledMad(xs, ys), 10000.0))
	}
	sHl := int64(3_344_556)
	for r := 0; r < 20; r++ {
		xs, s1 := genSample(20, sHl, 100, -20, 0.25)
		ys, s2 := genSample(20, s1, 100, -10, 0.25)
		sHl = s2
		acc = mixMod(acc, qScale(hodgesLehmann(xs, ys), 10000.0))
	}
	sBig := int64(4_455_667)
	for r := 0; r < 10; r++ {
		xs, s1 := genSample(256, sBig, 200, -40, 0.25)
		ys, s2 := genSample(256, s1, 200, -25, 0.25)
		sBig = s2
		acc = mixMod(acc, qScale(hodgesLehmann(xs, ys), 10000.0))
	}
	for i := 0; i < 200; i++ {
		z := -3.0 + float64(i)*0.031
		acc = mixMod(acc, qScale(math.Erfc(z), 1000.0))
		acc = mixMod(acc, qScale(normalCdf(z), 1000.0))
	}
	sMe := int64(5_566_778)
	for r := int64(0); r < 20; r++ {
		xs, s1 := genSample(10, sMe, 8, 0, 1.0)
		ys, s2 := genSample(10, s1, 8, r%4, 1.0)
		sMe = s2
		acc = mixMwu(acc, mannWhitneyU(xs, ys, true))
	}
	sMn := int64(6_677_889)
	for r := int64(0); r < 20; r++ {
		xs, s1 := genSample(160, sMn, 25, 0, 1.0)
		ys, s2 := genSample(160, s1, 25, (r%5)-2, 1.0)
		sMn = s2
		acc = mixMwu(acc, mannWhitneyU(xs, ys, false))
	}
	return acc
}

func kahanSum(xs []float64) float64 {
	total, comp := 0.0, 0.0
	for _, x := range xs {
		y := x - comp
		t := total + y
		comp = (t - total) - y
		total = t
	}
	return total
}

func kahanSqDiff(xs []float64, mean float64) float64 {
	total, comp := 0.0, 0.0
	for _, x := range xs {
		d := x - mean
		y := d*d - comp
		t := total + y
		comp = (t - total) - y
		total = t
	}
	return total
}

func benchStatsDesc() int64 {
	s := int64(7_788_990)
	var acc int64
	ints := make([]int64, 256)
	fs := make([]float64, 256)
	ifs := make([]float64, 256)
	for w := 0; w < 64; w++ {
		for k := 0; k < 256; k++ {
			s = nextLcg(s)
			iv := (s % 401) - 200
			ints[k] = iv
			fs[k] = float64(iv) * 0.25
			ifs[k] = float64(iv)
		}
		n := float64(len(fs))
		fsum := kahanSum(fs)
		fmean := fsum / n
		fsq := kahanSqDiff(fs, fmean)
		fvar := fsq / n
		fsvar := fsq / (n - 1.0)
		fstd := math.Sqrt(fvar)
		fmin, fmax := fs[0], fs[0]
		for _, x := range fs[1:] {
			if x < fmin {
				fmin = x
			}
			if x > fmax {
				fmax = x
			}
		}
		var isum int64
		for _, iv := range ints {
			isum += iv
		}
		imean := kahanSum(ifs) / n
		isq := kahanSqDiff(ifs, imean)
		ivar := isq / n
		isvar := isq / (n - 1.0)
		acc = mixMod(acc, qScale(fsum, 10000.0))
		acc = mixMod(acc, qScale(fmean, 10000.0))
		acc = mixMod(acc, qScale(fvar, 10000.0))
		acc = mixMod(acc, qScale(fsvar, 10000.0))
		acc = mixMod(acc, qScale(fstd, 10000.0))
		acc = mixMod(acc, qScale(fmin, 10000.0))
		acc = mixMod(acc, qScale(fmax, 10000.0))
		acc = mixMod(acc, isum)
		acc = mixMod(acc, qScale(imean, 10000.0))
		acc = mixMod(acc, qScale(ivar, 10000.0))
		acc = mixMod(acc, qScale(isvar, 10000.0))
	}
	return acc
}

func main() {
	c1 := benchSpatial()
	c2 := benchStatsInfer()
	c3 := benchStatsDesc()
	fmt.Printf("math_stats_spatial=%d\n", (c1+c2+c3)%modVal)
}
