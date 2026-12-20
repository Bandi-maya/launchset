import type { Doc, Format, ImageMeta, Palette, SlideElement } from '../../types'
import { fontFor } from '../../data/layouts'
import { MockScreen } from './MockScreen'

function fontStack(el: SlideElement, doc: Doc): string {
  const head = fontFor(doc.fontId).css
  if (el.font === 'mono') return 'ui-monospace, SFMono-Regular, Menlo, monospace'
  if (el.font === 'body') return '"Inter", system-ui, sans-serif'
  return head
}

function resolveColour(el: SlideElement, palette: Palette): string {
  const base = el.colorRole === 'accent' ? palette.accent : el.colorRole === 'base' ? palette.bg[0] : palette.ink
  return el.colorVariant === 'soft' ? `color-mix(in srgb, ${base} 72%, transparent)` : base
}

/**
 * Draws a slide from its objects. Colour resolves through the palette at paint
 * time, so a palette change recolours everything without touching the objects.
 */
export function ElementCanvas({
  doc,
  elements,
  format,
  palette,
  images,
}: {
  doc: Doc
  elements: SlideElement[]
  format: Format
  palette: Palette
  images: Record<string, ImageMeta>
}) {
  const W = format.w
  const H = format.h
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: `linear-gradient(${doc.gradient ? 180 : 0}deg, ${palette.bg[0]}, ${palette.bg[1] ?? palette.bg[0]})`,
      }}
    >
      {elements.map((el) => {
        const box = {
          position: 'absolute' as const,
          left: el.x * W,
          top: el.y * H,
          width: el.w * W,
          height: el.h * H,
          transform: el.rotate ? `rotate(${el.rotate}deg)` : undefined,
        }
        if (el.role === 'device') {
          const img = el.imageId ? images[el.imageId] : undefined
          return (
            <div
              key={el.id}
              data-element={el.id}
              data-role="device"
              style={{
                ...box,
                borderRadius: W * 0.035,
                overflow: 'hidden',
                border: `${Math.max(2, W * 0.006)}px solid ${palette.device}`,
                background: '#fff',
                boxShadow: `0 ${W * 0.02}px ${W * 0.05}px rgba(0,0,0,0.28)`,
              }}
            >
              {img ? (
                <img src={img.dataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              ) : (
                <MockScreen kind={(el.mock as never) ?? 'feed'} p={palette} font={fontFor(doc.fontId)} app={doc.appName || 'App'} />
              )}
            </div>
          )
        }
        if (el.role === 'photo') {
          return (
            <div
              key={el.id}
              data-element={el.id}
              data-role="photo"
              style={{
                ...box,
                backgroundImage: el.photo ? `url(${el.photo})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'grayscale(1) contrast(1.08) brightness(0.92)',
                backgroundColor: palette.bg[0],
              }}
            />
          )
        }
        if (el.role === 'icon') {
          return (
            <div
              key={el.id}
              data-element={el.id}
              data-role="icon"
              style={{
                ...box,
                borderRadius: W * 0.03,
                background: palette.accent,
                color: palette.bg[0],
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: (el.w * W) * 0.5,
                fontFamily: fontStack(el, doc),
              }}
            >
              {(doc.appName || 'A').slice(0, 1)}
            </div>
          )
        }
        const size = (el.size ?? 0.08) * W
        return (
          <div
            key={el.id}
            data-element={el.id}
            data-role={el.role}
            data-text={el.role === 'caption' ? 'caption' : 'headline'}
            style={{
              ...box,
              height: 'auto',
              color: resolveColour(el, palette),
              fontFamily: fontStack(el, doc),
              fontWeight: el.weight ?? 600,
              fontSize: size,
              fontStyle: el.italic ? 'italic' : undefined,
              letterSpacing: el.tracking ? el.tracking * W : undefined,
              textAlign: el.align ?? 'left',
              textTransform: (el.textTransform as React.CSSProperties['textTransform']) ?? 'none',
              lineHeight: el.lineHeight ?? 1.05,
              whiteSpace: 'pre-wrap',
              opacity: el.role === 'caption' ? 0.75 : 1,
            }}
          >
            {el.text}
          </div>
        )
      })}
    </div>
  )
}
