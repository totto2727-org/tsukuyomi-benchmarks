import { Array, Console, Effect, FileSystem, Path, Predicate } from 'effect'

import type {
  LinuxBeforeAfterReport,
  LinuxCliSuite,
  LinuxCompileRow,
  LinuxCompileRowList,
  LinuxCompileSuite,
  LinuxFiberSuite,
  LinuxHttpSuite,
  LinuxHttpTarget,
  LinuxHttpTargetList,
  LinuxRuntimeTarget,
  LinuxRuntimeTargetList,
} from './schema-linux.ts'

const FIVE = 5
const FOUR = 4
const HALF_ROUND = 2.5
const HUNDRED = 100
const TEN = 10
const TWO = 2
const DEC_1 = 1
const DEC_2 = 2
const MIN_AXIS = 1
const SHORT_SHA_LEN = 8
const THOUSAND = 1000
const CONC_HIGH = 128
const CONC_LOW = 1
const CONC_MAX = 1024
const CONC_MID = 32
const CONC_ULTRA = 512
const BATCH_64 = 64
const FIBER_N_HIGH = 100_000
const WORKERS_2 = 2
const WORKERS_4 = 4

const SVG_WIDTH = 960
const OUTER_PAD_X = 28
const HEADER_HEIGHT = 76
const FOOTER_HEIGHT = 38
const PANEL_GAP = 20
const PANEL_PAD_X = 20
const PANEL_PAD_TOP = 38
const PANEL_PAD_BOTTOM = 16
const PANEL_RADIUS = 10
const BG_RADIUS = 12
const LABEL_COL_WIDTH = 300
const VALUE_COL_WIDTH = 152
const BAR_AREA_LEFT = OUTER_PAD_X + PANEL_PAD_X + LABEL_COL_WIDTH
const BAR_AREA_WIDTH = SVG_WIDTH - OUTER_PAD_X * TWO - PANEL_PAD_X * TWO - LABEL_COL_WIDTH - VALUE_COL_WIDTH
const ROW_HEIGHT = 25
const BAR_HEIGHT = 15
const BAR_RADIUS = 3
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
const LEGEND_HEIGHT = 24
const LEGEND_SWATCH = 10
const LEGEND_GAP = 6
const LEGEND_STEP = 160

const AXIS_STEPS = [1, TWO, HALF_ROUND, FIVE, TEN]
const HTTP_CHART_CONCS = [CONC_LOW, CONC_MID, CONC_HIGH, CONC_ULTRA, CONC_MAX]
const RT_WORKLOADS: [string, string][] = [
  ['w1_pure_cpu', 'w1_pure_cpu'],
  ['w2_adt_memory', 'w2_adt_memory'],
  ['w3_buffer_scan', 'w3_buffer_scan'],
  ['w4_effect_concurrency', 'w4_effect_concurrency'],
]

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

const fmtNum = (val: number): string => (val >= TEN ? val.toFixed(DEC_1) : val.toFixed(DEC_2))

const fmtPctDelta = (beforeVal: number, afterVal: number): string => {
  if (beforeVal <= 0 || afterVal <= 0) {
    return ''
  }
  const ratio = afterVal / beforeVal
  return ratio >= 1 ? `${ratio.toFixed(DEC_2)}x` : `${(beforeVal / afterVal).toFixed(DEC_2)}x faster`
}

