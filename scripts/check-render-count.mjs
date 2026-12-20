/**
 * Every record must have a render, and every render must be a real image.
 *
 * This exists because a render pass reported "100 rendered" while only 46 files
 * were on disk: the loop counted iterations, not files, and every verdict passed
 * on the missing cards was fiction. Counting files is the only check that can
 * tell the difference between a card that rendered and a card that was skipped.
 *
 *   node scripts/check-render-count.mjs /downloads/out/all100
 */
import fs from 'node:fs'
import path from 'node:path'

const dir = process.argv[2] ?? '/downloads/out/all100'
const MIN_BYTES = 20_000

const records = Object.keys(JSON.parse(fs.readFileSync('src/data/space-declared.json', 'utf8')))
if (!fs.existsSync(dir)) {
  console.error(`no render directory at ${dir}`)
  process.exit(1)
}
const files = new Set(fs.readdirSync(dir).filter((f) => f.endsWith('.png')).map((f) => f.replace(/^\d+-/, '').replace(/\.png$/, '')))

const missing = records.filter((r) => !files.has(r))
const trivial = []
for (const r of records) {
  if (!files.has(r)) continue
  const hit = fs.readdirSync(dir).find((f) => f.endsWith(`-${r}.png`) || f === `${r}.png`)
  if (!hit) continue
  const size = fs.statSync(path.join(dir, hit)).size
  if (size < MIN_BYTES) trivial.push(`${r} (${size} bytes)`)
}
const extra = [...files].filter((f) => !records.includes(f))

console.log(`records ${records.length}, files ${files.size}, missing ${missing.length}, trivial ${trivial.length}, unmatched files ${extra.length}`)
if (missing.length) console.log('missing:', missing.join(','))
if (trivial.length) console.log('trivial:', trivial.join(','))
if (extra.length) console.log('unmatched:', extra.slice(0, 20).join(','))
process.exit(missing.length || trivial.length ? 1 : 0)
