import { MODULUS_TEXT } from './dag-spec.ts'

export const mbtP00Base = `///|
/// Layer 0: foundational modular arithmetic and seed ADTs (no deps)
pub(all) enum SeedKind {
  Alpha(Int64)
  Beta(Int64, Int64)
  Gamma(Int64)
}

///|
pub(all) enum Lane {
  North
  East
  South
  West
}

///|
pub fn mod_val() -> Int64 {
  ${MODULUS_TEXT}L
}

///|
pub fn norm(x : Int64) -> Int64 {
  let m = mod_val()
  let r = x % m
  if r < 0L {
    r + m
  } else {
    r
  }
}

///|
pub fn add_mod(a : Int64, b : Int64) -> Int64 {
  norm(norm(a) + norm(b))
}

///|
pub fn sub_mod(a : Int64, b : Int64) -> Int64 {
  norm(norm(a) - norm(b))
}

///|
pub fn mul_small(a : Int64, k : Int64) -> Int64 {
  norm(norm(a) * norm(k))
}

///|
pub fn mix2(a : Int64, b : Int64) -> Int64 {
  let x = add_mod(mul_small(a, 131L), mul_small(b, 257L))
  let y = add_mod(x, 104729L)
  if y % 2L == 0L {
    add_mod(y, mul_small(a % 997L, 17L))
  } else {
    add_mod(y, mul_small(b % 991L, 29L))
  }
}

///|
pub fn mix3(a : Int64, b : Int64, c : Int64) -> Int64 {
  mix2(mix2(a, b), add_mod(mul_small(c, 389L), 7919L))
}

///|
pub fn lane_weight(lane : Lane) -> Int64 {
  match lane {
    North => 11L
    East => 23L
    South => 37L
    West => 53L
  }
}

///|
pub fn next_lane(lane : Lane) -> Lane {
  match lane {
    North => East
    East => South
    South => West
    West => North
  }
}

///|
pub fn lane_from_index(i : Int64) -> Lane {
  let r = norm(i) % 4L
  if r == 0L {
    North
  } else if r == 1L {
    East
  } else if r == 2L {
    South
  } else {
    West
  }
}

///|
pub fn score_seed(s : SeedKind) -> Int64 {
  match s {
    Alpha(v) => add_mod(mul_small(v, 97L), 101L)
    Beta(a, b) => mix2(add_mod(a, 13L), add_mod(b, 29L))
    Gamma(g) => add_mod(mul_small(norm(g), 193L), 4099L)
  }
}

///|
pub fn step_seed(s : SeedKind, k : Int64) -> SeedKind {
  let w = lane_weight(lane_from_index(k))
  match s {
    Alpha(v) => Beta(add_mod(v, w), mul_small(k, 7L))
    Beta(a, b) => Gamma(mix2(add_mod(a, w), b))
    Gamma(g) => Alpha(add_mod(g, mul_small(w, 13L)))
  }
}

///|
fn walk_seeds(
  s : SeedKind,
  lane : Lane,
  remaining : Int64,
  acc : Int64,
) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let next_s = step_seed(s, remaining)
    let next_l = next_lane(lane)
    let delta = add_mod(score_seed(next_s), lane_weight(next_l))
    walk_seeds(next_s, next_l, remaining - 1L, mix2(acc, delta))
  }
}

///|
pub fn base_digest(seed : Int64) -> Int64 {
  let s0 = Alpha(norm(seed))
  let l0 = lane_from_index(seed)
  let a = walk_seeds(s0, l0, 2L, 17L)
  let b = walk_seeds(Beta(add_mod(seed, 5L), 19L), next_lane(l0), 2L, 31L)
  let c = walk_seeds(Gamma(add_mod(seed, 11L)), West, 1L, 47L)
  mix3(a, b, c)
}
`

