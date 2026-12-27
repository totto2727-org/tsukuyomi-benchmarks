import {
  rustP00Base,
  rustP01Math,
  rustP02Types,
  rustP03Codec,
  rustP04Graph,
  rustP05Filter,
} from './rust-sources-12-a.ts'

const rustP06Fold = `pub enum ReduceMode {
    SumMode,
    MixMode,
    AltMode,
}
pub struct AccState(pub i64, pub i64, pub i64);

pub fn init_acc(seed: i64) -> AccState {
    AccState(
        p01_math::math_digest(seed),
        p03_codec::codec_digest(seed),
        p04_graph::graph_digest(seed),
    )
}

pub fn step_acc(mode: ReduceMode, st: AccState, x: i64) -> AccState {
    let m = 1_000_000_000_039_i64;
    match mode {
        ReduceMode::SumMode => {
            let na = (st.0 + x) % m;
            AccState(na, (st.1 + na % 997) % m, st.2)
        }
        ReduceMode::MixMode => AccState(
            p03_codec::crc_step(st.0, x % 991),
            st.1,
            p04_graph::graph_step(st.2, x % 977),
        ),
        ReduceMode::AltMode => {
            let nb = p01_math::weighted_step(st.1, x % 17 + 1);
            AccState(st.0, nb, (st.2 + nb % 997 + 31) % m)
        }
    }
}

pub fn finish_acc(st: &AccState) -> i64 {
    (st.0 * 11 + st.1 * 17 + st.2 * 23 + 41).rem_euclid(1_000_000_000_039)
}

pub fn pick_mode(i: i64) -> ReduceMode {
    match i.abs() % 3 {
        0 => ReduceMode::SumMode,
        1 => ReduceMode::MixMode,
        _ => ReduceMode::AltMode,
    }
}

pub fn fold_window(seed: i64) -> i64 {
    let s1 = step_acc(
        pick_mode(1 + seed),
        init_acc(seed),
        p01_math::math_kernel(seed + 1, 1),
    );
    let s2 = step_acc(
        pick_mode(1 + seed + 3),
        init_acc(seed + 9),
        p01_math::math_kernel(seed + 4, 1),
    );
    let merged = AccState(
        (s1.0 + s2.0) % 1_000_000_000_039,
        p03_codec::pack_pair(s1.1, s2.1),
        p04_graph::graph_step(s1.2, s2.2),
    );
    finish_acc(&merged)
}

pub fn fold_digest(seed: i64) -> i64 {
    let w = fold_window(seed);
    let m = p03_codec::decode_weight(&p03_codec::encode_frame(w));
    (w * 7 + m * 3 + 19).rem_euclid(1_000_000_000_039)
}
`

const rustP07Rules = `#[derive(Clone, Copy)]
pub enum Priority {
    Low,
    Mid,
    High,
    Critical,
}
pub enum Rule {
    Boost(Priority, i64),
    Guard(Priority, i64, i64),
    Fallback(i64),
}

fn priority_weight(p: Priority) -> i64 {
    match p {
        Priority::Low => 5,
        Priority::Mid => 17,
        Priority::High => 43,
        Priority::Critical => 97,
    }
}

fn priority_from_tag(t: p02_types::Tag) -> Priority {
    match t {
        p02_types::Tag::TagCore => Priority::High,
        p02_types::Tag::TagEdge => Priority::Mid,
        p02_types::Tag::TagLeaf => Priority::Low,
        p02_types::Tag::TagRoot => Priority::Critical,
    }
}

fn rule_boost(r: Rule, x: i64) -> i64 {
    let m = 1_000_000_000_039_i64;
    match r {
        Rule::Boost(p, b) => (x * priority_weight(p) + b).rem_euclid(m),
        Rule::Guard(p, lo, hi) => (p05_filter::apply_verdict(
            p05_filter::eval_pred(p05_filter::Predicate::Band(lo, hi), x),
            x,
        ) + priority_weight(p) * 13)
            .rem_euclid(m),
        Rule::Fallback(fb) => (x + fb * 7 + 53).rem_euclid(m),
    }
}

pub fn eval_rule(idx: i64, seed: i64) -> i64 {
    let t = p02_types::tag_from_int(idx + seed);
    let p = priority_from_tag(t);
    let r = match idx % 3 {
        0 => Rule::Boost(p, p02_types::tag_weight(t)),
        1 => Rule::Guard(
            if priority_weight(p) >= priority_weight(Priority::Mid) {
                p
            } else {
                Priority::Mid
            },
            10,
            800_000_000_000,
        ),
        _ => Rule::Fallback(p05_filter::filter_score(seed + idx)),
    };
    rule_boost(r, seed)
}

pub fn rule_chain(seed: i64) -> i64 {
    let acc = (p05_filter::filter_digest(seed) + p06_fold::fold_digest(seed)) % 1_000_000_000_039;
    let sv = eval_rule(1, acc);
    let fld = p06_fold::finish_acc(&p06_fold::step_acc(
        p06_fold::pick_mode(1),
        p06_fold::init_acc(seed),
        sv,
    ));
    (acc + sv + fld).rem_euclid(1_000_000_000_039)
}

pub fn rules_digest(seed: i64) -> i64 {
    let ch = rule_chain(seed);
    let b = p02_types::meta_score(&p02_types::build_meta(ch));
    (ch * 13 + b * 7 + 29).rem_euclid(1_000_000_000_039)
}
`

