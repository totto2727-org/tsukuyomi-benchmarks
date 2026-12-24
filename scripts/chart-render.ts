import { Array, Console, Effect, FileSystem, Match, Option, Path, Predicate } from 'effect'

import { writeExtraCharts } from './chart-render-extra.ts'
import { WORKLOADS } from './schema.ts'
import type { BenchmarkReport, CompilerTargetList, RuntimeTargetList } from './schema.ts'

const TWO = 2
const THREE = 3
const FOUR = 4
const FIVE = 5
const TEN = 10
const HALF_ROUND = 2.5
const DECIMAL_PLACES_MS = 2
const DECIMAL_PLACES_ONE = 1
const SHORT_SHA_LEN = 8
const MIN_AXIS_MS = 10

const SVG_WIDTH = 920
const OUTER_PAD_X = 28
const HEADER_HEIGHT = 76
const FOOTER_HEIGHT = 38
const PANEL_GAP = 22
const PANEL_PAD_X = 20
const PANEL_PAD_TOP = 40
const PANEL_PAD_BOTTOM = 18
const PANEL_RADIUS = 10
const BG_RADIUS = 12
const LABEL_COL_WIDTH = 290
const VALUE_COL_WIDTH = 106
const BAR_AREA_LEFT = OUTER_PAD_X + PANEL_PAD_X + LABEL_COL_WIDTH
const BAR_AREA_WIDTH = SVG_WIDTH - OUTER_PAD_X * TWO - PANEL_PAD_X * TWO - LABEL_COL_WIDTH - VALUE_COL_WIDTH
const ROW_HEIGHT = 27
const BAR_HEIGHT = 17
const BAR_RADIUS = 4
const BAR_VERTICAL_OFFSET = 5
const ROW_TEXT_OFFSET = 17
const LABEL_RIGHT_GAP = 12
const VALUE_LEFT_GAP = 10
const MIN_BAR_WIDTH = 2
const GRID_TICKS = FOUR
const AXIS_LABEL_OFFSET = 14
const PANEL_TITLE_X_OFFSET = PANEL_PAD_X
const PANEL_TITLE_Y_OFFSET = 24
const HEADER_TITLE_Y = 32
const HEADER_SUBTITLE_Y = 54
const FOOTER_Y_OFFSET = 14
const LEGEND_HEIGHT = 28
const LEGEND_SWATCH = 10
const LEGEND_SWATCH_GAP = 6
const LEGEND_ITEM_WIDTH = 128
const COMP_ROW_HEIGHT = 72
const COMP_BAR_HEIGHT = 14
const COMP_BAR_GAP = 4
const COMP_BAR_TOP_OFFSET = 12
const COMP_LABEL_LINE_ONE = 30
const COMP_LABEL_LINE_TWO = 47
const COMP_VALUE_OFFSET = 11

const NATIVE_TARGET_IDS = [
  'rust-native',
  'ultra-native',
  'go-native',
  'tsukuyomi-native-c',
  'tsukuyomi-native-c-dev',
  'tsukuyomi-native-cranelift',
  'moonbit-native',
  'haskell-native',
  'ts-plain',
  'ts-effect',
]

const WASM_JS_TARGET_IDS = [
  'tsukuyomi-wasm',
  'tsukuyomi-wasm-js',
  'moonbit-wasm',
  'moonbit-wasm-gc',
  'moonbit-js',
  'ts-plain',
  'ts-effect',
]

const WORKLOAD_TITLES: Record<string, string> = {
  w1_pure_cpu: 'w1_pure_cpu — fib(38), prime count to 500K, 1M mod loop',
  w2_adt_memory: 'w2_adt_memory — 200K-node binary tree build, transform, fold',
  w3_buffer_scan: 'w3_buffer_scan — 1M i64 buffer fill, transform, weighted scan',
  w4_effect_concurrency: 'w4_effect_concurrency — 64 concurrent scoped tasks + DI',
}

interface BarEntry {
  id: string
  label: string
  valueMs: number
  colorClass: string
  highlight: boolean
}

interface PanelOptions {
  title: string
  topY: number
  entries: BarEntry[]
}

