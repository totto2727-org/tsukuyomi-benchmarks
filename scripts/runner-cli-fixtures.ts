import { Array, Effect, FileSystem, Path } from 'effect'

import { BenchmarkError } from './benchmark-error.ts'

const FILE_COUNT = 500
const LINES_PER_FILE = 40
const NEEDLE_MOD = 5
const PAD_WIDTH = 4
const TSV_MOD = 17
const TSV_BASE = 100
const JSON_FILE_COUNT = 100
const RECORDS_PER_JSON = 50
const STATUS_MOD = 3

export interface CliCorpus {
  rootDir: string
  textDir: string
  jsonFile: string
  tsvFile: string
  expectedGrepCount: number
  expectedFdCount: number
  expectedJqCount: number
  expectedAwkSum: number
}

const makeTextFileLines = (fileIdx: number): { content: string; hits: number } => {
  const lines = Array.makeBy(LINES_PER_FILE, (lineIdx) => {
    const isHit = (fileIdx + lineIdx) % NEEDLE_MOD === 0
    const tag = isHit ? 'status=ready' : 'status=queued'
    return `file=${fileIdx} line=${lineIdx} worker=${lineIdx % TSV_MOD} ${tag} payload=tsukuyomi_bench_token_${fileIdx}_${lineIdx}`
  })
  const hits = Array.reduce(lines, 0, (acc, line) => (line.includes('status=ready') ? acc + 1 : acc))
  return { content: `${lines.join('\n')}\n`, hits }
}

export const createCliCorpus = Effect.fn('runner.cli.createCorpus')(function* (baseDir: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const rootDir = pathSvc.join(baseDir, 'cli-fixtures')
  const textDir = pathSvc.join(rootDir, 'tree')
  const jsonFile = pathSvc.join(rootDir, 'events.json')
  const tsvFile = pathSvc.join(rootDir, 'metrics.tsv')

  yield* fs
    .makeDirectory(textDir, { recursive: true })
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir cli corpus failed: ${String(cause)}` })))

  const fileResults = yield* Effect.forEach(
    Array.makeBy(FILE_COUNT, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const shard = String(Math.floor(idx / JSON_FILE_COUNT)).padStart(PAD_WIDTH, '0')
        const shardDir = pathSvc.join(textDir, `pkg_${shard}`)
        yield* fs
          .makeDirectory(shardDir, { recursive: true })
          .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `mkdir shard failed: ${String(cause)}` })))
        const ext = idx % STATUS_MOD === 0 ? 'tky' : 'txt'
        const name = `item_${String(idx).padStart(PAD_WIDTH, '0')}.${ext}`
        const built = makeTextFileLines(idx)
        yield* fs
          .writeFileString(pathSvc.join(shardDir, name), built.content)
          .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write fixture failed: ${String(cause)}` })))
        return { hits: built.hits, isTky: ext === 'tky' }
      }),
  )

  const expectedGrepCount = Array.reduce(fileResults, 0, (acc, item) => acc + item.hits)
  const expectedFdCount = Array.reduce(fileResults, 0, (acc, item) => (item.isTky ? acc + 1 : acc))

  const jsonItems = Array.flatMap(
    Array.makeBy(JSON_FILE_COUNT, (group) => group),
    (group) =>
      Array.makeBy(RECORDS_PER_JSON, (idx) => {
        const id = group * RECORDS_PER_JSON + idx
        const status = id % STATUS_MOD === 0 ? 'ok' : 'skip'
        return { id, status, value: (id % TSV_MOD) + 1 }
      }),
  )
  const expectedJqCount = Array.reduce(jsonItems, 0, (acc, item) => (item.status === 'ok' ? acc + 1 : acc))
  yield* fs
    .writeFileString(jsonFile, JSON.stringify({ items: jsonItems }))
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write json fixture failed: ${String(cause)}` })))

  const tsvRows = Array.makeBy(FILE_COUNT * LINES_PER_FILE, (idx) => {
    const val = (idx % TSV_MOD) + TSV_BASE
    return { val, line: `row_${idx}\t${val}\t${idx % STATUS_MOD === 0 ? 'A' : 'B'}` }
  })
  const expectedAwkSum = Array.reduce(tsvRows, 0, (acc, row) => acc + row.val)
  yield* fs
    .writeFileString(tsvFile, `${Array.map(tsvRows, (row) => row.line).join('\n')}\n`)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `write tsv fixture failed: ${String(cause)}` })))

  const corpus: CliCorpus = {
    rootDir,
    textDir,
    jsonFile,
    tsvFile,
    expectedGrepCount,
    expectedFdCount,
    expectedJqCount,
    expectedAwkSum,
  }
  return corpus
})
