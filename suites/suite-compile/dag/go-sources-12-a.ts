import { MODULUS_TEXT } from './dag-spec.ts'

export const goP00Base = `package p00_base

const ModVal int64 = ${MODULUS_TEXT}

type SeedTag int

const (
	SeedAlpha SeedTag = iota
	SeedBeta
	SeedGamma
)

type SeedKind struct {
	Tag SeedTag
	A   int64
	B   int64
}

type Lane int

const (
	North Lane = iota
	East
	South
	West
)

func Alpha(v int64) SeedKind {
	return SeedKind{Tag: SeedAlpha, A: v}
}

func Beta(a int64, b int64) SeedKind {
	return SeedKind{Tag: SeedBeta, A: a, B: b}
}

func Gamma(g int64) SeedKind {
	return SeedKind{Tag: SeedGamma, A: g}
}

func Norm(x int64) int64 {
	r := x % ModVal
	if r < 0 {
		r += ModVal
	}
	return r
}

func AddMod(a int64, b int64) int64 {
	return Norm(Norm(a) + Norm(b))
}

func SubMod(a int64, b int64) int64 {
	return Norm(Norm(a) - Norm(b))
}

func MulSmall(a int64, k int64) int64 {
	return Norm(Norm(a) * Norm(k))
}

func Mix2(a int64, b int64) int64 {
	x := AddMod(MulSmall(a, 131), MulSmall(b, 257))
	y := AddMod(x, 104729)
	if y%2 == 0 {
		return AddMod(y, MulSmall(a%997, 17))
	}
	return AddMod(y, MulSmall(b%991, 29))
}

func Mix3(a int64, b int64, c int64) int64 {
	return Mix2(Mix2(a, b), AddMod(MulSmall(c, 389), 7919))
}

func LaneWeight(lane Lane) int64 {
	switch lane {
	case North:
		return 11
	case East:
		return 23
	case South:
		return 37
	default:
		return 53
	}
}

func NextLane(lane Lane) Lane {
	switch lane {
	case North:
		return East
	case East:
		return South
	case South:
		return West
	default:
		return North
	}
}

func LaneFromIndex(i int64) Lane {
	switch Norm(i) % 4 {
	case 0:
		return North
	case 1:
		return East
	case 2:
		return South
	default:
		return West
	}
}

func ScoreSeed(s SeedKind) int64 {
	switch s.Tag {
	case SeedAlpha:
		return AddMod(MulSmall(s.A, 97), 101)
	case SeedBeta:
		return Mix2(AddMod(s.A, 13), AddMod(s.B, 29))
	default:
		return AddMod(MulSmall(Norm(s.A), 193), 4099)
	}
}

func StepSeed(s SeedKind, k int64) SeedKind {
	w := LaneWeight(LaneFromIndex(k))
	switch s.Tag {
	case SeedAlpha:
		return Beta(AddMod(s.A, w), MulSmall(k, 7))
	case SeedBeta:
		return Gamma(Mix2(AddMod(s.A, w), s.B))
	default:
		return Alpha(AddMod(s.A, MulSmall(w, 13)))
	}
}

func walkSeeds(s SeedKind, lane Lane, remaining int64, acc int64) int64 {
	for remaining > 0 {
		s = StepSeed(s, remaining)
		lane = NextLane(lane)
		delta := AddMod(ScoreSeed(s), LaneWeight(lane))
		acc = Mix2(acc, delta)
		remaining--
	}
	return acc
}

func BaseDigest(seed int64) int64 {
	s0 := Alpha(Norm(seed))
	l0 := LaneFromIndex(seed)
	a := walkSeeds(s0, l0, 2, 17)
	b := walkSeeds(Beta(AddMod(seed, 5), 19), NextLane(l0), 2, 31)
	c := walkSeeds(Gamma(AddMod(seed, 11)), West, 1, 47)
	return Mix3(a, b, c)
}
`

