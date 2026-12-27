import { MODULUS_TEXT } from './dag-spec.ts'

export const mbtP04Graph = `///|
/// Layer 2: small bounded graph relaxation and path scoring
pub(all) enum VisitState {
  Unseen
  Open(Int64)
  Closed(Int64)
}

///|
pub(all) enum Edge {
  Directed(Int64, Int64, Int64)
  Skip(Int64, Int64)
}

///|
pub fn edge_cost(e : Edge) -> Int64 {
  match e {
    Directed(src, dst, w) => {
      let base = @p00.mix2(src, dst)
      @p01.weighted_step(base, w)
    }
    Skip(dst, boost) =>
      @p00.add_mod(
        @p00.mul_small(dst, 19L),
        @p02.shape_score(@p02.Scalar(boost)),
      )
  }
}

///|
pub fn relax(st : VisitState, e : Edge) -> VisitState {
  let c = edge_cost(e)
  match st {
    Unseen => Open(c)
    Open(prev) =>
      if c < prev {
        Open(c)
      } else {
        Closed(@p00.add_mod(prev, @p00.norm(c) % 977L))
      }
    Closed(prev) => Closed(@p00.mix2(prev, c))
  }
}

///|
pub fn state_value(st : VisitState) -> Int64 {
  match st {
    Unseen => 0L
    Open(v) => @p00.add_mod(v, 13L)
    Closed(v) => @p00.add_mod(@p00.mul_small(v, 3L), 29L)
  }
}

///|
pub fn make_edge(idx : Int64, seed : Int64) -> Edge {
  let r = @p00.norm(idx + seed) % 3L
  if r == 0L {
    Directed(idx, @p00.add_mod(seed, idx), idx % 17L + 2L)
  } else if r == 1L {
    Directed(
      @p00.add_mod(seed, 5L),
      idx,
      @p02.tag_weight(@p02.tag_from_int(idx)),
    )
  } else {
    Skip(@p00.add_mod(seed, idx), idx * 7L + 3L)
  }
}

///|
fn walk_depth(
  st : VisitState,
  seed : Int64,
  remaining : Int64,
  acc : Int64,
) -> Int64 {
  if remaining <= 0L {
    @p00.add_mod(acc, state_value(st))
  } else {
    let e = make_edge(remaining, seed)
    let next_st = relax(st, e)
    let delta = @p00.mix2(state_value(next_st), @p01.series_sum(remaining))
    walk_depth(
      next_st,
      @p00.add_mod(seed, 11L),
      remaining - 1L,
      @p00.add_mod(acc, delta),
    )
  }
}

///|
pub fn branch_score(seed : Int64) -> Int64 {
  let s1 = walk_depth(Unseen, seed, 2L, 0L)
  let s2 = walk_depth(
    Open(@p02.types_digest(seed)),
    @p00.add_mod(seed, 7L),
    1L,
    s1,
  )
  let s3 = walk_depth(
    Closed(@p00.base_digest(seed)),
    @p00.add_mod(seed, 19L),
    1L,
    s2,
  )
  @p00.mix3(s1, s2, s3)
}

///|
pub fn graph_step(node : Int64, w : Int64) -> Int64 {
  let e1 = Directed(node, @p00.add_mod(node, w), 5L)
  let e2 = Skip(w, node)
  @p00.mix2(edge_cost(e1), edge_cost(e2))
}

///|
pub fn graph_digest(seed : Int64) -> Int64 {
  let b = branch_score(seed)
  let g = graph_step(b, @p01.math_digest(seed))
  @p00.mix2(b, g)
}
`

