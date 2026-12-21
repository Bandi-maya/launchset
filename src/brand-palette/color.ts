/**
 * Colour maths for the brand palette: sRGB, HSL, and the WCAG 2.1 contrast
 * formula. No DOM and no dependencies, so every number here is reproducible.
 */

export type Rgb = [number, number, number]

/** RGBA bytes plus their dimensions. The only input the palette core takes. */
export interface Pixels {
  data: Uint8ClampedArray | Uint8Array
  width: number
  height: number
}

export const clamp255 = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v))

export function rgbToHex(rgb: Rgb): string {
  return (
    '#' +
    [rgb[0], rgb[1], rgb[2]]
      .map((v) => clamp255(v).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}

export function hexToRgb(hex: string): Rgb {
  const h = hex.replace('#', '').trim()
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)]
}

/** WCAG 2.1: one sRGB channel (0..255) to linear light (0..1). */
export function channelToLinear(v: number): number {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

/** WCAG 2.1 relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance(rgb: Rgb): number {
  return 0.2126 * channelToLinear(rgb[0]) + 0.7152 * channelToLinear(rgb[1]) + 0.0722 * channelToLinear(rgb[2])
}

/** WCAG 2.1 contrast ratio, 1:1 to 21:1. Symmetric in its arguments. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const hi = Math.max(la, lb)
  const lo = Math.min(la, lb)
  return (hi + 0.05) / (lo + 0.05)
}

export interface Hsl {
  h: number
  s: number
  l: number
}

export function rgbToHsl(rgb: Rgb): Hsl {
  const r = rgb[0] / 255
  const g = rgb[1] / 255
  const b = rgb[2] / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return { h: 0, s: 0, l }
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h: number
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
  else if (max === g) h = ((b - r) / d + 2) / 6
  else h = ((r - g) / d + 4) / 6
  return { h: h * 360, s, l }
}

export function hslToRgb(hsl: Hsl): Rgb {
  const h = ((hsl.h % 360) + 360) % 360 / 360
  const { s, l } = hsl
  if (s === 0) {
    const v = clamp255(l * 255)
    return [v, v, v]
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const hue = (t: number): number => {
    let x = t
    if (x < 0) x += 1
    if (x > 1) x -= 1
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  return [clamp255(hue(h + 1 / 3) * 255), clamp255(hue(h) * 255), clamp255(hue(h - 1 / 3) * 255)]
}

/** HSV saturation, which is the honest "how colourful is this pixel" measure. */
export function saturation(rgb: Rgb): number {
  const max = Math.max(rgb[0], rgb[1], rgb[2])
  const min = Math.min(rgb[0], rgb[1], rgb[2])
  return max === 0 ? 0 : (max - min) / max
}

/** Hue in degrees, or -1 for a grey (no hue to speak of). */
export function hueOf(rgb: Rgb): number {
  const max = Math.max(rgb[0], rgb[1], rgb[2])
  const min = Math.min(rgb[0], rgb[1], rgb[2])
  if (max === min) return -1
  return rgbToHsl(rgb).h
}

export function hueDistance(a: number, b: number): number {
  if (a < 0 || b < 0) return 180
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

/** Linear mix in sRGB, t=0 gives a, t=1 gives b. */
export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    clamp255(a[0] + (b[0] - a[0]) * t),
    clamp255(a[1] + (b[1] - a[1]) * t),
    clamp255(a[2] + (b[2] - a[2]) * t),
  ]
}

/** CIE76 colour distance, for "are these two clusters the same colour". */
export function deltaE(a: Rgb, b: Rgb): number {
  const lab = (c: Rgb): [number, number, number] => {
    const [r, g, bb] = [channelToLinear(c[0]), channelToLinear(c[1]), channelToLinear(c[2])]
    const x = (0.4124 * r + 0.3576 * g + 0.1805 * bb) / 0.95047
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * bb
    const z = (0.0193 * r + 0.1192 * g + 0.9505 * bb) / 1.08883
    const f = (t: number): number => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
  }
  const [l1, a1, b1] = lab(a)
  const [l2, a2, b2] = lab(b)
  return Math.sqrt((l1 - l2) ** 2 + (a1 - a2) ** 2 + (b1 - b2) ** 2)
}

/** WCAG grade for a ratio at normal text size. */
export function grade(ratio: number): 'AAA' | 'AA' | 'AA-large' | 'fail' {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA-large'
  return 'fail'
}

/**
 * Push a colour along its own hue in lightness until it clears `target` against
 * `ground`, in the direction that is already closer. Returns the adjusted colour
 * and how far it moved, or null when even black or white cannot clear it (which
 * cannot happen for a target of 4.5 or less, and is checked anyway).
 */
export function liftToContrast(
  colour: Rgb,
  ground: Rgb,
  target: number,
): { rgb: Rgb; moved: number } | null {
  if (contrastRatio(colour, ground) >= target) return { rgb: colour, moved: 0 }
  const hsl = rgbToHsl(colour)
  const walk = (up: boolean): { rgb: Rgb; moved: number } | null => {
    for (let step = 1; step <= 100; step++) {
      const l = up ? Math.min(1, hsl.l + step / 100) : Math.max(0, hsl.l - step / 100)
      const candidate = hslToRgb({ h: hsl.h, s: hsl.s, l })
      if (contrastRatio(candidate, ground) >= target) return { rgb: candidate, moved: step / 100 }
    }
    return null
  }
  // Move the shorter way: the smallest lightness change that clears the target
  // keeps the colour closest to the one the icon actually has. A tie goes
  // lighter, because a lifted accent reads as an accent and a darkened one reads
  // as a shadow.
  const up = walk(true)
  const down = walk(false)
  if (up && down) return up.moved <= down.moved ? up : down
  if (up || down) return (up ?? down) as { rgb: Rgb; moved: number }
  const white: Rgb = [255, 255, 255]
  const black: Rgb = [0, 0, 0]
  const w = contrastRatio(white, ground)
  const b = contrastRatio(black, ground)
  if (Math.max(w, b) >= target) return { rgb: w >= b ? white : black, moved: 1 }
  return null
}
