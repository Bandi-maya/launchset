import type { LayoutId } from '../types'
import { FACES, type FontOption } from './fonts'

export interface LayoutMeta {
  id: LayoutId
  name: string
  blurb: string
}

/**
 * Ten compositions that differ in structure, not in colour:
 * where the type sits, how the device is cropped, what sits behind it.
 */
export const LAYOUTS: LayoutMeta[] = [
  { id: 'spotlight', name: 'Spotlight', blurb: 'Centred type, device bleeding off the bottom' },
  { id: 'panorama', name: 'Panorama', blurb: 'Type left, device rotated off the right edge' },
  { id: 'duo', name: 'Duo', blurb: 'Two devices fanned, type across the top' },
  { id: 'bold', name: 'Bold', blurb: 'Edge-to-edge type, wide device, hard crop' },
  { id: 'frame', name: 'Frame', blurb: 'Inset panel, dotted field, framed screen' },
  { id: 'band', name: 'Band', blurb: 'Device cropped at the top, solid caption band' },
  { id: 'split', name: 'Split', blurb: 'Type low left, device high right, accent arc' },
  { id: 'cards', name: 'Cards', blurb: 'Stacked panels behind one tall screen' },
  { id: 'handheld', name: 'Handheld', blurb: 'Tilted device, glow, type anchored bottom' },
  { id: 'label', name: 'Label', blurb: 'Badge, hairline, tight type, device below' },
]

export const LAYOUT_BY_ID = Object.fromEntries(LAYOUTS.map((l) => [l.id, l])) as Record<LayoutId, LayoutMeta>

/**
 * The type panel's faces live in `fonts.ts`, with the licence for each in
 * `font-licences.json`. `FONTS` stays as the flat list the create flow reads.
 */
export const FONTS: FontOption[] = FACES

export { FACES, FACE_BY_ID, FACE_GROUPS, FONT_WEIGHTS, faceFor, fontFor, weightsFor, clampWeight } from './fonts'
export type { Face, FaceClass, FontOption, FontWeight } from './fonts'
