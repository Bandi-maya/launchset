import type { Layer, SlideElement } from '../types'

/**
 * Geometry and snapping for the two kinds of object a slide can carry: the
 * extra text and pills the user adds (layers), and the objects a template
 * materialises (elements). Both are measured in card pixels here so the canvas,
 * the editor overlay and the snap engine read one number, not three.
 */

/** The card's own safe margin, as a fraction of card width. */
export const SAFE_MARGIN = 0.035

/**
 * How close, in screen pixels, an edge has to come before it snaps. Screen
 * pixels rather than card pixels so the feel does not change with zoom: at fit
 * zoom on a 1320 wide card this is roughly 20 card pixels, at 100% it is 6.
 */
export const SNAP_PX = 6

export interface Rect {
  left: number
  top: number
  width: number
  height: number
}

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
  cx: number
  cy: number
}

export function rectToBox(r: Rect): Box {
  return {
    left: r.left,
    top: r.top,
    right: r.left + r.width,
    bottom: r.top + r.height,
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2,
  }
}

export function unionBox(boxes: Box[]): Box | null {
  if (!boxes.length) return null
  const left = Math.min(...boxes.map((b) => b.left))
  const top = Math.min(...boxes.map((b) => b.top))
  const right = Math.max(...boxes.map((b) => b.right))
  const bottom = Math.max(...boxes.map((b) => b.bottom))
  return { left, top, right, bottom, cx: (left + right) / 2, cy: (top + bottom) / 2 }
}

export function shiftBox(box: Box, dx: number, dy: number): Box {
  return {
    left: box.left + dx,
    top: box.top + dy,
    right: box.right + dx,
    bottom: box.bottom + dy,
    cx: box.cx + dx,
    cy: box.cy + dy,
  }
}

/* --------------------------------- layers --------------------------------- */

/**
 * A layer's box in card pixels. The pill's width comes from its text, so this
 * is the one place that width is decided; `layerBox` in Layers.tsx reads it
 * from here rather than computing its own.
 */
export function layerRect(layer: Layer, W: number, H: number): Rect {
  const size = layer.size * W
  if (layer.type === 'pill') {
    const padX = size * 0.85
    const width = Math.max(size * 3.2, layer.text.length * size * 0.62 + padX * 2)
    return { left: layer.x * W, top: layer.y * H, width, height: size }
  }
  return {
    left: layer.x * W,
    top: layer.y * H,
    width: Math.min(W * 0.9, W - layer.x * W),
    height: size * 1.3,
  }
}

export function layerBoxOf(layer: Layer, W: number, H: number): Box {
  return rectToBox(layerRect(layer, W, H))
}

/* -------------------------------- elements -------------------------------- */

/** The element's own box, before rotation. */
export function elementRect(el: SlideElement, W: number, H: number): Rect {
  return { left: el.x * W, top: el.y * H, width: el.w * W, height: el.h * H }
}

/**
 * The axis-aligned bounds of a possibly rotated element. The renderer rotates
 * about the box centre, so the bounds are the centre plus the rotated half
 * extents. Snapping uses these, which is what makes a rotated element snap on
 * its own edges rather than on the box it would have had unrotated.
 */
export function elementBoxOf(el: SlideElement, W: number, H: number): Box {
  const r = elementRect(el, W, H)
  const deg = el.rotate ?? 0
  if (!deg) return rectToBox(r)
  const rad = (deg * Math.PI) / 180
  const cos = Math.abs(Math.cos(rad))
  const sin = Math.abs(Math.sin(rad))
  const ex = (r.width / 2) * cos + (r.height / 2) * sin
  const ey = (r.width / 2) * sin + (r.height / 2) * cos
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  return { left: cx - ex, right: cx + ex, top: cy - ey, bottom: cy + ey, cx, cy }
}

/* --------------------------------- guides --------------------------------- */

export type GuideKind = 'safe' | 'centre' | 'edge'

export interface Guide {
  at: number
  kind: GuideKind
}

export interface GuideSet {
  v: Guide[]
  h: Guide[]
}

