import { MODULUS_TEXT } from './dag-spec.ts'

export const bloodP00Base = `namespace p00_base

@derive(Copy)
pub enum SeedKind {
    Alpha(i64),
    Beta(i64, i64),
    Gamma(i64),
}

@derive(Copy)
pub enum Lane {
    North,
    East,
    South,
    West,
}

pub fn mod_val() -> i64 {
    ${MODULUS_TEXT}i64
}

pub fn norm(x: i64) -> i64 {
    let m = mod_val()
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

pub fn add_mod(a: i64, b: i64) -> i64 {
    norm(norm(a) + norm(b))
}

pub fn sub_mod(a: i64, b: i64) -> i64 {
    norm(norm(a) - norm(b))
}

pub fn mul_small(a: i64, k: i64) -> i64 {
    norm(norm(a) * norm(k))
}

pub fn mix2(a: i64, b: i64) -> i64 {
    let x = add_mod(mul_small(a, 131i64), mul_small(b, 257i64))
    let y = add_mod(x, 104729i64)
    if y % 2i64 == 0i64 {
        add_mod(y, mul_small(a % 997i64, 17i64))
    } else {
        add_mod(y, mul_small(b % 991i64, 29i64))
    }
}

pub fn mix3(a: i64, b: i64, c: i64) -> i64 {
    mix2(mix2(a, b), add_mod(mul_small(c, 389i64), 7919i64))
}

pub fn lane_weight(lane: Lane) -> i64 {
    match lane {
        .North => 11i64,
        .East => 23i64,
        .South => 37i64,
        .West => 53i64,
    }
}

pub fn next_lane(lane: Lane) -> Lane {
    match lane {
        .North => .East,
        .East => .South,
        .South => .West,
        .West => .North,
    }
}

pub fn lane_from_index(i: i64) -> Lane {
    match norm(i) % 4i64 {
        0i64 => .North,
        1i64 => .East,
        2i64 => .South,
        _ => .West,
    }
}

pub fn score_seed(s: SeedKind) -> i64 {
    match s {
        .Alpha(v) => add_mod(mul_small(v, 97i64), 101i64),
        .Beta(a, b) => mix2(add_mod(a, 13i64), add_mod(b, 29i64)),
        .Gamma(g) => add_mod(mul_small(norm(g), 193i64), 4099i64),
    }
}

pub fn step_seed(s: SeedKind, k: i64) -> SeedKind {
    let w = lane_weight(lane_from_index(k))
    match s {
        .Alpha(v) => .Beta(add_mod(v, w), mul_small(k, 7i64)),
        .Beta(a, b) => .Gamma(mix2(add_mod(a, w), b)),
        .Gamma(g) => .Alpha(add_mod(g, mul_small(w, 13i64))),
    }
}

fn walk_seeds(s0: SeedKind, lane0: Lane, rem0: i64, acc0: i64) -> i64 {
    loop (s: SeedKind = s0, lane: Lane = lane0, rem: i64 = rem0, acc: i64 = acc0) {
        if rem <= 0i64 {
            break acc
        }
        let next_s = step_seed(s, rem)
        let next_l = next_lane(lane)
        let delta = add_mod(score_seed(next_s), lane_weight(next_l))
        continue(next_s, next_l, rem - 1i64, mix2(acc, delta))
    }
}

pub fn base_digest(seed: i64) -> i64 {
    let s0 = SeedKind.Alpha(norm(seed))
    let l0 = lane_from_index(seed)
    let a = walk_seeds(s0, l0, 2i64, 17i64)
    let b = walk_seeds(SeedKind.Beta(add_mod(seed, 5i64), 19i64), next_lane(l0), 2i64, 31i64)
    let c = walk_seeds(SeedKind.Gamma(add_mod(seed, 11i64)), Lane.West, 1i64, 47i64)
    mix3(a, b, c)
}
`

