import { Array, Console, Effect, FileSystem, Option, Path, Predicate } from 'effect'

import type {
  BenchmarkReport,
  CliSuiteResult,
  HttpSuiteResult,
  HttpTargetList,
  LargeDagSuiteResult,
  PokedexSuiteResult,
  RealworldCompileTargetList,
} from './schema.ts'
import { eligibleCliEntry } from './ultra-cli.ts'

const TWO = 2
const FOUR = 4
const FIVE = 5
const TEN = 10
const HALF_ROUND = 2.5
const DEC_1 = 1
const DEC_2 = 2
const MIN_AXIS = 1
const SHORT_SHA_LEN = 8
const CONCURRENCY_MID = 32
const CONCURRENCY_MAX = 128

const SVG_WIDTH = 940
const OUTER_PAD_X = 28
const HEADER_HEIGHT = 76
const FOOTER_HEIGHT = 36
const PANEL_GAP = 20
const PANEL_PAD_X = 20
const PANEL_PAD_TOP = 38
const PANEL_PAD_BOTTOM = 16
const PANEL_RADIUS = 10
const BG_RADIUS = 12
const LABEL_COL_WIDTH = 280
const VALUE_COL_WIDTH = 148
const BAR_AREA_LEFT = OUTER_PAD_X + PANEL_PAD_X + LABEL_COL_WIDTH
const BAR_AREA_WIDTH = SVG_WIDTH - OUTER_PAD_X * TWO - PANEL_PAD_X * TWO - LABEL_COL_WIDTH - VALUE_COL_WIDTH
const ROW_HEIGHT = 26
const BAR_HEIGHT = 16
const BAR_RADIUS = 4
const BAR_V_OFFSET = 5
const TEXT_V_OFFSET = 16
const LABEL_RIGHT_GAP = 10
const VALUE_LEFT_GAP = 10
const MIN_BAR_W = 2
const GRID_TICKS = FOUR
const AXIS_OFFSET = 14
const HEADER_TITLE_Y = 32
const HEADER_SUBTITLE_Y = 54
const FOOTER_Y_OFFSET = 14
const PANEL_TITLE_Y_OFFSET = 23

const AXIS_STEPS = [1, TWO, HALF_ROUND, FIVE, TEN]
const HTTP_PROTOS: ('http1' | 'http2')[] = ['http1', 'http2']
const CHART_CONCURRENCIES = [1, CONCURRENCY_MID, CONCURRENCY_MAX]

const escapeXml = (raw: string): string =>
  raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const computeNiceMax = (maxValue: number): number => {
  if (maxValue <= 0) {
    return MIN_AXIS
  }
  const exponent = Math.floor(Math.log10(maxValue))
  const magnitude = TEN ** exponent
  const scaled = maxValue / magnitude
  const found = AXIS_STEPS.find((candidate) => scaled <= candidate) ?? TEN
  return found * magnitude
}

const formatNum = (val: number): string => (val >= TEN ? val.toFixed(DEC_1) : val.toFixed(DEC_2))

const buildCommonStyles = (): string =>
  [
    '<style>',
    '  :root {',
    '    --bg: #ffffff; --panel: #f8fafc; --border: #e2e8f0; --grid: #e2e8f0;',
    '    --text: #0f172a; --muted: #475569; --subtle: #64748b;',
    '    --tky: #4f46e5; --tky2: #0284c7; --rust: #ea580c; --go: #0891b2;',
    '    --moonbit: #c026d3; --ts: #2563eb; --effect: #64748b; --ref: #10b981;',
    '  }',
    '  @media (prefers-color-scheme: dark) {',
    '    :root {',
    '      --bg: #0f172a; --panel: #1e293b; --border: #334155; --grid: #334155;',
    '      --text: #f1f5f9; --muted: #cbd5e1; --subtle: #94a3b8;',
    '      --tky: #818cf8; --tky2: #38bdf8; --rust: #fb923c; --go: #22d3ee;',
    '      --moonbit: #e879f9; --ts: #60a5fa; --effect: #94a3b8; --ref: #34d399;',
    '    }',
    '  }',
    '  .bg { fill: var(--bg); stroke: var(--border); stroke-width: 1; }',
    '  .panel { fill: var(--panel); stroke: var(--border); stroke-width: 1; }',
    '  .grid { stroke: var(--grid); stroke-width: 1; stroke-dasharray: 3,3; }',
    '  .axis-line { stroke: var(--border); stroke-width: 1; }',
    '  .title { font: 700 18px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--text); }',
    '  .subtitle { font: 400 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--muted); }',
    '  .panel-title { font: 600 13px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--text); }',
    '  .label { font: 400 11.5px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--muted); }',
    '  .label-bold { font: 600 11.5px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--text); }',
    '  .value { font: 500 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: var(--text); }',
    '  .tick { font: 400 10px ui-monospace, SFMono-Regular, Menlo, monospace; fill: var(--subtle); }',
    '  .footer { font: 400 10.5px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--subtle); }',
    '  .bar-tky { fill: var(--tky); } .bar-tky2 { fill: var(--tky2); } .bar-rust { fill: var(--rust); }',
    '  .bar-go { fill: var(--go); } .bar-moonbit { fill: var(--moonbit); } .bar-ts { fill: var(--ts); }',
    '  .bar-effect { fill: var(--effect); } .bar-ref { fill: var(--ref); }',
    '</style>',
  ].join('\n')

