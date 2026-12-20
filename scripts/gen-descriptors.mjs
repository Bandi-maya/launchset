/**
 * Build the descriptor table from data, not from hand-written code.
 *
 * A template is three inputs and no code:
 *   descriptor-records.json   the design record (arrangement, surface, roles, copy)
 *   geometry.json             the slide geometry extracted from the renderer
 *   cover-measurements.json   the cover measured off its reference picture
 *
 * Adding a template means adding a record; nothing in the renderer changes.
 * The output is verified against the current descriptors by scripts/verify-descriptors.mjs.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const records = JSON.parse(readFileSync('src/data/descriptor-records.json', 'utf8'))
const geometry = JSON.parse(readFileSync('src/data/geometry.json', 'utf8'))
const covers = JSON.parse(readFileSync('src/data/cover-measurements.json', 'utf8'))
const groundSource = readFileSync('src/data/grounds.ts', 'utf8')
const gradeSource = groundSource.split('GROUND_GRADE')[1]?.split('GROUND_REVERTED')[0] ?? ''
const photoFor = (n) => {
  const block = (groundSource.split('GROUND_PHOTO')[1] ?? '').split('GROUND_REVERTED')[0]
  return new RegExp(`'${n}':\\s*'`).test(block)
}

const kit = JSON.parse(readFileSync('src/data/kit-geometry.json', 'utf8'))
const generated = JSON.parse(readFileSync('src/data/generated-records.json', 'utf8'))
// The measured space record is the reference's geometry; where it has a device, the
// descriptor takes that geometry by index. Extra devices on either side are kept and
// reported, never deleted.
const spaceRecords = JSON.parse(readFileSync('src/data/space-records.json', 'utf8'))

/**
 * Templates 27-100: the kit geometry carries five slides of text and device
 * boxes, but no cover has been measured off a picture yet, so the record is
 * marked provisional. It renders; the difference is recorded, not hidden.
 */
const DONORS = Object.keys(records)
function donorFor(arrangement) {
  const same = DONORS.find((id) => records[id].arrangement === arrangement)
  return same ?? DONORS[0]
}
const provisional = {}
for (const rec of generated) {
  const id = String(rec.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const kg = kit[String(rec.n)]
  if (!id || !kg) continue
  const arrangement = rec.arrangements?.[0]?.arrangement ?? 'single'
  provisional[id] = {
    arrangement,
    params: {},
    placements: rec.placements ?? ['A', 'L', 'C', 'B', 'E'],
    perSlide: rec.arrangements?.map((a) => ({ arrangement: a.arrangement, bodies: a.bodies })),
    surface: rec.surface,
    roles: rec.roles,
    headline: '',
    app: rec.name,
    name: rec.name,
    geometry: kg.slides.map((sl) => ({ texts: sl.texts, bodies: sl.bodies ?? [] })),
    measured: false,
    slides: 'kit',
    copyFrom: donorFor(arrangement),
  }
}

const out = {}
for (const [id, rec] of Object.entries(records)) {
  const cover = covers[id]
  out[id] = {
    ...rec,
    geometry: geometry[id] ?? rec.geometry ?? [],
    ...(cover ? { cover } : {}),
  }
}

Object.assign(out, provisional)

// Measured covers replace the provisional geometry for their templates. The
// cover is the only picture, so slides 2-5 are derived from it.
const measured = existsSync('src/data/measured-covers.json')
  ? JSON.parse(readFileSync('src/data/measured-covers.json', 'utf8'))
  : {}
for (const [id, cover] of Object.entries(measured)) {
  const base = out[id] ?? { arrangement: 'single', params: {}, placements: ['A', 'L', 'C', 'B', 'E'], roles: { base: '#FFFFFF', type: '#111111', accent: '#666666', frame: '#111111' }, surface: { kind: 'flat', from: '#FFFFFF' }, app: cover.name }
  const typeBox = cover.type?.[0]
  const texts = typeBox
    ? [{
        role: 'headline', sample: '', x: typeBox[0], y: typeBox[1], w: typeBox[2], h: typeBox[3],
        rotate: cover.rotate ?? 0, anchor: 'left', size: 0.1, weight: 700, lineHeight: 1.05,
        letterSpacing: -0.02, align: cover.align ?? 'left', transform: 'none', italic: false,
        family: null, decoration: null, ruleBox: null,
      }]
    : []
  const bodies = (cover.devices ?? []).map((d) => ({ x: d.x, y: d.y, w: d.w, h: d.h ?? null, rotate: d.rotate ?? 0 }))
  const photo = cover.n && photoFor(String(cover.n))
  const gradeKey = cover.n ? `'${cover.n}': {` : ''
  const gradeBlock = gradeKey ? (gradeSource.split(gradeKey)[1] ?? '').split('},')[0] : ''
  const filter = /filter: '([^']+)'/.exec(gradeBlock)?.[1]
  const overlay = /overlay:\s*\n?\s*'([^']+)'/.exec(gradeBlock)?.[1]
  out[id] = {
    ...base,
    name: cover.name ?? base.name,
    ...(photo ? { surface: { ...base.surface, kind: 'ground', photo: `${cover.n}.jpg`, gradeFilter: filter, gradeOverlay: overlay } } : {}),
    measured: true,
    slides: 'derived',
    cover,
    geometry: [0, 1, 2, 3, 4].map(() => ({ texts, bodies })),
  }
}

const missing = Object.keys(records).filter((id) => !geometry[id] && !records[id].geometry)
const noCover = Object.keys(records).filter((id) => !covers[id])
mergeSpaceBodies(out)
writeFileSync('src/data/descriptors.generated.json', JSON.stringify(out, null, 1))
console.log(`descriptors generated: ${Object.keys(out).length}`)
console.log(`no geometry: ${missing.length ? missing.join(', ') : 'none'}`)
console.log(`no measured cover: ${noCover.length ? noCover.join(', ') : 'none'}`)
console.log(`provisional (kit geometry, cover not measured): ${Object.keys(provisional).length - Object.keys(measured).length}`)
console.log(`measured covers loaded: ${Object.keys(measured).length}`)


function mergeSpaceBodies(out) {
  let took = 0, kept = 0
  for (const [slug, d] of Object.entries(out)) {
    const rec = spaceRecords[slug]
    if (!rec || !Array.isArray(rec.bodies) || !d.geometry) continue
    for (const slide of d.geometry) {
      if (!Array.isArray(slide.bodies)) continue
      rec.bodies.forEach((b, i) => {
        if (i < slide.bodies.length) {
          slide.bodies[i] = { x: b.x, y: b.y, w: b.w, h: b.h, rotate: b.rotate ?? 0 }
          took++
        }
      })
      kept += Math.max(0, slide.bodies.length - rec.bodies.length)
    }
  }
  console.log(`space record merged into descriptors: ${took} bodies taken, ${kept} descriptor-only bodies kept`)
}
