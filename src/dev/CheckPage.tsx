import { useEffect, useState } from 'react'
import { TEMPLATES } from '../data/templates'
import { TemplateSlide } from '../components/templates/TemplateSlide'
import { DescriptorSlide } from '../components/templates/DescriptorSlide'
import { ORBIT, STACK } from './DescPage'
import { DESCRIPTORS } from '../data/descriptors'

/**
 * Mounts every template slide at true size, one at a time, and measures what the
 * renderer actually laid out. The build runs this and fails on any violation.
 */
const DESC: Record<string, typeof ORBIT | undefined> = { orbit: ORBIT, stack: STACK, ...DESCRIPTORS }

export function CheckPage() {
  const [i, setI] = useState(0)
  // Two passes: the template's own copy, then a long-copy pass, so a user's
  // longer headline cannot land off the artboard or over the device.
  const LONG = 'A longer headline that someone types about their own app and its features'
  const flat = TEMPLATES.flatMap((t) =>
    [0, 1, 2, 3, 4].flatMap((s) => [
      { t, s, long: false },
      { t, s, long: true },
    ]),
  )
  const W = 1320
  const H = 2868

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const root = document.getElementById('check-root')
      const slide = root?.firstElementChild as HTMLElement | null
      const issues: Array<{ id: string; slide: number; kind: string; detail: string }> = []
      const cur = flat[i]
      if (slide) {
        const sbox = slide.getBoundingClientRect()
        const texts = Array.from(slide.querySelectorAll<HTMLElement>('[data-text]'))
        const devices = Array.from(slide.querySelectorAll<HTMLElement>('[data-device]'))
        const boxes = texts.map((el) => ({ box: el.getBoundingClientRect(), size: parseFloat(getComputedStyle(el).fontSize) }))
        for (const b of boxes) {
          if (b.box.left < sbox.left - 1 || b.box.right > sbox.right + 1 || b.box.top < sbox.top - 1 || b.box.bottom > sbox.bottom + 1) {
            issues.push({ id: cur.t.id, slide: cur.s + 1, kind: 'off-canvas', detail: `${Math.round(b.box.left - sbox.left)}..${Math.round(b.box.right - sbox.left)}` })
          }
          if (b.size < W * 0.024) issues.push({ id: cur.t.id, slide: cur.s + 1, kind: 'too-small', detail: `${Math.round(b.size)}px` })
        }
        for (let a = 0; a < boxes.length; a++) {
          for (let b = a + 1; b < boxes.length; b++) {
            const A = boxes[a].box
            const B = boxes[b].box
            const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left)
            const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top)
            if (ox > 4 && oy > 4) issues.push({ id: cur.t.id, slide: cur.s + 1, kind: 'text-overlap', detail: `${Math.round(ox)}x${Math.round(oy)}` })
          }
        }
        for (const d of devices) {
          const D = d.getBoundingClientRect()
          for (const b of boxes) {
            const ox = Math.min(b.box.right, D.right) - Math.max(b.box.left, D.left)
            const oy = Math.min(b.box.bottom, D.bottom) - Math.max(b.box.top, D.top)
            if (ox > 8 && oy > 8) issues.push({ id: cur.t.id, slide: cur.s + 1, kind: 'text-on-device', detail: `${Math.round(ox)}x${Math.round(oy)}` })
          }
        }
      }
      const w = window as unknown as { __check?: unknown[]; __checkDone?: boolean }
      if (!w.__check) w.__check = []
      const fallbacks = slide ? slide.querySelectorAll('[data-fallback="true"]').length : 0
      const overflow = slide ? slide.querySelectorAll('[data-overflow="true"]').length : 0
      w.__check.push({ name: `${cur.t.id}-s${cur.s + 1}${cur.long ? '-long' : ''}`, issues, fallbacks, overflow })
      if (i + 1 < flat.length) setI(i + 1)
      else w.__checkDone = true
    })
    return () => cancelAnimationFrame(frame)
  }, [i, flat])

  const cur = flat[Math.min(i, flat.length - 1)]
  return (
    <div style={{ position: 'fixed', left: 0, top: 0, width: W, height: H, overflow: 'hidden' }} id="check-root">
      {DESC[cur.t.id] ? (
        <DescriptorSlide
          key={`${cur.t.id}-${cur.s}-${cur.long}`}
          d={DESC[cur.t.id]!}
          index={cur.s}
          W={W}
          H={H}
          headline={cur.long ? LONG : undefined}
        />
      ) : (
      <TemplateSlide
        key={`${cur.t.id}-${cur.s}-${cur.long}`}
        t={cur.t}
        index={cur.s}
        W={W}
        H={H}
        copy={cur.long ? { headlines: [LONG, LONG, LONG, LONG, LONG], caption: 'Every detail, in one place.' } : undefined}
      />
      )}
    </div>
  )
}
