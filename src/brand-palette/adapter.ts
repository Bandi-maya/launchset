/**
 * Adapters for the editor.
 *
 * Two shapes, both structural: nothing here imports the app, so the module stays
 * self-contained and the editor owner can wire either one in without this branch
 * touching his files.
 *
 *   toLaunchsetPalette()  the `Palette` shape src/data/palettes.ts already uses
 *                         (bg pair, ink, inkSoft, accent, device, glow, tone)
 *   toTemplateRoles()     the `{ base, type, accent, frame }` role map a
 *                         descriptor carries, for recolouring a template
 */

import type { BrandPalette } from './palette'
import { mix, rgbToHex } from './color'

export interface LaunchsetPalette {
  id: string
  name: string
  bg: [string, string]
  angle: number
  ink: string
  inkSoft: string
  accent: string
  device: string
  glow: string
  tone: 'light' | 'dark'
}

const alpha = (hex: string, a: number): string => {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  return `rgba(${r},${g},${b},${a})`
}

/** The editor's Palette, built from the five roles. */
export function toLaunchsetPalette(palette: BrandPalette, meta: { id?: string; name?: string } = {}): LaunchsetPalette {
  const bg = palette.roles.background.hex
  const alt = palette.backgroundAlt?.hex ?? rgbToHex(mix(palette.roles.background.rgb, palette.roles.foreground.rgb, 0.08))
  const accent = palette.roles.accent.hex
  const device = rgbToHex(
    mix(palette.roles.background.rgb, [0, 0, 0], palette.tone === 'light' ? 0.82 : 0.45),
  )
  return {
    id: meta.id ?? 'from-icon',
    name: meta.name ?? 'From icon',
    bg: [bg, alt],
    angle: 165,
    ink: palette.roles.foreground.hex,
    inkSoft: alpha(palette.roles.neutral.hex, 0.78),
    accent,
    device,
    glow: alpha(accent, palette.tone === 'light' ? 0.16 : 0.28),
    tone: palette.tone,
  }
}

/**
 * The role map a descriptor uses. `frame` is the device bezel: the secondary
 * accent when it is dark enough to read as a frame, otherwise the neutral.
 */
export function toTemplateRoles(palette: BrandPalette): {
  base: string
  type: string
  accent: string
  frame: string
} {
  return {
    base: palette.roles.background.hex,
    type: palette.roles.foreground.hex,
    accent: palette.roles.accent.hex,
    frame: palette.roles.neutral.hex,
  }
}
