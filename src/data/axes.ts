/**
 * The four axes a template is built from, and the placement maths behind the
 * arrangement axis. A template's identity is its tuple; the drawing comes from
 * these functions, so two templates with different tuples cannot draw alike.
 */

/** Thirteen arrangement primitives. Twelve placements plus the macro crop. */
export type ArrangementId =
  | 'single'
  | 'pair'
  | 'row'
  | 'grid'
  | 'fan'
  | 'stack'
  | 'diagonal'
  | 'column'
  | 'scatter'
  | 'triangle'
  | 'macro-crop'
  | 'blowup'
  | 'edge-row'
  | 'band'

/** Nine type placements, from the descriptor's letters. */
export type PlacementId = 'A' | 'B' | 'O' | 'S' | 'L' | 'R' | 'C' | 'K' | 'E'

/**
 * Each bucket holds more than one drawing. The mode is what stops two templates
 * in the same bucket looking like the same card, so it lives in the type.
 */
export type StackMode = 'depth' | 'vertical' | 'overlap' | 'crop' | 'cascade'
export type FanMode = 'anchor' | 'curve' | 'carousel' | 'shallow'
export type RowMode = 'even' | 'lean' | 'band' | 'edge'
export type GridMode = 'even' | 'alternate-tilt' | 'alternate-size' | 'empty-cell' | 'hero'
export type SingleMode =
  | 'stand'
  | 'above'
  | 'glass'
  | 'reflect'
  | 'frame'
  | 'crop'
  | 'tilt'
  | 'placed'
  | 'panel'
  | 'seam'
  | 'hand'
  | 'bar'
  | 'stickers'
  | 'ghost'

export interface ArrangementParams {
  stackMode?: StackMode
  fanMode?: FanMode
  rowMode?: RowMode
  gridMode?: GridMode
  singleMode?: SingleMode
  /** Macro crop shows no device at all; blowup shows one corner past three edges. */
  cropEdges?: number
  /** Tilt in degrees applied to the cluster, or alternating when `alternate`. */
  tilt?: number
  alternate?: boolean
  /** How far a body runs off the frame, as a fraction of its width. */
  edgeOffset?: number
  /** Overlap between bodies, as a fraction of body width. */
  overlap?: number
  /** Grow one body in the cluster, as a fraction. */
  hero?: number
  /** Distance from the frame edge, as a fraction of the slide. */
  inset?: number
  /** Where a single body sits: centred, or pushed to an edge. */
  align?: 'left' | 'centre' | 'right'
  /** Body width multiplier, so a small device is expressible. */
  scale?: number
}

export interface Body {
  x: number
  y: number
  w: number
  rotate: number
}

const PHONE_RATIO = 2.17

