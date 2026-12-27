import { MODULUS_TEXT } from './dag-spec.ts'
import { goP00Base, goP01Math, goP02Types, goP03Codec } from './go-sources-12-a.ts'
import { goP04Graph, goP05Filter } from './go-sources-12-b.ts'

const goP06Fold = `package p06_fold

import (
	"dag_bench/p01_math"
	"dag_bench/p03_codec"
	"dag_bench/p04_graph"
)

const modVal int64 = ${MODULUS_TEXT}

type ReduceMode int

const (
	SumMode ReduceMode = iota
	MixMode
	AltMode
)

type AccState struct {
	A int64
	B int64
	C int64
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

func InitAcc(seed int64) AccState {
	return AccState{
		A: p01_math.MathDigest(seed),
		B: p03_codec.CodecDigest(seed),
		C: p04_graph.GraphDigest(seed),
	}
}

func StepAcc(mode ReduceMode, st AccState, x int64) AccState {
	switch mode {
	case SumMode:
		na := (st.A + x) % modVal
		return AccState{A: na, B: (st.B + na%997) % modVal, C: st.C}
	case MixMode:
		return AccState{
			A: p03_codec.CrcStep(st.A, x%991),
			B: st.B,
			C: p04_graph.GraphStep(st.C, x%977),
		}
	default:
		nb := p01_math.WeightedStep(st.B, x%17+1)
		return AccState{A: st.A, B: nb, C: (st.C + nb%997 + 31) % modVal}
	}
}

func FinishAcc(st AccState) int64 {
	return normMod(st.A*11 + st.B*17 + st.C*23 + 41)
}

func PickMode(i int64) ReduceMode {
	switch abs64(i) % 3 {
	case 0:
		return SumMode
	case 1:
		return MixMode
	default:
		return AltMode
	}
}

func FoldWindow(seed int64) int64 {
	s1 := StepAcc(PickMode(1+seed), InitAcc(seed), p01_math.MathKernel(seed+1, 1))
	s2 := StepAcc(PickMode(1+seed+3), InitAcc(seed+9), p01_math.MathKernel(seed+4, 1))
	merged := AccState{
		A: (s1.A + s2.A) % modVal,
		B: p03_codec.PackPair(s1.B, s2.B),
		C: p04_graph.GraphStep(s1.C, s2.C),
	}
	return FinishAcc(merged)
}

func FoldDigest(seed int64) int64 {
	w := FoldWindow(seed)
	m := p03_codec.DecodeWeight(p03_codec.EncodeFrame(w))
	return normMod(w*7 + m*3 + 19)
}
`

const goP07Rules = `package p07_rules

import (
	"dag_bench/p02_types"
	"dag_bench/p05_filter"
	"dag_bench/p06_fold"
)

const modVal int64 = ${MODULUS_TEXT}

type Priority int

const (
	Low Priority = iota
	Mid
	High
	Critical
)

type RuleKind int

const (
	RuleBoost RuleKind = iota
	RuleGuard
	RuleFallback
)

type Rule struct {
	Kind RuleKind
	P    Priority
	A    int64
	B    int64
}

func normMod(x int64) int64 {
	r := x % modVal
	if r < 0 {
		r += modVal
	}
	return r
}

func priorityWeight(p Priority) int64 {
	switch p {
	case Low:
		return 5
	case Mid:
		return 17
	case High:
		return 43
	default:
		return 97
	}
}

func priorityFromTag(t p02_types.Tag) Priority {
	switch t {
	case p02_types.TagCore:
		return High
	case p02_types.TagEdge:
		return Mid
	case p02_types.TagLeaf:
		return Low
	default:
		return Critical
	}
}

func ruleBoost(r Rule, x int64) int64 {
	switch r.Kind {
	case RuleBoost:
		return normMod(x*priorityWeight(r.P) + r.A)
	case RuleGuard:
		v := p05_filter.ApplyVerdict(
			p05_filter.EvalPred(p05_filter.Predicate{Kind: p05_filter.PredBand, A: r.A, B: r.B}, x),
			x,
		)
		return normMod(v + priorityWeight(r.P)*13)
	default:
		return normMod(x + r.A*7 + 53)
	}
}

func EvalRule(idx int64, seed int64) int64 {
	t := p02_types.TagFromInt(idx + seed)
	p := priorityFromTag(t)
	var r Rule
	switch idx % 3 {
	case 0:
		r = Rule{Kind: RuleBoost, P: p, A: p02_types.TagWeight(t)}
	case 1:
		rp := Mid
		if priorityWeight(p) >= priorityWeight(Mid) {
			rp = p
		}
		r = Rule{Kind: RuleGuard, P: rp, A: 10, B: 800000000000}
	default:
		r = Rule{Kind: RuleFallback, A: p05_filter.FilterScore(seed + idx)}
	}
	return ruleBoost(r, seed)
}

func RuleChain(seed int64) int64 {
	acc := (p05_filter.FilterDigest(seed) + p06_fold.FoldDigest(seed)) % modVal
	sv := EvalRule(1, acc)
	fld := p06_fold.FinishAcc(p06_fold.StepAcc(p06_fold.PickMode(1), p06_fold.InitAcc(seed), sv))
	return normMod(acc + sv + fld)
}

func RulesDigest(seed int64) int64 {
	ch := RuleChain(seed)
	b := p02_types.MetaScore(p02_types.BuildMeta(ch))
	return normMod(ch*13 + b*7 + 29)
}
`

