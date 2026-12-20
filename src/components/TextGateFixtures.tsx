/**
 * Fixtures for the type gate (scripts/text-gate.mjs).
 *
 * Each fixture is one 1320x2868 card drawn with the same DOM shape the real
 * renderer uses: `[data-text]` blocks and `[data-device]` bodies. The gate does
 * not know which fixture is which; it only reads `data-expect` after measuring.
 *
 * The point of the set is that every one of the six assertions has at least one
 * card that must fail it, and at least one near-miss that must not. A fixture
 * that cannot fail is not evidence.
 *
 * Rendered at #/__textfixtures.
 */

const W = 1320
const H = 2868
const M = 0.035 * W // the safe margin the renderer places type inside

type Fixture = {
  name: string
  /** The assertion this card must trip, or 'pass'. */
  expect: 'pass' | 'clipping' | 'duplication' | 'text-over-device' | 'safe-margin' | 'repetition' | 'placeholder'
  note: string
  texts: Array<{
    role: string
    text: string
    x: number
    y: number
    w: number
    size: number
    weight?: number
    lh?: number
    ls?: number
    italic?: boolean
    family?: string
    align?: 'left' | 'center' | 'right'
    anchor?: 'left' | 'right'
    rotate?: number
    nowrap?: boolean
    stretch?: number
  }>
  devices?: Array<{ x: number; y: number; w: number; h: number }>
}

const GEIST = 'Geist, system-ui, sans-serif'
export const SERIF = '"Playfair Display", Georgia, serif'

