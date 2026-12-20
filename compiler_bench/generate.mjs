#!/usr/bin/env node
// Deterministic 12-package layered diamond DAG generator for MoonBit and Tsukuyomi
// compiler cold-build and 1-leaf-package incremental rebuild benchmarks.
//
// Flags:
//   --target moonbit|tsukuyomi|both   (default: both)
//   --leaf-salt <int>                 (default: 0; mutates ONLY p11_app)
//   --out-dir <path>                  (default: compiler_bench/workspaces)

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOD = 1_000_000_000_039n;

function parseArgs(argv) {
  let target = "both";
  let leafSalt = 0;
  let outDir = path.join(__dirname, "workspaces");

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--target") {
      target = argv[++i] ?? "";
    } else if (arg.startsWith("--target=")) {
      target = arg.slice("--target=".length);
    } else if (arg === "--leaf-salt") {
      const raw = argv[++i];
      if (raw === undefined || !/^-?\d+$/.test(raw)) {
        throw new Error(`Invalid --leaf-salt: ${raw}`);
      }
      leafSalt = Number.parseInt(raw, 10);
    } else if (arg.startsWith("--leaf-salt=")) {
      const raw = arg.slice("--leaf-salt=".length);
      if (!/^-?\d+$/.test(raw)) {
        throw new Error(`Invalid --leaf-salt: ${raw}`);
      }
      leafSalt = Number.parseInt(raw, 10);
    } else if (arg === "--out-dir") {
      const raw = argv[++i];
      if (!raw) throw new Error("Missing value for --out-dir");
      outDir = path.resolve(raw);
    } else if (arg.startsWith("--out-dir=")) {
      const raw = arg.slice("--out-dir=".length);
      if (!raw) throw new Error("Missing value for --out-dir");
      outDir = path.resolve(raw);
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node compiler_bench/generate.mjs [--target moonbit|tsukuyomi|both] [--leaf-salt <int>] [--out-dir <path>]"
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (target !== "moonbit" && target !== "tsukuyomi" && target !== "both") {
    throw new Error(`Invalid --target: ${target} (expected moonbit|tsukuyomi|both)`);
  }
  if (!Number.isSafeInteger(leafSalt)) {
    throw new Error(`--leaf-salt must be a safe integer: ${leafSalt}`);
  }
  return { target, leafSalt, outDir };
}

// Write only when missing or content changed so unchanged package mtimes stay intact
// for 1-leaf-package incremental rebuild benchmarks.
async function writeIfChanged(filePath, content) {
  await mkdir(path.dirname(filePath), { recursive: true });
  try {
    const existing = await readFile(filePath, "utf8");
    if (existing === content) return false;
  } catch (err) {
    if (err?.code !== "ENOENT") throw err;
  }
  await writeFile(filePath, content, "utf8");
  return true;
}

const PACKAGES = [
  "p00_base",
  "p01_math",
  "p02_types",
  "p03_codec",
  "p04_graph",
  "p05_filter",
  "p06_fold",
  "p07_rules",
  "p08_plan",
  "p09_eval",
  "p10_report",
  "p11_app",
];

// Layered diamond DAG dependencies (used identically for both languages)
const DEPS = {
  p00_base: [],
  p01_math: ["p00_base"],
  p02_types: ["p00_base"],
  p03_codec: ["p01_math", "p02_types"],
  p04_graph: ["p00_base", "p01_math", "p02_types"],
  p05_filter: ["p02_types", "p03_codec", "p04_graph"],
  p06_fold: ["p01_math", "p03_codec", "p04_graph"],
  p07_rules: ["p02_types", "p05_filter", "p06_fold"],
  p08_plan: ["p04_graph", "p05_filter", "p06_fold"],
  p09_eval: ["p03_codec", "p07_rules", "p08_plan"],
  p10_report: ["p06_fold", "p07_rules", "p08_plan", "p09_eval"],
  p11_app: ["p00_base", "p01_math", "p07_rules", "p09_eval", "p10_report"],
};

function aliasOf(pkg) {
  return pkg.slice(0, 3);
}

// ---------- Tsukuyomi sources ----------