const buildStyles = (): string =>
  '<style>:root{--bg:#fff;--panel:#f8fafc;--border:#e2e8f0;--grid:#e2e8f0;--text:#0f172a;--muted:#475569;--subtle:#64748b;--before:#94a3b8;--after:#4f46e5;--after2:#0284c7;--ref:#10b981;--app:#f59e0b;--stdlib:#0284c7;--runtime:#4f46e5}@media(prefers-color-scheme:dark){:root{--bg:#0f172a;--panel:#1e293b;--border:#334155;--grid:#334155;--text:#f1f5f9;--muted:#cbd5e1;--subtle:#94a3b8;--before:#64748b;--after:#818cf8;--after2:#38bdf8;--ref:#34d399;--app:#fbbf24;--stdlib:#38bdf8;--runtime:#818cf8}}.bg{fill:var(--bg);stroke:var(--border);stroke-width:1}.panel{fill:var(--panel);stroke:var(--border);stroke-width:1}.grid{stroke:var(--grid);stroke-width:1;stroke-dasharray:3,3}.axis-line{stroke:var(--border);stroke-width:1}.title{font:700 18px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:var(--text)}.subtitle{font:400 12px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:var(--muted)}.panel-title{font:600 13px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:var(--text)}.label{font:400 11.2px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:var(--muted)}.label-bold{font:600 11.2px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:var(--text)}.value{font:500 10.8px ui-monospace,SFMono-Regular,Menlo,monospace;fill:var(--text)}.tick{font:400 10px ui-monospace,SFMono-Regular,Menlo,monospace;fill:var(--subtle)}.footer{font:400 10.5px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:var(--subtle)}.bar-before{fill:var(--before)}.bar-after{fill:var(--after)}.bar-after2{fill:var(--after2)}.bar-ref{fill:var(--ref)}.bar-app{fill:var(--app)}.bar-stdlib{fill:var(--stdlib)}.bar-runtime{fill:var(--runtime)}</style>'

interface BarRow {
  label: string
  value: number
  valueText: string
  colorClass: string
  bold: boolean
}

interface StackedRow {
  label: string
  appPct: number
  stdlibPct: number
  runtimePct: number
  valueText: string
  bold: boolean
}

interface PanelBlock {
  title: string
  unit: string
  rows?: BarRow[] | undefined
  stackedRows?: StackedRow[] | undefined
}

const renderBarPanel = (panel: PanelBlock, topY: number): { lines: string[]; height: number } => {
  const rows = panel.rows ?? []
  const rowsHeight = rows.length * ROW_HEIGHT
  const panelHeight = PANEL_PAD_TOP + rowsHeight + AXIS_OFFSET + PANEL_PAD_BOTTOM
  const panelWidth = SVG_WIDTH - OUTER_PAD_X * TWO
  const maxVal = Math.max(...Array.map(rows, (row) => row.value), MIN_AXIS)
  const axisMax = computeNiceMax(maxVal)
  const plotTop = topY + PANEL_PAD_TOP
  const plotBottom = plotTop + rowsHeight

  const ticks = Array.flatMap(
    Array.makeBy(GRID_TICKS + 1, (idx) => idx),
    (tick) => {
      const ratio = tick / GRID_TICKS
      const xPos = BAR_AREA_LEFT + ratio * BAR_AREA_WIDTH
      const lbl = tick === 0 ? '0' : `${fmtNum(axisMax * ratio)} ${panel.unit}`
      return [
        `<line class="${tick === 0 ? 'axis-line' : 'grid'}" x1="${xPos.toFixed(DEC_1)}" y1="${plotTop}" x2="${xPos.toFixed(DEC_1)}" y2="${plotBottom}" />`,
        `<text class="tick" x="${xPos.toFixed(DEC_1)}" y="${plotBottom + AXIS_OFFSET}" text-anchor="middle">${escapeXml(lbl)}</text>`,
      ]
    },
  )

  const rowLines = Array.flatMap(rows, (row, idx) => {
    const rowY = plotTop + idx * ROW_HEIGHT
    const barW = Math.max(MIN_BAR_W, (row.value / axisMax) * BAR_AREA_WIDTH)
    return [
      `<text class="${row.bold ? 'label-bold' : 'label'}" x="${BAR_AREA_LEFT - LABEL_RIGHT_GAP}" y="${rowY + TEXT_V_OFFSET}" text-anchor="end">${escapeXml(row.label)}</text>`,
      `<rect class="${row.colorClass}" x="${BAR_AREA_LEFT}" y="${rowY + BAR_V_OFFSET}" width="${barW.toFixed(DEC_1)}" height="${BAR_HEIGHT}" rx="${BAR_RADIUS}" />`,
      `<text class="value" x="${(BAR_AREA_LEFT + barW + VALUE_LEFT_GAP).toFixed(DEC_1)}" y="${rowY + TEXT_V_OFFSET}">${escapeXml(row.valueText)}</text>`,
    ]
  })

  return {
    height: panelHeight,
    lines: [
      `<rect class="panel" x="${OUTER_PAD_X}" y="${topY}" width="${panelWidth}" height="${panelHeight}" rx="${PANEL_RADIUS}" />`,
      `<text class="panel-title" x="${OUTER_PAD_X + PANEL_PAD_X}" y="${topY + PANEL_TITLE_Y_OFFSET}">${escapeXml(panel.title)}</text>`,
      ...ticks,
      ...rowLines,
    ],
  }
}

