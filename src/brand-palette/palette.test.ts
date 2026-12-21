/**
 * Tests for the palette. Run with:
 *
 *   node --experimental-strip-types src/brand-palette/palette.test.ts
 *
 * No framework and no dependency: a failure throws, so a broken palette exits
 * non-zero and CI notices. The gate that matters is the invariant test at the
 * end - no icon, synthetic or real, may come back with a pair below its target.
 */

import { analyseIcon, DEFAULT_TARGETS, FALLBACK_ROLES, type BrandPalette, type RoleId } from './palette'
import { contrastRatio, deltaE, hexToRgb, relativeLuminance } from './color'
import { quantise } from './quantise'
import { imageSizeOf } from './decode'
import { toLaunchsetPalette, toTemplateRoles } from './adapter'
import { FIXTURES, FIXTURE_EDGE } from './icons/fixtures'
import type { Pixels } from './color'

let passed = 0
const failures: string[] = []

function test(name: string, fn: () => void): void {
  try {
    fn()
    passed++
  } catch (error) {
    failures.push(`${name}\n    ${error instanceof Error ? error.message : String(error)}`)
  }
}

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message)
}

function near(actual: number, expected: number, tolerance: number, message: string): void {
  if (!(Math.abs(actual - expected) <= tolerance)) {
    throw new Error(`${message}: expected ${expected} ±${tolerance}, got ${actual}`)
  }
}

function image(width: number, height: number, paint: (x: number, y: number) => [number, number, number, number]): Pixels {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = paint(x, y)
      const i = (y * width + x) * 4
      data[i] = r
      data[i + 1] = g
      data[i + 2] = b
      data[i + 3] = a
    }
  }
  return { data, width, height }
}

const solid = (hex: string, size = 64): Pixels => {
  const [r, g, b] = hexToRgb(hex)
  return image(size, size, () => [r, g, b, 255])
}

function fixture(id: string): Pixels {
  const binary = atob(FIXTURES[id])
  const data = new Uint8ClampedArray(binary.length)
  for (let i = 0; i < binary.length; i++) data[i] = binary.charCodeAt(i)
  return { data, width: FIXTURE_EDGE, height: FIXTURE_EDGE }
}

/** Every shipped pair must clear its own target. This is the whole point. */
function assertLegible(palette: BrandPalette, label: string): void {
  for (const check of palette.checks) {
    assert(
      check.passes,
      `${label}: ${check.pair} is ${check.ratio.toFixed(2)}:1, below the required ${check.required}:1`,
    )
    assert(
      Math.abs(check.ratio - contrastRatio(hexToRgb(check.a), hexToRgb(check.b))) < 0.005,
      `${label}: ${check.pair} reports ${check.ratio} but the colours measure ${contrastRatio(hexToRgb(check.a), hexToRgb(check.b))}`,
    )
  }
  assert(palette.passes, `${label}: palette.passes is false while every check passes`)
  const roles = Object.values(palette.roles)
  assert(new Set(roles.map((r) => r.hex)).size === 5, `${label}: the five roles are not five distinct colours (${roles.map((r) => r.hex).join(', ')})`)
}

// ---------------------------------------------------------------------------
// The contrast formula itself
// ---------------------------------------------------------------------------

test('WCAG relative luminance hits its known anchors', () => {
  near(relativeLuminance([0, 0, 0]), 0, 1e-9, 'black luminance')
  near(relativeLuminance([255, 255, 255]), 1, 1e-9, 'white luminance')
  near(relativeLuminance([255, 0, 0]), 0.2126, 1e-4, 'red luminance is the 0.2126 weight')
  near(relativeLuminance([0, 255, 0]), 0.7152, 1e-4, 'green luminance is the 0.7152 weight')
  near(relativeLuminance([0, 0, 255]), 0.0722, 1e-4, 'blue luminance is the 0.0722 weight')
})