interface SimpleBarRow {
  label: string
  value: number
  valueText: string
  colorClass: string
  bold: boolean
}

interface SimplePanelSpec {
  title: string
  unit: string
  rows: SimpleBarRow[]
}

const renderPanelSvg = (spec: SimplePanelSpec, topY: number): { lines: string[]; height: number } => {
  const rowsHeight = spec.rows.length * ROW_HEIGHT
  const panelHeight = PANEL_PAD_TOP + rowsHeight + AXIS_OFFSET + PANEL_PAD_BOTTOM
  const panelWidth = SVG_WIDTH - OUTER_PAD_X * TWO
  const maxVal = Math.max(...Array.map(spec.rows, (row) => row.value), MIN_AXIS)
  const axisMax = computeNiceMax(maxVal)
  const plotTop = topY + PANEL_PAD_TOP
  const plotBottom = plotTop + rowsHeight

  const tickLines = Array.flatMap(
    Array.makeBy(GRID_TICKS + 1, (idx) => idx),
    (tick) => {
      const ratio = tick / GRID_TICKS
      const xPos = BAR_AREA_LEFT + ratio * BAR_AREA_WIDTH
      const tickLbl = tick === 0 ? '0' : `${formatNum(axisMax * ratio)} ${spec.unit}`
      return [
        `<line class="${tick === 0 ? 'axis-line' : 'grid'}" x1="${xPos.toFixed(DEC_1)}" y1="${plotTop}" x2="${xPos.toFixed(DEC_1)}" y2="${plotBottom}" />`,
        `<text class="tick" x="${xPos.toFixed(DEC_1)}" y="${plotBottom + AXIS_OFFSET}" text-anchor="middle">${escapeXml(tickLbl)}</text>`,
      ]
    },
  )

  const rowLines = Array.flatMap(spec.rows, (row, idx) => {
    const rowY = plotTop + idx * ROW_HEIGHT
    const barW = Math.max(MIN_BAR_W, (row.value / axisMax) * BAR_AREA_WIDTH)
    return [
      `<text class="${row.bold ? 'label-bold' : 'label'}" x="${BAR_AREA_LEFT - LABEL_RIGHT_GAP}" y="${rowY + TEXT_V_OFFSET}" text-anchor="end">${escapeXml(row.label)}</text>`,
      `<rect class="${row.colorClass}" x="${BAR_AREA_LEFT}" y="${rowY + BAR_V_OFFSET}" width="${barW.toFixed(DEC_1)}" height="${BAR_HEIGHT}" rx="${BAR_RADIUS}" />`,
      `<text class="value" x="${(BAR_AREA_LEFT + barW + VALUE_LEFT_GAP).toFixed(DEC_1)}" y="${rowY + TEXT_V_OFFSET}">${escapeXml(row.valueText)}</text>`,
    ]
  })

  const headerLines = [
    `<rect class="panel" x="${OUTER_PAD_X}" y="${topY}" width="${panelWidth}" height="${panelHeight}" rx="${PANEL_RADIUS}" />`,
    `<text class="panel-title" x="${OUTER_PAD_X + PANEL_PAD_X}" y="${topY + PANEL_TITLE_Y_OFFSET}">${escapeXml(spec.title)}</text>`,
  ]
  return {
    lines: Array.appendAll(Array.appendAll(headerLines, tickLines), rowLines),
    height: panelHeight,
  }
}

