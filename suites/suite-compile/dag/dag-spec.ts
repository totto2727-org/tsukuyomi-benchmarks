export const MODULUS_TEXT = '1000000000039'

export const PACKAGES = [
  'p00_base',
  'p01_math',
  'p02_types',
  'p03_codec',
  'p04_graph',
  'p05_filter',
  'p06_fold',
  'p07_rules',
  'p08_plan',
  'p09_eval',
  'p10_report',
  'p11_app',
]

export const DEPS: Record<string, string[]> = {
  p00_base: [],
  p01_math: ['p00_base'],
  p02_types: ['p00_base'],
  p03_codec: ['p01_math', 'p02_types'],
  p04_graph: ['p00_base', 'p01_math', 'p02_types'],
  p05_filter: ['p02_types', 'p03_codec', 'p04_graph'],
  p06_fold: ['p01_math', 'p03_codec', 'p04_graph'],
  p07_rules: ['p02_types', 'p05_filter', 'p06_fold'],
  p08_plan: ['p04_graph', 'p05_filter', 'p06_fold'],
  p09_eval: ['p03_codec', 'p07_rules', 'p08_plan'],
  p10_report: ['p06_fold', 'p07_rules', 'p08_plan', 'p09_eval'],
  p11_app: ['p00_base', 'p01_math', 'p07_rules', 'p09_eval', 'p10_report'],
}

const ALIAS_PREFIX_LENGTH = 3

export const aliasOf = (pkg: string): string => pkg.slice(0, ALIAS_PREFIX_LENGTH)
