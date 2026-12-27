import { MODULUS_TEXT } from './dag-spec.ts'

export const rustP00Base = `pub const MOD_VAL: i64 = ${MODULUS_TEXT};

pub enum SeedKind {
    Alpha(i64),
    Beta(i64, i64),
    Gamma(i64),
}

#[derive(Clone, Copy)]
pub enum Lane {
    North,
    East,
    South,
    West,
}

pub fn norm(x: i64) -> i64 {
    x.rem_euclid(MOD_VAL)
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
    let x = add_mod(mul_small(a, 131), mul_small(b, 257));
    let y = add_mod(x, 104_729);
    if y % 2 == 0 {
        add_mod(y, mul_small(a % 997, 17))
    } else {
        add_mod(y, mul_small(b % 991, 29))
    }
}

pub fn mix3(a: i64, b: i64, c: i64) -> i64 {
    mix2(mix2(a, b), add_mod(mul_small(c, 389), 7_919))
}

pub fn lane_weight(lane: Lane) -> i64 {
    match lane {
        Lane::North => 11,
        Lane::East => 23,
        Lane::South => 37,
        Lane::West => 53,
    }
}

pub fn next_lane(lane: Lane) -> Lane {
    match lane {
        Lane::North => Lane::East,
        Lane::East => Lane::South,
        Lane::South => Lane::West,
        Lane::West => Lane::North,
    }
}

pub fn lane_from_index(i: i64) -> Lane {
    match norm(i) % 4 {
        0 => Lane::North,
        1 => Lane::East,
        2 => Lane::South,
        _ => Lane::West,
    }
}

pub fn score_seed(s: &SeedKind) -> i64 {
    match *s {
        SeedKind::Alpha(v) => add_mod(mul_small(v, 97), 101),
        SeedKind::Beta(a, b) => mix2(add_mod(a, 13), add_mod(b, 29)),
        SeedKind::Gamma(g) => add_mod(mul_small(norm(g), 193), 4_099),
    }
}

pub fn step_seed(s: SeedKind, k: i64) -> SeedKind {
    let w = lane_weight(lane_from_index(k));
    match s {
        SeedKind::Alpha(v) => SeedKind::Beta(add_mod(v, w), mul_small(k, 7)),
        SeedKind::Beta(a, b) => SeedKind::Gamma(mix2(add_mod(a, w), b)),
        SeedKind::Gamma(g) => SeedKind::Alpha(add_mod(g, mul_small(w, 13))),
    }
}

fn walk_seeds(mut s: SeedKind, mut lane: Lane, mut remaining: i64, mut acc: i64) -> i64 {
    while remaining > 0 {
        s = step_seed(s, remaining);
        lane = next_lane(lane);
        let delta = add_mod(score_seed(&s), lane_weight(lane));
        acc = mix2(acc, delta);
        remaining -= 1;
    }
    acc
}

pub fn base_digest(seed: i64) -> i64 {
    let s0 = SeedKind::Alpha(norm(seed));
    let l0 = lane_from_index(seed);
    let a = walk_seeds(s0, l0, 2, 17);
    let b = walk_seeds(SeedKind::Beta(add_mod(seed, 5), 19), next_lane(l0), 2, 31);
    let c = walk_seeds(SeedKind::Gamma(add_mod(seed, 11)), Lane::West, 1, 47);
    mix3(a, b, c)
}
`

