import { render } from './background-engine.mjs'
import PRESETS from '../data/background-presets.json'

/**
 * The background engine as a user capability. A template paints its own ground;
 * a project paints a background only when the user has chosen one. One writer at
 * a time: the stack is absent until the user makes one, and removing it puts the
 * template's ground back exactly as the record has it.
 */
export interface BackgroundChoice {
  preset: string
}

interface Preset {
  name: string
  stack: unknown
  note?: string
}

const PRESET_LIST = (PRESETS as unknown as { presets: Preset[] }).presets
const BY_NAME = new Map(PRESET_LIST.map((p) => [p.name, p.stack]))

/** Plain grounds first, so the default reads like the template's own ground. */
export const BACKGROUND_PRESETS: Array<{ name: string; note?: string }> = PRESET_LIST.map((p) => ({ name: p.name, note: p.note }))
export const DEFAULT_BACKGROUND = 'Paper'

export function backgroundFor(preset: string, index: number, count: number): Record<string, string> | null {
  const stack = BY_NAME.get(preset)
  if (!stack) return null
  const out = render(stack, index, Math.max(1, count)) as { style: Record<string, string> }
  return out.style
}

export function cssFrom(style: Record<string, string>): Record<string, string> {
  return {
    backgroundColor: style.backgroundColor,
    backgroundImage: style.backgroundImage,
    backgroundSize: style.backgroundSize,
    backgroundPosition: style.backgroundPosition,
    backgroundRepeat: style.backgroundRepeat,
    backgroundBlendMode: style.backgroundBlendMode,
  }
}
