import { useEffect, useRef, useState } from 'react'
import type { Doc } from '../../types'
import { FACE_BY_ID, FACE_GROUPS, FACES, clampWeight, faceFor, weightsFor } from '../../data/fonts'
import { cn } from '../ui/ui'

/**
 * The type panel: sixteen faces, grouped by classification.
 *
 * Each tile carries a specimen chosen for that face - a single-storey g, an
 * ampersand, three digits that must not be confused - rather than the same two
 * letters sixteen times, which is what makes a type list unreadable.
 *
 * A face's file is only requested when its tile is near the viewport. Sixteen
 * variable fonts are about 900 KB together; opening the tab should cost the
 * group you are looking at, not all of them.
 */
function useNearViewport<T extends HTMLElement>(margin = '300px') {
  const ref = useRef<T | null>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin, near])
  return [ref, near] as const
}

function FaceTile({ id, selected, onPick }: { id: string; selected: boolean; onPick: () => void }) {
  const face = FACE_BY_ID[id]
  const [ref, near] = useNearViewport<HTMLButtonElement>()
  if (!face) return null
  return (
    <button
      ref={ref}
      onClick={onPick}
      aria-pressed={selected}
      title={`${face.name} - ${face.specimenNote}`}
      className={cn(
        'group relative flex h-[50px] flex-col items-center justify-center gap-[2px] overflow-hidden rounded-lg border px-1 pb-[3px] transition-colors',
        selected ? 'border-[#2563eb] bg-[#f5f9ff] shadow-[0_0_0_1px_#2563eb]' : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1]',
      )}
    >
      <span
        aria-hidden
        data-specimen={face.id}
        className="leading-none text-[#0f172a]"
        style={{
          fontFamily: near ? face.css : 'system-ui, sans-serif',
          fontWeight: face.weight,
          fontSize: face.specimen.length > 3 ? 16 : 20,
          letterSpacing: face.tracking,
          fontOpticalSizing: 'auto',
        }}
      >
        {face.specimen}
      </span>
      <span className="max-w-full truncate text-[9px] font-medium leading-none text-[#475569]">{face.name}</span>
    </button>
  )
}

export function TypefacePanel({
  doc,
  onDoc,
}: {
  doc: Doc
  onDoc: (patch: Partial<Doc>) => void
}) {
  const face = faceFor(doc.fontId)
  const inPicker = Boolean(FACE_BY_ID[doc.fontId])
  const weight = clampWeight(face, doc.fontWeight)
  const weights = weightsFor(face)
  const [previewRef, previewNear] = useNearViewport<HTMLDivElement>('0px')

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-medium text-[#475569]">{FACES.length} faces</span>
        <span className="truncate text-[10px] text-[#64748b]">{face.name}</span>
      </div>

      {!inPicker ? (
        <p className="mb-2 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2 py-1.5 text-[10px] leading-[1.4] text-[#92400e]">
          This set is drawn in {face.name}, a face its template names. Pick a face below to override it.
        </p>
      ) : null}

      <div className="space-y-2">
        {FACE_GROUPS.map((group) => {
          const faces = FACES.filter((f) => f.cls === group.cls)
          if (!faces.length) return null
          return (
            <div key={group.cls}>
              <div className="mb-0.5 flex items-baseline justify-between gap-2" title={group.blurb}>
                <span className="text-[8.5px] font-semibold uppercase tracking-[0.08em] text-[#94a3b8]">{group.cls}</span>
                <span className="text-[8.5px] text-[#b0b8c4]">{faces.length}</span>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {faces.map((f) => (
                  <FaceTile
                    key={f.id}
                    id={f.id}
                    selected={doc.fontId === f.id}
                    onPick={() => onDoc({ fontId: f.id, fontWeight: f.weight })}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-2.5">
        <div className="mb-1 flex items-baseline justify-between gap-2">
          <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-[#94a3b8]">Weight</span>
          <span className="text-[9px] text-[#b0b8c4]">
            {face.weights[0]}-{face.weights[1]}
          </span>
        </div>
        <div className="flex gap-1">
          {weights.map((w) => (
            <button
              key={w}
              onClick={() => onDoc({ fontWeight: w })}
              aria-pressed={weight === w}
              className={cn(
                'h-6 flex-1 rounded-md border text-[10px] font-medium transition-colors',
                weight === w
                  ? 'border-[#2563eb] bg-[#f5f9ff] text-[#1e3a8a]'
                  : 'border-[#e2e8f0] text-[#475569] hover:border-[#cbd5e1]',
              )}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={previewRef}
        className="mt-2.5 rounded-lg border border-[#e2e8f0] bg-[#fbfcfe] px-2.5 py-1.5"
        data-face-preview={face.id}
      >
        <div
          className="truncate leading-tight text-[#0f172a]"
          style={{
            fontFamily: previewNear ? face.css : 'system-ui, sans-serif',
            fontWeight: weight,
            fontSize: 21,
            letterSpacing: face.tracking,
            fontOpticalSizing: 'auto',
          }}
        >
          {face.specimen}
        </div>
        <p className="mt-0.5 text-[9px] leading-[1.35] text-[#64748b]">{face.specimenNote}</p>
      </div>
    </div>
  )
}