/** The card's own guides: the safe margins and the two centre lines. */
export function cardGuides(W: number, H: number, margin = SAFE_MARGIN * W): GuideSet {
  return {
    v: [
      { at: margin, kind: 'safe' },
      { at: W / 2, kind: 'centre' },
      { at: W - margin, kind: 'safe' },
    ],
    h: [
      { at: margin, kind: 'safe' },
      { at: H / 2, kind: 'centre' },
      { at: H - margin, kind: 'safe' },
    ],
  }
}

/** Every other object on the slide contributes its edges and its centre. */
export function objectGuides(boxes: Box[]): GuideSet {
  const v: Guide[] = []
  const h: Guide[] = []
  for (const b of boxes) {
    if (b.right - b.left < 1 || b.bottom - b.top < 1) continue
    v.push({ at: b.left, kind: 'edge' }, { at: b.cx, kind: 'centre' }, { at: b.right, kind: 'edge' })
    h.push({ at: b.top, kind: 'edge' }, { at: b.cy, kind: 'centre' }, { at: b.bottom, kind: 'edge' })
  }
  return { v, h }
}

export function mergeGuides(a: GuideSet, b: GuideSet): GuideSet {
  return { v: [...a.v, ...b.v], h: [...a.h, ...b.h] }
}

export interface SnapResult {
  dx: number
  dy: number
  /** The vertical guide the box landed on, if it snapped on x. */
  v: Guide | null
  /** The horizontal guide the box landed on, if it snapped on y. */
  h: Guide | null
}

/**
 * The nearest guide within `threshold` card pixels, per axis. Each axis tries
 * the moving box's near edge, centre and far edge, so a box snaps by whichever
 * of its own lines comes closest.
 */
export function snapBox(box: Box, guides: GuideSet, threshold: number): SnapResult {
  const nearest = (anchors: number[], list: Guide[]): { delta: number; guide: Guide } | null => {
    let best: { delta: number; guide: Guide } | null = null
    for (const guide of list) {
      for (const anchor of anchors) {
        const delta = guide.at - anchor
        if (Math.abs(delta) > threshold) continue
        if (!best || Math.abs(delta) < Math.abs(best.delta) - 1e-6) best = { delta, guide }
      }
    }
    return best
  }
  const v = nearest([box.left, box.cx, box.right], guides.v)
  const h = nearest([box.top, box.cy, box.bottom], guides.h)
  return { dx: v?.delta ?? 0, dy: h?.delta ?? 0, v: v?.guide ?? null, h: h?.guide ?? null }
}

/**
 * What a drag hands back: where each moving object should sit now. It lives here
 * rather than in a component so the canvas and the editor can share it without
 * importing each other.
 */
export interface ObjectMove {
  elements: Array<{ id: string; x: number; y: number }>
  layers: Array<{ id: string; x: number; y: number }>
}

/* -------------------------------- selection -------------------------------- */

export interface ObjectSelection {
  elements: string[]
  layers: string[]
}

export const EMPTY_SELECTION: ObjectSelection = { elements: [], layers: [] }

export function selectionSize(sel: ObjectSelection): number {
  return sel.elements.length + sel.layers.length
}

export function isSelected(sel: ObjectSelection, kind: 'element' | 'layer', id: string): boolean {
  return kind === 'element' ? sel.elements.includes(id) : sel.layers.includes(id)
}

/** Add or remove one object, keeping the two kinds apart. */
export function toggleSelected(sel: ObjectSelection, kind: 'element' | 'layer', id: string): ObjectSelection {
  if (kind === 'element') {
    const has = sel.elements.includes(id)
    return {
      elements: has ? sel.elements.filter((x) => x !== id) : [...sel.elements, id],
      layers: has ? sel.layers : [],
    }
  }
  const has = sel.layers.includes(id)
  return {
    elements: has ? sel.elements : [],
    layers: has ? sel.layers.filter((x) => x !== id) : [...sel.layers, id],
  }
}

export function selectOnly(kind: 'element' | 'layer', id: string): ObjectSelection {
  return kind === 'element' ? { elements: [id], layers: [] } : { elements: [], layers: [id] }
}
