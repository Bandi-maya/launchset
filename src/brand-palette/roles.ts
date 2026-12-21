/**
 * Choosing the five roles from a quantised icon.
 *
 * Kept apart from `palette.ts` so the decision path can be read on its own: this
 * file turns clusters into roles, and `palette.ts` measures the result and
 * decides whether it may ship.
 */

import type { CaseKind, CaseReport, RoleChoice, RoleId, RoleSource, Stats } from './palette'
import { FALLBACK_ROLES } from './palette'
import type { Rgb } from './color'
import {
  contrastRatio,
  deltaE,
  hslToRgb,
  hueDistance,
  hueOf,
  liftToContrast,
  mix,
  rgbToHex,
  rgbToHsl,
  saturation,
} from './color'
import type { Cluster } from './quantise'

const pct = (v: number): string => `${(v * 100).toFixed(v >= 0.1 ? 1 : 2)}%`
const ratio = (v: number): string => `${v.toFixed(2)}:1`

interface Picked {
  role: RoleChoice
}

function choose(role: RoleId, rgb: Rgb, share: number, source: RoleSource, reason: string): Picked {
  return { role: { role, hex: rgbToHex(rgb), rgb, share, source, reason } }
}

/** White or black, whichever reads better on this ground. */
export function inkTone(ground: Rgb): Rgb {
  return contrastRatio([255, 255, 255], ground) >= contrastRatio([0, 0, 0], ground)
    ? [255, 255, 255]
    : [0, 0, 0]
}

/** The best ink the icon itself can offer on this ground. */
function iconInk(
  clusters: Cluster[],
  ground: Rgb,
  minShare: number,
): { cluster: Cluster; ratio: number } | null {
  let best: { cluster: Cluster; ratio: number } | null = null
  for (const cluster of clusters) {
    if (cluster.share < minShare) continue
    if (deltaE(cluster.rgb, ground) < 8) continue
    const r = contrastRatio(cluster.rgb, ground)
    if (!best || r > best.ratio) best = { cluster, ratio: r }
  }
  return best
}

interface AccentBase {
  rgb: Rgb
  share: number
  source: RoleSource
  reason: string
}

const salience = (c: Cluster): number => Math.pow(saturation(c.rgb), 1.15) * Math.pow(c.share, 0.35)

/** The colour the accent will be built from, chosen without reference to a ground. */
function pickAccentBase(
  clusters: Cluster[],
  stats: Stats,
  groundBase: Rgb,
  accentFloor: number,
): AccentBase {
  const coloured = clusters.filter((c) => saturation(c.rgb) >= 0.15 && deltaE(c.rgb, groundBase) > 10)
  const eligible = coloured.filter((c) => c.share >= accentFloor)
  const sliver =
    stats.mostSaturated >= 0.5 && stats.mostSaturatedShare > 0 && stats.mostSaturatedShare < accentFloor
  const sliverNote = sliver
    ? `; the most saturated colour in the file (saturation ${stats.mostSaturated.toFixed(2)}) covers only ${pct(stats.mostSaturatedShare)} and was excluded`
    : ''

  if (eligible.length) {
    const best = [...eligible].sort((a, b) => salience(b) - salience(a) || b.share - a.share)[0]
    return {
      rgb: best.rgb,
      share: best.share,
      source: 'icon',
      reason: `saturation ${saturation(best.rgb).toFixed(2)} times presence ${pct(best.share)} is the strongest colour with real area${sliverNote}`,
    }
  }
  if (sliver) {
    const hue = hueOf(stats.mostSaturatedRgb)
    return {
      rgb: hslToRgb({ h: hue < 0 ? 210 : hue, s: 0.7, l: 0.55 }),
      share: 0,
      source: 'derived',
      reason: `the only saturated colour covers ${pct(stats.mostSaturatedShare)}, under the ${pct(accentFloor)} floor, so the accent keeps its hue at 0.70 saturation instead of using a few pixels`,
    }
  }
  if (coloured.length) {
    const best = [...coloured].sort((a, b) => salience(b) - salience(a))[0]
    return {
      rgb: best.rgb,
      share: best.share,
      source: 'icon',
      reason: `no colour cleared the ${pct(accentFloor)} area floor, so the accent is the most saturated colour that is not the ground, covering ${pct(best.share)}`,
    }
  }
  if (saturation(groundBase) >= 0.15) {
    const hsl = rgbToHsl(groundBase)
    return {
      rgb: hslToRgb({ h: hsl.h, s: 0.75, l: 0.55 }),
      share: 0,
      source: 'derived',
      reason: `the icon is a single colour, so there is no second colour to take: the accent keeps that hue (${hsl.h.toFixed(0)} degrees) at 0.75 saturation`,
    }
  }
  return {
    rgb: mix(groundBase, inkTone(groundBase), 0.45),
    share: 0,
    source: 'derived',
    reason: `the icon is monochrome (colourfulness ${pct(stats.colourfulness)}), so the accent is a 45% mix of ink into ground rather than an invented hue`,
  }
}

