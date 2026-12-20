import { MODULUS_TEXT } from './dag-spec.ts'

export const tkyP00Base = `-- Layer 0: foundational modular arithmetic and seed ADTs (no deps)

pub(all) type SeedKind =
  | Alpha Int
  | Beta Int Int
  | Gamma Int

pub(all) type Lane =
  | North
  | East
  | South
  | West

pub fn modVal : Unit -> Int
pub fn modVal () = ${MODULUS_TEXT}

pub fn norm : Int -> Int
pub fn norm x =
  let m = modVal ()
  let r = x % m
  if r < 0 then r + m else r

pub fn addMod : Int -> Int -> Int
pub fn addMod a b = norm (norm a + norm b)

pub fn subMod : Int -> Int -> Int
pub fn subMod a b = norm (norm a - norm b)

pub fn mulSmall : Int -> Int -> Int
pub fn mulSmall a k = norm (norm a * norm k)

pub fn mix2 : Int -> Int -> Int
pub fn mix2 a b =
  let x = addMod (mulSmall a 131) (mulSmall b 257)
  let y = addMod x 104729
  if y % 2 == 0 then addMod y (mulSmall (a % 997) 17) else addMod y (mulSmall (b % 991) 29)

pub fn mix3 : Int -> Int -> Int -> Int
pub fn mix3 a b c =
  mix2 (mix2 a b) (addMod (mulSmall c 389) 7919)

pub fn laneWeight : Lane -> Int
pub fn laneWeight lane =
  match lane with
    | North -> 11
    | East -> 23
    | South -> 37
    | West -> 53

pub fn nextLane : Lane -> Lane
pub fn nextLane lane =
  match lane with
    | North -> East
    | East -> South
    | South -> West
    | West -> North

pub fn laneFromIndex : Int -> Lane
pub fn laneFromIndex i =
  let r = norm i % 4
  if r == 0 then North
  else if r == 1 then East
  else if r == 2 then South
  else West

pub fn scoreSeed : SeedKind -> Int
pub fn scoreSeed s =
  match s with
    | Alpha v -> addMod (mulSmall v 97) 101
    | Beta a b -> mix2 (addMod a 13) (addMod b 29)
    | Gamma g -> addMod (mulSmall (norm g) 193) 4099

pub fn stepSeed : SeedKind -> Int -> SeedKind
pub fn stepSeed s k =
  let w = laneWeight (laneFromIndex k)
  match s with
    | Alpha v -> Beta (addMod v w) (mulSmall k 7)
    | Beta a b -> Gamma (mix2 (addMod a w) b)
    | Gamma g -> Alpha (addMod g (mulSmall w 13))

fn walkSeeds : SeedKind -> Lane -> Int -> Int -> Int
fn walkSeeds s lane remaining acc =
  if remaining <= 0 then
    acc
  else
    let nextS = stepSeed s remaining
    let nextL = nextLane lane
    let delta = addMod (scoreSeed nextS) (laneWeight nextL)
    walkSeeds nextS nextL (remaining - 1) (mix2 acc delta)

pub fn baseDigest : Int -> Int
pub fn baseDigest seed =
  let s0 = Alpha (norm seed)
  let l0 = laneFromIndex seed
  let a = walkSeeds s0 l0 2 17
  let b = walkSeeds (Beta (addMod seed 5) 19) (nextLane l0) 2 31
  let c = walkSeeds (Gamma (addMod seed 11)) West 1 47
  mix3 a b c
`