interface CompilerPanelOptions {
  title: string
  topY: number
  targets: CompilerTargetList
}

interface SvgDocumentOptions {
  title: string
  subtitle: string
  footer: string
  height: number
  bodyLines: string[]
}

const escapeXml = (raw: string): string =>
  raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const formatMs = (value: number): string =>
  value >= MIN_AXIS_MS ? value.toFixed(DECIMAL_PLACES_ONE) : value.toFixed(DECIMAL_PLACES_MS)

const formatTick = (value: number): string => {
  if (value === 0) {
    return '0'
  }
  return Number.isInteger(value) ? `${value} ms` : `${value.toFixed(DECIMAL_PLACES_ONE)} ms`
}

const AXIS_STEPS = [1, TWO, HALF_ROUND, FIVE, TEN]

const computeNiceMax = (maxValue: number): number => {
  if (maxValue <= 0) {
    return MIN_AXIS_MS
  }
  const exponent = Math.floor(Math.log10(maxValue))
  const magnitude = TEN ** exponent
  const scaled = maxValue / magnitude
  const step = Option.getOrElse(
    Array.findFirst(AXIS_STEPS, (candidate) => scaled <= candidate),
    () => TEN,
  )
  return step * magnitude
}

const barColorClass = (targetId: string): string =>
  Match.value(targetId).pipe(
    Match.when('tsukuyomi-native-c', () => 'bar-tky-primary'),
    Match.when('tsukuyomi-wasm', () => 'bar-tky-primary'),
    Match.when('tsukuyomi-native-c-dev', () => 'bar-tky-secondary'),
    Match.when('tsukuyomi-native-cranelift', () => 'bar-tky-secondary'),
    Match.when('tsukuyomi-wasm-js', () => 'bar-tky-secondary'),
    Match.when('ultra-native', () => 'bar-ultra'),
    Match.when('rust-native', () => 'bar-rust'),
    Match.when('go-native', () => 'bar-go'),
    Match.when('haskell-native', () => 'bar-haskell'),
    Match.when('moonbit-native', () => 'bar-moonbit'),
    Match.when('moonbit-wasm', () => 'bar-moonbit'),
    Match.when('moonbit-wasm-gc', () => 'bar-moonbit'),
    Match.when('moonbit-js', () => 'bar-moonbit'),
    Match.when('ts-plain', () => 'bar-ts-plain'),
    Match.orElse(() => 'bar-ts-effect'),
  )

const isTsukuyomiTarget = (targetId: string): boolean => targetId.startsWith('tsukuyomi-')