export const rustP01Math = `pub enum ArithOp {
    OpPlus,
    OpMinus,
    OpScale(i64),
    OpTwist(i64),
}
pub enum Term {
    Lit(i64),
    PairTerm(ArithOp, i64, i64),
    FoldTerm(ArithOp, i64),
}

pub fn eval_op(op: ArithOp, a: i64, b: i64) -> i64 {
    match op {
        ArithOp::OpPlus => p00_base::add_mod(a, b),
        ArithOp::OpMinus => p00_base::sub_mod(a, b),
        ArithOp::OpScale(k) => {
            p00_base::add_mod(p00_base::mul_small(a, k), p00_base::mul_small(b, 3))
        }
        ArithOp::OpTwist(k) => p00_base::mix2(p00_base::add_mod(a, k), p00_base::add_mod(b, 19)),
    }
}

pub fn choose_op(idx: i64) -> ArithOp {
    let r = p00_base::norm(idx) % 4;
    match r {
        0 => ArithOp::OpPlus,
        1 => ArithOp::OpMinus,
        2 => ArithOp::OpScale(5 + (r + idx) % 11),
        _ => ArithOp::OpTwist(7 + idx % 17),
    }
}

pub fn eval_term(t: Term) -> i64 {
    match t {
        Term::Lit(v) => p00_base::norm(v),
        Term::PairTerm(op, a, b) => eval_op(op, a, b),
        Term::FoldTerm(op, x) => eval_op(op, p00_base::base_digest(x), p00_base::norm(x)),
    }
}

pub fn iter_poly(seed: i64, rounds: i64) -> i64 {
    let s = p00_base::norm(seed);
    let mut rem = rounds.clamp(1, 12);
    let mut x = s;
    let mut step = 1_i64;
    let mut acc = p00_base::add_mod(s, 97);
    while rem > 0 {
        let op = choose_op(step + rem);
        x = p00_base::add_mod(p00_base::mul_small(x, 31), p00_base::add_mod(step, 13));
        let tv = eval_term(Term::PairTerm(op, x, acc));
        acc = p00_base::mix2(acc, tv);
        step += 3;
        rem -= 1;
    }
    acc
}

pub fn series_sum(seed: i64) -> i64 {
    let start = p00_base::norm(seed) % 5;
    let end = start + 1;
    let mut k = start;
    let mut acc = p00_base::norm(seed);
    while k <= end {
        let t1 = eval_term(Term::Lit(p00_base::mul_small(k, 17)));
        let t2 = eval_term(Term::FoldTerm(choose_op(k), p00_base::add_mod(acc, k)));
        acc = p00_base::add_mod(acc, p00_base::add_mod(t1, p00_base::mul_small(t2, 5)));
        k += 1;
    }
    acc
}

pub fn math_kernel(a: i64, b: i64) -> i64 {
    let p = iter_poly(a, 2);
    let s = series_sum(b);
    let d = p00_base::score_seed(&p00_base::step_seed(p00_base::SeedKind::Beta(a, b), 3));
    p00_base::mix3(p, s, d)
}

pub fn weighted_step(val: i64, w: i64) -> i64 {
    let n = p00_base::norm(w) % 19 + 1;
    eval_op(
        ArithOp::OpScale(n),
        val,
        p00_base::lane_weight(p00_base::lane_from_index(val)),
    )
}

pub fn math_digest(seed: i64) -> i64 {
    let k1 = math_kernel(seed, p00_base::add_mod(seed, 41));
    let k2 = weighted_step(k1, p00_base::base_digest(seed));
    p00_base::mix2(k1, k2)
}
`

