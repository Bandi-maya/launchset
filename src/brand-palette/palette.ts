/**
 * Brand palette from an app icon: the types, the measurement and the gate.
 *
 * The module reads an icon's pixels and returns five roles - background,
 * foreground, accent, secondary, neutral - with the measured contrast of every
 * pair it ships and a plain-language reason for each choice. The choosing is in
 * `roles.ts`; the measuring and the decision to ship are here.
 *
 * It is honest about the icons that cannot supply a full palette. Each hard case
 * is detected from numbers, handled in a stated way, and reported in `cases`
 * rather than flattened into one happy path:
 *
 *   flat          one colour covers almost everything. There is no second
 *                 colour, so the ink is black or white and the accent is the
 *                 icon's own hue, lifted until it clears AA.
 *   two-colour    exactly two colours. Both are recovered and used as ground and
 *                 accent; nothing is invented.
 *   gradient      a smooth ramp. The ground is the end furthest from mid-grey and
 *                 the far end is returned as `backgroundAlt` for a second stop.
 *   photographic  continuous tone. The ground is the dominant cluster and the ink
 *                 is the icon's own extreme if it clears AA, else white or black.
 *   monochrome    no colour at all. Accent and secondary are mixes of ink and
 *                 ground, not a hue invented from nothing.
 *   transparent   pixels under alpha 16 are not there; shares are of the opaque
 *                 area, so a transparent icon is judged on what is drawn.
 *   sliver        the most saturated colour is a few pixels. It is reported and
 *                 excluded from the accent, which comes from a colour with area.
 *
 * If a role cannot reach its target even after being moved along its own hue,
 * the documented fallback in `FALLBACK_ROLES` takes that role's place and
 * `fallback` says which and why. The palette never ships an unreadable pair
 * silently.
 */

import type { Pixels, Rgb } from './color'
import { contrastRatio, grade, hexToRgb, hueOf, relativeLuminance, rgbToHex, rgbToHsl, saturation } from './color'
import { quantise, type Cluster } from './quantise'
import { selectRoles } from './roles'

export type RoleId = 'background' | 'foreground' | 'accent' | 'secondary' | 'neutral'
export type RoleSource = 'icon' | 'derived' | 'fallback'

export interface RoleChoice {
  role: RoleId
  hex: string
  rgb: Rgb
  /** Share of the opaque area this colour came from. 0 when derived. */
  share: number
  source: RoleSource
  /** Why this colour, in plain words, with the numbers that decided it. */
  reason: string
}

export interface ContrastCheck {
  pair: string
  a: string
  b: string
  ratio: number
  aa: boolean
  aaa: boolean
  largeAA: boolean
  /** The ratio this pair had to reach for the palette to ship. */
  required: number
  passes: boolean
}

export type CaseKind =
  | 'flat'
  | 'gradient'
  | 'photographic'
  | 'monochrome'
  | 'transparent'
  | 'two-colour'
  | 'sliver-accent'

export interface CaseReport {
  kind: CaseKind
  detected: boolean
  /** What the module did about it, with the numbers that triggered it. */
  handling: string
}

export interface Diagnostics {
  width: number
  height: number
  pixelCount: number
  opaquePixels: number
  transparentShare: number
  clusters: number
  topClusterShare: number
  meanSaturation: number
  colourfulness: number
  edgeDensity: number
  mostSaturatedShare: number
  quantiseMs: number
}

export interface BrandPalette {
  version: 1
  roles: Record<RoleId, RoleChoice>
  /** Second stop for the ground when the icon is a gradient. */
  backgroundAlt: RoleChoice | null
  tone: 'light' | 'dark'
  checks: ContrastCheck[]
  passes: boolean
  contrast: {
    foregroundOnBackground: number
    accentOnBackground: number
    secondaryOnBackground: number
    neutralOnBackground: number
  }
  cases: CaseReport[]
  fallback: { used: boolean; reason: string | null }
  diagnostics: Diagnostics
}

export interface PaletteOptions {
  maxClusters?: number
  /** Smallest share of the icon a colour may have and still become the accent. */
  accentFloor?: number
  targets?: Partial<Record<RoleId, number>>
}

export const DEFAULT_TARGETS: Record<RoleId, number> = {
  background: 0,
  foreground: 4.5,
  accent: 4.5,
  secondary: 3,
  neutral: 4.5,
}

/**
 * The documented fallback. Measured, not claimed: the tests assert these ratios.
 * A neutral near-black ground, white ink, and two accents that both clear AA on
 * it, so any icon can still produce a usable set.
 */