function tkySources(leafSalt) {
  const saltExpr = leafSalt < 0 ? `(${leafSalt})` : `${leafSalt}`;
  return {
    p00_base: `-- Layer 0: foundational modular arithmetic and seed ADTs (no deps)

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
pub fn modVal () = ${MOD}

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
`,

    p01_math: `-- Layer 1: arithmetic expression AST and bounded polynomial recurrence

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
`,

    p02_types: `-- Layer 1: domain tags, node shapes, and metadata transformations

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
`,

    p03_codec: `-- Layer 2: framing, wire tags, and rolling checksum codec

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
`,

    p04_graph: `-- Layer 2: small bounded graph relaxation and path scoring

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
`,

    p05_filter: `-- Layer 3: predicate AST and sliding window filtering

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
      let d = if k <= 0 then 2 else k
      if safeX % d == 0 then Keep (safeX + d) else Drop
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
`,

    p06_fold: `-- Layer 3: multi-mode accumulator reductions and tree merging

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
`,

    p07_rules: `-- Layer 4: priority rule engine and conflict resolution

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
`,

    p08_plan: `-- Layer 4: execution plan staging and cost model selection

pub(all) type CostModel =
  | Fast
  | Balanced
  | Thorough

pub(all) type Stage =
  | Scan Int
  | Filter Int
  | Aggregate Int
  | Join Int Int

pub fn modelFactor : CostModel -> Int
pub fn modelFactor m =
  match m with
    | Fast -> 7
    | Balanced -> 19
    | Thorough -> 41

pub fn stageCost : CostModel -> Stage -> Int
pub fn stageCost m st =
  let f = modelFactor m
  match st with
    | Scan n ->
      let v = (n * f + 31) % 1000000000039
      if v < 0 then v + 1000000000039 else v
    | Filter n ->
      let x = @p05.applyVerdict (@p05.evalPred (@p05.pickPred n) n) n
      let v = (x + f * 11) % 1000000000039
      if v < 0 then v + 1000000000039 else v
    | Aggregate n ->
      let a = @p06.foldWindow n
      let v = (a + n * f) % 1000000000039
      if v < 0 then v + 1000000000039 else v
    | Join l r ->
      let g = @p04.graphStep l r
      let v = (g + f * 23) % 1000000000039
      if v < 0 then v + 1000000000039 else v

pub fn pickBest : Int -> Int -> Int -> Int
pub fn pickBest a b c =
  let m = if a <= b then a else b
  if m <= c then m else c

pub fn estimatePlan : Int -> Int
pub fn estimatePlan seed =
  let base = @p04.branchScore seed
  let s1 = Scan base
  let s2 = Filter (@p05.filterDigest seed)
  let s3 = Aggregate (@p06.foldDigest seed)
  let s4 = Join (stageCost Fast s1) (stageCost Balanced s2)
  let cFast = stageCost Fast s4
  let cBal = stageCost Balanced s3
  let cTho = stageCost Thorough s4
  let best = pickBest cFast cBal cTho
  let r = (best + cFast + cBal + cTho) % 1000000000039
  if r < 0 then r + 1000000000039 else r

fn planLoop : Int -> Int -> Int -> Int
fn planLoop cur remaining acc =
  if remaining <= 0 then
    acc
  else
    let est = estimatePlan (cur + remaining)
    let r = (acc * 5 + est + remaining * 17) % 1000000000039
    let nextAcc = if r < 0 then r + 1000000000039 else r
    planLoop est (remaining - 1) nextAcc

pub fn planPass : Int -> Int
pub fn planPass seed =
  let initial = @p04.graphDigest seed
  planLoop initial 1 initial

pub fn planDigest : Int -> Int
pub fn planDigest seed =
  let p = planPass seed
  let f = @p05.filterScore p
  let r = (p * 3 + f * 11 + 61) % 1000000000039
  if r < 0 then r + 1000000000039 else r
`,

    p09_eval: `-- Layer 5: plan evaluator and rule/codec reconciliation

pub(all) type EvalMode =
  | DryRun
  | Strict
  | Adaptive

pub(all) type Outcome =
  | Accepted Int
  | Adjusted Int Int
  | Deferred Int

pub fn evalOutcome : EvalMode -> Int -> Int -> Outcome
pub fn evalOutcome mode ruleVal planVal =
  match mode with
    | DryRun ->
      Deferred ((ruleVal + planVal) % 1000000000039)
    | Strict ->
      if ruleVal >= planVal then
        Accepted ((ruleVal - planVal + 1000000000039) % 1000000000039)
      else
        Adjusted ruleVal planVal
    | Adaptive ->
      let mid = (ruleVal + planVal) / 2
      Accepted (mid % 1000000000039)

pub fn outcomeScore : Outcome -> Int
pub fn outcomeScore o =
  match o with
    | Accepted v ->
      let r = (v * 3 + 17) % 1000000000039
      if r < 0 then r + 1000000000039 else r
    | Adjusted a b ->
      @p03.packPair a b
    | Deferred d ->
      let r = (d * 5 + 43) % 1000000000039
      if r < 0 then r + 1000000000039 else r

pub fn pickEvalMode : Int -> EvalMode
pub fn pickEvalMode i =
  let r = (if i < 0 then 0 - i else i) % 3
  if r == 0 then DryRun
  else if r == 1 then Strict
  else Adaptive

pub fn reconcile : Int -> Int -> Int
pub fn reconcile a b =
  let o1 = evalOutcome DryRun a b
  let o2 = evalOutcome Strict a b
  let o3 = evalOutcome Adaptive a b
  let s = outcomeScore o1 + outcomeScore o2 + outcomeScore o3
  let r = @p03.crcStep s (a % 997)
  if r < 0 then r + 1000000000039 else r

fn scheduleLoop : Int -> Int -> Int -> Int
fn scheduleLoop seed remaining acc =
  if remaining <= 0 then
    acc
  else
    let rv = @p07.evalRule remaining (seed + acc % 991)
    let pv = @p08.stageCost @p08.Balanced (@p08.Scan (seed + remaining))
    let o = evalOutcome (pickEvalMode remaining) rv pv
    let nextAcc = reconcile acc (outcomeScore o)
    scheduleLoop seed (remaining - 1) nextAcc

pub fn runSchedule : Int -> Int
pub fn runSchedule seed =
  let r = @p07.rulesDigest seed
  let p = @p08.planDigest seed
  scheduleLoop seed 1 (reconcile r p)

pub fn evalPass : Int -> Int
pub fn evalPass seed =
  let s = runSchedule seed
  let c = @p03.codecPass s
  reconcile s c

pub fn evalDigest : Int -> Int
pub fn evalDigest seed =
  let e = evalPass seed
  let r = @p07.ruleChain e
  let p = @p08.estimatePlan e
  let out = (e * 7 + r * 3 + p * 5 + 73) % 1000000000039
  if out < 0 then out + 1000000000039 else out
`,

    p10_report: `-- Layer 5: summary aggregation and report band classification

pub(all) type SummaryBand =
  | BandLow
  | BandMid
  | BandHigh
  | BandPeak

pub(all) type ReportEntry =
  | Entry SummaryBand Int Int

pub fn classifyBand : Int -> SummaryBand
pub fn classifyBand v =
  let m = (if v < 0 then 0 - v else v) % 4
  if m == 0 then BandLow
  else if m == 1 then BandMid
  else if m == 2 then BandHigh
  else BandPeak

pub fn bandWeight : SummaryBand -> Int
pub fn bandWeight b =
  match b with
    | BandLow -> 13
    | BandMid -> 29
    | BandHigh -> 59
    | BandPeak -> 101

pub fn entryScore : ReportEntry -> Int
pub fn entryScore e =
  match e with
    | Entry b primary secondary ->
      let w = bandWeight b
      let r = (primary * w + secondary * 7 + 19) % 1000000000039
      if r < 0 then r + 1000000000039 else r

pub fn buildEntry : Int -> ReportEntry
pub fn buildEntry seed =
  let ev = @p09.evalDigest seed
  let pl = @p08.planDigest seed
  let rl = @p07.rulesDigest seed
  let fl = @p06.foldDigest seed
  let primary = (ev + rl) % 1000000000039
  let secondary = (pl + fl) % 1000000000039
  Entry (classifyBand primary) primary secondary

pub fn combineEntries : ReportEntry -> ReportEntry -> ReportEntry
pub fn combineEntries a b =
  let sa = entryScore a
  let sb = entryScore b
  let rec = @p09.reconcile sa sb
  let band = classifyBand rec
  let merged = (sa + sb + rec) % 1000000000039
  Entry band merged rec

fn summaryLoop : ReportEntry -> Int -> Int -> ReportEntry
fn summaryLoop cur remaining seed =
  if remaining <= 0 then
    cur
  else
    let next = buildEntry (seed + remaining * 17)
    summaryLoop (combineEntries cur next) (remaining - 1) seed

pub fn summarize : Int -> Int
pub fn summarize seed =
  let e0 = buildEntry seed
  let finalEntry = summaryLoop e0 1 seed
  entryScore finalEntry

pub fn reportDigest : Int -> Int
pub fn reportDigest seed =
  let s = summarize seed
  let f = @p06.foldWindow s
  let p = @p08.planPass s
  let r = @p07.ruleChain s
  let out = (s * 11 + f * 3 + p * 5 + r * 7 + 89) % 1000000000039
  if out < 0 then out + 1000000000039 else out
`,

    p11_app: `-- Layer 6 (leaf main): mutated solely by --leaf-salt for incremental rebuild benchmarks

pub(all) type AppConfig =
  | Config Int Int Int

pub fn leafSalt : Unit -> Int
pub fn leafSalt () = ${saltExpr}

pub fn makeConfig : Int -> AppConfig
pub fn makeConfig salt =
  let base = @p00.norm (424242 + salt)
  let rounds = 4
  let bias = @p00.addMod (@p00.mulSmall salt 31337) 1009
  Config base rounds bias

pub fn configSeed : AppConfig -> Int
pub fn configSeed cfg =
  match cfg with
    | Config base rounds bias ->
      @p00.mix3 base rounds bias

pub fn stepApp : Int -> Int -> Int
pub fn stepApp seed k =
  let b = @p00.baseDigest (seed + k)
  let m = @p01.mathDigest (seed + k * 3)
  let r = @p07.rulesDigest (seed + k * 5)
  let e = @p09.evalDigest (seed + k * 7)
  let rep = @p10.reportDigest (seed + k * 11)
  let left = @p00.mix3 b m r
  let right = @p00.mix2 e rep
  @p00.mix2 left right

fn appLoop : Int -> Int -> Int -> Int
fn appLoop seed remaining acc =
  if remaining <= 0 then
    acc
  else
    let s = stepApp seed remaining
    let nextAcc = @p00.addMod (@p00.mulSmall acc 131) s
    appLoop seed (remaining - 1) nextAcc

pub fn runDag : Unit -> Int
pub fn runDag () =
  let cfg = makeConfig (leafSalt ())
  let seed = configSeed cfg
  let total = appLoop seed 2 seed
  @p00.addMod total (@p00.mulSmall (leafSalt ()) 9973)

pub fn main () =
  let checksum = runDag ()
  @io.println ("dag_checksum=" ++ @int.toString checksum)
`,
  };
}

