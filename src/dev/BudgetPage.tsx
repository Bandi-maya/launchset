import { useEffect, useState } from 'react'
import { DescriptorSlide } from '../components/templates/DescriptorSlide'
import { DESCRIPTORS } from '../data/descriptors'
import { TEMPLATES } from '../data/templates'

/**
 * Drives one descriptor slide at a time under a copy the harness supplies, and
 * reports what actually collided. The harness owns the loop so a bisect is a
 * series of synchronous measurements, not a React round trip per step.
 */
export function BudgetPage() {
  const [id, setId] = useState<string>('atlas')
  const [slide, setSlide] = useState(0)
  const [copy, setCopy] = useState<string | undefined>(undefined)
  const [all, setAll] = useState(false)
  const [W, setW] = useState(1320)
  const [H, setH] = useState(2868)

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>
    w.__set = (next: { id?: string; slide?: number; copy?: string; W?: number; H?: number; all?: boolean }) => {
      if (next.id) setId(next.id)
      if (next.slide != null) setSlide(next.slide)
      if (next.all != null) setAll(next.all)
      if (next.W) setW(next.W)
      if (next.H) setH(next.H)
      setCopy(next.copy)
    }
    w.__measure = () => {
      const root = document.getElementById('budget-card')
      const slideEl = root?.firstElementChild as HTMLElement | null
      if (!slideEl) return { issues: [], texts: 0 }
      const s = slideEl.getBoundingClientRect()
      const texts = Array.from(slideEl.querySelectorAll<HTMLElement>('[data-text]'))
      const devices = Array.from(slideEl.querySelectorAll<HTMLElement>('[data-device]'))
      const boxes = texts.map((el) => ({ role: el.getAttribute('data-text'), box: el.getBoundingClientRect(), color: getComputedStyle(el).color, size: parseFloat(getComputedStyle(el).fontSize) }))
      const issues: Array<{ kind: string; role: string; detail: string }> = []
      for (const b of boxes) {
        if (b.box.left < s.left - 1 || b.box.right > s.right + 1 || b.box.top < s.top - 1 || b.box.bottom > s.bottom + 1)
          issues.push({ kind: 'off-canvas', role: b.role || '', detail: `${Math.round(b.box.right - s.left)}` })
      }
      for (let a = 0; a < boxes.length; a++)
        for (let b = a + 1; b < boxes.length; b++) {
          const A = boxes[a].box
          const B = boxes[b].box
          const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left)
          const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top)
          if (ox > 4 && oy > 4) issues.push({ kind: 'text-overlap', role: `${boxes[a].role}+${boxes[b].role}`, detail: `${Math.round(ox)}x${Math.round(oy)}` })
        }
      for (const d of devices) {
        const D = d.getBoundingClientRect()
        for (const b of boxes) {
          const ox = Math.min(b.box.right, D.right) - Math.max(b.box.left, D.left)
          const oy = Math.min(b.box.bottom, D.bottom) - Math.max(b.box.top, D.top)
          if (ox > 8 && oy > 8) issues.push({ kind: 'text-on-device', role: b.role || '', detail: `${Math.round(ox)}x${Math.round(oy)}` })
        }
      }
      return { issues, texts: boxes.length, boxes: boxes.map((b) => ({ role: b.role, x: b.box.left - s.left, y: b.box.top - s.top, w: b.box.width, h: b.box.height, color: b.color })), width: s.width }
    }
    ;(window as unknown as Record<string, unknown>).__pool = Object.fromEntries(
      TEMPLATES.map((t) => [t.id, t.sample.headlines]),
    )
    ;(window as unknown as Record<string, unknown>).__ready = true
  }, [])

  const d = DESCRIPTORS[id]
  if (!d) return null
  return (
    <div id="budget-card" style={{ position: 'fixed', left: 0, top: 0, width: W, height: H, overflow: 'hidden' }}>
      <DescriptorSlide key={`${id}-${slide}-${copy ?? ''}-${W}-${all}`} d={d} index={slide} W={W} H={H} headline={copy} showAllSlots={all} />
    </div>
  )
}
