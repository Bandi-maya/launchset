import type { FontId, LayoutId } from '../types'
import { LAYOUT_BY_ID } from '../data/layouts'
import { PALETTE_BY_ID } from '../data/palettes'

export interface Intent {
  layoutId?: LayoutId
  paletteId?: string
  fontId?: FontId
  gradient?: boolean
  /** Which words produced the reading, so the UI can show its work. */
  matched: string[]
}

interface Rule {
  words: string[]
  layout?: LayoutId
  palette?: string
  font?: FontId
  gradient?: boolean
}

/**
 * Deterministic phrase reading: no model, no network. Words map to a layout, a
 * theme, a typeface or the gradient switch; the strongest match wins.
 */
const RULES: Rule[] = [
  { words: ['bold', 'big', 'huge', 'loud', 'punchy', 'impact', 'strong', 'dramatic'], layout: 'bold' },
  { words: ['clean', 'minimal', 'simple', 'calm', 'quiet', 'airy', 'light'], layout: 'spotlight' },
  { words: ['centred', 'centered', 'classic', 'safe'], layout: 'spotlight' },
  { words: ['photo', 'gallery', 'travel', 'wide', 'editorial'], layout: 'panorama' },
  { words: ['duo', 'two', 'pair', 'before', 'after', 'compare'], layout: 'duo' },
  { words: ['frame', 'mockup', 'bezel', 'device', 'hardware'], layout: 'frame' },
  { words: ['band', 'banner', 'caption', 'bottom'], layout: 'band' },
  { words: ['split', 'side', 'diagonal'], layout: 'split' },
  { words: ['card', 'cards', 'stack', 'layered', 'layers'], layout: 'cards' },
  { words: ['tilt', 'tilted', 'handheld', 'angle', '3d', 'perspective'], layout: 'handheld' },
  { words: ['badge', 'label', 'tag', 'pill', 'new'], layout: 'label' },

  { words: ['dark', 'night', 'black', 'moody', 'midnight'], palette: 'midnight', gradient: true },
  { words: ['graphite', 'mono', 'monochrome', 'grey', 'gray'], palette: 'graphite' },
  { words: ['light', 'bright', 'white', 'clean', 'minimal'], palette: 'porcelain' },
  { words: ['warm', 'sunset', 'orange', 'cozy', 'autumn', 'energy', 'fitness', 'sport', 'gym'], palette: 'ember' },
  { words: ['sand', 'beige', 'neutral', 'paper', 'calm'], palette: 'sand' },
  { words: ['green', 'nature', 'fresh', 'health', 'wellness', 'plant'], palette: 'forest' },
  { words: ['blue', 'ocean', 'cool', 'tech', 'developer'], palette: 'lagoon' },
  { words: ['sky', 'soft', 'pastel', 'gentle'], palette: 'sky' },
  { words: ['pink', 'blush', 'rose', 'beauty', 'care'], palette: 'blush' },
  { words: ['slate', 'finance', 'bank', 'money', 'budget', 'serious'], palette: 'slate' },

  { words: ['serif', 'elegant', 'luxury', 'magazine', 'editorial', 'journal'], font: 'playfair' },
  { words: ['mono', 'technical', 'developer', 'code', 'grotesk', 'geometric'], font: 'space' },
  { words: ['friendly', 'rounded', 'humanist'], font: 'inter' },

  { words: ['flat', 'no gradient', 'solid'], gradient: false },
  { words: ['gradient', 'fade', 'wash'], gradient: true },
]

export function readIntent(prompt: string): Intent {
  const text = ` ${prompt.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ')} `
  const scores: Record<string, number> = {}
  const matched: string[] = []
  const intent: Intent = { matched }

  const bump = (key: string) => {
    scores[key] = (scores[key] ?? 0) + 1
  }

  for (const rule of RULES) {
    const hits = rule.words.filter((w) => text.includes(` ${w} `) || text.includes(` ${w}s `))
    if (!hits.length) continue
    matched.push(...hits)
    if (rule.layout) bump(`layout:${rule.layout}`)
    if (rule.palette) bump(`palette:${rule.palette}`)
    if (rule.font) bump(`font:${rule.font}`)
    if (rule.gradient !== undefined) bump(`gradient:${rule.gradient}`)
  }

  const best = (prefix: string) => {
    const entries = Object.entries(scores)
      .filter(([k]) => k.startsWith(`${prefix}:`))
      .sort((a, b) => b[1] - a[1])
    return entries[0]?.[0].split(':')[1]
  }

  const layout = best('layout') as LayoutId | undefined
  if (layout && LAYOUT_BY_ID[layout]) intent.layoutId = layout
  const palette = best('palette')
  if (palette && PALETTE_BY_ID[palette]) intent.paletteId = palette
  const font = best('font') as FontId | undefined
  if (font) intent.fontId = font
  const gradient = best('gradient')
  if (gradient) intent.gradient = gradient === 'true'

  intent.matched = [...new Set(matched)]
  return intent
}

export function intentSummary(intent: Intent): string | null {
  const parts: string[] = []
  if (intent.layoutId) parts.push(LAYOUT_BY_ID[intent.layoutId].name)
  if (intent.paletteId) parts.push(PALETTE_BY_ID[intent.paletteId]?.name ?? '')
  if (intent.fontId) parts.push(intent.fontId === 'playfair' ? 'Playfair' : intent.fontId === 'space' ? 'Space Grotesk' : intent.fontId === 'inter' ? 'Inter' : 'Geist')
  if (intent.gradient === false) parts.push('flat background')
  return parts.length ? parts.filter(Boolean).join(' · ') : null
}
