import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Copy, Image as ImageIcon, Maximize2, Minus, MoreHorizontal, Plus, Trash2 } from 'lucide-react'
import type { Doc, Format, ImageMeta, ScreenDoc } from '../../types'
import { ScreenCanvas } from '../canvas/ScreenCanvas'
import { ElementCanvas } from '../canvas/ElementCanvas'
import { TemplateSlide } from '../templates/TemplateSlide'
import { resolvePalette } from '../../data/palettes'
import { layerBox } from '../canvas/Layers'
import type { Template } from '../../data/templates'
import { drawableDoc, drawableImage, drawableScreen, isLocked } from '../../lib/parts'
import { IconButton, cn } from '../ui/ui'

const GAP = 32
const PAD = 24
const BASE_H = 656

export type ArtboardActions = {
  onSelect: (index: number) => void
  onMove: (from: number, to: number) => void
  onDuplicate: (index: number) => void
  onRemove: (index: number) => void
  onAdd: () => void
  onReplace: (index: number, file: File) => void
}

/**
 * The canvas. The artboards are the screens: one row, the size you were working
 * at, scrolling sideways, with a fourth peeking at the edge. There is no rail of
 * 26px thumbnails beside it, because it showed the same screens twice at two
 * sizes and neither of them was usable.
 */