/**
 * The ground the icon can actually carry.
 *
 * A mid-tone icon colour cannot host a legible accent: clearing 4.5:1 on a mid
 * orange needs near-black, and near-black on orange reads as mud. So when the
 * accent would need a long move, the ground keeps the icon's hue and saturation
 * and moves in lightness until the accent clears its target with a short move.
 * If no lightness works, the ground stays as the icon has it and the fallback
 * takes over, which the caller reports.
 */
function fitGround(base: Rgb, accent: Rgb, targets: Record<RoleId, number>): { rgb: Rgb; moved: number } {
  // The accent has to stay the colour the icon actually has. A WCAG AA pair
  // needs a large luminance gap, so a vivid mid-tone accent can only sit on a
  // ground far from it: a deep shade of the same hue, or a near-white tint. The
  // shade is the one that keeps the accent vivid, so the search walks down first.
  const fits = (ground: Rgb): boolean => {
    if (contrastRatio(inkTone(ground), ground) < targets.foreground) return false
    const lifted = liftToContrast(accent, ground, targets.accent)
    return !!lifted && lifted.moved <= 0.12
  }
  if (fits(base)) return { rgb: base, moved: 0 }
  const hsl = rgbToHsl(base)
  for (let step = 1; step <= 60; step++) {
    for (const dir of [-1, 1]) {
      const l = hsl.l + (dir * step) / 100
      if (l < 0 || l > 1) continue
      const candidate = hslToRgb({ h: hsl.h, s: hsl.s, l })
      if (fits(candidate)) return { rgb: candidate, moved: step / 100 }
    }
  }
  return { rgb: base, moved: 0 }
}

export interface SelectedRoles {
  roles: Record<RoleId, RoleChoice>
  backgroundAlt: RoleChoice | null
}

