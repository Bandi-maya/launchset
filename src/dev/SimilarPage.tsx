import { useEffect } from 'react'
import { TEMPLATES } from '../data/templates'
import { materialiseSlide } from '../lib/materialise'
import type { SlideElement } from '../types'

interface Sig {
  name: string
  devices: Array<[number, number, number, number]>
  head: [number, number, number, string] | null
}

const near = (a: number, b: number, tol = 0.02) => Math.abs(a - b) <= tol

/**
 * Cross-template similarity: two slides from different templates that share a
 * device arrangement AND a type placement will feel like the same card on a
 * swipe, even when their surface and treatment differ. Surface and treatment are
 * deliberately not compared.
 */
export function SimilarPage() {
  useEffect(() => {
    void (async () => {
      const sigs: Sig[] = []
      for (const t of TEMPLATES) {
        for (let s = 0; s < 5; s++) {
          const els: SlideElement[] = await materialiseSlide(t, s, t.sample.headlines)
          const devices = els
            .filter((e) => e.role === 'device')
            .map((e) => [e.x, e.y, e.w, e.rotate ?? 0] as [number, number, number, number])
            .sort((a, b) => a[0] - b[0])
          const head = els.find((e) => e.role === 'headline')
          sigs.push({
            name: `${t.id}-s${s + 1}`,
            devices,
            head: head ? [head.x, head.y, head.size ?? 0, head.align ?? 'left'] : null,
          })
        }
      }
      const pairs: Array<{ a: string; b: string; why: string }> = []
      for (let i = 0; i < sigs.length; i++) {
        for (let j = i + 1; j < sigs.length; j++) {
          const A = sigs[i]
          const B = sigs[j]
          if (A.name.split('-')[0] === B.name.split('-')[0]) continue
          if (A.devices.length !== B.devices.length) continue
          const sameDevices = A.devices.every(
            (d, k) => near(d[0], B.devices[k][0]) && near(d[1], B.devices[k][1]) && near(d[2], B.devices[k][2]) && Math.abs(d[3] - B.devices[k][3]) <= 2,
          )
          if (!sameDevices) continue
          const sameHead =
            A.head &&
            B.head &&
            near(A.head[0], B.head[0]) &&
            near(A.head[1], B.head[1]) &&
            near(A.head[2], B.head[2], 0.012) &&
            A.head[3] === B.head[3]
          if (sameHead) pairs.push({ a: A.name, b: B.name, why: `${A.devices.length} device(s) and the headline in the same place` })
        }
      }
      const w = window as unknown as { __similar?: unknown; __similarDone?: boolean }
      w.__similar = { slides: sigs.length, pairs }
      w.__similarDone = true
    })()
  }, [])
  return <div style={{ padding: 20, fontFamily: 'monospace' }}>computing…</div>
}