const buildStyles = (): string =>
  [
    '<style>',
    '  :root {',
    '    --bg: #ffffff;',
    '    --panel: #f8fafc;',
    '    --border: #e2e8f0;',
    '    --grid: #e2e8f0;',
    '    --text: #0f172a;',
    '    --muted: #475569;',
    '    --subtle: #64748b;',
    '    --tky-primary: #4f46e5;',
    '    --tky-secondary: #0284c7;',
    '    --rust: #ea580c;',
    '    --go: #0891b2;',
    '    --haskell: #6d28d9;',
    '    --moonbit: #c026d3;',
    '    --ts-plain: #2563eb;',
    '    --ts-effect: #64748b;',
    '    --comp-cold: #4f46e5;',
    '    --comp-inc: #0ea5e9;',
    '    --comp-hit: #10b981;',
    '  }',
    '  @media (prefers-color-scheme: dark) {',
    '    :root {',
    '      --bg: #0f172a;',
    '      --panel: #1e293b;',
    '      --border: #334155;',
    '      --grid: #334155;',
    '      --text: #f1f5f9;',
    '      --muted: #cbd5e1;',
    '      --subtle: #94a3b8;',
    '      --tky-primary: #818cf8;',
    '      --tky-secondary: #38bdf8;',
    '      --rust: #fb923c;',
    '      --go: #22d3ee;',
    '      --haskell: #a78bfa;',
    '      --moonbit: #e879f9;',
    '      --ts-plain: #60a5fa;',
    '      --ts-effect: #94a3b8;',
    '      --comp-cold: #818cf8;',
    '      --comp-inc: #38bdf8;',
    '      --comp-hit: #34d399;',
    '    }',
    '  }',
    '  .bg { fill: var(--bg); stroke: var(--border); stroke-width: 1; }',
    '  .panel { fill: var(--panel); stroke: var(--border); stroke-width: 1; }',
    '  .grid { stroke: var(--grid); stroke-width: 1; stroke-dasharray: 3,3; }',
    '  .axis-line { stroke: var(--border); stroke-width: 1; }',
    '  .title { font: 700 18px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--text); }',
    '  .subtitle { font: 400 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--muted); }',
    '  .panel-title { font: 600 13px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--text); }',
    '  .label { font: 400 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--muted); }',
    '  .label-bold { font: 600 12px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--text); }',
    '  .label-sub { font: 400 10.5px ui-monospace, SFMono-Regular, Menlo, monospace; fill: var(--subtle); }',
    '  .value { font: 500 11.5px ui-monospace, SFMono-Regular, Menlo, monospace; fill: var(--text); }',
    '  .tick { font: 400 10px ui-monospace, SFMono-Regular, Menlo, monospace; fill: var(--subtle); }',
    '  .footer { font: 400 10.5px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; fill: var(--subtle); }',
    '  .bar-tky-primary { fill: var(--tky-primary); }',
    '  .bar-tky-secondary { fill: var(--tky-secondary); }',
    '  .bar-ultra { fill: #9874cf; }',
    '  .bar-rust { fill: var(--rust); }',
    '  .bar-go { fill: var(--go); }',
    '  .bar-haskell { fill: var(--haskell); }',
    '  .bar-moonbit { fill: var(--moonbit); }',
    '  .bar-ts-plain { fill: var(--ts-plain); }',
    '  .bar-ts-effect { fill: var(--ts-effect); }',
    '  .bar-cold { fill: var(--comp-cold); }',
    '  .bar-inc { fill: var(--comp-inc); }',
    '  .bar-hit { fill: var(--comp-hit); }',
    '</style>',
  ].join('\n')

const renderSvgDocument = (opts: SvgDocumentOptions): string =>
  [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_WIDTH} ${opts.height}" width="${SVG_WIDTH}" height="${opts.height}" role="img" aria-label="${escapeXml(opts.title)}">`,
    `<title>${escapeXml(opts.title)}</title>`,
    buildStyles(),
    `<rect class="bg" x="0.5" y="0.5" width="${SVG_WIDTH - 1}" height="${opts.height - 1}" rx="${BG_RADIUS}" />`,
    `<text class="title" x="${OUTER_PAD_X}" y="${HEADER_TITLE_Y}">${escapeXml(opts.title)}</text>`,
    `<text class="subtitle" x="${OUTER_PAD_X}" y="${HEADER_SUBTITLE_Y}">${escapeXml(opts.subtitle)}</text>`,
    ...opts.bodyLines,
    `<text class="footer" x="${OUTER_PAD_X}" y="${opts.height - FOOTER_Y_OFFSET}">${escapeXml(opts.footer)}</text>`,
    '</svg>',
    '',
  ].join('\n')

const renderGridLines = (topY: number, bottomY: number, axisMax: number): string[] =>
  Array.flatMap(Array.range(0, GRID_TICKS), (tickIndex) => {
    const ratio = tickIndex / GRID_TICKS
    const xPos = (BAR_AREA_LEFT + BAR_AREA_WIDTH * ratio).toFixed(DECIMAL_PLACES_ONE)
    const tickVal = axisMax * ratio
    const lineClass = tickIndex === 0 ? 'axis-line' : 'grid'
    return [
      `<line class="${lineClass}" x1="${xPos}" y1="${topY}" x2="${xPos}" y2="${bottomY}" />`,
      `<text class="tick" x="${xPos}" y="${bottomY + AXIS_LABEL_OFFSET}" text-anchor="middle">${escapeXml(formatTick(tickVal))}</text>`,
    ]
  })

