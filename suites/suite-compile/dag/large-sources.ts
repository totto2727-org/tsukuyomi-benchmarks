import { Array } from 'effect'

export const LAYERS = 4
export const PER_LAYER = 16
export const LIB_PACKAGES = LAYERS * PER_LAYER
export const FUNCS_PER_PKG = 64
const MOD_PRIME = 1_000_000_007
const PAD_LEN = 2
const OP_KINDS = 4
const TWO_DEPS = 2
const THREE_MULT = 3
const FIVE_ADD = 5
const SEVEN_MULT = 7
const NINE_ADD = 9
const ELEVEN_MULT = 11
const THIRTEEN_MULT = 13
const ADD_CONST = 17
const MULTIPLIER_B = 37
const MULTIPLIER_A = 131
const MIX_MOD = 65_536

export const pkgName = (idx: number): string => `p${String(idx).padStart(PAD_LEN, '0')}`

export const depsOf = (idx: number): number[] => {
  if (idx < PER_LAYER) {
    return []
  }
  const layer = Math.floor(idx / PER_LAYER)
  const pos = idx % PER_LAYER
  const prevBase = (layer - 1) * PER_LAYER
  return [prevBase + pos, prevBase + ((pos + layer + 1) % PER_LAYER)]
}

const big = (val: number): bigint => BigInt(String(val))

const evalSingleStep = (
  state: { aVal: bigint; bVal: bigint; cVal: bigint; acc: bigint },
  opKind: number,
  kVal: bigint,
): { aVal: bigint; bVal: bigint; cVal: bigint; acc: bigint } => {
  const mod = big(MOD_PRIME)
  const computeDelta = (): bigint => {
    if (opKind === 0) {
      return (state.aVal + state.bVal + kVal * big(MULTIPLIER_A)) % mod
    }
    if (opKind === 1) {
      return (state.aVal * big(MULTIPLIER_B) + state.cVal + kVal) % mod
    }
    if (opKind === TWO_DEPS) {
      return (state.bVal * big(SEVEN_MULT) + state.cVal * big(THIRTEEN_MULT) + kVal * big(SEVEN_MULT)) % mod
    }
    return (((state.aVal + kVal) % big(MIX_MOD)) * big(ELEVEN_MULT) + state.bVal) % mod
  }
  const delta = computeDelta()
  const nextA = (state.bVal + delta) % mod
  const nextB = (state.cVal + kVal) % mod
  const nextC = (nextA + big(ADD_CONST)) % mod
  const nextAcc = (state.acc * big(MULTIPLIER_A) + delta + nextC) % mod
  return { aVal: nextA, bVal: nextB, cVal: nextC, acc: nextAcc }
}

const evalPkgBig = (idx: number, seed: bigint): bigint => {
  const mod = big(MOD_PRIME)
  const deps = depsOf(idx)
  const cur =
    deps.length === TWO_DEPS
      ? (evalPkgBig(deps[0] ?? 0, (seed + big(idx + 1)) % mod) * big(MULTIPLIER_B) +
          evalPkgBig(deps[1] ?? 0, (seed + big(idx * THREE_MULT + FIVE_ADD)) % mod) +
          big(idx + ADD_CONST)) %
        mod
      : seed
  const a0 = (cur + big(idx * THIRTEEN_MULT + 1)) % mod
  const b0 = (cur * big(SEVEN_MULT) + big(idx * FIVE_ADD + THREE_MULT)) % mod
  const initState = { aVal: a0, bVal: b0, cVal: (a0 + b0 + big(idx + NINE_ADD)) % mod, acc: cur % mod }
  const finalState = Array.reduce(
    Array.makeBy(FUNCS_PER_PKG, (fnIdx) => fnIdx),
    initState,
    (st, fnIdx) => evalSingleStep(st, (idx + fnIdx) % OP_KINDS, big(idx * FUNCS_PER_PKG + fnIdx + 1)),
  )
  return finalState.acc
}