export const bloodP01Math = `namespace p01_math

@derive(Copy)
pub enum ArithOp {
    OpPlus,
    OpMinus,
    OpScale(i64),
    OpTwist(i64),
}

@derive(Copy)
pub enum Term {
    Lit(i64),
    PairTerm(ArithOp, i64, i64),
    FoldTerm(ArithOp, i64),
}

pub fn eval_op(op: ArithOp, a: i64, b: i64) -> i64 {
    match op {
        .OpPlus => p00_base.add_mod(a, b),
        .OpMinus => p00_base.sub_mod(a, b),
        .OpScale(k) => p00_base.add_mod(p00_base.mul_small(a, k), p00_base.mul_small(b, 3i64)),
        .OpTwist(k) => p00_base.mix2(p00_base.add_mod(a, k), p00_base.add_mod(b, 19i64)),
    }
}

pub fn choose_op(idx: i64) -> ArithOp {
    let r = p00_base.norm(idx) % 4i64
    match r {
        0i64 => .OpPlus,
        1i64 => .OpMinus,
        2i64 => .OpScale(5i64 + (r + idx) % 11i64),
        _ => .OpTwist(7i64 + idx % 17i64),
    }
}

pub fn eval_term(t: Term) -> i64 {
    match t {
        .Lit(v) => p00_base.norm(v),
        .PairTerm(op, a, b) => eval_op(op, a, b),
        .FoldTerm(op, x) => eval_op(op, p00_base.base_digest(x), p00_base.norm(x)),
    }
}

pub fn iter_poly(seed: i64, rounds: i64) -> i64 {
    let s = p00_base.norm(seed)
    let rem0 = if rounds < 1i64 { 1i64 } else if rounds > 12i64 { 12i64 } else { rounds }
    loop (rem: i64 = rem0, x: i64 = s, step: i64 = 1i64, acc: i64 = p00_base.add_mod(s, 97i64)) {
        if rem <= 0i64 {
            break acc
        }
        let op = choose_op(step + rem)
        let nx = p00_base.add_mod(p00_base.mul_small(x, 31i64), p00_base.add_mod(step, 13i64))
        let tv = eval_term(Term.PairTerm(op, nx, acc))
        continue(rem - 1i64, nx, step + 3i64, p00_base.mix2(acc, tv))
    }
}

pub fn series_sum(seed: i64) -> i64 {
    let start = p00_base.norm(seed) % 5i64
    let end = start + 1i64
    loop (k: i64 = start, acc: i64 = p00_base.norm(seed)) {
        if k > end {
            break acc
        }
        let t1 = eval_term(Term.Lit(p00_base.mul_small(k, 17i64)))
        let t2 = eval_term(Term.FoldTerm(choose_op(k), p00_base.add_mod(acc, k)))
        continue(k + 1i64, p00_base.add_mod(acc, p00_base.add_mod(t1, p00_base.mul_small(t2, 5i64))))
    }
}

pub fn math_kernel(a: i64, b: i64) -> i64 {
    let p = iter_poly(a, 2i64)
    let s = series_sum(b)
    let d = p00_base.score_seed(p00_base.step_seed(p00_base.SeedKind.Beta(a, b), 3i64))
    p00_base.mix3(p, s, d)
}

pub fn weighted_step(val: i64, w: i64) -> i64 {
    let n = p00_base.norm(w) % 19i64 + 1i64
    eval_op(ArithOp.OpScale(n), val, p00_base.lane_weight(p00_base.lane_from_index(val)))
}

pub fn math_digest(seed: i64) -> i64 {
    let k1 = math_kernel(seed, p00_base.add_mod(seed, 41i64))
    let k2 = weighted_step(k1, p00_base.base_digest(seed))
    p00_base.mix2(k1, k2)
}
`