const renderRuntimePanel = (opts: PanelOptions): { height: number; lines: string[] } => {
  const rowsHeight = opts.entries.length * ROW_HEIGHT
  const panelHeight = PANEL_PAD_TOP + rowsHeight + PANEL_PAD_BOTTOM + AXIS_LABEL_OFFSET
  const gridTop = opts.topY + PANEL_PAD_TOP
  const gridBottom = gridTop + rowsHeight
  const rawMax = Array.reduce(opts.entries, 0, (acc, item) => Math.max(acc, item.valueMs))
  const axisMax = computeNiceMax(rawMax)
  const panelWidth = SVG_WIDTH - OUTER_PAD_X * TWO
  const rowLines = Array.flatMap(opts.entries, (entry, rowIndex) => {
    const rowY = gridTop + rowIndex * ROW_HEIGHT
    const rawWidth = axisMax > 0 ? (entry.valueMs / axisMax) * BAR_AREA_WIDTH : 0
    const barWidth = Math.max(MIN_BAR_WIDTH, rawWidth).toFixed(DECIMAL_PLACES_ONE)
    const labelClass = entry.highlight ? 'label-bold' : 'label'
    return [
      `<text class="${labelClass}" x="${BAR_AREA_LEFT - LABEL_RIGHT_GAP}" y="${rowY + ROW_TEXT_OFFSET}" text-anchor="end">${escapeXml(entry.label)}</text>`,
      `<rect class="${entry.colorClass}" x="${BAR_AREA_LEFT}" y="${rowY + BAR_VERTICAL_OFFSET}" width="${barWidth}" height="${BAR_HEIGHT}" rx="${BAR_RADIUS}" />`,
      `<text class="value" x="${BAR_AREA_LEFT + Number(barWidth) + VALUE_LEFT_GAP}" y="${rowY + ROW_TEXT_OFFSET}">${escapeXml(`${formatMs(entry.valueMs)} ms`)}</text>`,
    ]
  })
  return {
    height: panelHeight,
    lines: [
      `<rect class="panel" x="${OUTER_PAD_X}" y="${opts.topY}" width="${panelWidth}" height="${panelHeight}" rx="${PANEL_RADIUS}" />`,
      `<text class="panel-title" x="${OUTER_PAD_X + PANEL_TITLE_X_OFFSET}" y="${opts.topY + PANEL_TITLE_Y_OFFSET}">${escapeXml(opts.title)}</text>`,
      ...renderGridLines(gridTop, gridBottom, axisMax),
      ...rowLines,
    ],
  }
}

const selectEntriesForWorkload = (targets: RuntimeTargetList, targetIds: string[], workloadKey: string): BarEntry[] => {
  const allowed = new Set(targetIds)
  const matched = Array.filter(targets, (target) => allowed.has(target.id))
  const mapped = Array.getSomes(
    Array.map(matched, (target) => {
      const wr = target.workloads[workloadKey]
      if (Predicate.isNullish(wr)) {
        return Option.none<BarEntry>()
      }
      return Option.some({
        id: target.id,
        label: target.label,
        valueMs: wr.median_ms,
        colorClass: barColorClass(target.id),
        highlight: isTsukuyomiTarget(target.id),
      })
    }),
  )
  return [...mapped].toSorted((left, right) => left.valueMs - right.valueMs)
}

const buildSubtitle = (report: BenchmarkReport): string => {
  const sha = report.environment.tky_commit.slice(0, SHORT_SHA_LEN)
  return `${report.environment.cpu} (${report.environment.cpu_cores} cores) · ${report.config.iterations} timed runs (warmup ${report.config.warmup}) · lower is faster · tky@${sha}`
}

const buildFooter = (report: BenchmarkReport): string =>
  `Generated ${report.timestamp} · Node ${report.environment.node} · ${report.environment.go} · ${report.environment.wasm_opt}`

