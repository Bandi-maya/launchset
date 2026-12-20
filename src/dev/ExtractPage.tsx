import { useEffect, useRef, useState } from 'react'
import { TEMPLATES } from '../data/templates'
import { TemplateSlide } from '../components/templates/TemplateSlide'

const W = 1320
const H = 2868

/** One-time extractor: measures the approved render's headline geometry. */
export function ExtractPage() {
  const [i, setI] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const flat = TEMPLATES.flatMap((t) => [0, 1, 2, 3, 4].map((s) => ({ t, s })))

  useEffect(() => {
    let alive = true
    const run = async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      if (!alive) return
      const root = ref.current
      if (root) {
        const s = root.getBoundingClientRect()
        const rel = (v: number, base: number) => +(v / base).toFixed(6)
        /** Inline left/top/width when the renderer set them, else the rect. */
        const boxOf = (el: HTMLElement) => {
          const r = el.getBoundingClientRect()
          const st = el.style
          const px = (v: string) => (v && v.endsWith('px') ? parseFloat(v) : null)
          const l = px(st.left)
          const t = px(st.top)
          const w = px(st.width)
          const h = px(st.height)
          const anchorRight = !st.left && !!st.right
          const tr = st.transform || getComputedStyle(el).transform
          const m = /rotate\(([-0-9.]+)deg\)/.exec(tr)
          const rad = m ? parseFloat(m[1]) : tr.startsWith('matrix(') ? (Math.atan2(parseFloat(tr.split(',')[1]), parseFloat(tr.split(',')[0])) * 180) / Math.PI : 0
          const rotated = Math.abs(rad) > 1
          if (rotated) {
            // A rotated block's bounding rect is its layout box turned sideways.
            // Read the layout box instead, so width stays the width the text was
            // set in and the rotation is reapplied by the renderer.
            const op = (el.offsetParent as HTMLElement | null) ?? el.parentElement
            const ob = op?.getBoundingClientRect() ?? s
            const ol = el.offsetLeft
            const ot = el.offsetTop
            const ow = el.offsetWidth
            const oh = el.offsetHeight
            return {
              x: rel(anchorRight ? ob.width - (ol + ow) : ol, s.width),
              y: rel(ot, s.height),
              w: rel(ow, s.width),
              h: rel(oh, s.height),
              rotate: +rad.toFixed(2),
              anchor: (anchorRight ? 'right' : 'left') as 'left' | 'right',
            }
          }
          return {
            x: rel(anchorRight ? s.right - r.right : l ?? r.left - s.left, s.width),
            y: rel(t ?? r.top - s.top, s.height),
            w: rel(w ?? r.width, s.width),
            h: h != null ? rel(h, s.height) : null,
            rotate: +rad.toFixed(2),
            anchor: (anchorRight ? 'right' : 'left') as 'left' | 'right',
          }
        }
        const bodies = Array.from(root.querySelectorAll<HTMLElement>('[data-device]')).map(boxOf)
        // A mask is a shape the type is printed inside: a circle behind a
        // headline is part of the slot, not a background.
        const shapes = Array.from(root.querySelectorAll<HTMLElement>('div'))
          .filter((el) => {
            const cs = getComputedStyle(el)
            const r = el.getBoundingClientRect()
            const rl = cs.borderTopLeftRadius || '0'
            const round = rl.endsWith('%') ? Number.POSITIVE_INFINITY : parseFloat(rl)
            return r.width > s.width * 0.25 && r.height > s.height * 0.05 && round >= Math.min(r.width, r.height) * 0.45 && cs.backgroundColor !== 'rgba(0, 0, 0, 0)'
          })
          .map((el) => {
            const b = boxOf(el)
            return { kind: 'circle' as const, x: b.x, y: b.y, w: b.w, h: b.h, fill: getComputedStyle(el).backgroundColor }
          })
        // A slot with no text is not a slot: an empty fragment measures a
        // zero-height box that then collides with everything.
        const slots = Array.from(root.querySelectorAll<HTMLElement>('[data-text]'))
          .filter((el) => (el.textContent || '').trim().length > 0)
          .map((el) => {
          const cs = getComputedStyle(el)
          const bx = boxOf(el)
          // A decoration is a child rule drawn inside the same box (small caps
          // with a hairline under them): the box carries it, so the slot does.
          const ruleEl = Array.from(el.children).find((c) => {
            const r = (c as HTMLElement).getBoundingClientRect()
            return r.height > 0 && r.height < 12
          }) as HTMLElement | undefined
          const rule = !!ruleEl
          return {
            role: el.getAttribute('data-text') || 'headline',
            sample: (el.textContent || '').trim(),
            x: bx.x,
            y: bx.y,
            w: bx.w,
            h: bx.h,
            rotate: bx.rotate,
            anchor: bx.anchor,
            size: parseFloat(cs.fontSize) / s.width,
            weight: parseInt(cs.fontWeight, 10) || 400,
            lineHeight: parseFloat(cs.lineHeight) / parseFloat(cs.fontSize),
            letterSpacing: cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize),
            align: (cs.textAlign === 'center' ? 'center' : cs.textAlign === 'right' || cs.textAlign === 'end' ? 'right' : 'left') as 'left' | 'center' | 'right',
            transform: (cs.textTransform === 'uppercase' ? 'uppercase' : cs.textTransform === 'lowercase' ? 'lowercase' : 'none') as 'none' | 'uppercase' | 'lowercase',
            italic: cs.fontStyle === 'italic',
            family: cs.fontFamily,
            decoration: rule ? 'rule' : null,
            wrap: cs.whiteSpace !== 'nowrap',
            ruleBox: ruleEl ? boxOf(ruleEl) : null,
          }
        })
        ;(window as any).__geom = [
          ...((window as any).__geom || []),
          { t: flat[i].t.id, s: flat[i].s, texts: slots, bodies, shapes },
        ]
      }
      if (i + 1 < flat.length) setI(i + 1)
      else (window as any).__geomDone = true
    }
    void run()
    return () => {
      alive = false
    }
  }, [i, flat.length])

  const cur = flat[i]
  return (
    <div ref={ref} id="extract-card" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
      <TemplateSlide key={`${cur.t.id}-${cur.s}`} t={cur.t} index={cur.s} W={W} H={H} />
    </div>
  )
}
