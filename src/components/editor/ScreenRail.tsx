import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Copy, GripVertical, Plus, Trash2 } from 'lucide-react'
import type { Doc, Format, ImageMeta } from '../../types'
import { MiniCanvas } from './MiniCanvas'
import { TemplateSlide } from '../templates/TemplateSlide'
import type { Template } from '../../data/templates'
import { IconButton, cn } from '../ui/ui'

export function ScreenRail({
  doc,
  format,
  images,
  selection,
  alsoSelected = [],
  onSelect,
  onSelectToggle,
  onSelectRange,
  onAdd,
  onDuplicate,
  onRemove,
  onMove,
  variant = 'vertical',
  hideHeader,
  template,
}: {
  doc: Doc
  format: Format
  images: Record<string, ImageMeta>
  selection: number
  /** Slides selected besides the primary one, for a paste across several. */
  alsoSelected?: number[]
  onSelect: (i: number) => void
  onSelectToggle?: (i: number) => void
  onSelectRange?: (i: number) => void
  onAdd: () => void
  onDuplicate: (i: number) => void
  onRemove: (i: number) => void
  onMove: (from: number, to: number) => void
  variant?: 'vertical' | 'strip'
  hideHeader?: boolean
  template?: Template
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const dragFrom = useRef<number | null>(null)
  const dragToRef = useRef<number | null>(null)
  const [dragTo, setDragTo] = useState<number | null>(null)
  const [menu, setMenu] = useState<string | null>(null)

  useEffect(() => {
    if (!menu) return
    const close = () => setMenu(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [menu])

  const startDrag = (event: React.PointerEvent, index: number) => {
    event.preventDefault()
    dragFrom.current = index
    dragToRef.current = index
    setDragTo(index)

    const onPointerMove = (e: PointerEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-screen-item]') as HTMLElement | null
      if (!el) return
      const to = Number(el.dataset.index)
      if (!Number.isNaN(to)) {
        dragToRef.current = to
        setDragTo(to)
      }
    }
    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      const from = dragFrom.current
      const to = dragToRef.current
      dragFrom.current = null
      dragToRef.current = null
      setDragTo(null)
      if (from !== null && to !== null && from !== to) onMove(from, to)
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  const thumb = (screen: Doc['screens'][number], i: number, width: number) =>
    template ? (
      <div
        style={{
          width,
          height: (width / format.w) * format.h,
          borderRadius: 4,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 0 0 1px rgba(15,23,42,0.10)',
        }}
      >
        <div style={{ width: format.w, height: format.h, transform: `scale(${width / format.w})`, transformOrigin: 'top left' }}>
          <TemplateSlide
            t={template}
            index={i}
            W={format.w}
            H={format.h}
            img={images[screen.imageId]?.dataUrl}
            copy={{ headlines: doc.screens.map((s) => s.headline || '').filter(Boolean) }}
          />
        </div>
      </div>
    ) : (
      <MiniCanvas
        doc={doc}
        screen={screen}
        format={format}
        image={images[screen.imageId]}
        index={i}
        total={doc.screens.length}
        width={width}
        radius={4}
      />
    )

  /**
   * Click selects one slide. Shift extends the range from it, Cmd/Ctrl adds or
   * removes one slide, so a single paste can cover several slides at once.
   */
  const pick = (e: React.MouseEvent, i: number) => {
    if (e.shiftKey && onSelectRange) {
      e.preventDefault()
      onSelectRange(i)
      return
    }
    if ((e.metaKey || e.ctrlKey) && onSelectToggle) {
      e.preventDefault()
      onSelectToggle(i)
      return
    }
    onSelect(i)
  }

  const item = (screen: Doc['screens'][number], i: number) => {
    const selected = i === selection
    const multi = !selected && alsoSelected.includes(i)
    const isDragging = dragFrom.current === i

    if (variant === 'strip') {
      return (
        <button
          key={screen.id}
          data-screen-item
          data-index={i}
          onClick={(e) => pick(e, i)}
          aria-label={`Screen ${i + 1}`}
          aria-current={selected ? 'true' : undefined}
          className={cn(
            'relative flex shrink-0 flex-col items-center gap-1 rounded-lg p-1 transition-colors',
            selected ? 'bg-[#eff6ff]' : multi ? 'bg-[#f5f9ff]' : 'hover:bg-[#f1f5f9]',
          )}
        >
          <span className={cn('rounded-[5px] p-[2px]', selected ? 'bg-[#2563eb]' : 'bg-transparent')}>
            {thumb(screen, i, 32)}
          </span>
          <span className={cn('text-[9px] font-semibold tabular-nums', selected ? 'text-[#2563eb]' : 'text-[#64748b]')}>
            {String(i + 1).padStart(2, '0')}
          </span>
        </button>
      )
    }

    return (
      <div
        key={screen.id}
        data-screen-item
        data-index={i}
        className={cn(
          'group relative flex items-center gap-2 rounded-xl border p-1.5 transition-colors',
          selected
            ? 'border-[#2563eb] bg-[#eff6ff]'
            : multi
              ? 'border-[#bfdbfe] bg-[#f5f9ff]'
              : 'border-transparent hover:border-[#e2e8f0] hover:bg-white',
          isDragging && 'opacity-50',
        )}
      >
        <button
          onPointerDown={(e) => startDrag(e, i)}
          aria-label={`Reorder screen ${i + 1}`}
          className="flex h-8 w-4 cursor-grab touch-none items-center justify-center text-[#cbd5e1] hover:text-[#64748b] active:cursor-grabbing"
        >
          <GripVertical size={13} aria-hidden />
        </button>
        <button
          onClick={(e) => pick(e, i)}
          aria-label={`Screen ${i + 1}`}
          aria-current={selected ? 'true' : undefined}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="relative">
            {thumb(screen, i, 34)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span
                className={cn(
                  'text-[10px] font-semibold tabular-nums',
                  selected ? 'text-[#2563eb]' : 'text-[#64748b]',
                )}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </span>
            <span className="mt-0.5 line-clamp-2 block text-[11px] leading-[1.35] text-[#475569]">
              {screen.headline.replace(/\n/g, ' ')}
            </span>
          </span>
        </button>
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setMenu(menu === screen.id ? null : screen.id)
            }}
            aria-label={`Options for screen ${i + 1}`}
            aria-expanded={menu === screen.id}
            className="flex h-6 w-6 items-center justify-center rounded-md text-[#64748b] opacity-0 transition-opacity hover:bg-[#f1f5f9] hover:text-[#475569] focus-visible:opacity-100 group-hover:opacity-100"
          >
            <span className="text-[13px] leading-none">···</span>
          </button>
          {menu === screen.id && (
            <div className="absolute right-0 top-7 z-20 w-40 overflow-hidden rounded-lg border border-[#e2e8f0] bg-white py-1 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.35)]">
              <MenuItem icon={<Copy size={12} />} onClick={() => { setMenu(null); onDuplicate(i) }}>
                Duplicate
              </MenuItem>
              <MenuItem icon={<ArrowUp size={12} />} disabled={i === 0} onClick={() => { setMenu(null); onMove(i, i - 1) }}>
                Move up
              </MenuItem>
              <MenuItem
                icon={<ArrowDown size={12} />}
                disabled={i === doc.screens.length - 1}
                onClick={() => { setMenu(null); onMove(i, i + 1) }}
              >
                Move down
              </MenuItem>
              <div className="my-1 h-px bg-[#f1f5f9]" />
              <MenuItem
                icon={<Trash2 size={12} />}
                danger
                disabled={doc.screens.length <= 1}
                onClick={() => { setMenu(null); onRemove(i) }}
              >
                Delete screen
              </MenuItem>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={listRef}
      className={cn(
        variant === 'vertical'
          ? 'thin-scroll flex h-full min-h-0 w-[236px] shrink-0 flex-col border-r border-[#e2e8f0] bg-[#fafbfc]'
          : 'flex w-full items-center gap-1.5 overflow-x-auto border-b border-[#e2e8f0] bg-[#fafbfc] px-2 py-1.5',
      )}
    >
      {variant === 'vertical' && !hideHeader && (
        <div className="flex items-center justify-between px-3 pb-1.5 pt-2.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">
            Screens · {doc.screens.length}
          </span>
          <IconButton label="Add screens" onClick={onAdd} className="h-6 w-6">
            <Plus size={14} />
          </IconButton>
        </div>
      )}
      <div
        className={cn(
          variant === 'vertical' ? 'thin-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2' : 'flex items-center gap-1.5',
        )}
        onDragOver={(e) => e.preventDefault()}
      >
        {doc.screens.map((s, i) => (
          <div key={s.id} className="relative">
            {dragTo === i && dragFrom.current !== null && dragFrom.current !== i && (
              <div className="absolute -top-0.5 left-1 right-1 h-0.5 rounded-full bg-[#2563eb]" aria-hidden />
            )}
            {item(s, i)}
          </div>
        ))}
        <button
          onClick={onAdd}
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#dbe1e9] text-[11px] font-medium text-[#64748b] transition-colors hover:border-[#2563eb] hover:text-[#2563eb]',
            variant === 'vertical' ? 'mt-1.5 h-9 w-full' : 'h-9 shrink-0 px-3',
          )}
        >
          <Plus size={13} aria-hidden />
          Add
        </button>
      </div>
    </div>
  )
}

function MenuItem({
  icon,
  children,
  onClick,
  danger,
  disabled,
}: {
  icon: React.ReactNode
  children: React.ReactNode
  onClick: () => void
  danger?: boolean
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] transition-colors',
        danger ? 'text-[#dc2626] hover:bg-[#fef2f2]' : 'text-[#334155] hover:bg-[#f8fafc]',
        disabled && 'cursor-not-allowed opacity-40 hover:bg-transparent',
      )}
    >
      {icon}
      {children}
    </button>
  )
}
