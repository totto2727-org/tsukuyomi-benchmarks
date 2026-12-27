import { NodeRuntime, NodeServices } from '@effect/platform-node'
import { Array, Console, Effect, FileSystem, Path, String } from 'effect'
import { Command, Flag } from 'effect/cli'

import { bloodSources12 } from './blood-sources-12.ts'
import { aliasOf, DEPS, PACKAGES } from './dag-spec.ts'
import { goSources12 } from './go-sources-12.ts'
import { genBloodApp, genBloodAppTest, genBloodLibPkg } from './large-blood-sources.ts'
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
import type { JsFixtureFile } from './large-test-sources.ts'
import {
  genGoAppTest,
  genJsDag12Fixture,
  genJsDag65Fixture,
  genMbtAppTest,
  genRustAppTest,
  genTkyAppTest,
} from './large-test-sources.ts'
import { mbtSources12 } from './mbt-sources-12.ts'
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

const writeJsFiles = Effect.fn('dag.writeJsFiles')(function* (root: string, files: JsFixtureFile[]) {
  const pathSvc = yield* Path.Path
  yield* Effect.forEach(files, (item) => writeIfChanged(pathSvc.join(root, item.relPath), item.content))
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
  yield* writeIfChanged(pathSvc.join(root, 'p11_app', 'p11_app_wbtest.tky'), genTkyAppTest('runDag'))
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
      const body = isMain ? `${sources[pkg] ?? ''}${genRustAppTest('', 'run_dag')}` : (sources[pkg] ?? '')
      yield* writeIfChanged(pathSvc.join(root, pkg, 'src', isMain ? 'main.rs' : 'lib.rs'), body)
    }),
  )
})

const writeDag12Go = Effect.fn('dag.write12Go')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'go_12pkg')
  yield* writeIfChanged(pathSvc.join(root, 'go.mod'), 'module dag_bench\n\ngo 1.24\n')
  const sources = goSources12(salt)
  yield* Effect.forEach(PACKAGES, (pkg) =>
    Effect.gen(function* () {
      const isMain = pkg === 'p11_app'
      yield* writeIfChanged(pathSvc.join(root, pkg, isMain ? 'main.go' : `${pkg}.go`), sources[pkg] ?? '')
    }),
  )
  yield* writeIfChanged(pathSvc.join(root, 'p11_app', 'main_test.go'), genGoAppTest('', 'runDag'))
})

const writeDag12Mbt = Effect.fn('dag.write12Mbt')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'mbt_12pkg')
  yield* writeIfChanged(pathSvc.join(root, 'moon.mod'), 'name = "bench/dag"\n\nversion = "0.1.0"\n')
  const sources = mbtSources12(salt)
  yield* Effect.forEach(PACKAGES, (pkg) =>
    Effect.gen(function* () {
      const isMain = pkg === 'p11_app'
      const deps = DEPS[pkg] ?? []
      const imp = Array.isReadonlyArrayNonEmpty(deps)
        ? `import {\n${Array.map(deps, (dep) => `  "bench/dag/${dep}" @${aliasOf(dep)},`).join('\n')}\n}\n`
        : ''
      const tail = isMain
        ? `${String.isNonEmpty(imp) ? '\n' : ''}pkgtype(kind: "executable")\n\noptions(\n  link: { "wasm-gc": { "exports": [ "run_dag" ] } },\n)\n`
        : ''
      yield* writeIfChanged(pathSvc.join(root, pkg, 'moon.pkg'), `${imp}${tail}` || '\n')
      yield* writeIfChanged(pathSvc.join(root, pkg, isMain ? 'main.mbt' : `${pkg}.mbt`), sources[pkg] ?? '')
    }),
  )
  yield* writeIfChanged(pathSvc.join(root, 'p11_app', 'main_wbtest.mbt'), genMbtAppTest('', 'run_dag'))
})