export const goP01Math = `package p01_math

import "dag_bench/p00_base"

type OpTag int

const (
	OpPlus OpTag = iota
	OpMinus
	OpScale
	OpTwist
)

type ArithOp struct {
	Tag OpTag
	K   int64
}

type TermTag int

const (
	TermLit TermTag = iota
	TermPair
	TermFold
)

type Term struct {
	Tag TermTag
	Op  ArithOp
	A   int64
	B   int64
}

func EvalOp(op ArithOp, a int64, b int64) int64 {
	switch op.Tag {
	case OpPlus:
		return p00_base.AddMod(a, b)
	case OpMinus:
		return p00_base.SubMod(a, b)
	case OpScale:
		return p00_base.AddMod(p00_base.MulSmall(a, op.K), p00_base.MulSmall(b, 3))
	default:
		return p00_base.Mix2(p00_base.AddMod(a, op.K), p00_base.AddMod(b, 19))
	}
}

func ChooseOp(idx int64) ArithOp {
	r := p00_base.Norm(idx) % 4
	switch r {
	case 0:
		return ArithOp{Tag: OpPlus}
	case 1:
		return ArithOp{Tag: OpMinus}
	case 2:
		return ArithOp{Tag: OpScale, K: 5 + (r+idx)%11}
	default:
		return ArithOp{Tag: OpTwist, K: 7 + idx%17}
	}
}

func EvalTerm(t Term) int64 {
	switch t.Tag {
	case TermLit:
		return p00_base.Norm(t.A)
	case TermPair:
		return EvalOp(t.Op, t.A, t.B)
	default:
		base := p00_base.BaseDigest(t.A)
		return EvalOp(t.Op, base, p00_base.Norm(t.A))
	}
}

func IterPoly(seed int64, rounds int64) int64 {
	s := p00_base.Norm(seed)
	rem := rounds
	if rem < 1 {
		rem = 1
	} else if rem > 12 {
		rem = 12
	}
	x := s
	step := int64(1)
	acc := p00_base.AddMod(s, 97)
	for rem > 0 {
		op := ChooseOp(step + rem)
		x = p00_base.AddMod(p00_base.MulSmall(x, 31), p00_base.AddMod(step, 13))
		tv := EvalTerm(Term{Tag: TermPair, Op: op, A: x, B: acc})
		acc = p00_base.Mix2(acc, tv)
		step += 3
		rem--
	}
	return acc
}

func SeriesSum(seed int64) int64 {
	start := p00_base.Norm(seed) % 5
	end := start + 1
	k := start
	acc := p00_base.Norm(seed)
	for k <= end {
		t1 := EvalTerm(Term{Tag: TermLit, A: p00_base.MulSmall(k, 17)})
		t2 := EvalTerm(Term{Tag: TermFold, Op: ChooseOp(k), A: p00_base.AddMod(acc, k)})
		acc = p00_base.AddMod(acc, p00_base.AddMod(t1, p00_base.MulSmall(t2, 5)))
		k++
	}
	return acc
}

func MathKernel(a int64, b int64) int64 {
	p := IterPoly(a, 2)
	s := SeriesSum(b)
	d := p00_base.ScoreSeed(p00_base.StepSeed(p00_base.Beta(a, b), 3))
	return p00_base.Mix3(p, s, d)
}

func WeightedStep(val int64, w int64) int64 {
	n := p00_base.Norm(w)%19 + 1
	return EvalOp(ArithOp{Tag: OpScale, K: n}, val, p00_base.LaneWeight(p00_base.LaneFromIndex(val)))
}

func MathDigest(seed int64) int64 {
	k1 := MathKernel(seed, p00_base.AddMod(seed, 41))
	k2 := WeightedStep(k1, p00_base.BaseDigest(seed))
	return p00_base.Mix2(k1, k2)
}
`

