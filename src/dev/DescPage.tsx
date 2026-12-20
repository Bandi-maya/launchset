import { DescriptorSlide, type Descriptor } from '../components/templates/DescriptorSlide'

/** Orbit: fan anchored on an arc, radial surface, serif quote placement. */
export const ORBIT: Descriptor = {
  arrangement: 'fan',
  params: { fanMode: 'curve', tilt: 7 },
  placements: ['S', 'R', 'C', 'B', 'E'],
  surface: { kind: 'gradient', from: '#C98B3E', to: '#3A2418' },
  roles: { base: '#3A2418', type: '#FBF1E2', accent: '#FBF1E2', frame: '#14100C' },
  headline: 'Ten minutes a day.',
  app: 'Lingo',
}

/** Stack: cascade with rotation, split panel surface, badge placement. */
export const STACK: Descriptor = {
  arrangement: 'stack',
  params: { stackMode: 'cascade', tilt: 6 },
  placements: ['A', 'B', 'R', 'L', 'E'],
  surface: { kind: 'flat', from: '#14161A' },
  roles: { base: '#14161A', type: '#F0EBE2', accent: '#C8F169', frame: '#0E1013' },
  headline: 'Done by six.',
  app: 'Chip',
}

import { DESCRIPTORS } from '../data/descriptors'

export function DescPage() {
  const W = 1320
  const H = 2868
  return (
    <div style={{ position: 'fixed', left: 0, top: 0, width: W, height: H, overflow: 'hidden' }} id="desc-root">
      <DescriptorSlide d={ORBIT} index={0} W={W} H={H} />
      {Object.entries(DESCRIPTORS).map(([id, d], i) => (
        <div key={id} id={`desc-${id}`} style={{ position: 'absolute', left: (i + 2) * (W + 40), top: 0, width: W, height: H }}>
          <DescriptorSlide d={d} index={0} W={W} H={H} />
        </div>
      ))}
    </div>
  )
}