export const rustP02Types = `#[derive(Clone, Copy)]
pub enum Tag {
    TagCore,
    TagEdge,
    TagLeaf,
    TagRoot,
}
pub enum NodeShape {
    Scalar(i64),
    Pair(i64, i64),
    Triple(i64, i64, i64),
    Tagged(Tag, i64),
}
pub struct Meta {
    pub tag: Tag,
    pub rev: i64,
    pub digest: i64,
}

pub fn tag_from_int(x: i64) -> Tag {
    match p00_base::norm(x) % 4 {
        0 => Tag::TagCore,
        1 => Tag::TagEdge,
        2 => Tag::TagLeaf,
        _ => Tag::TagRoot,
    }
}

pub fn tag_weight(t: Tag) -> i64 {
    match t {
        Tag::TagCore => 17,
        Tag::TagEdge => 31,
        Tag::TagLeaf => 47,
        Tag::TagRoot => 71,
    }
}

pub fn rotate_tag(t: Tag) -> Tag {
    match t {
        Tag::TagCore => Tag::TagEdge,
        Tag::TagEdge => Tag::TagLeaf,
        Tag::TagLeaf => Tag::TagRoot,
        Tag::TagRoot => Tag::TagCore,
    }
}

pub fn shape_score(s: &NodeShape) -> i64 {
    match *s {
        NodeShape::Scalar(v) => p00_base::add_mod(p00_base::mul_small(v, 19), 7),
        NodeShape::Pair(a, b) => p00_base::mix2(a, b),
        NodeShape::Triple(a, b, c) => p00_base::mix3(a, b, c),
        NodeShape::Tagged(t, v) => p00_base::add_mod(p00_base::mul_small(v, tag_weight(t)), 251),
    }
}

pub fn build_meta(seed: i64) -> Meta {
    let tag = tag_from_int(seed);
    let lane = p00_base::lane_from_index(p00_base::add_mod(seed, 3));
    let rev = p00_base::add_mod(p00_base::mul_small(seed, 13), p00_base::lane_weight(lane));
    Meta {
        tag,
        rev,
        digest: p00_base::base_digest(seed),
    }
}

pub fn meta_score(m: &Meta) -> i64 {
    p00_base::mix3(tag_weight(m.tag), m.rev, m.digest)
}

pub fn classify(seed: i64) -> NodeShape {
    let n = p00_base::norm(seed);
    match n % 4 {
        0 => NodeShape::Scalar(n),
        1 => NodeShape::Pair(n, p00_base::add_mod(n, 23)),
        2 => NodeShape::Triple(n, p00_base::add_mod(n, 37), p00_base::add_mod(n, 59)),
        _ => NodeShape::Tagged(tag_from_int(n), p00_base::add_mod(n, 83)),
    }
}

pub fn types_digest(seed: i64) -> i64 {
    let mut m = build_meta(seed);
    let mut acc = p00_base::norm(seed);
    for rem in [2_i64, 1] {
        let nt = rotate_tag(m.tag);
        let nr = p00_base::add_mod(m.rev, p00_base::mul_small(rem, tag_weight(nt)));
        let nd = p00_base::mix2(
            m.digest,
            p00_base::score_seed(&p00_base::SeedKind::Gamma(nr)),
        );
        m = Meta {
            tag: nt,
            rev: nr,
            digest: nd,
        };
        let sh = classify(p00_base::add_mod(acc, rem));
        acc = p00_base::add_mod(acc, p00_base::mix2(meta_score(&m), shape_score(&sh)));
    }
    p00_base::mix2(
        acc,
        shape_score(&NodeShape::Tagged(tag_from_int(acc), seed)),
    )
}
`

