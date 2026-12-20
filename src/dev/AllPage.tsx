import { DESCRIPTORS } from '../data/descriptors'
import { DescriptorSlide } from '../components/templates/DescriptorSlide'

const W = 1320
const H = 2868
const IDS = Object.keys(DESCRIPTORS)

export function AllPage() {
  return (
    <div style={{ position: 'fixed', left: 0, top: 0 }}>
      {IDS.flatMap((id, i) =>
        [0, 1, 2, 3, 4].map((s) => (
          <div
            key={`${id}-${s}`}
            id={`all-${id}-${s + 1}`}
            style={{ position: 'absolute', left: (i % 5) * (W + 20), top: Math.floor(i / 5) * 5 * (H + 20) + s * (H + 20), width: W, height: H }}
          >
            <DescriptorSlide d={DESCRIPTORS[id]} index={s} W={W} H={H} />
          </div>
        )),
      )}
    </div>
  )
}
