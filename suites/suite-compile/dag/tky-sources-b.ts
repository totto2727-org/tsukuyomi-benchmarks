export const tkyP04Graph = `-- Layer 2: small bounded graph relaxation and path scoring

pub(all) type VisitState =
  | Unseen
  | Open Int
  | Closed Int

pub(all) type Edge =
  | Directed Int Int Int
  | Skip Int Int

pub fn edgeCost : Edge -> Int
pub fn edgeCost e =
  match e with
    | Directed src dst w ->
      let base = @p00.mix2 src dst
      @p01.weightedStep base w
    | Skip dst boost ->
      @p00.addMod (@p00.mulSmall dst 19) (@p02.shapeScore (@p02.Scalar boost))

pub fn relax : VisitState -> Edge -> VisitState
pub fn relax st e =
  let c = edgeCost e
  match st with
    | Unseen -> Open c
    | Open prev ->
      if c < prev then Open c else Closed (@p00.addMod prev (@p00.norm c % 977))
    | Closed prev ->
      Closed (@p00.mix2 prev c)

pub fn stateValue : VisitState -> Int
pub fn stateValue st =
  match st with
    | Unseen -> 0
    | Open v -> @p00.addMod v 13
    | Closed v -> @p00.addMod (@p00.mulSmall v 3) 29

pub fn makeEdge : Int -> Int -> Edge
pub fn makeEdge idx seed =
  let r = @p00.norm (idx + seed) % 3
  if r == 0 then
    Directed idx (@p00.addMod seed idx) (idx % 17 + 2)
  else if r == 1 then
    Directed (@p00.addMod seed 5) idx (@p02.tagWeight (@p02.tagFromInt idx))
  else
    Skip (@p00.addMod seed idx) (idx * 7 + 3)

fn walkDepth : VisitState -> Int -> Int -> Int -> Int
fn walkDepth st seed remaining acc =
  if remaining <= 0 then
    @p00.addMod acc (stateValue st)
  else
    let e = makeEdge remaining seed
    let nextSt = relax st e
    let delta = @p00.mix2 (stateValue nextSt) (@p01.seriesSum remaining)
    walkDepth nextSt (@p00.addMod seed 11) (remaining - 1) (@p00.addMod acc delta)

pub fn branchScore : Int -> Int
pub fn branchScore seed =
  let s1 = walkDepth Unseen seed 2 0
  let s2 = walkDepth (Open (@p02.typesDigest seed)) (@p00.addMod seed 7) 1 s1
  let s3 = walkDepth (Closed (@p00.baseDigest seed)) (@p00.addMod seed 19) 1 s2
  @p00.mix3 s1 s2 s3

pub fn graphStep : Int -> Int -> Int
pub fn graphStep node w =
  let e1 = Directed node (@p00.addMod node w) 5
  let e2 = Skip w node
  @p00.mix2 (edgeCost e1) (edgeCost e2)

pub fn graphDigest : Int -> Int
pub fn graphDigest seed =
  let b = branchScore seed
  let g = graphStep b (@p01.mathDigest seed)
  @p00.mix2 b g
`

