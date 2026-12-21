import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Option, Path } from 'effect'
import { Command, Flag } from 'effect/cli'

import {
  computeExpectedChecksum,
  depsOf,
  genGoApp,
  genGoLibPkg,
  genMbtApp,
  genMbtLibPkg,
  genRustApp,
  genRustLibCrate,
  genTkyApp,
  genTkyLibPkg,
  LAYERS,
  LIB_PACKAGES,
  PER_LAYER,
  pkgName,
} from './large-sources.ts'

const writeIfChanged = Effect.fn('dag64.writeIfChanged')(function* (filePath: string, content: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs.makeDirectory(pathSvc.dirname(filePath), { recursive: true })
  if (yield* fs.exists(filePath)) {
    const existing = yield* fs.readFileString(filePath)
    if (existing === content) {
      return false
    }
  }
  yield* fs.writeFileString(filePath, content)
  return true
})

const writeTkyWorkspace = Effect.fn('dag64.writeTky')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'tsukuyomi')
  yield* writeIfChanged(pathSvc.join(root, 'tky.mod'), 'module "dag64"\nversion "0.1.0"\n')
  const libLocs = yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const name = pkgName(idx)
        const deps = depsOf(idx)
        const imp = Array.isArrayNonEmpty(deps)
          ? `import {\n${Array.map(deps, (dep) => `  "dag64/${pkgName(dep)}" as @${pkgName(dep)}`).join('\n')}\n}\n`
          : ''
        yield* writeIfChanged(pathSvc.join(root, name, 'tky.pkg'), `is_main false\n${imp}`)
        const src = genTkyLibPkg(idx)
        yield* writeIfChanged(pathSvc.join(root, name, `${name}.tky`), src)
        return src.split('\n').length
      }),
  )
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appDeps = Array.makeBy(PER_LAYER, (pos) => pkgName(lastBase + pos))
  yield* writeIfChanged(
    pathSvc.join(root, 'p64_app', 'tky.pkg'),
    `is_main true\nimport {\n${Array.map(appDeps, (dep) => `  "dag64/${dep}" as @${dep}`).join('\n')}\n}\n`,
  )
  const appSrc = genTkyApp(salt)
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main.tky'), appSrc)
  return Array.reduce(libLocs, appSrc.split('\n').length, (acc, count) => acc + count)
})

const writeMbtWorkspace = Effect.fn('dag64.writeMbt')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'moonbit')
  yield* writeIfChanged(
    pathSvc.join(root, 'moon.mod'),
    'name = "totto2727/dag64"\n\nversion = "0.1.0"\n\nsource = "."\n',
  )
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const name = pkgName(idx)
        const deps = depsOf(idx)
        const imp = Array.isArrayNonEmpty(deps)
          ? `import {\n${Array.map(deps, (dep) => `  "totto2727/dag64/${pkgName(dep)}" @${pkgName(dep)},`).join('\n')}\n}\n`
          : ''
        yield* writeIfChanged(pathSvc.join(root, name, 'moon.pkg'), imp)
        yield* writeIfChanged(pathSvc.join(root, name, `${name}.mbt`), genMbtLibPkg(idx))
      }),
  )
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appDeps = Array.makeBy(PER_LAYER, (pos) => pkgName(lastBase + pos))
  const appPkg = [
    `import {\n${Array.map(appDeps, (dep) => `  "totto2727/dag64/${dep}" @${dep},`).join('\n')}\n}`,
    'options(\n  "is-main": true,\n  link: {\n    "wasm-gc": { "exports": [ "run_dag64" ] },\n  },\n)',
  ].join('\n\n')
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'moon.pkg'), `${appPkg}\n`)
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main.mbt'), genMbtApp(salt))
})

const writeRustWorkspace = Effect.fn('dag64.writeRust')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'rust')
  const members = [...Array.makeBy(LIB_PACKAGES, (idx) => `"crates/${pkgName(idx)}"`), '"crates/p64_app"']
  yield* writeIfChanged(
    pathSvc.join(root, 'Cargo.toml'),
    `[workspace]\nresolver = "2"\nmembers = [\n  ${members.join(',\n  ')},\n]\n`,
  )
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const name = pkgName(idx)
        const depLines = Array.map(depsOf(idx), (dep) => `dag_${pkgName(dep)} = { path = "../${pkgName(dep)}" }`).join(
          '\n',
        )
        yield* writeIfChanged(
          pathSvc.join(root, 'crates', name, 'Cargo.toml'),
          `[package]\nname = "dag_${name}"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n${depLines}\n`,
        )
        yield* writeIfChanged(pathSvc.join(root, 'crates', name, 'src', 'lib.rs'), genRustLibCrate(idx))
      }),
  )
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appDepLines = Array.makeBy(
    PER_LAYER,
    (pos) => `dag_${pkgName(lastBase + pos)} = { path = "../${pkgName(lastBase + pos)}" }`,
  ).join('\n')
  yield* writeIfChanged(
    pathSvc.join(root, 'crates', 'p64_app', 'Cargo.toml'),
    `[package]\nname = "dag_p64_app"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n${appDepLines}\n`,
  )
  yield* writeIfChanged(pathSvc.join(root, 'crates', 'p64_app', 'src', 'main.rs'), genRustApp(salt))
})

const writeGoWorkspace = Effect.fn('dag64.writeGo')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'go')
  yield* writeIfChanged(pathSvc.join(root, 'go.mod'), 'module dag64\n\ngo 1.24\n')
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) => writeIfChanged(pathSvc.join(root, pkgName(idx), `${pkgName(idx)}.go`), genGoLibPkg(idx)),
  )
  yield* writeIfChanged(pathSvc.join(root, 'cmd', 'app', 'main.go'), genGoApp(salt))
})

const generateAll = Effect.fn('dag64.generateAll')(function* (outDir: string, salt: number, target: string) {
  const tkyLoc = target === 'all' || target === 'tsukuyomi' ? yield* writeTkyWorkspace(outDir, salt) : 0
  if (target === 'all' || target === 'moonbit') {
    yield* writeMbtWorkspace(outDir, salt)
  }
  if (target === 'all' || target === 'rust') {
    yield* writeRustWorkspace(outDir, salt)
  }
  if (target === 'all' || target === 'go') {
    yield* writeGoWorkspace(outDir, salt)
  }
  return { totalTkyLoc: tkyLoc, expected: computeExpectedChecksum(salt) }
})

const targetFlag = Flag.Literals('target', ['all', 'tsukuyomi', 'moonbit', 'rust', 'go']).pipe(Flag.withDefault('all'))
const saltFlag = Flag.Int('leaf-salt').pipe(Flag.withDefault(0))
const outDirFlag = Flag.Directory('out-dir').pipe(Flag.optional)

const cmd = Command.make('generate-large', { target: targetFlag, leafSalt: saltFlag, outDir: outDirFlag }, (opts) =>
  Effect.gen(function* () {
    const pathSvc = yield* Path.Path
    const resolved = Option.match(opts.outDir, {
      onNone: () => pathSvc.join(import.meta.dirname, 'workspaces_large'),
      onSome: (dir) => pathSvc.resolve(dir),
    })
    const { totalTkyLoc, expected } = yield* generateAll(resolved, opts.leafSalt, opts.target)
    yield* Console.log(
      `generated=${opts.target} packages=${LIB_PACKAGES + 1} tky_loc=${totalTkyLoc} expected_salt_${opts.leafSalt}=${expected}`,
    )
  }),
)

const cli = Command.run(cmd, { version: '0.1.0' })
// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