const renderPanelsDoc = (opts: {
  title: string
  subtitle: string
  footer: string
  panels: SimplePanelSpec[]
}): string => {
  const layout = Array.reduce(
    opts.panels,
    { cursorY: HEADER_HEIGHT, lines: Array.empty<string>() },
    (acc, panel, idx) => {
      const rendered = renderPanelSvg(panel, acc.cursorY)
      const gap = idx + 1 < opts.panels.length ? PANEL_GAP : 0
      return {
        cursorY: acc.cursorY + rendered.height + gap,
        lines: Array.appendAll(acc.lines, rendered.lines),
      }
    },
  )
  const height = layout.cursorY + FOOTER_HEIGHT
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_WIDTH} ${height}" width="${SVG_WIDTH}" height="${height}" role="img" aria-label="${escapeXml(opts.title)}">`,
    `<title>${escapeXml(opts.title)}</title>`,
    buildCommonStyles(),
    `<rect class="bg" x="0.5" y="0.5" width="${SVG_WIDTH - 1}" height="${height - 1}" rx="${BG_RADIUS}" />`,
    `<text class="title" x="${OUTER_PAD_X}" y="${HEADER_TITLE_Y}">${escapeXml(opts.title)}</text>`,
    `<text class="subtitle" x="${OUTER_PAD_X}" y="${HEADER_SUBTITLE_Y}">${escapeXml(opts.subtitle)}</text>`,
    ...layout.lines,
    `<text class="footer" x="${OUTER_PAD_X}" y="${height - FOOTER_Y_OFFSET}">${escapeXml(opts.footer)}</text>`,
    '</svg>',
    '',
  ].join('\n')
}

const colorForLangOrId = (id: string): string => {
  if (id.includes('tsukuyomi') || id.startsWith('tky')) {
    return id.includes('wasm') || id.endsWith('-dev') || id.endsWith('-cranelift') ? 'bar-tky2' : 'bar-tky'
  }
  if (id.includes('rust') || id.includes('nsh')) {
    return 'bar-rust'
  }
  if (id.includes('go')) {
    return 'bar-go'
  }
  if (id.includes('moonbit')) {
    return 'bar-moonbit'
  }
  if (id.includes('effect')) {
    return 'bar-effect'
  }
  if (id.includes('ts-plain')) {
    return 'bar-ts'
  }
  return 'bar-ref'
}

const renderPokedexChart = (pokedex: PokedexSuiteResult, footer: string): string =>
  renderPanelsDoc({
    title: 'Pokédex UI Comparison: Tsukuyomi vs longbridge/nsh v0.6.0',
    subtitle: `Identical 151-item PokéAPI JSON dataset · checksum 6328830141 verified · nsh@${pokedex.nsh_sha.slice(0, SHORT_SHA_LEN)}`,
    footer,
    panels: [
      {
        title: 'Initial Render + SSR (ms, lower is better)',
        unit: 'ms',
        rows: Array.map(pokedex.targets, (item) => ({
          label: item.label,
          value: item.initial_render_ms,
          valueText: `${formatNum(item.initial_render_ms)} ms`,
          colorClass: colorForLangOrId(item.id),
          bold: item.id.startsWith('tsukuyomi'),
        })),
      },
      {
        title: 'Reactive Search Filter Latency (ms/op, lower is better)',
        unit: 'ms',
        rows: Array.map(pokedex.targets, (item) => ({
          label: item.label,
          value: item.search_filter_ms,
          valueText: `${item.search_filter_ms} ms (${Math.round(item.search_filter_ops_sec)}/s)`,
          colorClass: colorForLangOrId(item.id),
          bold: item.id.startsWith('tsukuyomi'),
        })),
      },
      {
        title: 'Reactive Detail Switch Latency (ms/op, lower is better)',
        unit: 'ms',
        rows: Array.map(pokedex.targets, (item) => ({
          label: item.label,
          value: item.detail_switch_ms,
          valueText: `${item.detail_switch_ms} ms (${Math.round(item.detail_switch_ops_sec)}/s)`,
          colorClass: colorForLangOrId(item.id),
          bold: item.id.startsWith('tsukuyomi'),
        })),
      },
      {
        title: 'Cold Release Build Time (ms, lower is better)',
        unit: 'ms',
        rows: Array.map(pokedex.targets, (item) => ({
          label: item.label,
          value: item.build_rel_cold_ms,
          valueText: `${formatNum(item.build_rel_cold_ms)} ms (${item.artifact_kib} KiB)`,
          colorClass: colorForLangOrId(item.id),
          bold: item.id.startsWith('tsukuyomi'),
        })),
      },
    ],
  })