export const bloodP02Types = `namespace p02_types

@derive(Copy)
pub enum Tag {
    TagCore,
    TagEdge,
    TagLeaf,
    TagRoot,
}

@derive(Copy)
pub enum NodeShape {
    Scalar(i64),
    Pair(i64, i64),
    Triple(i64, i64, i64),
    Tagged(Tag, i64),
}

@derive(Copy)
pub struct Meta {
    tag: Tag,
    rev: i64,
    digest: i64,
}

pub fn tag_from_int(x: i64) -> Tag {
    match p00_base.norm(x) % 4i64 {
        0i64 => .TagCore,
        1i64 => .TagEdge,
        2i64 => .TagLeaf,
        _ => .TagRoot,
    }
}

pub fn tag_weight(t: Tag) -> i64 {
    match t {
        .TagCore => 17i64,
        .TagEdge => 31i64,
        .TagLeaf => 47i64,
        .TagRoot => 71i64,
    }
}

pub fn rotate_tag(t: Tag) -> Tag {
    match t {
        .TagCore => .TagEdge,
        .TagEdge => .TagLeaf,
        .TagLeaf => .TagRoot,
        .TagRoot => .TagCore,
    }
}

pub fn shape_score(s: NodeShape) -> i64 {
    match s {
        .Scalar(v) => p00_base.add_mod(p00_base.mul_small(v, 19i64), 7i64),
        .Pair(a, b) => p00_base.mix2(a, b),
        .Triple(a, b, c) => p00_base.mix3(a, b, c),
        .Tagged(t, v) => p00_base.add_mod(p00_base.mul_small(v, tag_weight(t)), 251i64),
    }
}

pub fn build_meta(seed: i64) -> Meta {
    let tag = tag_from_int(seed)
    let lane = p00_base.lane_from_index(p00_base.add_mod(seed, 3i64))
    let rev = p00_base.add_mod(p00_base.mul_small(seed, 13i64), p00_base.lane_weight(lane))
    Meta { tag: tag, rev: rev, digest: p00_base.base_digest(seed) }
}

pub fn meta_score(m: Meta) -> i64 {
    p00_base.mix3(tag_weight(m.tag), m.rev, m.digest)
}

pub fn classify(seed: i64) -> NodeShape {
    let n = p00_base.norm(seed)
    match n % 4i64 {
        0i64 => .Scalar(n),
        1i64 => .Pair(n, p00_base.add_mod(n, 23i64)),
        2i64 => .Triple(n, p00_base.add_mod(n, 37i64), p00_base.add_mod(n, 59i64)),
        _ => .Tagged(tag_from_int(n), p00_base.add_mod(n, 83i64)),
    }
}

fn step_types(m: Meta, acc: i64, rem: i64) -> (Meta, i64) {
    let nt = rotate_tag(m.tag)
    let nr = p00_base.add_mod(m.rev, p00_base.mul_small(rem, tag_weight(nt)))
    let nd = p00_base.mix2(m.digest, p00_base.score_seed(p00_base.SeedKind.Gamma(nr)))
    let nm = Meta { tag: nt, rev: nr, digest: nd }
    let sh = classify(p00_base.add_mod(acc, rem))
    let nacc = p00_base.add_mod(acc, p00_base.mix2(meta_score(nm), shape_score(sh)))
    (nm, nacc)
}

pub fn types_digest(seed: i64) -> i64 {
    let m0 = build_meta(seed)
    let s1 = step_types(m0, p00_base.norm(seed), 2i64)
    let s2 = step_types(s1.0, s1.1, 1i64)
    p00_base.mix2(s2.1, shape_score(NodeShape.Tagged(tag_from_int(s2.1), seed)))
}
`