export const mbtP01Math = `///|
/// Layer 1: arithmetic expression AST and bounded polynomial recurrence
pub(all) enum ArithOp {
  OpPlus
  OpMinus
  OpScale(Int64)
  OpTwist(Int64)
}

///|
pub(all) enum Term {
  Lit(Int64)
  PairTerm(ArithOp, Int64, Int64)
  FoldTerm(ArithOp, Int64)
}

///|
pub fn eval_op(op : ArithOp, a : Int64, b : Int64) -> Int64 {
  match op {
    OpPlus => @p00.add_mod(a, b)
    OpMinus => @p00.sub_mod(a, b)
    OpScale(k) => @p00.add_mod(@p00.mul_small(a, k), @p00.mul_small(b, 3L))
    OpTwist(k) => @p00.mix2(@p00.add_mod(a, k), @p00.add_mod(b, 19L))
  }
}

///|
pub fn choose_op(idx : Int64) -> ArithOp {
  let r = @p00.norm(idx) % 4L
  if r == 0L {
    OpPlus
  } else if r == 1L {
    OpMinus
  } else if r == 2L {
    OpScale(5L + (r + idx) % 11L)
  } else {
    OpTwist(7L + idx % 17L)
  }
}

///|
pub fn eval_term(t : Term) -> Int64 {
  match t {
    Lit(v) => @p00.norm(v)
    PairTerm(op, a, b) => eval_op(op, a, b)
    FoldTerm(op, x) => {
      let base = @p00.base_digest(x)
      eval_op(op, base, @p00.norm(x))
    }
  }
}

///|
fn poly_loop(x : Int64, step : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let op = choose_op(step + remaining)
    let next_x = @p00.add_mod(@p00.mul_small(x, 31L), @p00.add_mod(step, 13L))
    let term_val = eval_term(PairTerm(op, next_x, acc))
    poly_loop(next_x, step + 3L, remaining - 1L, @p00.mix2(acc, term_val))
  }
}

///|
pub fn iter_poly(seed : Int64, rounds : Int64) -> Int64 {
  let s = @p00.norm(seed)
  let n = if rounds < 1L { 1L } else if rounds > 12L { 12L } else { rounds }
  poly_loop(s, 1L, n, @p00.add_mod(s, 97L))
}

///|
fn series_loop(k : Int64, n : Int64, acc : Int64) -> Int64 {
  if k > n {
    acc
  } else {
    let t1 = eval_term(Lit(@p00.mul_small(k, 17L)))
    let t2 = eval_term(FoldTerm(choose_op(k), @p00.add_mod(acc, k)))
    let combined = @p00.add_mod(t1, @p00.mul_small(t2, 5L))
    series_loop(k + 1L, n, @p00.add_mod(acc, combined))
  }
}

///|
pub fn series_sum(seed : Int64) -> Int64 {
  let start = @p00.norm(seed) % 5L
  series_loop(start, start + 1L, @p00.norm(seed))
}

///|
pub fn math_kernel(a : Int64, b : Int64) -> Int64 {
  let p = iter_poly(a, 2L)
  let s = series_sum(b)
  let d = @p00.score_seed(@p00.step_seed(@p00.Beta(a, b), 3L))
  @p00.mix3(p, s, d)
}

///|
pub fn weighted_step(val : Int64, w : Int64) -> Int64 {
  let n = @p00.norm(w) % 19L + 1L
  eval_op(OpScale(n), val, @p00.lane_weight(@p00.lane_from_index(val)))
}

///|
pub fn math_digest(seed : Int64) -> Int64 {
  let k1 = math_kernel(seed, @p00.add_mod(seed, 41L))
  let k2 = weighted_step(k1, @p00.base_digest(seed))
  @p00.mix2(k1, k2)
}
`

export const mbtP02Types = `///|
/// Layer 1: domain tags, node shapes, and metadata transformations
pub(all) enum Tag {
  TagCore
  TagEdge
  TagLeaf
  TagRoot
}

///|
pub(all) enum NodeShape {
  Scalar(Int64)
  Pair(Int64, Int64)
  Triple(Int64, Int64, Int64)
  Tagged(Tag, Int64)
}

///|
pub(all) enum Meta {
  MetaInfo(Tag, Int64, Int64)
}

///|
pub fn tag_from_int(x : Int64) -> Tag {
  let r = @p00.norm(x) % 4L
  if r == 0L {
    TagCore
  } else if r == 1L {
    TagEdge
  } else if r == 2L {
    TagLeaf
  } else {
    TagRoot
  }
}

///|
pub fn tag_weight(tag : Tag) -> Int64 {
  match tag {
    TagCore => 17L
    TagEdge => 31L
    TagLeaf => 47L
    TagRoot => 71L
  }
}

///|
pub fn rotate_tag(tag : Tag) -> Tag {
  match tag {
    TagCore => TagEdge
    TagEdge => TagLeaf
    TagLeaf => TagRoot
    TagRoot => TagCore
  }
}

///|
pub fn shape_score(s : NodeShape) -> Int64 {
  match s {
    Scalar(v) => @p00.add_mod(@p00.mul_small(v, 19L), 7L)
    Pair(a, b) => @p00.mix2(a, b)
    Triple(a, b, c) => @p00.mix3(a, b, c)
    Tagged(t, v) => @p00.add_mod(@p00.mul_small(v, tag_weight(t)), 251L)
  }
}

///|
pub fn build_meta(seed : Int64) -> Meta {
  let t = tag_from_int(seed)
  let l = @p00.lane_from_index(@p00.add_mod(seed, 3L))
  let rev = @p00.add_mod(@p00.mul_small(seed, 13L), @p00.lane_weight(l))
  MetaInfo(t, rev, @p00.base_digest(seed))
}

///|
pub fn transform_meta(m : Meta, k : Int64) -> Meta {
  match m {
    MetaInfo(t, rev, digest) => {
      let next_t = rotate_tag(t)
      let next_rev = @p00.add_mod(rev, @p00.mul_small(k, tag_weight(next_t)))
      let next_digest = @p00.mix2(digest, @p00.score_seed(@p00.Gamma(next_rev)))
      MetaInfo(next_t, next_rev, next_digest)
    }
  }
}

///|
pub fn meta_score(m : Meta) -> Int64 {
  match m {
    MetaInfo(t, rev, digest) => @p00.mix3(tag_weight(t), rev, digest)
  }
}

///|
pub fn classify(seed : Int64) -> NodeShape {
  let n = @p00.norm(seed)
  let r = n % 4L
  if r == 0L {
    Scalar(n)
  } else if r == 1L {
    Pair(n, @p00.add_mod(n, 23L))
  } else if r == 2L {
    Triple(n, @p00.add_mod(n, 37L), @p00.add_mod(n, 59L))
  } else {
    Tagged(tag_from_int(n), @p00.add_mod(n, 83L))
  }
}

///|
fn types_loop(m : Meta, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let next_m = transform_meta(m, remaining)
    let sh = classify(@p00.add_mod(acc, remaining))
    let delta = @p00.mix2(meta_score(next_m), shape_score(sh))
    types_loop(next_m, remaining - 1L, @p00.add_mod(acc, delta))
  }
}

///|
pub fn types_digest(seed : Int64) -> Int64 {
  let m0 = build_meta(seed)
  let total = types_loop(m0, 2L, @p00.norm(seed))
  @p00.mix2(total, shape_score(Tagged(tag_from_int(total), seed)))
}
`

