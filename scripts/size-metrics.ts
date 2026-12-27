// oxlint-disable-next-line rules/no-node-imports -- Built-in node:zlib provides zstdCompressSync and gzip/brotli fallback without external helpers.
import { brotliCompressSync, constants as zlibConstants, gzipSync, zstdCompressSync } from 'node:zlib'

import { Array, DateTime, Effect, FileSystem, Path, Predicate, Stream } from 'effect'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

import { BenchmarkError, formatCause } from './benchmark-error.ts'
import { fileSize, runTimed } from './exec.ts'
import type { ArtifactSize } from './schema.ts'

const GZIP_LEVEL = '-9'
const GZIP_NUM_LEVEL = 9
const BROTLI_QUALITY = '11'
const BROTLI_NUM_QUALITY = 11
const BASE_10 = 10
const WRITABLE_COPY_MODE = 0o755

const countWasmImports = Effect.fn('bench.size.countWasmImports')(function* (wasmPath: string, wasmToolsBin: string) {
  const res = yield* runTimed(wasmToolsBin, ['dump', wasmPath], { untimed: true }).pipe(
    Effect.catch(() => Effect.succeed({ wallMs: 0, peakRssBytes: undefined, stdout: '', stderr: '' })),
  )
  const lines = res.stdout.split(/\r?\n/u)
  const indexedImports = Array.filter(lines, (line) => /\bimport\s+\[/u.test(line)).length
  if (indexedImports > 0) {
    return indexedImports
  }
  const importLines = Array.filter(lines, (line) => line.includes('import '))
  const total = Array.reduce(importLines, 0, (acc, line) => {
    const match = /count\s+(?<cnt>\d+)/u.exec(line)
    const raw = match?.groups?.['cnt']
    return Predicate.isString(raw) ? acc + Number.parseInt(raw, BASE_10) : acc
  })
  return total > 0 ? total : undefined
})

export interface NativeSizeOptions {
  binPath: string
  stripBin: string | undefined
  workDir: string
}

export const measureNativeSize = Effect.fn('bench.size.measureNative')(function* (opts: NativeSizeOptions) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  const raw = yield* fileSize(opts.binPath).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: `Failed to stat ${opts.binPath}: ${cause.message}` })),
  )
  if (Predicate.isNullish(opts.stripBin)) {
    const rawOnly: ArtifactSize = { size_bytes_raw: raw }
    return rawOnly
  }
  const nowMs = DateTime.toEpochMillis(yield* DateTime.now)
  const tmpCopy = pathSvc.join(opts.workDir, `strip-${pathSvc.basename(opts.binPath)}-${nowMs}`)
  yield* fs
    .makeDirectory(opts.workDir, { recursive: true })
    .pipe(
      Effect.mapError((cause) => new BenchmarkError({ message: `Failed to mkdir ${opts.workDir}: ${String(cause)}` })),
    )
  yield* fs
    .copyFile(opts.binPath, tmpCopy)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `Failed to copy for strip: ${String(cause)}` })))
  yield* fs
    .chmod(tmpCopy, WRITABLE_COPY_MODE)
    .pipe(Effect.mapError((cause) => new BenchmarkError({ message: `Failed to chmod for strip: ${String(cause)}` })))
  yield* runTimed(opts.stripBin, [tmpCopy], { untimed: true }).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: `strip failed on ${opts.binPath}: ${String(cause)}` })),
  )
  const strippedRes = yield* fileSize(tmpCopy).pipe(
    Effect.mapError((cause) => new BenchmarkError({ message: `stat failed on ${tmpCopy}: ${cause.message}` })),
  )
  yield* fs.remove(tmpCopy, { force: true }).pipe(Effect.orElseSucceed(() => false))
  const size: ArtifactSize = {
    size_bytes_raw: raw,
    size_bytes_stripped: strippedRes,
  }
  return size
})

export interface WasmSizeOptions {
  wasmPath: string
  gzipBin: string | undefined
  brotliBin: string | undefined
  wasmToolsBin: string | undefined
}

const runCompressedSize = Effect.fn('bench.size.runCompressed')(function* (bin: string, args: string[]) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const outcome = yield* Effect.scoped(
    Effect.gen(function* () {
      const handle = yield* spawner.spawn(ChildProcess.make(bin, args, { extendEnv: true }))
      const [chunks, exitCode] = yield* Effect.all([Stream.runCollect(handle.stdout), handle.exitCode], {
        concurrency: 'unbounded',
      })
      return { bytes: Array.reduce(chunks, 0, (acc, chunk) => acc + chunk.byteLength), exitCode: Number(exitCode) }
    }),
  ).pipe(Effect.mapError(() => new BenchmarkError({ message: `${bin} failed` })))
  if (outcome.exitCode !== 0) {
    return yield* new BenchmarkError({ message: `${bin} exited with ${String(outcome.exitCode)}` })
  }
  return outcome.bytes
})

export const measureWasmSize = Effect.fn('bench.size.measureWasm')(function* (opts: WasmSizeOptions) {
  const fs = yield* FileSystem.FileSystem
  const wasmBytes = yield* fs
    .readFile(opts.wasmPath)
    .pipe(
      Effect.mapError(
        (cause) => new BenchmarkError({ message: `Failed to read ${opts.wasmPath}: ${formatCause(cause)}` }),
      ),
    )
  const raw = wasmBytes.byteLength
  // oxlint-disable-next-line node/no-sync -- Task specifies node:zlib zstdCompressSync once per built Wasm artifact.
  const zstdBytes = zstdCompressSync(wasmBytes).byteLength
  const gzipBytes = Predicate.isString(opts.gzipBin)
    ? yield* runCompressedSize(opts.gzipBin, [GZIP_LEVEL, '-c', opts.wasmPath])
    : // oxlint-disable-next-line node/no-sync -- Fallback gzip compression runs once per built Wasm artifact.
      gzipSync(wasmBytes, { level: GZIP_NUM_LEVEL }).byteLength
  const brotliBytes = Predicate.isString(opts.brotliBin)
    ? yield* runCompressedSize(opts.brotliBin, ['-q', BROTLI_QUALITY, '-c', opts.wasmPath])
    : // oxlint-disable-next-line node/no-sync -- Fallback brotli compression runs once per built Wasm artifact.
      brotliCompressSync(wasmBytes, {
        params: { [zlibConstants.BROTLI_PARAM_QUALITY]: BROTLI_NUM_QUALITY },
      }).byteLength
  const importsCount = Predicate.isString(opts.wasmToolsBin)
    ? yield* countWasmImports(opts.wasmPath, opts.wasmToolsBin)
    : undefined
  const size: ArtifactSize = {
    size_bytes_raw: raw,
    size_bytes_zstd: zstdBytes,
    size_bytes_gzip: gzipBytes,
    size_bytes_brotli: brotliBytes,
    wasm_imports_count: importsCount,
  }
  return size
})
