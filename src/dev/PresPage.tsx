import { useEffect, useState } from 'react'
import { TEMPLATES } from '../data/templates'
import { TemplateSlide } from '../components/templates/TemplateSlide'
import { DescriptorSlide } from '../components/templates/DescriptorSlide'
import { DESCRIPTORS } from '../data/descriptors'

const W = 1320
const H = 2868
const IDS = ['atlas', 'bloom', 'tandem', 'ledger', 'halo', 'monolith', 'stack', 'frame', 'orbit', 'column', 'quarry', 'drift', 'poster', 'relay', 'chorus', 'meridian', 'loom', 'foundry', 'mosaic', 'signal', 'terrace', 'patch', 'pulse', 'veil', 'atelier', 'cascade']

function box(root: HTMLElement | null) {
  if (!root) return null
  const s = root.getBoundingClientRect()
  const rel = (v: number, base: number) => +((v / base) * 100).toFixed(2)
  // Slot to slot, never a union: a union hides which slot moved and invents
  // movement when a slot is legitimately dropped in both renders.
  const texts = Array.from(root.querySelectorAll<HTMLElement>('[data-text]')).map((el) => {
    const b = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return {
      role: el.getAttribute('data-text') || 'headline',
      text: (el.textContent || '').trim().slice(0, 40),
      x: rel(b.left - s.left, s.width),
      y: rel(b.top - s.top, s.height),
      w: rel(b.width, s.width),
      h: rel(b.height, s.height),
      size: +((parseFloat(cs.fontSize) / s.width) * 100).toFixed(3),
    }
  })
  const dev = Array.from(root.querySelectorAll<HTMLElement>('[data-device]')).map((d) => {
    const r = d.getBoundingClientRect()
    return { x: rel(r.left - s.left, s.width), y: rel(r.top - s.top, s.height), w: rel(r.width, s.width), h: rel(r.height, s.height) }
  })
  return { texts, dev }
}

export function PresPage() {
  const [out, setOut] = useState<any>({})
  useEffect(() => {
    const t = setTimeout(() => {
      const o: any = {}
      for (const id of IDS) {
        const tpl = TEMPLATES.find((x) => x.id === id)!
        o[id] = {
          current: box(document.getElementById(`pres-cur-${id}`)),
          desc: box(document.getElementById(`pres-desc-${id}`)),
          refused: !!document.querySelector(`#pres-desc-${id} [data-placement-refused]`),
          tplFound: !!tpl,
        }
      }
      ;(window as any).__pres = o
      ;(window as any).__presDone = true
      setOut(o)
    }, 900)
    return () => clearTimeout(t)
  }, [])
  return (
    <div style={{ position: 'fixed', left: 0, top: 0 }}>
      {IDS.map((id, i) => {
        const tpl = TEMPLATES.find((x) => x.id === id)!
        return (
          <div key={id} style={{ position: 'absolute', left: i * (2 * W + 80), top: 0 }}>
            <div id={`pres-cur-${id}`} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
              <TemplateSlide t={tpl} index={0} W={W} H={H} />
            </div>
            <div id={`pres-desc-${id}`} style={{ position: 'absolute', left: W + 40, top: 0, width: W, height: H }}>
              <DescriptorSlide d={DESCRIPTORS[id]} index={0} W={W} H={H} />
            </div>
          </div>
        )
      })}
      <pre style={{ display: 'none' }}>{JSON.stringify(out)}</pre>
    </div>
  )
}