export const bloodP03Codec = `namespace p03_codec

@derive(Copy)
pub enum WireTag {
    WireInt,
    WirePair,
    WireMeta,
}

@derive(Copy)
pub struct Frame {
    wt: WireTag,
    payload: i64,
    chk: i64,
}

fn abs64(x: i64) -> i64 {
    if x < 0i64 { 0i64 - x } else { x }
}

fn norm_mod(x: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

pub fn wire_weight(wt: WireTag) -> i64 {
    match wt {
        .WireInt => 29i64,
        .WirePair => 53i64,
        .WireMeta => 89i64,
    }
}

pub fn wire_from_tag(t: p02_types.Tag) -> WireTag {
    match t {
        .TagCore => .WireInt,
        .TagLeaf => .WireMeta,
        _ => .WirePair,
    }
}

pub fn crc_step(acc: i64, byte_val: i64) -> i64 {
    let b = abs64(byte_val) % 997i64
    let shifted = p01_math.weighted_step(acc, b + 3i64)
    norm_mod(shifted + b * 251i64 + 17i64)
}

pub fn encode_frame(seed: i64) -> Frame {
    let sh = p02_types.classify(seed)
    let wt = match sh {
        .Scalar(_) => WireTag.WireInt,
        .Tagged(t, _) => wire_from_tag(t),
        _ => WireTag.WirePair,
    }
    let payload = p01_math.math_kernel(seed, p02_types.shape_score(sh))
    let chk = crc_step(payload, wire_weight(wt))
    Frame { wt: wt, payload: payload, chk: chk }
}

pub fn decode_weight(f: Frame) -> i64 {
    let w = wire_weight(f.wt)
    let base = p01_math.eval_term(p01_math.Term.PairTerm(p01_math.ArithOp.OpScale(w), f.payload, f.chk))
    crc_step(base, w)
}

pub fn pack_pair(a: i64, b: i64) -> i64 {
    crc_step(decode_weight(encode_frame(a)), decode_weight(encode_frame(b)) % 991i64)
}

pub fn codec_pass(seed: i64) -> i64 {
    let start = p02_types.types_digest(seed)
    let w1 = decode_weight(encode_frame(start))
    let cur1 = p01_math.iter_poly(start + 2i64, 2i64)
    let acc1 = crc_step(start + w1, 2i64)
    let w2 = decode_weight(encode_frame(cur1))
    let acc2 = crc_step(acc1 + w2, 1i64)
    crc_step(pack_pair(acc2, seed), 43i64)
}

pub fn codec_digest(seed: i64) -> i64 {
    let p = codec_pass(seed)
    let m = p02_types.meta_score(p02_types.build_meta(p))
    crc_step(p, m % 977i64)
}
`

export const bloodP04Graph = `namespace p04_graph

@derive(Copy)
pub enum VisitState {
    Unseen,
    Open(i64),
    Closed(i64),
}

@derive(Copy)
pub enum Edge {
    Directed(i64, i64, i64),
    Skip(i64, i64),
}

pub fn edge_cost(e: Edge) -> i64 {
    match e {
        .Directed(s, d, w) => p01_math.weighted_step(p00_base.mix2(s, d), w),
        .Skip(d, boost) => p00_base.add_mod(p00_base.mul_small(d, 19i64), p02_types.shape_score(p02_types.NodeShape.Scalar(boost))),
    }
}

fn relax(st: VisitState, e: Edge) -> VisitState {
    let c = edge_cost(e)
    match st {
        .Unseen => .Open(c),
        .Open(prev) => if c < prev {
            .Open(c)
        } else {
            .Closed(p00_base.add_mod(prev, p00_base.norm(c) % 977i64))
        },
        .Closed(prev) => .Closed(p00_base.mix2(prev, c)),
    }
}

fn state_value(st: VisitState) -> i64 {
    match st {
        .Unseen => 0i64,
        .Open(v) => p00_base.add_mod(v, 13i64),
        .Closed(v) => p00_base.add_mod(p00_base.mul_small(v, 3i64), 29i64),
    }
}

fn make_edge(idx: i64, seed: i64) -> Edge {
    match p00_base.norm(idx + seed) % 3i64 {
        0i64 => .Directed(idx, p00_base.add_mod(seed, idx), idx % 17i64 + 2i64),
        1i64 => .Directed(p00_base.add_mod(seed, 5i64), idx, p02_types.tag_weight(p02_types.tag_from_int(idx))),
        _ => .Skip(p00_base.add_mod(seed, idx), idx * 7i64 + 3i64),
    }
}

fn walk_depth(st0: VisitState, seed0: i64, rem0: i64, acc0: i64) -> i64 {
    loop (st: VisitState = st0, seed: i64 = seed0, rem: i64 = rem0, acc: i64 = acc0) {
        if rem <= 0i64 {
            break p00_base.add_mod(acc, state_value(st))
        }
        let nst = relax(st, make_edge(rem, seed))
        let nacc = p00_base.add_mod(acc, p00_base.mix2(state_value(nst), p01_math.series_sum(rem)))
        continue(nst, p00_base.add_mod(seed, 11i64), rem - 1i64, nacc)
    }
}

pub fn branch_score(seed: i64) -> i64 {
    let s1 = walk_depth(VisitState.Unseen, seed, 2i64, 0i64)
    let s2 = walk_depth(VisitState.Open(p02_types.types_digest(seed)), p00_base.add_mod(seed, 7i64), 1i64, s1)
    let s3 = walk_depth(VisitState.Closed(p00_base.base_digest(seed)), p00_base.add_mod(seed, 19i64), 1i64, s2)
    p00_base.mix3(s1, s2, s3)
}

pub fn graph_step(node: i64, w: i64) -> i64 {
    let e1 = Edge.Directed(node, p00_base.add_mod(node, w), 5i64)
    let e2 = Edge.Skip(w, node)
    p00_base.mix2(edge_cost(e1), edge_cost(e2))
}

pub fn graph_digest(seed: i64) -> i64 {
    let b = branch_score(seed)
    p00_base.mix2(b, graph_step(b, p01_math.math_digest(seed)))
}
`

