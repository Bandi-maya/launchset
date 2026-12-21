/**
 * Device frame finishes.
 *
 * A frame's metal lives in two linearGradients inside its own SVG: `<id>-body`
 * and `<id>-button`. A finish re-colours those two gradients and nothing else.
 * The screen is cut out of the body by the SVG's own mask, the specular rim
 * stays white and the inner seat keeps its dark glass, so a finish cannot tint
 * the screenshot or flatten the highlight.
 *
 * The mapping keeps the highlight relationship: every original stop's
 * perceptual lightness is read off the source gradient, normalised across that
 * gradient's own range, then re-sampled on the finish's ramp. The darkest stop
 * stays the darkest, the bounce light stays a bounce light, and the light falls
 * the same way it did on the original body.
 */

export type FinishId = 'graphite' | 'natural-titanium' | 'silver' | 'gold'

export interface Finish {
  id: FinishId
  label: string
  /** Shadow → highlight, five anchors, sampled by each stop's own lightness. */
  ramp: readonly [string, string, string, string, string]
}

/**
 * The four metals the phones ship in. Graphite is first because it is the body
 * the frames were drawn with, so a project that never picks a finish keeps the
 * exact bytes it had before.
 */
export const FINISHES: readonly Finish[] = [
  {
    id: 'graphite',
    label: 'Graphite',
    ramp: ['#101318', '#1c1f26', '#2a2e36', '#3d434d', '#5c636e'],
  },
  {
    id: 'natural-titanium',
    label: 'Natural Titanium',
    ramp: ['#3b3936', '#625e58', '#8d8880', '#bcb7ae', '#eae6de'],
  },
  {
    id: 'silver',
    label: 'Silver',
    ramp: ['#383d45', '#5e646d', '#8b919a', '#bdc2c9', '#eef1f4'],
  },
  {
    id: 'gold',
    label: 'Gold',
    ramp: ['#3a3020', '#63512f', '#9c7f4b', '#cdb184', '#f5ebd6'],
  },
]

export const DEFAULT_FINISH: FinishId = 'graphite'

export const FINISH_BY_ID: Record<FinishId, Finish> = FINISHES.reduce(
  (all, finish) => ({ ...all, [finish.id]: finish }),
  {} as Record<FinishId, Finish>,
)

export function isFinishId(value: unknown): value is FinishId {
  return typeof value === 'string' && value in FINISH_BY_ID
}

export function finishFor(id: unknown): Finish {
  return isFinishId(id) ? FINISH_BY_ID[id] : FINISH_BY_ID[DEFAULT_FINISH]
}

/* ---------------------------------------------------------------- colour --- */

type Rgb = [number, number, number]

function hexToRgb(hex: string): Rgb {
  const clean = hex.trim().replace(/^#/, '')
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const n = Number.parseInt(full.slice(0, 6), 16)
  if (!Number.isFinite(n)) return [0, 0, 0]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('')}`
}

const toLinear = (c: number) => {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

const toSrgb = (c: number) => {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055
  return v * 255
}

/** CIE L*, 0 (black) to 100 (white): the perceptual axis the mapping rides on. */
function lightness(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear) as Rgb
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const l = y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y
  return Math.max(0, Math.min(100, l))
}

/** Interpolate the ramp in linear light, so the mid-tones do not go muddy. */
function sampleRamp(ramp: readonly string[], t: number): string {
  const x = Math.max(0, Math.min(1, t)) * (ramp.length - 1)
  const i = Math.min(ramp.length - 2, Math.floor(x))
  const f = x - i
  const a = hexToRgb(ramp[i]).map(toLinear) as Rgb
  const b = hexToRgb(ramp[i + 1]).map(toLinear) as Rgb
  return rgbToHex([toSrgb(a[0] + (b[0] - a[0]) * f), toSrgb(a[1] + (b[1] - a[1]) * f), toSrgb(a[2] + (b[2] - a[2]) * f)])
}

/* --------------------------------------------------------------- overlay --- */

interface GradientBlock {
  id: string
  /** The whole `<linearGradient …>…</linearGradient>` match. */
  text: string
  stops: string[]
}

const GRADIENT = /<linearGradient\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/linearGradient>/g
const STOP = /<stop\b[^>]*\/?>/g
const STOP_COLOUR = /stop-color="(#[0-9a-fA-F]{3,8})"/

/** Only the metal. The rim is specular white and the seat is the glass surround. */
const METAL_SUFFIXES = ['-body', '-button']

function gradients(source: string): GradientBlock[] {
  const blocks: GradientBlock[] = []
  for (const match of source.matchAll(GRADIENT)) {
    blocks.push({ id: match[1], text: match[0], stops: match[0].match(STOP) ?? [] })
  }
  return blocks
}

function stopLightness(stop: string): number | null {
  const colour = stop.match(STOP_COLOUR)?.[1]
  return colour ? lightness(colour) : null
}

/**
 * Re-colour a frame SVG's metal gradients for one finish and hand back the SVG
 * source. Everything outside `<id>-body` and `<id>-button` is byte-identical,
 * including the mask that keeps the screen clear.
 */
export function recolourOverlay(source: string, finish: FinishId): string {
  const metal = finishFor(finish)
  const blocks = gradients(source)
  const body = blocks.find((b) => b.id.endsWith('-body'))
  const reference = (body ?? blocks.find((b) => METAL_SUFFIXES.some((s) => b.id.endsWith(s))))?.stops
    .map(stopLightness)
    .filter((v): v is number => v !== null)
  if (!reference?.length) return source
  const lo = Math.min(...reference)
  const hi = Math.max(...reference)
  const span = hi - lo || 1

  let out = source
  for (const block of blocks) {
    if (!METAL_SUFFIXES.some((suffix) => block.id.endsWith(suffix))) continue
    let rewritten = block.text
    for (const stop of block.stops) {
      const l = stopLightness(stop)
      if (l === null) continue
      const next = stop.replace(STOP_COLOUR, `stop-color="${sampleRamp(metal.ramp, (l - lo) / span)}"`)
      rewritten = rewritten.replace(stop, next)
    }
    if (rewritten !== block.text) out = out.replace(block.text, rewritten)
  }
  return out
}

/** A CSS gradient of the finish itself, for the control's swatch. */
export function finishSwatchCss(finish: FinishId): string {
  const { ramp } = finishFor(finish)
  return `linear-gradient(145deg, ${ramp[4]} 0%, ${ramp[3]} 38%, ${ramp[2]} 66%, ${ramp[1]} 88%, ${ramp[0]} 100%)`
}
