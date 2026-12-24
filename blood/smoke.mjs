import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Console, Data, Effect, FileSystem, Path } from 'effect'

import { runTimed } from '#bench-exec'

import { bloodInvocation, normalizeSmoke } from './cli.ts'

class SmokeError extends Data.TaggedError('SmokeError') {}
const program = Effect.scoped(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const root = yield* fs.makeTempDirectoryScoped({ prefix: 'blood-cli-' })
    const corpus = path.join(root, 'corpus')
    const json = path.join(root, 'data.ndjson')
    const tsv = path.join(root, 'data.tsv')
    yield* fs.makeDirectory(corpus)
    yield* fs.writeFileString(path.join(corpus, 'a.tky'), 'Effect.provide\nSchema.Struct_21_Field_14\n')
    yield* fs.writeFileString(path.join(corpus, 'b.txt'), 'Effect.provide\nSchema.Struct_21_Field_24\n')
    yield* fs.writeFileString(json, '{"id":1,"active":true,"score":3}\n{"id":2,"active":false,"score":9}\n')
    yield* fs.writeFileString(tsv, 'a\t2\tx\nb\t3\ty\n')
    yield* Effect.forEach(
      [
        ['rg', ['-F', '-j4', '--no-ignore', '--no-line-number', 'Effect.provide', corpus]],
        ['rg', ['-j4', '-l', '--no-ignore', globalThis.String.raw`Schema\.Struct_[0-9]+_Field_1[0-9]`, corpus]],
        ['fd', ['--no-ignore', '--color', 'never', '-e', 'tky', '', corpus]],
        ['du', ['-k', '-s', corpus]],
        ['jq', ['-c', '.id', json]],
        ['jq', ['-c', 'select(.active) | {id, score}', json]],
        ['awk', ['-F', '\t', '{s+=$2} END{print s}', tsv]],
      ],
      ([id, args]) =>
        Effect.gen(function* () {
          const tool = bloodInvocation({ id, args })
          if (!tool) {
            return yield* Effect.fail(new SmokeError({ id }))
          }
          const version = yield* runTimed(tool.cmd, ['--version'], { untimed: true })
          const expected = yield* runTimed(id, args, { untimed: true })
          const actual = yield* runTimed(tool.cmd, tool.args, { untimed: true })
          if (
            version.stdout.trim() !== tool.label ||
            !expected.stdout.trim() ||
            normalizeSmoke(id, expected.stdout) !== normalizeSmoke(id, actual.stdout)
          ) {
            return yield* Effect.fail(new SmokeError({ id: tool.label }))
          }
          return yield* Console.log(tool.label)
        }),
    )
  }),
)
// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- CLI composition root.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
