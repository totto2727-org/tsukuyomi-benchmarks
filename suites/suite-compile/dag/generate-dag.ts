import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Path } from 'effect'
import { Command, Flag } from 'effect/cli'

import { aliasOf, DEPS, PACKAGES } from './dag-spec.ts'
import {
  computeExpectedChecksum,
  depsOf,
  genRustApp,
  genRustLibCrate,
  genTkyApp,
  genTkyLibPkg,
  LAYERS,
  LIB_PACKAGES,
  PER_LAYER,
  pkgName,
} from './large-sources.ts'
import { rustSources12 } from './rust-sources-12.ts'
import { tkySources } from './tky-sources.ts'

const writeIfChanged = Effect.fn('dag.writeIfChanged')(function* (filePath: string, content: string) {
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

const writeDag12Tky = Effect.fn('dag.write12Tky')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'tky_12pkg')
  yield* writeIfChanged(pathSvc.join(root, 'tky.mod'), 'module "dag_bench"\nversion "0.1.0"\n')
  const sources = tkySources(salt)
  yield* Effect.forEach(PACKAGES, (pkg) =>
    Effect.gen(function* () {
      const isMain = pkg === 'p11_app'
      const deps = DEPS[pkg] ?? []
      const imp = Array.isReadonlyArrayNonEmpty(deps)
        ? `import {\n${Array.map(deps, (dep) => `  "dag_bench/${dep}" as @${aliasOf(dep)}`).join('\n')}\n}\n`
        : ''
      yield* writeIfChanged(pathSvc.join(root, pkg, 'tky.pkg'), `is_main ${isMain ? 'true' : 'false'}\n${imp}`)
      yield* writeIfChanged(pathSvc.join(root, pkg, isMain ? 'main.tky' : `${pkg}.tky`), sources[pkg] ?? '')
    }),
  )
})

const writeDag12Rust = Effect.fn('dag.write12Rust')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'rust_12pkg')
  yield* writeIfChanged(
    pathSvc.join(root, 'Cargo.toml'),
    `[workspace]\nresolver = "2"\nmembers = [${Array.map(PACKAGES, (pkg) => `"${pkg}"`).join(', ')}]\n\n[profile.release]\nopt-level = 3\nlto = "thin"\n`,
  )
  const sources = rustSources12(salt)
  yield* Effect.forEach(PACKAGES, (pkg) =>
    Effect.gen(function* () {
      const isMain = pkg === 'p11_app'
      const deps = DEPS[pkg] ?? []
      const depLines = Array.map(deps, (dep) => `${dep} = { path = "../${dep}" }`).join('\n')
      const depSection = Array.isReadonlyArrayNonEmpty(deps) ? `\n[dependencies]\n${depLines}\n` : ''
      yield* writeIfChanged(
        pathSvc.join(root, pkg, 'Cargo.toml'),
        `[package]\nname = "${pkg}"\nversion = "0.1.0"\nedition = "2024"\n${depSection}`,
      )
      yield* writeIfChanged(pathSvc.join(root, pkg, 'src', isMain ? 'main.rs' : 'lib.rs'), sources[pkg] ?? '')
    }),
  )
})

const writeDag65Tky = Effect.fn('dag.write65Tky')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'tky_65pkg')
  yield* writeIfChanged(pathSvc.join(root, 'tky.mod'), 'module "dag64"\nversion "0.1.0"\n')
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const name = pkgName(idx)
        const deps = depsOf(idx)
        const imp = Array.isReadonlyArrayNonEmpty(deps)
          ? `import {\n${Array.map(deps, (dep) => `  "dag64/${pkgName(dep)}" as @${pkgName(dep)}`).join('\n')}\n}\n`
          : ''
        yield* writeIfChanged(pathSvc.join(root, name, 'tky.pkg'), `is_main false\n${imp}`)
        yield* writeIfChanged(pathSvc.join(root, name, `${name}.tky`), genTkyLibPkg(idx))
      }),
  )
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appDeps = Array.makeBy(PER_LAYER, (pos) => pkgName(lastBase + pos))
  yield* writeIfChanged(
    pathSvc.join(root, 'p64_app', 'tky.pkg'),
    `is_main true\nimport {\n${Array.map(appDeps, (dep) => `  "dag64/${dep}" as @${dep}`).join('\n')}\n}\n`,
  )
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main.tky'), genTkyApp(salt))
})

const writeDag65Rust = Effect.fn('dag.write65Rust')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'rust_65pkg')
  const members = [...Array.makeBy(LIB_PACKAGES, pkgName), 'p64_app']
  yield* writeIfChanged(
    pathSvc.join(root, 'Cargo.toml'),
    `[workspace]\nresolver = "2"\nmembers = [${Array.map(members, (member) => `"${member}"`).join(', ')}]\n\n[profile.release]\nopt-level = 3\nlto = "thin"\n`,
  )
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const name = pkgName(idx)
        const deps = depsOf(idx)
        const depLines = Array.map(deps, (dep) => `${pkgName(dep)} = { path = "../${pkgName(dep)}" }`).join('\n')
        yield* writeIfChanged(
          pathSvc.join(root, name, 'Cargo.toml'),
          `[package]\nname = "${name}"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n${depLines}\n`,
        )
        yield* writeIfChanged(pathSvc.join(root, name, 'src', 'lib.rs'), genRustLibCrate(idx))
      }),
  )
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appDeps = Array.makeBy(
    PER_LAYER,
    (pos) => `${pkgName(lastBase + pos)} = { path = "../${pkgName(lastBase + pos)}" }`,
  ).join('\n')
  yield* writeIfChanged(
    pathSvc.join(root, 'p64_app', 'Cargo.toml'),
    `[package]\nname = "p64_app"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n${appDeps}\n`,
  )
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'src', 'main.rs'), genRustApp(salt))
})

const outFlag = Flag.String('out').pipe(Flag.withDescription('Output directory for generated DAG workspaces'))
const saltFlag = Flag.Int('salt').pipe(Flag.withDescription('Leaf salt integer'), Flag.withDefault(1))

const cmd = Command.make('generate-dag', { out: outFlag, salt: saltFlag }, (parsed) =>
  Effect.gen(function* () {
    yield* writeDag12Tky(parsed.out, parsed.salt)
    yield* writeDag12Rust(parsed.out, parsed.salt)
    yield* writeDag65Tky(parsed.out, parsed.salt)
    yield* writeDag65Rust(parsed.out, parsed.salt)
    yield* Console.log(`expected_dag65=${computeExpectedChecksum(parsed.salt)}`)
  }),
)

const cli = Command.run(cmd, { version: '2.0.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
