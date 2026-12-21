/**
 * The demo page: drop an icon, see the five roles, the contrast numbers, the
 * reason for each choice, and the same palette drawn on a real template.
 *
 * This file is a standalone entry (`/src/brand-palette/demo.html` in dev). It is
 * not a route in the app: the module has to be wireable by the editor owner
 * without this branch touching main.tsx. It imports the renderer read-only and
 * recolours a descriptor by handing it a different `roles` map.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { extractBrandPaletteWithPath, type Extraction, type BrandPalette, type RoleId } from './index'
import { toLaunchsetPalette, toTemplateRoles } from './adapter'
import { DescriptorSlide, type Descriptor } from '../components/templates/DescriptorSlide'
import GENERATED from '../data/descriptors.generated.json'

import flatIcon from './icons/flat.png'
import gradientIcon from './icons/gradient.png'
import photoIcon from './icons/photo.png'
import monoIcon from './icons/mono.png'
import transparentIcon from './icons/transparent.png'
import twoColourIcon from './icons/two-colour.png'

const ICONS: Array<{ id: string; label: string; note: string; url: string }> = [
  { id: 'flat', label: 'Flat', note: 'one colour, no second colour to take', url: flatIcon },
  { id: 'gradient', label: 'Gradient', note: 'a clean diagonal ramp', url: gradientIcon },
  { id: 'photo', label: 'Photographic', note: 'continuous tone, grain, a sun', url: photoIcon },
  { id: 'mono', label: 'Black and white', note: 'no chroma at all', url: monoIcon },
  { id: 'transparent', label: 'Transparent', note: 'a disc on nothing', url: transparentIcon },
  { id: 'two-colour', label: 'Two colour', note: 'exactly two colours, hard edges', url: twoColourIcon },
]

const ROLE_ORDER: RoleId[] = ['background', 'foreground', 'accent', 'secondary', 'neutral']

const DESCRIPTORS = GENERATED as unknown as Record<string, Descriptor>
const PREFERRED = ['atlas', 'monolith', 'ledger', 'mosaic', 'terrace', 'column']
const FLAT_TEMPLATES = PREFERRED.filter(
  (id) => DESCRIPTORS[id] && (DESCRIPTORS[id].surface as unknown as { kind?: string }).kind === 'flat',
).slice(0, 3)

const css = {
  page: { maxWidth: 1180, margin: '0 auto', padding: '28px 20px 72px' } as const,
  h1: { fontSize: 26, letterSpacing: '-0.02em', margin: '0 0 6px' } as const,
  lede: { margin: '0 0 22px', color: '#475569', maxWidth: 760 } as const,
  card: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 16 } as const,
  label: { fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', fontWeight: 600 } as const,
  mono: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } as const,
}

function RoleCard({ palette, role }: { palette: BrandPalette; role: RoleId }) {
  const choice = palette.roles[role]
  const onDark = role === 'background'
  return (
    <div style={{ ...css.card, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 210 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={css.label}>{role}</span>
        <span style={{ fontSize: 10, color: choice.source === 'icon' ? '#166534' : choice.source === 'derived' ? '#92400e' : '#b91c1c', fontWeight: 700 }}>
          {choice.source}
        </span>
      </div>
      <div
        style={{
          height: 84,
          borderRadius: 10,
          background: choice.hex,
          border: '1px solid rgba(15,23,42,0.12)',
          display: 'grid',
          placeItems: 'center',
          color: onDark ? palette.roles.foreground.hex : palette.roles.background.hex,
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        Aa
      </div>
      <div style={{ ...css.mono, fontSize: 13, fontWeight: 600 }}>{choice.hex}</div>
      <div style={{ fontSize: 11, color: '#64748b' }}>
        {choice.share > 0 ? `${(choice.share * 100).toFixed(1)}% of the icon` : 'not from the icon'}
      </div>
      <div style={{ fontSize: 12, color: '#334155', lineHeight: 1.4 }}>{choice.reason}</div>
    </div>
  )
}

function Swatch({ palette }: { palette: BrandPalette }) {
  const launchset = toLaunchsetPalette(palette)
  return (
    <div style={{ ...css.card, padding: 0, overflow: 'hidden' }}>
      <div
        style={{
          height: 96,
          background: `linear-gradient(${launchset.angle}deg, ${launchset.bg[0]} 0%, ${launchset.bg[1]} 100%)`,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 8,
          padding: 14,
        }}
      >
        <span style={{ color: launchset.ink, fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em' }}>Everything in one place.</span>
      </div>
      <div style={{ display: 'flex', gap: 0 }}>
        {[launchset.bg[0], launchset.bg[1], launchset.accent, palette.roles.neutral.hex, launchset.ink].map((c, i) => (
          <div key={i} style={{ flex: 1, height: 34, background: c }} />
        ))}
      </div>
      <div style={{ padding: '10px 14px', fontSize: 12, color: '#475569', ...css.mono }}>
        Palette: bg {launchset.bg[0]} → {launchset.bg[1]}, ink {launchset.ink}, accent {launchset.accent}, device {launchset.device}, {launchset.tone}
      </div>
    </div>
  )
}

function ContrastTable({ palette }: { palette: BrandPalette }) {
  return (
    <div style={css.card}>
      <div style={{ ...css.label, marginBottom: 10 }}>Measured contrast (WCAG 2.1 relative luminance)</div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ color: '#64748b', textAlign: 'left' }}>
            <th style={{ padding: '6px 4px', fontWeight: 600 }}>pair</th>
            <th style={{ padding: '6px 4px', fontWeight: 600 }}>colours</th>
            <th style={{ padding: '6px 4px', fontWeight: 600 }}>ratio</th>
            <th style={{ padding: '6px 4px', fontWeight: 600 }}>needed</th>
            <th style={{ padding: '6px 4px', fontWeight: 600 }}>grade</th>
          </tr>
        </thead>
        <tbody>
          {palette.checks.map((check) => (
            <tr key={check.pair} style={{ borderTop: '1px solid #eef2f6' }}>
              <td style={{ padding: '6px 4px' }}>{check.pair}</td>
              <td style={{ padding: '6px 4px', ...css.mono, fontSize: 12 }}>
                <span style={{ display: 'inline-block', width: 12, height: 12, background: check.a, border: '1px solid #cbd5e1', verticalAlign: '-2px', marginRight: 4 }} />
                {check.a}
                <span style={{ display: 'inline-block', width: 12, height: 12, background: check.b, border: '1px solid #cbd5e1', verticalAlign: '-2px', margin: '0 4px 0 8px' }} />
                {check.b}
              </td>
              <td style={{ padding: '6px 4px', fontWeight: 700 }}>{check.ratio.toFixed(2)}:1</td>
              <td style={{ padding: '6px 4px', color: '#64748b' }}>{check.required}:1</td>
              <td style={{ padding: '6px 4px', fontWeight: 600, color: check.passes ? '#15803d' : '#b91c1c' }}>
                {check.passes ? (check.aaa ? 'AAA' : check.aa ? 'AA' : 'AA large') : 'fail'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CaseList({ palette }: { palette: BrandPalette }) {
  return (
    <div style={css.card}>
      <div style={{ ...css.label, marginBottom: 10 }}>Hard cases, as detected</div>
      <div style={{ display: 'grid', gap: 8 }}>
        {palette.cases.map((c) => (
          <div key={c.kind} style={{ display: 'grid', gridTemplateColumns: '104px 1fr', gap: 10, alignItems: 'start' }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: 999,
                textAlign: 'center',
                background: c.detected ? '#ecfdf5' : '#f1f5f9',
                color: c.detected ? '#047857' : '#64748b',
                border: `1px solid ${c.detected ? '#a7f3d0' : '#e2e8f0'}`,
              }}
            >
              {c.kind}
            </span>
            <span style={{ fontSize: 12.5, color: c.detected ? '#0f172a' : '#94a3b8' }}>{c.handling}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TemplateStrip({ palette }: { palette: BrandPalette }) {
  const roles = toTemplateRoles(palette)
  return (
    <div>
      <div style={{ ...css.label, marginBottom: 10 }}>
        The same palette on real templates (role map handed to the existing descriptor renderer; renderer untouched)
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 330px)', gap: 16 }}>
        {FLAT_TEMPLATES.map((id) => {
          const base = DESCRIPTORS[id]
          const d = { ...base, roles: { ...(base.roles as unknown as Record<string, string>), ...roles } } as unknown as Descriptor
          return (
            <div key={id} style={{ ...css.card, padding: 10, width: 330 }}>
              <div style={{ width: 310, height: 673, overflow: 'hidden', borderRadius: 8, position: 'relative', background: roles.base }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: 1320, height: 2868, transform: 'scale(0.235)', transformOrigin: 'top left' }}>
                  <DescriptorSlide d={d} index={0} W={1320} H={2868} />
                </div>
              </div>
              <div style={{ ...css.mono, fontSize: 11, color: '#64748b', marginTop: 8 }}>
                {id} · base {roles.base} · type {roles.type} · accent {roles.accent}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function App() {
  const [active, setActive] = useState<string>('gradient')
  const [extraction, setExtraction] = useState<Extraction | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const run = useCallback(async (source: Blob | string, id: string) => {
    setError(null)
    setActive(id)
    try {
      const result = await extractBrandPaletteWithPath(source)
      setExtraction(result)
      ;(window as unknown as { __palette: unknown }).__palette = result
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [])

  useEffect(() => {
    const icon = ICONS.find((i) => i.id === 'gradient')
    if (icon) void run(icon.url, icon.id)
  }, [run])

  const palette = extraction?.palette
  const diagnostics = palette?.diagnostics

  const onDrop = useCallback(
    async (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      setDragging(false)
      const file = event.dataTransfer.files[0]
      if (file) await run(file, file.name)
    },
    [run],
  )

  const blocks = useMemo(() => (palette ? ROLE_ORDER.map((role) => palette.roles[role]) : []), [palette])

  return (
    <div style={css.page}>
      <h1 style={css.h1}>Brand palette from an app icon</h1>
      <p style={css.lede}>
        Drop an icon. The module reads its colours on this device, picks five roles, measures every pair against WCAG AA
        and says why each colour was chosen. Nothing is uploaded and there is no server.
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
        {ICONS.map((icon) => (
          <button
            key={icon.id}
            onClick={() => void run(icon.url, icon.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 12px 8px 8px',
              borderRadius: 12,
              border: `2px solid ${active === icon.id ? '#0f172a' : '#e2e8f0'}`,
              background: '#fff',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <img src={icon.url} alt="" width={40} height={40} style={{ borderRadius: 9, display: 'block' }} />
            <span>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>{icon.label}</span>
              <span style={{ display: 'block', fontSize: 11, color: '#64748b' }}>{icon.note}</span>
            </span>
          </button>
        ))}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => void onDrop(e)}
        style={{
          border: `2px dashed ${dragging ? '#0f172a' : '#cbd5e1'}`,
          borderRadius: 14,
          padding: '18px 20px',
          background: dragging ? '#eef2f6' : '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ fontWeight: 600 }}>Drop your own icon here</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>PNG or JPEG, any size. Transparent margins are ignored.</div>
        </div>
        <input
          type="file"
          accept="image/png,image/jpeg"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void run(file, file.name)
          }}
          style={{ fontSize: 12 }}
        />
      </div>

      {error && (
        <div style={{ ...css.card, borderColor: '#fecaca', background: '#fef2f2', color: '#991b1b', marginBottom: 16 }}>{error}</div>
      )}

      {palette && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 16 }}>
            {ROLE_ORDER.map((role) => (
              <RoleCard key={role} palette={palette} role={role} />
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 16, marginBottom: 16 }}>
            <div style={{ display: 'grid', gap: 16 }}>
              <Swatch palette={palette} />
              <div style={{ ...css.card, display: 'flex', gap: 0, padding: 0, overflow: 'hidden' }}>
                {blocks.map((b) => (
                  <div
                    key={b.role}
                    style={{
                      flex: 1,
                      background: b.hex,
                      height: 120,
                      display: 'grid',
                      placeItems: 'center',
                      color: b.role === 'background' ? palette.roles.foreground.hex : palette.roles.background.hex,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {b.hex}
                  </div>
                ))}
              </div>
            </div>
            <ContrastTable palette={palette} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <CaseList palette={palette} />
            <div style={css.card}>
              <div style={{ ...css.label, marginBottom: 10 }}>What was read</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', fontSize: 12.5 }}>
                <span style={{ color: '#64748b' }}>source pixels</span>
                <span style={css.mono}>{diagnostics?.width}×{diagnostics?.height}</span>
                <span style={{ color: '#64748b' }}>opaque pixels read</span>
                <span style={css.mono}>{diagnostics?.opaquePixels}</span>
                <span style={{ color: '#64748b' }}>transparent share</span>
                <span style={css.mono}>{((diagnostics?.transparentShare ?? 0) * 100).toFixed(1)}%</span>
                <span style={{ color: '#64748b' }}>clusters</span>
                <span style={css.mono}>{diagnostics?.clusters}</span>
                <span style={{ color: '#64748b' }}>top cluster share</span>
                <span style={css.mono}>{((diagnostics?.topClusterShare ?? 0) * 100).toFixed(1)}%</span>
                <span style={{ color: '#64748b' }}>mean saturation</span>
                <span style={css.mono}>{diagnostics?.meanSaturation.toFixed(3)}</span>
                <span style={{ color: '#64748b' }}>colourfulness</span>
                <span style={css.mono}>{((diagnostics?.colourfulness ?? 0) * 100).toFixed(1)}%</span>
                <span style={{ color: '#64748b' }}>edge density</span>
                <span style={css.mono}>{diagnostics?.edgeDensity.toFixed(4)}</span>
                <span style={{ color: '#64748b' }}>most saturated share</span>
                <span style={css.mono}>{((diagnostics?.mostSaturatedShare ?? 0) * 100).toFixed(2)}%</span>
                <span style={{ color: '#64748b' }}>quantise</span>
                <span style={css.mono}>{diagnostics?.quantiseMs.toFixed(1)} ms</span>
                <span style={{ color: '#64748b' }}>path</span>
                <span style={css.mono}>
                  {extraction?.path} · {extraction?.ms.toFixed(1)} ms total
                </span>
                <span style={{ color: '#64748b' }}>fallback</span>
                <span style={{ ...css.mono, color: palette.fallback.used ? '#b45309' : '#15803d' }}>
                  {palette.fallback.used ? palette.fallback.reason : 'not needed'}
                </span>
              </div>
            </div>
          </div>

          <TemplateStrip palette={palette} />
        </>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