const rustP08Plan = `#[derive(Clone, Copy)]
pub enum CostModel {
    Fast,
    Balanced,
    Thorough,
}
pub enum Stage {
    Scan(i64),
    Filter(i64),
    Aggregate(i64),
    Join(i64, i64),
}

fn model_factor(m: CostModel) -> i64 {
    match m {
        CostModel::Fast => 7,
        CostModel::Balanced => 19,
        CostModel::Thorough => 41,
    }
}

pub fn stage_cost(m: CostModel, st: Stage) -> i64 {
    let modv = 1_000_000_000_039_i64;
    let f = model_factor(m);
    match st {
        Stage::Scan(n) => (n * f + 31).rem_euclid(modv),
        Stage::Filter(n) => {
            (p05_filter::apply_verdict(p05_filter::eval_pred(p05_filter::pick_pred(n), n), n)
                + f * 11)
                .rem_euclid(modv)
        }
        Stage::Aggregate(n) => (p06_fold::fold_window(n) + n * f).rem_euclid(modv),
        Stage::Join(l, r) => (p04_graph::graph_step(l, r) + f * 23).rem_euclid(modv),
    }
}

pub fn estimate_plan(seed: i64) -> i64 {
    let s1 = Stage::Scan(p04_graph::branch_score(seed));
    let s2 = Stage::Filter(p05_filter::filter_digest(seed));
    let s3 = Stage::Aggregate(p06_fold::fold_digest(seed));
    let c_fast = stage_cost(
        CostModel::Fast,
        Stage::Join(
            stage_cost(CostModel::Fast, s1),
            stage_cost(CostModel::Balanced, s2),
        ),
    );
    let c_bal = stage_cost(CostModel::Balanced, s3);
    let c_tho = stage_cost(
        CostModel::Thorough,
        Stage::Join(
            stage_cost(CostModel::Fast, Stage::Scan(p04_graph::branch_score(seed))),
            stage_cost(
                CostModel::Balanced,
                Stage::Filter(p05_filter::filter_digest(seed)),
            ),
        ),
    );
    let best = c_fast.min(c_bal).min(c_tho);
    (best + c_fast + c_bal + c_tho).rem_euclid(1_000_000_000_039)
}

pub fn plan_pass(seed: i64) -> i64 {
    let init = p04_graph::graph_digest(seed);
    let est = estimate_plan(init + 1);
    (init * 5 + est + 17).rem_euclid(1_000_000_000_039)
}

pub fn plan_digest(seed: i64) -> i64 {
    let p = plan_pass(seed);
    (p * 3 + p05_filter::filter_score(p) * 11 + 61).rem_euclid(1_000_000_000_039)
}
`

const rustP09Eval = `pub enum EvalMode {
    DryRun,
    Strict,
    Adaptive,
}
pub enum Outcome {
    Accepted(i64),
    Adjusted(i64, i64),
    Deferred(i64),
}

fn eval_outcome(mode: EvalMode, rv: i64, pv: i64) -> Outcome {
    let m = 1_000_000_000_039_i64;
    match mode {
        EvalMode::DryRun => Outcome::Deferred((rv + pv) % m),
        EvalMode::Strict => {
            if rv >= pv {
                Outcome::Accepted((rv - pv + m) % m)
            } else {
                Outcome::Adjusted(rv, pv)
            }
        }
        EvalMode::Adaptive => Outcome::Accepted(((rv + pv) / 2) % m),
    }
}

fn outcome_score(o: Outcome) -> i64 {
    let m = 1_000_000_000_039_i64;
    match o {
        Outcome::Accepted(v) => (v * 3 + 17).rem_euclid(m),
        Outcome::Adjusted(a, b) => p03_codec::pack_pair(a, b),
        Outcome::Deferred(d) => (d * 5 + 43).rem_euclid(m),
    }
}

pub fn reconcile(a: i64, b: i64) -> i64 {
    let s = outcome_score(eval_outcome(EvalMode::DryRun, a, b))
        + outcome_score(eval_outcome(EvalMode::Strict, a, b))
        + outcome_score(eval_outcome(EvalMode::Adaptive, a, b));
    p03_codec::crc_step(s, a % 997).rem_euclid(1_000_000_000_039)
}

pub fn eval_digest(seed: i64) -> i64 {
    let acc0 = reconcile(p07_rules::rules_digest(seed), p08_plan::plan_digest(seed));
    let rv = p07_rules::eval_rule(1, seed + acc0 % 991);
    let pv = p08_plan::stage_cost(
        p08_plan::CostModel::Balanced,
        p08_plan::Stage::Scan(seed + 1),
    );
    let s = reconcile(acc0, outcome_score(eval_outcome(EvalMode::Strict, rv, pv)));
    let e = reconcile(s, p03_codec::codec_pass(s));
    (e * 7 + p07_rules::rule_chain(e) * 3 + p08_plan::estimate_plan(e) * 5 + 73)
        .rem_euclid(1_000_000_000_039)
}
`