// ---------- MoonBit sources ----------

function mbtSources(leafSalt) {
  const saltLit = `${leafSalt}L`;
  return {
    p00_base: `///|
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
  ${MOD}L
}

///|
pub fn norm(x : Int64) -> Int64 {
  let m = mod_val()
  let r = x % m
  if r < 0L { r + m } else { r }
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
fn walk_seeds(s : SeedKind, lane : Lane, remaining : Int64, acc : Int64) -> Int64 {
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
`,

    p01_math: `///|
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
`,

    p02_types: `///|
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
`,

    p03_codec: `///|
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
  let r = (shifted + b * 251L + 17L) % ${MOD}L
  if r < 0L { r + ${MOD}L } else { r }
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
`,

    p04_graph: `///|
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
      @p00.add_mod(@p00.mul_small(dst, 19L), @p02.shape_score(@p02.Scalar(boost)))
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
    Directed(@p00.add_mod(seed, 5L), idx, @p02.tag_weight(@p02.tag_from_int(idx)))
  } else {
    Skip(@p00.add_mod(seed, idx), idx * 7L + 3L)
  }
}

///|
fn walk_depth(st : VisitState, seed : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    @p00.add_mod(acc, state_value(st))
  } else {
    let e = make_edge(remaining, seed)
    let next_st = relax(st, e)
    let delta = @p00.mix2(state_value(next_st), @p01.series_sum(remaining))
    walk_depth(next_st, @p00.add_mod(seed, 11L), remaining - 1L, @p00.add_mod(acc, delta))
  }
}

///|
pub fn branch_score(seed : Int64) -> Int64 {
  let s1 = walk_depth(Unseen, seed, 2L, 0L)
  let s2 = walk_depth(Open(@p02.types_digest(seed)), @p00.add_mod(seed, 7L), 1L, s1)
  let s3 = walk_depth(Closed(@p00.base_digest(seed)), @p00.add_mod(seed, 19L), 1L, s2)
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
`,

    p05_filter: `///|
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
      if safe_x % d == 0L { Keep(safe_x + d) } else { Drop }
    }
    Above(lim) => if safe_x > lim { Keep(safe_x) } else { Trim(lim) }
    Below(lim) => if safe_x < lim { Keep(lim - safe_x) } else { Drop }
    Band(lo, hi) => if safe_x >= lo && safe_x <= hi { Keep(safe_x) } else { Trim(lo + hi) }
  }
}

///|
pub fn apply_verdict(v : Verdict, acc : Int64) -> Int64 {
  match v {
    Keep(x) => {
      let r = (acc + x * 7L + 11L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
    Trim(x) => {
      let r = (acc + (x % 991L) * 13L + 5L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
    Drop => {
      let r = (acc + 37L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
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
  let r = (w * 3L + f * 5L + 97L) % ${MOD}L
  if r < 0L { r + ${MOD}L } else { r }
}
`,

    p06_fold: `///|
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
          let na = (a + x) % ${MOD}L
          let nb = (b + na % 997L) % ${MOD}L
          Acc(na, nb, c)
        }
        MixMode => {
          let na = @p03.crc_step(a, x % 991L)
          let nc = @p04.graph_step(c, x % 977L)
          Acc(na, b, nc)
        }
        AltMode => {
          let nb = @p01.weighted_step(b, x % 17L + 1L)
          let nc = (c + nb % 997L + 31L) % ${MOD}L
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
          let a = (la + ra) % ${MOD}L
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
      let v = (a * 11L + b * 17L + c * 23L + 41L) % ${MOD}L
      if v < 0L { v + ${MOD}L } else { v }
    }
  }
}

///|
pub fn pick_mode(i : Int64) -> ReduceMode {
  let r = (if i < 0L { 0L - i } else { i }) % 3L
  if r == 0L { SumMode } else if r == 1L { MixMode } else { AltMode }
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
  let r = (w * 7L + m * 3L + 19L) % ${MOD}L
  if r < 0L { r + ${MOD}L } else { r }
}
`,

    p07_rules: `///|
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
      let r = (x * w + bonus) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
    GuardRule(p, lo, hi) => {
      let v = @p05.apply_verdict(@p05.eval_pred(@p05.Band(lo, hi), x), x)
      let r = (v + priority_weight(p) * 13L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
    FallbackRule(fb) => {
      let r = (x + fb * 7L + 53L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
  }
}

///|
pub fn resolve_priority(a : Priority, b : Priority) -> Priority {
  if priority_weight(a) >= priority_weight(b) { a } else { b }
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
    let folded = @p06.finish_acc(@p06.step_acc(@p06.pick_mode(remaining), @p06.init_acc(seed), step_val))
    let r = (acc + step_val + folded) % ${MOD}L
    let next_acc = if r < 0L { r + ${MOD}L } else { r }
    chain_loop(seed, remaining - 1L, next_acc)
  }
}

///|
pub fn rule_chain(seed : Int64) -> Int64 {
  let f = @p05.filter_digest(seed)
  let g = @p06.fold_digest(seed)
  chain_loop(seed, 1L, (f + g) % ${MOD}L)
}

///|
pub fn rules_digest(seed : Int64) -> Int64 {
  let ch = rule_chain(seed)
  let b = @p02.meta_score(@p02.build_meta(ch))
  let r = (ch * 13L + b * 7L + 29L) % ${MOD}L
  if r < 0L { r + ${MOD}L } else { r }
}
`,

    p08_plan: `///|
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
      let v = (n * f + 31L) % ${MOD}L
      if v < 0L { v + ${MOD}L } else { v }
    }
    Filter(n) => {
      let x = @p05.apply_verdict(@p05.eval_pred(@p05.pick_pred(n), n), n)
      let v = (x + f * 11L) % ${MOD}L
      if v < 0L { v + ${MOD}L } else { v }
    }
    Aggregate(n) => {
      let a = @p06.fold_window(n)
      let v = (a + n * f) % ${MOD}L
      if v < 0L { v + ${MOD}L } else { v }
    }
    Join(l, r) => {
      let g = @p04.graph_step(l, r)
      let v = (g + f * 23L) % ${MOD}L
      if v < 0L { v + ${MOD}L } else { v }
    }
  }
}

///|
pub fn pick_best(a : Int64, b : Int64, c : Int64) -> Int64 {
  let m = if a <= b { a } else { b }
  if m <= c { m } else { c }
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
  let r = (best + c_fast + c_bal + c_tho) % ${MOD}L
  if r < 0L { r + ${MOD}L } else { r }
}

///|
fn plan_loop(cur : Int64, remaining : Int64, acc : Int64) -> Int64 {
  if remaining <= 0L {
    acc
  } else {
    let est = estimate_plan(cur + remaining)
    let r = (acc * 5L + est + remaining * 17L) % ${MOD}L
    let next_acc = if r < 0L { r + ${MOD}L } else { r }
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
  let r = (p * 3L + f * 11L + 61L) % ${MOD}L
  if r < 0L { r + ${MOD}L } else { r }
}
`,

    p09_eval: `///|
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
pub fn eval_outcome(mode : EvalMode, rule_val : Int64, plan_val : Int64) -> Outcome {
  match mode {
    DryRun => Deferred((rule_val + plan_val) % ${MOD}L)
    Strict =>
      if rule_val >= plan_val {
        Accepted((rule_val - plan_val + ${MOD}L) % ${MOD}L)
      } else {
        Adjusted(rule_val, plan_val)
      }
    Adaptive => {
      let mid = (rule_val + plan_val) / 2L
      Accepted(mid % ${MOD}L)
    }
  }
}

///|
pub fn outcome_score(o : Outcome) -> Int64 {
  match o {
    Accepted(v) => {
      let r = (v * 3L + 17L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
    Adjusted(a, b) => @p03.pack_pair(a, b)
    Deferred(d) => {
      let r = (d * 5L + 43L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
  }
}

///|
pub fn pick_eval_mode(i : Int64) -> EvalMode {
  let r = (if i < 0L { 0L - i } else { i }) % 3L
  if r == 0L { DryRun } else if r == 1L { Strict } else { Adaptive }
}

///|
pub fn reconcile(a : Int64, b : Int64) -> Int64 {
  let o1 = eval_outcome(DryRun, a, b)
  let o2 = eval_outcome(Strict, a, b)
  let o3 = eval_outcome(Adaptive, a, b)
  let s = outcome_score(o1) + outcome_score(o2) + outcome_score(o3)
  let r = @p03.crc_step(s, a % 997L)
  if r < 0L { r + ${MOD}L } else { r }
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
  let out = (e * 7L + r * 3L + p * 5L + 73L) % ${MOD}L
  if out < 0L { out + ${MOD}L } else { out }
}
`,

    p10_report: `///|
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
      let r = (primary * w + secondary * 7L + 19L) % ${MOD}L
      if r < 0L { r + ${MOD}L } else { r }
    }
  }
}

///|
pub fn build_entry(seed : Int64) -> ReportEntry {
  let ev = @p09.eval_digest(seed)
  let pl = @p08.plan_digest(seed)
  let rl = @p07.rules_digest(seed)
  let fl = @p06.fold_digest(seed)
  let primary = (ev + rl) % ${MOD}L
  let secondary = (pl + fl) % ${MOD}L
  Entry(classify_band(primary), primary, secondary)
}

///|
pub fn combine_entries(a : ReportEntry, b : ReportEntry) -> ReportEntry {
  let sa = entry_score(a)
  let sb = entry_score(b)
  let rec = @p09.reconcile(sa, sb)
  let band = classify_band(rec)
  let merged = (sa + sb + rec) % ${MOD}L
  Entry(band, merged, rec)
}

///|
fn summary_loop(cur : ReportEntry, remaining : Int64, seed : Int64) -> ReportEntry {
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
  let out = (s * 11L + f * 3L + p * 5L + r * 7L + 89L) % ${MOD}L
  if out < 0L { out + ${MOD}L } else { out }
}
`,

    p11_app: `///|
/// Layer 6 (leaf main): mutated solely by --leaf-salt for incremental rebuild benchmarks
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
`,
  };
}

