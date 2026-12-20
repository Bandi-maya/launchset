import { useEffect, useState } from 'react'
import { DESCRIPTORS } from '../data/descriptors'
import { DescriptorSlide } from '../components/templates/DescriptorSlide'

const W = 1320
const H = 2868

/**
 * One card, at the origin, for rendering. The all-cards board is 288,800 px tall
 * and a browser will not screenshot an element that far off-screen, so a render
 * pass walks this page one card at a time instead.
 */
export function OnePage() {
  // The render pass walks cards by changing only the hash, which does not reload
  // the page, so the component has to follow the hash itself.
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const raw = hash.replace(/^#/, '').split('?')[1] ?? ''
  const q = new URLSearchParams(raw)
  const id = q.get('id') ?? Object.keys(DESCRIPTORS)[0]
  const s = Number(q.get('s') ?? '1') - 1
  const d = DESCRIPTORS[id]
  if (!d) return <div style={{ fontFamily: 'monospace', padding: 20 }}>no descriptor {id}</div>
  return (
    <div id={`one-${id}-${s + 1}`} style={{ position: 'fixed', left: 0, top: 0, width: W, height: H }}>
      <DescriptorSlide d={d} index={s} W={W} H={H} />
    </div>
  )
}
