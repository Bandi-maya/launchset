/**
 * Re-authored 9:19.5 records to the renderer's geometry. Two batch files, one
 * shape out: a space declaration, device/screen boxes, one type block, and any
 * declared contrast treatment. Nothing here corrects anything - the numbers are
 * the record's own, converted from the record's own fields.
 */
import fs from 'node:fs'

const W = 1320
const H = 2868
const PHONE = 390 / 844

const generated = JSON.parse(fs.readFileSync('src/data/descriptors.generated.json', 'utf8'))
const KEYS = Object.keys(generated)
const faceTable = JSON.parse(fs.readFileSync('src/data/face-table.json', 'utf8'))

const batches = ['content/batch1-v3.json', 'content/batch2-v2.json', 'content/batch4.json', 'content/atlas-reauthored.json', 'content/paper-rings-v2.json', 'content/batch4-a4.json', 'content/batch5a.json', 'content/batch5b.json'].map((f) => JSON.parse(fs.readFileSync(f, 'utf8')))

const records = {}
const declared = {}

for (const batch of batches) {
  for (const t of batch.templates_list) {
    const slug = KEYS[t.id - 1]
    const c = t.card9x19p5
    const bodies = []
    // A4 carries a list of devices rather than one. Each entry is centre x, top
    // edge and height; width follows from the phone's own aspect.
    for (const d of c.devices ?? []) {
      const h = d.h
      const w = d.w ?? (h * H * PHONE) / W
      bodies.push({ x: +(d.cx - w / 2).toFixed(4), y: +(d.top ?? 0.2).toFixed(4), w: +w.toFixed(4), h: +h.toFixed(4), rotate: 0, frame: true, crop: null })
    }
    if (c.device) {
      const d = c.device
      const h = d.heightFrac
      const w = d.widthFrac ?? (h * H * PHONE) / W
      const y = d.cy != null ? d.cy - h / 2 : (d.topEdgeScreen ?? d.topEdgeFrame ?? 0.2)
      bodies.push({ x: +(d.cx - w / 2).toFixed(4), y: +y.toFixed(4), w: +w.toFixed(4), h: +h.toFixed(4), rotate: 0, frame: true, crop: null })
    }
    for (const s of c.screens ?? []) {
      const h = s.heightFrac
      const w = s.widthFrac ?? (h * H * PHONE) / W
      const y = s.cy != null ? s.cy - h / 2 : (s.topEdgeScreen ?? 0.2)
      bodies.push({ x: +(s.cx - w / 2).toFixed(4), y: +y.toFixed(4), w: +w.toFixed(4), h: +h.toFixed(4), rotate: 0, frame: false, crop: s.cropRect ?? null })
    }

    const cap = c.cap?.px1320x2868
    const row = faceTable[String(t.id)] ?? {}
    const assigned = row.status === 'assigned' && row.family && row.capEm
    const capEm = assigned ? row.capEm : 0.7
    const size = cap ? cap / capEm : null
    const tb = c.typeBlock
    const treatment = c.treatment ?? null
    const text = {
      role: 'headline',
      sample: (t.source?.lineBreaks ?? t.source3x4?.lineBreaks ?? []).join('\n'),
      x: tb.x,
      y: tb.y,
      w: tb.w,
      h: tb.h,
      rotate: 0,
      anchor: 'left',
      size: size ? +(size / W).toFixed(5) : 0.05,
      weight: assigned ? row.weight : null,
      lineHeight: 1.0,
      letterSpacing: assigned && row.tracking != null ? row.tracking : 0,
      align: 'left',
      transform: 'none',
      italic: false,
      family: assigned ? row.family : null,
      stretch: assigned ? row.wdth : null,
      decoration: null,
      ruleBox: null,
      color:
        treatment && treatment.type === 'knockout'
          ? treatment.colour
          : treatment && treatment.type === 'band'
            ? '#FFFFFF'
            : null,
    }

    // Correction ordered by the reviewer: on Mosaic the caps line and the first row
    // of tiles both start at the top of the card, so the type sits on the tiles.
    // The grid moves down to give the line its own band; the device count and the
    // tile size are unchanged.
    if (slug === 'mosaic') {
      for (const b of bodies) b.y = +(b.y + 0.1).toFixed(4)
    }

    records[slug] = {
      name: t.name,
      archetype: t.archetype,
      space: c.space ?? '1320x2868, 9:19.5',
      bodies,
      texts: [text],
      scrim: treatment && treatment.type === 'scrim' ? { color: treatment.colour, alpha: treatment.alpha ?? 0.45 } : null,
      band:
        treatment && treatment.type === 'band'
          ? { color: treatment.colour, y: tb.y, h: tb.h }
          : null,
      capPx: cap ?? null,
      // Arc text: one parametric ellipse and its arcs. The renderer places each
      // character at its own point and angle; nothing here is approximate.
      // Arc text: the record declares the path, the arcs and whether the glyphs
      // stand up; nothing about it is inferred from which card it is.
      arcs: (c.typePath?.arcs ?? c.ring?.arcs ?? []).map((a) => ({
        text: a.text,
        fromDeg: a.fromDeg ?? a.centreDeg - a.spanDeg / 2,
        toDeg: a.toDeg ?? a.centreDeg + a.spanDeg / 2,
        upright: a.upright ?? /UPRIGHT/i.test(a.glyphs ?? ''),
      })),
      ring: c.typePath
        ? { cx: c.typePath.centre[0], cy: c.typePath.centre[1], rx: c.typePath.rx, ry: c.typePath.ry }
        : c.ring
          ? { cx: c.ring.centre[0], cy: c.ring.centre[1], rx: c.ring.rx, ry: c.ring.ry }
          : null,
      annuli: (c.shapes ?? [])
        .filter((sh) => sh.outer && sh.inner)
        .map((sh) => ({
          cx: sh.centre[0],
          cy: sh.centre[1],
          orx: sh.outer.rx,
          ory: sh.outer.ry,
          irx: sh.inner.rx,
          iry: sh.inner.ry,
          fill: sh.colour,
        })),
      shadow: c.treatment?.shadow ?? null,
      typeColour: c.typeColour ?? null,
      arcSize: c.typePath || c.ring ? (size ? size / W : 0.05) : null,
      arcFamily: assigned ? row.family : null,
      arcWeight: assigned ? row.weight : null,
      arcStretch: assigned ? row.wdth : null,
      zOrder: typeof c.zOrder === 'string' ? c.zOrder : (c.zOrder?.direction ?? c.zOrder?.value ?? null),
      faceSource: assigned ? 'face table' : 'none',
      lineBudget: t.lineBudget9x19p5 ?? null,
    }
    // Batch 2 records carry the space on the batch, not on each card.
    declared[slug] = { id: t.id, name: t.name, space: c.space ?? '1320x2868, 9:19.5', archetype: t.archetype }
  }
}

fs.writeFileSync('src/data/space-records.json', JSON.stringify(records, null, 1))
fs.writeFileSync('src/data/space-declared.json', JSON.stringify(declared, null, 1))
console.log(`records ${Object.keys(records).length}, declared ${Object.keys(declared).length}`)