async function generateTsukuyomi(outDir, leafSalt) {
  const root = path.join(outDir, "tsukuyomi");
  const modContent = `module "dag_bench"\nversion "0.1.0"\n`;
  await writeIfChanged(path.join(root, "tky.mod"), modContent);

  const srcs = tkySources(leafSalt);
  const changed = [];
  for (const pkg of PACKAGES) {
    const isMain = pkg === "p11_app";
    const deps = DEPS[pkg];
    const importBlock =
      deps.length === 0
        ? ""
        : `import {\n${deps.map((d) => `  "dag_bench/${d}" as @${aliasOf(d)}`).join("\n")}\n}\n`;
    const pkgContent = `is_main ${isMain ? "true" : "false"}\n${importBlock}`;
    if (await writeIfChanged(path.join(root, pkg, "tky.pkg"), pkgContent)) {
      changed.push(`${pkg}/tky.pkg`);
    }
    const fileName = isMain ? "main.tky" : `${pkg}.tky`;
    if (await writeIfChanged(path.join(root, pkg, fileName), srcs[pkg])) {
      changed.push(`${pkg}/${fileName}`);
    }
  }
  return { root, changed };
}

async function generateMoonBit(outDir, leafSalt) {
  const root = path.join(outDir, "moonbit");
  const modContent = `name = "totto2727/dag_bench"\n\nversion = "0.1.0"\n\nsource = "."\n`;
  await writeIfChanged(path.join(root, "moon.mod"), modContent);

  const srcs = mbtSources(leafSalt);
  const changed = [];
  for (const pkg of PACKAGES) {
    const isMain = pkg === "p11_app";
    const deps = DEPS[pkg];
    const parts = [];
    if (deps.length > 0) {
      parts.push(
        `import {\n${deps
          .map((d) => `  "totto2727/dag_bench/${d}" @${aliasOf(d)},`)
          .join("\n")}\n}`
      );
    }
    if (isMain) {
      parts.push(
        `options(\n  "is-main": true,\n  link: {\n    "wasm": { "exports": [ "run_dag" ] },\n    "wasm-gc": { "exports": [ "run_dag" ] },\n  },\n)`
      );
    }
    const pkgContent = parts.length > 0 ? `${parts.join("\n\n")}\n` : "";
    if (await writeIfChanged(path.join(root, pkg, "moon.pkg"), pkgContent)) {
      changed.push(`${pkg}/moon.pkg`);
    }
    const fileName = isMain ? "main.mbt" : `${pkg}.mbt`;
    if (await writeIfChanged(path.join(root, pkg, fileName), srcs[pkg])) {
      changed.push(`${pkg}/${fileName}`);
    }
  }
  return { root, changed };
}

async function main() {
  const { target, leafSalt, outDir } = parseArgs(process.argv.slice(2));
  const summary = [];
  if (target === "moonbit" || target === "both") {
    const res = await generateMoonBit(outDir, leafSalt);
    summary.push(`moonbit: ${res.root} (updated ${res.changed.length} files: ${res.changed.join(", ") || "none"})`);
  }
  if (target === "tsukuyomi" || target === "both") {
    const res = await generateTsukuyomi(outDir, leafSalt);
    summary.push(`tsukuyomi: ${res.root} (updated ${res.changed.length} files: ${res.changed.join(", ") || "none"})`);
  }
  for (const line of summary) {
    console.log(line);
  }
}

await main();
