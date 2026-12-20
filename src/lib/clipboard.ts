import type { Layer, SlideElement } from '../types'
import { uid } from './project'

/**
 * The editor's clipboard. It lives at module scope rather than in the store so
 * it survives a slide change (the canvas unmounts its selection when the user
 * moves to another slide, and a store-held copy would be cleared with it).
 *
 * Geometry travels as the model stores it: fractions of the card. Paste on a
 * slide of the same format therefore lands in exactly the same place, and on a
 * slide of another format it keeps its relative position rather than its
 * pixels.
 */
export interface Clip {
  elements: SlideElement[]
  layers: Layer[]
  /** Index of the slide the objects were taken from, for the toast only. */
  from: number
}

let current: Clip | null = null

export function writeClip(clip: Clip): void {
  current = clip
}

export function readClip(): Clip | null {
  return current
}

export function hasClip(): boolean {
  return !!current && current.elements.length + current.layers.length > 0
}

/** A copy that can be pasted without sharing ids with what was copied. */
export function cloneElements(list: SlideElement[]): SlideElement[] {
  return list.map((el) => ({ ...el, id: uid('el'), touched: true }))
}

export function cloneLayers(list: Layer[]): Layer[] {
  return list.map((layer) => ({ ...layer, id: uid('ly') }))
}
