import type { Doc, ScreenDoc, ScreenPartId } from '../types'

/**
 * The parts a screen is made of, in the order the Layers tab lists them: the type
 * first, then what sits under it. `layers` covers every element the user added,
 * so the list can show them one per row.
 */
export const SCREEN_PARTS: Array<{ id: ScreenPartId; label: string; hint: string }> = [
  { id: 'headline', label: 'Headline', hint: 'The line this screen leads with' },
  { id: 'sub', label: 'Supporting line', hint: 'Shown under the headline in some layouts' },
  { id: 'layers', label: 'Pill and extra text', hint: 'Elements you add' },
  { id: 'screenshot', label: 'Screenshot', hint: 'The app screen inside the device' },
  { id: 'background', label: 'Background', hint: 'The theme gradient and any image behind it' },
]

export function isHidden(screen: ScreenDoc, part: ScreenPartId): boolean {
  return (screen.hiddenParts ?? []).includes(part)
}

export function isLocked(screen: ScreenDoc, part: ScreenPartId): boolean {
  return (screen.lockedParts ?? []).includes(part)
}

export function togglePart(list: ScreenPartId[] | undefined, part: ScreenPartId): ScreenPartId[] {
  const current = list ?? []
  return current.includes(part) ? current.filter((p) => p !== part) : [...current, part]
}

/**
 * The screen as the canvas should draw it, with the parts switched off removed.
 *
 * Hiding hands the renderer a screen that no longer has the part, rather than a
 * flag inside the renderer: every layout already draws an empty headline, a
 * missing sub, no layers and no image, so the canvas needs no change and the
 * export produces the same result from the same function.
 */
export function drawableScreen(screen: ScreenDoc): ScreenDoc {
  const hidden = screen.hiddenParts ?? []
  if (!hidden.length) return screen
  const next: ScreenDoc = { ...screen }
  if (hidden.includes('headline')) next.headline = ''
  if (hidden.includes('sub')) next.sub = ''
  if (hidden.includes('layers')) next.layers = []
  else if (next.layers?.some((l) => l.hidden)) next.layers = next.layers.filter((l) => !l.hidden)
  if (hidden.includes('background')) {
    next.bgImageId = undefined
    next.colors = { ...(next.colors ?? {}), bg: 'transparent' }
  }
  return next
}

/** The image to hand the canvas: none while the screenshot part is switched off. */
export function drawableImage<T>(screen: ScreenDoc, image: T | undefined): T | undefined {
  return (screen.hiddenParts ?? []).includes('screenshot') ? undefined : image
}

/**
 * The document to draw with. A hidden background means the theme gradient goes
 * too, so the doc is handed over with gradients off and the screen's background
 * colour set to transparent by drawableScreen.
 */
export function drawableDoc(doc: Doc, screen: ScreenDoc): Doc {
  if (!(screen.hiddenParts ?? []).includes('background')) return doc
  return doc.gradient ? { ...doc, gradient: false } : doc
}