export const goP02Types = `package p02_types

import "dag_bench/p00_base"

type Tag int

const (
	TagCore Tag = iota
	TagEdge
	TagLeaf
	TagRoot
)

type ShapeKind int

const (
	ShapeScalar ShapeKind = iota
	ShapePair
	ShapeTriple
	ShapeTagged
)

type NodeShape struct {
	Kind ShapeKind
	Tag  Tag
	A    int64
	B    int64
	C    int64
}

type Meta struct {
	Tag    Tag
	Rev    int64
	Digest int64
}

func TagFromInt(x int64) Tag {
	switch p00_base.Norm(x) % 4 {
	case 0:
		return TagCore
	case 1:
		return TagEdge
	case 2:
		return TagLeaf
	default:
		return TagRoot
	}
}

func TagWeight(t Tag) int64 {
	switch t {
	case TagCore:
		return 17
	case TagEdge:
		return 31
	case TagLeaf:
		return 47
	default:
		return 71
	}
}

func RotateTag(t Tag) Tag {
	switch t {
	case TagCore:
		return TagEdge
	case TagEdge:
		return TagLeaf
	case TagLeaf:
		return TagRoot
	default:
		return TagCore
	}
}

func ShapeScore(s NodeShape) int64 {
	switch s.Kind {
	case ShapeScalar:
		return p00_base.AddMod(p00_base.MulSmall(s.A, 19), 7)
	case ShapePair:
		return p00_base.Mix2(s.A, s.B)
	case ShapeTriple:
		return p00_base.Mix3(s.A, s.B, s.C)
	default:
		return p00_base.AddMod(p00_base.MulSmall(s.A, TagWeight(s.Tag)), 251)
	}
}

func BuildMeta(seed int64) Meta {
	tag := TagFromInt(seed)
	lane := p00_base.LaneFromIndex(p00_base.AddMod(seed, 3))
	rev := p00_base.AddMod(p00_base.MulSmall(seed, 13), p00_base.LaneWeight(lane))
	return Meta{Tag: tag, Rev: rev, Digest: p00_base.BaseDigest(seed)}
}

func MetaScore(m Meta) int64 {
	return p00_base.Mix3(TagWeight(m.Tag), m.Rev, m.Digest)
}

func Classify(seed int64) NodeShape {
	n := p00_base.Norm(seed)
	switch n % 4 {
	case 0:
		return NodeShape{Kind: ShapeScalar, A: n}
	case 1:
		return NodeShape{Kind: ShapePair, A: n, B: p00_base.AddMod(n, 23)}
	case 2:
		return NodeShape{Kind: ShapeTriple, A: n, B: p00_base.AddMod(n, 37), C: p00_base.AddMod(n, 59)}
	default:
		return NodeShape{Kind: ShapeTagged, Tag: TagFromInt(n), A: p00_base.AddMod(n, 83)}
	}
}

func TypesDigest(seed int64) int64 {
	m := BuildMeta(seed)
	acc := p00_base.Norm(seed)
	for _, rem := range [2]int64{2, 1} {
		nt := RotateTag(m.Tag)
		nr := p00_base.AddMod(m.Rev, p00_base.MulSmall(rem, TagWeight(nt)))
		nd := p00_base.Mix2(m.Digest, p00_base.ScoreSeed(p00_base.Gamma(nr)))
		m = Meta{Tag: nt, Rev: nr, Digest: nd}
		sh := Classify(p00_base.AddMod(acc, rem))
		acc = p00_base.AddMod(acc, p00_base.Mix2(MetaScore(m), ShapeScore(sh)))
	}
	return p00_base.Mix2(acc, ShapeScore(NodeShape{Kind: ShapeTagged, Tag: TagFromInt(acc), A: seed}))
}
`

export const goP03Codec = `package p03_codec

import (
	"dag_bench/p01_math"
	"dag_bench/p02_types"
)

const modVal int64 = ${MODULUS_TEXT}

type WireTag int

const (
	WireInt WireTag = iota
	WirePair
	WireMeta
)

type Frame struct {
	Wt      WireTag
	Payload int64
	Chk     int64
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

func WireWeight(wt WireTag) int64 {
	switch wt {
	case WireInt:
		return 29
	case WirePair:
		return 53
	default:
		return 89
	}
}

func WireFromTag(t p02_types.Tag) WireTag {
	switch t {
	case p02_types.TagCore:
		return WireInt
	case p02_types.TagLeaf:
		return WireMeta
	default:
		return WirePair
	}
}

func CrcStep(acc int64, byteVal int64) int64 {
	b := abs64(byteVal) % 997
	shifted := p01_math.WeightedStep(acc, b+3)
	return normMod(shifted + b*251 + 17)
}

func EncodeFrame(seed int64) Frame {
	sh := p02_types.Classify(seed)
	var wt WireTag
	switch sh.Kind {
	case p02_types.ShapeScalar:
		wt = WireInt
	case p02_types.ShapeTagged:
		wt = WireFromTag(sh.Tag)
	default:
		wt = WirePair
	}
	payload := p01_math.MathKernel(seed, p02_types.ShapeScore(sh))
	chk := CrcStep(payload, WireWeight(wt))
	return Frame{Wt: wt, Payload: payload, Chk: chk}
}

func DecodeWeight(f Frame) int64 {
	w := WireWeight(f.Wt)
	term := p01_math.Term{
		Tag: p01_math.TermPair,
		Op:  p01_math.ArithOp{Tag: p01_math.OpScale, K: w},
		A:   f.Payload,
		B:   f.Chk,
	}
	base := p01_math.EvalTerm(term)
	return CrcStep(base, w)
}

func PackPair(a int64, b int64) int64 {
	return CrcStep(DecodeWeight(EncodeFrame(a)), DecodeWeight(EncodeFrame(b))%991)
}

func CodecPass(seed int64) int64 {
	start := p02_types.TypesDigest(seed)
	cur := start
	acc := start
	for _, rem := range [2]int64{2, 1} {
		w := DecodeWeight(EncodeFrame(cur))
		cur = p01_math.IterPoly(cur+rem, 2)
		acc = CrcStep(acc+w, rem)
	}
	return CrcStep(PackPair(acc, seed), 43)
}

func CodecDigest(seed int64) int64 {
	p := CodecPass(seed)
	m := p02_types.MetaScore(p02_types.BuildMeta(p))
	return CrcStep(p, m%977)
}
`
