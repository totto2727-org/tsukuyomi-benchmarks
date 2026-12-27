import {
  bloodP00Base,
  bloodP01Math,
  bloodP02Types,
  bloodP03Codec,
  bloodP04Graph,
  bloodP05Filter,
} from './blood-sources-12-a.ts'
import { MODULUS_TEXT } from './dag-spec.ts'

const bloodP06Fold = `namespace p06_fold

@derive(Copy)
pub enum ReduceMode {
    SumMode,
    MixMode,
    AltMode,
}

@derive(Copy)
pub struct AccState {
    a: i64,
    b: i64,
    c: i64,
}

fn abs64(x: i64) -> i64 {
    if x < 0i64 { 0i64 - x } else { x }
}

fn norm_mod(x: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

pub fn init_acc(seed: i64) -> AccState {
    AccState {
        a: p01_math.math_digest(seed),
        b: p03_codec.codec_digest(seed),
        c: p04_graph.graph_digest(seed),
    }
}

pub fn step_acc(mode: ReduceMode, st: AccState, x: i64) -> AccState {
    let m = ${MODULUS_TEXT}i64
    match mode {
        .SumMode => {
            let na = (st.a + x) % m
            AccState { a: na, b: (st.b + na % 997i64) % m, c: st.c }
        },
        .MixMode => AccState {
            a: p03_codec.crc_step(st.a, x % 991i64),
            b: st.b,
            c: p04_graph.graph_step(st.c, x % 977i64),
        },
        .AltMode => {
            let nb = p01_math.weighted_step(st.b, x % 17i64 + 1i64)
            AccState { a: st.a, b: nb, c: (st.c + nb % 997i64 + 31i64) % m }
        },
    }
}

pub fn finish_acc(st: AccState) -> i64 {
    norm_mod(st.a * 11i64 + st.b * 17i64 + st.c * 23i64 + 41i64)
}

pub fn pick_mode(i: i64) -> ReduceMode {
    match abs64(i) % 3i64 {
        0i64 => .SumMode,
        1i64 => .MixMode,
        _ => .AltMode,
    }
}

pub fn fold_window(seed: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let s1 = step_acc(pick_mode(1i64 + seed), init_acc(seed), p01_math.math_kernel(seed + 1i64, 1i64))
    let s2 = step_acc(pick_mode(1i64 + seed + 3i64), init_acc(seed + 9i64), p01_math.math_kernel(seed + 4i64, 1i64))
    let merged = AccState {
        a: (s1.a + s2.a) % m,
        b: p03_codec.pack_pair(s1.b, s2.b),
        c: p04_graph.graph_step(s1.c, s2.c),
    }
    finish_acc(merged)
}

pub fn fold_digest(seed: i64) -> i64 {
    let w = fold_window(seed)
    let m = p03_codec.decode_weight(p03_codec.encode_frame(w))
    norm_mod(w * 7i64 + m * 3i64 + 19i64)
}
`

const bloodP07Rules = `namespace p07_rules

@derive(Copy)
pub enum Priority {
    Low,
    Mid,
    High,
    Critical,
}

@derive(Copy)
pub enum Rule {
    Boost(Priority, i64),
    Guard(Priority, i64, i64),
    Fallback(i64),
}

fn norm_mod(x: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

fn priority_weight(p: Priority) -> i64 {
    match p {
        .Low => 5i64,
        .Mid => 17i64,
        .High => 43i64,
        .Critical => 97i64,
    }
}

fn priority_from_tag(t: p02_types.Tag) -> Priority {
    match t {
        .TagCore => .High,
        .TagEdge => .Mid,
        .TagLeaf => .Low,
        .TagRoot => .Critical,
    }
}

fn rule_boost(r: Rule, x: i64) -> i64 {
    match r {
        .Boost(p, b) => norm_mod(x * priority_weight(p) + b),
        .Guard(p, lo, hi) => {
            let v = p05_filter.apply_verdict(p05_filter.eval_pred(p05_filter.Predicate.Band(lo, hi), x), x)
            norm_mod(v + priority_weight(p) * 13i64)
        },
        .Fallback(fb) => norm_mod(x + fb * 7i64 + 53i64),
    }
}

pub fn eval_rule(idx: i64, seed: i64) -> i64 {
    let t = p02_types.tag_from_int(idx + seed)
    let p = priority_from_tag(t)
    let r = match idx % 3i64 {
        0i64 => Rule.Boost(p, p02_types.tag_weight(t)),
        1i64 => {
            let rp = if priority_weight(p) >= priority_weight(Priority.Mid) { p } else { Priority.Mid }
            Rule.Guard(rp, 10i64, 800000000000i64)
        },
        _ => Rule.Fallback(p05_filter.filter_score(seed + idx)),
    }
    rule_boost(r, seed)
}

pub fn rule_chain(seed: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let acc = (p05_filter.filter_digest(seed) + p06_fold.fold_digest(seed)) % m
    let sv = eval_rule(1i64, acc)
    let fld = p06_fold.finish_acc(p06_fold.step_acc(p06_fold.pick_mode(1i64), p06_fold.init_acc(seed), sv))
    norm_mod(acc + sv + fld)
}

pub fn rules_digest(seed: i64) -> i64 {
    let ch = rule_chain(seed)
    let b = p02_types.meta_score(p02_types.build_meta(ch))
    norm_mod(ch * 13i64 + b * 7i64 + 29i64)
}
`