export const bloodP05Filter = `namespace p05_filter

@derive(Copy)
pub enum Verdict {
    Keep(i64),
    Trim(i64),
    Drop,
}

@derive(Copy)
pub enum Predicate {
    ModZero(i64),
    Above(i64),
    Below(i64),
    Band(i64, i64),
}

fn abs64(x: i64) -> i64 {
    if x < 0i64 { 0i64 - x } else { x }
}

fn norm_mod(x: i64) -> i64 {
    let m = ${MODULUS_TEXT}i64
    let r = x % m
    if r < 0i64 { r + m } else { r }
}

pub fn eval_pred(pred: Predicate, x: i64) -> Verdict {
    let sx = abs64(x)
    match pred {
        .ModZero(k) => {
            let d = if k <= 0i64 { 2i64 } else { k }
            if sx % d == 0i64 { .Keep(sx + d) } else { .Drop }
        },
        .Above(lim) => if sx > lim { .Keep(sx) } else { .Trim(lim) },
        .Below(lim) => if sx < lim { .Keep(lim - sx) } else { .Drop },
        .Band(lo, hi) => if sx >= lo && sx <= hi { .Keep(sx) } else { .Trim(lo + hi) },
    }
}

pub fn apply_verdict(v: Verdict, acc: i64) -> i64 {
    match v {
        .Keep(x) => norm_mod(acc + x * 7i64 + 11i64),
        .Trim(x) => norm_mod(acc + (x % 991i64) * 13i64 + 5i64),
        .Drop => norm_mod(acc + 37i64),
    }
}

pub fn pick_pred(i: i64) -> Predicate {
    match abs64(i) % 4i64 {
        0i64 => .ModZero(3i64),
        1i64 => .Above(500i64),
        2i64 => .Below(500000000000i64),
        _ => .Band(100i64, 900000000000i64),
    }
}

pub fn filter_score(seed: i64) -> i64 {
    let decoded = p03_codec.decode_weight(p03_codec.encode_frame(seed))
    let gr = p04_graph.graph_step(decoded, seed)
    let sh = p02_types.shape_score(p02_types.classify(gr))
    let a1 = apply_verdict(eval_pred(pick_pred(seed), decoded), 19i64)
    let a2 = apply_verdict(eval_pred(pick_pred(seed + 1i64), gr), a1)
    apply_verdict(eval_pred(pick_pred(seed + 2i64), sh), a2)
}

pub fn window_filter(seed: i64) -> i64 {
    let cur0 = p04_graph.graph_step(p04_graph.branch_score(seed), p03_codec.codec_pass(seed))
    let acc0 = p02_types.types_digest(seed)
    let sc1 = filter_score(cur0 + 2i64)
    let acc1 = apply_verdict(eval_pred(pick_pred(2i64), sc1), acc0)
    let cur1 = p03_codec.crc_step(cur0, sc1 % 997i64)
    let sc2 = filter_score(cur1 + 1i64)
    apply_verdict(eval_pred(pick_pred(1i64), sc2), acc1)
}

pub fn filter_digest(seed: i64) -> i64 {
    let w = window_filter(seed)
    norm_mod(w * 3i64 + filter_score(w) * 5i64 + 97i64)
}
`