export const mbtP05Filter = `///|
/// Layer 3: predicate AST and sliding window filtering
pub(all) enum Verdict {
  Keep(Int64)
  Trim(Int64)
  Drop
}

///|
pub(all) enum Predicate {
  ModZero(Int64)
  Above(Int64)
  Below(Int64)
  Band(Int64, Int64)
}

///|
pub fn eval_pred(pred : Predicate, x : Int64) -> Verdict {
  let safe_x = if x < 0L { 0L - x } else { x }
  match pred {
    ModZero(k) => {
      let d = if k <= 0L { 2L } else { k }
      if safe_x % d == 0L {
        Keep(safe_x + d)
      } else {
        Drop
      }
    }
    Above(lim) => if safe_x > lim { Keep(safe_x) } else { Trim(lim) }
    Below(lim) => if safe_x < lim { Keep(lim - safe_x) } else { Drop }
    Band(lo, hi) =>
      if safe_x >= lo && safe_x <= hi {
        Keep(safe_x)
      } else {
        Trim(lo + hi)
      }
  }
}

///|
pub fn apply_verdict(v : Verdict, acc : Int64) -> Int64 {
  match v {
    Keep(x) => {
      let r = (acc + x * 7L + 11L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
    Trim(x) => {
      let r = (acc + x % 991L * 13L + 5L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
    Drop => {
      let r = (acc + 37L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
  }
}

///|
pub fn pick_pred(i : Int64) -> Predicate {
  let r = (if i < 0L { 0L - i } else { i }) % 4L
  if r == 0L {
    ModZero(3L)
  } else if r == 1L {
    Above(500L)
  } else if r == 2L {
    Below(500000000000L)
  } else {
    Band(100L, 900000000000L)
  }
}

///|
pub fn filter_score(seed : Int64) -> Int64 {
  let fr = @p03.encode_frame(seed)
  let decoded = @p03.decode_weight(fr)
  let gr = @p04.graph_step(decoded, seed)
  let sh = @p02.shape_score(@p02.classify(gr))
  let v1 = eval_pred(pick_pred(seed), decoded)
  let v2 = eval_pred(pick_pred(seed + 1L), gr)
  let v3 = eval_pred(pick_pred(seed + 2L), sh)
  let a1 = apply_verdict(v1, 19L)
  let a2 = apply_verdict(v2, a1)
  apply_verdict(v3, a2)
}

///|
fn window_loop(cur : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let score = filter_score(cur + remaining)
    let v = eval_pred(pick_pred(remaining), score)
    let next_acc = apply_verdict(v, acc)
    let next_cur = @p03.crc_step(cur, score % 997L)
    window_loop(next_cur, remaining - 1L, next_acc)
  }
}

///|
pub fn window_filter(seed : Int64) -> Int64 {
  let g = @p04.branch_score(seed)
  let c = @p03.codec_pass(seed)
  let combined = @p04.graph_step(g, c)
  window_loop(combined, 2L, @p02.types_digest(seed))
}

///|
pub fn filter_digest(seed : Int64) -> Int64 {
  let w = window_filter(seed)
  let f = filter_score(w)
  let r = (w * 3L + f * 5L + 97L) % ${MODULUS_TEXT}L
  if r < 0L {
    r + ${MODULUS_TEXT}L
  } else {
    r
  }
}
`

export const mbtP06Fold = `///|
/// Layer 3: multi-mode accumulator reductions and tree merging
pub(all) enum ReduceMode {
  SumMode
  MixMode
  AltMode
}

///|
pub(all) enum AccState {
  Acc(Int64, Int64, Int64)
}

///|
pub fn init_acc(seed : Int64) -> AccState {
  let m = @p01.math_digest(seed)
  let c = @p03.codec_digest(seed)
  let g = @p04.graph_digest(seed)
  Acc(m, c, g)
}

///|
pub fn step_acc(mode : ReduceMode, st : AccState, x : Int64) -> AccState {
  match st {
    Acc(a, b, c) =>
      match mode {
        SumMode => {
          let na = (a + x) % ${MODULUS_TEXT}L
          let nb = (b + na % 997L) % ${MODULUS_TEXT}L
          Acc(na, nb, c)
        }
        MixMode => {
          let na = @p03.crc_step(a, x % 991L)
          let nc = @p04.graph_step(c, x % 977L)
          Acc(na, b, nc)
        }
        AltMode => {
          let nb = @p01.weighted_step(b, x % 17L + 1L)
          let nc = (c + nb % 997L + 31L) % ${MODULUS_TEXT}L
          Acc(a, nb, nc)
        }
      }
  }
}

///|
pub fn merge_acc(l : AccState, r : AccState) -> AccState {
  match l {
    Acc(la, lb, lc) =>
      match r {
        Acc(ra, rb, rc) => {
          let a = (la + ra) % ${MODULUS_TEXT}L
          let b = @p03.pack_pair(lb, rb)
          let c = @p04.graph_step(lc, rc)
          Acc(a, b, c)
        }
      }
  }
}

///|
pub fn finish_acc(st : AccState) -> Int64 {
  match st {
    Acc(a, b, c) => {
      let v = (a * 11L + b * 17L + c * 23L + 41L) % ${MODULUS_TEXT}L
      if v < 0L {
        v + ${MODULUS_TEXT}L
      } else {
        v
      }
    }
  }
}

///|
pub fn pick_mode(i : Int64) -> ReduceMode {
  let r = (if i < 0L { 0L - i } else { i }) % 3L
  if r == 0L {
    SumMode
  } else if r == 1L {
    MixMode
  } else {
    AltMode
  }
}

///|
fn fold_loop(st : AccState, remaining : Int64, seed : Int64) -> AccState {
  if remaining <= 0L {
    st
  } else {
    let mode = pick_mode(remaining + seed)
    let x = @p01.math_kernel(seed + remaining, remaining)
    fold_loop(step_acc(mode, st, x), remaining - 1L, seed)
  }
}

///|
pub fn fold_window(seed : Int64) -> Int64 {
  let s1 = fold_loop(init_acc(seed), 1L, seed)
  let s2 = fold_loop(init_acc(seed + 9L), 1L, seed + 3L)
  finish_acc(merge_acc(s1, s2))
}

///|
pub fn fold_digest(seed : Int64) -> Int64 {
  let w = fold_window(seed)
  let m = @p03.decode_weight(@p03.encode_frame(w))
  let r = (w * 7L + m * 3L + 19L) % ${MODULUS_TEXT}L
  if r < 0L {
    r + ${MODULUS_TEXT}L
  } else {
    r
  }
}
`

