import type { Palette } from '../../types'
import type { FontKey, Template } from '../../data/templates'
import { MockScreen } from '../canvas/MockScreen'
import { fontFor } from '../../data/layouts'
import bloomPhoto from '../../assets/photos/bloom.jpg'
import posterPhoto from '../../assets/photos/poster.jpg'
import loomPhoto from '../../assets/photos/loom.jpg'
import veilPhoto from '../../assets/photos/veil.jpg'

/** The supplied CC0 photograph for each photography-led template. */
const PHOTOS: Record<string, string> = {
  bloom: bloomPhoto,
  poster: posterPhoto,
  loom: loomPhoto,
  veil: veilPhoto,
}

const STACK: Record<FontKey, string> = {
  geist: '"Geist", system-ui, sans-serif',
  inter: '"Inter", system-ui, sans-serif',
  space: '"Space Grotesk", system-ui, sans-serif',
  playfair: '"Playfair Display", Georgia, serif',
  'playfair-italic': '"Playfair Display", Georgia, serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
}

const isDark = (hex: string) => {
  const m = hex.replace('#', '')
  const n = parseInt(m.length === 3 ? m.replace(/./g, (c) => c + c) : m, 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.55
}

/** The app's own UI, kept light so it reads as a real product inside the poster. */
function mockPalette(t: Template): Palette {
  return {
    id: t.id,
    name: t.name,
    bg: ['#FFFFFF', '#FFFFFF'],
    angle: 0,
    ink: '#12141A',
    inkSoft: '#5B6472',
    accent: t.roles.accent,
    device: t.roles.frame,
    glow: t.roles.accent,
    tone: 'light',
  }
}

/** Shrink a headline so its longest word still fits the box it is set in. */
function fitSize(text: string, boxW: number, base: number, ratio = 0.56) {
  const longest = text.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '')
  const byWord = boxW / Math.max(1, longest.length * ratio)
  return Math.max(base * 0.42, Math.min(base, byWord))
}

interface HeadProps {
  t: Template
  text: string
  x: number
  y: number
  w: number
  size: number
  align?: 'left' | 'center' | 'right'
  color?: string
  rotate?: number
}

/** The headline system: family, weight, tracking and casing come from the treatment. */
function Head({ t, text, x, y, w, size, align = 'left', color, rotate = 0 }: HeadProps) {
  const FLOOR = 1320 * 0.045
  const CEILING = 1320 * 0.16
  size = Math.max(FLOOR, Math.min(CEILING, fitSize(text, w, size)))
  // Off canvas is never acceptable: keep the type box on the artboard. The
  // resolver's candidate fallback is not wired here yet; see docs/CANVAS-MODEL.md.
  const boxW = Math.min(w, 1320)
  const boxX = Math.max(0, Math.min(x, 1320 - boxW))
  const boxY = y
  const overflows = false
  const style: React.CSSProperties = {
    position: 'absolute',
    ['--text-size' as string]: `${size}px`,
    ['data-overflow' as string]: overflows ? 'true' : undefined,
    ['data-fallback' as string]: undefined,
    left: boxX,
    top: boxY,
    width: boxW,
    color: color ?? t.roles.type,
    textAlign: align,
    lineHeight: 1.02,
    whiteSpace: 'pre-wrap',
    zIndex: 12,
  }
  const fam = (k: FontKey, weight: number, extra: React.CSSProperties = {}) => ({
    style: {
      ...style,
      fontFamily: STACK[k],
      fontWeight: weight,
      fontSize: size,
      ...extra,
    },
    ref: (el: HTMLElement | null) => el?.setAttribute('data-text', 'headline'),
  })

  switch (t.treatment) {
    case 'oversized':
      return (
        <div {...fam('space', 700, { letterSpacing: '-0.045em', textTransform: 'uppercase', lineHeight: 0.86, fontStretch: 'condensed' })}>
          {text}
        </div>
      )
    case 'serif-italic':
      return <div {...fam('playfair-italic', 500, { fontStyle: 'italic', letterSpacing: '-0.02em', lineHeight: 1.08 })}>{text}</div>
    case 'stacked-bold':
      return <div {...fam('geist', 800, { letterSpacing: '-0.04em', lineHeight: 0.98 })}>{text}</div>
    case 'smallcaps-rule':
      return (
        <div {...fam('inter', 700, { textTransform: 'uppercase', letterSpacing: '0.16em', lineHeight: 1.28, fontSize: size * 0.66 })}>
          <div style={{ width: '52%', height: Math.max(2, size * 0.024), background: t.roles.type, opacity: 0.85, marginBottom: size * 0.3 }} />
          {text}
        </div>
      )
    case 'kicker-title':
      return <div {...fam('geist', 600, { letterSpacing: '-0.03em', lineHeight: 1.05 })}>{text}</div>
    case 'split-words':
      return <div {...fam('space', 700, { letterSpacing: '-0.03em', textTransform: 'uppercase', lineHeight: 1.0 })}>{text}</div>
    case 'badge':
      return <div {...fam('geist', 700, { letterSpacing: '-0.02em', lineHeight: 1.08 })}>{text}</div>
    case 'margin-caps':
      return (
        <div {...fam('space', 700, { textTransform: 'uppercase', letterSpacing: '0.02em', lineHeight: 0.94 })}>{text}</div>
      )
    case 'quote':
      return (
        <div {...fam('playfair', 500, { letterSpacing: '-0.01em', lineHeight: 1.16, fontStyle: 'italic' })}>{text}</div>
      )
    case 'vertical':
      return (
        <div
          {...fam('space', 700, {
            letterSpacing: '-0.01em',
            lineHeight: 0.92,
            transform: `rotate(${rotate || -90}deg)`,
            transformOrigin: 'top left',
          })}
        >
          {text}
        </div>
      )
    case 'numeral':
      return (
        <div {...fam('space', 700, { letterSpacing: '-0.05em', lineHeight: 0.84, fontVariantNumeric: 'tabular-nums' })}>{text}</div>
      )
    case 'lowercase':
      return <div {...fam('geist', 600, { letterSpacing: '-0.05em', textTransform: 'lowercase', lineHeight: 1.0 })}>{text}</div>
    case 'knockout':
      return <div {...fam('geist', 800, { letterSpacing: '-0.04em', textTransform: 'uppercase', lineHeight: 0.92 })}>{text}</div>
    case 'title-sub':
      return <div {...fam('geist', 700, { letterSpacing: '-0.03em', lineHeight: 1.06 })}>{text}</div>
    case 'label-underline':
      return <div {...fam('geist', 600, { letterSpacing: '-0.02em', lineHeight: 1.1 })}>{text}</div>
    case 'outline':
      return (
        <div
          {...fam('space', 700, {
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
            lineHeight: 0.95,
            color: 'transparent',
            WebkitTextStroke: `${Math.max(1.5, size * 0.016)}px ${t.roles.type}`,
          })}
        >
          {text}
        </div>
      )
    case 'mixed-weight':
      return <div {...fam('geist', 400, { letterSpacing: '-0.03em', lineHeight: 1.02 })}>{text}</div>
    case 'wide-caps':
      return <div {...fam('geist', 700, { textTransform: 'uppercase', letterSpacing: '0.14em', lineHeight: 1.18 })}>{text}</div>
    case 'editorial-serif':
      return <div {...fam('playfair', 400, { letterSpacing: '-0.015em', lineHeight: 1.14, textWrap: 'pretty' })}>{text}</div>
    case 'mono-label':
      return <div {...fam('mono', 700, { textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1.2 })}>{text}</div>
    default:
      return <div {...fam('geist', 700, { letterSpacing: '-0.03em' })}>{text}</div>
  }
}

