import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Option, Path } from 'effect'
import { Command, Flag } from 'effect/cli'

import { aliasOf, DEPS, PACKAGES } from './dag-spec.ts'
import { mbtSources } from './mbt-sources-c.ts'
import { tkySources } from './tky-sources-c.ts'

// Write only when missing or content changed so unchanged package mtimes stay intact.
// This preserves 1-leaf-package incremental rebuild benchmarks.
const writeIfChanged = Effect.fn('dag.writeIfChanged')(function* (filePath: string, content: string) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs.makeDirectory(pathSvc.dirname(filePath), { recursive: true })
  const exists = yield* fs.exists(filePath)
  if (exists) {
    const existing = yield* fs.readFileString(filePath)
    if (existing === content) {
      return false
    }
  }
  yield* fs.writeFileString(filePath, content)
  return true
})

const buildTkyPkgContent = (pkg: string): string => {
  const isMain = pkg === 'p11_app'
  const deps = DEPS[pkg] ?? []
  const importBlock = Array.isReadonlyArrayNonEmpty(deps)
    ? `import {\n${Array.map(deps, (dep) => `  "dag_bench/${dep}" as @${aliasOf(dep)}`).join('\n')}\n}\n`
    : ''
  return `is_main ${isMain ? 'true' : 'false'}\n${importBlock}`
}

const buildMbtPkgContent = (pkg: string): string => {
  const isMain = pkg === 'p11_app'
  const deps = DEPS[pkg] ?? []
  const importPart = Array.isReadonlyArrayNonEmpty(deps)
    ? [`import {\n${Array.map(deps, (dep) => `  "totto2727/dag_bench/${dep}" @${aliasOf(dep)},`).join('\n')}\n}`]
    : []
  const optionsPart = isMain
    ? [
        'options(\n  "is-main": true,\n  link: {\n    "wasm": { "exports": [ "run_dag" ] },\n    "wasm-gc": { "exports": [ "run_dag" ] },\n  },\n)',
      ]
    : []
  const parts = Array.appendAll(importPart, optionsPart)
  return Array.isReadonlyArrayNonEmpty(parts) ? `${parts.join('\n\n')}\n` : ''
}

const generateTsukuyomi = Effect.fn('dag.generateTsukuyomi')(function* (outDir: string, leafSalt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'tsukuyomi')
  yield* writeIfChanged(pathSvc.join(root, 'tky.mod'), 'module "dag_bench"\nversion "0.1.0"\n')
  const sources = tkySources(leafSalt)
  const changed = yield* Effect.forEach(PACKAGES, (pkg) =>
    Effect.gen(function* () {
      const pkgChanged = yield* writeIfChanged(pathSvc.join(root, pkg, 'tky.pkg'), buildTkyPkgContent(pkg))
      const fileName = pkg === 'p11_app' ? 'main.tky' : `${pkg}.tky`
      const srcChanged = yield* writeIfChanged(pathSvc.join(root, pkg, fileName), sources[pkg] ?? '')
      const pkgList = pkgChanged ? [`${pkg}/tky.pkg`] : []
      const srcList = srcChanged ? [`${pkg}/${fileName}`] : []
      return Array.appendAll(pkgList, srcList)
    }),
  )
  const flatChanged = Array.flatten(changed)
  const summary = Array.isReadonlyArrayNonEmpty(flatChanged) ? flatChanged.join(', ') : 'none'
  return `tsukuyomi: ${root} (updated ${flatChanged.length} files: ${summary})`
})

const generateMoonBit = Effect.fn('dag.generateMoonBit')(function* (outDir: string, leafSalt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'moonbit')
  yield* writeIfChanged(
    pathSvc.join(root, 'moon.mod'),
    'name = "totto2727/dag_bench"\n\nversion = "0.1.0"\n\nsource = "."\n',
  )
  const sources = mbtSources(leafSalt)
  const changed = yield* Effect.forEach(PACKAGES, (pkg) =>
    Effect.gen(function* () {
      const pkgChanged = yield* writeIfChanged(pathSvc.join(root, pkg, 'moon.pkg'), buildMbtPkgContent(pkg))
      const fileName = pkg === 'p11_app' ? 'main.mbt' : `${pkg}.mbt`
      const srcChanged = yield* writeIfChanged(pathSvc.join(root, pkg, fileName), sources[pkg] ?? '')
      const pkgList = pkgChanged ? [`${pkg}/moon.pkg`] : []
      const srcList = srcChanged ? [`${pkg}/${fileName}`] : []
      return Array.appendAll(pkgList, srcList)
    }),
  )
  const flatChanged = Array.flatten(changed)
  const summary = Array.isReadonlyArrayNonEmpty(flatChanged) ? flatChanged.join(', ') : 'none'
  return `moonbit: ${root} (updated ${flatChanged.length} files: ${summary})`
})

const targetFlag = Flag.Literals('target', ['moonbit', 'tsukuyomi', 'both']).pipe(
  Flag.withDescription('Target language workspace to generate'),
  Flag.withDefault('both'),
)

const leafSaltFlag = Flag.Int('leaf-salt').pipe(
  Flag.withDescription('Integer salt injected solely into p11_app'),
  Flag.withDefault(0),
)

const outDirFlag = Flag.Directory('out-dir').pipe(
  Flag.withDescription('Output directory for generated workspaces'),
  Flag.optional,
)

const generateCommand = Command.make(
  'generate',
  {
    target: targetFlag,
    leafSalt: leafSaltFlag,
    outDir: outDirFlag,
  },
  ({ leafSalt, outDir, target }) =>
    Effect.gen(function* () {
      const pathSvc = yield* Path.Path
      const resolvedOutDir = Option.match(outDir, {
        onNone: () => pathSvc.join(import.meta.dirname, 'workspaces'),
        onSome: (dir) => pathSvc.resolve(dir),
      })
      if (target === 'moonbit' || target === 'both') {
        yield* Console.log(yield* generateMoonBit(resolvedOutDir, leafSalt))
      }
      if (target === 'tsukuyomi' || target === 'both') {
        yield* Console.log(yield* generateTsukuyomi(resolvedOutDir, leafSalt))
      }
    }),
)

const cli = Command.run(generateCommand, { version: '0.1.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root supplies NodeServices and runs the Effect program.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