export const mbtP03Codec = `///|
/// Layer 2: framing, wire tags, and rolling checksum codec
pub(all) enum WireTag {
  WireInt
  WirePair
  WireMeta
}

///|
pub(all) enum Frame {
  FrameVal(WireTag, Int64, Int64)
}

///|
pub fn wire_weight(wt : WireTag) -> Int64 {
  match wt {
    WireInt => 29L
    WirePair => 53L
    WireMeta => 89L
  }
}

///|
pub fn wire_from_tag(t : @p02.Tag) -> WireTag {
  match t {
    TagCore => WireInt
    TagEdge => WirePair
    TagLeaf => WireMeta
    TagRoot => WirePair
  }
}

///|
pub fn crc_step(acc : Int64, byte_val : Int64) -> Int64 {
  let safe = if byte_val < 0L { 0L - byte_val } else { byte_val }
  let b = safe % 997L
  let shifted = @p01.weighted_step(acc, b + 3L)
  let r = (shifted + b * 251L + 17L) % ${MODULUS_TEXT}L
  if r < 0L {
    r + ${MODULUS_TEXT}L
  } else {
    r
  }
}

///|
pub fn encode_frame(seed : Int64) -> Frame {
  let sh = @p02.classify(seed)
  let wt = match sh {
    Scalar(_) => WireInt
    Pair(_, _) => WirePair
    Triple(_, _, _) => WirePair
    Tagged(t, _) => wire_from_tag(t)
  }
  let payload = @p01.math_kernel(seed, @p02.shape_score(sh))
  let tag_code = wire_weight(wt)
  let chk = crc_step(payload, tag_code)
  FrameVal(wt, payload, chk)
}

///|
pub fn decode_weight(f : Frame) -> Int64 {
  match f {
    FrameVal(wt, payload, chk) => {
      let w = wire_weight(wt)
      let base = @p01.eval_term(@p01.PairTerm(@p01.OpScale(w), payload, chk))
      crc_step(base, w)
    }
  }
}

///|
pub fn pack_pair(a : Int64, b : Int64) -> Int64 {
  let fa = encode_frame(a)
  let fb = encode_frame(b)
  let da = decode_weight(fa)
  let db = decode_weight(fb)
  crc_step(da, db % 991L)
}

///|
fn codec_loop(cur : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let fr = encode_frame(cur)
    let w = decode_weight(fr)
    let next_cur = @p01.iter_poly(cur + remaining, 2L)
    codec_loop(next_cur, remaining - 1L, crc_step(acc + w, remaining))
  }
}

///|
pub fn codec_pass(seed : Int64) -> Int64 {
  let start = @p02.types_digest(seed)
  let inner = codec_loop(start, 2L, start)
  let paired = pack_pair(inner, seed)
  crc_step(paired, 43L)
}

///|
pub fn codec_digest(seed : Int64) -> Int64 {
  let p = codec_pass(seed)
  let m = @p02.meta_score(@p02.build_meta(p))
  crc_step(p, m % 977L)
}
`
