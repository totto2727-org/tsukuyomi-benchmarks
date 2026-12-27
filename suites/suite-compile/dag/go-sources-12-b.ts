import { MODULUS_TEXT } from './dag-spec.ts'

export const goP04Graph = `package p04_graph

import (
	"dag_bench/p00_base"
	"dag_bench/p01_math"
	"dag_bench/p02_types"
)

type VisitKind int

const (
	VisitUnseen VisitKind = iota
	VisitOpen
	VisitClosed
)

type VisitState struct {
	Kind VisitKind
	Val  int64
}

type Edge struct {
	IsSkip bool
	S      int64
	D      int64
	W      int64
}

func EdgeCost(e Edge) int64 {
	if !e.IsSkip {
		return p01_math.WeightedStep(p00_base.Mix2(e.S, e.D), e.W)
	}
	scalar := p02_types.NodeShape{Kind: p02_types.ShapeScalar, A: e.D}
	return p00_base.AddMod(p00_base.MulSmall(e.S, 19), p02_types.ShapeScore(scalar))
}

func relax(st VisitState, e Edge) VisitState {
	c := EdgeCost(e)
	switch st.Kind {
	case VisitUnseen:
		return VisitState{Kind: VisitOpen, Val: c}
	case VisitOpen:
		if c < st.Val {
			return VisitState{Kind: VisitOpen, Val: c}
		}
		return VisitState{Kind: VisitClosed, Val: p00_base.AddMod(st.Val, p00_base.Norm(c)%977)}
	default:
		return VisitState{Kind: VisitClosed, Val: p00_base.Mix2(st.Val, c)}
	}
}

func stateValue(st VisitState) int64 {
	switch st.Kind {
	case VisitUnseen:
		return 0
	case VisitOpen:
		return p00_base.AddMod(st.Val, 13)
	default:
		return p00_base.AddMod(p00_base.MulSmall(st.Val, 3), 29)
	}
}

func makeEdge(idx int64, seed int64) Edge {
	switch p00_base.Norm(idx+seed) % 3 {
	case 0:
		return Edge{S: idx, D: p00_base.AddMod(seed, idx), W: idx%17 + 2}
	case 1:
		return Edge{S: p00_base.AddMod(seed, 5), D: idx, W: p02_types.TagWeight(p02_types.TagFromInt(idx))}
	default:
		return Edge{IsSkip: true, S: p00_base.AddMod(seed, idx), D: idx*7 + 3}
	}
}

func walkDepth(st VisitState, seed int64, rem int64, acc int64) int64 {
	for rem > 0 {
		st = relax(st, makeEdge(rem, seed))
		acc = p00_base.AddMod(acc, p00_base.Mix2(stateValue(st), p01_math.SeriesSum(rem)))
		seed = p00_base.AddMod(seed, 11)
		rem--
	}
	return p00_base.AddMod(acc, stateValue(st))
}

func BranchScore(seed int64) int64 {
	s1 := walkDepth(VisitState{Kind: VisitUnseen}, seed, 2, 0)
	s2 := walkDepth(VisitState{Kind: VisitOpen, Val: p02_types.TypesDigest(seed)}, p00_base.AddMod(seed, 7), 1, s1)
	s3 := walkDepth(VisitState{Kind: VisitClosed, Val: p00_base.BaseDigest(seed)}, p00_base.AddMod(seed, 19), 1, s2)
	return p00_base.Mix3(s1, s2, s3)
}

func GraphStep(node int64, w int64) int64 {
	e1 := Edge{S: node, D: p00_base.AddMod(node, w), W: 5}
	e2 := Edge{IsSkip: true, S: w, D: node}
	return p00_base.Mix2(EdgeCost(e1), EdgeCost(e2))
}

func GraphDigest(seed int64) int64 {
	b := BranchScore(seed)
	return p00_base.Mix2(b, GraphStep(b, p01_math.MathDigest(seed)))
}
`

export const goP05Filter = `package p05_filter

import (
	"dag_bench/p02_types"
	"dag_bench/p03_codec"
	"dag_bench/p04_graph"
)

const modVal int64 = ${MODULUS_TEXT}

type VerdictKind int

const (
	VerdictKeep VerdictKind = iota
	VerdictTrim
	VerdictDrop
)

type Verdict struct {
	Kind VerdictKind
	Val  int64
}

type PredKind int

const (
	PredModZero PredKind = iota
	PredAbove
	PredBelow
	PredBand
)

type Predicate struct {
	Kind PredKind
	A    int64
	B    int64
}

func abs64(x int64) int64 {
	if x < 0 {
		return -x
	}
	return x
}

func normMod(x int64) int64 {
	r := x % modVal
	if r < 0 {
		r += modVal
	}
	return r
}

func EvalPred(pred Predicate, x int64) Verdict {
	sx := abs64(x)
	switch pred.Kind {
	case PredModZero:
		d := pred.A
		if d <= 0 {
			d = 2
		}
		if sx%d == 0 {
			return Verdict{Kind: VerdictKeep, Val: sx + d}
		}
		return Verdict{Kind: VerdictDrop}
	case PredAbove:
		if sx > pred.A {
			return Verdict{Kind: VerdictKeep, Val: sx}
		}
		return Verdict{Kind: VerdictTrim, Val: pred.A}
	case PredBelow:
		if sx < pred.A {
			return Verdict{Kind: VerdictKeep, Val: pred.A - sx}
		}
		return Verdict{Kind: VerdictDrop}
	default:
		if sx >= pred.A && sx <= pred.B {
			return Verdict{Kind: VerdictKeep, Val: sx}
		}
		return Verdict{Kind: VerdictTrim, Val: pred.A + pred.B}
	}
}

func ApplyVerdict(v Verdict, acc int64) int64 {
	switch v.Kind {
	case VerdictKeep:
		return normMod(acc + v.Val*7 + 11)
	case VerdictTrim:
		rem := v.Val % 991
		return normMod(acc + rem*13 + 5)
	default:
		return normMod(acc + 37)
	}
}

func PickPred(i int64) Predicate {
	switch abs64(i) % 4 {
	case 0:
		return Predicate{Kind: PredModZero, A: 3}
	case 1:
		return Predicate{Kind: PredAbove, A: 500}
	case 2:
		return Predicate{Kind: PredBelow, A: 500000000000}
	default:
		return Predicate{Kind: PredBand, A: 100, B: 900000000000}
	}
}

func FilterScore(seed int64) int64 {
	decoded := p03_codec.DecodeWeight(p03_codec.EncodeFrame(seed))
	gr := p04_graph.GraphStep(decoded, seed)
	sh := p02_types.ShapeScore(p02_types.Classify(gr))
	a1 := ApplyVerdict(EvalPred(PickPred(seed), decoded), 19)
	a2 := ApplyVerdict(EvalPred(PickPred(seed+1), gr), a1)
	return ApplyVerdict(EvalPred(PickPred(seed+2), sh), a2)
}

func WindowFilter(seed int64) int64 {
	cur := p04_graph.GraphStep(p04_graph.BranchScore(seed), p03_codec.CodecPass(seed))
	acc := p02_types.TypesDigest(seed)
	for _, rem := range [2]int64{2, 1} {
		sc := FilterScore(cur + rem)
		acc = ApplyVerdict(EvalPred(PickPred(rem), sc), acc)
		cur = p03_codec.CrcStep(cur, sc%997)
	}
	return acc
}

func FilterDigest(seed int64) int64 {
	w := WindowFilter(seed)
	return normMod(w*3 + FilterScore(w)*5 + 97)
}
`