export const tkyP05Filter = `-- Layer 3: predicate AST and sliding window filtering

pub(all) type Verdict =
  | Keep Int
  | Trim Int
  | Drop

pub(all) type Predicate =
  | ModZero Int
  | Above Int
  | Below Int
  | Band Int Int

pub fn evalPred : Predicate -> Int -> Verdict
pub fn evalPred pred x =
  let safeX = if x < 0 then 0 - x else x
  match pred with
    | ModZero k ->
      if k <= 0 then
        if safeX % 2 == 0 then Keep (safeX + 2) else Drop
      else if safeX % k == 0 then Keep (safeX + k) else Drop
    | Above lim ->
      if safeX > lim then Keep safeX else Trim lim
    | Below lim ->
      if safeX < lim then Keep (lim - safeX) else Drop
    | Band lo hi ->
      if safeX >= lo && safeX <= hi then Keep safeX else Trim (lo + hi)

pub fn applyVerdict : Verdict -> Int -> Int
pub fn applyVerdict v acc =
  match v with
    | Keep x ->
      let r = (acc + x * 7 + 11) % 1000000000039
      if r < 0 then r + 1000000000039 else r
    | Trim x ->
      let r = (acc + (x % 991) * 13 + 5) % 1000000000039
      if r < 0 then r + 1000000000039 else r
    | Drop ->
      let r = (acc + 37) % 1000000000039
      if r < 0 then r + 1000000000039 else r

pub fn pickPred : Int -> Predicate
pub fn pickPred i =
  let r = (if i < 0 then 0 - i else i) % 4
  if r == 0 then ModZero 3
  else if r == 1 then Above 500
  else if r == 2 then Below 500000000000
  else Band 100 900000000000

pub fn filterScore : Int -> Int
pub fn filterScore seed =
  let fr = @p03.encodeFrame seed
  let decoded = @p03.decodeWeight fr
  let gr = @p04.graphStep decoded seed
  let sh = @p02.shapeScore (@p02.classify gr)
  let v1 = evalPred (pickPred seed) decoded
  let v2 = evalPred (pickPred (seed + 1)) gr
  let v3 = evalPred (pickPred (seed + 2)) sh
  let a1 = applyVerdict v1 19
  let a2 = applyVerdict v2 a1
  applyVerdict v3 a2

fn windowLoop : Int -> Int -> Int -> Int
fn windowLoop cur remaining acc =
  if remaining <= 0 then
    acc
  else
    let score = filterScore (cur + remaining)
    let v = evalPred (pickPred remaining) score
    let nextAcc = applyVerdict v acc
    let nextCur = @p03.crcStep cur (score % 997)
    windowLoop nextCur (remaining - 1) nextAcc

pub fn windowFilter : Int -> Int
pub fn windowFilter seed =
  let g = @p04.branchScore seed
  let c = @p03.codecPass seed
  let combined = @p04.graphStep g c
  windowLoop combined 2 (@p02.typesDigest seed)

pub fn filterDigest : Int -> Int
pub fn filterDigest seed =
  let w = windowFilter seed
  let f = filterScore w
  let r = (w * 3 + f * 5 + 97) % 1000000000039
  if r < 0 then r + 1000000000039 else r
`

export const tkyP06Fold = `-- Layer 3: multi-mode accumulator reductions and tree merging

pub(all) type ReduceMode =
  | SumMode
  | MixMode
  | AltMode

pub(all) type AccState =
  | Acc Int Int Int

pub fn initAcc : Int -> AccState
pub fn initAcc seed =
  let m = @p01.mathDigest seed
  let c = @p03.codecDigest seed
  let g = @p04.graphDigest seed
  Acc m c g

pub fn stepAcc : ReduceMode -> AccState -> Int -> AccState
pub fn stepAcc mode st x =
  match st with
    | Acc a b c ->
      match mode with
        | SumMode ->
          let na = (a + x) % 1000000000039
          let nb = (b + na % 997) % 1000000000039
          Acc na nb c
        | MixMode ->
          let na = @p03.crcStep a (x % 991)
          let nc = @p04.graphStep c (x % 977)
          Acc na b nc
        | AltMode ->
          let nb = @p01.weightedStep b (x % 17 + 1)
          let nc = (c + nb % 997 + 31) % 1000000000039
          Acc a nb nc

pub fn mergeAcc : AccState -> AccState -> AccState
pub fn mergeAcc l r =
  match l with
    | Acc la lb lc ->
      match r with
        | Acc ra rb rc ->
          let a = (la + ra) % 1000000000039
          let b = @p03.packPair lb rb
          let c = @p04.graphStep lc rc
          Acc a b c

pub fn finishAcc : AccState -> Int
pub fn finishAcc st =
  match st with
    | Acc a b c ->
      let v = (a * 11 + b * 17 + c * 23 + 41) % 1000000000039
      if v < 0 then v + 1000000000039 else v

pub fn pickMode : Int -> ReduceMode
pub fn pickMode i =
  let r = (if i < 0 then 0 - i else i) % 3
  if r == 0 then SumMode
  else if r == 1 then MixMode
  else AltMode

fn foldLoop : AccState -> Int -> Int -> AccState
fn foldLoop st remaining seed =
  if remaining <= 0 then
    st
  else
    let mode = pickMode (remaining + seed)
    let x = @p01.mathKernel (seed + remaining) remaining
    foldLoop (stepAcc mode st x) (remaining - 1) seed

pub fn foldWindow : Int -> Int
pub fn foldWindow seed =
  let s1 = foldLoop (initAcc seed) 1 seed
  let s2 = foldLoop (initAcc (seed + 9)) 1 (seed + 3)
  finishAcc (mergeAcc s1 s2)

pub fn foldDigest : Int -> Int
pub fn foldDigest seed =
  let w = foldWindow seed
  let m = @p03.decodeWeight (@p03.encodeFrame w)
  let r = (w * 7 + m * 3 + 19) % 1000000000039
  if r < 0 then r + 1000000000039 else r
`