export const FALLBACK_ROLES: Record<RoleId, Rgb> = {
  background: [15, 18, 21],
  foreground: [255, 255, 255],
  accent: [124, 199, 255],
  secondary: [255, 184, 107],
  neutral: [168, 179, 192],
}

const pct = (v: number): string => `${(v * 100).toFixed(v >= 0.1 ? 1 : 2)}%`
const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now())

export interface Stats {
  opaque: number
  transparentShare: number
  meanSaturation: number
  colourfulness: number
  edgeDensity: number
  mostSaturatedShare: number
  mostSaturatedRgb: Rgb
  mostSaturated: number
}

function measure(pixels: Pixels): Stats {
  const { data } = pixels
  let opaque = 0
  let partial = 0
  let satSum = 0
  let colourful = 0
  let edgeSum = 0
  let edgeCount = 0
  let maxSat = 0
  let maxSatRgb: Rgb = [0, 0, 0]
  let maxSatWeight = 0
  const w = pixels.width
  const h = pixels.height

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const a = data[i + 3]
      if (a < 250) partial++
      if (a < 16) continue
      opaque++
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const s = saturation([r, g, b])
      satSum += s
      if (s >= 0.1) colourful++
      if (s > maxSat + 1e-9) {
        maxSat = s
        maxSatRgb = [r, g, b]
      }
      if (x + 1 < w) {
        const j = i + 4
        if (data[j + 3] >= 16) {
          edgeSum += (Math.abs(r - data[j]) + Math.abs(g - data[j + 1]) + Math.abs(b - data[j + 2])) / 3 / 255
          edgeCount++
        }
      }
      if (y + 1 < h) {
        const j = i + w * 4
        if (data[j + 3] >= 16) {
          edgeSum += (Math.abs(r - data[j]) + Math.abs(g - data[j + 1]) + Math.abs(b - data[j + 2])) / 3 / 255
          edgeCount++
        }
      }
    }
  }

  // How much of the icon the most saturated colour actually covers. Measured on
  // raw pixels, before quantisation, so a sliver cannot hide inside a cluster.
  if (opaque > 0) {
    const bar = Math.max(0.35, maxSat * 0.6)
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 16) continue
      const s = saturation([data[i], data[i + 1], data[i + 2]])
      if (s >= bar) maxSatWeight += data[i + 3] / 255
    }
  }

  return {
    opaque,
    transparentShare: opaque + partial === 0 ? 0 : partial / (opaque + partial),
    meanSaturation: opaque ? satSum / opaque : 0,
    colourfulness: opaque ? colourful / opaque : 0,
    edgeDensity: edgeCount ? edgeSum / edgeCount : 0,
    mostSaturatedShare: maxSatWeight > 0 ? maxSatWeight / Math.max(1, opaque) : 0,
    mostSaturatedRgb: maxSatRgb,
    mostSaturated: maxSat,
  }
}

export function analyseIcon(pixels: Pixels, options: PaletteOptions = {}): BrandPalette {
  const targets = { ...DEFAULT_TARGETS, ...(options.targets ?? {}) }
  const accentFloor = options.accentFloor ?? 0.005
  const started = now()
  const clusters = quantise(pixels, options.maxClusters ?? 16)
  const quantiseMs = now() - started
  const stats = measure(pixels)

  if (!clusters.length) {
    return fallbackResult(pixels, stats, quantiseMs, 'the image has no opaque pixels to read')
  }

  const cases = detectCases(clusters, stats, accentFloor)
  const caseList = Object.values(cases)
  const selected = selectRoles(clusters, stats, cases, targets, accentFloor)
  const checks = buildChecks(selected.roles, targets)
  const failing = checks.filter((c) => !c.passes)

  if (!failing.length) {
    return finish(selected.roles, selected.backgroundAlt, caseList, checks, { used: false, reason: null }, stats, quantiseMs, pixels, clusters)
  }

  // Replace only the roles that failed with the documented fallback, then
  // re-measure. If that still fails, the whole palette is the fallback.
  const patched = { ...selected.roles }
  for (const role of ['foreground', 'accent', 'secondary', 'neutral'] as RoleId[]) {
    const own = checks.find((c) => c.pair.startsWith(`${role} on`))
    if (own && !own.passes) {
      patched[role] = {
        role,
        hex: rgbToHex(FALLBACK_ROLES[role]),
        rgb: FALLBACK_ROLES[role],
        share: 0,
        source: 'fallback',
        reason: `could not clear ${own.required}:1 on the ground; the documented fallback ${role} is used`,
      }
    }
  }
  const rechecks = buildChecks(patched, targets)
  if (rechecks.every((c) => c.passes)) {
    return finish(
      patched,
      selected.backgroundAlt,
      caseList,
      rechecks,
      {
        used: true,
        reason: `the icon could not supply ${failing.map((c) => c.pair).join(', ')} at the required ratio; the documented fallback covers those roles and every pair now passes`,
      },
      stats,
      quantiseMs,
      pixels,
      clusters,
    )
  }

  const all = {} as Record<RoleId, RoleChoice>
  for (const role of Object.keys(FALLBACK_ROLES) as RoleId[]) {
    all[role] = {
      role,
      hex: rgbToHex(FALLBACK_ROLES[role]),
      rgb: FALLBACK_ROLES[role],
      share: 0,
      source: 'fallback',
      reason: `the whole palette is the documented fallback: ${failing.map((c) => c.pair).join(', ')} could not be met from this icon`,
    }
  }
  return finish(
    all,
    null,
    caseList,
    buildChecks(all, targets),
    {
      used: true,
      reason: `the icon cannot carry a legible palette (${failing.map((c) => c.pair).join(', ')}); the documented fallback is used in full`,
    },
    stats,
    quantiseMs,
    pixels,
    clusters,
  )
}

