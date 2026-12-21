import { forwardRef, type CSSProperties } from 'react'
import type { Doc, Format, ImageMeta, LayoutId, Palette, ScreenDoc } from '../../types'
import { PALETTE_BY_ID, gradientCss, resolvePalette } from '../../data/palettes'
import { clampWeight, fontFor, type FontOption } from '../../data/layouts'
import { Device } from './Device'
import { Decor, type DecorKind } from './Decor'
import { MockScreen, type MockKind } from './MockScreen'
import { ScreenLayers } from './Layers'
import { deviceRatio, frameForFormat, type Frame } from '../../data/frames'
import { DESCRIPTORS } from '../../data/descriptors'
import { DescriptorSlide } from '../templates/DescriptorSlide'
import { backgroundFor, cssFrom } from '../../lib/background'
import { HighlightProvider, HighlightedText } from './HighlightedText'
import type { HighlightGround } from '../../lib/highlight'

export interface ScreenCanvasProps {
  doc: Doc
  screen: ScreenDoc
  format: Format
  image?: ImageMeta
  bgImage?: ImageMeta
  index: number
  total: number
  className?: string
  decor?: DecorKind
  mock?: MockKind
}

interface Ctx {
  W: number
  H: number
  pad: number
  p: Palette
  gradient: boolean
  headline: string
  sub: string
  appName: string
  font: FontOption
  src?: string
  aspect: number
  mode: 'framed' | 'bare'
  frame: Frame
  index: number
  total: number
  layout: LayoutId
  decor: DecorKind
  screenNode?: React.ReactNode
}

const line = (n: number) => ({ lineHeight: n })

function Text({
  x,
  y,
  w,
  size,
  align = 'left',
  color,
  text,
  font,
  lh = 1.04,
  weight,
  tracking,
  style,
  zIndex = 3,
  mark,
}: {
  x: number
  y: number
  w: number
  size: number
  align?: 'left' | 'center' | 'right'
  color: string
  text: string
  font: FontOption
  lh?: number
  weight?: number
  tracking?: string
  style?: CSSProperties
  zIndex?: number
  mark?: boolean
}) {
  return (
    <div
      data-headline={mark ? 'true' : undefined}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        fontFamily: font.css,
        fontWeight: weight ?? font.weight,
        fontSize: size,
        letterSpacing: tracking ?? font.tracking,
        color,
        textAlign: align,
        whiteSpace: 'pre-wrap',
        textWrap: 'balance',
        ...line(Math.max(lh, font.leading ?? 1)),
        zIndex,
        ...style,
      }}
    >
      <HighlightedText text={text} enabled={!!mark} />
    </div>
  )
}

