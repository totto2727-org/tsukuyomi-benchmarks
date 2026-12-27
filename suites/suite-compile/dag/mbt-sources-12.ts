import { MODULUS_TEXT } from './dag-spec.ts'
import { mbtP00Base, mbtP01Math, mbtP02Types, mbtP03Codec } from './mbt-sources-12-a.ts'
import { mbtP04Graph, mbtP05Filter, mbtP06Fold, mbtP07Rules } from './mbt-sources-12-b.ts'

const mbtP08Plan = `///|
/// Layer 4: execution plan staging and cost model selection
pub(all) enum CostModel {
  Fast
  Balanced
  Thorough
}

///|
pub(all) enum Stage {
  Scan(Int64)
  Filter(Int64)
  Aggregate(Int64)
  Join(Int64, Int64)
}

///|
pub fn model_factor(m : CostModel) -> Int64 {
  match m {
    Fast => 7L
    Balanced => 19L
    Thorough => 41L
  }
}

///|
pub fn stage_cost(m : CostModel, st : Stage) -> Int64 {
  let f = model_factor(m)
  match st {
    Scan(n) => {
      let v = (n * f + 31L) % ${MODULUS_TEXT}L
      if v < 0L {
        v + ${MODULUS_TEXT}L
      } else {
        v
      }
    }
    Filter(n) => {
      let x = @p05.apply_verdict(@p05.eval_pred(@p05.pick_pred(n), n), n)
      let v = (x + f * 11L) % ${MODULUS_TEXT}L
      if v < 0L {
        v + ${MODULUS_TEXT}L
      } else {
        v
      }
    }
    Aggregate(n) => {
      let a = @p06.fold_window(n)
      let v = (a + n * f) % ${MODULUS_TEXT}L
      if v < 0L {
        v + ${MODULUS_TEXT}L
      } else {
        v
      }
    }
    Join(l, r) => {
      let g = @p04.graph_step(l, r)
      let v = (g + f * 23L) % ${MODULUS_TEXT}L
      if v < 0L {
        v + ${MODULUS_TEXT}L
      } else {
        v
      }
    }
  }
}

///|
pub fn pick_best(a : Int64, b : Int64, c : Int64) -> Int64 {
  let m = if a <= b { a } else { b }
  if m <= c {
    m
  } else {
    c
  }
}

///|
pub fn estimate_plan(seed : Int64) -> Int64 {
  let base = @p04.branch_score(seed)
  let s1 = Scan(base)
  let s2 = Filter(@p05.filter_digest(seed))
  let s3 = Aggregate(@p06.fold_digest(seed))
  let s4 = Join(stage_cost(Fast, s1), stage_cost(Balanced, s2))
  let c_fast = stage_cost(Fast, s4)
  let c_bal = stage_cost(Balanced, s3)
  let c_tho = stage_cost(Thorough, s4)
  let best = pick_best(c_fast, c_bal, c_tho)
  let r = (best + c_fast + c_bal + c_tho) % ${MODULUS_TEXT}L
  if r < 0L {
    r + ${MODULUS_TEXT}L
  } else {
    r
  }
}

///|
fn plan_loop(cur : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let est = estimate_plan(cur + remaining)
    let r = (acc * 5L + est + remaining * 17L) % ${MODULUS_TEXT}L
    let next_acc = if r < 0L { r + ${MODULUS_TEXT}L } else { r }
    plan_loop(est, remaining - 1L, next_acc)
  }
}

///|
pub fn plan_pass(seed : Int64) -> Int64 {
  let initial = @p04.graph_digest(seed)
  plan_loop(initial, 1L, initial)
}

///|
pub fn plan_digest(seed : Int64) -> Int64 {
  let p = plan_pass(seed)
  let f = @p05.filter_score(p)
  let r = (p * 3L + f * 11L + 61L) % ${MODULUS_TEXT}L
  if r < 0L {
    r + ${MODULUS_TEXT}L
  } else {
    r
  }
}
`

