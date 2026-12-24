import { Array, Predicate } from 'effect'

import { bloodInvocation } from '#blood-cli'

import { EXPECTED_DAG, WORKLOADS } from './schema.ts'
import type { BenchmarkReport, CompilerTargetList, HttpTargetResult } from './schema.ts'
import { ultraCliId } from './ultra-cli.ts'

const native = ['moonbit-native', 'tsukuyomi-native-c-dev', 'tsukuyomi-native-c']
const wasm = ['moonbit-wasm', 'moonbit-wasm-gc', 'tsukuyomi-wasm-dev', 'tsukuyomi-wasm']
const runtime = [
  ...native,
  'rust-native',
  'ultra-native',
  'go-native',
  'haskell-native',
  'moonbit-js',
  'moonbit-wasm',
  'moonbit-wasm-gc',
  'ts-plain',
  'ts-effect',
  'tsukuyomi-wasm',
  'tsukuyomi-wasm-js',
]
const http = ['tsukuyomi', 'rust', 'go', 'ts-plain', 'ts-effect']
const requests = ['1/250', '8/600', '32/1000', '128/1600']
const cli = [
  'tgrep_literal',
  'tgrep_regex_files',
  'tfd_walk',
  'tdu_disk_usage',
  'tjq_id_20k',
  'tjq_filter_20k',
  'tawk_tsv_50k',
]
const pokedex = ['tsukuyomi-pokedex-native', 'tsukuyomi-pokedex-wasm', 'nsh-v060-rust']
const dag = [
  'tsukuyomi-dag64-c-dev',
  'tsukuyomi-dag64-c-release',
  'tsukuyomi-dag64-wasm-dev',
  'tsukuyomi-dag64-wasm-release',
  'moonbit-dag64-native',
  'moonbit-dag64-wasm-gc',
  'rust-dag64-dev',
  'rust-dag64-release',
  'go-dag64-release',
]
const same = (actual: string[], expected: string[]): boolean =>
  actual.length === expected.length && Array.every(expected, (id) => actual.includes(id))
const ids = (rows: Iterable<{ id: string }>): string[] => Array.fromIterable(rows).map((row) => row.id)
export const validUltraEntries = (workload: string, entries: string[]): boolean => {
  const expected = ultraCliId(workload)
  return same(
    entries.filter((id) => id.startsWith('ultra')),
    Predicate.isNotNullish(expected) ? [expected] : [],
  )
}

const validDag = (rows: CompilerTargetList, zero: string, one: string): boolean =>
  /^\d+$/u.test(zero) &&
  /^\d+$/u.test(one) &&
  zero !== one &&
  Array.every(rows, (row) => row.checksum_salt_0 === zero && row.checksum_salt_1 === one)
const validHttp = (rows: Iterable<HttpTargetResult>): boolean =>
  same(ids(rows), http) &&
  Array.every(Array.fromIterable(rows), (row) =>
    Array.every(
      [row.http1, row.http2],
      (points, index) =>
        same(
          Array.map(points, (point) => `${point.concurrency}/${point.total_requests}`),
          requests,
        ) &&
        Array.every(
          points,
          (point) =>
            point.checksum_verified &&
            point.error_rate_pct === 0 &&
            point.negotiated_protocol === (index === 0 ? 'HTTP/1.1' : 'HTTP/2'),
        ),
    ),
  )

export const failedComparisons = (report: BenchmarkReport): string[] => {
  const { compiler, large_dag: large, realworld_compile: real, cli_tools: tools, pokedex: dex, http: network } = report
  const checks = {
    runtime:
      same(ids(report.runtime), runtime) &&
      Array.every(report.runtime, (target) =>
        Array.every(WORKLOADS, (workload) => {
          const result = target.workloads[workload.key]
          return (
            result?.verified === true &&
            result.checksum === workload.expected &&
            report.expected_checksums[workload.key] === workload.expected &&
            result.samples_ms.length === report.config.iterations &&
            report.config.iterations > 0
          )
        }),
      ),
    compiler:
      compiler &&
      same(ids(compiler.native_vs_native), native) &&
      same(ids(compiler.wasm_vs_wasm), wasm) &&
      validDag([...compiler.native_vs_native, ...compiler.wasm_vs_wasm], EXPECTED_DAG[0] ?? '', EXPECTED_DAG[1] ?? ''),
    pokedex: dex && same(ids(dex.targets), pokedex) && Array.every(dex.targets, (row) => row.verified),
    http: network && validHttp(network.servers) && validHttp(network.clients),
    realworld_compile: Predicate.isNullish(real),
    large_dag:
      large &&
      same(ids(large.targets), dag) &&
      validDag(large.targets, large.expected_checksum_salt_0, large.expected_checksum_salt_1),
    cli_tools:
      tools &&
      same(ids(tools.workloads), cli) &&
      Array.every(
        tools.workloads,
        (row) =>
          row.parity_verified &&
          validUltraEntries(row.id, ids(row.entries)) &&
          row.entries.filter((entry) => entry.id === bloodInvocation({ id: row.ref_tool, args: [] })?.id).length ===
            1 &&
          row.entries.some((entry) => entry.id === row.ref_tool) &&
          row.entries.some((entry) => entry.id === 'tky-release') &&
          row.entries.some((entry) => entry.id === 'tky-c-dev'),
      ),
  }
  return Object.entries(checks)
    .filter(([, ok]) => ok !== true)
    .map(([name]) => name)
}