export function selectRoles(
  clusters: Cluster[],
  stats: Stats,
  cases: Record<CaseKind, CaseReport>,
  targets: Record<RoleId, number>,
  accentFloor: number,
): SelectedRoles {
  // ---- the ground the icon offers ---------------------------------------
  let groundBase = clusters[0].rgb
  const groundShare = clusters[0].share
  let groundReason = `covers ${pct(clusters[0].share)} of the icon's opaque area, the largest single colour`
  let gradientEnds: [Cluster, Cluster] | null = null

  if (cases.gradient.detected) {
    const ladder = [...clusters.slice(0, 5)].sort((a, b) => rgbToHsl(a.rgb).l - rgbToHsl(b.rgb).l)
    const low = ladder[0]
    const high = ladder[ladder.length - 1]
    const useLow = Math.abs(rgbToHsl(low.rgb).l - 0.5) >= Math.abs(rgbToHsl(high.rgb).l - 0.5)
    groundBase = useLow ? low.rgb : high.rgb
    gradientEnds = useLow ? [low, high] : [high, low]
    groundReason = `the icon is a ramp: no stop dominates (the largest is ${pct(clusters[0].share)}), so the ground is its ${useLow ? 'darkest' : 'lightest'} stop, the end furthest from mid-grey`
  }

  const accentBase = pickAccentBase(clusters, stats, groundBase, accentFloor)
  const needed = liftToContrast(accentBase.rgb, groundBase, targets.accent)
  const fitted = fitGround(groundBase, accentBase.rgb, targets)
  const background = fitted.rgb
  let backgroundReason = groundReason
  if (fitted.moved > 0) {
    const landed = liftToContrast(accentBase.rgb, background, targets.accent)
    backgroundReason += `; at the icon's own lightness the accent needed a ${needed ? `${(needed.moved * 100).toFixed(0)}-point` : 'long'} move to clear ${targets.accent}:1, which turns it to mud, so the ground keeps the hue and saturation and moves ${(fitted.moved * 100).toFixed(0)} points to ${rgbToHex(background)}, where the accent lands at ${ratio(landed ? contrastRatio(landed.rgb, background) : 1)}`
  }
  const bgPicked = choose(
    'background',
    background,
    groundShare,
    fitted.moved === 0 ? 'icon' : 'derived',
    backgroundReason,
  )

  // ---- foreground -------------------------------------------------------
  const ink = iconInk(clusters, background, 0.02)
  let fg: Picked
  if (ink && ink.ratio >= targets.foreground) {
    fg = choose(
      'foreground',
      ink.cluster.rgb,
      ink.cluster.share,
      'icon',
      `the icon's own colour with the most contrast against the ground: ${ratio(ink.ratio)}`,
    )
  } else {
    const tone = inkTone(background)
    fg = choose(
      'foreground',
      tone,
      0,
      'derived',
      `no colour in the icon clears ${targets.foreground}:1 on the ground${ink ? ` (the best icon colour reaches ${ratio(ink.ratio)})` : ''}, so the ink is ${tone[0] === 255 ? 'white' : 'black'} at ${ratio(contrastRatio(tone, background))}`,
    )
  }

  // ---- accent -----------------------------------------------------------
  const lifted = liftToContrast(accentBase.rgb, background, targets.accent)
  const accentPicked: Picked = lifted
    ? choose(
        'accent',
        lifted.rgb,
        accentBase.share,
        accentBase.source === 'icon' && lifted.moved === 0 ? 'icon' : 'derived',
        lifted.moved === 0
          ? `${accentBase.reason}; it already clears AA on the ground at ${ratio(contrastRatio(accentBase.rgb, background))}`
          : `${accentBase.reason}; at ${ratio(contrastRatio(accentBase.rgb, background))} it was below AA, so its lightness moved ${(lifted.moved * 100).toFixed(0)} points to ${ratio(contrastRatio(lifted.rgb, background))} with hue and saturation held`,
      )
    : choose(
        'accent',
        FALLBACK_ROLES.accent,
        0,
        'fallback',
        'no lightness of the accent could clear AA on the ground; the documented fallback accent is used',
      )

  // Five roles need five colours: if the icon's second colour is the accent, the
  // ink cannot also be it.
  if (deltaE(fg.role.rgb, accentPicked.role.rgb) < 12) {
    const tone = inkTone(background)
    fg = choose(
      'foreground',
      tone,
      0,
      'derived',
      `the icon's second colour (${fg.role.hex}) is already the accent, and five roles need five colours, so the ink is ${tone[0] === 255 ? 'white' : 'black'} at ${ratio(contrastRatio(tone, background))}`,
    )
  }

  // ---- secondary --------------------------------------------------------
  const accentHue = hueOf(accentPicked.role.rgb)
  const secondaries = clusters.filter(
    (c) =>
      c.share >= accentFloor / 2 &&
      saturation(c.rgb) >= 0.12 &&
      deltaE(c.rgb, background) > 10 &&
      deltaE(c.rgb, accentPicked.role.rgb) > 18 &&
      deltaE(c.rgb, fg.role.rgb) > 14 &&
      hueDistance(hueOf(c.rgb), accentHue) >= 25,
  )
  let secondaryPicked: Picked
  if (secondaries.length) {
    const best = [...secondaries].sort((a, b) => salience(b) - salience(a) || b.share - a.share)[0]
    const up = liftToContrast(best.rgb, background, targets.secondary)
    secondaryPicked = up
      ? choose(
          'secondary',
          up.rgb,
          best.share,
          up.moved === 0 ? 'icon' : 'derived',
          `the next distinct hue in the icon, ${hueDistance(hueOf(best.rgb), accentHue).toFixed(0)} degrees from the accent and covering ${pct(best.share)}${up.moved === 0 ? '' : `, lifted ${(up.moved * 100).toFixed(0)} points to clear ${targets.secondary}:1`}`,
        )
      : choose('secondary', FALLBACK_ROLES.secondary, 0, 'fallback', 'the documented fallback secondary is used')
  } else if (stats.colourfulness < 0.02) {
    const up = liftToContrast(mix(background, fg.role.rgb, 0.7), background, targets.secondary)
    secondaryPicked = up
      ? choose(
          'secondary',
          up.rgb,
          0,
          'derived',
          `monochrome icon: a 70% ink-into-ground mix, ${ratio(contrastRatio(up.rgb, background))} on the ground`,
        )
      : choose('secondary', FALLBACK_ROLES.secondary, 0, 'fallback', 'the documented fallback secondary is used')
  } else {
    // No second hue in the icon: rotate the accent's hue, and if that lands on
    // the ink, rotate the other way before settling for a tint of the ink.
    const sat = Math.max(0.35, saturation(accentPicked.role.rgb))
    const light = rgbToHsl(accentPicked.role.rgb).l
    const tries = [32, -32, 64]
    let built: Picked | null = null
    for (const turn of tries) {
      const rotated = hslToRgb({ h: (accentHue < 0 ? 210 : accentHue) + turn, s: sat, l: light })
      const up = liftToContrast(rotated, background, targets.secondary)
      if (!up || deltaE(up.rgb, fg.role.rgb) < 12) continue
      built = choose(
        'secondary',
        up.rgb,
        0,
        'derived',
        `no second distinct hue in the icon, so the accent's hue is rotated ${turn} degrees at its own saturation and lightness, ${ratio(contrastRatio(up.rgb, background))} on the ground`,
      )
      break
    }
    if (!built) {
      const up = liftToContrast(mix(background, fg.role.rgb, 0.55), background, targets.secondary)
      built = up
        ? choose(
            'secondary',
            up.rgb,
            0,
            'derived',
            `no second distinct hue in the icon and no rotation clear of the ink, so the secondary is a 55% ink-into-ground mix at ${ratio(contrastRatio(up.rgb, background))}`,
          )
        : choose('secondary', FALLBACK_ROLES.secondary, 0, 'fallback', 'the documented fallback secondary is used')
    }
    secondaryPicked = built
  }

  // ---- neutral ----------------------------------------------------------
  const neutrals = clusters.filter(
    (c) =>
      saturation(c.rgb) < 0.18 &&
      deltaE(c.rgb, background) > 8 &&
      deltaE(c.rgb, fg.role.rgb) > 12 &&
      c.share >= 0.01,
  )
  let neutralPicked: Picked
  if (neutrals.length) {
    const best = [...neutrals].sort(
      (a, b) => contrastRatio(b.rgb, background) - contrastRatio(a.rgb, background) || b.share - a.share,
    )[0]
    const up = liftToContrast(best.rgb, background, targets.neutral)
    neutralPicked = up
      ? choose(
          'neutral',
          up.rgb,
          best.share,
          up.moved === 0 ? 'icon' : 'derived',
          `the icon's own low-chroma tone at ${pct(best.share)}, ${ratio(contrastRatio(up.rgb, background))} on the ground${up.moved === 0 ? '' : ' after a lightness lift'}`,
        )
      : choose('neutral', FALLBACK_ROLES.neutral, 0, 'fallback', 'the documented fallback neutral is used')
  } else {
    // No neutral of its own: build one from ink and ground, and keep trying
    // stronger mixes until it is a colour of its own rather than a copy of the
    // accent or the secondary.
    let built: Picked | null = null
    for (const t of [0.2, 0.4, 0.62]) {
      const up = liftToContrast(mix(background, fg.role.rgb, t), background, targets.neutral)
      if (!up) continue
      const clashes =
        deltaE(up.rgb, accentPicked.role.rgb) < 10 || deltaE(up.rgb, secondaryPicked.role.rgb) < 10
      if (clashes && t !== 0.62) continue
      built = choose(
        'neutral',
        up.rgb,
        0,
        'derived',
        `the icon has no low-chroma tone of its own, so the neutral is a ${Math.round(t * 100)}% ink-into-ground mix lifted to ${ratio(contrastRatio(up.rgb, background))}${clashes ? ', the closest distinct tone this icon can offer' : ''}`,
      )
      break
    }
    neutralPicked = built ?? choose('neutral', FALLBACK_ROLES.neutral, 0, 'fallback', 'the documented fallback neutral is used')
  }

  // ---- second stop for a ramp ground ------------------------------------
  let backgroundAlt: RoleChoice | null = null
  if (gradientEnds) {
    const far = gradientEnds[1]
    backgroundAlt = {
      role: 'background',
      hex: rgbToHex(far.rgb),
      rgb: far.rgb,
      share: far.share,
      source: 'icon',
      reason: `the far end of the icon's ramp, ${pct(far.share)} of the area and ${deltaE(far.rgb, background).toFixed(0)} dE from the ground, so a two-stop ground reproduces the icon's own gradient`,
    }
  }

  return {
    roles: {
      background: bgPicked.role,
      foreground: fg.role,
      accent: accentPicked.role,
      secondary: secondaryPicked.role,
      neutral: neutralPicked.role,
    },
    backgroundAlt,
  }
}
