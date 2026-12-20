import { useEffect, useRef, useState } from 'react'
import { TEMPLATES } from '../data/templates'
import { TemplateSlide } from '../components/templates/TemplateSlide'
import { ElementCanvas } from '../components/canvas/ElementCanvas'
import { materialiseSlide } from '../lib/materialise'
import { resolvePalette } from '../data/palettes'
import { newDoc } from '../lib/project'
import type { SlideElement } from '../types'

const W = 1320
const H = 2868

const fmt = { id: 'ios-69', label: '', short: '', platform: 'ios', kind: 'phone', family: 'appstore', w: W, h: H, note: '' } as const

function collect(root: HTMLElement) {
  const sbox = root.getBoundingClientRect()
  return Array.from(root.querySelectorAll<HTMLElement>('[data-text],[data-device],[data-photo],[data-icon],[data-element]')).map((el) => {
    const b = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return {
      kind: el.hasAttribute('data-device') || el.getAttribute('data-role') === 'device'
        ? 'device'
        : el.hasAttribute('data-photo') || el.getAttribute('data-role') === 'photo'
          ? 'photo'
          : el.hasAttribute('data-icon') || el.getAttribute('data-role') === 'icon'
            ? 'icon'
            : 'text',
      text: (el.textContent || '').trim().slice(0, 60),
      x: b.left - sbox.left,
      y: b.top - sbox.top,
      w: b.width,
      h: b.height,
      size: parseFloat(cs.fontSize),
      weight: cs.fontWeight,
      transform: cs.textTransform,
      family: cs.fontFamily,
    }
  })
}

/**
 * Structural gate: the template's own render against the same slide drawn from
 * its materialised objects. Fails on a missing element, a displaced element, a
 * wrong size, a wrong case or a wrong weight. Antialiasing is irrelevant here.
 */
export function DiffPage() {
  const [i, setI] = useState(0)
  const [elements, setElements] = useState<SlideElement[] | null>(null)
  const a = useRef<HTMLDivElement>(null)
  const b = useRef<HTMLDivElement>(null)
  // Two passes: the template's own copy, then a headline long enough to change
  // the line count, which changes the layout the capture is measuring.
  const LONG = 'A much longer headline about this app that wraps onto three lines and then keeps going'
  const flat = TEMPLATES.flatMap((t) =>
    [0, 1, 2, 3, 4].flatMap((s) => [
      { t, s, long: false, headlines: t.sample.headlines },
      { t, s, long: true, headlines: [LONG, LONG, LONG, LONG, LONG] },
    ]),
  )

  useEffect(() => {
    let alive = true
    const cur = flat[i]
    void materialiseSlide(cur.t, cur.s, cur.headlines).then((els) => {
      if (alive) setElements(els)
    })
    return () => {
      alive = false
    }
  }, [i])

  useEffect(() => {
    if (!elements || !a.current || !b.current) return
    let alive = true
    const cur = flat[i]
    void (async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))))
      if (!alive) return
      const A = collect(a.current!)
      const B = collect(b.current!)
      const issues: string[] = []
      if (A.length !== B.length) issues.push(`count ${A.length} vs ${B.length}`)
      A.forEach((ea, idx) => {
        // Objects are materialised in the same order the template paints them, so
        // compare by index: matching by text pairs the wrong device when two
        // devices carry the same screen.
        const match = B[idx]
        if (!match) {
          issues.push(`missing ${ea.kind} "${ea.text.slice(0, 24)}"`)
          return
        }
        if (match.kind !== ea.kind) issues.push(`kind ${ea.kind}->${match.kind}`)
        if (Math.abs(match.x - ea.x) > 2 || Math.abs(match.y - ea.y) > 2) issues.push(`moved "${ea.text.slice(0, 18)}" ${Math.round(match.x - ea.x)},${Math.round(match.y - ea.y)}`)
        if (Math.abs(match.w - ea.w) > 2) issues.push(`width "${ea.text.slice(0, 18)}" ${Math.round(match.w - ea.w)}`)
        if (ea.kind === 'text') {
          if (Math.abs(match.size - ea.size) > 1) issues.push(`size "${ea.text.slice(0, 18)}" ${ea.size.toFixed(1)}->${match.size.toFixed(1)}`)
          if (match.weight !== ea.weight) issues.push(`weight "${ea.text.slice(0, 18)}" ${ea.weight}->${match.weight}`)
          if (match.transform !== ea.transform) issues.push(`case "${ea.text.slice(0, 18)}" ${ea.transform}->${match.transform}`)
        }
      })
      const w = window as unknown as { __diff?: unknown[]; __diffDone?: boolean }
      if (!w.__diff) w.__diff = []
      w.__diff.push({
        name: `${cur.t.id}-s${cur.s + 1}${cur.long ? '-long' : ''}`,
        issues,
        a: A.map((x) => `${x.kind}:${x.text.slice(0, 14)}@${Math.round(x.x)},${Math.round(x.y)}`),
        b: B.map((x) => `${x.kind}:${x.text.slice(0, 14)}@${Math.round(x.x)},${Math.round(x.y)}`),
      })
      if (!alive) return
      if (i + 1 < flat.length) setI(i + 1)
      else w.__diffDone = true
    })()
    return () => {
      alive = false
    }
  }, [elements])

  const cur = flat[i]
  const doc = newDoc({ appName: cur.t.sample.app, prompt: '', platform: 'ios', images: [] })
  return (
    <div style={{ position: 'fixed', left: 0, top: 0, width: W * 2 + 40, height: H, overflow: 'hidden', background: '#fff' }}>
      <div ref={a} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
        <TemplateSlide t={cur.t} index={cur.s} W={W} H={H} copy={cur.long ? { headlines: cur.headlines } : undefined} />
      </div>
      <div ref={b} style={{ position: 'absolute', left: W + 40, top: 0, width: W, height: H }}>
        {elements ? <ElementCanvas doc={doc} elements={elements} format={fmt} palette={resolvePalette(doc)} images={{}} /> : null}
      </div>
    </div>
  )
}