const FIXTURES: Fixture[] = [
  {
    name: 'pass-clean',
    expect: 'pass',
    note: 'A headline and a caption, clear of each other, of the device and of the margin.',
    texts: [
      { role: 'headline', text: 'Your bills in one list', x: 66, y: 140, w: 900, size: 96, weight: 600, lh: 1.08, ls: -0.02 },
      { role: 'caption', text: 'Sorted by due date', x: 66, y: 470, w: 700, size: 42, weight: 400, lh: 1.3 },
    ],
    devices: [{ x: 330, y: 1400, w: 560, h: 1213 }],
  },
  {
    name: 'pass-rotated',
    expect: 'pass',
    note: 'A vertical strip rotated -90 about its top-left: ink measured in the block, then rotated.',
    texts: [{ role: 'headline', text: 'A vertical strip', x: 1120, y: 1300, w: 700, size: 84, weight: 600, lh: 1.05, rotate: -90 }],
    devices: [{ x: 200, y: 900, w: 560, h: 1213 }],
  },
  {
    name: 'pass-repetition-across-elements',
    expect: 'pass',
    note: 'Headline and caption share words. Legitimate: the repetition rule is within one element.',
    texts: [
      { role: 'headline', text: 'Every bill', x: 66, y: 140, w: 900, size: 110, weight: 700, lh: 1.05 },
      { role: 'caption', text: 'Every bill, kept', x: 66, y: 520, w: 900, size: 40, weight: 400, lh: 1.3 },
    ],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
  {
    name: 'pass-tight-lines',
    expect: 'pass',
    note: 'Line height below 1: ascenders and descenders leave the content box by design. Must not read as clipping.',
    texts: [{ role: 'headline', text: 'Getting by\nquickly', x: 66, y: 200, w: 900, size: 150, weight: 800, lh: 0.86, ls: -0.04 }],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
  {
    name: 'fail-clipping',
    expect: 'clipping',
    note: 'The loom shape: a nowrap word wider than its own box, the k past the right edge.',
    texts: [{ role: 'headline', text: 'Track every bill', x: 66, y: 200, w: 260, size: 96, weight: 600, lh: 1.05, nowrap: true }],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
  {
    name: 'fail-duplication',
    expect: 'duplication',
    note: 'The terrace shape: a second headline block laid over the first.',
    texts: [
      { role: 'headline', text: 'Your bills in one list', x: 66, y: 160, w: 900, size: 96, weight: 600, lh: 1.08 },
      { role: 'headline', text: 'Your bills in one list', x: 66, y: 210, w: 900, size: 140, weight: 600, lh: 1.08 },
    ],
    devices: [{ x: 330, y: 1600, w: 560, h: 1213 }],
  },
  {
    name: 'fail-text-over-device',
    expect: 'text-over-device',
    note: 'A type block laid across a device body.',
    texts: [{ role: 'headline', text: 'Your bills in one list', x: 66, y: 1450, w: 900, size: 96, weight: 600, lh: 1.08 }],
    devices: [{ x: 330, y: 1400, w: 560, h: 1213 }],
  },
  {
    name: 'fail-safe-margin',
    expect: 'safe-margin',
    note: 'Type set 10px from the left edge, inside the 46px safe margin.',
    texts: [{ role: 'headline', text: 'Your bills', x: 10, y: 160, w: 900, size: 96, weight: 600, lh: 1.08 }],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
  {
    name: 'fail-repetition',
    expect: 'repetition',
    note: 'The bloom shape: one element that says the same two words twice.',
    texts: [{ role: 'headline', text: 'Total balance by total balance', x: 66, y: 300, w: 1100, size: 96, weight: 600, lh: 1.08 }],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
  {
    name: 'fail-placeholder-token',
    expect: 'placeholder',
    note: 'An unresolved template token reached the card.',
    texts: [{ role: 'headline', text: '{{headline}}', x: 66, y: 300, w: 900, size: 96, weight: 600, lh: 1.08 }],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
  {
    name: 'fail-placeholder-empty',
    expect: 'placeholder',
    note: 'A slot with nothing in it.',
    texts: [{ role: 'caption', text: '   ', x: 66, y: 300, w: 900, size: 42, weight: 400, lh: 1.3 }],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
  {
    name: 'fail-placeholder-null',
    expect: 'placeholder',
    note: 'A missing value stringified into the copy.',
    texts: [{ role: 'caption', text: 'undefined', x: 66, y: 300, w: 900, size: 42, weight: 400, lh: 1.3 }],
    devices: [{ x: 330, y: 1500, w: 560, h: 1213 }],
  },
]

function TextBlock({ t }: { t: Fixture['texts'][number] }) {
  return (
    <div
      data-text={t.role}
      style={{
        position: 'absolute',
        left: t.anchor === 'right' ? undefined : t.x,
        right: t.anchor === 'right' ? t.x : undefined,
        top: t.y,
        width: t.w,
        textAlign: t.align ?? 'left',
        color: '#14110E',
        fontFamily: t.family ?? GEIST,
        fontSize: t.size,
        fontWeight: t.weight ?? 600,
        fontStyle: t.italic ? 'italic' : 'normal',
        fontStretch: t.stretch ? `${t.stretch}%` : undefined,
        letterSpacing: `${t.ls ?? 0}em`,
        lineHeight: t.lh ?? 1.1,
        transform: t.rotate ? `rotate(${t.rotate}deg)` : undefined,
        transformOrigin: t.rotate ? 'left top' : undefined,
        whiteSpace: t.nowrap ? 'nowrap' : 'pre-line',
        zIndex: 12,
      }}
    >
      {t.text}
    </div>
  )
}

export function TextGateFixtures() {
  return (
    <div style={{ position: 'fixed', left: 0, top: 0, background: '#888' }}>
      {FIXTURES.map((f, i) => (
        <div
          key={f.name}
          data-fixture={f.name}
          data-expect={f.expect}
          style={{
            position: 'absolute',
            left: (i % 4) * (W + 24),
            top: Math.floor(i / 4) * (H + 24),
            width: W,
            height: H,
            background: '#F4F1EC',
            overflow: 'hidden',
          }}
        >
          {(f.devices ?? []).map((d, k) => (
            <div
              key={k}
              data-device="true"
              style={{ position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, background: '#FFFFFF', border: '10px solid #14110E', borderRadius: 60, zIndex: 3 }}
            />
          ))}
          {f.texts.map((t, k) => (
            <TextBlock key={k} t={t} />
          ))}
        </div>
      ))}
    </div>
  )
}

export const FIXTURE_NAMES = FIXTURES.map((f) => ({ name: f.name, expect: f.expect, note: f.note }))
export const FIXTURE_MARGIN_PX = M