test('contrast ratio matches published values', () => {
  near(contrastRatio([255, 255, 255], [0, 0, 0]), 21, 1e-9, 'white on black is the 21:1 maximum')
  near(contrastRatio([0x77, 0x77, 0x77], [255, 255, 255]), 4.48, 0.01, '#767676 on white is the familiar 4.48:1')
  near(contrastRatio([0x59, 0x59, 0x59], [255, 255, 255]), 7.0, 0.05, '#595959 on white is about 7:1')
  assert(contrastRatio([10, 20, 30], [200, 200, 200]) === contrastRatio([200, 200, 200], [10, 20, 30]), 'contrast is symmetric')
  assert(contrastRatio([12, 34, 56], [12, 34, 56]) === 1, 'a colour against itself is 1:1')
})

// ---------------------------------------------------------------------------
// The documented fallback
// ---------------------------------------------------------------------------

test('the documented fallback is legible on its own', () => {
  const bg = FALLBACK_ROLES.background
  for (const role of ['foreground', 'accent', 'secondary', 'neutral'] as RoleId[]) {
    const ratio = contrastRatio(FALLBACK_ROLES[role], bg)
    assert(ratio >= DEFAULT_TARGETS[role], `fallback ${role} is ${ratio.toFixed(2)}:1, under ${DEFAULT_TARGETS[role]}:1`)
  }
})

test('an image with no opaque pixels falls back and says why', () => {
  const blank = image(32, 32, () => [0, 0, 0, 0])
  const palette = analyseIcon(blank)
  assert(palette.fallback.used, 'a fully transparent image must fall back')
  assert(!!palette.fallback.reason, 'the fallback must carry a reason')
  assertLegible(palette, 'transparent-only image')
})

// ---------------------------------------------------------------------------
// The six hard cases, on the real test icons
// ---------------------------------------------------------------------------

test('flat: one colour, and the module says so', () => {
  const palette = analyseIcon(fixture('flat'))
  const flat = palette.cases.find((c) => c.kind === 'flat')
  assert(flat !== undefined && flat.detected, `flat not detected: ${JSON.stringify(palette.cases.map((c) => [c.kind, c.detected]))}`)
  assert(flat !== undefined && /one colour/.test(flat.handling), 'the flat handling must say there is one colour')
  assert(palette.roles.background.share > 0.95, `flat ground share should be ~100%, got ${palette.roles.background.share}`)
  assertLegible(palette, 'flat icon')
})

test('gradient: a ramp gives a ground and a second stop', () => {
  const palette = analyseIcon(fixture('gradient'))
  const gradient = palette.cases.find((c) => c.kind === 'gradient')
  assert(!!gradient && gradient.detected, 'gradient not detected')
  assert(!!palette.backgroundAlt, 'a ramp must return backgroundAlt for the second stop')
  const alt = palette.backgroundAlt
  if (!alt) throw new Error('a ramp must return backgroundAlt for the second stop')
  assert(
    deltaE(hexToRgb(alt.hex), hexToRgb(palette.roles.background.hex)) > 12,
    'the two ground stops must be different colours',
  )
  assertLegible(palette, 'gradient icon')
})

test('photographic: continuous tone is recognised and still legible', () => {
  const palette = analyseIcon(fixture('photo'))
  const photographic = palette.cases.find((c) => c.kind === 'photographic')
  assert(!!photographic && photographic.detected, `photographic not detected: ${JSON.stringify(palette.diagnostics)}`)
  assert(palette.diagnostics.clusters >= 8, `a photograph should quantise into many clusters, got ${palette.diagnostics.clusters}`)
  assertLegible(palette, 'photographic icon')
})

test('monochrome: no hue is invented', () => {
  const palette = analyseIcon(fixture('mono'))
  const mono = palette.cases.find((c) => c.kind === 'monochrome')
  assert(!!mono && mono.detected, 'monochrome not detected')
  assert(palette.diagnostics.colourfulness < 0.02, `colourfulness should be near zero, got ${palette.diagnostics.colourfulness}`)
  for (const role of ['accent', 'secondary', 'neutral'] as RoleId[]) {
    const choice = palette.roles[role]
    assert(choice.source === 'derived' || choice.source === 'icon', `${role} must be derived, not invented: ${choice.source}`)
    const sat = Math.max(...choice.rgb) - Math.min(...choice.rgb)
    assert(sat <= 2, `${role} (${choice.hex}) must be a grey on a monochrome icon, chroma spread ${sat}`)
  }
  assertLegible(palette, 'monochrome icon')
})

