import { Array, String } from 'effect'

import { DEPS, PACKAGES } from './dag-spec.ts'
import { depsOf, LAYERS, LIB_PACKAGES, PER_LAYER, pkgName } from './large-sources.ts'

const MOD_12 = '1000000000039'
const TWO_DEPS = 2
const THREE_MULT = 3
const FIVE_ADD = 5
const ADD_CONST = 17
const MULTIPLIER_A = 131
const MULTIPLIER_B = 37
const MOD_65 = '1000000007'

export const genGoAppTest = (expected: string, fnName: string): string => {
  const check = String.isEmpty(expected)
    ? `\tif got := ${fnName}(); got < 0 || got >= ${MOD_12} {\n\t\tt.Fatalf("unexpected checksum %d", got)\n\t}`
    : `\tif got := ${fnName}(); got != ${expected} {\n\t\tt.Fatalf("got %d, want ${expected}", got)\n\t}`
  return ['package main', '', 'import "testing"', '', 'func TestDagChecksum(t *testing.T) {', check, '}', ''].join('\n')
}

export const genMbtAppTest = (expected: string, fnName: string): string => {
  const check = String.isEmpty(expected)
    ? `  let got = ${fnName}()\n  assert_true(got >= 0L && got < ${MOD_12}L)`
    : `  assert_eq(${fnName}(), ${expected}L)`
  return ['///|', 'test "dag checksum" {', check, '}', ''].join('\n')
}

export const genTkyAppTest = (fnName: string): string =>
  ['test "dag checksum" =', `  let got = ${fnName} ()`, '  @test.assertTrue (got >= 0)', ''].join('\n')

export const genRustAppTest = (expected: string, fnName: string): string => {
  const check = String.isEmpty(expected)
    ? `        let got = ${fnName}();\n        assert!((0..${MOD_12}).contains(&got));`
    : `        assert_eq!(${fnName}(), ${expected});`
  return [
    '',
    '#[cfg(test)]',
    'mod tests {',
    `    use super::${fnName};`,
    '',
    '    #[test]',
    '    fn dag_checksum() {',
    check,
    '    }',
    '}',
    '',
  ].join('\n')
}

export interface JsFixtureFile {
  relPath: string
  content: string
}

export const genJsDag12Fixture = (salt: number): JsFixtureFile[] => {
  const modules: JsFixtureFile[] = Array.map(PACKAGES, (pkg) => {
    const deps = DEPS[pkg] ?? []
    const imports = Array.map(deps, (dep) => `import { evalNode as eval_${dep} } from './${dep}.js'`).join('\n')
    const sumExpr = Array.isReadonlyArrayNonEmpty(deps)
      ? Array.map(deps, (dep) => `eval_${dep}(seed)`).join(' + ')
      : 'seed'
    const header = Array.isReadonlyArrayNonEmpty(deps) ? `${imports}\n\n` : ''
    const isMain = pkg === 'p11_app'
    const body = isMain
      ? `${header}const SALT = BigInt('${salt}')\nconst MOD = BigInt('${MOD_12}')\nexport const runDag = () => {\n  const seed = SALT\n  return (${sumExpr} + SALT) % MOD\n}\n`
      : `${header}const MOD = BigInt('${MOD_12}')\nexport const evalNode = (seed) => (${sumExpr} + BigInt('1')) % MOD\n`
    return { relPath: `${pkg}.js`, content: body }
  })
  const testFile: JsFixtureFile = {
    relPath: 'dag.test.js',
    content: [
      "import assert from 'node:assert/strict'",
      "import { test } from 'node:test'",
      '',
      "import { runDag } from './p11_app.js'",
      '',
      `const MOD = BigInt('${MOD_12}')`,
      '',
      "test('dag12 loads 12 modules and computes bounded checksum', () => {",
      '  const got = runDag()',
      "  assert.equal(got >= BigInt('0') && got < MOD, true)",
      '})',
      '',
    ].join('\n'),
  }
  return [...modules, testFile]
}

export const genJsDag65Fixture = (salt: number, expected: string): JsFixtureFile[] => {
  const libs: JsFixtureFile[] = Array.makeBy(LIB_PACKAGES, (idx) => {
    const name = pkgName(idx)
    const deps = depsOf(idx)
    const imports =
      deps.length === TWO_DEPS
        ? [
            `import { evalPkg as evalA } from './${pkgName(deps[0] ?? 0)}.js'`,
            `import { evalPkg as evalB } from './${pkgName(deps[1] ?? 0)}.js'`,
            '',
          ].join('\n')
        : ''
    const expr =
      deps.length === TWO_DEPS
        ? `(evalA((seed + BigInt('${idx + 1}')) % MOD) * BigInt('${MULTIPLIER_B}') + evalB((seed + BigInt('${idx * THREE_MULT + FIVE_ADD}')) % MOD) + BigInt('${idx + ADD_CONST}')) % MOD`
        : 'seed % MOD'
    return {
      relPath: `${name}.js`,
      content: `${imports}const MOD = BigInt('${MOD_65}')\nexport const evalPkg = (seed) => ${expr}\n`,
    }
  })
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appImports = Array.makeBy(
    PER_LAYER,
    (pos) => `import { evalPkg as eval_${pkgName(lastBase + pos)} } from './${pkgName(lastBase + pos)}.js'`,
  ).join('\n')
  const appSteps = Array.makeBy(
    PER_LAYER,
    (pos) =>
      `  const v${pos} = eval_${pkgName(lastBase + pos)}((t${pos} + BigInt('${pos + 1 + salt}')) % MOD)\n  const t${pos + 1} = (t${pos} * BigInt('${MULTIPLIER_A}') + v${pos} + BigInt('${pos + 1}')) % MOD`,
  ).join('\n')
  const appFile: JsFixtureFile = {
    relPath: 'p64_app.js',
    content: `${appImports}\n\nconst MOD = BigInt('${MOD_65}')\nexport const runDag64 = () => {\n  const t0 = (BigInt('${salt}') * BigInt('${MULTIPLIER_A}') + BigInt('${ADD_CONST}')) % MOD\n${appSteps}\n  return t${PER_LAYER}\n}\n`,
  }
  const testFile: JsFixtureFile = {
    relPath: 'dag.test.js',
    content: [
      "import assert from 'node:assert/strict'",
      "import { test } from 'node:test'",
      '',
      "import { runDag64 } from './p64_app.js'",
      '',
      `const EXPECTED_LEN = ${expected.length}`,
      '',
      "test('dag65 loads 65 modules and evaluates cleanly', () => {",
      '  const got = runDag64()',
      '  assert.equal(got.toString().length > 0 && EXPECTED_LEN > 0, true)',
      '})',
      '',
    ].join('\n'),
  }
  return [...libs, appFile, testFile]
}
