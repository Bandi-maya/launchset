import fs from 'node:fs'
import path from 'node:path'

const roots = ['src','scripts']
const files = []
function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p) } }
roots.forEach(r => { if (fs.existsSync(r)) walk(r) })
const src = new Map(files.map(f => [f, fs.readFileSync(f, 'utf8')]))

const dataFiles = files.filter(f => f.startsWith('src/data/') && /\.(ts|json)$/.test(f))
const out = []
for (const df of dataFiles) {
  const base = path.basename(df).replace(/\.(ts|tsx|json)$/, '')
  const text = src.get(df)
  let names = []
  if (df.endsWith('.json')) names = ['(default)']
  else names = [...text.matchAll(/export\s+(?:const|function|type|interface|class)\s+([A-Za-z0-9_]+)/g)].map(m => m[1])
  if (!names.length) continue
  for (const name of names) {
    const readFromDisk = []
    if (df.endsWith('.json')) {
      for (const [f, t] of src) {
        if (f === df) continue
        if (new RegExp(`readFileSync\\([^)]*${base}\\.json`).test(t)) readFromDisk.push(f)
      }
    }
    const importers = []
    let usedElsewhere = false
    for (const [f, t] of src) {
      if (f === df) continue
      const importsThisFile = new RegExp(`from\\s+['"][^'"]*${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\.json|\\.ts|\\.tsx)?['"]`).test(t)
      if (!importsThisFile) continue
      importers.push(f)
      if (name === '(default)') { usedElsewhere = true; continue }
      // count occurrences outside the import statement lines
      const body = t.split('\n').filter(l => !/^\s*import\b/.test(l)).join('\n')
      if (new RegExp(`\\b${name}\\b`).test(body)) usedElsewhere = true
    }
    // usage inside the defining file itself
    const selfBody = text.split('\n').filter(l => !/^\s*export\b/.test(l)).join('\n')
    const selfUsed = name !== '(default)' && new RegExp(`\\b${name}\\b`).test(selfBody)
    out.push({ file: df, name, importers: importers.length, readFromDisk, used: usedElsewhere || selfUsed })
  }
}
const diskOnly = out.filter(r => r.importers === 0 && r.readFromDisk.length > 0)
const notImported = out.filter(r => r.importers === 0 && r.readFromDisk.length === 0)
const importedUnused = out.filter(r => r.importers > 0 && !r.used)
const ok = out.filter(r => r.importers > 0 && r.used)
console.log('=== READ FROM DISK BY A SCRIPT, NOT IMPORTED (' + diskOnly.length + ')')
for (const r of diskOnly) console.log(`${r.file} <- ${r.readFromDisk.join(', ')}`)
console.log('=== NOT IMPORTED AND NOT READ ANYWHERE (' + notImported.length + ')')
for (const r of notImported) console.log(`${r.file} :: ${r.name}`)
console.log('=== IMPORTED BUT NEVER READ (' + importedUnused.length + ')')
for (const r of importedUnused) console.log(`${r.file} :: ${r.name} (importers ${r.importers})`)
console.log('=== imported and used: ' + ok.length)
console.log('=== data files with no exports: ' + dataFiles.filter(f => !out.some(o => o.file === f)).map(f => f).join(', '))