const writeDag12Blood = Effect.fn('dag.write12Blood')(function* (outDir: string, salt: number) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'blood_12pkg')
  yield* writeIfChanged(
    pathSvc.join(root, 'workspace.blood'),
    `Workspace {\n    members: [${Array.map(PACKAGES, (pkg) => `"${pkg}"`).join(', ')}]\n}\n`,
  )
  const sources = bloodSources12(salt)
  yield* Effect.forEach(PACKAGES, (pkg) =>
    Effect.gen(function* () {
      const isMain = pkg === 'p11_app'
      const deps = DEPS[pkg] ?? []
      const entryLine = isMain ? '    entry: "p11_app.main"\n' : ''
      const depsBlock = Array.isReadonlyArrayNonEmpty(deps)
        ? `    deps: [\n${Array.map(deps, (dep) => `        Dep { name: "${dep}" }`).join('\n')}\n    ]\n`
        : ''
      yield* writeIfChanged(
        pathSvc.join(root, pkg, 'package.blood'),
        `Package {\n    name: "${pkg}"\n    version: "0.1.0"\n${entryLine}${depsBlock}}\n`,
      )
      yield* writeIfChanged(pathSvc.join(root, pkg, isMain ? 'main.blood' : `${pkg}.blood`), sources[pkg] ?? '')
    }),
  )
  yield* writeIfChanged(pathSvc.join(root, 'p11_app', 'p11_tests.blood'), genBloodAppTest('', 'run_dag'))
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
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'p64_app_wbtest.tky'), genTkyAppTest('runDag64'))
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
        const depSection = Array.isReadonlyArrayNonEmpty(deps) ? `\n[dependencies]\n${depLines}\n` : ''
        yield* writeIfChanged(
          pathSvc.join(root, name, 'Cargo.toml'),
          `[package]\nname = "${name}"\nversion = "0.1.0"\nedition = "2024"\n${depSection}`,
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

const writeDag65Go = Effect.fn('dag.write65Go')(function* (outDir: string, salt: number, expected: string) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'go_65pkg')
  yield* writeIfChanged(pathSvc.join(root, 'go.mod'), 'module dag64\n\ngo 1.24\n')
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) => {
      const name = pkgName(idx)
      return writeIfChanged(pathSvc.join(root, name, `${name}.go`), genGoLibPkg(idx))
    },
  )
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main.go'), genGoApp(salt))
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main_test.go'), genGoAppTest(expected, 'runDag64'))
})

const writeDag65Mbt = Effect.fn('dag.write65Mbt')(function* (outDir: string, salt: number, expected: string) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'mbt_65pkg')
  yield* writeIfChanged(pathSvc.join(root, 'moon.mod'), 'name = "bench/dag64"\n\nversion = "0.1.0"\n')
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const name = pkgName(idx)
        const deps = depsOf(idx)
        const imp = Array.isReadonlyArrayNonEmpty(deps)
          ? `import {\n${Array.map(deps, (dep) => `  "bench/dag64/${pkgName(dep)}",`).join('\n')}\n}\n`
          : '\n'
        yield* writeIfChanged(pathSvc.join(root, name, 'moon.pkg'), imp)
        yield* writeIfChanged(pathSvc.join(root, name, `${name}.mbt`), genMbtLibPkg(idx))
      }),
  )
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appDeps = Array.makeBy(PER_LAYER, (pos) => pkgName(lastBase + pos))
  const appImp = `import {\n${Array.map(appDeps, (dep) => `  "bench/dag64/${dep}",`).join('\n')}\n}\n\npkgtype(kind: "executable")\n\noptions(\n  link: { "wasm-gc": { "exports": [ "run_dag64" ] } },\n)\n`
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'moon.pkg'), appImp)
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main.mbt'), genMbtApp(salt))
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main_wbtest.mbt'), genMbtAppTest(expected, 'run_dag64'))
})