const rustP10Report = `#[derive(Clone, Copy)]
pub enum SummaryBand {
    BandLow,
    BandMid,
    BandHigh,
    BandPeak,
}
pub struct ReportEntry(pub SummaryBand, pub i64, pub i64);

fn classify_band(v: i64) -> SummaryBand {
    match v.abs() % 4 {
        0 => SummaryBand::BandLow,
        1 => SummaryBand::BandMid,
        2 => SummaryBand::BandHigh,
        _ => SummaryBand::BandPeak,
    }
}

fn entry_score(e: &ReportEntry) -> i64 {
    let w = match e.0 {
        SummaryBand::BandLow => 13,
        SummaryBand::BandMid => 29,
        SummaryBand::BandHigh => 59,
        SummaryBand::BandPeak => 101,
    };
    (e.1 * w + e.2 * 7 + 19).rem_euclid(1_000_000_000_039)
}

fn build_entry(seed: i64) -> ReportEntry {
    let m = 1_000_000_000_039_i64;
    let primary = (p09_eval::eval_digest(seed) + p07_rules::rules_digest(seed)) % m;
    let secondary = (p08_plan::plan_digest(seed) + p06_fold::fold_digest(seed)) % m;
    ReportEntry(classify_band(primary), primary, secondary)
}

pub fn report_digest(seed: i64) -> i64 {
    let e0 = build_entry(seed);
    let e1 = build_entry(seed + 17);
    let sa = entry_score(&e0);
    let sb = entry_score(&e1);
    let rec = p09_eval::reconcile(sa, sb);
    let s = entry_score(&ReportEntry(
        classify_band(rec),
        (sa + sb + rec) % 1_000_000_000_039,
        rec,
    ));
    (s * 11
        + p06_fold::fold_window(s) * 3
        + p08_plan::plan_pass(s) * 5
        + p07_rules::rule_chain(s) * 7
        + 89)
        .rem_euclid(1_000_000_000_039)
}
`

const buildRustP11App = (salt: number): string => `fn step_app(seed: i64, k: i64) -> i64 {
    let left = p00_base::mix3(
        p00_base::base_digest(seed + k),
        p01_math::math_digest(seed + k * 3),
        p07_rules::rules_digest(seed + k * 5),
    );
    let right = p00_base::mix2(
        p09_eval::eval_digest(seed + k * 7),
        p10_report::report_digest(seed + k * 11),
    );
    p00_base::mix2(left, right)
}

fn run_dag() -> i64 {
    let salt: i64 = ${salt};
    let base = p00_base::norm(424_242 + salt);
    let bias = p00_base::add_mod(p00_base::mul_small(salt, 31_337), 1_009);
    let seed = p00_base::mix3(base, 4, bias);
    let mut acc = seed;
    for rem in [2_i64, 1] {
        acc = p00_base::add_mod(p00_base::mul_small(acc, 131), step_app(seed, rem));
    }
    p00_base::add_mod(acc, p00_base::mul_small(salt, 9_973))
}

fn main() {
    let total = run_dag();
    println!("dag_checksum={total}");
}
`

export const rustSources12 = (salt: number): Record<string, string> => ({
  p00_base: rustP00Base,
  p01_math: rustP01Math,
  p02_types: rustP02Types,
  p03_codec: rustP03Codec,
  p04_graph: rustP04Graph,
  p05_filter: rustP05Filter,
  p06_fold: rustP06Fold,
  p07_rules: rustP07Rules,
  p08_plan: rustP08Plan,
  p09_eval: rustP09Eval,
  p10_report: rustP10Report,
  p11_app: buildRustP11App(salt),
})
