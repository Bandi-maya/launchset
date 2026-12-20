import type { LayoutId } from '../../types'

/** A six-box abstraction of each composition: type, device, accent. Cheap enough to draw ten times. */
export function LayoutSchematic({ id, ink = '#0f172a', accent = '#2563eb', tone = 'dark' }: { id: LayoutId; ink?: string; accent?: string; tone?: 'light' | 'dark' }) {
  const dev = tone === 'dark' ? 'rgba(255,255,255,0.9)' : '#0f172a'
  const line = (x: number, y: number, w: number, h = 5) => (
    <rect key={`${x}-${y}-${w}`} x={x} y={y} width={w} height={h} rx={h / 2} fill={ink} opacity={0.85} />
  )
  const device = (x: number, y: number, w: number, h: number, r = 4) => (
    <rect key={`d${x}${y}`} x={x} y={y} width={w} height={h} rx={r} fill={dev} opacity={0.92} />
  )
  const body = () => {
    switch (id) {
      case 'panorama':
        return (
          <>
            <rect x={9} y={16} width={10} height={2} rx={1} fill={accent} />
            {line(9, 24, 30, 6)}
            {line(9, 34, 22, 6)}
            {device(44, 30, 26, 52, 5)}
          </>
        )
      case 'duo':
        return (
          <>
            {line(18, 12, 34, 6)}
            {line(26, 21, 18, 6)}
            {device(10, 40, 24, 46, 5)}
            {device(40, 33, 27, 53, 5)}
          </>
        )
      case 'bold':
        return (
          <>
            {line(6, 12, 58, 10)}
            {line(16, 25, 38, 10)}
            {device(28, 44, 24, 44, 5)}
          </>
        )
      case 'frame':
        return (
          <>
            <rect x={6} y={6} width={58} height={76} rx={6} fill="none" stroke={ink} strokeOpacity={0.25} />
            {line(16, 14, 38, 6)}
            {device(24, 28, 22, 52, 4)}
          </>
        )
      case 'band':
        return (
          <>
            {device(22, -6, 26, 48, 5)}
            <rect x={0} y={54} width={70} height={34} fill={ink} opacity={0.1} />
            <rect x={0} y={54} width={70} height={2} fill={accent} />
            {line(8, 62, 40, 6)}
            {line(8, 72, 28, 6)}
          </>
        )
      case 'split':
        return (
          <>
            <circle cx={54} cy={52} r={26} fill="none" stroke={accent} strokeOpacity={0.5} />
            {device(14, -4, 26, 48, 5)}
            <rect x={8} y={50} width={9} height={2} rx={1} fill={accent} />
            {line(8, 58, 44, 7)}
            {line(8, 69, 30, 7)}
          </>
        )
      case 'cards':
        return (
          <>
            {line(8, 10, 34, 6)}
            {line(8, 19, 22, 6)}
            <rect x={18} y={34} width={30} height={48} rx={5} fill={ink} opacity={0.12} />
            <rect x={22} y={30} width={30} height={48} rx={5} fill={ink} opacity={0.18} />
            {device(26, 26, 28, 52, 5)}
          </>
        )
      case 'handheld':
        return (
          <>
            <rect x={4} y={4} width={62} height={80} rx={3} fill="none" stroke={ink} strokeOpacity={0.2} />
            {line(9, 12, 24, 4)}
            {line(9, 19, 16, 4)}
            <g transform="rotate(-8 40 54)">{device(24, 28, 30, 54, 5)}</g>
          </>
        )
      case 'label':
        return (
          <>
            <rect x={22} y={10} width={26} height={7} rx={3.5} fill="none" stroke={accent} />
            <rect x={8} y={22} width={54} height={1} fill={ink} opacity={0.25} />
            {line(14, 29, 42, 6)}
            {line(20, 38, 30, 6)}
            {device(23, 50, 24, 40, 5)}
          </>
        )
      case 'spotlight':
      default:
        return (
          <>
            {line(14, 12, 42, 7)}
            {line(22, 23, 26, 7)}
            {device(22, 38, 26, 50, 5)}
          </>
        )
    }
  }
  return (
    <svg viewBox="0 0 70 88" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden>
      {body()}
    </svg>
  )
}
