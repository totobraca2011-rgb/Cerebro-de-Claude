// Pone (o saca, con --quitar) en la configuración de Claude Code los avisos para el bichito.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const file = path.join(os.homedir(), '.claude', 'settings.json')
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'avisar.ps1')
const raw = fs.readFileSync(file, 'utf8')
const settings = JSON.parse(raw.replace(/^\uFEFF/, ''))
fs.writeFileSync(file + '.antes-del-bichito', raw)
const isOurs = group => group.hooks?.some(h => h.args?.some(a => String(a).endsWith('avisar.ps1')))
settings.hooks ??= {}
for (const event of ['UserPromptSubmit', 'Stop', 'SessionEnd']) {
  const groups = (settings.hooks[event] ?? []).filter(g => !isOurs(g))
  if (!process.argv.includes('--quitar')) {
    groups.push({ hooks: [{ type: 'command', command: 'powershell.exe', args: ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], timeout: 15, async: true }] })
  }
  if (groups.length) settings.hooks[event] = groups
  else delete settings.hooks[event]
}
fs.writeFileSync(file, JSON.stringify(settings, null, 2) + '\n')
console.log('Avisos en:', Object.keys(settings.hooks).join(', '))
