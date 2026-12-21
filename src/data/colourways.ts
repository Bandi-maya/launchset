import type { Palette } from '../types'
import RAW from './colourways.json'

/**
 * The colourways the templates were drawn with, one set per template, each with
 * every pair's WCAG ratio already measured against the ratio that pair needs.
 *
 * This file is the data's front door, not a recolour feature: it turns a
 * template's colourways into the Palette shape the theme picker already uses,
 * so a card can be set to a colourway that was measured rather than picked.
 * 584 colourways across 100 templates; every pair in the library passes.
 */
type Tokens = { ground: string; ink: string; ink2: string; muted: string; accent: string; screen: string }

type Colourway = {
  key: string
  name: string
  isDefault?: boolean
  tokens: Tokens
  pairs?: Array<{ pair: string; ratio: number; required: number; pass: boolean }>
}

type Template = { id: number; name: string; slug: string; colourways: Colourway[] }

const DATA = RAW as unknown as { templates: Template[] }

const BY_ID = new Map<number, Template>(DATA.templates.map((t) => [t.id, t]))
const BY_SLUG = new Map<string, Template>(DATA.templates.map((t) => [t.slug, t]))

export function colourwaysFor(templateId: number): Colourway[] {
  return BY_ID.get(templateId)?.colourways ?? []
}

/** The colourways of the template a screen is drawn with, by its descriptor id. */
export function colourwaysForSlug(slug: string | undefined): Colourway[] {
  return (slug && BY_SLUG.get(slug)?.colourways) || []
}

/**
 * A colourway as a Palette. The ground is a single colour, so it is written as a
 * two-stop gradient of itself - the picker draws a swatch from `bg` and a
 * one-colour array would have to be special-cased everywhere downstream.
 */
export function paletteFromColourway(templateId: number | string, cw: Colourway): Palette {
  return {
    id: `cw-${templateId}-${cw.key}`,
    name: cw.name,
    bg: [cw.tokens.ground, cw.tokens.ground],
    angle: 165,
    ink: cw.tokens.ink,
    inkSoft: cw.tokens.ink2,
    accent: cw.tokens.accent,
    device: cw.tokens.screen,
    glow: 'rgba(0,0,0,0)',
    tone: isDark(cw.tokens.ground) ? 'dark' : 'light',
  }
}

function isDark(hex: string): boolean {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.35
}

export const COLOURWAY_COUNT = DATA.templates.reduce((n, t) => n + t.colourways.length, 0)
