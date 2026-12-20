/**
 * Load a measured cover batch (jsonl) into the record layer.
 *
 * A measured cover carries the picture's own numbers: device boxes with their
 * height and rotation, a type block with its line breaks, and a ground note.
 * Slides 2-5 are stated gaps, so the record is marked `slides: 'derived'` and the
 * renderer extends the cover's arrangement rather than inventing geometry.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const files = process.argv.slice(2)
if (!files.length) {
  console.error('usage: node scripts/load-covers.mjs <batch.jsonl> [...]')
  process.exit(1)
}
const coversPath = 'src/data/measured-covers.json'
const covers = existsSync(coversPath) ? JSON.parse(readFileSync(coversPath, 'utf8')) : {}

const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
let loaded = 0
for (const file of files) {
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue
    const rec = JSON.parse(line)
    const id = slug(rec.name)
    const cover = rec.slides?.find((s) => s.slide === 1)
    if (!id || !cover || cover.status !== 'measured') continue
    const devices = (cover.devices ?? []).map((d) => ({
      x: d.x, y: d.y, w: d.w, h: d.h, rotate: d.rotationDeg ?? 0,
      bleed: !!d.bleed, bleedEdges: d.bleedEdges ?? [], kind: d.type ?? 'phone', note: d.note,
    }))
    const tb = cover.typeBlock
    covers[id] = {
      n: rec.n,
      name: rec.name,
      measured: true,
      source: file.split('/').pop(),
      type: tb ? [[tb.x, tb.y, tb.w, tb.h]] : [],
      lines: tb?.lineBreaks?.length ?? 1,
      lineBreaks: tb?.lineBreaks ?? [],
      treatment: tb?.treatment ?? '',
      rotate: 0,
      align: 'left',
      devices,
      ground: cover.ground ?? null,
      extras: cover.extras ?? [],
      gaps: (rec.slides ?? []).filter((s) => s.status !== 'measured').map((s) => ({ slide: s.slide, reason: s.reason })),
      intent: devices.some((d) => {
        if (!tb) return false
        return d.x < tb.x + tb.w && d.x + d.w > tb.x && d.y < tb.y + tb.h && d.y + d.h > tb.y
      }),
      // A bleed is wherever the reference's own geometry leaves the card: a device
      // cut by an edge, or type that runs past it. Both are by design there.
      bleed:
        devices.some((d) => d.x < -0.005 || d.x + d.w > 1.005) ||
        (tb ? tb.x < -0.005 || tb.x + tb.w > 1.005 || tb.y < -0.005 || tb.y + tb.h > 1.005 : false),
    }
    loaded++
  }
}
writeFileSync(coversPath, JSON.stringify(covers, null, 1))
const withBleed = Object.values(covers).filter((c) => c.bleed).length
console.log(`covers loaded: ${loaded}; total measured covers: ${Object.keys(covers).length}; with a bleeding device: ${withBleed}`)