function buildChecks(roles: Record<RoleId, RoleChoice>, targets: Record<RoleId, number>): ContrastCheck[] {
  const bg = roles.background.rgb
  const pairs: Array<[string, Rgb, Rgb, number]> = [
    ['foreground on background', roles.foreground.rgb, bg, targets.foreground],
    ['accent on background', roles.accent.rgb, bg, targets.accent],
    ['secondary on background', roles.secondary.rgb, bg, targets.secondary],
    ['neutral on background', roles.neutral.rgb, bg, targets.neutral],
    ['background on accent', bg, roles.accent.rgb, targets.accent],
  ]
  return pairs.map(([pair, first, second, required]) => {
    const r = contrastRatio(first, second)
    return {
      pair,
      a: rgbToHex(first),
      b: rgbToHex(second),
      ratio: r,
      aa: r >= 4.5,
      aaa: r >= 7,
      largeAA: r >= 3,
      required,
      passes: r >= required,
    }
  })
}

function finish(
  roles: Record<RoleId, RoleChoice>,
  backgroundAlt: RoleChoice | null,
  cases: CaseReport[],
  checks: ContrastCheck[],
  fallback: { used: boolean; reason: string | null },
  stats: Stats,
  quantiseMs: number,
  pixels: Pixels,
  clusters: Cluster[],
): BrandPalette {
  const byRole = (role: RoleId): number =>
    checks.find((c) => c.pair.startsWith(role))?.ratio ?? 1
  return {
    version: 1,
    roles,
    backgroundAlt,
    tone: relativeTone(roles.background.rgb),
    checks,
    passes: checks.every((c) => c.passes),
    contrast: {
      foregroundOnBackground: byRole('foreground'),
      accentOnBackground: byRole('accent'),
      secondaryOnBackground: byRole('secondary'),
      neutralOnBackground: byRole('neutral'),
    },
    cases,
    fallback,
    diagnostics: {
      width: pixels.width,
      height: pixels.height,
      pixelCount: pixels.width * pixels.height,
      opaquePixels: stats.opaque,
      transparentShare: stats.transparentShare,
      clusters: clusters.length,
      topClusterShare: clusters[0]?.share ?? 0,
      meanSaturation: stats.meanSaturation,
      colourfulness: stats.colourfulness,
      edgeDensity: stats.edgeDensity,
      mostSaturatedShare: stats.mostSaturatedShare,
      quantiseMs,
    },
  }
}

function relativeTone(bg: Rgb): 'light' | 'dark' {
  return relativeLuminance(bg) > 0.35 ? 'light' : 'dark'
}

function fallbackResult(
  pixels: Pixels,
  stats: Stats,
  quantiseMs: number,
  reason: string,
): BrandPalette {
  const roles = {} as Record<RoleId, RoleChoice>
  for (const role of Object.keys(FALLBACK_ROLES) as RoleId[]) {
    roles[role] = {
      role,
      hex: rgbToHex(FALLBACK_ROLES[role]),
      rgb: FALLBACK_ROLES[role],
      share: 0,
      source: 'fallback',
      reason: `documented fallback: ${reason}`,
    }
  }
  const checks = buildChecks(roles, DEFAULT_TARGETS)
  return finish(roles, null, [], checks, { used: true, reason }, stats, quantiseMs, pixels, [])
}