const buildHttpPanels = (targets: HttpTargetList, roleLabel: string): SimplePanelSpec[] =>
  Array.flatMap(HTTP_PROTOS, (proto) => {
    const protoTitle = proto === 'http1' ? 'HTTP/1.1 (Keep-Alive)' : 'HTTPS (HTTP/2 ALPN)'
    return Array.map(CHART_CONCURRENCIES, (conc) => {
      const rows = Array.getSomes(
        Array.map(targets, (target) => {
          const pt = target[proto].find((entry) => entry.concurrency === conc)
          if (Predicate.isNullish(pt)) {
            return Option.none<SimpleBarRow>()
          }
          const suffix = Predicate.isNotNullish(pt.reuse_ratio)
            ? `${Math.round(pt.req_per_sec)} req/s (${pt.reuse_ratio}x)`
            : `${Math.round(pt.req_per_sec)} req/s (p95 ${pt.p95_ms}ms)`
          return Option.some<SimpleBarRow>({
            label: target.label,
            value: pt.req_per_sec,
            valueText: suffix,
            colorClass: colorForLangOrId(target.id),
            bold: target.id === 'tsukuyomi',
          })
        }),
      )
      return {
        title: `${roleLabel} · ${protoTitle} · c=${conc} (req/sec, higher is better)`,
        unit: 'r/s',
        rows,
      }
    })
  })

const renderHttpServerChart = (http: HttpSuiteResult, footer: string): string =>
  renderPanelsDoc({
    title: 'HTTP Server Concurrency Scaling (HTTP/1.1 & HTTPS HTTP/2)',
    subtitle: '127.0.0.1 Keep-Alive · JSON + routing + middleware · 5 iterations + 1 warmup · 0% errors',
    footer,
    panels: buildHttpPanels(http.servers, 'Server'),
  })

const renderHttpClientChart = (http: HttpSuiteResult, footer: string): string =>
  renderPanelsDoc({
    title: 'HTTP Client Concurrency Scaling (HTTP/1.1 & HTTPS HTTP/2)',
    subtitle: '127.0.0.1 Keep-Alive · strict local CA verification · connection/stream reuse verified · 0% errors',
    footer,
    panels: buildHttpPanels(http.clients, 'Client'),
  })

const renderRealworldCompileChart = (
  targets: RealworldCompileTargetList,
  pokedex: PokedexSuiteResult | undefined,
  footer: string,
): string => {
  const basePanels: SimplePanelSpec[] = [
    {
      title: 'Real-World HTTP+JSON+Routing App — Cold Build (ms, lower is better)',
      unit: 'ms',
      rows: Array.map(targets, (item) => ({
        label: item.label,
        value: item.cold_ms,
        valueText: `${formatNum(item.cold_ms)} ms (${item.cold_peak_rss_mib ?? 'n/a'} MiB)`,
        colorClass: colorForLangOrId(item.id),
        bold: item.lang === 'tsukuyomi',
      })),
    },
    {
      title: 'Real-World HTTP+JSON+Routing App — 1-Leaf Incremental (ms, lower is better)',
      unit: 'ms',
      rows: Array.map(targets, (item) => ({
        label: item.label,
        value: item.inc_leaf_ms,
        valueText: `${formatNum(item.inc_leaf_ms)} ms (hit ${formatNum(item.cache_hit_ms)}ms)`,
        colorClass: colorForLangOrId(item.id),
        bold: item.lang === 'tsukuyomi',
      })),
    },
  ]
  const extraPanels: SimplePanelSpec[] = Predicate.isNotNullish(pokedex)
    ? [
        {
          title: 'Pokédex App — Cold Dev Build (ms, lower is better)',
          unit: 'ms',
          rows: Array.map(pokedex.targets, (item) => ({
            label: item.label,
            value: item.build_dev_cold_ms,
            valueText: `${formatNum(item.build_dev_cold_ms)} ms (inc ${formatNum(item.build_dev_inc_ms)}ms)`,
            colorClass: colorForLangOrId(item.id),
            bold: item.id.startsWith('tsukuyomi'),
          })),
        },
      ]
    : []
  return renderPanelsDoc({
    title: 'Real-World App Compilation Speed (HTTP+JSON & Pokédex)',
    subtitle: 'Isolated caches wiped before Cold runs · Tsukuyomi vs MoonBit vs Rust vs Go vs longbridge/nsh',
    footer,
    panels: Array.appendAll(basePanels, extraPanels),
  })
}

