/** Prove the generator reproduces today's descriptors from data alone. */
import { readFileSync } from 'node:fs'
const dump = JSON.parse(readFileSync('/tmp/descriptors-dump.json', 'utf8'))
const gen = JSON.parse(readFileSync('src/data/descriptors.generated.json', 'utf8'))
const norm = (o) => JSON.stringify(o, Object.keys(o).sort())
let same = 0
const diffs = []
for (const id of Object.keys(dump)) {
  const a = { ...dump[id], geometry: undefined }
  const b = { ...gen[id], geometry: undefined, cover: undefined }
  delete a.geometry; delete b.geometry; delete b.cover
  if (norm(a) === norm(b)) same++
  else diffs.push(id)
}
const extra = Object.keys(gen).filter((k) => !dump[k])
console.log(`records reproduced from data: ${same} of ${Object.keys(dump).length}`)
console.log(`differences: ${diffs.length ? diffs.join(', ') : 'none'}`)
console.log(`extra templates in data: ${extra.length ? extra.join(', ') : 'none'}`)
console.log(`geometry attached from geometry.json: ${Object.values(gen).filter((d) => d.geometry && d.geometry.length).length}`)
console.log(`measured covers attached: ${Object.values(gen).filter((d) => d.cover).length}`)