export const mbtP07Rules = `///|
/// Layer 4: priority rule engine and conflict resolution
pub(all) enum Priority {
  Low
  Mid
  High
  Critical
}

///|
pub(all) enum Rule {
  BoostRule(Priority, Int64)
  GuardRule(Priority, Int64, Int64)
  FallbackRule(Int64)
}

///|
pub fn priority_weight(p : Priority) -> Int64 {
  match p {
    Low => 5L
    Mid => 17L
    High => 43L
    Critical => 97L
  }
}

///|
pub fn priority_from_tag(t : @p02.Tag) -> Priority {
  match t {
    TagCore => High
    TagEdge => Mid
    TagLeaf => Low
    TagRoot => Critical
  }
}

///|
pub fn rule_boost(rule : Rule, x : Int64) -> Int64 {
  match rule {
    BoostRule(p, bonus) => {
      let w = priority_weight(p)
      let r = (x * w + bonus) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
    GuardRule(p, lo, hi) => {
      let v = @p05.apply_verdict(@p05.eval_pred(@p05.Band(lo, hi), x), x)
      let r = (v + priority_weight(p) * 13L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
    FallbackRule(fb) => {
      let r = (x + fb * 7L + 53L) % ${MODULUS_TEXT}L
      if r < 0L {
        r + ${MODULUS_TEXT}L
      } else {
        r
      }
    }
  }
}

///|
pub fn resolve_priority(a : Priority, b : Priority) -> Priority {
  if priority_weight(a) >= priority_weight(b) {
    a
  } else {
    b
  }
}

///|
pub fn eval_rule(idx : Int64, seed : Int64) -> Int64 {
  let t = @p02.tag_from_int(idx + seed)
  let p = priority_from_tag(t)
  let k = idx % 3L
  let r = if k == 0L {
    BoostRule(p, @p02.tag_weight(t))
  } else if k == 1L {
    GuardRule(resolve_priority(p, Mid), 10L, 800000000000L)
  } else {
    FallbackRule(@p05.filter_score(seed + idx))
  }
  rule_boost(r, seed)
}

///|
fn chain_loop(seed : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let step_val = eval_rule(remaining, acc)
    let folded = @p06.finish_acc(
      @p06.step_acc(@p06.pick_mode(remaining), @p06.init_acc(seed), step_val),
    )
    let r = (acc + step_val + folded) % ${MODULUS_TEXT}L
    let next_acc = if r < 0L { r + ${MODULUS_TEXT}L } else { r }
    chain_loop(seed, remaining - 1L, next_acc)
  }
}

///|
pub fn rule_chain(seed : Int64) -> Int64 {
  let f = @p05.filter_digest(seed)
  let g = @p06.fold_digest(seed)
  chain_loop(seed, 1L, (f + g) % ${MODULUS_TEXT}L)
}

///|
pub fn rules_digest(seed : Int64) -> Int64 {
  let ch = rule_chain(seed)
  let b = @p02.meta_score(@p02.build_meta(ch))
  let r = (ch * 13L + b * 7L + 29L) % ${MODULUS_TEXT}L
  if r < 0L {
    r + ${MODULUS_TEXT}L
  } else {
    r
  }
}
`
