import { Array, Option, Predicate, String } from 'effect'

const commands = new Map([
  ['tfd_walk', 'ultrafind'],
  ['tjq_id_20k', 'ultrajq'],
  ['tjq_filter_20k', 'ultrajq'],
  ['tawk_tsv_50k', 'ultraawk'],
])

export const ultraCliId = (workload: string): string | undefined => commands.get(workload)

export const ultraInvocations = (
  workload: string,
  args: string[],
  dir: string | undefined,
): { id: string; cmd: string; label: string; args: string[] }[] => {
  const id = ultraCliId(workload)
  const corpus = Option.getOrUndefined(Array.last(args))
  if (Predicate.isNullish(dir) || String.isEmpty(dir) || Predicate.isNullish(id) || Predicate.isNullish(corpus)) {
    return []
  }
  return [
    {
      id,
      cmd: `${dir}/${id}`,
      label: `${id} (UltraLang v0.83.0)`,
      args: id === 'ultrafind' ? [corpus, '-name', '*.tky'] : args,
    },
  ]
}

export const eligibleCliEntry = (workload: string, id: string, verified: boolean): boolean =>
  !id.startsWith('ultra') || (verified && id === ultraCliId(workload))
