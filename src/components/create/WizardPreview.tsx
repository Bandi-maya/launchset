import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, X } from 'lucide-react'
import type { Doc, Format, ImageMeta } from '../../types'
import { MiniCanvas } from '../editor/MiniCanvas'
import { MAX_FILES, MIN_FILES } from '../../lib/image'
import { cn } from '../ui/ui'

/**
 * The right-hand pane of the wizard. It is the same width on every step so the
 * form beside it never moves, and it is the only place a step shows what the set
 * will look like instead of describing it.
 */
export function PreviewPane({
  label,
  children,
  caption,
}: {
  label: string
  children: React.ReactNode
  caption?: React.ReactNode
}) {
  return (
    <section
      aria-label={label}
      className="rounded-2xl border border-[#e2e8f0] bg-white/70 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-sm"
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">{label}</h2>
        {caption ? <span className="text-[10.5px] text-[#64748b]">{caption}</span> : null}
      </div>
      {children}
    </section>
  )
}

/** One screen of the set, drawn by the same renderer the editor and the export use. */
export function ScreenPreview({
  doc,
  screen,
  format,
  image,
  index,
  total,
  width = 268,
}: {
  doc: Doc
  screen: Doc['screens'][number] | null
  format: Format
  image?: ImageMeta
  index: number
  total: number
  width?: number
}) {
  if (!screen) {
    return (
      <div
        className="mx-auto flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#d8dee7] bg-[#fafbfc] text-center"
        style={{ width, height: width * (format.h / format.w) }}
      >
        <ImageIcon size={20} className="text-[#94a3b8]" aria-hidden />
        <p className="max-w-[170px] text-[11px] leading-[1.45] text-[#64748b]">
          Add your screenshots and this becomes the first screen of the set.
        </p>
      </div>
    )
  }
  return (
    <div className="mx-auto w-fit rounded-[10px] p-1 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.5)] ring-1 ring-[#0f172a]/8">
      <MiniCanvas
        doc={doc}
        screen={screen}
        format={format}
        image={image}
        index={index}
        total={total}
        width={width}
        radius={7}
      />
    </div>
  )
}

/**
 * The deck: every slot of the set at a size you can tell two dark screens apart
 * in, in the order they will export. Slots fill in order, reorder by dragging a
 * filled one, and an empty slot is the way to add the next screenshot.
 */
export function SlotGrid({
  images,
  onPick,
  onRemove,
  onMove,
  columns = 5,
}: {
  images: ImageMeta[]
  onPick: () => void
  onRemove: (id: string) => void
  onMove: (from: number, to: number) => void
  columns?: number
}) {
  const dragFrom = { current: null as number | null }
  const dragTo = { current: null as number | null }

  const startDrag = (event: React.PointerEvent, index: number) => {
    event.preventDefault()
    dragFrom.current = index
    dragTo.current = index
    const move = (e: PointerEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-slot]') as HTMLElement | null
      if (!el) return
      const to = Number(el.dataset.slot)
      if (!Number.isNaN(to)) dragTo.current = to
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      const from = dragFrom.current
      const to = dragTo.current
      dragFrom.current = null
      dragTo.current = null
      if (from !== null && to !== null && from !== to) onMove(from, to)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <div
      className="grid w-full gap-2"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      role="list"
      aria-label="Screenshots in this set"
    >
      {Array.from({ length: MAX_FILES }, (_, i) => {
        const img = images[i]
        if (!img) {
          const isNext = i === images.length
          return (
            <button
              key={`empty-${i}`}
              data-slot={i}
              onClick={onPick}
              disabled={!isNext}
              role="listitem"
              aria-label={`Empty slot ${i + 1}${isNext ? ', add a screenshot' : ''}`}
              className={cn(
                'flex aspect-[9/19.5] min-w-0 flex-col items-center justify-center rounded-lg border border-dashed text-[10px] tabular-nums transition-colors',
                isNext
                  ? 'border-[#c7d2e0] bg-white text-[#64748b] hover:border-[#2563eb] hover:text-[#2563eb]'
                  : 'border-[#e6eaf0] bg-[#fafbfc] text-[#c3cbd6]',
              )}
            >
              {isNext ? <Plus size={13} aria-hidden /> : String(i + 1).padStart(2, '0')}
            </button>
          )
        }
        return (
          <div
            key={img.id}
            data-slot={i}
            role="listitem"
            className="group relative min-w-0 overflow-hidden rounded-lg bg-[#f4f5f7] ring-1 ring-[#e2e8f0]"
          >
            <button
              onPointerDown={(e) => startDrag(e, i)}
              aria-label={`Screenshot ${i + 1}, drag to reorder`}
              className="block w-full cursor-grab touch-none active:cursor-grabbing"
            >
              <img
                src={img.dataUrl}
                alt={`Screenshot ${i + 1}`}
                className="aspect-[9/19.5] w-full object-cover"
                draggable={false}
              />
            </button>
            <span className="pointer-events-none absolute left-1 top-1 flex h-4 min-w-4 items-center justify-center rounded bg-[#0f172a]/75 px-1 text-[9px] font-semibold tabular-nums text-white">
              {i + 1}
            </span>
            <div className="absolute right-0.5 top-0.5 flex flex-col gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
              <button
                onClick={() => onRemove(img.id)}
                aria-label={`Remove screenshot ${i + 1}`}
                className="flex h-5 w-5 items-center justify-center rounded bg-white/90 text-[#475569] shadow-sm hover:text-[#dc2626]"
              >
                <X size={11} aria-hidden />
              </button>
              <button
                onClick={() => onMove(i, Math.max(0, i - 1))}
                disabled={i === 0}
                aria-label={`Move screenshot ${i + 1} earlier`}
                className="flex h-5 w-5 items-center justify-center rounded bg-white/90 text-[#475569] shadow-sm hover:text-[#0f172a] disabled:opacity-40"
              >
                <ArrowUp size={11} aria-hidden />
              </button>
              <button
                onClick={() => onMove(i, Math.min(images.length - 1, i + 1))}
                disabled={i === images.length - 1}
                aria-label={`Move screenshot ${i + 1} later`}
                className="flex h-5 w-5 items-center justify-center rounded bg-white/90 text-[#475569] shadow-sm hover:text-[#0f172a] disabled:opacity-40"
              >
                <ArrowDown size={11} aria-hidden />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function deckCount(images: number): string {
  const room = MAX_FILES - images
  if (!images) return `None of ${MAX_FILES} added · ${MIN_FILES} minimum`
  return `${images} of ${MAX_FILES} added · up to ${room} more`
}