const bloodP08Plan = `namespace p08_plan

@derive(Copy)
pub enum CostModel {
    Fast,
    Balanced,
    Thorough,
}

@derive(Copy)
pub enum Stage {
    Scan(i64),
    Filter(i64),
    Aggregate(i64),
    Join(i64, i64),
}

fn norm_mod(x: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

fn model_factor(m: CostModel) -> i64 {
    match m {
        .Fast => 7i64,
        .Balanced => 19i64,
        .Thorough => 41i64,
    }
}

pub fn stage_cost(m: CostModel, st: Stage) -> i64 {
    let f = model_factor(m)
    match st {
        .Scan(n) => norm_mod(n * f + 31i64),
        .Filter(n) => {
            let v = p05_filter.apply_verdict(p05_filter.eval_pred(p05_filter.pick_pred(n), n), n)
            norm_mod(v + f * 11i64)
        },
        .Aggregate(n) => norm_mod(p06_fold.fold_window(n) + n * f),
        .Join(l, r) => norm_mod(p04_graph.graph_step(l, r) + f * 23i64),
    }
}

pub fn estimate_plan(seed: i64) -> i64 {
    let s1 = Stage.Scan(p04_graph.branch_score(seed))
    let s2 = Stage.Filter(p05_filter.filter_digest(seed))
    let s3 = Stage.Aggregate(p06_fold.fold_digest(seed))
    let join1 = Stage.Join(stage_cost(CostModel.Fast, s1), stage_cost(CostModel.Balanced, s2))
    let c_fast = stage_cost(CostModel.Fast, join1)
    let c_bal = stage_cost(CostModel.Balanced, s3)
    let c_tho = stage_cost(CostModel.Thorough, join1)
    let best1 = if c_bal < c_fast { c_bal } else { c_fast }
    let best = if c_tho < best1 { c_tho } else { best1 }
    norm_mod(best + c_fast + c_bal + c_tho)
}

pub fn plan_pass(seed: i64) -> i64 {
    let init = p04_graph.graph_digest(seed)
    let est = estimate_plan(init + 1i64)
    norm_mod(init * 5i64 + est + 17i64)
}

pub fn plan_digest(seed: i64) -> i64 {
    let p = plan_pass(seed)
    norm_mod(p * 3i64 + p05_filter.filter_score(p) * 11i64 + 61i64)
}
`

const bloodP09Eval = `namespace p09_eval

@derive(Copy)
pub enum EvalMode {
    DryRun,
    Strict,
    Adaptive,
}

@derive(Copy)
pub enum Outcome {
    Accepted(i64),
    Adjusted(i64, i64),
    Deferred(i64),
}

fn norm_mod(x: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

fn eval_outcome(mode: EvalMode, rv: i64, pv: i64) -> Outcome {
    let m = ${MODULUS_TEXT}i64
    match mode {
        .DryRun => .Deferred((rv + pv) % m),
        .Strict => if rv >= pv {
            .Accepted((rv - pv + m) % m)
        } else {
            .Adjusted(rv, pv)
        },
        .Adaptive => .Accepted(((rv + pv) / 2i64) % m),
    }
}

fn outcome_score(o: Outcome) -> i64 {
    match o {
        .Accepted(v) => norm_mod(v * 3i64 + 17i64),
        .Adjusted(a, b) => p03_codec.pack_pair(a, b),
        .Deferred(d) => norm_mod(d * 5i64 + 43i64),
    }
}

pub fn reconcile(a: i64, b: i64) -> i64 {
    let s = outcome_score(eval_outcome(EvalMode.DryRun, a, b))
        + outcome_score(eval_outcome(EvalMode.Strict, a, b))
        + outcome_score(eval_outcome(EvalMode.Adaptive, a, b))
    norm_mod(p03_codec.crc_step(s, a % 997i64))
}

pub fn eval_digest(seed: i64) -> i64 {
    let acc0 = reconcile(p07_rules.rules_digest(seed), p08_plan.plan_digest(seed))
    let rv = p07_rules.eval_rule(1i64, seed + acc0 % 991i64)
    let pv = p08_plan.stage_cost(p08_plan.CostModel.Balanced, p08_plan.Stage.Scan(seed + 1i64))
    let s = reconcile(acc0, outcome_score(eval_outcome(EvalMode.Strict, rv, pv)))
    let e = reconcile(s, p03_codec.codec_pass(s))
    norm_mod(e * 7i64 + p07_rules.rule_chain(e) * 3i64 + p08_plan.estimate_plan(e) * 5i64 + 73i64)
}
`