export const computeExpectedChecksum = (salt: number): string => {
  const mod = big(MOD_PRIME)
  const initTotal = big(salt * MULTIPLIER_A + ADD_CONST) % mod
  const lastBase = (LAYERS - 1) * PER_LAYER
  const total = Array.reduce(
    Array.makeBy(PER_LAYER, (pos) => pos),
    initTotal,
    (acc, pos) => {
      const val = evalPkgBig(lastBase + pos, (acc + big(pos + 1 + salt)) % mod)
      return (acc * big(MULTIPLIER_A) + val + big(pos + 1)) % mod
    },
  )
  return total.toString()
}

const opName = (opKind: number, names: [string, string, string, string]): string => {
  if (opKind === 0) {
    return names[0]
  }
  if (opKind === 1) {
    return names[1]
  }
  return opKind === TWO_DEPS ? names[TWO_DEPS] : names[THREE_MULT]
}

export const genTkyLibPkg = (idx: number): string => {
  const name = pkgName(idx)
  const deps = depsOf(idx)
  const header = [
    `-- Auto-generated 100%-reachable package ${name}`,
    `pub(all) type NodeOp_${name} =`,
    `  | AddOp_${name}`,
    `  | MulOp_${name}`,
    `  | XorOp_${name}`,
    `  | MixOp_${name}`,
    '',
    `pub(all) record StateRec_${name} {`,
    '  a : Int,',
    '  b : Int,',
    '  c : Int,',
    '  acc : Int',
    '}',
    '',
    `fn applyOp_${name} : NodeOp_${name} -> StateRec_${name} -> Int -> StateRec_${name}`,
    `fn applyOp_${name} op st k =`,
    '  let m = 1000000007',
    '  let delta =',
    '    match op with',
    `      | AddOp_${name} -> (st.a + st.b + k * 131) % m`,
    `      | MulOp_${name} -> (st.a * 37 + st.c + k) % m`,
    `      | XorOp_${name} -> (st.b * 7 + st.c * 13 + k * 7) % m`,
    `      | MixOp_${name} -> (((st.a + k) % 65536) * 11 + st.b) % m`,
    '  let na = (st.b + delta) % m',
    '  let nb = (st.c + k) % m',
    '  let nc = (na + 17) % m',
    '  let nacc = (st.acc * 131 + delta + nc) % m',
    `  StateRec_${name} { a = na, b = nb, c = nc, acc = nacc }`,
    '',
  ]
  const steps = Array.flatMap(
    Array.makeBy(FUNCS_PER_PKG, (fnIdx) => fnIdx),
    (fnIdx) => {
      const ctor = opName((idx + fnIdx) % OP_KINDS, [
        `AddOp_${name}`,
        `MulOp_${name}`,
        `XorOp_${name}`,
        `MixOp_${name}`,
      ])
      const kVal = idx * FUNCS_PER_PKG + fnIdx + 1
      return [
        `fn step_${name}_${fnIdx} : StateRec_${name} -> StateRec_${name}`,
        `fn step_${name}_${fnIdx} st =`,
        `  let s1 = applyOp_${name} ${ctor} st ${kVal}`,
        '  s1',
        '',
      ]
    },
  )
  const curLines =
    deps.length === TWO_DEPS
      ? [
          `  let a = @${pkgName(deps[0] ?? 0)}.evalPkg ((seed + ${idx + 1}) % m)`,
          `  let b = @${pkgName(deps[1] ?? 0)}.evalPkg ((seed + ${idx * THREE_MULT + FIVE_ADD}) % m)`,
          `  let cur = (a * 37 + b + ${idx + ADD_CONST}) % m`,
        ]
      : ['  let cur = seed']
  const body = [
    'pub fn evalPkg : Int -> Int',
    'pub fn evalPkg seed =',
    '  let m = 1000000007',
    ...curLines,
    `  let s0 = StateRec_${name} {`,
    `    a = (cur + ${idx * THIRTEEN_MULT + 1}) % m,`,
    `    b = (cur * 7 + ${idx * FIVE_ADD + THREE_MULT}) % m,`,
    `    c = ((cur + ${idx * THIRTEEN_MULT + 1}) % m + (cur * 7 + ${idx * FIVE_ADD + THREE_MULT}) % m + ${idx + NINE_ADD}) % m,`,
    '    acc = cur % m',
    '  }',
    ...Array.makeBy(FUNCS_PER_PKG, (fnIdx) => `  let s${fnIdx + 1} = step_${name}_${fnIdx} s${fnIdx}`),
    `  s${FUNCS_PER_PKG}.acc`,
    '',
  ]
  return Array.flatten([header, steps, body]).join('\n')
}

