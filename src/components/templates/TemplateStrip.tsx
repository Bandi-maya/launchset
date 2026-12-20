import type { Template } from '../../data/templates'
import { TemplateSlide } from './TemplateSlide'

/** The template's five-slide strip: the same renderer the gallery and the preview share. */
export function TemplateStrip({
  t,
  width,
  gap = 6,
  radius = 5,
  slides = 5,
}: {
  t: Template
  width: number
  gap?: number
  radius?: number
  slides?: number
}) {
  const H = 2868
  const W = 1320
  const scale = width / W
  return (
    <div style={{ display: 'flex', gap, alignItems: 'flex-start' }}>
      {Array.from({ length: slides }, (_, i) => (
        <div
          key={i}
          data-slide={i}
          style={{
            width,
            height: H * scale,
            borderRadius: radius,
            overflow: 'hidden',
            flex: 'none',
            position: 'relative',
            boxShadow: '0 0 0 1px rgba(15,23,42,0.08)',
          }}
        >
          <div style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <TemplateSlide t={t} index={i} W={W} H={H} />
          </div>
        </div>
      ))}
    </div>
  )
}