const writeDag65Blood = Effect.fn('dag.write65Blood')(function* (outDir: string, salt: number, expected: string) {
  const pathSvc = yield* Path.Path
  const root = pathSvc.join(outDir, 'blood_65pkg')
  const members = [...Array.makeBy(LIB_PACKAGES, pkgName), 'p64_app']
  yield* writeIfChanged(
    pathSvc.join(root, 'workspace.blood'),
    `Workspace {\n    members: [${Array.map(members, (member) => `"${member}"`).join(', ')}]\n}\n`,
  )
  yield* Effect.forEach(
    Array.makeBy(LIB_PACKAGES, (idx) => idx),
    (idx) =>
      Effect.gen(function* () {
        const name = pkgName(idx)
        const deps = depsOf(idx)
        const depsBlock = Array.isReadonlyArrayNonEmpty(deps)
          ? `    deps: [\n${Array.map(deps, (dep) => `        Dep { name: "${pkgName(dep)}" }`).join('\n')}\n    ]\n`
          : ''
        yield* writeIfChanged(
          pathSvc.join(root, name, 'package.blood'),
          `Package {\n    name: "${name}"\n    version: "0.1.0"\n${depsBlock}}\n`,
        )
        yield* writeIfChanged(pathSvc.join(root, name, `${name}.blood`), genBloodLibPkg(idx))
      }),
  )
  const lastBase = (LAYERS - 1) * PER_LAYER
  const appDeps = Array.makeBy(PER_LAYER, (pos) => `        Dep { name: "${pkgName(lastBase + pos)}" }`).join('\n')
  yield* writeIfChanged(
    pathSvc.join(root, 'p64_app', 'package.blood'),
    `Package {\n    name: "p64_app"\n    version: "0.1.0"\n    entry: "p64_app.main"\n    deps: [\n${appDeps}\n    ]\n}\n`,
  )
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'main.blood'), genBloodApp(salt))
  yield* writeIfChanged(pathSvc.join(root, 'p64_app', 'p64_tests.blood'), genBloodAppTest(expected, 'run_dag64'))
})

const outFlag = Flag.String('out').pipe(Flag.withDescription('Output directory for generated DAG workspaces'))
const saltFlag = Flag.Int('salt').pipe(Flag.withDescription('Leaf salt integer'), Flag.withDefault(1))

const cmd = Command.make('generate-dag', { out: outFlag, salt: saltFlag }, (parsed) =>
  Effect.gen(function* () {
    const pathSvc = yield* Path.Path
    const expected65 = computeExpectedChecksum(parsed.salt)
    yield* writeDag12Tky(parsed.out, parsed.salt)
    yield* writeDag12Rust(parsed.out, parsed.salt)
    yield* writeDag12Go(parsed.out, parsed.salt)
    yield* writeDag12Mbt(parsed.out, parsed.salt)
    yield* writeDag12Blood(parsed.out, parsed.salt)
    yield* writeJsFiles(pathSvc.join(parsed.out, 'js_12pkg'), genJsDag12Fixture(parsed.salt))
    yield* writeDag65Tky(parsed.out, parsed.salt)
    yield* writeDag65Rust(parsed.out, parsed.salt)
    yield* writeDag65Go(parsed.out, parsed.salt, expected65)
    yield* writeDag65Mbt(parsed.out, parsed.salt, expected65)
    yield* writeDag65Blood(parsed.out, parsed.salt, expected65)
    yield* writeJsFiles(pathSvc.join(parsed.out, 'js_65pkg'), genJsDag65Fixture(parsed.salt, expected65))
    yield* Console.log(`expected_dag65=${expected65}`)
  }),
)

const cli = Command.run(cmd, { version: '2.0.0' })

// oxlint-disable-next-line rules/no-effect-provide, rules/no-effect-runtime-run -- Top-level CLI composition root.
NodeRuntime.runMain(cli.pipe(Effect.provide(NodeServices.layer)))
