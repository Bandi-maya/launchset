import { DescriptorSlide, type Descriptor } from '../components/templates/DescriptorSlide'
import RECORDS from '../data/generated-records.json'
import KIT from '../data/kit-geometry.json'

const W = 1320
const H = 2868

/** Builds a descriptor from a generated record and the kit geometry. */
export function kitDescriptor(n: number): Descriptor | null {
  const rec = (RECORDS as any[]).find((r) => r.n === n)
  const kit = (KIT as any)[String(n)]
  if (!rec || !kit) return null
  return {
    arrangement: rec.arrangements[0].arrangement,
    params: {},
    placements: rec.placements,
    surface: { kind: rec.surface.kind === 'photo' ? 'flat' : rec.surface.kind, from: rec.surface.from, to: rec.surface.to },
    roles: {
      base: rec.roles.base,
      type: rec.roles.type,
      accent: rec.roles.accent === 'none' ? rec.roles.type : rec.roles.accent,
      frame: rec.roles.frame,
      base2: rec.roles.base2,
    },
    headline: rec.name,
    app: rec.name,
    geometry: kit.slides.map((s: any) => ({
      texts: s.texts.map((t: any) => ({ ...t, sample: t.sample || 'Sample' })),
      bodies: s.bodies.map((b: any) => {
        const c = rec.slideCrops?.[s.slide - 1] ?? rec.edgeCrop
        if (!c) return b
        // The box sits inside the card; the direction is what says how much of
        // the device is past the edge.
        const frac = c.outside ?? 1 - (c.visible ?? 0.6)
        const hidden = frac * (c.edge === 'top' || c.edge === 'bottom' ? b.h : b.w)
        if (c.edge === 'left') return { ...b, x: b.x - hidden }
        if (c.edge === 'right') return { ...b, x: b.x + hidden }
        if (c.edge === 'top') return { ...b, y: b.y - hidden }
        return { ...b, y: b.y + hidden }
      }),
      shapes: s.shapes ?? [],
    })),
  } as Descriptor
}

export function KitPage() {
  const ns = [27, 28, 29]
  return (
    <div style={{ position: 'fixed', left: 0, top: 0 }}>
      {ns.map((n, i) => {
        const d = kitDescriptor(n)
        if (!d) return null
        return (
          <div key={n} id={`kit-${n}`} style={{ position: 'absolute', left: i * (W + 40), top: 0, width: W, height: H }}>
            <DescriptorSlide d={d} index={0} W={W} H={H} />
          </div>
        )
      })}
    </div>
  )
}