/** A device: frame colour is a template token, the screen is the user's app. */
function Phone({
  t,
  x,
  y,
  w,
  rotate = 0,
  z = 3,
  shadow,
  img,
}: {
  t: Template
  x: number
  y: number
  w: number
  rotate?: number
  z?: number
  shadow?: 'soft' | 'long' | 'none'
  img?: string
}) {
  const h = w * 2.17
  const bw = t.device.shape === 'none' ? 0 : Math.max(2, w * (t.device.shape === 'slim' ? 0.012 : 0.022))
  const mode = shadow ?? t.device.shadow
  return (
    <div
      data-device="true"
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
        zIndex: z,
        borderRadius: w * 0.12,
        overflow: 'hidden',
        border: bw ? `${bw}px solid ${t.roles.frame}` : undefined,
        boxShadow:
          mode === 'none'
            ? 'none'
            : mode === 'long'
              ? `${w * 0.16}px ${w * 0.2}px ${w * 0.16}px rgba(0,0,0,0.32)`
              : `0 ${w * 0.06}px ${w * 0.18}px rgba(0,0,0,0.28)`,
        background: '#fff',
      }}
    >
      {img ? (
        <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : (
        <MockScreen kind={t.mock} p={mockPalette(t)} font={fontFor('geist')} app={t.sample.app} />
      )}
    </div>
  )
}

function Icon({ t, x, y, size }: { t: Template; x: number; y: number; size: number }) {
  return (
    <div
      data-icon="true"
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: size * 0.26,
        background: t.roles.accent,
        color: isDark(t.roles.accent) ? '#ffffff' : t.roles.base,
        display: 'grid',
        placeItems: 'center',
        fontFamily: STACK[t.head],
        fontWeight: 800,
        fontSize: size * 0.52,
        zIndex: 8,
      }}
    >
      {t.sample.letter}
    </div>
  )
}

function Caption({ t, text, x, y, w, size, align = 'left' }: { t: Template; text: string; x: number; y: number; w: number; size: number; align?: 'left' | 'center' | 'right' }) {
  const boxW = Math.min(w, 1320)
  const boxX = Math.max(0, Math.min(x, 1320 - boxW))
  return (
    <div
      data-text="caption"
      style={{
        position: 'absolute',
        left: boxX,
        top: y,
        width: boxW,
        color: t.roles.type,
        opacity: 0.72,
        fontFamily: STACK[t.body],
        fontSize: size,
        lineHeight: 1.35,
        textAlign: align,
        letterSpacing: '0.01em',
        zIndex: 6,
      }}
    >
      {text}
    </div>
  )
}

