import { Array, String } from 'effect'

import { depsOf, FUNCS_PER_PKG, LAYERS, PER_LAYER, pkgName } from './large-sources.ts'

const OP_KINDS = 4
const TWO_DEPS = 2
const THREE_MULT = 3
const FIVE_ADD = 5
const NINE_ADD = 9
const THIRTEEN_MULT = 13
const ADD_CONST = 17

const opName = (opKind: number): string => {
  if (opKind === 0) {
    return 'NodeOp.AddOp'
  }
  if (opKind === 1) {
    return 'NodeOp.MulOp'
  }
  return opKind === TWO_DEPS ? 'NodeOp.XorOp' : 'NodeOp.MixOp'
}

export const genBloodLibPkg = (idx: number): string => {
  const name = pkgName(idx)
  const deps = depsOf(idx)
  const header = [
    `namespace ${name}`,
    '',
    '@derive(Copy)',
    'enum NodeOp {',
    '    AddOp,',
    '    MulOp,',
    '    XorOp,',
    '    MixOp,',
    '}',
    '',
    '@derive(Copy)',
    'struct StateRec {',
    '    a: i64,',
    '    b: i64,',
    '    c: i64,',
    '    acc: i64,',
    '}',
    '',
    'fn apply_op(op: NodeOp, st: StateRec, k: i64) -> StateRec {',
    '    let m = 1000000007i64',
    '    let delta = match op {',
    '        .AddOp => (st.a + st.b + k * 131i64) % m,',
    '        .MulOp => (st.a * 37i64 + st.c + k) % m,',
    '        .XorOp => (st.b * 7i64 + st.c * 13i64 + k * 7i64) % m,',
    '        .MixOp => (((st.a + k) % 65536i64) * 11i64 + st.b) % m,',
    '    }',
    '    let na = (st.b + delta) % m',
    '    let nb = (st.c + k) % m',
    '    let nc = (na + 17i64) % m',
    '    let nacc = (st.acc * 131i64 + delta + nc) % m',
    '    StateRec { a: na, b: nb, c: nc, acc: nacc }',
    '}',
    '',
  ]
  const steps = Array.makeBy(
    FUNCS_PER_PKG,
    (fnIdx) =>
      `fn step_${fnIdx}(st: StateRec) -> StateRec { apply_op(${opName((idx + fnIdx) % OP_KINDS)}, st, ${idx * FUNCS_PER_PKG + fnIdx + 1}i64) }`,
  )
  const curLines =
    deps.length === TWO_DEPS
      ? [
          `    let a = ${pkgName(deps[0] ?? 0)}.eval_pkg((seed + ${idx + 1}i64) % m)`,
          `    let b = ${pkgName(deps[1] ?? 0)}.eval_pkg((seed + ${idx * THREE_MULT + FIVE_ADD}i64) % m)`,
          `    let cur = (a * 37i64 + b + ${idx + ADD_CONST}i64) % m`,
        ]
      : ['    let cur = seed']
  const body = [
    '',
    'pub fn eval_pkg(seed: i64) -> i64 {',
    '    let m = 1000000007i64',
    ...curLines,
    `    let a0 = (cur + ${idx * THIRTEEN_MULT + 1}i64) % m`,
    `    let b0 = (cur * 7i64 + ${idx * FIVE_ADD + THREE_MULT}i64) % m`,
    `    let c0 = (a0 + b0 + ${idx + NINE_ADD}i64) % m`,
    '    let s0 = StateRec { a: a0, b: b0, c: c0, acc: cur % m }',
    ...Array.makeBy(FUNCS_PER_PKG, (fnIdx) => `    let s${fnIdx + 1} = step_${fnIdx}(s${fnIdx})`),
    `    s${FUNCS_PER_PKG}.acc`,
    '}',
    '',
  ]
  return Array.flatten([header, steps, body]).join('\n')
}

export const genBloodApp = (salt: number): string => {
  const lastBase = (LAYERS - 1) * PER_LAYER
  const foldLines = Array.flatMap(
    Array.makeBy(PER_LAYER, (pos) => pos),
    (pos) => [
      `    let v${pos} = ${pkgName(lastBase + pos)}.eval_pkg((t${pos} + ${pos + 1 + salt}i64) % m)`,
      `    let t${pos + 1} = (t${pos} * 131i64 + v${pos} + ${pos + 1}i64) % m`,
    ],
  )
  return [
    'namespace p64_app',
    '',
    'pub fn run_dag64() -> i64 {',
    '    let m = 1000000007i64',
    `    let t0 = (${salt}i64 * 131i64 + 17i64) % m`,
    ...foldLines,
    `    t${PER_LAYER}`,
    '}',
    '',
    'pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {',
    '    let total = run_dag64()',
    // oxlint-disable-next-line eslint/no-template-curly-in-string -- Blood string interpolation literal.
    '    std.sys.Stdio.write_out("dag64_checksum=${total}\\n")?',
    '}',
    '',
  ].join('\n')
}

export const genBloodAppTest = (expected: string, fnName: string): string =>
  [
    `namespace ${fnName === 'run_dag' ? 'p11_app' : 'p64_app'}`,
    '',
    'test "dag checksum" {',
    `    let got = ${fnName}()`,
    String.isEmpty(expected) ? '    assert got >= 0i64 && got < 1000000000039i64' : `    assert got == ${expected}i64`,
    '}',
    '',
  ].join('\n')