function Glow({ cx, cy, r, color, opacity = 1 }: { cx: number; cy: number; r: number; color: string; opacity?: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle at center, ${color} 0%, transparent 68%)`,
        opacity,
        zIndex: 0,
      }}
    />
  )
}

function Rule({ x, y, w, h, color, zIndex = 3 }: { x: number; y: number; w: number; h: number; color: string; zIndex?: number }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: 999, zIndex }} />
  )
}


/** Long headlines step down a size instead of overflowing the canvas. */
function typeScale(text: string): number {
  const chars = text.replace(/\s+/g, ' ').trim().length
  if (chars <= 26) return 1.08
  if (chars <= 46) return 1
  if (chars <= 66) return 0.87
  if (chars <= 92) return 0.75
  return 0.64
}

function fitWidth(ctx: Ctx, top: number, bleed: number, maxFrac: number, minFrac = 0.42): number {
  const ratio = deviceRatio(ctx.frame, ctx.mode, ctx.aspect)
  const available = ctx.H + bleed - top
  const w = available / ratio
  return Math.max(ctx.W * minFrac, Math.min(ctx.W * maxFrac, w))
}

function ScenePortrait({ ctx }: { ctx: Ctx }) {
  const { W, H, pad, p, headline, sub, font, src, aspect, mode, frame, index, total, layout } = ctx
  const ink = p.ink
  const soft = p.inkSoft
  const accent = p.accent
  const dark = p.tone === 'dark'
  const tf = typeScale(headline)
  const hs = (f: number) => W * f
  const hsT = (f: number) => W * f * tf

  switch (layout) {
    case 'panorama': {
      const top = H * 0.3
      const dw = fitWidth(ctx, top, H * 0.02, 0.82)
      return (
        <>
          <Glow cx={W * 0.15} cy={H * 0.78} r={W * 0.7} color={p.glow} opacity={0.8} />
          <Rule x={pad} y={H * 0.105} w={W * 0.1} h={hs(0.008)} color={accent} />
          <Text x={pad} y={H * 0.135} w={W * 0.66} size={hsT(0.092)} color={ink} text={headline} font={font} mark lh={1.03} />
          {sub ? (
            <Text x={pad} y={H * 0.79} w={W * 0.56} size={hs(0.032)} color={soft} text={sub} font={font} weight={400} lh={1.35} />
          ) : null}
          {ctx.appName ? <div
            style={{
              position: 'absolute',
              left: pad,
              top: H * 0.885,
              fontFamily: font.css,
              fontSize: hs(0.024),
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: soft,
              zIndex: 3,
            }}
          >
            {ctx.appName}
          </div> : null}
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={W * 0.43}
            top={top}
            rotate={7}
            tone={p.tone}
            shadow="strong"
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
    case 'duo': {
      const backW = W * 0.64
      const frontTop = H * 0.345
      const frontW = fitWidth(ctx, frontTop, H * 0.03, 0.66)
      return (
        <>
          <Glow cx={W * 0.5} cy={H * 0.72} r={W * 0.75} color={p.glow} />
          <Text x={pad} y={H * 0.085} w={W - pad * 2} size={hsT(0.078)} align="center" color={ink} text={headline} font={font} mark />
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={backW}
            left={-W * 0.13}
            top={H * 0.43}
            rotate={-14}
            tone={p.tone}
            shadow="soft"
            zIndex={1}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={frontW}
            left={W * 0.355}
            top={frontTop}
            rotate={5}
            tone={p.tone}
            shadow="strong"
            zIndex={2}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
    case 'bold': {
      const top = H * 0.355
      const dw = fitWidth(ctx, top, H * 0.05, 0.88)
      return (
        <>
          <Glow cx={W * 0.5} cy={H * 0.62} r={W * 0.6} color={p.glow} opacity={0.9} />
          <Text
            x={W * 0.035}
            y={H * 0.1}
            w={W * 0.93}
            size={hsT(0.14)}
            align="left"
            color={ink}
            text={headline}
            font={font}
            mark
            lh={0.94}
          />
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={(W - dw) / 2}
            top={top}
            tone={p.tone}
            shadow="strong"
            zIndex={2}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
    case 'frame': {
      const panelX = pad * 0.85
      const panelY = H * 0.05
      const panelW = W - panelX * 2
      const panelH = H * 0.9
      const top = H * 0.31
      const dw = Math.min(W * 0.6, (H + H * 0.09 - top) / deviceRatio(frame, mode, aspect))
      return (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `radial-gradient(circle at 1px 1px, ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)'} 1.5px, transparent 0)`,
              backgroundSize: `${W * 0.032}px ${W * 0.032}px`,
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: panelX,
              top: panelY,
              width: panelW,
              height: panelH,
              borderRadius: W * 0.055,
              background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.72)',
              border: `${Math.max(1, W * 0.0015)}px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.08)'}`,
              zIndex: 1,
            }}
          />
          <Text x={panelX + pad * 0.9} y={panelY + H * 0.055} w={panelW - pad * 1.8} size={hsT(0.076)} align="center" color={ink} text={headline} font={font} mark />
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={(W - dw) / 2}
            top={top}
            tone={p.tone}
            shadow="strong"
            zIndex={2}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
    case 'band': {
      const bandY = H * 0.635
      const dw = Math.min(W * 0.76, (H * 1.02 + H * 0.045) / deviceRatio(frame, mode, aspect))
      return (
        <>
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={(W - dw) / 2}
            top={-H * 0.045}
            tone={p.tone}
            shadow="strong"
            zIndex={1}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: bandY,
              width: W,
              height: H - bandY,
              background: dark ? 'rgba(0,0,0,0.46)' : 'rgba(255,255,255,0.82)',
              borderTop: `${Math.max(2, W * 0.004)}px solid ${accent}`,
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              paddingInline: pad,
              boxSizing: 'border-box',
            }}
          >
            <div
              data-headline="true"
              style={{
                fontFamily: font.css,
                fontWeight: font.weight,
                fontSize: hs(0.082),
                letterSpacing: font.tracking,
                lineHeight: 1.06,
                color: ink,
                whiteSpace: 'pre-wrap',
                textWrap: 'balance',
              }}
            >
              <HighlightedText text={headline} />
            </div>
            {sub ? (
              <div
                style={{
                  marginTop: H * 0.022,
                  fontFamily: font.css,
                  fontSize: hs(0.03),
                  lineHeight: 1.4,
                  color: soft,
                  maxWidth: W * 0.8,
                }}
              >
                {sub}
              </div>
            ) : null}
          </div>
        </>
      )
    }
    case 'split': {
      const top = -H * 0.04
      const dw = Math.min(W * 0.72, (H * 0.56) / deviceRatio(frame, mode, aspect))
      return (
        <>
          <div
            style={{
              position: 'absolute',
              left: W * 0.42,
              top: H * 0.44,
              width: W * 1.05,
              height: W * 1.05,
              borderRadius: '50%',
              border: `${Math.max(2, W * 0.003)}px solid ${accent}`,
              opacity: 0.35,
              zIndex: 0,
            }}
          />
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={W * 0.16}
            top={top}
            rotate={-6}
            tone={p.tone}
            shadow="strong"
            zIndex={1}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
          <Rule x={pad} y={H * 0.615} w={W * 0.1} h={hs(0.008)} color={accent} />
          <Text x={pad} y={H * 0.645} w={W - pad * 1.7} size={hsT(0.09)} color={ink} text={headline} font={font} mark lh={1.05} />
        </>
      )
    }
    case 'cards': {
      const top = H * 0.22
      const dw = fitWidth(ctx, top, H * 0.04, 0.68)
      const cardW = dw * 1.06
      const cardH = dw * 2.0
      const cx = (W - dw) / 2
      return (
        <>
          <Glow cx={W * 0.5} cy={H * 0.6} r={W * 0.62} color={p.glow} opacity={0.7} />
          <div
            style={{
              position: 'absolute',
              left: cx - dw * 0.09,
              top: top - dw * 0.055,
              width: cardW,
              height: cardH,
              borderRadius: dw * 0.12,
              background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.45)',
              border: `${Math.max(1, W * 0.0015)}px solid ${dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.06)'}`,
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: cx - dw * 0.045,
              top: top - dw * 0.028,
              width: cardW,
              height: cardH,
              borderRadius: dw * 0.12,
              background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.62)',
              border: `${Math.max(1, W * 0.0015)}px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.07)'}`,
              zIndex: 1,
            }}
          />
          <Text x={pad} y={H * 0.085} w={W * 0.72} size={hsT(0.078)} color={ink} text={headline} font={font} mark />
          <div
            style={{
              position: 'absolute',
              right: pad,
              top: H * 0.085,
              fontFamily: '"Space Grotesk", monospace',
              fontSize: hs(0.032),
              color: accent,
              letterSpacing: '0.12em',
              zIndex: 3,
            }}
          >
            {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
          </div>
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={cx}
            top={top}
            tone={p.tone}
            shadow="strong"
            zIndex={2}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
    case 'handheld': {
      const top = H * 0.26
      const dw = fitWidth(ctx, top, H * 0.02, 0.78)
      return (
        <>
          <Glow cx={W * 0.18} cy={H * 0.2} r={W * 0.75} color={p.glow} />
          <div
            style={{
              position: 'absolute',
              inset: W * 0.035,
              border: `${Math.max(1, W * 0.0015)}px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.10)'}`,
              borderRadius: W * 0.02,
              zIndex: 0,
            }}
          />
          <Text x={pad} y={H * 0.095} w={W * 0.6} size={hsT(0.062)} color={ink} text={headline} font={font} mark lh={1.12} />
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={W * 0.14}
            top={top}
            rotate={-8}
            tone={p.tone}
            shadow="strong"
            zIndex={2}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
    case 'label': {
      const top = H * 0.4
      const dw = fitWidth(ctx, top, H * 0.02, 0.72)
      const pillW = W * 0.42
      return (
        <>
          <Glow cx={W * 0.5} cy={H * 0.68} r={W * 0.66} color={p.glow} opacity={0.75} />
          {ctx.appName ? <div
            style={{
              position: 'absolute',
              left: (W - pillW) / 2,
              top: H * 0.085,
              width: pillW,
              height: hs(0.05),
              borderRadius: 999,
              border: `${Math.max(1, W * 0.0015)}px solid ${accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: font.css,
              fontSize: hs(0.024),
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: accent,
              zIndex: 3,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            {ctx.appName}
          </div> : null}
          <div
            style={{
              position: 'absolute',
              left: pad,
              top: H * 0.165,
              width: W - pad * 2,
              height: Math.max(1, W * 0.0012),
              background: dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)',
              zIndex: 2,
            }}
          />
          <Text x={pad} y={H * 0.2} w={W - pad * 2} size={hsT(0.086)} align="center" color={ink} text={headline} font={font} mark />
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={(W - dw) / 2}
            top={top}
            tone={p.tone}
            shadow="strong"
            zIndex={2}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
    case 'spotlight':
    default: {
      const top = H * 0.315
      const dw = fitWidth(ctx, top, H * 0.035, 0.78)
      return (
        <>
          <Glow cx={W * 0.5} cy={H * 0.6} r={W * 0.72} color={p.glow} />
          <Text x={pad} y={H * 0.1} w={W - pad * 2} size={hsT(0.086)} align="center" color={ink} text={headline} font={font} mark />
          {sub ? (
            <Text x={W * 0.15} y={H * 0.262} w={W * 0.7} size={hs(0.03)} align="center" color={soft} text={sub} font={font} weight={400} lh={1.4} />
          ) : null}
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw}
            left={(W - dw) / 2}
            top={top}
            tone={p.tone}
            shadow="strong"
            zIndex={2}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        </>
      )
    }
  }
}

function SceneLandscape({ ctx }: { ctx: Ctx }) {
  const { W, H, p, headline, sub, font, src, aspect, mode, frame, layout, index, total } = ctx
  const ink = p.ink
  const soft = p.inkSoft
  const accent = p.accent
  const dark = p.tone === 'dark'
  const ratio = deviceRatio(frame, mode, aspect)
  const tf = typeScale(headline)

  // Two arrangements: device right for most layouts, device left for Bold.
  const deviceLeft = layout === 'bold'
  const dw = Math.min(W * 0.34, (H * 1.18) / ratio)
  const deviceX = deviceLeft ? W * 0.055 : W - dw - W * 0.055
  const deviceY = layout === 'handheld' ? H * 0.1 : H * 0.15
  const textX = deviceLeft ? W * 0.52 : W * 0.065
  const textW = W * 0.42
  const textTop = layout === 'split' ? H * 0.3 : layout === 'label' ? H * 0.26 : H * 0.2

  const accentFor = () => {
    switch (layout) {
      case 'panorama':
        return <Glow cx={W * 0.75} cy={H * 0.15} r={H * 1.1} color={p.glow} />
      case 'frame':
        return (
          <div
            style={{
              position: 'absolute',
              inset: H * 0.05,
              border: `${Math.max(1, H * 0.004)}px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.10)'}`,
              borderRadius: H * 0.06,
            }}
          />
        )
      case 'band':
        return (
          <>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: W * 0.56,
                height: H,
                background: dark ? 'rgba(0,0,0,0.34)' : 'rgba(255,255,255,0.55)',
              }}
            />
            <div style={{ position: 'absolute', left: 0, top: 0, width: W * 0.008, height: H, background: accent }} />
          </>
        )
      case 'cards':
        return (
          <>
            <div
              style={{
                position: 'absolute',
                left: deviceX - dw * 0.08,
                top: deviceY - dw * 0.06,
                width: dw * 1.14,
                height: dw * 2,
                borderRadius: dw * 0.12,
                border: `${Math.max(1, H * 0.004)}px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)'}`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: textX,
                top: H * 0.12,
                fontFamily: '"Space Grotesk", monospace',
                fontSize: H * 0.042,
                letterSpacing: '0.14em',
                color: accent,
              }}
            >
              {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
            </div>
          </>
        )
      case 'split':
        return (
          <div
            style={{
              position: 'absolute',
              left: W * 0.3,
              top: -H * 0.55,
              width: H * 1.5,
              height: H * 1.5,
              borderRadius: '50%',
              border: `${Math.max(2, H * 0.005)}px solid ${accent}`,
              opacity: 0.3,
            }}
          />
        )
      case 'label':
        return ctx.appName ? (
          <div
            style={{
              position: 'absolute',
              left: textX,
              top: H * 0.15,
              height: H * 0.075,
              paddingInline: H * 0.05,
              borderRadius: 999,
              border: `${Math.max(1, H * 0.004)}px solid ${accent}`,
              display: 'flex',
              alignItems: 'center',
              color: accent,
              fontFamily: font.css,
              fontSize: H * 0.036,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              maxWidth: W * 0.4,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            {ctx.appName}
          </div>
        ) : null
      case 'duo':
        return (
          <Device
          screen={ctx.screenNode}
            src={src}
            frame={frame}
            mode={mode}
            aspect={aspect}
            width={dw * 0.92}
            left={deviceX - dw * 0.42}
            top={deviceY + H * 0.1}
            rotate={-9}
            tone={p.tone}
            shadow="soft"
            zIndex={1}
            screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
          />
        )
      case 'bold':
        return <Glow cx={W * 0.2} cy={H * 0.85} r={H * 1.2} color={p.glow} />
      case 'handheld':
        return (
          <div
            style={{
              position: 'absolute',
              inset: H * 0.04,
              border: `${Math.max(1, H * 0.004)}px solid ${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.10)'}`,
              borderRadius: H * 0.03,
            }}
          />
        )
      case 'spotlight':
      default:
        return <Glow cx={W * 0.62} cy={H * 0.8} r={H * 1.2} color={p.glow} />
    }
  }

  return (
    <>
      {accentFor()}
      <div style={{ position: 'absolute', left: textX, top: textTop, width: textW, zIndex: 3 }}>
        <div
          data-headline="true"
          style={{
            fontFamily: font.css,
            fontWeight: font.weight,
            fontSize: H * 0.118 * tf,
            letterSpacing: font.tracking,
            color: ink,
            lineHeight: 1.02,
            whiteSpace: 'pre-wrap',
            textWrap: 'balance',
          }}
        >
          <HighlightedText text={headline} />
        </div>
        {sub ? (
          <div
            style={{
              marginTop: H * 0.045,
              fontFamily: font.css,
              fontSize: H * 0.05,
              color: soft,
              lineHeight: 1.35,
              maxWidth: W * 0.4,
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
      <Device
          screen={ctx.screenNode}
        src={src}
        frame={frame}
        mode={mode}
        aspect={aspect}
        width={dw}
        left={deviceX}
        top={deviceY}
        rotate={layout === 'handheld' ? -6 : layout === 'panorama' ? 3 : 0}
        tone={p.tone}
        shadow="strong"
        zIndex={2}
        screenBorder={dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'}
      />
    </>
  )
}

export const ScreenCanvas = forwardRef<HTMLDivElement, ScreenCanvasProps>(function ScreenCanvas(
  { doc, screen, format, image, bgImage, index, total, className, decor, mock },
  ref,
) {
  const base: Palette =
    screen.paletteId && screen.paletteId !== 'custom' && PALETTE_BY_ID[screen.paletteId]
      ? PALETTE_BY_ID[screen.paletteId]
      : resolvePalette(doc)
  const palette: Palette = screen.colors
    ? {
        ...base,
        bg: (screen.colors.bg ?? base.bg) as Palette['bg'],
        ink: screen.colors.ink ?? base.ink,
        accent: screen.colors.accent ?? base.accent,
      }
    : base
  const face = fontFor(doc.fontId)
  // The doc's weight is the default for every headline; a layout that sets its
  // own weight still wins. Clamped to what the face can draw.
  const font: FontOption = { ...face, weight: clampWeight(face, doc.fontWeight) }
  const bg = bgImage
  const W = format.w
  const H = format.h
  const rawAspect = image ? image.h / image.w : 2.15
  const aspect = Math.max(1.3, Math.min(2.4, rawAspect))

  // A project made from a template draws with the template's own record. The
  // canvas, the rail and the export all come through here, so they cannot drift
  // apart: one table, the same one the gallery reads.
  const tpl = doc.templateId ? DESCRIPTORS[doc.templateId] : undefined
  if (tpl) {
    return (
      <div
        ref={ref}
        data-screen-canvas
        data-template={doc.templateId}
        className={className}
        style={{ width: W, height: H, position: 'relative', overflow: 'hidden', flex: 'none' }}
      >
        <DescriptorSlide
          d={tpl}
          index={index}
          W={W}
          H={H}
          image={image?.dataUrl}
          headline={screen.headline?.trim() ? screen.headline : undefined}
          highlight={screen.highlight}
          background={doc.background ? backgroundFor(doc.background, index, total) : null}
        />
      </div>
    )
  }

  const ctx: Ctx = {
    W,
    H,
    pad: W * 0.085,
    p: palette,
    gradient: doc.gradient,
    headline: screen.headline || ' ',
    sub: screen.sub,
    appName: doc.appName,
    font,
    src: image?.dataUrl,
    aspect,
    mode: (doc.deviceByFormat?.[format.id] ?? doc.deviceStyle) === 'bare' ? 'bare' : 'framed',
    frame: frameForFormat(format.id),
    index,
    total,
    layout: screen.layoutId ?? doc.layoutId,
    decor: (decor ?? (doc.decor as DecorKind) ?? 'none') as DecorKind,
    screenNode: image?.dataUrl ? undefined : (
      <MockScreen kind={mock ?? 'feed'} p={palette} font={font} app={doc.appName || 'App'} />
    ),
  }

  const ground: HighlightGround = {
    ink: palette.ink,
    accent: palette.accent,
    bg: Array.isArray(palette.bg) ? palette.bg[0] : palette.bg,
  }

  return (
    <HighlightProvider highlight={screen.highlight} ground={ground}>
    <div
      ref={ref}
      data-screen-canvas
      className={className}
      style={{
        width: W,
        height: H,
        position: 'relative',
        overflow: 'hidden',
        // A chosen background wins over the palette's gradient, the same rule the
        // descriptor path follows: one writer at a time, and the panel means
        // something on a canvas-drawn card too.
        ...(doc.background
          ? { ...cssFrom(backgroundFor(doc.background, index, total) ?? {}) }
          : { background: gradientCss(palette, doc.gradient) }),
        fontFamily: font.css,
        flex: 'none',
      }}
    >
      {bg ? (
        <img
          src={bg.dataUrl}
          alt=""
          data-bg-image
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
            opacity: screen.bgImageOpacity ?? 1,
          }}
        />
      ) : null}
      <Decor kind={ctx.decor} p={palette} W={W} H={H} app={doc.appName || 'A'} />
      {H > W * 1.15 ? <ScenePortrait ctx={ctx} /> : <SceneLandscape ctx={ctx} />}
      <ScreenLayers layers={screen.layers ?? []} W={W} H={H} palette={palette} font={font} />
    </div>
    </HighlightProvider>
  )
})
