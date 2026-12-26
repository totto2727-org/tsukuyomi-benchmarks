import { tkyP00Base, tkyP01Math, tkyP02Types, tkyP03Codec } from './tky-sources-a.ts'
import { tkyP04Graph, tkyP05Filter, tkyP06Fold, tkyP07Rules } from './tky-sources-b.ts'

const tkyP08Plan = `-- Layer 4: execution plan staging and cost model selection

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
`

const tkyP09Eval = `-- Layer 5: plan evaluator and rule/codec reconciliation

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
`

const tkyP10Report = `-- Layer 5: summary aggregation and report band classification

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
`

const buildTkyP11App = (leafSalt: number): string => {
  const saltExpr = leafSalt < 0 ? `(${leafSalt})` : `${leafSalt}`
  return `-- Layer 6 (leaf main): mutated solely by --leaf-salt for incremental rebuild benchmarks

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
`
}

export const tkySources = (leafSalt: number): Record<string, string> => ({
  p00_base: tkyP00Base,
  p01_math: tkyP01Math,
  p02_types: tkyP02Types,
  p03_codec: tkyP03Codec,
  p04_graph: tkyP04Graph,
  p05_filter: tkyP05Filter,
  p06_fold: tkyP06Fold,
  p07_rules: tkyP07Rules,
  p08_plan: tkyP08Plan,
  p09_eval: tkyP09Eval,
  p10_report: tkyP10Report,
  p11_app: buildTkyP11App(leafSalt),
})