const mbtP09Eval = `///|
/// Layer 5: plan evaluator and rule/codec reconciliation
pub(all) enum EvalMode {
  DryRun
  Strict
  Adaptive
}

///|
pub(all) enum Outcome {
  Accepted(Int64)
  Adjusted(Int64, Int64)
  Deferred(Int64)
}

///|
pub fn eval_outcome(
  mode : EvalMode,
  rule_val : Int64,
  plan_val : Int64,
) -> Outcome {
  match mode {
    DryRun => Deferred((rule_val + plan_val) % ${MODULUS_TEXT}L)
    Strict =>
      if rule_val >= plan_val {
        Accepted((rule_val - plan_val + ${MODULUS_TEXT}L) % ${MODULUS_TEXT}L)
      } else {
        Adjusted(rule_val, plan_val)
      }
    Adaptive => {
      let mid = (rule_val + plan_val) / 2L
      Accepted(mid % ${MODULUS_TEXT}L)
    }
  }
}

///|
pub fn outcome_score(o : Outcome) -> Int64 {
  match o {
    Accepted(v) => {
      let r = (v * 3L + 17L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
    Adjusted(a, b) => @p03.pack_pair(a, b)
    Deferred(d) => {
      let r = (d * 5L + 43L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
  }
}

///|
pub fn pick_eval_mode(i : Int64) -> EvalMode {
  let r = (if i < 0L { 0L - i } else { i }) % 3L
  if r == 0L {
    DryRun
  } else if r == 1L {
    Strict
  } else {
    Adaptive
  }
}

///|
pub fn reconcile(a : Int64, b : Int64) -> Int64 {
  let o1 = eval_outcome(DryRun, a, b)
  let o2 = eval_outcome(Strict, a, b)
  let o3 = eval_outcome(Adaptive, a, b)
  let s = outcome_score(o1) + outcome_score(o2) + outcome_score(o3)
  let r = @p03.crc_step(s, a % 997L)
  if r < 0L {
    r + ${MODULUS_TEXT}L
  } else {
    r
  }
}

///|
fn schedule_loop(seed : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let rv = @p07.eval_rule(remaining, seed + acc % 991L)
    let pv = @p08.stage_cost(@p08.Balanced, @p08.Scan(seed + remaining))
    let o = eval_outcome(pick_eval_mode(remaining), rv, pv)
    let next_acc = reconcile(acc, outcome_score(o))
    schedule_loop(seed, remaining - 1L, next_acc)
  }
}

///|
pub fn run_schedule(seed : Int64) -> Int64 {
  let r = @p07.rules_digest(seed)
  let p = @p08.plan_digest(seed)
  schedule_loop(seed, 1L, reconcile(r, p))
}

///|
pub fn eval_pass(seed : Int64) -> Int64 {
  let s = run_schedule(seed)
  let c = @p03.codec_pass(s)
  reconcile(s, c)
}

///|
pub fn eval_digest(seed : Int64) -> Int64 {
  let e = eval_pass(seed)
  let r = @p07.rule_chain(e)
  let p = @p08.estimate_plan(e)
  let out = (e * 7L + r * 3L + p * 5L + 73L) % ${MODULUS_TEXT}L
  if out < 0L {
    out + ${MODULUS_TEXT}L
  } else {
    out
  }
}
`