const renderStackedPanel = (panel: PanelBlock, topY: number): { lines: string[]; height: number } => {
  const rows = panel.stackedRows ?? []
  const rowsHeight = rows.length * ROW_HEIGHT
  const panelHeight = PANEL_PAD_TOP + LEGEND_HEIGHT + rowsHeight + AXIS_OFFSET + PANEL_PAD_BOTTOM
  const panelWidth = SVG_WIDTH - OUTER_PAD_X * TWO
  const legendY = topY + PANEL_PAD_TOP
  const plotTop = legendY + LEGEND_HEIGHT
  const plotBottom = plotTop + rowsHeight

  const legendItems: [string, string][] = [
    ['bar-app', 'App (tools/*)'],
    ['bar-stdlib', 'Stdlib (std/*)'],
    ['bar-runtime', 'Compiler/Runtime (tky_rt + libc)'],
  ]
  const legendLines = Array.flatMap(legendItems, ([cls, text], idx) => {
    const xPos = BAR_AREA_LEFT + idx * LEGEND_STEP
    return [
      `<rect class="${cls}" x="${xPos}" y="${legendY}" width="${LEGEND_SWATCH}" height="${LEGEND_SWATCH}" rx="2" />`,
      `<text class="tick" x="${xPos + LEGEND_SWATCH + LEGEND_GAP}" y="${legendY + LEGEND_SWATCH - 1}">${escapeXml(text)}</text>`,
    ]
  })

  const ticks = Array.flatMap(
    Array.makeBy(GRID_TICKS + 1, (idx) => idx),
    (tick) => {
      const ratio = tick / GRID_TICKS
      const xPos = BAR_AREA_LEFT + ratio * BAR_AREA_WIDTH
      const lbl = `${Math.round(ratio * HUNDRED)}%`
      return [
        `<line class="${tick === 0 ? 'axis-line' : 'grid'}" x1="${xPos.toFixed(DEC_1)}" y1="${plotTop}" x2="${xPos.toFixed(DEC_1)}" y2="${plotBottom}" />`,
        `<text class="tick" x="${xPos.toFixed(DEC_1)}" y="${plotBottom + AXIS_OFFSET}" text-anchor="middle">${escapeXml(lbl)}</text>`,
      ]
    },
  )

  const rowLines = Array.flatMap(rows, (row, idx) => {
    const rowY = plotTop + idx * ROW_HEIGHT
    const appW = (row.appPct / HUNDRED) * BAR_AREA_WIDTH
    const stdW = (row.stdlibPct / HUNDRED) * BAR_AREA_WIDTH
    const rtW = Math.max(0, BAR_AREA_WIDTH - appW - stdW)
    return [
      `<text class="${row.bold ? 'label-bold' : 'label'}" x="${BAR_AREA_LEFT - LABEL_RIGHT_GAP}" y="${rowY + TEXT_V_OFFSET}" text-anchor="end">${escapeXml(row.label)}</text>`,
      `<rect class="bar-app" x="${BAR_AREA_LEFT.toFixed(DEC_1)}" y="${rowY + BAR_V_OFFSET}" width="${appW.toFixed(DEC_1)}" height="${BAR_HEIGHT}" />`,
      `<rect class="bar-stdlib" x="${(BAR_AREA_LEFT + appW).toFixed(DEC_1)}" y="${rowY + BAR_V_OFFSET}" width="${stdW.toFixed(DEC_1)}" height="${BAR_HEIGHT}" />`,
      `<rect class="bar-runtime" x="${(BAR_AREA_LEFT + appW + stdW).toFixed(DEC_1)}" y="${rowY + BAR_V_OFFSET}" width="${rtW.toFixed(DEC_1)}" height="${BAR_HEIGHT}" />`,
      `<text class="value" x="${(BAR_AREA_LEFT + BAR_AREA_WIDTH + VALUE_LEFT_GAP).toFixed(DEC_1)}" y="${rowY + TEXT_V_OFFSET}">${escapeXml(row.valueText)}</text>`,
    ]
  })

  return {
    height: panelHeight,
    lines: [
      `<rect class="panel" x="${OUTER_PAD_X}" y="${topY}" width="${panelWidth}" height="${panelHeight}" rx="${PANEL_RADIUS}" />`,
      `<text class="panel-title" x="${OUTER_PAD_X + PANEL_PAD_X}" y="${topY + PANEL_TITLE_Y_OFFSET}">${escapeXml(panel.title)}</text>`,
      ...legendLines,
      ...ticks,
      ...rowLines,
    ],
  }
}

