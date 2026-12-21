import { useRef } from 'react'
import { DESCRIPTORS } from '../data/descriptors'
import { DescriptorSlide } from '../components/templates/DescriptorSlide'
import { GALLERY } from '../data/gallery'
import { setSeed } from '../lib/seed'
import { useNear, useWidth } from './ui'

const W = 1320
const H = 2868

/**
 * One slide of a descriptor, drawn at its true pixel size and scaled to the
 * element it sits in. The inner node never changes size, so the type, frames and
 * screens are the same ones the editor exports.
 */
export function ScaledSlide({
  id,
  index = 0,
  radius = 10,
  w = W,
  h = H,
  eager = false,
}: {
  id: string
  index?: number
  radius?: number
  /** The composition size: a template cover is 1320 x 2868, a format page uses the format's own pixels. */
  w?: number
  h?: number
  /** Mount straight away, for a preview that is already on screen. */
  eager?: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  const width = useWidth(box)
  const near = useNear(box)
  const d = DESCRIPTORS[id]
  const base = d?.roles?.base ?? '#101317'
  const ready = (eager || near) && d && width > 0
  return (
    <div
      ref={box}
      className="relative h-full w-full overflow-hidden"
      style={{ background: base, borderRadius: radius }}
    >
      {ready ? (
        <div aria-hidden style={{ width: w, height: h, transform: `scale(${width / w})`, transformOrigin: 'top left' }}>
          <DescriptorSlide d={d} index={index} W={w} H={h} />
        </div>
      ) : null}
    </div>
  )
}

/** Five covers from the library, side by side. */
export function CoverRow({ ids }: { ids: string[] }) {
  return (
    <div className="site-strip -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
      {ids.map((id) => {
        const t = GALLERY.find((g) => g.id === id)
        return (
          <a
            key={id}
            href="#/app/new"
            onClick={() => setSeed({ templateId: id })}
            aria-label={`Start a set with the ${t?.name ?? id} template`}
            className="group block aspect-[1320/2868] w-[46%] shrink-0 snap-start overflow-hidden rounded-[10px] ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1 hover:ring-white/30 sm:w-auto"
          >
            <ScaledSlide id={id} index={0} />
          </a>
        )
      })}
    </div>
  )
}

/**
 * The wall: every template in the gallery, its cover drawn from the same
 * descriptor the editor uses. Picking one seeds the create flow with it.
 */
export function TemplateWall({ onUse }: { onUse: (id: string) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
      {GALLERY.map((t) => (
        <li key={t.id}>
          <button
            onClick={() => {
              setSeed({ templateId: t.id })
              onUse(t.id)
            }}
            aria-label={`Start a set with the ${t.name} template`}
            className="group block w-full text-left"
          >
            <span className="block aspect-[1320/2868] overflow-hidden rounded-[10px] ring-1 ring-white/10 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-white/30">
              <ScaledSlide id={t.id} index={0} />
            </span>
            <span className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="truncate text-[12px] text-[#94a3b8] transition-colors group-hover:text-[#f5f5f7]">
                {t.name}
              </span>
              <span className="site-label hidden shrink-0 text-[9px] text-[#475569] group-hover:text-[#64748b] sm:block">
                Use
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