export const genTkyApp = (salt: number): string => {
  const lastBase = (LAYERS - 1) * PER_LAYER
  const foldLines = Array.flatMap(
    Array.makeBy(PER_LAYER, (pos) => pos),
    (pos) => [
      `  let v${pos} = @${pkgName(lastBase + pos)}.evalPkg ((t${pos} + ${pos + 1 + salt}) % m)`,
      `  let t${pos + 1} = (t${pos} * 131 + v${pos} + ${pos + 1}) % m`,
    ],
  )
  return [
    `-- Auto-generated 64-package DAG root (salt=${salt})`,
    'pub fn runDag64 : Unit -> Int ! Never',
    'pub fn runDag64 () =',
    '  let m = 1000000007',
    `  let t0 = (${salt} * 131 + 17) % m`,
    ...foldLines,
    `  t${PER_LAYER}`,
    '',
    'pub fn main : Unit -> Unit ! Never with { Io }',
    'pub fn main () =',
    '  @io.println ("dag64_checksum=" ++ @int.toString (runDag64 ()))',
    '',
  ].join('\n')
}

export const genMbtLibPkg = (idx: number): string => {
  const deps = depsOf(idx)
  const header = [
    '///|',
    'priv enum NodeOp {',
    '  AddOp',
    '  MulOp',
    '  XorOp',
    '  MixOp',
    '}',
    '',
    '///|',
    'priv struct StateRec {',
    '  a : Int64',
    '  b : Int64',
    '  c : Int64',
    '  acc : Int64',
    '}',
    '',
    '///|',
    'fn apply_op(op : NodeOp, st : StateRec, k : Int64) -> StateRec {',
    '  let m : Int64 = 1000000007L',
    '  let delta : Int64 = match op {',
    '    AddOp => (st.a + st.b + k * 131L) % m',
    '    MulOp => (st.a * 37L + st.c + k) % m',
    '    XorOp => (st.b * 7L + st.c * 13L + k * 7L) % m',
    '    MixOp => ((st.a + k) % 65536L * 11L + st.b) % m',
    '  }',
    '  let na = (st.b + delta) % m',
    '  let nb = (st.c + k) % m',
    '  let nc = (na + 17L) % m',
    '  let nacc = (st.acc * 131L + delta + nc) % m',
    '  { a: na, b: nb, c: nc, acc: nacc, }',
    '}',
    '',
  ]
  const steps = Array.flatMap(
    Array.makeBy(FUNCS_PER_PKG, (fnIdx) => fnIdx),
    (fnIdx) => {
      const ctor = opName((idx + fnIdx) % OP_KINDS, ['AddOp', 'MulOp', 'XorOp', 'MixOp'])
      return [
        '///|',
        `fn step_${fnIdx}(st : StateRec) -> StateRec {`,
        `  apply_op(${ctor}, st, ${idx * FUNCS_PER_PKG + fnIdx + 1}L)`,
        '}',
        '',
      ]
    },
  )
  const curLines =
    deps.length === TWO_DEPS
      ? [
          `  let a = @${pkgName(deps[0] ?? 0)}.eval_pkg((seed + ${idx + 1}L) % m)`,
          `  let b = @${pkgName(deps[1] ?? 0)}.eval_pkg((seed + ${idx * THREE_MULT + FIVE_ADD}L) % m)`,
          `  let cur = (a * 37L + b + ${idx + ADD_CONST}L) % m`,
        ]
      : ['  let cur = seed']
  const body = [
    '///|',
    'pub fn eval_pkg(seed : Int64) -> Int64 {',
    '  let m : Int64 = 1000000007L',
    ...curLines,
    `  let a0 = (cur + ${idx * THIRTEEN_MULT + 1}L) % m`,
    `  let b0 = (cur * 7L + ${idx * FIVE_ADD + THREE_MULT}L) % m`,
    `  let c0 = (a0 + b0 + ${idx + NINE_ADD}L) % m`,
    '  let s0 : StateRec = { a: a0, b: b0, c: c0, acc: cur % m, }',
    ...Array.makeBy(FUNCS_PER_PKG, (fnIdx) => `  let s${fnIdx + 1} = step_${fnIdx}(s${fnIdx})`),
    `  s${FUNCS_PER_PKG}.acc`,
    '}',
    '',
  ]
  return Array.flatten([header, steps, body]).join('\n')
}

