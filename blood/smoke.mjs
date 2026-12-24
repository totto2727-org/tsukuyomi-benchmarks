import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { bloodInvocation } from './cli.ts'

const root = mkdtempSync(join(tmpdir(), 'blood-cli-'))
const corpus = join(root, 'corpus')
const json = join(root, 'data.ndjson')
const tsv = join(root, 'data.tsv')
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' })

try {
  mkdirSync(corpus)
  writeFileSync(join(corpus, 'a.tky'), 'Effect.provide\nSchema.Struct_21_Field_14\n')
  writeFileSync(join(corpus, 'b.txt'), 'Effect.provide\nSchema.Struct_21_Field_24\n')
  writeFileSync(json, '{"id":1,"active":true,"score":3}\n{"id":2,"active":false,"score":9}\n')
  writeFileSync(tsv, 'a\t2\tx\nb\t3\ty\n')
  for (const [id, args] of [
    ['rg', ['-F', '-j4', '--no-ignore', '--no-line-number', 'Effect.provide', corpus]],
    ['rg', ['-j4', '-l', '--no-ignore', 'Schema\\.Struct_[0-9]+_Field_1[0-9]', corpus]],
    ['fd', ['--no-ignore', '--color', 'never', '-e', 'tky', '', corpus]],
    ['du', ['-k', '-s', corpus]],
    ['jq', ['-c', '.id', json]],
    ['jq', ['-c', 'select(.active) | {id, score}', json]],
    ['awk', ['-F', '\t', '{s+=$2} END{print s}', tsv]],
  ]) {
    const tool = bloodInvocation({ id, args })
    assert.ok(tool)
    assert.equal(run(tool.cmd, ['--version']).trim(), tool.label)
    const normalize = (out) => id === 'rg' || id === 'fd' ? out.split('\n').sort() : out
    const expected = run(id, args)
    assert.ok(expected.trim())
    assert.deepEqual(normalize(run(tool.cmd, tool.args)), normalize(expected))
    process.stdout.write(tool.label + ' OK\n')
  }
} finally {
  rmSync(root, { recursive: true, force: true })
}
