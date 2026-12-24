import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Console, Effect, Predicate } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import { readEnvVar } from './env.ts'
import { parseChecksumLine, runTimed } from './exec.ts'
import { WORKLOADS } from './schema.ts'

const program = Effect.gen(function* () {
  const binary = readEnvVar('ULTRA_BENCH_BIN')
  if (Predicate.isNullish(binary)) {
    return yield* new BenchmarkError({ message: 'Set ULTRA_BENCH_BIN to the built Ultra executable' })
  }
  return yield* Effect.forEach(
    WORKLOADS,
    (workload) =>
      Effect.gen(function* () {
        const output = yield* runTimed(binary, [workload.id], { untimed: true })
        const value = parseChecksumLine(output.stdout, workload.key)
        if (value !== workload.expected) {
          yield* new BenchmarkError({
            message: `Ultra ${workload.id} expected ${workload.expected}, got ${value ?? 'invalid output'}`,
          })
        }
        yield* Console.log(`${workload.key}=${value}`)
      }),
    { discard: true },
  )
})

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- CLI composition root.
NodeRuntime.runMain(program.pipe(Effect.provide(NodeServices.layer)))