const goP08Plan = `package p08_plan

import (
	"dag_bench/p04_graph"
	"dag_bench/p05_filter"
	"dag_bench/p06_fold"
)

const modVal int64 = ${MODULUS_TEXT}

type CostModel int

const (
	Fast CostModel = iota
	Balanced
	Thorough
)

type StageKind int

const (
	StageScan StageKind = iota
	StageFilter
	StageAggregate
	StageJoin
)

type Stage struct {
	Kind StageKind
	A    int64
	B    int64
}

func normMod(x int64) int64 {
	r := x % modVal
	if r < 0 {
		r += modVal
	}
	return r
}

func modelFactor(m CostModel) int64 {
	switch m {
	case Fast:
		return 7
	case Balanced:
		return 19
	default:
		return 41
	}
}

func StageCost(m CostModel, st Stage) int64 {
	f := modelFactor(m)
	switch st.Kind {
	case StageScan:
		return normMod(st.A*f + 31)
	case StageFilter:
		v := p05_filter.ApplyVerdict(p05_filter.EvalPred(p05_filter.PickPred(st.A), st.A), st.A)
		return normMod(v + f*11)
	case StageAggregate:
		return normMod(p06_fold.FoldWindow(st.A) + st.A*f)
	default:
		return normMod(p04_graph.GraphStep(st.A, st.B) + f*23)
	}
}

func EstimatePlan(seed int64) int64 {
	s1 := Stage{Kind: StageScan, A: p04_graph.BranchScore(seed)}
	s2 := Stage{Kind: StageFilter, A: p05_filter.FilterDigest(seed)}
	s3 := Stage{Kind: StageAggregate, A: p06_fold.FoldDigest(seed)}
	join1 := Stage{Kind: StageJoin, A: StageCost(Fast, s1), B: StageCost(Balanced, s2)}
	cFast := StageCost(Fast, join1)
	cBal := StageCost(Balanced, s3)
	cTho := StageCost(Thorough, join1)
	best := cFast
	if cBal < best {
		best = cBal
	}
	if cTho < best {
		best = cTho
	}
	return normMod(best + cFast + cBal + cTho)
}

func PlanPass(seed int64) int64 {
	initial := p04_graph.GraphDigest(seed)
	est := EstimatePlan(initial + 1)
	return normMod(initial*5 + est + 17)
}

func PlanDigest(seed int64) int64 {
	p := PlanPass(seed)
	return normMod(p*3 + p05_filter.FilterScore(p)*11 + 61)
}
`

const goP09Eval = `package p09_eval

import (
	"dag_bench/p03_codec"
	"dag_bench/p07_rules"
	"dag_bench/p08_plan"
)

const modVal int64 = ${MODULUS_TEXT}

type EvalMode int

const (
	DryRun EvalMode = iota
	Strict
	Adaptive
)

type OutcomeKind int

const (
	OutcomeAccepted OutcomeKind = iota
	OutcomeAdjusted
	OutcomeDeferred
)

type Outcome struct {
	Kind OutcomeKind
	A    int64
	B    int64
}

func normMod(x int64) int64 {
	r := x % modVal
	if r < 0 {
		r += modVal
	}
	return r
}

func evalOutcome(mode EvalMode, rv int64, pv int64) Outcome {
	switch mode {
	case DryRun:
		return Outcome{Kind: OutcomeDeferred, A: (rv + pv) % modVal}
	case Strict:
		if rv >= pv {
			return Outcome{Kind: OutcomeAccepted, A: (rv - pv + modVal) % modVal}
		}
		return Outcome{Kind: OutcomeAdjusted, A: rv, B: pv}
	default:
		return Outcome{Kind: OutcomeAccepted, A: ((rv + pv) / 2) % modVal}
	}
}

func outcomeScore(o Outcome) int64 {
	switch o.Kind {
	case OutcomeAccepted:
		return normMod(o.A*3 + 17)
	case OutcomeAdjusted:
		return p03_codec.PackPair(o.A, o.B)
	default:
		return normMod(o.A*5 + 43)
	}
}

func Reconcile(a int64, b int64) int64 {
	s := outcomeScore(evalOutcome(DryRun, a, b)) +
		outcomeScore(evalOutcome(Strict, a, b)) +
		outcomeScore(evalOutcome(Adaptive, a, b))
	return normMod(p03_codec.CrcStep(s, a%997))
}

func EvalDigest(seed int64) int64 {
	acc0 := Reconcile(p07_rules.RulesDigest(seed), p08_plan.PlanDigest(seed))
	rv := p07_rules.EvalRule(1, seed+acc0%991)
	pv := p08_plan.StageCost(p08_plan.Balanced, p08_plan.Stage{Kind: p08_plan.StageScan, A: seed + 1})
	s := Reconcile(acc0, outcomeScore(evalOutcome(Strict, rv, pv)))
	e := Reconcile(s, p03_codec.CodecPass(s))
	return normMod(e*7 + p07_rules.RuleChain(e)*3 + p08_plan.EstimatePlan(e)*5 + 73)
}
`