export const tkyP07Rules = `-- Layer 4: priority rule engine and conflict resolution

pub(all) type Priority =
  | Low
  | Mid
  | High
  | Critical

pub(all) type Rule =
  | BoostRule Priority Int
  | GuardRule Priority Int Int
  | FallbackRule Int

pub fn priorityWeight : Priority -> Int
pub fn priorityWeight p =
  match p with
    | Low -> 5
    | Mid -> 17
    | High -> 43
    | Critical -> 97

pub fn priorityFromTag : @p02.Tag -> Priority
pub fn priorityFromTag t =
  match t with
    | @p02.TagCore -> High
    | @p02.TagEdge -> Mid
    | @p02.TagLeaf -> Low
    | @p02.TagRoot -> Critical

pub fn ruleBoost : Rule -> Int -> Int
pub fn ruleBoost rule x =
  match rule with
    | BoostRule p bonus ->
      let w = priorityWeight p
      let r = (x * w + bonus) % 1000000000039
      if r < 0 then r + 1000000000039 else r
    | GuardRule p lo hi ->
      let v = @p05.applyVerdict (@p05.evalPred (@p05.Band lo hi) x) x
      let r = (v + priorityWeight p * 13) % 1000000000039
      if r < 0 then r + 1000000000039 else r
    | FallbackRule fb ->
      let r = (x + fb * 7 + 53) % 1000000000039
      if r < 0 then r + 1000000000039 else r

pub fn resolvePriority : Priority -> Priority -> Priority
pub fn resolvePriority a b =
  if priorityWeight a >= priorityWeight b then a else b

pub fn evalRule : Int -> Int -> Int
pub fn evalRule idx seed =
  let t = @p02.tagFromInt (idx + seed)
  let p = priorityFromTag t
  let k = idx % 3
  let r =
    if k == 0 then BoostRule p (@p02.tagWeight t)
    else if k == 1 then GuardRule (resolvePriority p Mid) 10 800000000000
    else FallbackRule (@p05.filterScore (seed + idx))
  ruleBoost r seed

fn chainLoop : Int -> Int -> Int -> Int
fn chainLoop seed remaining acc =
  if remaining <= 0 then
    acc
  else
    let stepVal = evalRule remaining acc
    let folded = @p06.finishAcc (@p06.stepAcc (@p06.pickMode remaining) (@p06.initAcc seed) stepVal)
    let r = (acc + stepVal + folded) % 1000000000039
    let nextAcc = if r < 0 then r + 1000000000039 else r
    chainLoop seed (remaining - 1) nextAcc

pub fn ruleChain : Int -> Int
pub fn ruleChain seed =
  let f = @p05.filterDigest seed
  let g = @p06.foldDigest seed
  chainLoop seed 1 ((f + g) % 1000000000039)

pub fn rulesDigest : Int -> Int
pub fn rulesDigest seed =
  let ch = ruleChain seed
  let b = @p02.metaScore (@p02.buildMeta ch)
  let r = (ch * 13 + b * 7 + 29) % 1000000000039
  if r < 0 then r + 1000000000039 else r
`
