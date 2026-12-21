/**
 * Every preset against a dark-authored card and a light-authored card, with the
 * type colour the card would use before and after a background is applied.
 */
import { BACKGROUND_PRESETS, backgroundFor } from './background'

function srgb(v: number): number {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
function hex(c: string): [number, number, number] {
  const m = /#([0-9a-f]{6})/i.exec(c)
  if (m) {
    const n = parseInt(m[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const r = /rgba?\(([^)]+)\)/.exec(c)
  if (r) {
    const p = r[1].split(',').map((x) => parseFloat(x))
    return [p[0], p[1], p[2]]
  }
  return [255, 255, 255]
}
function lum(c: string): number {
  const [r, g, b] = hex(c).map(srgb)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string): number {
  const la = lum(a)
  const lb = lum(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
function groundOf(style: Record<string, string>): string {
  const flat = style.backgroundColor
  if (flat && /^#|rgb/.test(flat)) return flat
  const m = /#([0-9a-f]{3,8})|rgba?\([^)]+\)/i.exec(style.backgroundImage ?? '')
  return m ? m[0] : flat ?? '#FFFFFF'
}
function typeOnGround(preferred: string, ground: string, pool: string[]): string {
  if (contrast(preferred, ground) >= 4.5) return preferred
  const candidates = [preferred, ...pool, '#FFFFFF', '#111111'].filter(Boolean)
  let best = preferred
  let bestRatio = contrast(preferred, ground)
  for (const c of candidates) {
    const r = contrast(c, ground)
    if (r >= 4.5) return c
    if (r > bestRatio) { best = c; bestRatio = r }
  }
  return best
}

const CARDS = [
  { name: 'dark-authored (atlas)', ink: '#FFFFFF', base: '#0B0B0B', accent: '#FFFFFF' },
  { name: 'light-authored (many)', ink: '#1A1A1A', base: '#EFEDE8', accent: '#C2410C' },
]

let before = 0
let after = 0
let combos = 0
for (const preset of BACKGROUND_PRESETS) {
  const style = backgroundFor(preset.name, 0, 1)
  if (!style) continue
  const ground = groundOf(style)
  for (const card of CARDS) {
    combos += 1
    const b = contrast(card.ink, ground)
    const fixed = typeOnGround(card.ink, ground, [card.accent])
    const a = contrast(fixed, ground)
    if (b < 4.5) before += 1
    if (a < 4.5) after += 1
    console.log(`${preset.name.padEnd(10)} ${card.name.padEnd(22)} ground ${ground.padEnd(9)} before ${b.toFixed(2)} after ${a.toFixed(2)}${a < 4.5 ? '  STILL BELOW AA' : ''}`)
  }
}
console.log(`${combos} combinations: ${before} below AA before, ${after} after`)
if (after > 0) throw new Error(`${after} combinations still below AA`)