const renderDoc = (opts: { title: string; subtitle: string; footer: string; panels: PanelBlock[] }): string => {
  const layout = Array.reduce(opts.panels, { yPos: HEADER_HEIGHT, lines: Array.empty<string>() }, (acc, panel) => {
    const rendered = Predicate.isNotNullish(panel.stackedRows)
      ? renderStackedPanel(panel, acc.yPos)
      : renderBarPanel(panel, acc.yPos)
    return {
      yPos: acc.yPos + rendered.height + PANEL_GAP,
      lines: Array.appendAll(acc.lines, rendered.lines),
    }
  })
  const height = layout.yPos - PANEL_GAP + FOOTER_HEIGHT
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_WIDTH}" height="${height}" viewBox="0 0 ${SVG_WIDTH} ${height}" role="img" aria-label="${escapeXml(opts.title)}">`,
    buildStyles(),
    `<rect class="bg" x="0.5" y="0.5" width="${SVG_WIDTH - 1}" height="${height - 1}" rx="${BG_RADIUS}" />`,
    `<text class="title" x="${OUTER_PAD_X}" y="${HEADER_TITLE_Y}">${escapeXml(opts.title)}</text>`,
    `<text class="subtitle" x="${OUTER_PAD_X}" y="${HEADER_SUBTITLE_Y}">${escapeXml(opts.subtitle)}</text>`,
    ...layout.lines,
    `<text class="footer" x="${OUTER_PAD_X}" y="${height - FOOTER_Y_OFFSET}">${escapeXml(opts.footer)}</text>`,
    '</svg>',
    '',
  ].join('\n')
}

const findHttpTarget = (list: LinuxHttpTargetList, id: string): LinuxHttpTarget | undefined =>
  list.find((item) => item.id === id)

const buildHttpPanelRows = (
  targets: [LinuxHttpTarget | undefined, string, string, boolean][],
  proto: 'http1' | 'http2',
): BarRow[] =>
  Array.flatMap(HTTP_CHART_CONCS, (conc) =>
    Array.flatMap(targets, ([target, shortLabel, colorClass, bold]) => {
      const pt = target?.[proto].find((entry) => entry.concurrency === conc)
      if (Predicate.isNullish(pt)) {
        return []
      }
      return [
        {
          label: `c=${conc} · ${shortLabel}`,
          value: pt.req_per_sec,
          valueText: `${Math.round(pt.req_per_sec)} rps (p99 ${pt.p99_ms}ms)`,
          colorClass,
          bold,
        },
      ]
    }),
  )

const renderHttpChart = (http: LinuxHttpSuite, footer: string): string => {
  const srvTargets: [LinuxHttpTarget | undefined, string, string, boolean][] = [
    [findHttpTarget(http.servers, 'before-w8'), 'Before W=8', 'bar-before', false],
    [findHttpTarget(http.servers, 'after-w8-tw2'), 'After FW=8 TW=2', 'bar-after', true],
    [findHttpTarget(http.servers, 'rust-ref'), 'Rust hyper', 'bar-ref', false],
  ]
  const cliTargets: [LinuxHttpTarget | undefined, string, string, boolean][] = [
    [findHttpTarget(http.clients, 'before-w2'), 'Before W=2', 'bar-before', false],
    [findHttpTarget(http.clients, 'after-w2-s8'), 'After FW=2 TW=2 S=8', 'bar-after', true],
    [findHttpTarget(http.clients, 'rust-ref'), 'Rust reqwest', 'bar-ref', false],
  ]
  return renderDoc({
    title: 'Oracle Linux ARM64 — HTTP/1.1 & HTTPS/H2 Before vs After (c = 1..1024)',
    subtitle: '5 iterations + 1 warmup · 127.0.0.1 Keep-Alive · 0% errors · throughput req/s (higher is better)',
    footer,
    panels: [
      { title: 'HTTP/1.1 Server Throughput (req/s)', unit: 'rps', rows: buildHttpPanelRows(srvTargets, 'http1') },
      { title: 'HTTPS/HTTP/2 Server Throughput (req/s)', unit: 'rps', rows: buildHttpPanelRows(srvTargets, 'http2') },
      { title: 'HTTP/1.1 Client Throughput (req/s)', unit: 'rps', rows: buildHttpPanelRows(cliTargets, 'http1') },
      { title: 'HTTPS/HTTP/2 Client Throughput (req/s)', unit: 'rps', rows: buildHttpPanelRows(cliTargets, 'http2') },
    ],
  })
}