export const tkyP01Math = `-- Layer 1: arithmetic expression AST and bounded polynomial recurrence

pub(all) type ArithOp =
  | OpPlus
  | OpMinus
  | OpScale Int
  | OpTwist Int

pub(all) type Term =
  | Lit Int
  | PairTerm ArithOp Int Int
  | FoldTerm ArithOp Int

pub fn evalOp : ArithOp -> Int -> Int -> Int
pub fn evalOp op a b =
  match op with
    | OpPlus -> @p00.addMod a b
    | OpMinus -> @p00.subMod a b
    | OpScale k -> @p00.addMod (@p00.mulSmall a k) (@p00.mulSmall b 3)
    | OpTwist k -> @p00.mix2 (@p00.addMod a k) (@p00.addMod b 19)

pub fn chooseOp : Int -> ArithOp
pub fn chooseOp idx =
  let r = @p00.norm idx % 4
  if r == 0 then OpPlus
  else if r == 1 then OpMinus
  else if r == 2 then OpScale (5 + (r + idx) % 11)
  else OpTwist (7 + idx % 17)

pub fn evalTerm : Term -> Int
pub fn evalTerm t =
  match t with
    | Lit v -> @p00.norm v
    | PairTerm op a b -> evalOp op a b
    | FoldTerm op x ->
      let base = @p00.baseDigest x
      evalOp op base (@p00.norm x)

fn polyLoop : Int -> Int -> Int -> Int -> Int
fn polyLoop x step remaining acc =
  if remaining <= 0 then
    acc
  else
    let op = chooseOp (step + remaining)
    let nextX = @p00.addMod (@p00.mulSmall x 31) (@p00.addMod step 13)
    let termVal = evalTerm (PairTerm op nextX acc)
    polyLoop nextX (step + 3) (remaining - 1) (@p00.mix2 acc termVal)

pub fn iterPoly : Int -> Int -> Int
pub fn iterPoly seed rounds =
  let s = @p00.norm seed
  let n = if rounds < 1 then 1 else if rounds > 12 then 12 else rounds
  polyLoop s 1 n (@p00.addMod s 97)

fn seriesLoop : Int -> Int -> Int -> Int
fn seriesLoop k n acc =
  if k > n then
    acc
  else
    let t1 = evalTerm (Lit (@p00.mulSmall k 17))
    let t2 = evalTerm (FoldTerm (chooseOp k) (@p00.addMod acc k))
    let combined = @p00.addMod t1 (@p00.mulSmall t2 5)
    seriesLoop (k + 1) n (@p00.addMod acc combined)

pub fn seriesSum : Int -> Int
pub fn seriesSum seed =
  let start = @p00.norm seed % 5
  seriesLoop start (start + 1) (@p00.norm seed)

pub fn mathKernel : Int -> Int -> Int
pub fn mathKernel a b =
  let p = iterPoly a 2
  let s = seriesSum b
  let d = @p00.scoreSeed (@p00.stepSeed (@p00.Beta a b) 3)
  @p00.mix3 p s d

pub fn weightedStep : Int -> Int -> Int
pub fn weightedStep val w =
  let n = @p00.norm w % 19 + 1
  evalOp (OpScale n) val (@p00.laneWeight (@p00.laneFromIndex val))

pub fn mathDigest : Int -> Int
pub fn mathDigest seed =
  let k1 = mathKernel seed (@p00.addMod seed 41)
  let k2 = weightedStep k1 (@p00.baseDigest seed)
  @p00.mix2 k1 k2
`

export const tkyP02Types = `-- Layer 1: domain tags, node shapes, and metadata transformations

pub(all) type Tag =
  | TagCore
  | TagEdge
  | TagLeaf
  | TagRoot

pub(all) type NodeShape =
  | Scalar Int
  | Pair Int Int
  | Triple Int Int Int
  | Tagged Tag Int

pub(all) type Meta =
  | MetaInfo Tag Int Int

pub fn tagFromInt : Int -> Tag
pub fn tagFromInt x =
  let r = @p00.norm x % 4
  if r == 0 then TagCore
  else if r == 1 then TagEdge
  else if r == 2 then TagLeaf
  else TagRoot

pub fn tagWeight : Tag -> Int
pub fn tagWeight tag =
  match tag with
    | TagCore -> 17
    | TagEdge -> 31
    | TagLeaf -> 47
    | TagRoot -> 71

pub fn rotateTag : Tag -> Tag
pub fn rotateTag tag =
  match tag with
    | TagCore -> TagEdge
    | TagEdge -> TagLeaf
    | TagLeaf -> TagRoot
    | TagRoot -> TagCore

pub fn shapeScore : NodeShape -> Int
pub fn shapeScore s =
  match s with
    | Scalar v -> @p00.addMod (@p00.mulSmall v 19) 7
    | Pair a b -> @p00.mix2 a b
    | Triple a b c -> @p00.mix3 a b c
    | Tagged t v -> @p00.addMod (@p00.mulSmall v (tagWeight t)) 251

pub fn buildMeta : Int -> Meta
pub fn buildMeta seed =
  let t = tagFromInt seed
  let l = @p00.laneFromIndex (@p00.addMod seed 3)
  let rev = @p00.addMod (@p00.mulSmall seed 13) (@p00.laneWeight l)
  MetaInfo t rev (@p00.baseDigest seed)

pub fn transformMeta : Meta -> Int -> Meta
pub fn transformMeta m k =
  match m with
    | MetaInfo t rev digest ->
      let nextT = rotateTag t
      let nextRev = @p00.addMod rev (@p00.mulSmall k (tagWeight nextT))
      let nextDigest = @p00.mix2 digest (@p00.scoreSeed (@p00.Gamma nextRev))
      MetaInfo nextT nextRev nextDigest

pub fn metaScore : Meta -> Int
pub fn metaScore m =
  match m with
    | MetaInfo t rev digest ->
      @p00.mix3 (tagWeight t) rev digest

pub fn classify : Int -> NodeShape
pub fn classify seed =
  let n = @p00.norm seed
  let r = n % 4
  if r == 0 then Scalar n
  else if r == 1 then Pair n (@p00.addMod n 23)
  else if r == 2 then Triple n (@p00.addMod n 37) (@p00.addMod n 59)
  else Tagged (tagFromInt n) (@p00.addMod n 83)

fn typesLoop : Meta -> Int -> Int -> Int
fn typesLoop m remaining acc =
  if remaining <= 0 then
    acc
  else
    let nextM = transformMeta m remaining
    let sh = classify (@p00.addMod acc remaining)
    let delta = @p00.mix2 (metaScore nextM) (shapeScore sh)
    typesLoop nextM (remaining - 1) (@p00.addMod acc delta)

pub fn typesDigest : Int -> Int
pub fn typesDigest seed =
  let m0 = buildMeta seed
  let total = typesLoop m0 2 (@p00.norm seed)
  @p00.mix2 total (shapeScore (Tagged (tagFromInt total) seed))
`

