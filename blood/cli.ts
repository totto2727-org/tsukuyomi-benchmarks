const tools = new Map([
  ['rg', { cmd: 'bgrep', version: '0.1.9' }],
  ['fd', { cmd: 'bfd', version: '0.1.5' }],
  ['du', { cmd: 'bdu', version: '0.1.3' }],
  ['jq', { cmd: 'bjq', version: '0.1.2' }],
  ['awk', { cmd: 'bawk', version: '0.1.3' }],
])

export const bloodInvocation = (reference: {
  id: string
  args: string[]
}): { id: string; label: string; cmd: string; args: string[] } | undefined => {
  const tool = tools.get(reference.id)
  return tool
    ? {
        id: tool.cmd,
        label: `${tool.cmd} ${tool.version}`,
        cmd: tool.cmd,
        args: [...reference.args],
      }
    : undefined
}

export const normalizeSmoke = (id: string, out: string): string =>
  id === 'rg' || id === 'fd' ? out.split('\n').toSorted().join('\n') : out