const renderFiberChart = (fiber: LinuxFiberSuite, footer: string): string => {
  const churnRows = Array.flatMap([WORKERS_2, 1], (workers) =>
    Array.flatMap(
      [
        ['before', 'Before (no pool)', 'bar-before', false] as const,
        ['after-pool-off', 'After (POOL=0)', 'bar-after2', false] as const,
        ['after-pool-on', 'After (POOL=1)', 'bar-after', true] as const,
      ],
      ([variant, lbl, colorClass, bold]) => {
        const hit = fiber.churn.find(
          (row) =>
            row.variant === variant && row.workers === workers && row.batch === BATCH_64 && row.n === FIBER_N_HIGH,
        )
        if (Predicate.isNullish(hit)) {
          return []
        }
        return [
          {
            label: `W=${workers} b=64 n=100k · ${lbl}`,
            value: hit.fibers_per_sec / THOUSAND,
            valueText: `${fmtNum(hit.fibers_per_sec / THOUSAND)}k/s (${hit.elapsed_ms}ms)`,
            colorClass,
            bold,
          },
        ]
      },
    ),
  )

  const liveRows = Array.flatMap(
    [
      ['before', 'Before (aa3d7904)', 'bar-before', false] as const,
      ['after', 'After (c23ad8b5)', 'bar-after', true] as const,
    ],
    ([variant, lbl, colorClass, bold]) => {
      const hit = fiber.live.find((row) => row.variant === variant && row.n === FIBER_N_HIGH)
      if (Predicate.isNullish(hit)) {
        return []
      }
      return [
        {
          label: `100k live · ${lbl}`,
          value: hit.kib_per_fiber,
          valueText: `${hit.kib_per_fiber} KiB/fiber (${hit.vma_per_fiber} VMA)`,
          colorClass,
          bold,
        },
      ]
    },
  )

  const parRows = Array.flatMap([1, WORKERS_2, WORKERS_4], (workers) =>
    Array.flatMap(
      [['before', 'Before', 'bar-before', false] as const, ['after', 'After', 'bar-after', true] as const],
      ([variant, lbl, colorClass, bold]) => {
        const hit = fiber.parallel_array.find((row) => row.variant === variant && row.workers === workers)
        if (Predicate.isNullish(hit)) {
          return []
        }
        return [
          {
            label: `parallelMap W=${workers} · ${lbl}`,
            value: hit.map_ms,
            valueText: `${hit.map_ms} ms (fill ${hit.fill_ms}ms)`,
            colorClass,
            bold,
          },
        ]
      },
    ),
  )

  return renderDoc({
    title: 'Oracle Linux ARM64 — Fiber Scaling, Stack Pool & Parallel Array',
    subtitle: '5 iterations + 1 warmup · Neoverse-N1 2 vCPU · 4 KiB pages · vm.max_map_count ceiling verified',
    footer,
    panels: [
      { title: '100k Fiber Spawn+Join Churn (k fibers/sec, higher is better)', unit: 'k/s', rows: churnRows },
      {
        title: '100k Concurrent Live Fibers Memory Footprint (KiB/Fiber, lower is better)',
        unit: 'KiB',
        rows: liveRows,
      },
      { title: 'std/array parallelMap (200k elems, ms, lower is better)', unit: 'ms', rows: parRows },
    ],
  })
}

