import { render } from './background-engine.mjs'
import PRESETS from '../data/background-presets.json'

/**
 * The background engine as a user capability. A template paints its own ground;
 * a project paints a background only when the user has chosen one. One writer at
 * a time: the stack is absent until the user makes one, and removing it puts the
 * template's ground back exactly as the record has it.
 */
export interface BackgroundChoice {
  /** A named preset, the form every saved screen carries today. */
  preset: string
  /** A stack the user built: layers, glows, texture and scope. Wins over preset. */
  stack?: BackgroundStack
  /** This slide only, or the whole set. A set is continuous across its slides. */
  scope?: 'slide' | 'set'
}

/** The engine's own stack shape, restated so the document can be typed. */
export interface BackgroundStack {
  version: number
  layers: Array<{ type: 'solid' | 'linear' | 'radial' | 'mesh'; [k: string]: unknown }>
  glows?: Array<{ x: number; y: number; r: number; color: string; [k: string]: unknown }>
  texture?: { type: 'grain' | 'noise' | 'grid'; opacity?: number; scale?: number; seed?: number }
  continuity?: { mode: string; [k: string]: unknown }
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

/**
 * The style for one slide. A choice carrying a stack renders that stack; a choice
 * carrying only a preset renders the preset's stack, which is what every screen
 * saved before stacks existed has, so nothing saved changes appearance. A stack
 * whose scope is 'set' is rendered against the whole set so it pans across the
 * slides instead of repeating.
 */
export function backgroundFor(choice: string | BackgroundChoice | undefined, index: number, count: number): Record<string, string> | null {
  if (!choice) return null
  const stack = typeof choice === 'string' ? BY_NAME.get(choice) : (choice.stack ?? BY_NAME.get(choice.preset))
  if (!stack) return null
  const scope = typeof choice === 'string' ? undefined : choice.scope
  const out = render(stack, scope === 'set' ? index : index, Math.max(1, scope === 'set' ? count : count)) as { style: Record<string, string> }
  return out.style
}

/** The stack a choice resolves to, for a control panel that edits it. */
export function stackFor(choice: BackgroundChoice | undefined): BackgroundStack | null {
  if (!choice) return null
  return (choice.stack ?? BY_NAME.get(choice.preset) ?? null) as BackgroundStack | null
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