test('transparent: shares are of the opaque area, and the margin is ignored', () => {
  const palette = analyseIcon(fixture('transparent'))
  const transparent = palette.cases.find((c) => c.kind === 'transparent')
  assert(!!transparent && transparent.detected, 'transparency not detected')
  assert(palette.diagnostics.transparentShare > 0.2, `expected a large transparent share, got ${palette.diagnostics.transparentShare}`)
  assert(transparent !== undefined && /alpha 16/.test(transparent.handling), 'the handling must state the alpha floor')
  assertLegible(palette, 'transparent icon')
})

test('two-colour: both colours recovered, nothing invented', () => {
  const pixels = image(80, 80, (x) => (x < 50 ? [0x1f, 0x29, 0x37, 255] : [0xfd, 0xe0, 0x47, 255]))
  const clusters = quantise(pixels, 16)
  assert(clusters.length === 2, `two colours should quantise to two clusters, got ${clusters.length}`)
  const palette = analyseIcon(pixels)
  const two = palette.cases.find((c) => c.kind === 'two-colour')
  assert(!!two && two.detected, 'two-colour not detected')
  const hexes = [palette.roles.background.hex, palette.roles.accent.hex]
  assert(hexes.includes('#1F2937'), `the navy should be ground or accent, got ${hexes.join(', ')}`)
  assert(hexes.includes('#FDE047'), `the yellow should be ground or accent, got ${hexes.join(', ')}`)
  assertLegible(palette, 'two-colour icon')
})

test('a two-pixel highlight never becomes the accent', () => {
  const magenta: [number, number, number, number] = [255, 0, 255, 255]
  const pixels = image(200, 200, (x, y) => (x >= 10 && x < 13 && y >= 10 && y < 13 ? magenta : [120, 122, 126, 255]))
  const palette = analyseIcon(pixels)
  const sliver = palette.cases.find((c) => c.kind === 'sliver-accent')
  assert(!!sliver && sliver.detected, `sliver not detected (mostSaturatedShare ${palette.diagnostics.mostSaturatedShare})`)
  assert(
    deltaE(palette.roles.accent.rgb, [255, 0, 255]) > 20,
    `the accent must not be the sliver, got ${palette.roles.accent.hex}`,
  )
  assert(sliver !== undefined && /excluded/.test(sliver.handling), 'the handling must say the sliver was excluded')
  assertLegible(palette, 'sliver icon')
})

// ---------------------------------------------------------------------------
// Behaviour that has to hold whatever the icon is
// ---------------------------------------------------------------------------

test('the same pixels give the same palette twice', () => {
  const strip = (p: BrandPalette): string => {
    const copy = { ...p, diagnostics: { ...p.diagnostics, quantiseMs: 0 } }
    return JSON.stringify(copy)
  }
  for (const id of Object.keys(FIXTURES)) {
    const a = strip(analyseIcon(fixture(id)))
    const b = strip(analyseIcon(fixture(id)))
    assert(a === b, `${id}: two runs disagree`)
  }
})

test('every real icon ships a legible palette with numbers attached', () => {
  const report: string[] = []
  for (const id of Object.keys(FIXTURES)) {
    const palette = analyseIcon(fixture(id))
    assertLegible(palette, `real icon ${id}`)
    assert(!palette.fallback.used, `real icon ${id} fell back: ${palette.fallback.reason}`)
    report.push(
      `${id.padEnd(12)} bg ${palette.roles.background.hex} ink ${palette.roles.foreground.hex} accent ${palette.roles.accent.hex} ` +
        `secondary ${palette.roles.secondary.hex} neutral ${palette.roles.neutral.hex} | ` +
        `ink ${palette.contrast.foregroundOnBackground.toFixed(2)} accent ${palette.contrast.accentOnBackground.toFixed(2)} ` +
        `secondary ${palette.contrast.secondaryOnBackground.toFixed(2)} neutral ${palette.contrast.neutralOnBackground.toFixed(2)} | ` +
        `cases ${palette.cases.filter((c) => c.detected).map((c) => c.kind).join(',') || 'none'}`,
    )
  }
  console.log('\n  real icons, measured:\n    ' + report.join('\n    '))
})

