import { useEffect } from 'react'
import { TEMPLATES } from '../data/templates'
import { materialiseSlide } from '../lib/materialise'

const FLOOR = 0.045

/** Headline box and character budget per slide, derived from where the type sits. */
export function BoxesPage() {
  useEffect(() => {
    void (async () => {
      const out: Array<{ t: string; s: number; box: [number, number, number, number] | null; chars: number; why?: string }> = []
      for (const t of TEMPLATES) {
        for (let s = 0; s < 5; s++) {
          const els = await materialiseSlide(t, s, t.sample.headlines)
          const heads = els.filter((e) => e.role === 'headline')
          if (!heads.length) {
            out.push({ t: t.id, s: s + 1, box: null, chars: 0, why: 'no headline object' })
            continue
          }
          const h = heads[0]
          if ((h.rotate ?? 0) !== 0) {
            out.push({ t: t.id, s: s + 1, box: [h.x, h.y, h.w, h.h], chars: 0, why: `rotated ${h.rotate}` })
            continue
          }
          const box: [number, number, number, number] = [h.x, h.y, h.w, h.h]
          const chars = Math.floor((h.w * 1320) / (0.52 * FLOOR * 1320))
          out.push({ t: t.id, s: s + 1, box, chars })
        }
      }
      const w = window as unknown as { __boxes?: unknown; __boxesDone?: boolean }
      w.__boxes = out
      w.__boxesDone = true
    })()
  }, [])
  return <div style={{ padding: 20, fontFamily: 'monospace' }}>measuring…</div>
}
