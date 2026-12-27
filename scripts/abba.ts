import { Array, Effect, Predicate } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'
import { runTimed, summarizeMs } from './exec.ts'

export interface AbbaParticipant {
  id: string
  cmd: string
  args: string[]
  cwd: string
  env?: Record<string, string | undefined> | undefined
  checkLeak?: boolean | undefined
}

export interface AbbaSampleSummary {
  id: string
  min_ms: number
  median_ms: number
  p95_ms: number
  max_ms: number
  samples_ms: number[]
  peak_rss_bytes: number | undefined
  live_allocations: number | undefined
  rc_leak_stderr_hits: number | undefined
  abba_order: string[]
}

const MAX_LIVE_ALLOC_RE = /live_allocations\s*=\s*(?<cnt>\d+)/u
const PERCEUS_LEAK_RE = /PERCEUS RC LEAK DETECTED:\s*(?<cnt>\d+)/gu
const PERCEUS_LEAK_COUNT_RE = /PERCEUS RC LEAK DETECTED:\s*(?<cnt>\d+)/u
const BASE_10 = 10
const EVEN_DIVISOR = 2

export const buildAbbaSchedule = (ids: string[], iterations: number): string[] => {
  const reversed = [...ids].toReversed()
  return Array.flatMap(
    Array.makeBy(iterations, (round) => round),
    (round) => (round % EVEN_DIVISOR === 0 ? ids : reversed),
  )
}

const parseLiveAllocations = (stderr: string, stdout: string, checkLeak?: boolean): number | undefined => {
  const combined = `${stdout}\n${stderr}`
  const explicitMatch = MAX_LIVE_ALLOC_RE.exec(combined) ?? PERCEUS_LEAK_COUNT_RE.exec(combined)
  const raw = explicitMatch?.groups?.['cnt']
  if (Predicate.isString(raw)) {
    return Number.parseInt(raw, BASE_10)
  }
  return checkLeak === true ? 0 : undefined
}

const countLeakStderrHits = (stderr: string): number => [...stderr.matchAll(PERCEUS_LEAK_RE)].length

export const runSerialAbba = Effect.fn('bench.abba.run')(function* (
  participants: AbbaParticipant[],
  iterations: number,
  warmup: number,
) {
  const byId = new Map<string, AbbaParticipant>(Array.map(participants, (item) => [item.id, item]))
  const ids = Array.map(participants, (item) => item.id)

  yield* Effect.forEach(
    Array.makeBy(warmup, (idx) => idx),
    () =>
      Effect.forEach(participants, (item) =>
        runTimed(item.cmd, item.args, { cwd: item.cwd, env: item.env, untimed: true, checkLeak: item.checkLeak }),
      ),
  )

  const schedule = buildAbbaSchedule(ids, iterations)
  const samples = new Map<string, number[]>(Array.map(ids, (id) => [id, []]))
  const maxRss = new Map<string, number>()
  const liveAlloc = new Map<string, number>()
  const leakHits = new Map<string, number>()

  yield* Effect.forEach(schedule, (id) =>
    Effect.gen(function* () {
      const participant = byId.get(id)
      if (Predicate.isNullish(participant)) {
        return
      }
      const res = yield* runTimed(participant.cmd, participant.args, {
        cwd: participant.cwd,
        env: participant.env,
        checkLeak: participant.checkLeak,
      })
      const bucket = samples.get(id)
      if (Predicate.isNotNullish(bucket)) {
        bucket.push(res.wallMs)
      }
      if (Predicate.isNumber(res.peakRssBytes)) {
        const prev = maxRss.get(id) ?? 0
        if (res.peakRssBytes > prev) {
          maxRss.set(id, res.peakRssBytes)
        }
      }
      const parsedLive = parseLiveAllocations(res.stderr, res.stdout, participant.checkLeak)
      if (participant.checkLeak === true) {
        const hits = countLeakStderrHits(res.stderr)
        leakHits.set(id, (leakHits.get(id) ?? 0) + hits)
        if (hits > 0 || (Predicate.isNumber(parsedLive) && parsedLive !== 0)) {
          yield* Effect.fail(
            new BenchmarkError({
              message: `PERCEUS RC LEAK detected for ${id}: live_allocations=${String(parsedLive)}, stderr_hits=${hits}`,
            }),
          )
        }
      }
      if (Predicate.isNumber(parsedLive)) {
        liveAlloc.set(id, parsedLive)
      }
    }),
  )

  return Array.map(ids, (id): AbbaSampleSummary => {
    const stats = summarizeMs(samples.get(id) ?? [])
    return {
      id,
      min_ms: stats.min_ms,
      median_ms: stats.median_ms,
      p95_ms: stats.p95_ms,
      max_ms: stats.max_ms,
      samples_ms: stats.samples_ms,
      peak_rss_bytes: maxRss.get(id),
      live_allocations: liveAlloc.get(id),
      rc_leak_stderr_hits: leakHits.get(id),
      abba_order: schedule,
    }
  })
})