const renderRuntimeChart = (
  report: BenchmarkReport,
  meta: { title: string; targetIds: string[]; scopeNote: string },
): string => {
  const accumulated = Array.reduce(WORKLOADS, { cursorY: HEADER_HEIGHT, lines: Array.empty<string>() }, (state, wl) => {
    const entries = selectEntriesForWorkload(report.runtime, meta.targetIds, wl.key)
    const panel = renderRuntimePanel({
      title: WORKLOAD_TITLES[wl.key] ?? wl.key,
      topY: state.cursorY,
      entries,
    })
    return {
      cursorY: state.cursorY + panel.height + PANEL_GAP,
      lines: Array.appendAll(state.lines, panel.lines),
    }
  })
  const totalHeight = accumulated.cursorY - PANEL_GAP + FOOTER_HEIGHT
  return renderSvgDocument({
    title: meta.title,
    subtitle: `${meta.scopeNote} · ${buildSubtitle(report)}`,
    footer: buildFooter(report),
    height: totalHeight,
    bodyLines: accumulated.lines,
  })
}

export const renderNativeRuntimeSvg = (report: BenchmarkReport): string =>
  renderRuntimeChart(report, {
    title: 'Native Runtime Benchmarks (Median Wall Time, ms)',
    targetIds: NATIVE_TARGET_IDS,
    scopeNote: 'Native + JS baselines',
  })

export const renderWasmJsRuntimeSvg = (report: BenchmarkReport): string =>
  renderRuntimeChart(report, {
    title: 'Wasm & JS Runtime Benchmarks (Median Wall Time, ms)',
    targetIds: WASM_JS_TARGET_IDS,
    scopeNote: 'All Wasm/JS targets on Node',
  })

const renderCompilerLegend = (topY: number): string[] => {
  const items = [
    { label: 'Cold build', cls: 'bar-cold' },
    { label: '1-leaf incremental', cls: 'bar-inc' },
    { label: 'Cache hit', cls: 'bar-hit' },
  ]
  return Array.flatMap(items, (item, index) => {
    const xPos = OUTER_PAD_X + index * LEGEND_ITEM_WIDTH
    return [
      `<rect class="${item.cls}" x="${xPos}" y="${topY}" width="${LEGEND_SWATCH}" height="${LEGEND_SWATCH}" rx="${TWO}" />`,
      `<text class="label" x="${xPos + LEGEND_SWATCH + LEGEND_SWATCH_GAP}" y="${topY + LEGEND_SWATCH - 1}">${escapeXml(item.label)}</text>`,
    ]
  })
}

const renderCompilerPanel = (opts: CompilerPanelOptions): { height: number; lines: string[] } => {
  const rowsHeight = opts.targets.length * COMP_ROW_HEIGHT
  const panelHeight = PANEL_PAD_TOP + rowsHeight + PANEL_PAD_BOTTOM + AXIS_LABEL_OFFSET
  const gridTop = opts.topY + PANEL_PAD_TOP
  const gridBottom = gridTop + rowsHeight
  const rawMax = Array.reduce(opts.targets, 0, (acc, target) =>
    Math.max(acc, target.cold_ms, target.incremental_leaf_ms, target.cache_hit_ms),
  )
  const axisMax = computeNiceMax(rawMax)
  const panelWidth = SVG_WIDTH - OUTER_PAD_X * TWO
  const rowLines = Array.flatMap(opts.targets, (target, rowIndex) => {
    const rowY = gridTop + rowIndex * COMP_ROW_HEIGHT
    const bars = [
      { value: target.cold_ms, cls: 'bar-cold' },
      { value: target.incremental_leaf_ms, cls: 'bar-inc' },
      { value: target.cache_hit_ms, cls: 'bar-hit' },
    ]
    const barNodes = Array.flatMap(bars, (bar, barIndex) => {
      const barY = rowY + COMP_BAR_TOP_OFFSET + barIndex * (COMP_BAR_HEIGHT + COMP_BAR_GAP)
      const rawWidth = axisMax > 0 ? (bar.value / axisMax) * BAR_AREA_WIDTH : 0
      const barWidth = Math.max(MIN_BAR_WIDTH, rawWidth).toFixed(DECIMAL_PLACES_ONE)
      return [
        `<rect class="${bar.cls}" x="${BAR_AREA_LEFT}" y="${barY}" width="${barWidth}" height="${COMP_BAR_HEIGHT}" rx="${THREE}" />`,
        `<text class="value" x="${BAR_AREA_LEFT + Number(barWidth) + VALUE_LEFT_GAP}" y="${barY + COMP_VALUE_OFFSET}">${escapeXml(`${formatMs(bar.value)} ms`)}</text>`,
      ]
    })
    const labelClass = target.lang === 'tsukuyomi' ? 'label-bold' : 'label'
    return [
      `<text class="${labelClass}" x="${BAR_AREA_LEFT - LABEL_RIGHT_GAP}" y="${rowY + COMP_LABEL_LINE_ONE}" text-anchor="end">${escapeXml(target.label)}</text>`,
      `<text class="label-sub" x="${BAR_AREA_LEFT - LABEL_RIGHT_GAP}" y="${rowY + COMP_LABEL_LINE_TWO}" text-anchor="end">${escapeXml(`artifact ${target.artifact_kib} KiB`)}</text>`,
      ...barNodes,
    ]
  })
  return {
    height: panelHeight,
    lines: [
      `<rect class="panel" x="${OUTER_PAD_X}" y="${opts.topY}" width="${panelWidth}" height="${panelHeight}" rx="${PANEL_RADIUS}" />`,
      `<text class="panel-title" x="${OUTER_PAD_X + PANEL_TITLE_X_OFFSET}" y="${opts.topY + PANEL_TITLE_Y_OFFSET}">${escapeXml(opts.title)}</text>`,
      ...renderGridLines(gridTop, gridBottom, axisMax),
      ...rowLines,
    ],
  }
}

