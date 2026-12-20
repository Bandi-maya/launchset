import type { Palette } from '../../types'
import type { FontOption } from '../../data/layouts'

export type MockKind = 'list' | 'chart' | 'cards' | 'photo' | 'reader' | 'grid' | 'player' | 'map' | 'donut' | 'feed'

/**
 * A drawn app screen for template previews, so the gallery shows 26 different
 * products instead of one borrowed set of screenshots. Same structure the real
 * screen uses: header, content, a bottom bar.
 */
export function MockScreen({ kind, p, font, app }: { kind: MockKind; p: Palette; font: FontOption; app: string }) {
  // The drawn app keeps its own surface so it reads as a real product, not as a
  // tint of the poster behind it. The palette only supplies the one accent.
  const dark = p.tone === 'dark'
  const ink = dark ? '#f7f9fc' : '#0f172a'
  const soft = `color-mix(in srgb, ${ink} 64%, transparent)`
  const faint = `color-mix(in srgb, ${ink} 19%, transparent)`
  const card = `color-mix(in srgb, ${ink} 10%, transparent)`
  const accent = p.accent
  const pad = '8%'

  const paper = dark ? '#0f1116' : '#ffffff'
  const shell = (children: React.ReactNode) => (
    <div style={{ position: 'absolute', inset: 0, containerType: 'size' }}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: paper,
        color: ink,
        fontFamily: font.css,
        display: 'flex',
        flexDirection: 'column',
        padding: pad,
        gap: '4%',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
    </div>
  )

  const head = (title: string, sub?: string) => (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flex: 'none' }}>
      <div>
        <div style={{ fontSize: '5.4cqw', fontWeight: 700, letterSpacing: '-0.02em' }}>{title}</div>
        {sub ? <div style={{ fontSize: '3.4cqw', color: soft, marginTop: '1cqw' }}>{sub}</div> : null}
      </div>
      <div style={{ width: '7cqw', height: '7cqw', borderRadius: '999px', background: accent, opacity: 0.9 }} />
    </div>
  )

  const row = (label: string, meta: string, key: number) => (
    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '3cqw', background: card, borderRadius: '3cqw', padding: '3cqw' }}>
      <div style={{ width: '6cqw', height: '6cqw', borderRadius: '2cqw', background: key === 0 ? accent : faint, flex: 'none' }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '3.6cqw', fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: '3cqw', color: soft }}>{meta}</div>
      </div>
      <div style={{ width: '2.2cqw', height: '2.2cqw', borderRadius: '999px', background: faint }} />
    </div>
  )

  const bar = (
    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-around', paddingTop: '3%', flex: 'none' }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ width: '5cqw', height: '5cqw', borderRadius: '1.6cqw', background: i === 0 ? accent : faint }} />
      ))}
    </div>
  )

  switch (kind) {
    case 'list':
      return shell(
        <>
          {head(app, 'Today')}
          {row('Morning walk', '3 of 5 done', 0)}
          {row('Read 20 pages', '12 day streak', 1)}
          {row('Lights out', '10:30 pm', 2)}
          {bar}
        </>,
      )
    case 'chart':
      return shell(
        <>
          {head('This month', 'Under budget')}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2.4cqw', height: '34%', flex: 'none' }}>
            {[38, 62, 44, 78, 55, 90, 48].map((h, i) => (
              <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: '1.4cqw', background: i === 5 ? accent : faint }} />
            ))}
          </div>
          <div style={{ fontSize: '7cqw', fontWeight: 700, letterSpacing: '-0.03em' }}>$1,240</div>
          {row('Groceries', '−$86.20', 0)}
          {bar}
        </>,
      )
    case 'cards':
      return shell(
        <>
          {head(app, 'For you')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3cqw', flex: 'none' }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ background: card, borderRadius: '3cqw', padding: '3cqw' }}>
                <div style={{ height: '12cqw', borderRadius: '2cqw', background: i === 0 ? accent : faint, marginBottom: '2.4cqw' }} />
                <div style={{ fontSize: '3.2cqw', fontWeight: 600 }}>{['Green bowl', 'Miso soup', 'Cold noodles', 'Rice cake'][i]}</div>
                <div style={{ fontSize: '2.8cqw', color: soft }}>{['12 min', '8 min', '15 min', '6 min'][i]}</div>
              </div>
            ))}
          </div>
          {bar}
        </>,
      )
    case 'photo':
      return shell(
        <>
          {head(app, 'Monstera · day 42')}
          <div
            style={{
              flex: 1,
              borderRadius: '4cqw',
              position: 'relative',
              overflow: 'hidden',
              background: `linear-gradient(160deg, color-mix(in srgb, ${ink} 16%, ${paper}) 0%, color-mix(in srgb, ${ink} 5%, ${paper}) 100%)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '12%',
                top: '22%',
                width: '46%',
                height: '58%',
                borderRadius: '50% 50% 48% 52% / 62% 58% 42% 38%',
                background: `color-mix(in srgb, ${accent} 62%, ${paper})`,
                transform: 'rotate(-12deg)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                right: '10%',
                bottom: '12%',
                width: '38%',
                height: '46%',
                borderRadius: '52% 48% 56% 44% / 46% 54% 46% 54%',
                background: `color-mix(in srgb, ${accent} 40%, ${paper})`,
                transform: 'rotate(16deg)',
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '3.2cqw', color: soft }}>
            <span>Water in 2 days</span>
            <span>Living room</span>
          </div>
          {bar}
        </>,
      )
    case 'reader':
      return shell(
        <>
          <div style={{ fontSize: '3cqw', letterSpacing: '0.16em', textTransform: 'uppercase', color: soft }}>Chapter three</div>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: '6.4cqw', lineHeight: 1.16, fontWeight: 500 }}>The quiet part of the morning</div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ height: '1.6cqw', width: `${94 - i * 7}%`, borderRadius: '999px', background: faint }} />
          ))}
          {bar}
        </>,
      )
    case 'grid':
      return shell(
        <>
          {head(app, 'Saved')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2cqw', flex: 1 }}>
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} style={{ borderRadius: '2cqw', background: i % 4 === 0 ? accent : faint, opacity: i % 4 === 0 ? 0.85 : 1 }} />
            ))}
          </div>
          {bar}
        </>,
      )
    case 'player':
      return shell(
        <>
          <div
            style={{
              height: '34%',
              borderRadius: '4cqw',
              background: `linear-gradient(140deg, color-mix(in srgb, ${accent} 75%, ${paper}), color-mix(in srgb, ${ink} 14%, ${paper}))`,
              flex: 'none',
            }}
          />
          <div style={{ fontSize: '4.4cqw', fontWeight: 700 }}>Evening wind-down</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2cqw', height: '12%', flex: 'none' }}>
            {Array.from({ length: 32 }, (_, i) => (
              <div key={i} style={{ flex: 1, height: `${25 + ((i * 37) % 70)}%`, borderRadius: '999px', background: i < 14 ? accent : faint }} />
            ))}
          </div>
          {bar}
        </>,
      )
    case 'map':
      return shell(
        <>
          <div style={{ flex: 1, borderRadius: '4cqw', background: faint, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: '18%', top: '22%', width: '58%', height: '2cqw', background: soft, opacity: 0.4, transform: 'rotate(18deg)' }} />
            <div style={{ position: 'absolute', left: '40%', top: '46%', width: '9cqw', height: '9cqw', borderRadius: '999px', background: accent, boxShadow: `0 0 0 3cqw color-mix(in srgb, ${accent} 24%, transparent)` }} />
          </div>
          <div style={{ fontSize: '4.2cqw', fontWeight: 700 }}>3 stops, 2.4 km</div>
          {bar}
        </>,
      )
    case 'donut':
      return shell(
        <>
          {head('Today', '62% of goal')}
          <div style={{ display: 'flex', justifyContent: 'center', flex: 'none' }}>
            <div style={{ width: '42cqw', height: '42cqw', borderRadius: '999px', background: `conic-gradient(${accent} 0 62%, ${faint} 62% 100%)`, display: 'grid', placeItems: 'center' }}>
              <div style={{ width: '28cqw', height: '28cqw', borderRadius: '999px', background: paper }} />
            </div>
          </div>
          {bar}
        </>,
      )
    case 'feed':
    default:
      return shell(
        <>
          {head(app, 'Feed')}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ display: 'flex', gap: '3cqw', background: card, borderRadius: '3cqw', padding: '3cqw' }}>
              <div style={{ width: '9cqw', height: '9cqw', borderRadius: '999px', background: i === 0 ? accent : faint, flex: 'none' }} />
              <div style={{ flex: 1 }}>
                <div style={{ height: '1.8cqw', width: '70%', borderRadius: '999px', background: faint, marginBottom: '1.6cqw' }} />
                <div style={{ height: '1.8cqw', width: '46%', borderRadius: '999px', background: faint }} />
              </div>
            </div>
          ))}
          {bar}
        </>,
      )
  }
}