const renderCliChart = (cli: LinuxCliSuite, footer: string): string => {
  const timeRows = Array.flatMap(cli.workloads, (wl) => {
    const before = wl.entries.find((item) => item.id === 'before-rel')
    const after = wl.entries.find((item) => item.id === 'after-rel')
    const ref = wl.entries.find((item) => item.id === wl.ref_id)
    const beforeRow = Predicate.isNotNullish(before)
      ? [
          {
            label: `${wl.tool} Before (${wl.id})`,
            value: before.median_ms,
            valueText: `${fmtNum(before.median_ms)} ms`,
            colorClass: 'bar-before',
            bold: false,
          },
        ]
      : []
    const afterRow = Predicate.isNotNullish(after)
      ? [
          {
            label: `${wl.tool} After (${wl.id})`,
            value: after.median_ms,
            valueText: Predicate.isNotNullish(before)
              ? `${fmtNum(after.median_ms)} ms (${fmtPctDelta(before.median_ms, after.median_ms)})`
              : `${fmtNum(after.median_ms)} ms`,
            colorClass: 'bar-after',
            bold: true,
          },
        ]
      : []
    const refRow = Predicate.isNotNullish(ref)
      ? [
          {
            label: `${ref.label} (ref)`,
            value: ref.median_ms,
            valueText: `${fmtNum(ref.median_ms)} ms`,
            colorClass: 'bar-ref',
            bold: false,
          },
        ]
      : []
    return Array.flatten([beforeRow, afterRow, refRow])
  })

  const stackedRows = Array.flatMap(cli.workloads, (wl) => [
    {
      label: `${wl.id} · Before (n=${wl.profile_before.samples})`,
      appPct: wl.profile_before.app_pct,
      stdlibPct: wl.profile_before.stdlib_pct,
      runtimePct: wl.profile_before.runtime_pct,
      valueText: `${wl.profile_before.app_pct}/${wl.profile_before.stdlib_pct}/${wl.profile_before.runtime_pct}%`,
      bold: false,
    },
    {
      label: `${wl.id} · After (n=${wl.profile_after.samples})`,
      appPct: wl.profile_after.app_pct,
      stdlibPct: wl.profile_after.stdlib_pct,
      runtimePct: wl.profile_after.runtime_pct,
      valueText: `${wl.profile_after.app_pct}/${wl.profile_after.stdlib_pct}/${wl.profile_after.runtime_pct}%`,
      bold: true,
    },
  ])

  return renderDoc({
    title: 'Oracle Linux ARM64 — CLI Tools Before vs After & 3-Layer Profile',
    subtitle: '5 iterations + 1 warmup · 100% output parity verified · SIGPROF + nm exact pNN package attribution',
    footer,
    panels: [
      { title: 'CLI Runtime (median ms, lower is better)', unit: 'ms', rows: timeRows },
      { title: '3-Layer CPU Share (App / Stdlib / Compiler+Runtime, %)', unit: '%', stackedRows },
    ],
  })
}

const findRt = (list: LinuxRuntimeTargetList, id: string): LinuxRuntimeTarget | undefined =>
  list.find((item) => item.id === id)

const findComp = (list: LinuxCompileRowList, id: string): LinuxCompileRow | undefined =>
  list.find((item) => item.id === id)

const makeCompRow = (opts: {
  row: LinuxCompileRow | undefined
  label: string
  colorClass: string
  bold: boolean
}): BarRow[] =>
  Predicate.isNullish(opts.row)
    ? []
    : [
        {
          label: opts.label,
          value: opts.row.cold_ms,
          valueText: `${fmtNum(opts.row.cold_ms)} ms (inc ${fmtNum(opts.row.inc_leaf_ms)})`,
          colorClass: opts.colorClass,
          bold: opts.bold,
        },
      ]