const goP10Report = `package p10_report

import (
	"dag_bench/p06_fold"
	"dag_bench/p07_rules"
	"dag_bench/p08_plan"
	"dag_bench/p09_eval"
)

const modVal int64 = ${MODULUS_TEXT}

type SummaryBand int

const (
	BandLow SummaryBand = iota
	BandMid
	BandHigh
	BandPeak
)

type ReportEntry struct {
	Band      SummaryBand
	Primary   int64
	Secondary int64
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

func classifyBand(v int64) SummaryBand {
	switch abs64(v) % 4 {
	case 0:
		return BandLow
	case 1:
		return BandMid
	case 2:
		return BandHigh
	default:
		return BandPeak
	}
}

func entryScore(e ReportEntry) int64 {
	var w int64
	switch e.Band {
	case BandLow:
		w = 13
	case BandMid:
		w = 29
	case BandHigh:
		w = 59
	default:
		w = 101
	}
	return normMod(e.Primary*w + e.Secondary*7 + 19)
}

func buildEntry(seed int64) ReportEntry {
	primary := (p09_eval.EvalDigest(seed) + p07_rules.RulesDigest(seed)) % modVal
	secondary := (p08_plan.PlanDigest(seed) + p06_fold.FoldDigest(seed)) % modVal
	return ReportEntry{Band: classifyBand(primary), Primary: primary, Secondary: secondary}
}

func ReportDigest(seed int64) int64 {
	e0 := buildEntry(seed)
	e1 := buildEntry(seed + 17)
	sa := entryScore(e0)
	sb := entryScore(e1)
	rec := p09_eval.Reconcile(sa, sb)
	s := entryScore(ReportEntry{Band: classifyBand(rec), Primary: (sa + sb + rec) % modVal, Secondary: rec})
	return normMod(s*11 + p06_fold.FoldWindow(s)*3 + p08_plan.PlanPass(s)*5 + p07_rules.RuleChain(s)*7 + 89)
}
`

const buildGoP11App = (salt: number): string => `package main

import (
	"fmt"

	"dag_bench/p00_base"
	"dag_bench/p01_math"
	"dag_bench/p07_rules"
	"dag_bench/p09_eval"
	"dag_bench/p10_report"
)

func stepApp(seed int64, k int64) int64 {
	b := p00_base.BaseDigest(seed + k)
	m := p01_math.MathDigest(seed + k*3)
	r := p07_rules.RulesDigest(seed + k*5)
	e := p09_eval.EvalDigest(seed + k*7)
	rep := p10_report.ReportDigest(seed + k*11)
	left := p00_base.Mix3(b, m, r)
	right := p00_base.Mix2(e, rep)
	return p00_base.Mix2(left, right)
}

func runDag() int64 {
	salt := int64(${salt})
	base := p00_base.Norm(424242 + salt)
	bias := p00_base.AddMod(p00_base.MulSmall(salt, 31337), 1009)
	seed := p00_base.Mix3(base, 4, bias)
	acc := seed
	for _, rem := range [2]int64{2, 1} {
		acc = p00_base.AddMod(p00_base.MulSmall(acc, 131), stepApp(seed, rem))
	}
	return p00_base.AddMod(acc, p00_base.MulSmall(salt, 9973))
}

func main() {
	fmt.Printf("dag_checksum=%d\\n", runDag())
}
`

export const goSources12 = (salt: number): Record<string, string> => ({
  p00_base: goP00Base,
  p01_math: goP01Math,
  p02_types: goP02Types,
  p03_codec: goP03Codec,
  p04_graph: goP04Graph,
  p05_filter: goP05Filter,
  p06_fold: goP06Fold,
  p07_rules: goP07Rules,
  p08_plan: goP08Plan,
  p09_eval: goP09Eval,
  p10_report: goP10Report,
  p11_app: buildGoP11App(salt),
})