/** Places n bodies for an arrangement, in slide fractions. */
export function placeArrangement(
  id: ArrangementId,
  n: number,
  p: ArrangementParams = {},
): { bodies: Body[]; crop?: { x: number; y: number; w: number; h: number } } {
  const inset = p.inset ?? 0.07
  const tilt = p.tilt ?? 0
  const count = Math.max(0, Math.min(9, n))
  if (count === 0) return { bodies: [] }

  const phone = (x: number, y: number, w: number, rotate = 0): Body => ({ x, y, w, rotate })
  const height = (w: number) => w * PHONE_RATIO

  switch (id) {
    case 'macro-crop': {
      // The device stops being a body: one screen fills the frame and is cropped.
      return { bodies: [phone(-0.22, -0.08, 1.5, 0)], crop: { x: 0, y: 0, w: 1, h: 1 } }
    }
    case 'single': {
      const w = 0.44 * (p.scale ?? 1)
      const shift = p.align === 'right' ? 0.24 : p.align === 'left' ? -0.24 : 0
      const x = Math.max(-0.1, Math.min(0.5 - w / 2 + shift, 1 - w + 0.1))
      return { bodies: [phone(x, p.scale && p.scale < 0.85 ? 0.08 : 0.24, w, tilt)] }
    }
    case 'pair': {
      const w = 0.4
      const shift = p.align === 'right' ? 0.12 : p.align === 'left' ? -0.12 : 0
      return { bodies: [phone(inset + shift, 0.3, w, -tilt || -4), phone(1 - inset - w + shift, 0.3 + 0.03, w, tilt || 4)] }
    }
    case 'row': {
      const w = Math.min(0.26, (1 - inset * 2) / Math.max(1, count))
      const gap = (1 - inset * 2 - w * count) / Math.max(1, count - 1)
      return {
        bodies: Array.from({ length: count }, (_, i) => phone(inset + i * (w + gap), 0.34, w, p.alternate && i % 2 ? tilt : 0)),
      }
    }
    case 'edge-row': {
      // A row that runs off the edge: negative offset, bodies clipped by the frame.
      const w = 0.28
      const off = -(p.edgeOffset ?? 0.12)
      return { bodies: Array.from({ length: count }, (_, i) => phone(off + i * (w * (1 - (p.overlap ?? 0.1))), 0.34, w, tilt)) }
    }
    case 'band': {
      const w = 0.2
      return { bodies: Array.from({ length: count }, (_, i) => phone(0.06 + i * (w * 0.94), 0.42 + i * 0.012, w, tilt)) }
    }
    case 'grid': {
      const cols = count <= 2 ? count : count <= 4 ? 2 : 3
      const rows = Math.ceil(count / cols)
      const w = Math.min(0.28, (1 - inset * 2) / cols - 0.03)
      const gapY = (0.72 - height(w) * rows) / Math.max(1, rows)
      return {
        bodies: Array.from({ length: count }, (_, i) => {
          const c = i % cols
          const r = Math.floor(i / cols)
          return phone(inset + c * (w + 0.03), 0.12 + r * (height(w) + gapY), w, p.alternate && (c + r) % 2 ? tilt : 0)
        }),
      }
    }
    case 'fan': {
      const w = 0.3
      const centre = (count - 1) / 2
      return {
        bodies: Array.from({ length: count }, (_, i) => {
          const d = i - centre
          return phone(0.5 - w / 2 + d * w * 0.34, 0.3 + Math.abs(d) * 0.035, w, d * (tilt || 7))
        }),
      }
    }
    case 'stack': {
      const w = 0.36
      return { bodies: Array.from({ length: count }, (_, i) => phone(0.16 + i * 0.06, 0.22 + i * 0.07, w, i * (tilt || 5))) }
    }
    case 'diagonal': {
      const w = 0.3
      return { bodies: Array.from({ length: count }, (_, i) => phone(0.08 + i * 0.2, 0.18 + i * 0.14, w, tilt)) }
    }
    case 'column': {
      const w = 0.32
      return { bodies: Array.from({ length: count }, (_, i) => phone(0.58 - (i % 2) * 0.12, 0.1 + i * 0.17, w, tilt)) }
    }
    case 'triangle': {
      const w = 0.3
      const spots =
        count >= 3
          ? [
              [0.5 - w / 2, 0.12],
              [0.1, 0.52],
              [0.6, 0.52],
            ]
          : [
              [0.28, 0.3],
              [0.5, 0.36],
            ]
      return { bodies: spots.slice(0, count).map(([x, y], i) => phone(x, y, w, p.alternate && i % 2 ? tilt : 0)) }
    }
    case 'scatter': {
      const w = 0.3
      const spots = [
        [0.06, 0.2],
        [0.62, 0.16],
        [0.34, 0.44],
        [0.12, 0.6],
        [0.66, 0.58],
      ]
      return { bodies: spots.slice(0, count).map(([x, y], i) => phone(x, y, w, (i % 2 ? -1 : 1) * (tilt || 6))) }
    }
    default:
      return { bodies: [phone(0.28, 0.3, 0.44)] }
  }
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** The box a body actually occupies once it is rotated, which is what the eye sees. */
export function rotatedBox(b: Body): Box {
  const h = b.w * PHONE_RATIO
  const rad = (b.rotate * Math.PI) / 180
  const cos = Math.abs(Math.cos(rad))
  const sin = Math.abs(Math.sin(rad))
  const w = b.w * cos + h * sin
  const hh = b.w * sin + h * cos
  const cx = b.x + b.w / 2
  const cy = b.y + h / 2
  return { x: cx - w / 2, y: cy - hh / 2, w, h: hh }
}

const overlaps = (a: Box, b: Box, margin: number) =>
  a.x < b.x + b.w + margin && a.x + a.w + margin > b.x && a.y < b.y + b.h + margin && a.y + a.h + margin > b.y

/**
 * Type is placed only through here. Each letter offers candidate boxes in order of
 * preference; the first that clears every body by the margin wins. If none clears,
 * it refuses rather than picking the least-bad overlap.
 */
export function resolvePlacement(
  placement: PlacementId,
  bodies: Body[],
  opts: { margin?: number; typeHeight?: number } = {},
): Box | null {
  const margin = opts.margin ?? 0.03
  const h = opts.typeHeight ?? 0.3
  const w = 0.84
  const candidates: Record<PlacementId, Box[]> = {
    A: [
      { x: 0.08, y: 0.08, w, h },
      { x: 0.08, y: 0.02, w, h: h * 0.7 },
      { x: 0.08, y: 0.62, w, h },
    ],
    B: [
      { x: 0.08, y: 0.62, w, h },
      { x: 0.08, y: 0.7, w, h: h * 0.7 },
      { x: 0.08, y: 0.08, w, h },
    ],
    O: [
      { x: 0.08, y: 0.4, w, h },
      { x: 0.08, y: 0.08, w, h },
      { x: 0.08, y: 0.66, w, h },
    ],
    S: [
      { x: 0.05, y: 0.34, w: 0.34, h },
      { x: 0.61, y: 0.34, w: 0.34, h },
      { x: 0.05, y: 0.06, w: 0.34, h: h * 0.6 },
    ],
    L: [
      { x: 0.05, y: 0.28, w: 0.34, h },
      { x: 0.05, y: 0.62, w: 0.34, h },
    ],
    R: [
      { x: 0.61, y: 0.28, w: 0.34, h },
      { x: 0.61, y: 0.62, w: 0.34, h },
    ],
    C: [
      { x: 0.1, y: 0.42, w: 0.8, h },
      { x: 0.1, y: 0.08, w: 0.8, h },
      { x: 0.1, y: 0.66, w: 0.8, h },
    ],
    K: [
      { x: 0.08, y: 0.84, w, h: h * 0.5 },
      { x: 0.08, y: 0.06, w, h: h * 0.5 },
    ],
    E: [
      { x: 0.1, y: 0.36, w: 0.8, h },
      { x: 0.1, y: 0.06, w: 0.8, h },
    ],
  }
  // O means printed over the device on purpose, so it never asks for clearance:
  // the first candidate is the answer, and the type sits on top of the bodies.
  if (placement === 'O') return candidates.O[0]
  const boxes = bodies.map(rotatedBox)
  for (const c of candidates[placement]) {
    if (!boxes.some((b) => overlaps(c, b, margin))) return c
  }
  return null
}

/** Does this copy fit the box at the floor size, without truncation? */
export function fitsAtFloor(text: string, box: { w: number; h: number }, floor = 0.045, size = floor): boolean {
  const perLine = Math.max(1, Math.floor(box.w / (0.52 * size)))
  const lines = Math.ceil(text.length / perLine)
  return lines * size * 1.05 <= box.h + 0.0001
}

/**
 * Preferred box first; if the copy does not fit at the floor, the next candidate
 * that fits. Never shrinks the type below the floor to make a line fit.
 */
export function chooseBox<T extends { x: number; y: number; w: number; h: number }>(
  text: string,
  candidates: T[],
  floor = 0.045,
  size?: number,
): { box: T; fallback: boolean } | null {
  for (let i = 0; i < candidates.length; i++) {
    if (fitsAtFloor(text, candidates[i], floor, size ?? floor)) return { box: candidates[i], fallback: i > 0 }
  }
  return null
}

/** Eight count-fallback primitives. */
export type FallbackId =
  | 'step-down'
  | 'icon-lockup'
  | 'detail-crop'
  | 'title-card'
  | 'flat-tile'
  | 'empty-cell'
  | 'body-blur'
  | 'body-rotate'

export interface Fallback {
  id: FallbackId
  /** For step-down: what stays fixed as the count falls. */
  anchor?: 'centre' | 'edge' | 'angle' | 'gap' | 'tilt' | 'anchor-tile'
}

/** What a slide does when the user has fewer screens than the arrangement wants. */
export function resolveFallback(f: Fallback, want: number, have: number): { bodies: number; fill: FallbackId | null } {
  if (have >= want) return { bodies: want, fill: null }
  if (f.id === 'step-down') return { bodies: have, fill: null }
  if (f.id === 'empty-cell') return { bodies: have, fill: 'empty-cell' }
  return { bodies: Math.min(want, Math.max(1, have)), fill: f.id }
}