function detectCases(clusters: Cluster[], stats: Stats, accentFloor: number): Record<CaseKind, CaseReport> {
  const top = clusters[0]?.share ?? 0
  const twoColour =
    clusters.filter((c) => c.share >= 0.03).length === 2 &&
    clusters.filter((c) => c.share >= 0.03).reduce((s, c) => s + c.share, 0) >= 0.95

  const ladder = clusters.filter((c) => c.share >= 0.01)
  const ladderSpread =
    ladder.length > 1
      ? Math.max(...ladder.map((c) => rgbToHsl(c.rgb).l)) - Math.min(...ladder.map((c) => rgbToHsl(c.rgb).l))
      : 0
  const ladderHues = ladder.map((c) => hueOf(c.rgb)).filter((h) => h >= 0)
  const ladderHueSpread = ladderHues.length > 1 ? Math.max(...ladderHues) - Math.min(...ladderHues) : 0
  // A ramp quantises into many clusters of similar weight, stepping evenly in
  // lightness, with one hue (or none, for a grey ramp) and a smooth surface.
  const gradient =
    clusters.length >= 5 &&
    top <= 0.35 &&
    ladderSpread >= 0.2 &&
    ladderHueSpread <= 30 &&
    stats.edgeDensity < 0.03

  const monochrome = stats.colourfulness < 0.02
  const photographic = clusters.length >= 8 && stats.edgeDensity >= 0.01 && top < 0.5
  const flat = top >= 0.97
  const transparent = stats.transparentShare > 0.02
  const sliver = stats.mostSaturated >= 0.5 && stats.mostSaturatedShare > 0 && stats.mostSaturatedShare < accentFloor

  return {
    flat: {
      kind: 'flat',
      detected: flat,
      handling: flat
        ? `${pct(top)} of the icon is one colour (${rgbToHex(clusters[0].rgb)}). There is no second colour, so the ink is black or white by the ground's tone and the accent is that same hue lifted until it clears AA.`
        : `not flat: the largest single colour covers ${pct(top)} of the area`,
    },
    'two-colour': {
      kind: 'two-colour',
      detected: twoColour,
      handling: twoColour
        ? `two colours cover ${pct(clusters.filter((c) => c.share >= 0.03).reduce((s, c) => s + c.share, 0))} of the icon (${clusters.filter((c) => c.share >= 0.03).map((c) => rgbToHex(c.rgb)).join(', ')}); the larger is the ground and the other is the accent, so nothing is invented`
        : 'not two-colour',
    },
    gradient: {
      kind: 'gradient',
      detected: gradient,
      handling: gradient
        ? `${clusters.length} clusters of near-equal weight step ${ladderSpread.toFixed(2)} in lightness across ${ladderHueSpread.toFixed(0)} degrees of hue at edge density ${stats.edgeDensity.toFixed(3)}, which is a ramp; the ground is the dominant stop and the far stop is returned as backgroundAlt`
        : 'not a gradient',
    },
    photographic: {
      kind: 'photographic',
      detected: photographic,
      handling: photographic
        ? `continuous tone: ${clusters.length} clusters, top share ${pct(top)}, edge density ${stats.edgeDensity.toFixed(3)}. The ground is the dominant cluster and the ink is the icon's own extreme if it clears AA, else white or black.`
        : 'not photographic',
    },
    monochrome: {
      kind: 'monochrome',
      detected: monochrome,
      handling: monochrome
        ? `only ${pct(stats.colourfulness)} of the area carries chroma, so there is no hue to take: accent and secondary are mixes of ink and ground, stated as derived.`
        : 'not monochrome',
    },
    transparent: {
      kind: 'transparent',
      detected: transparent,
      handling: transparent
        ? `${pct(stats.transparentShare)} of the file is not fully opaque. Pixels under alpha 16 are skipped and every share is of the ${stats.opaque} opaque pixels, so the palette describes what is drawn, not the empty margin.`
        : 'no transparency',
    },
    'sliver-accent': {
      kind: 'sliver-accent',
      detected: sliver,
      handling: sliver
        ? `the most saturated colour (saturation ${stats.mostSaturated.toFixed(2)}) covers ${pct(stats.mostSaturatedShare)}, under the ${pct(accentFloor)} floor. It is reported and excluded; the accent comes from a colour with area.`
        : 'no sliver problem',
    },
  }
}

/** Convenience: the same analysis from a hex list, for docs and tests. */
export function paletteFromHexList(hexes: string[]): BrandPalette {
  const width = hexes.length
  const data = new Uint8ClampedArray(width * 4)
  hexes.forEach((hex, i) => {
    const [r, g, b] = hexToRgb(hex)
    data[i * 4] = r
    data[i * 4 + 1] = g
    data[i * 4 + 2] = b
    data[i * 4 + 3] = 255
  })
  return analyseIcon({ data, width, height: 1 })
}

export { grade }