export const genMbtApp = (salt: number): string => {
  const lastBase = (LAYERS - 1) * PER_LAYER
  const foldLines = Array.flatMap(
    Array.makeBy(PER_LAYER, (pos) => pos),
    (pos) => [
      `  let v${pos} = @${pkgName(lastBase + pos)}.eval_pkg((t${pos} + ${pos + 1 + salt}L) % m)`,
      `  let t${pos + 1} = (t${pos} * 131L + v${pos} + ${pos + 1}L) % m`,
    ],
  )
  return [
    '///|',
    'pub fn run_dag64() -> Int64 {',
    '  let m : Int64 = 1000000007L',
    `  let t0 : Int64 = (${salt}L * 131L + 17L) % m`,
    ...foldLines,
    `  t${PER_LAYER}`,
    '}',
    '',
    '///|',
    'fn main {',
    '  println("dag64_checksum=" + run_dag64().to_string())',
    '}',
    '',
  ].join('\n')
}

export const genRustLibCrate = (idx: number): string => {
  const deps = depsOf(idx)
  const header = [
    'enum NodeOp {',
    '    AddOp,',
    '    MulOp,',
    '    XorOp,',
    '    MixOp,',
    '}',
    '',
    'struct StateRec {',
    '    a: i64,',
    '    b: i64,',
    '    c: i64,',
    '    acc: i64,',
    '}',
    '',
    'fn apply_op(op: NodeOp, st: StateRec, k: i64) -> StateRec {',
    '    const M: i64 = 1_000_000_007;',
    '    let delta = match op {',
    '        NodeOp::AddOp => (st.a + st.b + k * 131) % M,',
    '        NodeOp::MulOp => (st.a * 37 + st.c + k) % M,',
    '        NodeOp::XorOp => (st.b * 7 + st.c * 13 + k * 7) % M,',
    '        NodeOp::MixOp => (((st.a + k) % 65536) * 11 + st.b) % M,',
    '    };',
    '    let na = (st.b + delta) % M;',
    '    let nb = (st.c + k) % M;',
    '    let nc = (na + 17) % M;',
    '    let nacc = (st.acc * 131 + delta + nc) % M;',
    '    StateRec {',
    '        a: na,',
    '        b: nb,',
    '        c: nc,',
    '        acc: nacc,',
    '    }',
    '}',
    '',
  ]
  const steps = Array.flatMap(
    Array.makeBy(FUNCS_PER_PKG, (fnIdx) => fnIdx),
    (fnIdx) => {
      const ctor = opName((idx + fnIdx) % OP_KINDS, [
        'NodeOp::AddOp',
        'NodeOp::MulOp',
        'NodeOp::XorOp',
        'NodeOp::MixOp',
      ])
      return [
        `fn step_${fnIdx}(st: StateRec) -> StateRec {`,
        `    apply_op(${ctor}, st, ${idx * FUNCS_PER_PKG + fnIdx + 1})`,
        '}',
        '',
      ]
    },
  )
  const curLines =
    deps.length === TWO_DEPS
      ? [
          `    let a = ${pkgName(deps[0] ?? 0)}::eval_pkg((seed + ${idx + 1}) % M);`,
          `    let b = ${pkgName(deps[1] ?? 0)}::eval_pkg((seed + ${idx * THREE_MULT + FIVE_ADD}) % M);`,
          `    let cur = (a * 37 + b + ${idx + ADD_CONST}) % M;`,
        ]
      : ['    let cur = seed;']
  const body = [
    'pub fn eval_pkg(seed: i64) -> i64 {',
    '    const M: i64 = 1_000_000_007;',
    ...curLines,
    `    let a0 = (cur + ${idx * THIRTEEN_MULT + 1}) % M;`,
    `    let b0 = (cur * 7 + ${idx * FIVE_ADD + THREE_MULT}) % M;`,
    `    let c0 = (a0 + b0 + ${idx + NINE_ADD}) % M;`,
    '    let s0 = StateRec {',
    '        a: a0,',
    '        b: b0,',
    '        c: c0,',
    '        acc: cur % M,',
    '    };',
    ...Array.makeBy(FUNCS_PER_PKG, (fnIdx) => `    let s${fnIdx + 1} = step_${fnIdx}(s${fnIdx});`),
    `    s${FUNCS_PER_PKG}.acc`,
    '}',
    '',
  ]
  return Array.flatten([header, steps, body]).join('\n')
}