function Badge({ t, text, x, y, size }: { t: Template; text: string; x: number; y: number; size: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        padding: `${size * 0.34}px ${size * 0.7}px`,
        borderRadius: 999,
        background: t.roles.accent,
        color: isDark(t.roles.accent) ? '#ffffff' : t.roles.base,
        fontFamily: STACK[t.body],
        fontWeight: 700,
        fontSize: size * 0.62,
        letterSpacing: '0.02em',
        zIndex: 7,
      }}
    >
      {text}
    </div>
  )
}

/** What sits behind everything. */
function Field({ t, W, H }: { t: Template; W: number; H: number }) {
  const base = t.roles.base
  const base2 = t.roles.base2 ?? t.roles.base
  const layer = (style: React.CSSProperties) => <div style={{ position: 'absolute', inset: 0, ...style }} />

  switch (t.field) {
    case 'gradient-v':
      return layer({ background: `linear-gradient(180deg, ${base} 0%, ${base2} 100%)` })
    case 'vignette':
      return layer({ background: `radial-gradient(ellipse at 50% 42%, ${base2} 0%, ${base} 72%)` })
    case 'split-v':
      return (
        <>
          {layer({ background: base, clipPath: 'inset(0 0 42% 0)' })}
          {layer({ background: base2, clipPath: 'inset(58% 0 0 0)' })}
        </>
      )
    case 'split-d':
      return (
        <>
          {layer({ background: base })}
          {layer({ background: base2, clipPath: 'polygon(0 100%, 100% 0, 100% 100%)' })}
        </>
      )
    case 'panel':
      return (
        <>
          {layer({ background: base })}
          {layer({ background: base2, inset: `${H * 0.055}px ${W * 0.06}px`, borderRadius: W * 0.05 })}
        </>
      )
    case 'blocks':
      return layer({
        background: `linear-gradient(${base}, ${base})`,
        backgroundImage: `linear-gradient(${base2} 0 0), linear-gradient(${t.roles.type} 0 0)`,
        backgroundSize: '50% 33.4%, 50% 33.4%',
        backgroundPosition: '0 0, 100% 33.4%',
        backgroundRepeat: 'no-repeat',
      })
    case 'grid':
      return layer({
        background: base,
        backgroundImage: `repeating-linear-gradient(90deg, ${t.roles.type}22 0 1px, transparent 1px ${W * 0.083}px)`,
      })
    case 'bar':
      return (
        <>
          {layer({ background: base })}
          {layer({ left: 0, top: 0, bottom: 0, right: 'auto', width: W * 0.17, background: t.roles.accent })}
        </>
      )
    case 'bar-h':
      return (
        <>
          {layer({ background: base })}
          {layer({ top: H * 0.52, bottom: 'auto', height: H * 0.13, background: t.roles.accent })}
        </>
      )
    case 'paper-grid':
      return layer({
        background: base,
        backgroundImage: `repeating-linear-gradient(0deg, ${t.roles.type}14 0 1px, transparent 1px ${H * 0.05}px), repeating-linear-gradient(90deg, ${t.roles.type}10 0 1px, transparent 1px ${W * 0.11}px)`,
      })
    case 'scanlines':
      return layer({
        background: base,
        backgroundImage: `repeating-linear-gradient(0deg, ${t.roles.type}0d 0 1px, transparent 1px ${H * 0.012}px)`,
      })
    case 'horizon':
      return (
        <>
          {layer({ background: base })}
          {layer({ top: H * 0.62, bottom: 'auto', height: Math.max(1, H * 0.002), background: t.roles.type, opacity: 0.5 })}
        </>
      )
    case 'photo-duotone':
    case 'photo-concrete':
    case 'photo-interior':
    case 'photo-city':
      if (PHOTOS[t.id]) {
        // Graded at runtime into the template's own roles: grayscale plate, base
        // multiplied through it, cream screened back so the light stays.
        return (
          <>
            {layer({
              ['data-photo' as string]: 'true',
              backgroundImage: `url(${PHOTOS[t.id]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'grayscale(1) contrast(1.08) brightness(0.92)',
            })}
            {layer({ background: base, mixBlendMode: 'multiply', opacity: 0.94 })}
            {layer({ background: base2, mixBlendMode: 'screen', opacity: 0.22 })}
          </>
        )
      }
      return (
        <>
          {layer({ background: base })}
          {layer({
            backgroundImage: `repeating-linear-gradient(45deg, ${t.roles.type}1f 0 2px, transparent 2px ${W * 0.02}px)`,
            opacity: 0.9,
          })}
          <div
            style={{
              position: 'absolute',
              left: W * 0.06,
              bottom: H * 0.03,
              fontFamily: STACK.mono,
              fontSize: W * 0.026,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: t.roles.type,
              opacity: 0.75,
              zIndex: 9,
            }}
          >
            photo slot · {t.photo}
          </div>
        </>
      )
    case 'solid':
    default:
      return layer({ background: base })
  }
}


/** Cover compositions where the template's named arrangement is the point. */
function CoverSignature({ t, W, H, m, pw, big, img }: { t: Template; W: number; H: number; m: number; pw: number; big: number; img?: string }) {
  const cap0 = cap(t, 0)
  switch (t.id) {
    case 'orbit': {
      const items = [0, 1, 2]
      return (
        <>
          <Head t={t} text={cap0} x={m} y={H * 0.1} w={W * 0.8} size={big * 0.9} />
          <Caption t={t} text={sub(t)} x={m} y={H * 0.1 + big * 1.9} w={W * 0.5} size={W * 0.042} />
          {items.map((i) => {
            const w = i === 1 ? pw * 0.9 : pw * 0.74
            const x = W * 0.08 + i * W * 0.31
            const y = H * 0.46 + Math.abs(1 - i) * H * 0.07
            return <Phone key={i} t={t} x={x} y={y} w={w} rotate={(i - 1) * 6} z={i === 1 ? 4 : 3} img={img} />
          })}
        </>
      )
    }
    case 'stack':
      return (
        <>
          <Badge t={t} text="New" x={m} y={H * 0.1} size={W * 0.05} />
          <Head t={t} text={cap0} x={m} y={H * 0.18} w={W * 0.6} size={big * 0.8} />
          {[0, 1, 2].map((i) => (
            <Phone key={i} t={t} x={W * 0.36 + i * W * 0.11} y={H * 0.42 + i * H * 0.06} w={pw * 0.86} rotate={t.device.tilt} z={5 - i} shadow="long" img={img} />
          ))}
        </>
      )
    case 'terrace':
      return (
        <>
          <Head t={t} text={cap0} x={m} y={H * 0.1} w={W * 0.78} size={big * 0.86} />
          {[0, 1, 2].map((i) => (
            <Phone key={i} t={t} x={W * 0.08 + i * W * 0.29} y={H * 0.4 + i * H * 0.1} w={pw * 0.8} z={3 + i} shadow="long" img={img} />
          ))}
        </>
      )
    case 'cascade':
      return (
        <>
          <Head t={t} text={cap0} x={m} y={H * 0.12} w={W * 0.7} size={big * 0.7} />
          {[0, 1, 2].map((i) => (
            <Phone key={i} t={t} x={W * 0.14 + i * W * 0.17} y={H * 0.4 + i * H * 0.05} w={pw * 0.9} rotate={t.device.tilt * (i + 1) * 0.5} z={5 - i} shadow="long" img={img} />
          ))}
        </>
      )
    case 'patch':
      return (
        <>
          <Phone t={t} x={W * 0.26} y={H * 0.28} w={pw * 1.1} z={4} img={img} />
          <Badge t={t} text="New drop" x={W * 0.06} y={H * 0.18} size={W * 0.05} />
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: W * (i % 2 === 0 ? 0.05 : 0.72),
                top: H * (0.4 + Math.floor(i / 2) * 0.18),
                padding: `${W * 0.014}px ${W * 0.03}px`,
                borderRadius: 999,
                background: t.roles.accent,
                color: t.roles.type,
                fontFamily: STACK[t.body],
                fontWeight: 700,
                fontSize: W * 0.028,
                transform: `rotate(${i % 2 === 0 ? -8 : 7}deg)`,
                zIndex: 6,
              }}
            >
              {['Free shipping', 'Under ₹5k', 'Size 6–12', 'Just in'][i]}
            </div>
          ))}
          <Head t={t} text={cap0} x={m} y={H * 0.8} w={W - m * 2} size={big * 0.62} align="center" />
        </>
      )
    case 'loom':
      return (
        <>
          <Head t={t} text={cap0} x={m} y={H * 0.12} w={W * 0.72} size={big * 0.86} />
          <Caption t={t} text={sub(t)} x={m} y={H * 0.12 + big * 1.7} w={W * 0.5} size={W * 0.042} />
          <Phone t={t} x={W * 0.28} y={H * 0.4} w={pw * 1.02} rotate={t.device.tilt} img={img} />
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}>
            <g fill={t.roles.type} opacity={0.9}>
              <path d={`M ${-W * 0.04} ${H} C ${W * 0.06} ${H * 0.94}, ${W * 0.12} ${H * 0.86}, ${W * 0.2} ${H * 0.82} L ${W * 0.44} ${H * 0.8} C ${W * 0.5} ${H * 0.79}, ${W * 0.52} ${H * 0.83}, ${W * 0.5} ${H} Z`} />
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x={W * (0.18 + i * 0.08)} y={H * (0.755 - Math.abs(1.5 - i) * 0.008)} width={W * 0.06} height={H * 0.06} rx={W * 0.03} transform={`rotate(${(i - 1.5) * 6} ${W * (0.21 + i * 0.08)} ${H * 0.8})`} />
              ))}
            </g>
          </svg>
        </>
      )
    case 'veil':
      return (
        <>
          <div
            style={{
              position: 'absolute',
              left: W * 0.2,
              top: H * 0.2,
              width: pw * 1.5,
              height: pw * 1.5 * 2.17,
              borderRadius: pw * 0.18,
              border: `${W * 0.008}px solid ${t.roles.frame}`,
              zIndex: 2,
            }}
          />
          <Phone t={t} x={W * 0.3} y={H * 0.28} w={pw * 0.9} shadow="soft" img={img} />
          <Head t={t} text={cap0} x={m} y={H * 0.78} w={W - m * 2} size={W * 0.058} align="center" />
        </>
      )
    case 'poster':
      return (
        <>
          <div
            style={{
              position: 'absolute',
              left: W * 0.1,
              top: H * 0.14,
              width: W * 0.8,
              height: W * 0.8,
              borderRadius: '50%',
              background: t.roles.type,
              display: 'grid',
              placeItems: 'center',
              boxShadow: `0 ${W * 0.02}px ${W * 0.06}px rgba(0,0,0,0.35)`,
              zIndex: 5,
            }}
          >
            <div
              data-text="headline"
              style={{
                width: '76%',
                textAlign: 'center',
                fontFamily: STACK[t.head],
                fontWeight: 800,
                fontSize: W * 0.135,
                lineHeight: 0.92,
                letterSpacing: '-0.04em',
                textTransform: 'uppercase',
                color: '#12100F',
              }}
            >
              {cap0}
            </div>
          </div>
          <Phone t={t} x={W * 0.3} y={H * 0.62} w={pw * 0.78} z={6} img={img} />
        </>
      )
    case 'frame':
      return (
        <>
          <div
            data-text="headline"
            style={{
              position: 'absolute',
              right: W * 0.02,
              top: H * 0.1,
              transform: 'rotate(90deg)',
              transformOrigin: 'top right',
              fontFamily: STACK[t.head],
              fontWeight: 700,
              fontSize: W * 0.062,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: t.roles.type,
              whiteSpace: 'nowrap',
              zIndex: 7,
            }}
          >
            {cap0}
          </div>
          <Phone t={t} x={W * 0.22} y={H * 0.24} w={pw * 1.05} img={img} />
          <Caption t={t} text={sub(t)} x={W * 0.1} y={H * 0.78} w={W * 0.6} size={W * 0.042} />
        </>
      )
    case 'monolith':
      return (
        <>
          <Head t={t} text={cap0.split(' ')[0]} x={-W * 0.02} y={H * 0.36} w={W * 0.34} size={big * 0.8} align="right" />
          <Head t={t} text={cap0.split(' ').slice(1).join(' ')} x={W * 0.68} y={H * 0.36} w={W * 0.32} size={big * 0.8} />
          <Phone t={t} x={W * 0.3} y={H * 0.18} w={pw * 1.15} rotate={t.device.tilt} img={img} />
        </>
      )
    default:
      return null
  }
}

const cap = (t: Template, i: number) => t.sample.headlines[i % t.sample.headlines.length]
const sub = (t: Template) => t.sample.caption

/** Palette slots, so an extracted palette can replace the template's own values. */
export interface PaletteRoles {
  base: string
  base2?: string
  type: string
  accent: string
  frame: string
}

/** Copy slots, so generated copy can replace the sample lines. */
export interface SlideCopy {
  headlines: string[]
  caption?: string
}

/** One slide of a template. Each rhythm gives five genuinely different compositions. */
function Composition({
  t: base,
  index,
  W,
  H,
  img,
  copy,
}: {
  t: Template
  index: number
  W: number
  H: number
  img?: string
  copy?: SlideCopy
}) {
  const t: Template = {
    ...base,
    sample: {
      ...base.sample,
      headlines: copy?.headlines?.length ? copy.headlines : base.sample.headlines,
      caption: copy?.caption ?? base.sample.caption,
    },
  }
  const m = W * 0.075
  const pw = W * 0.44
  const ph = pw * 2.17
  const big = W * 0.135
  const mid = W * 0.095
  const small = W * 0.042
  const s = index

  if (s === 0) {
    const signature = CoverSignature({ t, W, H, m, pw, big, img })
    if (signature) return signature
  }

  const endCard = () => (
    <>
      <Head t={t} text={cap(t, 4)} x={m} y={H * 0.33} w={W - m * 2} size={big * 0.82} align="center" />
      <Icon t={t} x={W / 2 - W * 0.09} y={H * 0.5} size={W * 0.18} />
      <div
        data-text="headline"
        style={{
          position: 'absolute',
          top: H * 0.5 + W * 0.18 + W * 0.04,
          width: W,
          textAlign: 'center',
          fontFamily: STACK[t.head],
          fontWeight: 700,
          fontSize: W * 0.06,
          color: t.roles.type,
          letterSpacing: '-0.02em',
          zIndex: 8,
        }}
      >
        {t.sample.app}
      </div>
      <Caption t={t} text={sub(t)} x={W * 0.15} y={H * 0.5 + W * 0.18 + W * 0.12} w={W * 0.7} size={small} align="center" />
    </>
  )

  switch (t.rhythm) {
    /* Alternate: device right, mirror, type only, detail crop, end card. */
    case 'alternate':
      if (s === 0)
        return (
          <>
            <Head t={t} text={cap(t, 0)} x={W * 0.02} y={H * 0.3} w={W * 0.48} size={big * 1.05} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.7} w={W * 0.4} size={small} />
            <Phone t={t} x={W * 0.56} y={H * 0.22} w={pw * 1.06} rotate={t.device.tilt} img={img} />
          </>
        )
      if (s === 1)
        return (
          <>
            <Head t={t} text={cap(t, 1)} x={W * 0.48} y={H * 0.3} w={W * 0.48} size={big} align="left" />
            <Phone t={t} x={-W * 0.12} y={H * 0.24} w={pw * 1.06} rotate={-t.device.tilt} img={img} />
            <Caption t={t} text={sub(t)} x={W * 0.48} y={H * 0.68} w={W * 0.44} size={small} />
          </>
        )
      if (s === 2)
        return (
          <>
            <Head t={t} text={cap(t, 2)} x={W * 0.04} y={H * 0.32} w={W * 0.92} size={big * 1.4} />
          </>
        )
      if (s === 3)
        return (
          <>
            <div style={{ position: 'absolute', left: -W * 0.12, top: H * 0.06, width: W * 0.78, height: H * 0.5, overflow: 'hidden', zIndex: 3 }}>
              <Phone t={t} x={0} y={0} w={W * 0.66} shadow="none" img={img} />
            </div>
            <Head t={t} text={cap(t, 3)} x={m} y={H * 0.64} w={W * 0.72} size={mid} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.8} w={W * 0.6} size={small} />
          </>
        )
      return endCard()

    /* Escalate: one, two, three, cropped, type only. */
    case 'escalate':
      if (s === 0)
        return (
          <>
            <Phone t={t} x={W / 2 - pw * 0.42} y={H * 0.1} w={pw * 0.84} rotate={t.device.tilt * 0.4} />
            {t.treatment === 'badge' ? <Badge t={t} text="New" x={m} y={H * 0.58} size={W * 0.05} /> : null}
            <Head t={t} text={cap(t, 0)} x={m} y={H * 0.62} w={W - m * 2} size={big} align="center" />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.62 + big * 1.5} w={W - m * 2} size={small} align="center" />
          </>
        )
      if (s === 1)
        return (
          <>
            <Head t={t} text={cap(t, 1)} x={m} y={H * 0.09} w={W - m * 2} size={big * 0.9} align="center" />
            <Phone t={t} x={W * 0.07} y={H * 0.34} w={pw * 0.9} rotate={-t.device.tilt} img={img} />
            <Phone t={t} x={W * 0.52} y={H * 0.34} w={pw * 0.9} rotate={t.device.tilt} img={img} />
          </>
        )
      if (s === 2)
        return (
          <>
            <Phone t={t} x={W * 0.02} y={H * 0.3} w={pw * 0.86} rotate={-t.device.tilt * 1.2} z={2} img={img} />
            <Phone t={t} x={W * 0.3} y={H * 0.34} w={pw * 0.9} z={4} img={img} />
            <Phone t={t} x={W * 0.6} y={H * 0.3} w={pw * 0.86} rotate={t.device.tilt * 1.2} z={3} img={img} />
            <Head t={t} text={cap(t, 2)} x={m} y={H * 0.08} w={W - m * 2} size={mid} align="center" />
          </>
        )
      if (s === 3)
        return (
          <>
            <Head t={t} text={cap(t, 3)} x={m} y={H * 0.1} w={W - m * 2} size={big} align="center" />
            <Phone t={t} x={W / 2 - pw * 0.62} y={H * 0.42} w={pw * 1.24} rotate={t.device.tilt * 0.5} />
          </>
        )
      return endCard()

    /* Tiles: 2 vertical, 4 grid, enlarged + stacked, two crops, full-width. */
    case 'tiles':
      if (s === 0)
        return (
          <>
            <div style={{ position: 'absolute', left: m, top: H * 0.1, width: (W - m * 2) / 2 - W * 0.01, height: H * 0.5, overflow: 'hidden', borderRadius: W * 0.03, zIndex: 3 }}>
              <Phone t={t} x={0} y={0} w={W * 0.46} shadow="none" img={img} />
            </div>
            <div style={{ position: 'absolute', left: W / 2 + W * 0.01, top: H * 0.1, width: (W - m * 2) / 2 - W * 0.01, height: H * 0.5, overflow: 'hidden', borderRadius: W * 0.03, zIndex: 3 }}>
              <Phone t={t} x={-W * 0.1} y={-H * 0.02} w={W * 0.46} shadow="none" img={img} />
            </div>
            <Head t={t} text={cap(t, 0)} x={m} y={H * 0.66} w={W - m * 2} size={mid} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.66 + mid * 2} w={W * 0.7} size={small} />
          </>
        )
      if (s === 1)
        return (
          <>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: m + (i % 2) * (W * 0.44),
                  top: H * 0.1 + Math.floor(i / 2) * (H * 0.28),
                  width: W * 0.4,
                  height: H * 0.24,
                  overflow: 'hidden',
                  borderRadius: W * 0.028,
                  zIndex: 3,
                }}
              >
                <Phone t={t} x={-W * 0.06} y={-H * 0.02 - i * H * 0.03} w={W * 0.42} shadow="none" img={img} />
              </div>
            ))}
            <Head t={t} text={cap(t, 1)} x={m} y={H * 0.74} w={W - m * 2} size={mid * 0.9} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.74 + mid * 1.8} w={W * 0.7} size={small} />
          </>
        )
      if (s === 2)
        return (
          <>
            <div style={{ position: 'absolute', left: m, top: H * 0.08, width: W * 0.56, height: H * 0.56, overflow: 'hidden', borderRadius: W * 0.035, zIndex: 3 }}>
              <Phone t={t} x={-W * 0.04} y={-H * 0.01} w={W * 0.66} shadow="none" img={img} />
            </div>
            {[0, 1].map((i) => (
              <div
                key={i}
                style={{ position: 'absolute', left: W * 0.66, top: H * 0.08 + i * H * 0.29, width: W * 0.26, height: H * 0.26, overflow: 'hidden', borderRadius: W * 0.025, zIndex: 3 }}
              >
                <Phone t={t} x={-W * 0.05} y={-i * H * 0.04} w={W * 0.36} shadow="none" img={img} />
              </div>
            ))}
            <Head t={t} text={cap(t, 2)} x={m} y={H * 0.72} w={W * 0.8} size={mid} />
          </>
        )
      if (s === 3)
        return (
          <>
            <Head t={t} text={cap(t, 3)} x={m} y={H * 0.08} w={W - m * 2} size={mid} />
            {[0, 1].map((i) => (
              <div
                key={i}
                style={{ position: 'absolute', left: m + i * (W * 0.44), top: H * 0.3, width: W * 0.4, height: H * 0.46, overflow: 'hidden', borderRadius: W * 0.03, zIndex: 3 }}
              >
                <Phone t={t} x={-W * 0.05} y={-i * H * 0.12} w={W * 0.5} shadow="none" img={img} />
              </div>
            ))}
            <Caption t={t} text={sub(t)} x={m} y={H * 0.8} w={W * 0.8} size={small} />
          </>
        )
      return (
        <>
          <div style={{ position: 'absolute', left: 0, top: H * 0.12, width: W, height: H * 0.5, overflow: 'hidden', zIndex: 3 }}>
            <Phone t={t} x={W * 0.18} y={-H * 0.04} w={W * 0.64} shadow="none" img={img} />
          </div>
          <Icon t={t} x={W / 2 - W * 0.07} y={H * 0.66} size={W * 0.14} />
          <div
            data-text="headline"
            style={{
              position: 'absolute',
              top: H * 0.66 + W * 0.18,
              width: W,
              textAlign: 'center',
              fontFamily: STACK[t.head],
              fontWeight: 700,
              fontSize: W * 0.055,
              color: t.roles.type,
              zIndex: 8,
            }}
          >
            {t.sample.app}
          </div>
        </>
      )

    /* Editorial: text leads, device enters, spans, pull-quote, end card. */
    case 'editorial':
      if (s === 0)
        return (
          <>
            <Head t={t} text={cap(t, 0)} x={m} y={H * 0.26} w={W * 0.72} size={big * 1.15} />
            <div style={{ position: 'absolute', left: m, top: H * 0.26 + big * 3.1, width: W * 0.18, height: Math.max(1, W * 0.004), background: t.roles.type, zIndex: 6 }} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.26 + big * 3.5} w={W * 0.5} size={small} />
          </>
        )
      if (s === 1)
        return (
          <>
            <Head t={t} text={cap(t, 1)} x={m} y={H * 0.24} w={W * 0.58} size={big} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.24 + big * 2.3} w={W * 0.5} size={small} />
            <Phone t={t} x={W * 0.66} y={H * 0.42} w={W * 0.34} rotate={t.device.tilt * 0.5} img={img} />
          </>
        )
      if (s === 2)
        return (
          <>
            <Head t={t} text={cap(t, 2)} x={m} y={H * 0.08} w={W - m * 2} size={big * 0.95} />
            <div style={{ position: 'absolute', left: 0, top: H * 0.4, width: W, height: H * 0.44, overflow: 'hidden', zIndex: 3 }}>
              <Phone t={t} x={W * 0.2} y={-H * 0.02} w={W * 0.6} shadow="soft" img={img} />
            </div>
          </>
        )
      if (s === 3)
        return (
          <>
            <Head t={t} text={`“${cap(t, 3)}”`} x={m} y={H * 0.2} w={W * 0.7} size={mid * 1.15} />
            <Phone t={t} x={W * 0.62} y={H * 0.56} w={W * 0.3} rotate={-t.device.tilt} img={img} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.2 + mid * 2.9} w={W * 0.5} size={small} />
          </>
        )
      return endCard()

    /* Descend: top-heavy, bottom, rotated left, rotated right, centred end. */
    case 'descend':
      if (s === 0)
        return (
          <>
            <div style={{ position: 'absolute', left: W * 0.1, top: -H * 0.16, width: W * 0.8, height: H * 0.7, overflow: 'hidden', zIndex: 3 }}>
              <Phone t={t} x={W * 0.06} y={H * 0.16} w={W * 0.68} rotate={t.device.tilt} shadow="soft" img={img} />
            </div>
            <Head t={t} text={cap(t, 0)} x={m} y={H * 0.66} w={W - m * 2} size={big} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.66 + big * 1.7} w={W * 0.7} size={small} />
          </>
        )
      if (s === 1)
        return (
          <>
            <Head t={t} text={cap(t, 1)} x={m} y={H * 0.1} w={W - m * 2} size={big * 0.95} />
            <Phone t={t} x={W / 2 - pw * 0.6} y={H * 0.44} w={pw * 1.2} rotate={-t.device.tilt * 0.4} />
          </>
        )
      if (s === 2)
        return (
          <>
            <Phone t={t} x={W * 0.02} y={H * 0.2} w={pw * 0.98} rotate={-t.device.tilt * 1.6} img={img} />
            <Head t={t} text={cap(t, 2)} x={W * 0.58} y={H * 0.3} w={W * 0.34} size={mid * 0.9} />
            <Caption t={t} text={sub(t)} x={W * 0.58} y={H * 0.3 + mid * 2.2} w={W * 0.32} size={small} />
          </>
        )
      if (s === 3)
        return (
          <>
            <Head t={t} text={cap(t, 3)} x={m} y={H * 0.3} w={W * 0.34} size={mid * 0.9} />
            <Phone t={t} x={W * 0.5} y={H * 0.2} w={pw * 1.02} rotate={t.device.tilt * 1.6} img={img} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.3 + mid * 2.4} w={W * 0.32} size={small} />
          </>
        )
      return (
        <>
          <Head t={t} text={cap(t, 4)} x={m} y={H * 0.2} w={W - m * 2} size={mid} align="center" />
          <Phone t={t} x={W / 2 - pw * 0.5} y={H * 0.4} w={pw} rotate={0} />
          <Icon t={t} x={W / 2 - W * 0.07} y={H * 0.4 + ph + W * 0.06} size={W * 0.14} />
        </>
      )

    /* Film: strip, one large, crop with caption, pair, strip again. */
    case 'film':
      if (s === 0)
        return (
          <>
            <Head t={t} text={cap(t, 0)} x={m} y={H * 0.12} w={W * 0.8} size={big} />
            <Caption t={t} text={sub(t)} x={m} y={H * 0.12 + big * 1.9} w={W * 0.6} size={small} />
            {[0, 1, 2, 3, 4].map((i) => (
              <Phone key={i} t={t} x={m + i * (W * 0.175)} y={H * 0.52} w={W * 0.15} rotate={0} shadow="none" img={img} />
            ))}
          </>
        )
      if (s === 1)
        return (
          <>
            <Phone t={t} x={W * 0.05} y={H * 0.2} w={pw * 1.06} img={img} />
            <Head t={t} text={cap(t, 1)} x={W * 0.62} y={H * 0.34} w={W * 0.31} size={mid * 0.9} />
            <Caption t={t} text={sub(t)} x={W * 0.62} y={H * 0.34 + mid * 2.4} w={W * 0.3} size={small} />
          </>
        )
      if (s === 2)
        return (
          <>
            <div style={{ position: 'absolute', left: 0, top: H * 0.08, width: W, height: H * 0.62, overflow: 'hidden', zIndex: 3 }}>
              <Phone t={t} x={-W * 0.15} y={-H * 0.05} w={W * 1.05} shadow="none" img={img} />
            </div>
            <Head t={t} text={cap(t, 2)} x={m} y={H * 0.76} w={W - m * 2} size={mid * 0.8} align="center" />
          </>
        )
      if (s === 3)
        return (
          <>
            <Phone t={t} x={W * 0.06} y={H * 0.24} w={pw * 0.8} rotate={-t.device.tilt * 0.6} img={img} />
            <Phone t={t} x={W * 0.56} y={H * 0.24} w={pw * 0.8} rotate={t.device.tilt * 0.6} img={img} />
            <Head t={t} text={cap(t, 3)} x={W * 0.3} y={H * 0.08} w={W * 0.4} size={mid * 0.8} align="center" />
          </>
        )
      return (
        <>
          <Head t={t} text={cap(t, 4)} x={m} y={H * 0.14} w={W - m * 2} size={mid} align="center" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Phone key={i} t={t} x={m + i * (W * 0.175)} y={H * 0.4} w={W * 0.13} shadow="none" img={img} />
          ))}
          <Icon t={t} x={W / 2 - W * 0.06} y={H * 0.74} size={W * 0.12} />
        </>
      )
    default:
      return null
  }
}

/** A slide is the field plus its composition; the strip and the preview both use this. */
export function TemplateSlide(props: {
  t: Template
  index: number
  W: number
  H: number
  img?: string
  copy?: SlideCopy
  roles?: PaletteRoles
}) {
  const t = props.roles ? { ...props.t, roles: { ...props.t.roles, ...props.roles } } : props.t
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: props.t.roles.base }}>
      <Field t={t} W={props.W} H={props.H} />
      <Composition {...props} t={t} />
    </div>
  )
}