const renderRuntimeCompileChart = (
  runtime: LinuxRuntimeTargetList,
  compile: LinuxCompileSuite,
  footer: string,
): string => {
  const rtRows = Array.flatMap(RT_WORKLOADS, ([key, label]) =>
    Array.flatMap(
      [
        ['before-c', 'Before C11 -O3', 'bar-before', false] as const,
        ['after-c', 'After C11 -O3', 'bar-after', true] as const,
        ['rust-native', 'Rust native', 'bar-ref', false] as const,
        ['before-wasm', 'Before Wasm-JSPI', 'bar-after2', false] as const,
        ['after-wasm', 'After Wasm-JSPI', 'bar-stdlib', true] as const,
      ],
      ([tid, tlbl, colorClass, bold]) => {
        const val = findRt(runtime, tid)?.workloads[key]?.median_ms
        if (Predicate.isNullish(val)) {
          return []
        }
        return [{ label: `${label} · ${tlbl}`, value: val, valueText: `${fmtNum(val)} ms`, colorClass, bold }]
      },
    ),
  )

  const compSpecs: [LinuxCompileRowList, string, string, string][] = [
    [compile.http_app, 'before-http-c-release', 'after-http-c-release', 'http_app C11 --release'],
    [compile.http_app, 'before-http-c-dev', 'after-http-c-dev', 'http_app C11 dev'],
    [compile.http_app, 'before-http-cranelift-dev', 'after-http-cranelift-dev', 'http_app Cranelift dev'],
    [compile.dag65, 'before-dag65-c-release', 'after-dag65-c-release', 'dag65 C11 --release'],
    // Keep the original comparison for reports that also recorded an implicit c-dev build.
    Predicate.isNotNullish(findComp(compile.dag65, 'before-dag65-cranelift-dev')) &&
    Predicate.isNotNullish(findComp(compile.dag65, 'after-dag65-cranelift-dev'))
      ? [compile.dag65, 'before-dag65-cranelift-dev', 'after-dag65-cranelift-dev', 'dag65 Cranelift dev']
      : [compile.dag65, 'before-dag65-c-dev', 'after-dag65-c-dev', 'dag65 C11 dev'],
    [compile.dag65, 'before-dag65-wasm-release', 'after-dag65-wasm-release', 'dag65 Wasm --release'],
  ]
  const compRows = Array.flatMap(compSpecs, ([list, bId, aId, title]) =>
    Array.appendAll(
      makeCompRow({ row: findComp(list, bId), label: `${title} · Before cold`, colorClass: 'bar-before', bold: false }),
      makeCompRow({ row: findComp(list, aId), label: `${title} · After cold`, colorClass: 'bar-after', bold: true }),
    ),
  )

  return renderDoc({
    title: 'Oracle Linux ARM64 — Runtime w1-w4 & Incremental Compile Before vs After',
    subtitle:
      'w1-w4: 5 iters + 1 warmup (0 RC leaks) · Compile: 3 cold / 5 warm iters + 1 warmup (host tky -O2 parity)',
    footer,
    panels: [
      { title: 'Native & Wasm w1-w4 Runtime (median ms, lower is better)', unit: 'ms', rows: rtRows },
      { title: 'Incremental Compile Cold Build (median ms, lower is better)', unit: 'ms', rows: compRows },
    ],
  })
}

export const writeLinuxCharts = Effect.fn('bench.writeLinuxCharts')(function* (
  chartsDir: string,
  report: LinuxBeforeAfterReport,
) {
  const fs = yield* FileSystem.FileSystem
  const pathSvc = yield* Path.Path
  yield* fs.makeDirectory(chartsDir, { recursive: true })
  const bSha = report.meta.before_commit.slice(0, SHORT_SHA_LEN)
  const aSha = report.meta.after_commit.slice(0, SHORT_SHA_LEN)
  const footer = `Oracle Linux ARM64 · ${bSha} -> ${aSha} · ${report.meta.cpu} (${report.meta.cpu_cores} cores) · ${report.meta.timestamp.slice(0, TEN)}`
  const outputs: [string, string][] = [
    ['linux-before-after-http.svg', renderHttpChart(report.http, footer)],
    ['linux-before-after-fiber.svg', renderFiberChart(report.fiber, footer)],
    ['linux-before-after-cli-3layer.svg', renderCliChart(report.cli, footer)],
    ['linux-before-after-runtime-compile.svg', renderRuntimeCompileChart(report.runtime, report.compile, footer)],
  ]
  yield* Effect.forEach(outputs, ([name, svg]) =>
    Effect.gen(function* () {
      const outPath = pathSvc.join(chartsDir, name)
      yield* fs.writeFileString(outPath, svg)
      yield* Console.log(`Wrote chart ${outPath}`)
    }),
  )
})
