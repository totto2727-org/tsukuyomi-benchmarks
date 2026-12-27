// oxlint-disable-next-line rules/no-node-imports -- Standard Node assertion library for node:test suite.
import assert from 'node:assert/strict'
// oxlint-disable-next-line rules/no-node-imports -- Standard Node test runner.
import { describe, it } from 'node:test'

import { Array, String } from 'effect'

import { buildSuiteManifest } from './manifest.ts'
import type { SuiteId } from './schema.ts'
import {
  buildTkyCommandArgs,
  buildTkyDevCommandArgs,
  buildTkyFmtCheckArgs,
  buildTkyProveArgs,
  buildTkyTestArgs,
  TKY_CLI_CONFIG,
} from './tky-cli-config.ts'

const REQUIRED_SUITES: SuiteId[] = [
  'suite-compile',
  'suite-core',
  'suite-mono',
  'suite-parallel',
  'suite-std',
  'suite-ui',
]

void describe('suite manifest and centralized tky CLI config', () => {
  void it('covers all 5 suites with zero remaining stubs and justified N/A entries', () => {
    const manifest = buildSuiteManifest()
    assert.equal(manifest.cli_layout, 'hierarchical-24')
    assert.equal(manifest.remaining_stubs, 0)
    const suites = new Set(Array.map(manifest.workloads, (item) => item.suite))
    assert.ok(Array.every(REQUIRED_SUITES, (req) => suites.has(req)))
    const allReasonsValid = Array.every(manifest.workloads, (row) =>
      Array.every(row.na, (entry) => String.isNonEmpty(entry.reason.trim())),
    )
    assert.ok(allReasonsValid)
  })

  void it('generates release-only hierarchical-24 CLI arguments', () => {
    assert.equal(TKY_CLI_CONFIG.defaultReleaseThinLto, true)
    assert.deepEqual(
      buildTkyCommandArgs({ target: 'native', outputPath: 'out/bin', projectDir: 'app', noCache: true }),
      ['build', '--release', '--no-cache', '--backend', 'c', '-o', 'out/bin', 'app'],
    )
    assert.deepEqual(buildTkyCommandArgs({ target: 'wasm-jspi', outputPath: 'out/app.wasm', projectDir: 'app' }), [
      'build',
      '--release',
      '--target',
      'wasm-jspi',
      '--emit-js',
      '-o',
      'out/app.wasm',
      'app',
    ])
    assert.deepEqual(buildTkyCommandArgs({ target: 'wasm-cm', outputPath: 'out/app.wasm', projectDir: 'app' }), [
      'build',
      '--release',
      '--target',
      'wasm-cm',
      '--wasm-opt',
      '-o',
      'out/app.wasm',
      'app',
    ])
    assert.deepEqual(buildTkyDevCommandArgs({ outputPath: 'out/dev', projectDir: 'app', noCache: true }), [
      'build',
      '--no-cache',
      '--backend',
      'c',
      '-o',
      'out/dev',
      'app',
    ])
    assert.deepEqual(buildTkyFmtCheckArgs('app'), ['fmt', '--check', 'app'])
    assert.deepEqual(buildTkyTestArgs('app'), ['test', 'app'])
    assert.deepEqual(buildTkyProveArgs('app'), ['prove', '--check-sync', 'app'])
  })

  void it('enforces suite-ui Tsukuyomi/NSH/Blood restriction and documents new targets', () => {
    const manifest = buildSuiteManifest()
    const uiRows = Array.filter(manifest.workloads, (row) => row.suite === 'suite-ui')
    assert.ok(Array.isReadonlyArrayNonEmpty(uiRows))
    const forbidden = new Set(['go-native', 'moonbit-native', 'moonbit-wasm-gc', 'js-node'])
    const uiOk = Array.every(
      uiRows,
      (row) =>
        !Array.some(row.targets, (target) => forbidden.has(target)) &&
        Array.some(row.na, (entry) => entry.target === 'go-native' && entry.reason.includes('msg_59ef39edf938')),
    )
    assert.ok(uiOk)
    const allTargets = new Set<string>(Array.flatMap(manifest.workloads, (row) => row.targets))
    const expectedTargets = ['go-native', 'moonbit-native', 'moonbit-wasm-gc', 'blood-wasm', 'js-node']
    assert.ok(Array.every(expectedTargets, (target) => allTargets.has(target)))
    const allWorkloads = new Set(Array.map(manifest.workloads, (row) => row.workload))
    const expectedWorkloads = [
      'w1_pure_cpu__dev',
      'w2_adt_memory__dev',
      'collections_core__dev',
      'cli_fmt',
      'cli_check',
      'cli_test',
      'cli_prove',
    ]
    assert.ok(Array.every(expectedWorkloads, (name) => allWorkloads.has(name)))
  })
})
