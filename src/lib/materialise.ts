import { createRoot } from 'react-dom/client'
import { createElement } from 'react'
import type { SlideElement } from '../types'
import type { Template } from '../data/templates'
import { TemplateSlide } from '../components/templates/TemplateSlide'

const W = 1320
const H = 2868

const ROLE_OF: Record<string, SlideElement['role']> = {
  headline: 'headline',
  caption: 'caption',
  device: 'device',
  photo: 'photo',
  icon: 'icon',
  label: 'label',
}

function pickFont(family: string): SlideElement['font'] {
  if (/mono/i.test(family)) return 'mono'
  if (/playfair/i.test(family)) return 'head'
  return /geist|space|inter/i.test(family) ? 'head' : 'body'
}

function colourRoleOf(color: string, t: Template): { colorRole: SlideElement['colorRole']; colorVariant: SlideElement['colorVariant'] } {
  const norm = (c: string) => c.replace(/\s+/g, '')
  const c = norm(color)
  if (c === norm('rgb(255, 255, 255)') || c === norm(t.roles.type)) return { colorRole: 'type', colorVariant: 'strong' }
  if (c === norm(t.roles.accent)) return { colorRole: 'accent', colorVariant: 'strong' }
  return { colorRole: 'type', colorVariant: 'strong' }
}

/**
 * Turns one template slide into objects by rendering it once at true size and
 * reading what the renderer laid out. From here on the objects are the truth.
 */
export async function materialiseSlide(t: Template, index: number, headlines: string[]): Promise<SlideElement[]> {
  const host = document.createElement('div')
  host.style.cssText = `position:fixed;left:-99999px;top:0;width:${W}px;height:${H}px;overflow:hidden`
  document.body.appendChild(host)
  const root = createRoot(host)
  root.render(
    createElement(TemplateSlide, {
      t,
      index,
      W,
      H,
      copy: headlines.length ? { headlines } : undefined,
    }),
  )
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))))
  const slide = host.firstElementChild as HTMLElement | null
  const out: SlideElement[] = []
  if (slide) {
    // Crop containers clip their children, so a device inside one measures the
    // clip rather than the body. Unclip for the measurement only, then restore.
    const clipped: Array<[HTMLElement, string]> = []
    ;[slide, ...Array.from(slide.querySelectorAll<HTMLElement>('*'))].forEach((el) => {
      const ov = getComputedStyle(el).overflow
      if (ov !== 'visible') {
        clipped.push([el, el.style.overflow])
        el.style.overflow = 'visible'
      }
    })
    const sbox = slide.getBoundingClientRect()
    const SEL = '[data-text],[data-device],[data-photo],[data-icon]'
    const originals = Array.from(slide.querySelectorAll<HTMLElement>(SEL))
    const angleOf = (el: HTMLElement) => {
      let a = 0
      let node: HTMLElement | null = el
      while (node && node !== slide.parentElement) {
        const tr = getComputedStyle(node).transform
        if (tr && tr !== 'none') {
          const m = new DOMMatrixReadOnly(tr)
          a += (Math.atan2(m.b, m.a) * 180) / Math.PI
        }
        node = node.parentElement
      }
      return Math.round(a * 10) / 10
    }

    const restore = () => clipped.forEach(([el, ov]) => (el.style.overflow = ov))
    originals.forEach((el, i) => {
      const kind = el.hasAttribute('data-device')
        ? 'device'
        : el.hasAttribute('data-photo')
          ? 'photo'
          : el.hasAttribute('data-icon')
            ? 'icon'
            : el.getAttribute('data-text') || 'headline'
      const role = ROLE_OF[kind] ?? 'headline'
      const rect = el.getBoundingClientRect()
      const w = el.offsetWidth || rect.width
      const h = el.offsetHeight || rect.height
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const b = { left: cx - w / 2, top: cy - h / 2, width: w, height: h }
      const cs = getComputedStyle(el)
      const base: SlideElement = {
        id: `el-${index}-${i}`,
        role,
        touched: false,
        x: (b.left - sbox.left) / W,
        y: (b.top - sbox.top) / H,
        w: b.width / W,
        h: b.height / H,
        rotate: angleOf(el) || undefined,
        fit: role === 'headline' || role === 'caption',
      }
      if (role === 'headline' || role === 'caption' || role === 'label') {
        base.text = el.textContent || ''
        base.size = parseFloat(cs.fontSize) / W
        base.weight = parseInt(cs.fontWeight, 10) || 400
        base.align = (cs.textAlign as SlideElement['align']) || 'left'
        base.font = pickFont(cs.fontFamily)
        base.italic = cs.fontStyle === 'italic'
        base.tracking = parseFloat(cs.letterSpacing) / W || 0
        base.textTransform = cs.textTransform === 'none' ? undefined : cs.textTransform
        base.lineHeight = cs.lineHeight === 'normal' ? 1.2 : parseFloat(cs.lineHeight) / Math.max(1, parseFloat(cs.fontSize))
        Object.assign(base, colourRoleOf(cs.color, t))
      }
      if (role === 'device') base.mock = t.mock
      out.push(base)
    })
    restore()
  }
  root.unmount()
  host.remove()
  return out
}

/** All five slides, materialised in order. */
export async function materialiseTemplate(t: Template, headlines: string[]): Promise<SlideElement[][]> {
  const slides: SlideElement[][] = []
  for (let i = 0; i < 5; i++) slides.push(await materialiseSlide(t, i, headlines))
  return slides
}
