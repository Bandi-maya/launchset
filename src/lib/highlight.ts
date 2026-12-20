import type { CSSProperties } from 'react'
import type { Highlight } from '../types'

/**
 * Inline highlight: a run of words inside a headline, sitting on a bar, a
 * marker stroke or a block.
 *
 * Everything here paints with a flat, opaque colour and no blend mode, no
 * filter and no pseudo-element, because the export rasterises computed styles:
 * a gradient that is really two colours flattens to the wrong colour, and a
 * mix-blend-mode does not survive at all.
 */

export interface HighlightGround {
  ink: string
  accent: string
  bg: string
}

export interface Segment {
  text: string
  hit: boolean
}

/** The run and everything around it. Case-insensitive, first match, trimmed. */
export function splitRun(text: string, run: string): Segment[] {
  const needle = run.trim()
  if (!needle) return [{ text, hit: false }]
  const at = text.toLowerCase().indexOf(needle.toLowerCase())
  if (at < 0) return [{ text, hit: false }]
  const out: Segment[] = []
  if (at > 0) out.push({ text: text.slice(0, at), hit: false })
  out.push({ text: text.slice(at, at + needle.length), hit: true })
  const rest = text.slice(at + needle.length)
  if (rest) out.push({ text: rest, hit: false })
  return out
}

export function hasRun(text: string, run: string): boolean {
  const needle = run.trim()
  return needle.length > 0 && text.toLowerCase().includes(needle.toLowerCase())
}

function channel(v: number): number {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full.slice(0, 6), 16)
  if (Number.isNaN(n)) return 0
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

export function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function mix(a: string, b: string, t: number): string {
  const parse = (hex: string) => {
    const h = hex.replace('#', '')
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
    const n = parseInt(full.slice(0, 6), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const [r1, g1, b1] = parse(a)
  const [r2, g2, b2] = parse(b)
  const to = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0')
  return `#${to(r1, r2)}${to(g1, g2)}${to(b1, b2)}`
}

/** The colour the bar, stroke or block is painted with. Always opaque. */
export function highlightColor(hl: Highlight, ground: HighlightGround): string {
  const base = hl.tone === 'ink' ? ground.ink : hl.tone === 'custom' ? (hl.color || ground.accent) : ground.accent
  if (hl.style !== 'marker') return base
  // A marker is a highlighter: the stroke is the accent laid over the paper it
  // sits on, so the words keep their own colour and still read. Tinting toward
  // white instead would put a pale bar under white type on a dark card, which
  // is exactly the case a store screenshot is likely to be.
  // A marker never fights the words: on a dark card the stroke steps darker
  // than the type, on a light card lighter, so the run stays legible and the
  // stroke still reads as ink laid on the paper.
  const dark = luminance(ground.bg) < 0.35
  const band = dark ? mix(base, '#000000', 0.3) : mix(base, '#ffffff', 0.45)
  if (contrast(band, ground.bg) >= 1.35) return band
  // Accent and ground are too close to tell apart: push the band the other way.
  return dark ? mix(band, '#ffffff', 0.2) : mix(band, '#000000', 0.2)
}

/**
 * A brush stroke, drawn once and stretched to whatever run it sits behind.
 * Rough top and bottom edges so it reads as a marker rather than a rectangle.
 */
export function markerStroke(color: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 40" preserveAspectRatio="none">` +
    `<path d="M5 13C52 5 96 15 148 9C196 3 244 12 295 6L295 31C250 38 199 28 150 34C99 40 48 30 5 35Z" fill="${color}"/>` +
    `</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

export interface HighlightPaint {
  mark: CSSProperties
  text: CSSProperties
}

/**
 * The style for the run. Vertical padding is deliberately tiny: inline
 * vertical padding does not reflow a line, but a big one collides with the
 * neighbouring line in a template whose headline is set tight.
 */
export function highlightPaint(hl: Highlight, ground: HighlightGround): HighlightPaint {
  const color = highlightColor(hl, ground)
  const readable = contrast(color, ground.ink) >= 3.2
  const onColor = readable ? ground.ink : contrast(color, '#ffffff') >= contrast(color, '#0b0b0b') ? '#ffffff' : '#0b0b0b'
  // A run nobody can read is not a treatment. If the stroke would swallow the
  // words, they are recoloured whatever the toggle says.
  const recolor = hl.ink || !readable

  const common: CSSProperties = {
    // A run that wraps keeps its own bar on each line instead of one box.
    boxDecorationBreak: 'clone',
    WebkitBoxDecorationBreak: 'clone',
    lineHeight: 'inherit',
    color: recolor ? onColor : undefined,
  }

  if (hl.style === 'marker') {
    return {
      mark: {
        ...common,
        backgroundImage: markerStroke(color),
        backgroundRepeat: 'no-repeat',
        backgroundSize: '100% 0.62em',
        backgroundPosition: '0 0.6em',
        padding: '0 0.05em',
      },
      text: {},
    }
  }

  if (hl.style === 'block') {
    return {
      mark: {
        ...common,
        background: color,
        padding: '0.08em 0.16em',
        borderRadius: '0.1em',
      },
      text: {},
    }
  }

  return {
    mark: {
      ...common,
      background: color,
      padding: '0.04em 0.12em',
      borderRadius: '0.05em',
    },
    text: {},
  }
}

/** A highlight worth drawing: a run and a style. */
export function activeHighlight(hl: Highlight | undefined): Highlight | null {
  if (!hl) return null
  if (!hl.run || !hl.run.trim()) return null
  return hl
}
