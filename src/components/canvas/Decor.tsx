import type { Palette } from '../../types'

export type DecorKind =
  | 'none'
  | 'hands'
  | 'book'
  | 'sun'
  | 'quill'
  | 'heart'
  | 'leaf'
  | 'quotes'
  | 'badge'
  | 'closeup'
  | 'callout'
  | 'tiles'
  | 'arc'
  | 'border'
  | 'mark'
  | 'pills'
  | 'grid'

/**
 * The element a template's art direction names, drawn rather than licensed:
 * a hand, an illustration, a callout line, a cropped close-up, a badge. It sits
 * behind the type at low opacity, so the direction reads before the palette does.
 */
export function Decor({
  kind,
  p,
  W,
  H,
  app,
}: {
  kind: DecorKind
  p: Palette
  W: number
  H: number
  app: string
}) {
  if (kind === 'none') return null
  const ink = p.ink
  const accent = p.accent
  const sw = Math.max(1.5, W * 0.005)
  const line = { stroke: ink, strokeWidth: sw, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  const art = (children: React.ReactNode, opacity = 0.3) => (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity, zIndex: 1 }}
    >
      {children}
    </svg>
  )

  switch (kind) {
    case 'hands':
      // A drawn line-art hand closing over the device, so the direction reads as
      // "hands" before it reads as a colour.
      return (
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4, opacity: 0.78 }}
        >
          <g fill="none" stroke={ink} strokeWidth={sw * 1.3} strokeLinecap="round" strokeLinejoin="round">
            <path
              d={`M ${W * 0.06} ${H} C ${W * 0.06} ${H * 0.95}, ${W * 0.12} ${H * 0.91}, ${W * 0.22} ${H * 0.905} L ${W * 0.44} ${H * 0.905} C ${W * 0.5} ${H * 0.905}, ${W * 0.53} ${H * 0.94}, ${W * 0.53} ${H} `}
            />
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={W * (0.09 + i * 0.095)}
                y={H * (0.795 - Math.abs(1.5 - i) * 0.01)}
                width={W * 0.072}
                height={H * 0.115}
                rx={W * 0.036}
                transform={`rotate(${(i - 1.5) * 5} ${W * (0.126 + i * 0.095)} ${H * 0.91})`}
              />
            ))}
            <rect
              x={W * 0.42}
              y={H * 0.845}
              width={W * 0.075}
              height={H * 0.095}
              rx={W * 0.037}
              transform={`rotate(34 ${W * 0.46} ${H * 0.895})`}
            />
          </g>
        </svg>
      )
    case 'book':
      return art(
        <g {...line} opacity={0.85}>
          <path d={`M ${W * 0.06} ${H * 0.1} L ${W * 0.44} ${H * 0.13} L ${W * 0.44} ${H * 0.26} L ${W * 0.06} ${H * 0.23} Z`} />
          <path d={`M ${W * 0.44} ${H * 0.13} L ${W * 0.82} ${H * 0.1} L ${W * 0.82} ${H * 0.23} L ${W * 0.44} ${H * 0.26}`} />
          <path d={`M ${W * 0.11} ${H * 0.15} L ${W * 0.38} ${H * 0.17}`} />
          <path d={`M ${W * 0.11} ${H * 0.185} L ${W * 0.3} ${H * 0.2}`} />
        </g>,
        0.22,
      )
    case 'sun':
      return art(
        <g {...line} opacity={0.8}>
          <circle cx={W * 0.74} cy={H * 0.1} r={W * 0.1} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4
            const cx = W * 0.74
            const cy = H * 0.1
            return (
              <line
                key={i}
                x1={cx + Math.cos(a) * W * 0.13}
                y1={cy + Math.sin(a) * W * 0.13}
                x2={cx + Math.cos(a) * W * 0.17}
                y2={cy + Math.sin(a) * W * 0.17}
              />
            )
          })}
        </g>,
        0.28,
      )
    case 'quill':
      return art(
        <g {...line} opacity={0.8}>
          <path d={`M ${W * 0.1} ${H * 0.2} C ${W * 0.2} ${H * 0.1}, ${W * 0.34} ${H * 0.09}, ${W * 0.4} ${H * 0.12} C ${W * 0.32} ${H * 0.16}, ${W * 0.2} ${H * 0.2}, ${W * 0.1} ${H * 0.2} Z`} />
          <path d={`M ${W * 0.1} ${H * 0.2} L ${W * 0.06} ${H * 0.25}`} />
          <path d={`M ${W * 0.15} ${H * 0.19} L ${W * 0.34} ${H * 0.13}`} />
        </g>,
        0.24,
      )
    case 'heart':
      return art(
        <path
          {...line}
          d={`M ${W * 0.3} ${H * 0.16} c ${-W * 0.06} ${-H * 0.035} ${-W * 0.14} ${H * 0.01} ${-W * 0.14} ${H * 0.05} c 0 ${H * 0.04} ${W * 0.09} ${H * 0.075} ${W * 0.14} ${H * 0.11} c ${W * 0.05} ${-H * 0.035} ${W * 0.14} ${-H * 0.07} ${W * 0.14} ${-H * 0.11} c 0 ${-H * 0.04} ${-W * 0.08} ${-H * 0.085} ${-W * 0.14} ${-H * 0.05} Z`}
        />,
        0.22,
      )
    case 'leaf':
      return art(
        <g {...line} opacity={0.8}>
          <path d={`M ${W * 0.12} ${H * 0.16} C ${W * 0.3} ${H * 0.06}, ${W * 0.46} ${H * 0.09}, ${W * 0.44} ${H * 0.12} C ${W * 0.4} ${H * 0.22}, ${W * 0.22} ${H * 0.24}, ${W * 0.12} ${H * 0.16} Z`} />
          <path d={`M ${W * 0.12} ${H * 0.16} C ${W * 0.22} ${H * 0.18}, ${W * 0.34} ${H * 0.18}, ${W * 0.44} ${H * 0.12}`} />
        </g>,
        0.24,
      )
    case 'quotes':
      return art(
        <g fill={ink} opacity={0.2}>
          <text x={W * 0.03} y={H * 0.17} fontSize={W * 0.3} fontFamily="Georgia, serif" fontWeight={700}>
            “
          </text>
        </g>,
        1,
      )
    case 'badge':
      return (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            right: W * 0.07,
            top: H * 0.045,
            width: W * 0.2,
            height: W * 0.2,
            borderRadius: '999px',
            background: accent,
            color: p.tone === 'dark' ? '#0b0b0e' : '#ffffff',
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            fontSize: W * 0.036,
            fontWeight: 800,
            letterSpacing: '0.06em',
            lineHeight: 1.1,
            zIndex: 2,
            boxShadow: `0 0 0 ${W * 0.012}px color-mix(in srgb, ${accent} 30%, transparent)`,
          }}
        >
          NEW
        </div>
      )
    case 'closeup':
      return (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: W * 0.55,
            top: H * 0.42,
            width: W * 0.4,
            height: W * 0.5,
            borderRadius: W * 0.03,
            border: `${sw * 1.4}px solid color-mix(in srgb, ${ink} 30%, transparent)`,
            background: `color-mix(in srgb, ${ink} 5%, transparent)`,
            overflow: 'hidden',
            zIndex: 1,
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: -W * 0.02,
                top: W * 0.04 + i * W * 0.15,
                width: W * 0.44,
                height: W * 0.11,
                borderRadius: W * 0.02,
                background: i === 0 ? `color-mix(in srgb, ${accent} 60%, transparent)` : `color-mix(in srgb, ${ink} 12%, transparent)`,
              }}
            />
          ))}
        </div>
      )
    case 'callout':
      return (
        <>
          {art(
            <g {...line} opacity={0.6}>
              <path d={`M ${W * 0.62} ${H * 0.52} L ${W * 0.86} ${H * 0.44} L ${W * 0.86} ${H * 0.5}`} />
              <circle cx={W * 0.62} cy={H * 0.52} r={W * 0.012} fill={ink} stroke="none" />
            </g>,
            0.5,
          )}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              left: W * 0.62,
              top: H * 0.505,
              padding: `${W * 0.012}px ${W * 0.022}px`,
              borderRadius: 999,
              background: accent,
              color: p.tone === 'dark' ? '#0b0b0e' : '#ffffff',
              fontSize: W * 0.032,
              fontWeight: 700,
              zIndex: 2,
              whiteSpace: 'nowrap',
            }}
          >
            shared
          </div>
        </>
      )
    case 'tiles':
      return (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            right: W * 0.06,
            top: H * 0.06,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: W * 0.014,
            width: W * 0.34,
            zIndex: 1,
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: W * 0.1,
                borderRadius: W * 0.018,
                background: i === 1 ? `color-mix(in srgb, ${accent} 55%, transparent)` : `color-mix(in srgb, ${ink} 10%, transparent)`,
                border: `${sw}px solid color-mix(in srgb, ${ink} 16%, transparent)`,
              }}
            />
          ))}
        </div>
      )
    case 'pills':
      return (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: W * 0.07,
            bottom: H * 0.03,
            display: 'flex',
            gap: W * 0.016,
            zIndex: 1,
          }}
        >
          {['12 min', 'easy', 'new'].map((t, i) => (
            <div
              key={t}
              style={{
                padding: `${W * 0.008}px ${W * 0.02}px`,
                borderRadius: 999,
                border: `${sw}px solid color-mix(in srgb, ${ink} 28%, transparent)`,
                color: `color-mix(in srgb, ${ink} 62%, transparent)`,
                fontSize: W * 0.028,
                fontWeight: 600,
                background: i === 0 ? `color-mix(in srgb, ${accent} 18%, transparent)` : 'transparent',
              }}
            >
              {t}
            </div>
          ))}
        </div>
      )
    case 'arc':
      return art(
        <g opacity={0.4}>
          <path d={`M ${-W * 0.1} ${H * 0.9} Q ${W * 0.5} ${H * 0.5} ${W * 1.1} ${H * 0.92}`} stroke={accent} strokeWidth={sw * 2.4} fill="none" strokeLinecap="round" />
        </g>,
        0.6,
      )
    case 'border':
      return (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: W * 0.03,
            borderRadius: W * 0.05,
            border: `${sw * 2}px solid color-mix(in srgb, ${accent} 70%, transparent)`,
            zIndex: 1,
          }}
        />
      )
    case 'mark':
      return (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: '50%',
            top: H * 0.08,
            transform: 'translateX(-50%)',
            width: W * 0.22,
            height: W * 0.22,
            borderRadius: W * 0.06,
            background: accent,
            display: 'grid',
            placeItems: 'center',
            color: p.tone === 'dark' ? '#0b0b0e' : '#ffffff',
            fontSize: W * 0.1,
            fontWeight: 800,
            zIndex: 2,
          }}
        >
          {app.slice(0, 1)}
        </div>
      )
    case 'grid':
      return (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            backgroundImage: `radial-gradient(circle at 1px 1px, color-mix(in srgb, ${ink} 22%, transparent) 1px, transparent 0)`,
            backgroundSize: `${W * 0.055}px ${W * 0.055}px`,
            opacity: 0.5,
          }}
        />
      )
    default:
      return null
  }
}