const bloodP10Report = `namespace p10_report

@derive(Copy)
pub enum SummaryBand {
    BandLow,
    BandMid,
    BandHigh,
    BandPeak,
}

@derive(Copy)
pub struct ReportEntry {
    band: SummaryBand,
    primary: i64,
    secondary: i64,
}

fn abs64(x: i64) -> i64 {
    if x < 0i64 { 0i64 - x } else { x }
}

fn norm_mod(x: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

fn classify_band(v: i64) -> SummaryBand {
    match abs64(v) % 4i64 {
        0i64 => .BandLow,
        1i64 => .BandMid,
        2i64 => .BandHigh,
        _ => .BandPeak,
    }
}

fn entry_score(e: ReportEntry) -> i64 {
    let w = match e.band {
        .BandLow => 13i64,
        .BandMid => 29i64,
        .BandHigh => 59i64,
        .BandPeak => 101i64,
    }
    norm_mod(e.primary * w + e.secondary * 7i64 + 19i64)
}

fn build_entry(seed: i64) -> ReportEntry {
    let m = ${MODULUS_TEXT}i64
    let primary = (p09_eval.eval_digest(seed) + p07_rules.rules_digest(seed)) % m
    let secondary = (p08_plan.plan_digest(seed) + p06_fold.fold_digest(seed)) % m
    ReportEntry { band: classify_band(primary), primary: primary, secondary: secondary }
}

pub fn report_digest(seed: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let e0 = build_entry(seed)
    let e1 = build_entry(seed + 17i64)
    let sa = entry_score(e0)
    let sb = entry_score(e1)
    let rec = p09_eval.reconcile(sa, sb)
    let s = entry_score(ReportEntry { band: classify_band(rec), primary: (sa + sb + rec) % m, secondary: rec })
    norm_mod(s * 11i64 + p06_fold.fold_window(s) * 3i64 + p08_plan.plan_pass(s) * 5i64 + p07_rules.rule_chain(s) * 7i64 + 89i64)
}
`

const buildBloodP11App = (salt: number): string => `namespace p11_app

fn step_app(seed: i64, k: i64) -> i64 {
    let b = p00_base.base_digest(seed + k)
    let m = p01_math.math_digest(seed + k * 3i64)
    let r = p07_rules.rules_digest(seed + k * 5i64)
    let e = p09_eval.eval_digest(seed + k * 7i64)
    let rep = p10_report.report_digest(seed + k * 11i64)
    let left = p00_base.mix3(b, m, r)
    let right = p00_base.mix2(e, rep)
    p00_base.mix2(left, right)
}

pub fn run_dag() -> i64 {
    let salt = ${salt}i64
    let base = p00_base.norm(424242i64 + salt)
    let bias = p00_base.add_mod(p00_base.mul_small(salt, 31337i64), 1009i64)
    let seed = p00_base.mix3(base, 4i64, bias)
    let acc1 = p00_base.add_mod(p00_base.mul_small(seed, 131i64), step_app(seed, 2i64))
    let acc2 = p00_base.add_mod(p00_base.mul_small(acc1, 131i64), step_app(seed, 1i64))
    p00_base.add_mod(acc2, p00_base.mul_small(salt, 9973i64))
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let total = run_dag()
    std.sys.Stdio.write_out("dag_checksum=\${total}\\n")?
}
`

export const bloodSources12 = (salt: number): Record<string, string> => ({
  p00_base: bloodP00Base,
  p01_math: bloodP01Math,
  p02_types: bloodP02Types,
  p03_codec: bloodP03Codec,
  p04_graph: bloodP04Graph,
  p05_filter: bloodP05Filter,
  p06_fold: bloodP06Fold,
  p07_rules: bloodP07Rules,
  p08_plan: bloodP08Plan,
  p09_eval: bloodP09Eval,
  p10_report: bloodP10Report,
  p11_app: buildBloodP11App(salt),
})
