import type { ArrangementId, ArrangementParams, PlacementId } from '../../data/axes'
import { placeArrangement, resolvePlacement } from '../../data/axes'
import { ClothGround } from './ClothGround'
import COUNTS from '../../data/device-counts.json'
import TREATMENTS from '../../data/type-treatments.json'
import COVER from '../../data/cover-measurements.json'
import { mountScreen, cropPosition } from '../../lib/sample-screens.js'
import { screenFor } from '../../data/screens'
import { HEADLINES } from '../../data/copy-headlines'
import { HEADLINE_BOXES } from '../../data/headline-boxes'
import { DESCRIPTORS } from '../../data/descriptors'
import SPACE_DECLARED from '../../data/space-declared.json'
import TYPE_FIT from '../../data/type-fit.json'
import CAPTION_PUSH from '../../data/type-caption-push.json'
import FACE_TABLE from '../../data/face-table.json'
import SPACE_RECORDS from '../../data/space-records.json'
import GROUND_SURFACE from '../../data/ground-surface.json'
import { HighlightedText } from '../canvas/HighlightedText'
import type { Highlight } from '../../types'
import { useEffect, useRef } from 'react'

/** Approved geometry for one slide, measured from the signed-off render. */
export interface SlideGeometry {
  /** Font size as a fraction of card width. */
  size: number
  weight: number
  /** Unitless line height. */
  lineHeight: number
  /** Letter spacing in em. */
  letterSpacing: number
  /** Left edge as a fraction of card width. */
  x: number
  /** Top edge as a fraction of card height. */
  y: number
  /** Layout width as a fraction of card width. */
  w: number
  align: 'left' | 'center' | 'right'
  transform: 'none' | 'uppercase' | 'lowercase'
  italic: boolean
  family: string
  /** Degrees, for a rotated lockup (a margin strip, a vertical column). */
  rotate?: number
  /** Which edge x refers to when the type is right-anchored. */
  anchor?: 'left' | 'right'
  /** Device boxes measured from the approved render, in card fractions. */
  bodies?: Array<{ x: number; y: number; w: number; h: number | null; rotate: number }>
  /** Text slots, in the order the approved render draws them. */
  texts?: SlotBox[]
  /** Shapes the type is printed inside, such as a cover's circle mask. */
  shapes?: Array<{ kind: 'circle'; x: number; y: number; w: number; h: number; fill: string }>
}

/** One text slot: a box, its type, and any decoration drawn inside it. */
export interface SlotBox {
  role: string
  sample: string
  x: number
  y: number
  w: number
  h: number | null
  rotate: number
  anchor: 'left' | 'right'
  size: number
  weight: number
  lineHeight: number
  letterSpacing: number
  align: 'left' | 'center' | 'right'
  transform: 'none' | 'uppercase' | 'lowercase'
  italic: boolean
  family: string
  decoration: 'rule' | null
  /** Whether the text wraps inside its box, as the approved render set it. */
  wrap?: boolean
  ruleBox?: { x: number; y: number; w: number; h: number | null; rotate: number; anchor: 'left' | 'right' } | null
}

export interface Descriptor {
  /** Type treatment for this template: how the headline is set. */
  treatment?: 'oversized' | 'serif-italic' | 'stacked-bold'
  arrangement: ArrangementId
  params: ArrangementParams
  /** One placement per slide, five slides in swipe order. */
  placements: PlacementId[]
  /** Arrangement per slide, when the template's rhythm changes its cluster. */
  perSlide?: Array<{ arrangement: ArrangementId; params?: ArrangementParams; bodies?: number }>
  captions?: string[]
  /** Surface: a flat field, a gradient, or a photograph. */
  surface: {
    kind: 'flat' | 'gradient' | 'gradient-v' | 'panel' | 'split-v' | 'vignette' | 'photo' | 'cloth' | 'ground'
    from: string
    /** The second colour: the gradient end, the panel inset, the lower split. */
    to?: string
    photo?: string
    /** A cropped material sample the ground is built on. */
    base?: string
    /** Reference luminance in the type zone and the device zone, 0-255. */
    typeZone?: number
    deviceZone?: number
    /** The grade a photographic ground needs, as a CSS filter and an optional overlay. */
    gradeFilter?: string
    gradeOverlay?: string
  }
  roles: { base: string; type: string; accent: string; frame: string; base2?: string }
  headline: string
  app: string
  /** Framed draws a phone with bezel and shadow; unframed fills the box and is cropped by it. */
  framed?: boolean
  /** Which mock screen the device shows. */
  screen?: 'feed' | 'cards' | 'photo' | 'chart' | 'grid' | 'map' | 'player' | 'donut' | 'reader' | 'list'
  accentFill?: string
  /** One entry per slide, five in swipe order: the approved type geometry. */
  geometry?: SlideGeometry[]
  /**
   * Corrections to the approved render, keyed `slide:slot`. Used where the
   * approved render has a defect: a type colour that vanishes into its own
   * surface, or a caption that repeats the headline.
   */
  overrides?: Array<{
    slide: number
    slot: number
    color?: string
    drop?: boolean
    dy?: number
    dx?: number
    w?: number
    size?: number
    rule?: boolean
    /** Absolute top of the block as a fraction of the card, measured not nudged. */
    top?: number
    /** How many lines the copy is set to, so the rule can sit under the block. */
    lines?: number
    /** Left edge, when the block is moved to a measured box. */
    x?: number
    /** Rotation, when the block is set vertically. */
    rotate?: number
  }>
  /** A device the reference has and the record does not. */
  extraBodies?: Record<number, Array<{ x: number; y: number; w: number; h?: number }>>
  /** Slides whose recorded device boxes are replaced by the reference's. */
  dropBodies?: number[]
}


/** Relative luminance of a #rrggbb colour. */
function lum(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return 0.5
  const n = parseInt(m[1], 16)
  const f = (v: number) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255)
}

/** WCAG contrast ratio between two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const la = lum(a)
  const lb = lum(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Mix two #rrggbb colours, t from 0 to 1. */