const buildTimingRows = (dag: LargeDagSuiteResult): SimpleBarRow[] => {
  // Historical reports also have a c-dev entry that used the compiler default.
  const legacyDev = dag.targets.find((item) => item.id === 'tsukuyomi-dag64-cranelift')
  const devTarget = legacyDev ?? dag.targets.find((item) => item.id === 'tsukuyomi-dag64-c-dev')
  const devLabel = Predicate.isNotNullish(legacyDev) ? 'Cranelift' : 'C11 dev'
  const crelTarget = dag.targets.find((item) => item.id === 'tsukuyomi-dag64-c-release')
  const devRows: SimpleBarRow[] = Predicate.isNotNullish(devTarget?.cold_timings_ms)
    ? [
        {
          label: `${devLabel} cold · discover_cache`,
          value: devTarget.cold_timings_ms.discover_cache_ms,
          valueText: `${devTarget.cold_timings_ms.discover_cache_ms} ms`,
          colorClass: 'bar-tky2',
          bold: false,
        },
        {
          label: `${devLabel} cold · frontend`,
          value: devTarget.cold_timings_ms.frontend_ms,
          valueText: `${devTarget.cold_timings_ms.frontend_ms} ms`,
          colorClass: 'bar-tky',
          bold: true,
        },
        {
          label: `${devLabel} cold · mir_opt`,
          value: devTarget.cold_timings_ms.mir_opt_ms,
          valueText: `${devTarget.cold_timings_ms.mir_opt_ms} ms`,
          colorClass: 'bar-tky',
          bold: true,
        },
        {
          label: `${devLabel} cold · codegen_emit`,
          value: devTarget.cold_timings_ms.codegen_emit_ms,
          valueText: `${devTarget.cold_timings_ms.codegen_emit_ms} ms`,
          colorClass: 'bar-tky2',
          bold: true,
        },
        {
          label: `${devLabel} cold · link`,
          value: devTarget.cold_timings_ms.link_ms,
          valueText: `${devTarget.cold_timings_ms.link_ms} ms`,
          colorClass: 'bar-ref',
          bold: false,
        },
      ]
    : []
  const crelRows: SimpleBarRow[] = Predicate.isNotNullish(crelTarget?.cold_timings_ms)
    ? [
        {
          label: 'C11 --release cold · link (clang -O3)',
          value: crelTarget.cold_timings_ms.link_ms,
          valueText: `${crelTarget.cold_timings_ms.link_ms} ms`,
          colorClass: 'bar-rust',
          bold: true,
        },
      ]
    : []
  return Array.appendAll(devRows, crelRows)
}

const renderLargeDagChart = (dag: LargeDagSuiteResult, footer: string): string => {
  const timingRows = buildTimingRows(dag)
  const basePanels: SimplePanelSpec[] = [
    {
      title: `${dag.packages}-Package (${dag.loc.toLocaleString()} LOC) 100%-Reachable DAG — Cold Build (ms)`,
      unit: 'ms',
      rows: Array.map(dag.targets, (item) => ({
        label: item.label,
        value: item.cold_ms,
        valueText: `${formatNum(item.cold_ms)} ms`,
        colorClass: colorForLangOrId(item.id),
        bold: item.lang === 'tsukuyomi',
      })),
    },
    {
      title: `${dag.packages}-Package 100%-Reachable DAG — 1-Leaf Incremental Build (ms)`,
      unit: 'ms',
      rows: Array.map(dag.targets, (item) => ({
        label: item.label,
        value: item.incremental_leaf_ms,
        valueText: `${formatNum(item.incremental_leaf_ms)} ms (hit ${formatNum(item.cache_hit_ms)}ms)`,
        colorClass: colorForLangOrId(item.id),
        bold: item.lang === 'tsukuyomi',
      })),
    },
  ]
  const timingPanels: SimplePanelSpec[] = Array.isArrayNonEmpty(timingRows)
    ? [{ title: 'Tsukuyomi --timings Phase Breakdown at 65 Packages (ms)', unit: 'ms', rows: timingRows }]
    : []
  return renderPanelsDoc({
    title: `Large-Scale ${dag.packages}-Package DAG Compilation Scaling (Zero Dead Code)`,
    subtitle: `${dag.loc.toLocaleString()} LOC · 100% dynamically executed · checksum ${dag.expected_checksum_salt_0} / ${dag.expected_checksum_salt_1}`,
    footer,
    panels: Array.appendAll(basePanels, timingPanels),
  })
}