export const tkyP03Codec = `-- Layer 2: framing, wire tags, and rolling checksum codec

pub(all) type WireTag =
  | WireInt
  | WirePair
  | WireMeta

pub(all) type Frame =
  | FrameVal WireTag Int Int

pub fn wireWeight : WireTag -> Int
pub fn wireWeight wt =
  match wt with
    | WireInt -> 29
    | WirePair -> 53
    | WireMeta -> 89

pub fn wireFromTag : @p02.Tag -> WireTag
pub fn wireFromTag t =
  match t with
    | @p02.TagCore -> WireInt
    | @p02.TagEdge -> WirePair
    | @p02.TagLeaf -> WireMeta
    | @p02.TagRoot -> WirePair

pub fn encodeFrame : Int -> Frame
pub fn encodeFrame seed =
  let sh = @p02.classify seed
  let wt =
    match sh with
      | @p02.Scalar _ -> WireInt
      | @p02.Pair _ _ -> WirePair
      | @p02.Triple _ _ _ -> WirePair
      | @p02.Tagged t _ -> wireFromTag t
  let payload = @p01.mathKernel seed (@p02.shapeScore sh)
  let tagCode = wireWeight wt
  let chk = crcStep payload tagCode
  FrameVal wt payload chk

pub fn crcStep : Int -> Int -> Int
pub fn crcStep acc byteVal =
  let safe = if byteVal < 0 then 0 - byteVal else byteVal
  let b = safe % 997
  let shifted = @p01.weightedStep acc (b + 3)
  let r = (shifted + b * 251 + 17) % 1000000000039
  if r < 0 then r + 1000000000039 else r

pub fn decodeWeight : Frame -> Int
pub fn decodeWeight f =
  match f with
    | FrameVal wt payload chk ->
      let w = wireWeight wt
      let base = @p01.evalTerm (@p01.PairTerm (@p01.OpScale w) payload chk)
      crcStep base w

pub fn packPair : Int -> Int -> Int
pub fn packPair a b =
  let fa = encodeFrame a
  let fb = encodeFrame b
  let da = decodeWeight fa
  let db = decodeWeight fb
  crcStep da (db % 991)

fn codecLoop : Int -> Int -> Int -> Int
fn codecLoop cur remaining acc =
  if remaining <= 0 then
    acc
  else
    let fr = encodeFrame cur
    let w = decodeWeight fr
    let nextCur = @p01.iterPoly (cur + remaining) 2
    codecLoop nextCur (remaining - 1) (crcStep (acc + w) remaining)

pub fn codecPass : Int -> Int
pub fn codecPass seed =
  let start = @p02.typesDigest seed
  let inner = codecLoop start 2 start
  let paired = packPair inner seed
  crcStep paired 43

pub fn codecDigest : Int -> Int
pub fn codecDigest seed =
  let p = codecPass seed
  let m = @p02.metaScore (@p02.buildMeta p)
  crcStep p (m % 977)
`