const mbtP10Report = `///|
/// Layer 5: summary aggregation and report band classification
pub(all) enum SummaryBand {
  BandLow
  BandMid
  BandHigh
  BandPeak
}

///|
pub(all) enum ReportEntry {
  Entry(SummaryBand, Int64, Int64)
}

///|
pub fn classify_band(v : Int64) -> SummaryBand {
  let m = (if v < 0L { 0L - v } else { v }) % 4L
  if m == 0L {
    BandLow
  } else if m == 1L {
    BandMid
  } else if m == 2L {
    BandHigh
  } else {
    BandPeak
  }
}

///|
pub fn band_weight(b : SummaryBand) -> Int64 {
  match b {
    BandLow => 13L
    BandMid => 29L
    BandHigh => 59L
    BandPeak => 101L
  }
}

///|
pub fn entry_score(e : ReportEntry) -> Int64 {
  match e {
    Entry(b, primary, secondary) => {
      let w = band_weight(b)
      let r = (primary * w + secondary * 7L + 19L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
  }
}

///|
pub fn build_entry(seed : Int64) -> ReportEntry {
  let ev = @p09.eval_digest(seed)
  let pl = @p08.plan_digest(seed)
  let rl = @p07.rules_digest(seed)
  let fl = @p06.fold_digest(seed)
  let primary = (ev + rl) % ${MODULUS_TEXT}L
  let secondary = (pl + fl) % ${MODULUS_TEXT}L
  Entry(classify_band(primary), primary, secondary)
}

///|
pub fn combine_entries(a : ReportEntry, b : ReportEntry) -> ReportEntry {
  let sa = entry_score(a)
  let sb = entry_score(b)
  let rec = @p09.reconcile(sa, sb)
  let band = classify_band(rec)
  let merged = (sa + sb + rec) % ${MODULUS_TEXT}L
  Entry(band, merged, rec)
}

///|
fn summary_loop(
  cur : ReportEntry,
  remaining : Int64,
  seed : Int64,
) -> ReportEntry {
  if remaining <= 0L {
    cur
  } else {
    let next = build_entry(seed + remaining * 17L)
    summary_loop(combine_entries(cur, next), remaining - 1L, seed)
  }
}

///|
pub fn summarize(seed : Int64) -> Int64 {
  let e0 = build_entry(seed)
  let final_entry = summary_loop(e0, 1L, seed)
  entry_score(final_entry)
}

///|
pub fn report_digest(seed : Int64) -> Int64 {
  let s = summarize(seed)
  let f = @p06.fold_window(s)
  let p = @p08.plan_pass(s)
  let r = @p07.rule_chain(s)
  let out = (s * 11L + f * 3L + p * 5L + r * 7L + 89L) % ${MODULUS_TEXT}L
  if out < 0L {
    out + ${MODULUS_TEXT}L
  } else {
    out
  }
}
`

const buildMbtP11App = (leafSalt: number): string => {
  const saltLit = `${leafSalt}L`
  return `///|
/// Layer 6 (leaf main): mutated solely by --salt for incremental rebuild benchmarks
pub(all) enum AppConfig {
  Config(Int64, Int64, Int64)
}

///|
pub fn leaf_salt() -> Int64 {
  ${saltLit}
}

///|
pub fn make_config(salt : Int64) -> AppConfig {
  let base = @p00.norm(424242L + salt)
  let rounds = 4L
  let bias = @p00.add_mod(@p00.mul_small(salt, 31337L), 1009L)
  Config(base, rounds, bias)
}

///|
pub fn config_seed(cfg : AppConfig) -> Int64 {
  match cfg {
    Config(base, rounds, bias) => @p00.mix3(base, rounds, bias)
  }
}

///|
pub fn step_app(seed : Int64, k : Int64) -> Int64 {
  let b = @p00.base_digest(seed + k)
  let m = @p01.math_digest(seed + k * 3L)
  let r = @p07.rules_digest(seed + k * 5L)
  let e = @p09.eval_digest(seed + k * 7L)
  let rep = @p10.report_digest(seed + k * 11L)
  let left = @p00.mix3(b, m, r)
  let right = @p00.mix2(e, rep)
  @p00.mix2(left, right)
}

///|
fn app_loop(seed : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let s = step_app(seed, remaining)
    let next_acc = @p00.add_mod(@p00.mul_small(acc, 131L), s)
    app_loop(seed, remaining - 1L, next_acc)
  }
}

///|
pub fn run_dag() -> Int64 {
  let cfg = make_config(leaf_salt())
  let seed = config_seed(cfg)
  let total = app_loop(seed, 2L, seed)
  @p00.add_mod(total, @p00.mul_small(leaf_salt(), 9973L))
}

///|
fn main {
  let checksum = run_dag()
  println("dag_checksum=\\{checksum}")
}
`
}

export const mbtSources12 = (leafSalt: number): Record<string, string> => ({
  p00_base: mbtP00Base,
  p01_math: mbtP01Math,
  p02_types: mbtP02Types,
  p03_codec: mbtP03Codec,
  p04_graph: mbtP04Graph,
  p05_filter: mbtP05Filter,
  p06_fold: mbtP06Fold,
  p07_rules: mbtP07Rules,
  p08_plan: mbtP08Plan,
  p09_eval: mbtP09Eval,
  p10_report: mbtP10Report,
  p11_app: buildMbtP11App(leafSalt),
})