const cliBarColor = (entryId: string): string => {
  if (entryId === 'tky-release') {
    return 'bar-tky'
  }
  return entryId === 'tky-c-dev' || entryId === 'tky-cranelift' ? 'bar-tky2' : 'bar-ref'
}

const renderCliToolsChart = (cli: CliSuiteResult, footer: string): string =>
  renderPanelsDoc({
    title: 'Pure-.tky CLI Utilities vs Reference Tools (tgrep/tfd/tdu/tjq/tawk)',
    subtitle: '5 iterations + 1 warmup · 100% output parity verified · 0 Perceus RC leaks · release TKY_RT_STATS=0',
    footer,
    panels: Array.map(cli.workloads, (wl) => ({
      title: `${wl.label} — ${wl.dataset_desc} (median ms, lower is better)`,
      unit: 'ms',
      rows: Array.map(
        wl.entries.filter((entry) => eligibleCliEntry(wl.id, entry.id, wl.parity_verified)),
        (entry) => ({
          label: entry.label,
          value: entry.median_ms,
          valueText: `${formatNum(entry.median_ms)} ms (${entry.ratio_label})`,
          colorClass: cliBarColor(entry.id),
          bold: entry.id.startsWith('tky'),
        }),
      ),
    })),
  })

const collectExtraCharts = (report: BenchmarkReport, footer: string): [string, string][] => {
  const pokedexCharts: [string, string][] = Predicate.isNotNullish(report.pokedex)
    ? [['nsh-vs-tsukuyomi-pokedex.svg', renderPokedexChart(report.pokedex, footer)]]
    : []
  const httpCharts: [string, string][] = Predicate.isNotNullish(report.http)
    ? [
        ['http-server-concurrency-scaling.svg', renderHttpServerChart(report.http, footer)],
        ['http-client-h1-h2-concurrency-scaling.svg', renderHttpClientChart(report.http, footer)],
      ]
    : []
  const rwCharts: [string, string][] = Predicate.isNotNullish(report.realworld_compile)
    ? [['realworld-app-compile.svg', renderRealworldCompileChart(report.realworld_compile, report.pokedex, footer)]]
    : []
  const dagCharts: [string, string][] = Predicate.isNotNullish(report.large_dag)
    ? [['large-dag-compile-scaling.svg', renderLargeDagChart(report.large_dag, footer)]]
    : []
  const cliCharts: [string, string][] = Predicate.isNotNullish(report.cli_tools)
    ? [['cli-tools-vs-reference.svg', renderCliToolsChart(report.cli_tools, footer)]]
    : []
  return Array.flatten([pokedexCharts, httpCharts, rwCharts, dagCharts, cliCharts])
}

export const writeExtraCharts = Effect.fn('bench.writeExtraCharts')(function* (
  chartsDir: string,
  report: BenchmarkReport,
) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs.makeDirectory(chartsDir, { recursive: true })
  const shortSha = report.environment.tky_commit.slice(0, SHORT_SHA_LEN)
  const footer = `tsukuyomi@${shortSha} · ${report.environment.cpu} (${report.environment.cpu_cores} cores) · ${report.timestamp.slice(0, TEN)}`
  const outputs = collectExtraCharts(report, footer)

  yield* Effect.forEach(outputs, ([name, svg]) =>
    Effect.gen(function* () {
      const outPath = pathSvc.join(chartsDir, name)
      yield* fs.writeFileString(outPath, svg)
      yield* Console.log(`Wrote chart ${outPath}`)
    }),
  )
})