export const rustP03Codec = `#[derive(Clone, Copy)]
pub enum WireTag {
    WireInt,
    WirePair,
    WireMeta,
}
pub struct Frame {
    pub wt: WireTag,
    pub payload: i64,
    pub chk: i64,
}

pub fn wire_weight(wt: WireTag) -> i64 {
    match wt {
        WireTag::WireInt => 29,
        WireTag::WirePair => 53,
        WireTag::WireMeta => 89,
    }
}

pub fn wire_from_tag(t: p02_types::Tag) -> WireTag {
    match t {
        p02_types::Tag::TagCore => WireTag::WireInt,
        p02_types::Tag::TagLeaf => WireTag::WireMeta,
        _ => WireTag::WirePair,
    }
}

pub fn crc_step(acc: i64, byte_val: i64) -> i64 {
    let b = byte_val.abs() % 997;
    let shifted = p01_math::weighted_step(acc, b + 3);
    (shifted + b * 251 + 17).rem_euclid(1_000_000_000_039)
}

pub fn encode_frame(seed: i64) -> Frame {
    let sh = p02_types::classify(seed);
    let wt = match sh {
        p02_types::NodeShape::Scalar(_) => WireTag::WireInt,
        p02_types::NodeShape::Tagged(t, _) => wire_from_tag(t),
        _ => WireTag::WirePair,
    };
    let payload = p01_math::math_kernel(seed, p02_types::shape_score(&sh));
    let chk = crc_step(payload, wire_weight(wt));
    Frame { wt, payload, chk }
}

pub fn decode_weight(f: &Frame) -> i64 {
    let w = wire_weight(f.wt);
    let base = p01_math::eval_term(p01_math::Term::PairTerm(
        p01_math::ArithOp::OpScale(w),
        f.payload,
        f.chk,
    ));
    crc_step(base, w)
}

pub fn pack_pair(a: i64, b: i64) -> i64 {
    crc_step(
        decode_weight(&encode_frame(a)),
        decode_weight(&encode_frame(b)) % 991,
    )
}

pub fn codec_pass(seed: i64) -> i64 {
    let start = p02_types::types_digest(seed);
    let mut cur = start;
    let mut acc = start;
    for rem in [2_i64, 1] {
        let w = decode_weight(&encode_frame(cur));
        cur = p01_math::iter_poly(cur + rem, 2);
        acc = crc_step(acc + w, rem);
    }
    crc_step(pack_pair(acc, seed), 43)
}

pub fn codec_digest(seed: i64) -> i64 {
    let p = codec_pass(seed);
    let m = p02_types::meta_score(&p02_types::build_meta(p));
    crc_step(p, m % 977)
}
`

export const rustP04Graph = `pub enum VisitState {
    Unseen,
    Open(i64),
    Closed(i64),
}
pub enum Edge {
    Directed(i64, i64, i64),
    Skip(i64, i64),
}

pub fn edge_cost(e: &Edge) -> i64 {
    match *e {
        Edge::Directed(s, d, w) => p01_math::weighted_step(p00_base::mix2(s, d), w),
        Edge::Skip(d, boost) => p00_base::add_mod(
            p00_base::mul_small(d, 19),
            p02_types::shape_score(&p02_types::NodeShape::Scalar(boost)),
        ),
    }
}

fn relax(st: VisitState, e: &Edge) -> VisitState {
    let c = edge_cost(e);
    match st {
        VisitState::Unseen => VisitState::Open(c),
        VisitState::Open(prev) => {
            if c < prev {
                VisitState::Open(c)
            } else {
                VisitState::Closed(p00_base::add_mod(prev, p00_base::norm(c) % 977))
            }
        }
        VisitState::Closed(prev) => VisitState::Closed(p00_base::mix2(prev, c)),
    }
}

fn state_value(st: &VisitState) -> i64 {
    match *st {
        VisitState::Unseen => 0,
        VisitState::Open(v) => p00_base::add_mod(v, 13),
        VisitState::Closed(v) => p00_base::add_mod(p00_base::mul_small(v, 3), 29),
    }
}

fn make_edge(idx: i64, seed: i64) -> Edge {
    match p00_base::norm(idx + seed) % 3 {
        0 => Edge::Directed(idx, p00_base::add_mod(seed, idx), idx % 17 + 2),
        1 => Edge::Directed(
            p00_base::add_mod(seed, 5),
            idx,
            p02_types::tag_weight(p02_types::tag_from_int(idx)),
        ),
        _ => Edge::Skip(p00_base::add_mod(seed, idx), idx * 7 + 3),
    }
}

fn walk_depth(mut st: VisitState, mut seed: i64, mut rem: i64, mut acc: i64) -> i64 {
    while rem > 0 {
        st = relax(st, &make_edge(rem, seed));
        acc = p00_base::add_mod(
            acc,
            p00_base::mix2(state_value(&st), p01_math::series_sum(rem)),
        );
        seed = p00_base::add_mod(seed, 11);
        rem -= 1;
    }
    p00_base::add_mod(acc, state_value(&st))
}

pub fn branch_score(seed: i64) -> i64 {
    let s1 = walk_depth(VisitState::Unseen, seed, 2, 0);
    let s2 = walk_depth(
        VisitState::Open(p02_types::types_digest(seed)),
        p00_base::add_mod(seed, 7),
        1,
        s1,
    );
    let s3 = walk_depth(
        VisitState::Closed(p00_base::base_digest(seed)),
        p00_base::add_mod(seed, 19),
        1,
        s2,
    );
    p00_base::mix3(s1, s2, s3)
}

pub fn graph_step(node: i64, w: i64) -> i64 {
    p00_base::mix2(
        edge_cost(&Edge::Directed(node, p00_base::add_mod(node, w), 5)),
        edge_cost(&Edge::Skip(w, node)),
    )
}

pub fn graph_digest(seed: i64) -> i64 {
    let b = branch_score(seed);
    p00_base::mix2(b, graph_step(b, p01_math::math_digest(seed)))
}
`

