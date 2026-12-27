// oxlint-disable-next-line rules/no-node-imports -- Standard Node assertion library for node:test fixture.
import assert from 'node:assert/strict'
// oxlint-disable-next-line rules/no-node-imports -- Standard Node test runner for JS fixture.
import { test } from 'node:test'

// oxlint-disable-next-line rules/consistent-import-extension -- Standalone ESM JS fixture.
import { helloVal } from './main.js'

const EXPECTED_HELLO_VAL = 42

// oxlint-disable-next-line typescript/no-unsafe-call -- Standalone JS fixture outside tsconfig.
test('basic', () => {
  // oxlint-disable-next-line typescript/no-unsafe-call, typescript/no-unsafe-member-access -- Standalone JS fixture outside tsconfig.
  assert.equal(helloVal(), EXPECTED_HELLO_VAL)
})
