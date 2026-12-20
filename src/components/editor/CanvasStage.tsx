import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus, Rotate3d, RotateCcw } from 'lucide-react'
import type { Doc, Format, ImageMeta, Layer, ScreenDoc } from '../../types'
import { ElementCanvas } from '../canvas/ElementCanvas'
import { resolvePalette } from '../../data/palettes'
import { ScreenCanvas } from '../canvas/ScreenCanvas'
import { TemplateSlide, type SlideCopy } from '../templates/TemplateSlide'
import type { Template } from '../../data/templates'
import { layerBox } from '../canvas/Layers'
import { IconButton, cn } from '../ui/ui'
import { STRAIGHT, TiltStage, isStraight, type TiltRotation } from './TiltStage'

export function CanvasStage({
  doc,
  screen,
  format,
  image,
  index,
  total,
  onIndex,
  canvasRef,
  bgImage,
  selectedLayerId,
  onSelectLayer,
  onMoveLayer,
  template,
  copy,
  images,
}: {
  doc: Doc
  screen: ScreenDoc
  format: Format
  image?: ImageMeta
  index: number
  total: number
  onIndex: (i: number) => void
  canvasRef: React.RefObject<HTMLDivElement | null>
  bgImage?: ImageMeta
  selectedLayerId: string | null
  onSelectLayer: (id: string | null) => void
  onMoveLayer: (id: string, x: number, y: number) => void
  template?: Template
  copy?: SlideCopy
  images?: Record<string, ImageMeta>
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState<number | null>(null)
  // Flat is the default. Tilt is a way of looking at the card, not a mode of it,
  // so it lives in view state and never reaches the document.
  const [tilt, setTilt] = useState(false)
  const [tiltRotation, setTiltRotation] = useState<TiltRotation>(STRAIGHT)

  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      setBox({ w: rect.width, h: rect.height })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    setZoom(null)
  }, [format.id])

  const pad = 28
  const fit = Math.min(
    Math.max(0.02, (box.w - pad * 2) / format.w),
    Math.max(0.02, (box.h - pad * 2) / format.h),
  )
  // A turned card projects wider than its box and drops a shadow under itself,
  // so the fit gives back a tenth of the stage to keep it off the edges.
  const base = tilt ? fit * 0.86 : fit
  const scale = zoom ?? base
  const displayW = format.w * scale
  const displayH = format.h * scale
  const tone = resolvePalette(doc).tone

  const layers: Layer[] = screen.layers ?? []

  const startLayerDrag = (event: React.PointerEvent, layer: Layer) => {
    event.stopPropagation()
    event.preventDefault()
    onSelectLayer(layer.id)
    const startX = event.clientX
    const startY = event.clientY
    const originX = layer.x
    const originY = layer.y
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - startX) / scale / format.w
      const dy = (e.clientY - startY) / scale / format.h
      onMoveLayer(layer.id, Math.max(0, Math.min(0.98, originX + dx)), Math.max(0, Math.min(0.98, originY + dy)))
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const zoomBy = useCallback(
    (factor: number) => {
      setZoom(Math.min(2, Math.max(0.05, (zoom ?? base) * factor)))
    },
    [base, zoom],
  )

  const card = (
    <div style={{ width: format.w, height: format.h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      {screen.elements?.length ? (
        <div ref={canvasRef} data-screen-canvas>
          <ElementCanvas
            doc={doc}
            elements={screen.elements}
            format={format}
            palette={resolvePalette(doc)}
            images={images ?? {}}
          />
        </div>
      ) : template ? (
        <div ref={canvasRef} data-screen-canvas>
          <TemplateSlide t={template} index={index} W={format.w} H={format.h} img={image?.dataUrl} copy={copy} />
        </div>
      ) : (
        <ScreenCanvas
          ref={canvasRef}
          doc={doc}
          screen={screen}
          format={format}
          image={image}
          bgImage={bgImage}
          index={index}
          total={total}
        />
      )}
      {/* Selection and layer dragging belong to the flat view; in tilt the whole
          card is the drag surface. */}
      {!tilt ? (
        <>
          <div style={{ position: 'absolute', inset: 0 }} onPointerDown={() => onSelectLayer(null)} aria-hidden />
          {layers.map((layer) => {
            const box = layerBox(layer, format.w, format.h)
            const selected = layer.id === selectedLayerId
            return (
              <div
                key={layer.id}
                onPointerDown={(e) => startLayerDrag(e, layer)}
                style={{
                  position: 'absolute',
                  left: box.left,
                  top: box.top,
                  width: box.width,
                  height: box.height,
                  cursor: 'move',
                  outline: selected ? `${2 / scale}px solid #2563eb` : 'none',
                  outlineOffset: `${2 / scale}px`,
                  touchAction: 'none',
                  zIndex: 7,
                }}
                aria-label={`Layer ${layer.text}`}
                role="button"
                tabIndex={0}
              />
            )
          })}
        </>
      ) : null}
    </div>
  )

  return (
    <div data-stage className="relative flex min-h-0 flex-1 flex-col bg-[#f0f1f4]">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(15,23,42,0.10) 1px, transparent 0)',
          backgroundSize: '18px 18px',
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5">
        <span className="rounded-md border border-[#e2e8f0] bg-white/90 px-1.5 py-1 text-[10.5px] font-medium text-[#475569] shadow-sm">
          {format.short}
        </span>
        <span className="rounded-md border border-[#e2e8f0] bg-white/90 px-1.5 py-1 font-mono text-[10.5px] text-[#64748b] shadow-sm">
          {format.w} × {format.h}
        </span>
      </div>

      <div ref={boxRef} className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto p-3 sm:p-6">
        {box.w > 0 &&
          (tilt ? (
            <TiltStage
              width={displayW}
              height={displayH}
              tone={tone}
              rotation={tiltRotation}
              onRotation={setTiltRotation}
            >
              {card}
            </TiltStage>
          ) : (
            <div
              style={{ width: displayW, height: displayH, flex: 'none', position: 'relative' }}
              className="rounded-[6px] shadow-[0_24px_60px_-30px_rgba(15,23,42,0.55),0_0_0_1px_rgba(15,23,42,0.06)]"
            >
              {card}
            </div>
          ))}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#e2e8f0] bg-white/80 px-3 py-1.5 backdrop-blur">
        <div className="flex items-center gap-0.5">
          <IconButton label="Previous screen" onClick={() => onIndex(Math.max(0, index - 1))} disabled={index === 0}>
            <ChevronLeft size={15} />
          </IconButton>
          <span className="min-w-[54px] text-center text-[11.5px] font-medium tabular-nums text-[#475569]">
            {index + 1} / {total}
          </span>
          <IconButton
            label="Next screen"
            onClick={() => onIndex(Math.min(total - 1, index + 1))}
            disabled={index === total - 1}
          >
            <ChevronRight size={15} />
          </IconButton>
        </div>
        <div className="flex items-center gap-1">
          <button
            data-tilt-toggle
            onClick={() => setTilt((v) => !v)}
            aria-pressed={tilt}
            title={tilt ? 'Back to the flat view' : 'See the card at a tilt'}
            className={cn(
              'inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition-colors',
              tilt
                ? 'border-[#2563eb] bg-[#eff6ff] text-[#1e3a8a]'
                : 'border-[#e2e8f0] bg-white text-[#475569] hover:border-[#cbd5e1]',
            )}
          >
            <Rotate3d size={13} aria-hidden />
            <span className="hidden sm:inline">{tilt ? 'Flat' : 'Tilt'}</span>
          </button>
          {tilt ? (
            <IconButton label="Straight on" onClick={() => setTiltRotation(STRAIGHT)} disabled={isStraight(tiltRotation)}>
              <RotateCcw size={13} />
            </IconButton>
          ) : null}
        </div>
        <div className="flex items-center gap-0.5">
          <IconButton label="Zoom out" onClick={() => zoomBy(1 / 1.25)}>
            <Minus size={14} />
          </IconButton>
          <button
            onClick={() => setZoom(Math.abs(scale - 1) < 0.005 ? null : 1)}
            title="Toggle 100%"
            aria-label={Math.abs(scale - 1) < 0.005 ? 'Zoom to fit' : 'Zoom to 100 percent'}
            className="min-w-[44px] rounded-md px-1 py-0.5 text-center text-[11px] tabular-nums text-[#64748b] hover:bg-[#0f172a]/[0.06] hover:text-[#0f172a]"
          >
            {Math.round(scale * 100)}%
          </button>
          <IconButton label="Zoom in" onClick={() => zoomBy(1.25)}>
            <Plus size={14} />
          </IconButton>
          <IconButton label="Fit to window" onClick={() => setZoom(null)} active={zoom === null}>
            <Maximize2 size={13} />
          </IconButton>
        </div>
      </div>
    </div>
  )
}