export function ArtboardRow({
  doc,
  format,
  images,
  selection,
  actions,
  canvasRef,
  selectedLayerId,
  onSelectLayer,
  onMoveLayer,
  selectedPart,
  template,
  copy,
}: {
  doc: Doc
  format: Format
  images: Record<string, ImageMeta>
  selection: number
  actions: ArtboardActions
  canvasRef: React.RefObject<HTMLDivElement | null>
  selectedLayerId: string | null
  onSelectLayer: (id: string | null) => void
  onMoveLayer: (id: string, x: number, y: number) => void
  selectedPart: string | null
  template?: Template
  copy?: { headlines: string[] }
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState<number | null>(null)
  const [menu, setMenu] = useState<string | null>(null)
  const [partBox, setPartBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const dragFrom = useRef<number | null>(null)
  const dragTo = useRef<number | null>(null)
  const dragStart = useRef({ x: 0, y: 0 })
  const dragged = useRef(false)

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

  useEffect(() => {
    if (!menu) return
    const close = () => setMenu(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [menu])

  const fitH = Math.max(180, Math.min(BASE_H, box.h - PAD * 2))
  const baseScale = fitH / format.h
  const scale = baseScale * (zoom ?? 1)
  const aw = format.w * scale
  const ah = format.h * scale
  const total = doc.screens.length
  const active = Math.min(selection, total - 1)

  // The selected part is outlined on the artboard. Only the headline carries a
  // marker from the renderer, so that is the one measured here.
  useLayoutEffect(() => {
    setPartBox(null)
    if (!selectedPart) return
    const host = canvasRef.current
    if (!host) return
    const boxOf = (node: HTMLElement | null) =>
      node ? { x: node.offsetLeft, y: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight } : null
    if (selectedPart === 'headline') {
      setPartBox(boxOf(host.querySelector('[data-headline]') as HTMLElement | null))
      return
    }
    if (selectedPart === 'screenshot') {
      // The device's screenshot is the only image in the composition that is not
      // the background, so it is the one the Screenshot row points at.
      setPartBox(boxOf(host.querySelector('img:not([data-bg-image])') as HTMLElement | null))
      return
    }
    if (selectedPart === 'background') {
      setPartBox({ x: 0, y: 0, w: format.w, h: format.h })
    }
  }, [selectedPart, active, canvasRef, doc, format.w, format.h])

  const startDrag = (event: React.PointerEvent, index: number) => {
    if (event.button !== 0) return
    dragFrom.current = index
    dragTo.current = index
    dragStart.current = { x: event.clientX, y: event.clientY }
    dragged.current = false
    const move = (e: PointerEvent) => {
      if (!dragged.current && Math.abs(e.clientX - dragStart.current.x) < 6) return
      dragged.current = true
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-artboard]') as HTMLElement | null
      if (!el) return
      const to = Number(el.dataset.artboard)
      if (!Number.isNaN(to)) dragTo.current = to
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      const from = dragFrom.current
      const to = dragTo.current
      const moved = dragged.current
      dragFrom.current = null
      dragTo.current = null
      if (moved && from !== null && to !== null && from !== to) actions.onMove(from, to)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const zoomBy = useCallback(
    (factor: number) => {
      const next = Math.min(2, Math.max(0.25, (zoom ?? 1) * factor))
      setZoom(next)
    },
    [zoom],
  )

  const scrollTo = useCallback((index: number) => {
    const el = scroller.current?.querySelector(`[data-artboard="${index}"]`) as HTMLElement | null
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [])

  useEffect(() => {
    scrollTo(active)
  }, [active, scrollTo])

  const artboard = (screen: ScreenDoc, i: number) => {
    const isActive = i === active
    const screenDoc = drawableScreen(screen)
    const docFor = drawableDoc(doc, screen)
    const image = drawableImage(screen, images[screen.imageId])
    const bgImage = screenDoc.bgImageId ? images[screenDoc.bgImageId] : undefined
    const layers = screenDoc.layers ?? []
    const layersLocked = isLocked(screen, 'layers')
    return (
      <div
        key={screen.id}
        data-artboard={i}
        className="relative shrink-0"
        style={{ width: aw }}
        onPointerDown={(e) => startDrag(e, i)}
      >
        <button
          onClick={() => {
            if (!dragged.current) actions.onSelect(i)
          }}
          aria-label={`Screen ${i + 1}${isActive ? ', selected' : ''}`}
          aria-current={isActive ? 'true' : undefined}
          className={cn(
            'block w-full overflow-hidden rounded-[8px] transition-shadow',
            isActive
              ? 'shadow-[0_0_0_2px_#2563eb,0_18px_40px_-24px_rgba(15,23,42,0.6)]'
              : 'shadow-[0_0_0_1px_rgba(15,23,42,0.10),0_10px_24px_-18px_rgba(15,23,42,0.45)] hover:shadow-[0_0_0_1px_rgba(15,23,42,0.22),0_10px_24px_-18px_rgba(15,23,42,0.45)]',
          )}
          style={{ width: aw, height: ah }}
        >
          <div style={{ width: format.w, height: format.h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            {screen.elements?.length ? (
              <div ref={isActive ? canvasRef : undefined} data-screen-canvas>
                <ElementCanvas
                  doc={docFor}
                  elements={screen.elements}
                  format={format}
                  palette={resolvePalette(docFor)}
                  images={images}
                />
              </div>
            ) : template ? (
              <div ref={isActive ? canvasRef : undefined} data-screen-canvas>
                <TemplateSlide
                  t={template}
                  index={i}
                  W={format.w}
                  H={format.h}
                  img={image?.dataUrl}
                  copy={copy ?? { headlines: doc.screens.map((s) => s.headline || '') }}
                />
              </div>
            ) : (
              <ScreenCanvas
                ref={isActive ? canvasRef : undefined}
                doc={docFor}
                screen={screenDoc}
                format={format}
                image={image}
                bgImage={bgImage}
                index={i}
                total={total}
              />
            )}
            {isActive && !layersLocked
              ? layers.map((layer) => {
                  const lbox = layerBox(layer, format.w, format.h)
                  const selected = layer.id === selectedLayerId
                  return (
                    <div
                      key={layer.id}
                      onPointerDown={(e) => {
                        e.stopPropagation()
                        e.preventDefault()
                        onSelectLayer(layer.id)
                        const startX = e.clientX
                        const startY = e.clientY
                        const originX = layer.x
                        const originY = layer.y
                        const move = (ev: PointerEvent) => {
                          const dx = (ev.clientX - startX) / scale / format.w
                          const dy = (ev.clientY - startY) / scale / format.h
                          onMoveLayer(
                            layer.id,
                            Math.max(0, Math.min(0.98, originX + dx)),
                            Math.max(0, Math.min(0.98, originY + dy)),
                          )
                        }
                        const up = () => {
                          window.removeEventListener('pointermove', move)
                          window.removeEventListener('pointerup', up)
                        }
                        window.addEventListener('pointermove', move)
                        window.addEventListener('pointerup', up)
                      }}
                      style={{
                        position: 'absolute',
                        left: lbox.left,
                        top: lbox.top,
                        width: lbox.width,
                        height: lbox.height,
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
                })
              : null}
            {isActive && partBox ? (
              <div
                aria-hidden
                style={{
                  position: 'absolute',
                  left: partBox.x,
                  top: partBox.y,
                  width: partBox.w,
                  height: partBox.h,
                  outline: `${2 / scale}px solid #2563eb`,
                  outlineOffset: `${3 / scale}px`,
                  borderRadius: 2 / scale,
                  zIndex: 8,
                  pointerEvents: 'none',
                }}
              />
            ) : null}
          </div>
        </button>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-1.5">
          <span
            className={cn(
              'flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[10px] font-semibold tabular-nums shadow-sm',
              isActive ? 'bg-[#2563eb] text-white' : 'bg-white/90 text-[#475569]',
            )}
          >
            {i + 1}
          </span>
          <div className="pointer-events-auto relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setMenu(menu === screen.id ? null : screen.id)
              }}
              aria-label={`Actions for screen ${i + 1}`}
              aria-expanded={menu === screen.id}
              className="flex h-5 w-5 items-center justify-center rounded-md bg-white/90 text-[#475569] shadow-sm hover:text-[#0f172a]"
            >
              <MoreHorizontal size={12} aria-hidden />
            </button>
            {menu === screen.id ? (
              <div className="absolute right-0 top-6 z-30 w-44 overflow-hidden rounded-lg border border-[#e2e8f0] bg-white py-1 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.35)]">
                <label className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] text-[#334155] hover:bg-[#f8fafc]">
                  <ImageIcon size={12} aria-hidden />
                  Replace screenshot
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    aria-label={`Replace screenshot ${i + 1}`}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      setMenu(null)
                      if (file) actions.onReplace(i, file)
                    }}
                  />
                </label>
                <button
                  onClick={() => {
                    setMenu(null)
                    actions.onDuplicate(i)
                  }}
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] text-[#334155] hover:bg-[#f8fafc]"
                >
                  <Copy size={12} aria-hidden />
                  Duplicate
                </button>
                <button
                  onClick={() => {
                    setMenu(null)
                    actions.onMove(i, i - 1)
                  }}
                  disabled={i === 0}
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] text-[#334155] hover:bg-[#f8fafc] disabled:opacity-40"
                >
                  <ArrowLeft size={12} aria-hidden />
                  Move earlier
                </button>
                <button
                  onClick={() => {
                    setMenu(null)
                    actions.onMove(i, i + 1)
                  }}
                  disabled={i === total - 1}
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] text-[#334155] hover:bg-[#f8fafc] disabled:opacity-40"
                >
                  <ArrowRight size={12} aria-hidden />
                  Move later
                </button>
                <div className="my-1 h-px bg-[#f1f5f9]" />
                <button
                  onClick={() => {
                    setMenu(null)
                    actions.onRemove(i)
                  }}
                  disabled={total <= 1}
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] text-[#dc2626] hover:bg-[#fef2f2] disabled:opacity-40"
                >
                  <Trash2 size={12} aria-hidden />
                  Delete screen
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    )
  }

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
      <div className="pointer-events-none absolute left-3 top-3 z-10 hidden items-center gap-1.5 sm:flex">
        <span className="rounded-md border border-[#e2e8f0] bg-white/90 px-1.5 py-1 text-[10.5px] font-medium text-[#475569] shadow-sm">
          {format.short}
        </span>
        <span className="rounded-md border border-[#e2e8f0] bg-white/90 px-1.5 py-1 font-mono text-[10.5px] text-[#64748b] shadow-sm">
          {format.w} × {format.h}
        </span>
      </div>

      <div ref={boxRef} className="min-h-0 flex-1">
        <div
          ref={scroller}
          className="thin-scroll flex h-full items-center overflow-x-auto overflow-y-hidden"
          style={{ gap: GAP, paddingLeft: PAD, paddingRight: PAD }}
        >
          {box.w > 0 ? doc.screens.map((s, i) => artboard(s, i)) : null}
          {box.w > 0 ? (
            <button
              onClick={actions.onAdd}
              style={{ width: Math.max(96, aw * 0.34), height: ah }}
              className="flex shrink-0 flex-col items-center justify-center gap-2 rounded-[8px] border border-dashed border-[#c7d2e0] text-[11.5px] font-medium text-[#64748b] transition-colors hover:border-[#2563eb] hover:text-[#2563eb]"
            >
              <Plus size={16} aria-hidden />
              Add screen
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#e2e8f0] bg-white/80 px-3 py-1.5 backdrop-blur">
        <div className="flex items-center gap-0.5">
          <IconButton label="Previous screen" onClick={() => actions.onSelect(Math.max(0, active - 1))} disabled={active === 0}>
            <ArrowLeft size={15} />
          </IconButton>
          <span className="min-w-[54px] text-center text-[11.5px] font-medium tabular-nums text-[#475569]">
            {active + 1} / {total}
          </span>
          <IconButton
            label="Next screen"
            onClick={() => actions.onSelect(Math.min(total - 1, active + 1))}
            disabled={active === total - 1}
          >
            <ArrowRight size={15} />
          </IconButton>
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