export const rustP05Filter = `pub enum Verdict {
    Keep(i64),
    Trim(i64),
    Drop,
}
pub enum Predicate {
    ModZero(i64),
    Above(i64),
    Below(i64),
    Band(i64, i64),
}

pub fn eval_pred(pred: Predicate, x: i64) -> Verdict {
    let sx = x.abs();
    match pred {
        Predicate::ModZero(k) => {
            let d = if k <= 0 { 2 } else { k };
            if sx % d == 0 {
                Verdict::Keep(sx + d)
            } else {
                Verdict::Drop
            }
        }
        Predicate::Above(lim) => {
            if sx > lim {
                Verdict::Keep(sx)
            } else {
                Verdict::Trim(lim)
            }
        }
        Predicate::Below(lim) => {
            if sx < lim {
                Verdict::Keep(lim - sx)
            } else {
                Verdict::Drop
            }
        }
        Predicate::Band(lo, hi) => {
            if sx >= lo && sx <= hi {
                Verdict::Keep(sx)
            } else {
                Verdict::Trim(lo + hi)
            }
        }
    }
}

pub fn apply_verdict(v: Verdict, acc: i64) -> i64 {
    let m = 1_000_000_000_039_i64;
    match v {
        Verdict::Keep(x) => (acc + x * 7 + 11).rem_euclid(m),
        Verdict::Trim(x) => (acc + (x % 991) * 13 + 5).rem_euclid(m),
        Verdict::Drop => (acc + 37).rem_euclid(m),
    }
}

pub fn pick_pred(i: i64) -> Predicate {
    match i.abs() % 4 {
        0 => Predicate::ModZero(3),
        1 => Predicate::Above(500),
        2 => Predicate::Below(500_000_000_000),
        _ => Predicate::Band(100, 900_000_000_000),
    }
}

pub fn filter_score(seed: i64) -> i64 {
    let decoded = p03_codec::decode_weight(&p03_codec::encode_frame(seed));
    let gr = p04_graph::graph_step(decoded, seed);
    let sh = p02_types::shape_score(&p02_types::classify(gr));
    let a1 = apply_verdict(eval_pred(pick_pred(seed), decoded), 19);
    let a2 = apply_verdict(eval_pred(pick_pred(seed + 1), gr), a1);
    apply_verdict(eval_pred(pick_pred(seed + 2), sh), a2)
}

pub fn window_filter(seed: i64) -> i64 {
    let mut cur = p04_graph::graph_step(p04_graph::branch_score(seed), p03_codec::codec_pass(seed));
    let mut acc = p02_types::types_digest(seed);
    for rem in [2_i64, 1] {
        let sc = filter_score(cur + rem);
        acc = apply_verdict(eval_pred(pick_pred(rem), sc), acc);
        cur = p03_codec::crc_step(cur, sc % 997);
    }
    acc
}

pub fn filter_digest(seed: i64) -> i64 {
    let w = window_filter(seed);
    (w * 3 + filter_score(w) * 5 + 97).rem_euclid(1_000_000_000_039)
}
`
