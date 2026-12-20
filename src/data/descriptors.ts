import type { Descriptor } from '../components/templates/DescriptorSlide'
import GENERATED from './descriptors.generated.json'
import SPACE_BATCH1 from './space-records.json'
import bloomCloth from '../assets/photos/bloom-cloth-crop.webp'
import posterPhoto from '../assets/photos/poster.jpg'
import veilPhoto from '../assets/photos/veil.jpg'
import loomPhoto from '../assets/photos/loom.jpg'

const GROUNDS = import.meta.glob('../assets/photos/grounds/*.jpg', { eager: true, import: 'default' }) as Record<string, string>

/**
 * The descriptor table is generated, not hand-written: `npm run gen:descriptors`
 * builds it from descriptor-records.json (the design records), geometry.json
 * (the 26 measured sets) and kit-geometry.json (templates 27-100, whose covers
 * are not measured yet and are marked provisional in the record).
 *
 * This file only binds the generated data and re-points the photographic grounds
 * at their bundled assets, which a JSON file cannot import.
 */
const ASSETS: Record<string, string> = {
  'bloom-cloth-crop.webp': bloomCloth,
  'poster.jpg': posterPhoto,
  'veil.jpg': veilPhoto,
  'loom.jpg': loomPhoto,
}

export const DESCRIPTORS: Record<string, Descriptor> = GENERATED as unknown as Record<string, Descriptor>

/**
 * Re-authored geometry in the card's own space (9:19.5). A record that arrives
 * here replaces its cover geometry wholesale: the boxes are the record's, not a
 * correction of the old ones, and the old measured device list is cleared so
 * nothing from the 3:4 space can leak back in.
 */
for (const [id, rec] of Object.entries(SPACE_BATCH1 as unknown as Record<string, {
  space: string
  bodies: Array<{ x: number; y: number; w: number; h: number; rotate: number }>
  texts: unknown[]
  face: string
  sizePx: number
  scrim?: { color?: string; alpha?: number } | null
  band?: { color?: string; y: number; h: number } | null
  annuli?: unknown[]
  shadow?: unknown
  typeColour?: unknown
}>)) {
  const d = DESCRIPTORS[id] as unknown as Record<string, unknown> | undefined
  if (!d) continue
  d.space = rec.space
  const cover = (d.cover ?? {}) as Record<string, unknown>
  d.cover = { ...cover, devices: [] }
  const geometry = (d.geometry ?? []) as Array<Record<string, unknown>>
  const first = geometry[0] ?? {}
  const scrim = (rec as { scrim?: { color?: string; alpha?: number } | null }).scrim
  const head = (rec.texts as Array<{ x: number; y: number; w: number; h: number | null }>)[0]
  geometry[0] = {
    ...first,
    bodies: rec.bodies,
    texts: rec.texts,
    scrim: scrim && head ? { x: head.x, y: head.y, w: head.w, h: head.h ?? 0.2, color: scrim.color ?? '#000000', alpha: scrim.alpha ?? 0.45 } : null,
    band: (rec as { band?: { color?: string; y: number; h: number } | null }).band ?? null,
    arcs: (rec as { arcs?: unknown }).arcs ?? null,
    annuli: (rec as { annuli?: unknown }).annuli ?? null,
    shadow: (rec as { shadow?: unknown }).shadow ?? null,
    typeColour: (rec as { typeColour?: unknown }).typeColour ?? null,
    ring: (rec as { ring?: unknown }).ring ?? null,
    arcSize: (rec as { arcSize?: number | null }).arcSize ?? null,
    arcFamily: (rec as { arcFamily?: string | null }).arcFamily ?? null,
    arcWeight: (rec as { arcWeight?: number | null }).arcWeight ?? null,
    arcStretch: (rec as { arcStretch?: number | null }).arcStretch ?? null,
    zOrder: (rec as { zOrder?: string | null }).zOrder ?? null,
  }
  // The scrim is legibility, so it belongs on every slide that sets type over a
  // body, not only on the cover: writing it to geometry[0] left slides 2-5 of a
  // scrim-declaring card drawing type straight over a device with nothing behind
  // it. Each slide's own headline box carries the scrim; a slide with no
  // headline of its own inherits the cover's box.
  if (scrim) {
    const alpha = scrim.alpha ?? 0.45
    const color = scrim.color ?? '#000000'
    for (const g of geometry) {
      const texts = (g.texts ?? []) as Array<{ role?: string; x: number; y: number; w: number; h: number | null }>
      const own = texts.find((t) => t.role === 'headline') ?? head
      if (!own) continue
      ;(g as Record<string, unknown>).scrim = { x: own.x, y: own.y, w: own.w, h: own.h ?? 0.2, color, alpha }
    }
  }
  // A record that declares no bodies has none on any slide. The generated
  // geometry still carries a body from the 3:4 pass on slides 1-5, which is how
  // card 91 drew a phone its record says it does not have.
  if (Array.isArray(rec.bodies) && rec.bodies.length === 0) {
    for (const g of geometry) (g as Record<string, unknown>).bodies = []
  }
  d.geometry = geometry
}

for (const [id, d] of Object.entries(DESCRIPTORS)) {
  ;(d as unknown as { id: string }).id = id
  const surface = d.surface as unknown as { base?: string; photo?: string }
  for (const key of ['base', 'photo'] as const) {
    const value = surface[key]
    if (typeof value === 'string') {
      const file = value.split('/').pop() ?? ''
      if (ASSETS[file]) surface[key] = ASSETS[file]
      else {
        const ground = Object.entries(GROUNDS).find(([path]) => path.endsWith(`/${file}`))
        if (ground) surface[key] = ground[1]
      }
    }
  }
}
