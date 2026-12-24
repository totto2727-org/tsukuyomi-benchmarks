const tools = new Map([
  ['rg', { cmd: 'bgrep', version: '0.1.9' }],
  ['fd', { cmd: 'bfd', version: '0.1.5' }],
  ['du', { cmd: 'bdu', version: '0.1.3' }],
  ['jq', { cmd: 'bjq', version: '0.1.2' }],
  ['awk', { cmd: 'bawk', version: '0.1.3' }],
])

export const bloodInvocation = (reference: { id: string; args: readonly string[] }) => {
  const tool = tools.get(reference.id)
  if (!tool) return undefined
  return {
    id: tool.cmd,
    label: tool.cmd + ' ' + tool.version,
    cmd: tool.cmd,
    args: [...reference.args],
  }
}