function mix(a: string, b: string, t: number): string {
  const p = (h: string) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(h.trim())
    if (!m) return [0, 0, 0]
    const n = parseInt(m[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const [r1, g1, b1] = p(a)
  const [r2, g2, b2] = p(b)
  const c = (x: number, y: number) => Math.round(x + (y - x) * Math.max(0, Math.min(1, t)))
  return `#${[c(r1, r2), c(g1, g2), c(b1, b2)].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

/** The surface colour behind a given height on the card, as fractions. */
function surfaceAt(d: Descriptor, y: number): string {
  const second = d.surface.to ?? d.roles.base
  switch (d.surface.kind) {
    case 'flat':
      return d.roles.base
    case 'gradient':
    case 'gradient-v':
      // A gradient is a colour per height, not a choice of two: sample it.
      return mix(d.surface.from, second, y)
    case 'vignette':
      return Math.abs(y - 0.42) < 0.3 ? second : d.surface.from
    case 'split-v':
      return y < 0.58 ? d.surface.from : second
    case 'panel':
      return y > 0.055 && y < 0.945 ? second : d.surface.from
    default:
      return d.roles.base
  }
}

/**
 * A slot's colour is resolved against what is actually behind it on that slide,
 * so a template whose surface changes across the card cannot hide its own type.
 */
/**
 * The type colour a card can use on a ground it was not drawn for. A chosen
 * background replaces the record's ground, and the record's type was authored
 * against that ground: white type on a cream background is the one-click way to
 * an unreadable card. This keeps the authored colour when it still passes AA and
 * moves to the nearest one that does when it does not.
 */
function typeOnGround(preferred: string, ground: string, pool: string[]): string {
  if (contrast(preferred, ground) >= 4.5) return preferred
  const candidates = [preferred, ...pool, '#FFFFFF', '#111111'].filter(Boolean)
  let best = preferred
  let bestRatio = contrast(preferred, ground)
  for (const c of candidates) {
    const r = contrast(c, ground)
    if (r >= 4.5) return c
    if (r > bestRatio) { best = c; bestRatio = r }
  }
  return best
}

/** The colour a background style actually paints, for measuring type against it. */
function groundColourOf(style: Record<string, string>): string {
  const flat = style.backgroundColor
  if (flat && /^#|rgb/.test(flat)) return flat
  const m = /#([0-9a-f]{3,8})|rgba?\([^)]+\)/i.exec(style.backgroundImage ?? '')
  return m ? m[0] : flat ?? '#FFFFFF'
}

function readableSlotColor(d: Descriptor, y: number, preferred: string): string {
  const bg = surfaceAt(d, y)
  if (contrast(preferred, bg) >= 4.5) return preferred
  const pool = [d.roles.type, d.roles.base2, d.roles.accent, '#FFFFFF', '#111111'].filter(Boolean) as string[]
  for (const c of pool) if (contrast(c, bg) >= 4.5) return c
  return preferred
}

const ALIGN: Record<PlacementId, 'left' | 'center' | 'right'> = { A: 'left', B: 'left', O: 'left', S: 'left', L: 'left', R: 'left', C: 'center', K: 'left', E: 'center' }


/**
 * The descriptor path: a slide drawn from its axes rather than from a family
 * switch. Placement comes from placeArrangement, type position from the letter,
 * surface from the template's own surface.
 */

/**
 * One sample app screen, mounted at the box's own width. The library keeps its
 * 390x844 layout and scales; a box that crops uses the library's cropPosition so
 * the header and hero stay in frame instead of being cut by a centred crop.
 */
function SampleScreen({ id, w, h, crop, cropRect }: { id: string; w: number; h: number; crop?: boolean; cropRect?: { x: number; y: number; w: number; h: number } | null }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // The screen has to fill its box, not sit at the top of it. A measured device
    // box is often taller than 390x844, so mounting by width alone left the lower
    // half of every phone blank. Mount at whichever dimension binds, then centre
    // the overflow, which is what a crop of a phone screenshot looks like.
    const ASPECT = 390 / 844
    const byWidth = w
    void (h * ASPECT)
    // Mount at the box's own width, which is the record's number unmodified.
    // A cropRect is a window of the screenshot, in fractions of it. Mount the
    // screen large enough that the window is exactly the box, then slide the
    // window into place: the box shows that part of the screenshot and nothing
    // else. No crop rect means mount at the box's width, as before.
    const mountW = cropRect && cropRect.w > 0 ? w / cropRect.w : byWidth
    const rendered = mountScreen(el, id, mountW)
    const inner = el.firstElementChild as HTMLElement | null
    if (inner) {
      inner.style.width = `${mountW}px`
      if (cropRect && cropRect.w > 0) {
        const fullH = mountW * (844 / 390)
        inner.style.marginLeft = `${-cropRect.x * mountW}px`
        inner.style.marginTop = `${-cropRect.y * fullH}px`
      } else {
        inner.style.marginLeft = `${-(mountW - w) / 2}px`
        if (crop && rendered > h) {
          const pct = parseFloat(cropPosition(id, { width: mountW, height: h }).split(' ')[1] || '0') / 100
          inner.style.marginTop = `${-(rendered - h) * pct}px`
        }
      }
    }
  }, [id, w, h, crop, cropRect])
  return <div ref={ref} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }} />
}


/**
 * Per-character placement on one parametric ellipse. Not a general path engine:
 * one centre, two radii, an arc from one angle to another, each character turned
 * to the tangent. Characters are spaced by arc length, not by tracking, so a long
 * line and a short line both fill their arc without gaps or overlap.
 */
function placeOnArc(
  arc: { text: string; fromDeg: number; toDeg: number; upright?: boolean },
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  W: number,
  H: number,
) {
  const rad = (d: number) => (d * Math.PI) / 180
  // A bottom arc reads left to right only if the sweep runs the other way: on the
  // lower half of an ellipse, increasing angle moves right to left. The record's
  // from/to is the span; the direction follows the half it sits in.
  const mid = rad((arc.fromDeg + arc.toDeg) / 2)
  const [fromDeg, toDeg] = Math.sin(mid) > 0 ? [arc.toDeg, arc.fromDeg] : [arc.fromDeg, arc.toDeg]
  const point = (t: number) => ({ x: (cx + rx * Math.cos(t)) * W, y: (cy + ry * Math.sin(t)) * H })
  const SAMPLES = 720
  const lengths: number[] = [0]
  let total = 0
  let prev = point(rad(fromDeg))
  for (let i = 1; i <= SAMPLES; i += 1) {
    const t = rad(fromDeg + ((toDeg - fromDeg) * i) / SAMPLES)
    const p = point(t)
    total += Math.hypot(p.x - prev.x, p.y - prev.y)
    lengths.push(total)
    prev = p
  }
  const chars = [...arc.text]
  const step = total / Math.max(1, chars.length)
  const angleAt = (s: number) => {
    // invert the arc-length table to an angle
    let lo = 0
    let hi = SAMPLES
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (lengths[mid] < s) lo = mid + 1
      else hi = mid
    }
    return fromDeg + ((toDeg - fromDeg) * lo) / SAMPLES
  }
  return chars.map((ch, i) => {
    const t = rad(angleAt((i + 0.5) * step))
    const p = point(t)
    // tangent of the parametric ellipse
    let rot = (Math.atan2(ry * Math.cos(t), -rx * Math.sin(t)) * 180) / Math.PI
    // Whether the glyphs stand up is a property of the arc, declared by the record.
    // When the record is silent, the lower half defaults to standing up, because a
    // tangent rotation there hangs the letters upside down.
    const upright = arc.upright ?? Math.sin(t) > 0
    if (upright && Math.sin(t) > 0) rot += 180
    return { ch, x: p.x, y: p.y, rot }
  }).concat([{ ch: '', x: 0, y: 0, rot: 0, _step: step } as unknown as { ch: string; x: number; y: number; rot: number }])
}

export function DescriptorSlide({
  d,
  index,
  W,
  H,
  image,
  headline,
  showAllSlots,
  background,
  highlight,
}: {
  d: Descriptor
  index: number
  W: number
  H: number
  image?: string
  /** Override copy, so a check can push a long headline through the same path. */
  headline?: string
  /** A background the user chose. Absent or null means the record's own ground. */
  background?: Record<string, string> | null
  /** A run of words in the type block, drawn on a bar or a marker stroke. */
  highlight?: Highlight
  /**
   * Draw every slot the template has, including one whose copy repeats another.
   * The measurement baseline needs the whole set; the card itself does not.
   */
  showAllSlots?: boolean
}) {
  const selfId =
    (d as unknown as { id?: string }).id ??
    Object.keys(DESCRIPTORS).find((k) => (DESCRIPTORS as Record<string, unknown>)[k] === d) ??
    ''
  /**
   * A record says which space it was measured in. The card says which space it
   * is. If they disagree, drawing it stretches one into the other silently, so
   * this refuses and names the template instead. Refuses, never converts.
   */
  // The face comes from the face table by template id, never from the record's
  // own pick: one source of truth, and no silent 700 where the table has none.
  const ordinal = Object.keys(DESCRIPTORS).indexOf(selfId) + 1
  const faceRow = (FACE_TABLE as unknown as Record<string, { family?: string | null; status?: string }>)[String(ordinal)]
  if (faceRow && faceRow.status !== 'assigned') {
    // eslint-disable-next-line no-console
    console.warn(`[launchset] ${selfId}: the face table has no assignment (${faceRow.status}). Drawing with the record's size and the default weight, not 700.`)
  }
  const declared = (SPACE_DECLARED as Record<string, { space?: string; name?: string }>)[selfId]?.space
  const cardSpace = `${W}x${H}`
  const declaredCard = declared?.split(',')[0]?.trim()
  if (declaredCard !== cardSpace) {
    // eslint-disable-next-line no-console
    console.error(
      `[launchset] ${selfId || 'unknown record'} (${(SPACE_DECLARED as Record<string, { name?: string }>)[selfId]?.name ?? 'unnamed'}): declared space ${declared ?? 'none'} does not match the card ${cardSpace}. Refusing to draw rather than stretch it.`,
    )
    return (
      <div
        data-space-refused={selfId}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          background: '#14110E',
          color: '#E8C15A',
          fontFamily: 'ui-monospace, monospace',
          fontSize: W * 0.028,
          lineHeight: 1.35,
          textAlign: 'center',
          padding: W * 0.06,
        }}
      >
        <div>
          {selfId || 'record'}
          <br />
          declared space {declared ?? 'none'}
          <br />
          card {cardSpace}
          <br />
          not drawn
        </div>
      </div>
    )
  }
  const copyFrom = (d as unknown as { copyFrom?: string }).copyFrom
  // A provisional record (27-100) has no copy of its own yet; it borrows a donor
  // of the same arrangement, and the record says so rather than shipping a blank.
  // Every slide takes its headline from the copy seam, not just the cover: the
  // seam already holds the engine's line per slide with authored copy winning
  // slide by slide, so a card past the cover is no longer stuck with the
  // record's placeholder sample.
  const engine = HEADLINES[selfId]?.[index]
  // No card borrows another card's copy. A card with no line of its own keeps its own
  // record's sample, and if that is empty it renders empty and says so - a blank is a
  // bug report, another card's line is a lie.
  const donor = undefined
  const text = headline ?? engine ?? donor ?? d.headline
  const slidesMode = (d as unknown as { slides?: 'measured' | 'derived' | 'kit' }).slides ?? 'measured'
  // A derived record has one measured picture: the cover. Its other slides reuse
  // that geometry rather than inventing a second one.
  const g = d.geometry?.[slidesMode === 'derived' ? 0 : index]
  const placement = d.placements[index % d.placements.length]
  const step = d.perSlide?.[index]
  const arrangement = step?.arrangement ?? d.arrangement
  const params = step?.params ?? d.params
  const generated = placeArrangement(arrangement, step?.bodies ?? 1, params)
  // Approved body boxes win over generated ones: the arrangement is the
  // generator for a template with no extraction, not a replacement for one.
  // The tables are the spec where they have a value for this template.
  const tid = (d as unknown as { id?: string }).id
  const want = tid ? (COUNTS as Record<string, number>)[tid] : undefined
  const treatment = tid ? (TREATMENTS as any[]).find((t) => t.template === tid) : undefined
  type CoverMeasure = {
    intent: boolean | null
    bleed?: boolean
    lines: number
    rotate: number
    align: 'left' | 'center'
    type: number[][]
    devices: Array<number[] | { x: number; y: number; w: number; h?: number | null; rotate?: number }>
  }
  // The cover measurement rides on the descriptor when it came from the
  // generator, so a template added as data needs no second lookup.
  const own = (d as unknown as { cover?: CoverMeasure }).cover
  const cm = index === 0 || slidesMode === 'derived' ? (own ?? (COVER as Record<string, CoverMeasure>)[tid ?? '']) : undefined
  // Extra bodies are pre-authoring data too: a declared record lists every device
  // it wants, and an extra body appended from the old tables draws a phantom phone.
  const extra = declaredCard ? [] : (d.extraBodies?.[index] ?? [])
  // A record that declares an empty body list has no device on this card, and
  // the generated arrangement must not put one back. Card 91 is the case: its
  // record is type over a photograph, and it drew a phone from the generator.
  const declaredEmptyBodies = declaredCard && Array.isArray(g?.bodies) && g.bodies.length === 0
  const bodies = declaredEmptyBodies
    ? []
    : g?.bodies?.length
      ? g.bodies.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, rotate: b.rotate }))
      : generated.bodies.map((b) => ({ x: b.x, y: b.y, w: b.w, h: null as number | null, rotate: b.rotate }))
  // A declared record owns its devices outright: the old drop list and the device
  // count table are pre-authoring data and may not shrink, add or remove a body.
  const kept = declaredCard ? bodies : d.dropBodies?.includes(index) ? [] : bodies
  // A count from the table wins when the geometry carries fewer devices - but only
  // for a record that does not declare its own space.
  const counted = !declaredCard && want && kept.length + extra.length < want ? placeArrangement(arrangement, want, params).bodies : []
  // The measured device box carries its own aspect, read off the reference: a
  // phone drawn at a fixed 2.17 was shorter than the box it was measured into.
  // The record's fractions go straight onto the card. No aspect correction: a
  // correction here rescales devices silently and hides a record drawn in the
  // wrong space.
  const measuredBodies = cm?.devices?.length
    ? cm.devices.map((b) =>
        Array.isArray(b)
          ? { x: b[0], y: b[1], w: b[2], h: (b[2] * ((b[3] as number) ?? 2.17) * W) / H, rotate: 0 }
          : { x: b.x, y: b.y, w: b.w, h: b.h ? (b.h * H) / H : (b.w * 2.17 * W) / H, rotate: b.rotate ?? 0 },
      )
    : null
  const allBodies = measuredBodies ?? [
    ...kept,
    ...extra.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h ?? null, rotate: 0 })),
    ...counted.slice(kept.length + extra.length).map((b) => ({ x: b.x, y: b.y, w: b.w, h: null as number | null, rotate: b.rotate })),
  ]
  // Type goes through the resolver, which refuses rather than overlapping.
  const resolved = resolvePlacement(placement, bodies, { margin: 0.035, typeHeight: 0.26 })
  const t = resolved
    ? { x: resolved.x * W, y: resolved.y * H, w: resolved.w * W, align: ALIGN[placement] }
    : null
  const slots = g?.texts ?? []
  const firstHeadline = slots.findIndex((x) => x.role === 'headline')
  /**
   * A mask box prints the type as a hole in the shape rather than on top of it:
   * the shape is filled, the glyphs are cut out, and whatever is behind the shape
   * shows through the letters. The table says which boxes are masks; without it
   * every one of them drew ink over the shape, which is what card 13 looked like.
   */
  const maskBox = (HEADLINE_BOXES as Record<string, Array<{ kind: string; shape?: string } | null>>)[selfId]?.[index] ?? null
  const maskShape = maskBox?.kind === 'mask' ? ((g as unknown as { shapes?: Array<{ kind: string; x: number; y: number; w: number; h?: number; fill: string }> }).shapes?.[0] ?? null) : null
  const maskSlot = maskShape && firstHeadline >= 0 ? slots[firstHeadline] : null
  /**
   * Every slot draws its own text. The first headline slot takes the copy; a
   * second headline fragment is its own slot with its own copy, and is never
   * filled by dividing one string at a space.
   */
  const headlineSlots = slots.filter((x) => x.role === 'headline').length
  // One headline slot takes the copy. A slide that sets its headline in more
  // than one fragment keeps each fragment's own copy: the renderer never
  // divides one string between slots.
  const slotText = (si: number) => (headlineSlots === 1 && si === firstHeadline ? text : slots[si].sample)
  /**
   * The cover is placed from its reference, not from the record: the measured
   * type box and the measured device boxes. Everything else on the cover is
   * dropped, because the record's caption positions are defaults.
   */
  const coverOv = new Map<number, { x?: number; top?: number; w?: number; size?: number; rotate?: number; drop?: boolean; lines?: number; color?: string; rule?: boolean; dy?: number }>()
  /**
   * The measured cover only has a say over a record that predates the card's own
   * space. A record that declares the space is authoritative: letting a 3:4
   * measurement move its type was how a correct block came out at x 0.645.
   */
  if (cm && !declaredCard) {
    const headIdx = slots.map((s2, i2) => ({ s2, i2 })).filter((o) => o.s2.role === 'headline').map((o) => o.i2)
    headIdx.forEach((si, k) => {
      const box = cm.type[Math.min(k, cm.type.length - 1)]
      if (!box || (k > 0 && cm.type.length === 1)) {
        coverOv.set(si, { drop: true })
        return
      }
      const body = slotText(si)
      const lh = slots[si].lineHeight || 1
      // The copy's own breaks decide the line count; the reference's line count
      // is only a fallback for copy that arrives unbroken.
      const lines = Math.max(1, body.includes('\n') ? body.split('\n').length : cm.lines || 1)
      const longest = Math.max(4, ...body.split('\n').map((l) => l.length))
      const byH = (box[3] * H) / (lines * lh) / W
      const byW = (box[2] * 0.96) / (longest * 0.64)
      if (cm.rotate) {
        // A vertical strip: the box width is the strip, the box height is the run.
        const byStrip = (box[2] * 0.92) / 1.25
        const byRun = (box[3] * 0.98) / (longest * 0.64)
        // rotate(-90) runs the block upward from its anchor, rotate(90) runs it
        // down; either way the anchor is the strip's right edge, so the block
        // lands inside the measured box instead of above the card.
        const anchorX = box[0] + box[2]
        const anchorY = cm.rotate < 0 ? box[1] + box[3] : box[1]
        coverOv.set(si, { x: anchorX, top: anchorY, w: box[3], size: Math.min(byStrip, byRun), rotate: cm.rotate, lines })
      } else {
        coverOv.set(si, { x: box[0], top: box[1], w: box[2], size: Math.min(byH, byW), rotate: cm.rotate, lines })
      }
    })
    slots.forEach((s2, si) => {
      if (s2.role !== 'headline') coverOv.set(si, { drop: true })
    })
  }

  const second = d.surface.to ?? d.roles.base
  // A chosen background takes the type with it: the record's ink was authored
  // against the record's ground, so it is re-derived against the new one.
  const groundColour = background ? groundColourOf(background) : null
  const typeColour = groundColour
    ? typeOnGround(d.roles.type, groundColour, [d.roles.base2, d.roles.accent].filter(Boolean) as string[])
    : d.roles.type
  const surface =
    d.surface.kind === 'gradient'
      ? `radial-gradient(ellipse at 50% 42%, ${d.surface.from} 0%, ${second} 72%)`
      : d.surface.kind === 'gradient-v'
        ? `linear-gradient(180deg, ${d.surface.from} 0%, ${second} 100%)`
        : d.surface.kind === 'vignette'
          ? `radial-gradient(ellipse at 50% 42%, ${second} 0%, ${d.surface.from} 72%)`
          : d.roles.base

  return (
    <div
      data-intent={cm ? String(cm.intent) : undefined}
      data-copy={index === 0 && !headline && HEADLINES[(d as unknown as { id?: string }).id ?? '']?.[0] ? 'engine' : undefined}
      // The bleed is the shop window's: the cover may run off the card, the four
      // slides behind it sit inside the frame like every other card's.
      data-bleed={cm?.bleed && index === 0 ? 'true' : undefined}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        // One writer at a time: a chosen background replaces the record's ground
        // outright, and removing it restores the record's ground untouched. Every
        // painter below - cloth, panel, split, the photograph, the measured
        // surface - is skipped when a background is set, because otherwise the
        // card repaints its own ground on top of the chosen one and the panel
        // looks like it does nothing.
        ...(background ? background : { background: surface }),
      }}
    >
      {!background && d.surface.kind === 'cloth' ? (
        <ClothGround W={W} H={H} tint={d.surface.from} base={d.surface.base} typeZone={d.surface.typeZone} deviceZone={d.surface.deviceZone} />
      ) : null}
      {!background && d.surface.kind === 'panel' ? (
        <div
          style={{
            position: 'absolute',
            left: W * 0.06,
            top: H * 0.055,
            width: W * 0.88,
            height: H - H * 0.11,
            borderRadius: W * 0.05,
            background: second,
          }}
        />
      ) : null}
      {!background && d.surface.kind === 'split-v' ? (
        <>
          <div style={{ position: 'absolute', inset: 0, background: d.surface.from, clipPath: 'inset(0 0 42% 0)' }} />
          <div style={{ position: 'absolute', inset: 0, background: second, clipPath: 'inset(58% 0 0 0)' }} />
        </>
      ) : null}
      {!background && d.surface.kind === 'ground' && d.surface.photo ? (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${d.surface.photo})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: d.surface.gradeFilter ?? 'saturate(0.96) contrast(1.04)',
            }}
          />
          {d.surface.gradeOverlay ? (
            <div style={{ position: 'absolute', inset: 0, background: d.surface.gradeOverlay, mixBlendMode: 'multiply' }} />
          ) : null}
          {/* The photographs carry no light of their own, so the card supplies the
              direction: a soft top-left lift and a lower-right fall-off. */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(120% 90% at 30% 18%, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.16) 100%)',
            }}
          />
        </>
      ) : null}
      {!background && d.surface.kind === 'photo' && d.surface.photo ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${d.surface.photo})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'grayscale(1) contrast(1.08) brightness(0.9)',
            mixBlendMode: 'luminosity',
          }}
        />
      ) : null}
      {/* A measured surface: the ground's own gradient and vignette, nothing else.
          Only the templates in the table carry one; every other card keeps its fill. */}
      {!background && (GROUND_SURFACE as Record<string, { dir: string; from: string; to: string; vignette: number } | undefined>)[selfId] ? (
        (() => {
          const gs = (GROUND_SURFACE as Record<string, { dir: string; from: string; to: string; vignette: number }>)[selfId]
          return (
            <>
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${gs.dir}, ${gs.from}, ${gs.to})` }} />
              {gs.vignette > 0.05 ? (
                <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,${Math.min(0.55, gs.vignette).toFixed(3)}) 100%)` }} />
              ) : null}
            </>
          )
        })()
      ) : null}
      {allBodies.map((b, i) => {
        const bb = b as { x: number; y: number; w: number; h: number | null; rotate: number; frame?: boolean; crop?: { x: number; y: number; w: number; h: number } | null }
        const frameless = bb.frame === false || d.framed === false
        return (
        <div
          key={i}
          data-device={frameless ? 'false' : 'true'}
          style={{
            position: 'absolute',
            left: b.x * W,
            top: b.y * H,
            width: b.w * W,
            height: b.h ? b.h * H : b.w * W * 2.17,
            transform: b.rotate ? `rotate(${b.rotate}deg)` : undefined,
            borderRadius: frameless ? 0 : W * 0.05,
            overflow: 'hidden',
            border: frameless ? undefined : `${Math.max(2, W * 0.017)}px solid ${d.roles.frame}`,
            boxShadow:
              frameless
                ? 'none'
                : d.surface.kind === 'cloth' || d.surface.kind === 'photo'
                  ? `0 ${W * 0.05}px ${W * 0.12}px rgba(0,0,0,0.42), 0 ${W * 0.012}px ${W * 0.03}px rgba(0,0,0,0.3)`
                  : `0 ${W * 0.03}px ${W * 0.08}px rgba(0,0,0,0.3)`,
            background: '#fff',
            // The type paints last by default; a record may declare that its device
            // sits in front instead. No card is named here.
            zIndex: (g as unknown as { zOrder?: string } | undefined)?.zOrder === 'device-over-type' ? 13 : 3,
          }}
        >
          {image ? (
            <img src={image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : screenFor(tid ?? '', index, i) ? (
            <SampleScreen
              id={screenFor(tid ?? '', index, i) as string}
              w={b.w * W}
              h={b.h ? b.h * H : b.w * W * 2.17}
              crop={d.framed === false}
              cropRect={bb.crop ?? null}
            />
          ) : null}
        </div>
        )
      })}
      {!maskSlot && g?.shapes?.map((sh, i) => (
        <div
          key={`sh${i}`}
          data-shape={sh.kind}
          style={{
            position: 'absolute',
            left: sh.x * W,
            top: sh.y * H,
            width: sh.w * W,
            height: (sh.h ?? sh.w) * H,
            borderRadius: sh.kind === 'circle' ? '50%' : 0,
            background: sh.fill,
            zIndex: 4,
          }}
        />
      ))}
      {maskSlot && maskShape
        ? (() => {
          // The type is a hole in the shape, so the shape is filled and the glyphs
          // are cut out of it with an SVG mask; whatever sits behind the shape -
          // the ground, a device - shows through the letters. mix-blend-mode
          // cannot do this: destination-out is a canvas operator, not a blend
          // mode, and this browser rejects it outright.
          const lines = text.split('\n')
          // The mask box is the shape: the type fills it rather than sitting in the
          // record's text slot, because the box exists to be filled edge to edge.
          const mb = (maskBox as unknown as { box: [number, number, number, number] }).box
          const bx = mb[0] * W
          const by = mb[1] * H
          const bw = mb[2] * W
          const bh = mb[3] * H
          const lh = maskSlot.lineHeight || 1
          const longest = Math.max(...lines.map((l) => l.length), 1)
          const byHeight = bh / (lines.length * lh) * 0.96
          const byWidth = bw / (longest * 0.5)
          const size = Math.min(byHeight, byWidth)
          const x = bx + bw / 2
          const y0 = by + (bh - lines.length * size * lh) / 2 + size * 0.78
          const mid = `mask-${selfId}-${index}`
          const shapeIsCircle = maskShape.kind === 'circle'
          return (
            <svg
              data-mask-box="true"
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              style={{ position: 'absolute', left: 0, top: 0, zIndex: 4 }}
            >
              <defs>
                <mask id={mid} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
                  {shapeIsCircle ? (
                    <ellipse
                      cx={(maskShape.x + maskShape.w / 2) * W}
                      cy={(maskShape.y + (maskShape.h ?? maskShape.w) / 2) * H}
                      rx={(maskShape.w * W) / 2}
                      ry={((maskShape.h ?? maskShape.w) * H) / 2}
                      fill="#ffffff"
                    />
                  ) : (
                    <rect
                      x={maskShape.x * W}
                      y={maskShape.y * H}
                      width={maskShape.w * W}
                      height={(maskShape.h ?? maskShape.w) * H}
                      fill="#ffffff"
                    />
                  )}
                  <text
                    fill="#000000"
                    fontFamily={maskSlot.family ?? undefined}
                    fontWeight={(maskSlot as unknown as { weight?: number | null }).weight ?? 900}
                    fontSize={size}
                    letterSpacing={`${maskSlot.letterSpacing}em`}
                    textAnchor="middle"
                  >
                    {lines.map((line, li) => (
                      <tspan key={li} x={x} y={y0 + li * size * lh}>
                        {(maskSlot.transform === 'uppercase' ? line.toUpperCase() : maskSlot.transform === 'lowercase' ? line.toLowerCase() : line)}
                      </tspan>
                    ))}
                  </text>
                </mask>
              </defs>
              {shapeIsCircle ? (
                <ellipse
                  cx={(maskShape.x + maskShape.w / 2) * W}
                  cy={(maskShape.y + (maskShape.h ?? maskShape.w) / 2) * H}
                  rx={(maskShape.w * W) / 2}
                  ry={((maskShape.h ?? maskShape.w) * H) / 2}
                  fill={maskShape.fill}
                  mask={`url(#${mid})`}
                />
              ) : (
                <rect
                  x={maskShape.x * W}
                  y={maskShape.y * H}
                  width={maskShape.w * W}
                  height={(maskShape.h ?? maskShape.w) * H}
                  fill={maskShape.fill}
                  mask={`url(#${mid})`}
                />
              )}
            </svg>
          )
        })()
        : null}
      {(g as unknown as {
        arcs?: Array<{ text: string; fromDeg: number; toDeg: number }> | null
        ring?: { cx: number; cy: number; rx: number; ry: number } | null
        arcSize?: number
        arcColor?: string
        arcFamily?: string
        arcWeight?: number
        arcStretch?: number
      })?.arcs?.length
        ? (() => {
            const gg = g as unknown as {
              arcs: Array<{ text: string; fromDeg: number; toDeg: number }>
              ring: { cx: number; cy: number; rx: number; ry: number }
              arcSize: number
              arcColor?: string
              arcFamily?: string
              arcWeight?: number
              arcStretch?: number
            }
            return (
              <div data-arc="true" style={{ position: 'absolute', inset: 0, zIndex: 12 }}>
                {gg.arcs.map((arc, ai) =>
                  placeOnArc(arc, gg.ring.cx, gg.ring.cy, gg.ring.rx, gg.ring.ry, W, H).map((c, ci) => (
                    <span
                      key={`${ai}-${ci}`}
                      style={{
                        position: 'absolute',
                        left: c.x,
                        top: c.y,
                        transform: `translate(-50%, -50%) rotate(${c.rot}deg)`,
                        fontSize: gg.arcSize * W,
                        color:
                          gg.arcColor ??
                          (g as unknown as { typeColour?: string | null }).typeColour ??
                          readableSlotColor(d, gg.ring.cy, d.roles.type),
                        fontFamily: gg.arcFamily ?? undefined,
                        fontWeight: gg.arcWeight ?? undefined,
                        fontStretch: gg.arcStretch ? `${gg.arcStretch}%` : undefined,
                        lineHeight: 1,
                        whiteSpace: 'pre',
                        textShadow: (g as unknown as { shadow?: { offsetPx: [number, number]; colour: string; blurPx: number } | null }).shadow
                          ? (() => {
                              const sh = (g as unknown as { shadow: { offsetPx: [number, number]; colour: string; blurPx: number } }).shadow
                              return `${sh.offsetPx[0]}px ${sh.offsetPx[1]}px ${sh.blurPx}px ${sh.colour}`
                            })()
                          : undefined,
                      }}
                    >
                      {c.ch}
                    </span>
                  )),
                )}
              </div>
            )
          })()
        : null}
      {((g as unknown as { annuli?: Array<{ cx: number; cy: number; orx: number; ory: number; irx: number; iry: number; fill: string }> | null })?.annuli ?? []).map(
        (an, ai) => (
          <svg
            key={`ann${ai}`}
            data-annulus="true"
            width={W}
            height={H}
            style={{ position: 'absolute', left: 0, top: 0, zIndex: 2 }}
            viewBox={`0 0 ${W} ${H}`}
          >
            {/* One path, two ellipses, even-odd fill: a real annulus, not a border. */}
            <path
              fillRule="evenodd"
              fill={an.fill}
              d={[
                // Outer ellipse, then the inner one in the opposite direction. With
                // even-odd the band is filled and the hole is not; drawn the same way
                // round, the hole fills instead and the ring becomes a disc.
                `M ${an.cx * W - an.orx * W} ${an.cy * H}`,
                `A ${an.orx * W} ${an.ory * H} 0 1 0 ${an.cx * W + an.orx * W} ${an.cy * H}`,
                `A ${an.orx * W} ${an.ory * H} 0 1 0 ${an.cx * W - an.orx * W} ${an.cy * H}`,
                'Z',
                `M ${an.cx * W - an.irx * W} ${an.cy * H}`,
                `A ${an.irx * W} ${an.iry * H} 0 1 1 ${an.cx * W + an.irx * W} ${an.cy * H}`,
                `A ${an.irx * W} ${an.iry * H} 0 1 1 ${an.cx * W - an.irx * W} ${an.cy * H}`,
                'Z',
              ].join(' ')}
            />
          </svg>
        ),
      )}
      {(g as unknown as { band?: { color?: string; y: number; h: number } | null })?.band
        ? (() => {
            const bd = (g as unknown as { band: { color?: string; y: number; h: number } }).band
            return (
              <div
                data-band="true"
                style={{ position: 'absolute', left: 0, top: bd.y * H, width: W, height: bd.h * H, background: bd.color ?? '#000000', zIndex: 3 }}
              />
            )
          })()
        : null}
      {(g as unknown as { scrim?: { x: number; y: number; w: number; h: number; color: string; alpha: number } | null })?.scrim
        ? (() => {
            const sc = (g as unknown as { scrim: { x: number; y: number; w: number; h: number; color: string; alpha: number } }).scrim
            // The records name the scrim's colour in prose where a value would
            // go: "card ground" means the card's own ground, which is a dim of
            // the ground rather than a black box. Resolve the reading instead of
            // rewriting the record.
            const groundTone = (d.surface as unknown as { base?: string; from?: string } | undefined)
            const scrimColour =
              sc.color === 'card ground'
                ? (groundTone?.base ?? groundTone?.from ?? '#000000')
                : sc.color
            return (
              <div
                data-scrim="true"
                style={{
                  position: 'absolute',
                  left: sc.x * W,
                  top: sc.y * H,
                  width: sc.w * W,
                  height: sc.h * H,
                  background: scrimColour,
                  opacity: sc.alpha,
                  zIndex: 3,
                }}
              />
            )
          })()
        : null}
      {g?.texts?.length && !(g as unknown as { arcs?: unknown[] | null }).arcs?.length ? (
        <>
          {slots.map((slot, si) => {
            // A record that declares its space is authoritative: neither the measured
            // 3:4 cover nor the old hand-written override layer may move or resize it.
            const ov = declaredCard
              ? undefined
              : (coverOv.get(si) ?? d.overrides?.find((o) => o.slide === index && o.slot === si))
            if (ov?.drop && !showAllSlots) return null
            // A record that declares a contrast treatment says the colour outright;
            // otherwise the slot is resolved against what is behind it.
            const explicit = (slot as unknown as { color?: string | null }).color
            const slotColor = explicit
              ? explicit
              : ov?.color
                ? (d.roles as Record<string, string>)[ov.color] ?? ov.color
                : readableSlotColor(d, (slot.y + (slot.h ?? 0.1) / 2) / 1, d.roles.type)
            // Say out loud what the record asked for and what is drawn, so a record
            // that asks for more than its block can hold is visible in the console
            // instead of being inferred from pixels.
            // The fit rule, per slide: the cap the copy can actually hold in this
            // block, measured off the rendered string. A slide the rule could not
            // measure keeps the record's own size.
            // The fit row is the headline's, not the slide's: applying its size to
            // every slot drew each caption at the headline's size, which reads as a
            // second headline.
            const fitRow = slot.role === 'headline'
              ? (TYPE_FIT as Record<string, { px: number; w: number; x: number }>)[`${selfId}:${index + 1}`]
              : undefined
            const sizeFrac = fitRow ? fitRow.px / W : slot.size
            // The fitted size and the block that holds it are written together, so
            // neither can drift: the box is the width the size actually uses.
            const fitBox = fitRow ? { x: fitRow.x, w: fitRow.w, h: (fitRow as { h?: number }).h } : null
            const requestedPx = slot.size * W
            // The written fit is the spec for size, including on a cover where an override
            // also carries a size: one place decides, everywhere else reads.
            const reportedSize = (fitRow ? sizeFrac : (ov?.size ?? sizeFrac)) * W
            if (slot.role === 'headline') {
              // eslint-disable-next-line no-console
              console.info(
                `[launchset] ${selfId} slide ${index}: headline requested ${requestedPx.toFixed(1)}px, drawn ${reportedSize.toFixed(1)}px, factor ${(reportedSize / requestedPx).toFixed(3)}`,
              )
            }
            const body = slotText(si)
            // The mask box already printed this text as a hole in the shape.
            if (maskSlot && si === firstHeadline) return null
            // An empty slot draws nothing: a zero-height box is not a slot.
            if (!body.trim()) return null
            // A caption that repeats the headline is a copy defect, not a
            // composition: the slot exists but has nothing of its own to say.
            if (!showAllSlots && si !== firstHeadline && body.trim() === text.trim()) return null
            return (
            <div key={si}>
              {(slot.decoration === 'rule' && slot.ruleBox) || ov?.rule ? (
                <div
                  style={{
                    position: 'absolute',
                    left: (ov?.ruleBox?.x ?? slot.ruleBox?.x ?? 0) * W,
                    top: (ov?.ruleBox?.y ?? slot.ruleBox?.y ?? 0) * H,
                    width: (ov?.ruleBox?.w ?? slot.ruleBox?.w ?? 0.1) * W,
                    height: Math.max(1, ((ov?.ruleBox?.h ?? slot.ruleBox?.h) ?? 0.004) * H),
                    background: d.roles.accent,
                    opacity: 0.85,
                    zIndex: 5,
                  }}
                />
              ) : null}
              <div
                data-text={slot.role}
                data-placement={placement}
                style={{
                  position: 'absolute',
                  left: slot.anchor === 'right' && !ov ? undefined : (fitBox ? fitBox.x : (ov?.x ?? slot.x)) * W,
                  right: slot.anchor === 'right' ? slot.x * W : undefined,
                  top: ((slot.role === 'caption'
                    ? ((CAPTION_PUSH as Record<string, number>)[`${selfId}:${index + 1}`] ?? (ov?.top ?? slot.y + (ov?.dy ?? 0)))
                    : (ov?.top ?? slot.y + (ov?.dy ?? 0)))) * H,
                  width: (fitBox ? fitBox.w : (ov?.w ?? slot.w)) * W,
                  ...(fitBox?.h ? { height: fitBox.h * H } : null),
                  // The record's headline anchor is the spec for how the line sits;
                  // the placement letter only decides where the block goes.
                  textAlign:
                    slot.role === 'headline'
                      ? (((SPACE_RECORDS as unknown as Record<string, { texts?: Array<{ role: string; anchor?: string }> }>)[selfId]
                          ?.texts?.find((x) => x.role === 'headline')?.anchor as 'left' | 'right' | undefined) ?? slot.align)
                      : slot.align,
                  color: slotColor,
                  // The measured face wins. face-table.json assigns a family per
                  // template and it was never reaching the page, so the set drew
                  // in whatever family the geometry happened to carry.
                  fontFamily: treatment
                    ? treatment.face.includes('serif')
                      ? '"Playfair Display", Georgia, serif'
                      : treatment.face.includes('mono')
                        ? '"JetBrains Mono", ui-monospace, monospace'
                        : (faceRow?.family ?? slot.family)
                    : (faceRow?.family ?? slot.family),
                  textTransform: treatment ? (treatment.case === 'UPPER' ? 'uppercase' : treatment.case === 'lower' ? 'lowercase' : 'none') : slot.transform,
                  fontStyle: treatment && treatment.face.includes('italic') ? 'italic' : slot.italic ? 'italic' : 'normal',
                  fontWeight: treatment
                    ? treatment.face.includes('bold') || treatment.face.includes('heavy')
                      ? 800
                      : 600
                    : (slot as unknown as { weight?: number | null }).weight ?? 400,
                  fontStretch: (slot as unknown as { stretch?: number | null }).stretch
                    ? `${(slot as unknown as { stretch: number }).stretch}%`
                    : undefined,
                  letterSpacing: `${slot.letterSpacing}em`,
                  fontSize: Math.min(
                    reportedSize,
                    // The size must fit the box's width as well as its height: a word
                    // wider than its box runs off the card and reads as a broken
                    // layout. 0.56 of the size per character is the width this face
                    // averages, and 0.94 leaves the box its own margin.
                    (slot.w * W * 0.94) /
                      Math.max(4, (body || '')
                        .split(/\s+/)
                        .reduce((a, b) => (b.length > a.length ? b : a), '').length * 0.56),
                  ),
                  lineHeight: slot.lineHeight,
                  transform: (ov?.rotate ?? slot.rotate) ? `rotate(${ov?.rotate ?? slot.rotate}deg)` : undefined,
                  transformOrigin: (ov?.rotate ?? slot.rotate) ? 'left top' : slot.anchor === 'right' ? 'top right' : 'top left',
                  whiteSpace: slot.wrap === false ? 'nowrap' : 'pre-line',
                  // Type is the last thing painted: a device or a scrim must never sit
                  // over it, whatever order the elements were created in.
                  zIndex: 12,
                }}
              >
                <HighlightedText
                  text={body}
                  highlight={highlight}
                  ground={{ ink: slotColor, accent: d.roles.accent, bg: d.roles.base }}
                />
                {ov?.rule ? (
                  <div
                    data-rule="true"
                    style={{
                      marginTop: (ov.size ?? slot.size) * W * 0.22,
                      width: 0.34 * W,
                      height: Math.max(1.5, W * 0.0016),
                      background: typeColour,
                      opacity: 0.9,
                    }}
                  />
                ) : null}
              </div>
            </div>
            )
          })}
        </>
      ) : t && !(g as unknown as { arcs?: unknown[] | null }).arcs?.length ? (
      <div
        data-text="headline"
        data-placement={placement}
        style={{
          position: 'absolute',
          left: t.x,
          top: t.y,
          width: t.w,
          textAlign: t.align,
          color: typeColour,
          fontFamily:
            d.treatment === 'serif-italic'
              ? '"Playfair Display", Georgia, serif'
              : d.treatment === 'oversized'
                ? '"Space Grotesk", system-ui, sans-serif'
                : '"Geist", system-ui, sans-serif',
          fontWeight: d.treatment === 'oversized' ? 700 : d.treatment === 'stacked-bold' ? 800 : 500,
          fontStyle: d.treatment === 'serif-italic' ? 'italic' : 'normal',
          textTransform: d.treatment === 'oversized' ? 'uppercase' : 'none',
          letterSpacing: d.treatment === 'oversized' ? '-0.045em' : d.treatment === 'stacked-bold' ? '-0.04em' : '-0.02em',
          fontSize: Math.min(
            W * (d.treatment === 'oversized' ? 0.135 : d.treatment === 'stacked-bold' ? 0.115 : 0.085),
            // fit the longest word inside the resolved box, never overflow it
            (t.w * 0.94) / Math.max(4, (d.headline.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '').length) * 0.56),
          ),
          lineHeight: d.treatment === 'oversized' ? 0.9 : 1.12,
          zIndex: 6,
        }}
      >
        <HighlightedText
          text={text}
          highlight={highlight}
          ground={{ ink: typeColour, accent: d.roles.accent, bg: groundColour ?? d.roles.base }}
        />
      </div>
      ) : (g as unknown as { arcs?: unknown[] | null }).arcs?.length ? null : (
        // A refusal is a fact about the record, not something a customer should
        // ever read off a screenshot: it stays on the DOM as an attribute and in
        // the console, and the card draws nothing where the type would have gone.
        <div data-placement-refused="true" data-refused-reason={`placement ${placement} refused: no clear box`} style={{ display: 'none' }} />
      )}
    </div>
  )
}