export const renderCompilerThroughputSvg = (report: BenchmarkReport): string => {
  const legendTop = HEADER_HEIGHT
  const panelStart = legendTop + LEGEND_HEIGHT
  const nativeTargets = report.compiler?.native_vs_native ?? []
  const wasmTargets = report.compiler?.wasm_vs_wasm ?? []
  const panels = [
    { title: 'Native vs Native (12-Package Diamond DAG)', targets: nativeTargets },
    { title: 'Wasm vs Wasm (12-Package Diamond DAG)', targets: wasmTargets },
  ]
  const accumulated = Array.reduce(
    panels,
    { cursorY: panelStart, lines: renderCompilerLegend(legendTop) },
    (state, panel) => {
      const rendered = renderCompilerPanel({ title: panel.title, topY: state.cursorY, targets: panel.targets })
      return {
        cursorY: state.cursorY + rendered.height + PANEL_GAP,
        lines: Array.appendAll(state.lines, rendered.lines),
      }
    },
  )
  const totalHeight = accumulated.cursorY - PANEL_GAP + FOOTER_HEIGHT
  const sha = report.environment.tky_commit.slice(0, SHORT_SHA_LEN)
  return renderSvgDocument({
    title: 'Compiler Throughput — 12-Package DAG (Wall Time, ms)',
    subtitle: `Cold vs 1-leaf incremental vs cache-hit · ${report.environment.cpu} · lower is faster · tky@${sha}`,
    footer: `${buildFooter(report)} · MoonBit ${report.environment.moon.split(' ')[1] ?? report.environment.moon}`,
    height: totalHeight,
    bodyLines: accumulated.lines,
  })
}

export const writeCharts = Effect.fn('bench.writeCharts')(function* (outDir: string, report: BenchmarkReport) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs.makeDirectory(outDir, { recursive: true })
  const files: { name: string; content: string }[] = [
    { name: 'native-runtime.svg', content: renderNativeRuntimeSvg(report) },
    { name: 'wasm-js-runtime.svg', content: renderWasmJsRuntimeSvg(report) },
    { name: 'compiler-throughput.svg', content: renderCompilerThroughputSvg(report) },
  ]
  yield* Effect.forEach(files, (file) =>
    Effect.gen(function* () {
      const targetPath = pathSvc.join(outDir, file.name)
      yield* fs.writeFileString(targetPath, file.content)
      yield* Console.log(`Wrote chart ${targetPath}`)
    }),
  )
  yield* writeExtraCharts(outDir, report)
})