export const genRustApp = (salt: number): string => {
  const lastBase = (LAYERS - 1) * PER_LAYER
  const foldLines = Array.flatMap(
    Array.makeBy(PER_LAYER, (pos) => pos),
    (pos) => [
      `    let v${pos} = ${pkgName(lastBase + pos)}::eval_pkg((t${pos} + ${pos + 1 + salt}) % M);`,
      `    let t${pos + 1} = (t${pos} * 131 + v${pos} + ${pos + 1}) % M;`,
    ],
  )
  const expected = computeExpectedChecksum(salt)
  return [
    'fn run_dag64() -> i64 {',
    '    const M: i64 = 1_000_000_007;',
    `    let t0: i64 = (${salt} * 131 + 17) % M;`,
    ...foldLines,
    `    t${PER_LAYER}`,
    '}',
    '',
    'fn main() {',
    '    println!("dag64_checksum={}", run_dag64());',
    '}',
    '',
    '#[cfg(test)]',
    'mod tests {',
    '    use super::run_dag64;',
    '',
    '    #[test]',
    '    fn dag_checksum() {',
    `        assert_eq!(run_dag64(), ${expected});`,
    '    }',
    '}',
    '',
  ].join('\n')
}

export const genGoLibPkg = (idx: number): string => {
  const name = pkgName(idx)
  const deps = depsOf(idx)
  const sortedImports = [...deps].toSorted((left, right) => left - right)
  const imports =
    sortedImports.length === TWO_DEPS
      ? [
          'import (',
          `\t"dag64/${pkgName(sortedImports[0] ?? 0)}"`,
          `\t"dag64/${pkgName(sortedImports[1] ?? 0)}"`,
          ')',
          '',
        ]
      : []
  const header = [
    `package ${name}`,
    '',
    ...imports,
    'type nodeOp int',
    '',
    'const (',
    '\taddOp nodeOp = iota',
    '\tmulOp',
    '\txorOp',
    '\tmixOp',
    ')',
    '',
    'type stateRec struct {',
    '\ta, b, c, acc int64',
    '}',
    '',
    'func applyOp(op nodeOp, st stateRec, k int64) stateRec {',
    '\tconst m int64 = 1000000007',
    '\tvar delta int64',
    '\tswitch op {',
    '\tcase addOp:',
    '\t\tdelta = (st.a + st.b + k*131) % m',
    '\tcase mulOp:',
    '\t\tdelta = (st.a*37 + st.c + k) % m',
    '\tcase xorOp:',
    '\t\tdelta = (st.b*7 + st.c*13 + k*7) % m',
    '\tdefault:',
    '\t\tdelta = (((st.a+k)%65536)*11 + st.b) % m',
    '\t}',
    '\tna := (st.b + delta) % m',
    '\tnb := (st.c + k) % m',
    '\tnc := (na + 17) % m',
    '\tnacc := (st.acc*131 + delta + nc) % m',
    '\treturn stateRec{a: na, b: nb, c: nc, acc: nacc}',
    '}',
    '',
  ]
  const steps = Array.flatMap(
    Array.makeBy(FUNCS_PER_PKG, (fnIdx) => fnIdx),
    (fnIdx) => {
      const ctor = opName((idx + fnIdx) % OP_KINDS, ['addOp', 'mulOp', 'xorOp', 'mixOp'])
      return [
        `func step${fnIdx}(st stateRec) stateRec {`,
        `\treturn applyOp(${ctor}, st, ${idx * FUNCS_PER_PKG + fnIdx + 1})`,
        '}',
        '',
      ]
    },
  )
  const curLines =
    deps.length === TWO_DEPS
      ? [
          `\ta := ${pkgName(deps[0] ?? 0)}.EvalPkg((seed + ${idx + 1}) % m)`,
          `\tb := ${pkgName(deps[1] ?? 0)}.EvalPkg((seed + ${idx * THREE_MULT + FIVE_ADD}) % m)`,
          `\tcur := (a*37 + b + ${idx + ADD_CONST}) % m`,
        ]
      : ['\tcur := seed']
  const body = [
    'func EvalPkg(seed int64) int64 {',
    '\tconst m int64 = 1000000007',
    ...curLines,
    `\ta0 := (cur + ${idx * THIRTEEN_MULT + 1}) % m`,
    `\tb0 := (cur*7 + ${idx * FIVE_ADD + THREE_MULT}) % m`,
    `\tc0 := (a0 + b0 + ${idx + NINE_ADD}) % m`,
    '\ts0 := stateRec{a: a0, b: b0, c: c0, acc: cur % m}',
    ...Array.makeBy(FUNCS_PER_PKG, (fnIdx) => `\ts${fnIdx + 1} := step${fnIdx}(s${fnIdx})`),
    `\treturn s${FUNCS_PER_PKG}.acc`,
    '}',
    '',
  ]
  return Array.flatten([header, steps, body]).join('\n')
}

export const genGoApp = (salt: number): string => {
  const lastBase = (LAYERS - 1) * PER_LAYER
  const imports = ['\t"fmt"', '', ...Array.makeBy(PER_LAYER, (pos) => `\t"dag64/${pkgName(lastBase + pos)}"`)]
  const foldLines = Array.flatMap(
    Array.makeBy(PER_LAYER, (pos) => pos),
    (pos) => [
      `\tv${pos} := ${pkgName(lastBase + pos)}.EvalPkg((t${pos} + ${pos + 1 + salt}) % m)`,
      `\tt${pos + 1} := (t${pos}*131 + v${pos} + ${pos + 1}) % m`,
    ],
  )
  return [
    'package main',
    '',
    'import (',
    ...imports,
    ')',
    '',
    'func runDag64() int64 {',
    '\tconst m int64 = 1000000007',
    `\tt0 := int64(${salt}*131+17) % m`,
    ...foldLines,
    `\treturn t${PER_LAYER}`,
    '}',
    '',
    'func main() {',
    '\tfmt.Printf("dag64_checksum=%d\\n", runDag64())',
    '}',
    '',
  ].join('\n')
}