test('invariant: 60 generated icons, none may ship an unreadable pair', () => {
  let seed = 12345
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  for (let n = 0; n < 60; n++) {
    const base = [Math.round(rnd() * 255), Math.round(rnd() * 255), Math.round(rnd() * 255)]
    const second = [Math.round(rnd() * 255), Math.round(rnd() * 255), Math.round(rnd() * 255)]
    const shape = n % 4
    const alpha = n % 7 === 0
    const pixels = image(48, 48, (x, y) => {
      const inShape =
        shape === 0 ? true : shape === 1 ? x + y > 40 : shape === 2 ? Math.hypot(x - 24, y - 24) < 16 : (x >> 3) % 2 === 0
      const colour = inShape ? base : second
      const a = alpha && !inShape ? 0 : 255
      return [colour[0], colour[1], colour[2], a]
    })
    const palette = analyseIcon(pixels)
    assertLegible(palette, `generated icon ${n} (shape ${shape})`)
  }
})

// ---------------------------------------------------------------------------
// The edges of the module
// ---------------------------------------------------------------------------

test('header parsing reads PNG and JPEG sizes without decoding', () => {
  const png = new Uint8Array(32)
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0)
  new DataView(png.buffer).setUint32(16, 1024)
  new DataView(png.buffer).setUint32(20, 1024)
  void imageSizeOf(new Blob([png])).then((size) => {
    assert(!!size && size.width === 1024 && size.height === 1024, `PNG size read as ${JSON.stringify(size)}`)
  })

  const jpeg = new Uint8Array(32)
  jpeg.set([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00], 0)
  jpeg.set([0xff, 0xc0, 0x00, 0x11, 0x08], 8)
  jpeg.set([0x02, 0x00], 13) // height 512
  jpeg.set([0x04, 0x00], 15) // width 1024
  void imageSizeOf(new Blob([jpeg])).then((size) => {
    assert(!!size && size.width === 1024 && size.height === 512, `JPEG size read as ${JSON.stringify(size)}`)
  })
})

test('the adapter produces the editor palette and the template role map', () => {
  const palette = analyseIcon(fixture('gradient'))
  const launchset = toLaunchsetPalette(palette)
  assert(launchset.ink === palette.roles.foreground.hex, 'ink must be the foreground role')
  assert(launchset.accent === palette.roles.accent.hex, 'accent must be the accent role')
  assert(launchset.bg.length === 2 && launchset.bg[0] === palette.roles.background.hex, 'bg[0] must be the ground')
  assert(launchset.tone === palette.tone, 'tone must carry through')
  assert(/^rgba\(/.test(launchset.inkSoft) && /^rgba\(/.test(launchset.glow), 'soft ink and glow are rgba strings')
  const roles = toTemplateRoles(palette)
  assert(roles.base === palette.roles.background.hex, 'base must be the ground')
  assert(roles.type === palette.roles.foreground.hex, 'type must be the ink')
  assert(roles.accent === palette.roles.accent.hex, 'accent must carry through')
  assert(!!roles.frame, 'frame must be set')
})

test('a solid ground still yields five distinct roles', () => {
  for (const hex of ['#E8503A', '#1F2937', '#FFFFFF', '#000000', '#5EEAD4', '#7C3AED']) {
    const palette = analyseIcon(solid(hex))
    assertLegible(palette, `solid ${hex}`)
    assert(
      palette.roles.background.hex !== palette.roles.foreground.hex,
      `solid ${hex}: the ink must differ from the ground`,
    )
  }
})

// ---------------------------------------------------------------------------

console.log(`\n  ${passed} passed, ${failures.length} failed`)
if (failures.length) {
  console.error('\n  FAILURES\n')
  for (const failure of failures) console.error('  - ' + failure + '\n')
  throw new Error(`${failures.length} palette test(s) failed`)
}
