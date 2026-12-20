import { useState } from 'react'
import { ArrowDown, ArrowUp, Copy, Pipette, Plus, RotateCcw, Shuffle, Trash2 } from 'lucide-react'
import type { DeviceStyle, Doc, Format, Layer, Palette, ScreenDoc } from '../../types'
import { PALETTES, gradientCss } from '../../data/palettes'
import { LAYOUTS } from '../../data/layouts'
import { HEADLINE_BANK } from '../../data/copy'
import { cn, Segmented, Switch, TextArea, useToast } from '../ui/ui'
import { LayoutSchematic } from '../create/LayoutSchematic'
import { paletteFromImage } from '../../lib/image'
import { TemplateSlide } from '../templates/TemplateSlide'
import type { Template } from '../../data/templates'
import { BACKGROUND_PRESETS, backgroundFor } from '../../lib/background'
import { DESCRIPTORS } from '../../data/descriptors'
import { DescriptorSlide } from '../templates/DescriptorSlide'

type Tab = 'layout' | 'theme' | 'text' | 'layers'

function Section({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <section className="border-b border-[#f1f5f9] px-3.5 py-3.5 last:border-0">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">{title}</h3>
        {hint ? <span className="text-[10px] text-[#64748b]">{hint}</span> : null}
      </div>
      {children}
    </section>
  )
}

export function Inspector({
  doc,
  screen,
  format,
  images,
  onDoc,
  onScreen,
  onResetScreen,
  onDuplicate,
  onRemove,
  selectedLayerId,
  onSelectLayer,
  onReplaceImage,
  sheet,
  template,
  onSelect,
}: {
  doc: Doc
  screen: ScreenDoc
  format: Format
  images: Record<string, { dataUrl: string }>
  onDoc: (patch: Partial<Doc>) => void
  onScreen: (patch: Partial<ScreenDoc>, coalesce?: string) => void
  onResetScreen: () => void
  onDuplicate: () => void
  onRemove: () => void
  selectedLayerId: string | null
  onSelectLayer: (id: string | null) => void
  onReplaceImage: (file: File) => void
  sheet?: boolean
  template?: Template
  onSelect?: (i: number) => void
}) {
  const [tab, setTab] = useState<Tab>('layout')
  const [matching, setMatching] = useState(false)
  const toast = useToast()

  const palette =
    (screen.paletteId && PALETTES.find((p) => p.id === screen.paletteId)) ||
    (doc.paletteId === 'custom' && doc.customPalette ? doc.customPalette : null) ||
    PALETTES.find((p) => p.id === doc.paletteId) ||
    PALETTES[0]

  const layers = screen.layers ?? []
  const setLayers = (next: Layer[]) => onScreen({ layers: next })
  const selectedLayer = layers.find((l) => l.id === selectedLayerId) ?? null

  const addLayer = (type: Layer['type']) => {
    const id = `ly${Math.random().toString(36).slice(2, 9)}`
    const layer: Layer =
      type === 'pill'
        ? { id, type, text: 'NEW', x: 0.09, y: 0.88, size: 0.03, color: 'accent', align: 'left' }
        : { id, type, text: 'Extra line.\nLike this.', x: 0.09, y: 0.07, size: 0.045, color: 'ink', align: 'left' }
    setLayers([...layers, layer])
    onSelectLayer(id)
  }

  const patchLayer = (id: string, patch: Partial<Layer>, coalesce?: string) => {
    onScreen({ layers: layers.map((l) => (l.id === id ? { ...l, ...patch } : l)) }, coalesce)
  }

  const moveLayer = (id: string, dir: -1 | 1) => {
    const i = layers.findIndex((l) => l.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= layers.length) return
    const next = layers.slice()
    ;[next[i], next[j]] = [next[j], next[i]]
    setLayers(next)
  }

  const formatMode: DeviceStyle = doc.deviceByFormat?.[format.id] ?? doc.deviceStyle
  const screenPaletteId = screen.paletteId ?? doc.paletteId
  const layoutOverride = screen.layoutId && screen.layoutId !== doc.layoutId

  const match = async () => {
    const img = images[screen.imageId]
    if (!img) return
    setMatching(true)
    try {
      const sampled = await paletteFromImage(img.dataUrl)
      const isDark = sampled.ink === '#FFFFFF'
      const custom: Palette = {
        id: 'custom',
        name: 'From screen',
        bg: sampled.bg,
        angle: 165,
        ink: sampled.ink,
        inkSoft: isDark ? 'rgba(255,255,255,0.68)' : '#5B6577',
        accent: sampled.accent,
        device: isDark ? '#08090B' : '#111827',
        glow: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(37,99,235,0.16)',
        tone: isDark ? 'dark' : 'light',
      }
      onDoc({ customPalette: custom, paletteId: 'custom' })
      toast('Palette matched to this screen', 'success')
    } catch {
      toast('Couldn’t read colours from that screen.', 'error')
    } finally {
      setMatching(false)
    }
  }

  const shuffle = () => {
    const current = screen.headline.replace(/\s+/g, ' ').trim()
    const index = HEADLINE_BANK.findIndex(([a, b]) => `${a} ${b}` === current)
    const next = HEADLINE_BANK[(index + 1) % HEADLINE_BANK.length]
    onScreen({ headline: `${next[0]}\n${next[1]}` })
  }

  return (
    <div
      className={cn(
        'flex min-h-0 flex-col bg-white',
        sheet ? 'h-auto w-full' : 'h-full w-[300px] shrink-0 border-l border-[#e2e8f0]',
      )}
    >
      <div className="border-b border-[#e2e8f0] px-3 py-2.5">
        <Segmented<Tab>
          ariaLabel="Inspector sections"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'layout', label: template ? 'Template' : 'Layout' },
            ...(template ? [] : [{ value: 'theme' as const, label: 'Theme' }]),
            { value: 'text', label: 'Text' },
            { value: 'layers', label: 'Layers' },
          ]}
        />
      </div>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        {template && (tab === 'layout' || tab === 'theme') ? (
          <>
            <Section title="Template" hint={template.name}>
              <p className="text-[11px] leading-[1.5] text-[#64748b]">
                {template.direction}. The five slides come from this template's rhythm; pick a slide to work on it.
              </p>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {doc.screens.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => onSelect?.(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={cn(
                      'overflow-hidden rounded-[5px] ring-1 transition-colors',
                      s.id === screen.id ? 'ring-2 ring-[#2563eb]' : 'ring-[#e2e8f0] hover:ring-[#cbd5e1]',
                    )}
                  >
                    <div style={{ width: '100%', aspectRatio: '1320 / 2868', position: 'relative', overflow: 'hidden' }}>
                      <div style={{ width: 1320, height: 2868, transform: 'scale(0.0379)', transformOrigin: 'top left' }}>
                        <TemplateSlide
                          t={template}
                          index={i}
                          W={1320}
                          H={2868}
                          img={images[s.imageId]?.dataUrl}
                          copy={{ headlines: doc.screens.map((x) => x.headline || '').filter(Boolean) }}
                        />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Section>
            <Section title="Colour roles" hint="from your screenshots">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['dominant', template.roles.base],
                    ['secondary', template.roles.base2 ?? template.roles.base],
                    ['accent', template.roles.accent],
                    ['surface', template.roles.frame],
                    ['text', template.roles.type],
                  ] as const
                ).map(([label, hex]) => (
                  <div key={label} className="flex items-center gap-2 rounded-lg border border-[#e2e8f0] px-2 py-1.5">
                    <span style={{ width: 14, height: 14, borderRadius: 4, background: hex, boxShadow: '0 0 0 1px rgba(15,23,42,0.12)' }} />
                    <span className="text-[10.5px] capitalize text-[#475569]">{label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10px] leading-[1.45] text-[#94a3b8]">
                These roles will be filled from your screenshots. Until then they are the template's own.
              </p>
            </Section>
          </>
        ) : null}
        {!template && tab === 'layout' && (
          <>
            <Section title="Composition" hint={`screen ${Math.max(1, doc.screens.findIndex((s) => s.id === screen.id) + 1)}`}>
              <div className="grid grid-cols-2 gap-1.5">
                {LAYOUTS.map((l) => {
                  const selected = (screen.layoutId ?? doc.layoutId) === l.id
                  return (
                    <button
                      key={l.id}
                      onClick={() => onScreen({ layoutId: l.id })}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-lg border p-1.5 text-left transition-colors',
                        selected ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                      )}
                    >
                      <span
                        className="block h-[52px] overflow-hidden rounded-[5px]"
                        style={{ background: gradientCss(palette, doc.gradient) }}
                      >
                        <LayoutSchematic id={l.id} ink={palette.ink} accent={palette.accent} tone={palette.tone} />
                      </span>
                      <span className="mt-1 block text-[10.5px] font-semibold text-[#0f172a]">{l.name}</span>
                    </button>
                  )
                })}
              </div>
              {layoutOverride ? (
                <div className="mt-2 rounded-lg bg-[#eff6ff] px-2.5 py-2">
                  <p className="text-[10.5px] leading-[1.4] text-[#1e3a8a]">This screen uses its own layout.</p>
                  <div className="mt-1.5 flex gap-1.5">
                    <button
                      onClick={() => onDoc({ layoutId: screen.layoutId })}
                      className="rounded-md bg-white px-2 py-1 text-[10.5px] font-medium text-[#1e3a8a] hover:bg-[#dbeafe]"
                    >
                      Use for all
                    </button>
                    <button
                      onClick={() => onScreen({ layoutId: undefined })}
                      className="rounded-md px-2 py-1 text-[10.5px] font-medium text-[#3b5bdb] hover:bg-white"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ) : null}
            </Section>

            <Section title="Device">
              <Segmented<DeviceStyle>
                ariaLabel="Device frame"
                value={formatMode}
                onChange={(v) => onDoc({ deviceByFormat: { ...(doc.deviceByFormat ?? {}), [format.id]: v } })}
                options={[
                  { value: 'framed', label: 'Frame' },
                  { value: 'bare', label: 'Bare' },
                ]}
              />
              {formatMode !== doc.deviceStyle ? (
                <button
                  onClick={() => onDoc({ deviceStyle: formatMode, deviceByFormat: undefined })}
                  className="mt-2 w-full rounded-md bg-[#eff6ff] px-2 py-1 text-[10.5px] font-medium text-[#1e3a8a] hover:bg-[#dbeafe]"
                >
                  Use for every format
                </button>
              ) : null}
              <p className="mt-2 text-[10.5px] leading-[1.45] text-[#64748b]">
                The frame follows the store format. Bare keeps only the rounded screen, for screenshots that already include a device.
              </p>
            </Section>

            <Section title="Background">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#475569]">Gradient</span>
                <Switch checked={doc.gradient} onChange={(v) => onDoc({ gradient: v })} label="Gradient background" />
              </div>
            </Section>
            {doc.templateId && DESCRIPTORS[doc.templateId] ? (
                <Section title="Background" hint={doc.background ? 'your choice' : "the template's"}>
                  {/*
                    Each preview is the user's own card drawn at full size and scaled
                    down by CSS, so the row shows the composition rather than a
                    swatch. Twelve of those is fine. If the preset list grows, render
                    the previews at thumbnail size instead of scaling full-size cards:
                    a "just add three more" here multiplies real DOM.
                  */}
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDoc({ background: undefined })}
                      aria-label="Reset to the template's ground"
                      className={cn(
                        'relative overflow-hidden rounded-md border text-[9px] font-medium',
                        !doc.background ? 'border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#e2e8f0]',
                      )}
                      style={{ aspectRatio: '0.46' }}
                    >
                      <span className="absolute inset-x-0 bottom-0 bg-white/85 py-0.5 text-center text-[#0f172a]">Template</span>
                    </button>
                    {BACKGROUND_PRESETS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => onDoc({ background: { preset: p.name } })}
                        aria-label={`Background ${p.name}`}
                        className={cn(
                          'relative overflow-hidden rounded-md border',
                          doc.background?.preset === p.name ? 'border-[#2563eb] ring-1 ring-[#2563eb]' : 'border-[#e2e8f0]',
                        )}
                        style={{ aspectRatio: '0.46' }}
                      >
                        <span style={{ position: 'absolute', inset: 0, transform: 'scale(0.14)', transformOrigin: 'top left', width: 1320 / 0.14, height: 2868 / 0.14 }}>
                          <DescriptorSlide
                            d={DESCRIPTORS[doc.templateId as string]}
                            index={0}
                            W={1320}
                            H={2868}
                            background={backgroundFor(p.name, 0, 1)}
                          />
                        </span>
                        <span className="absolute inset-x-0 bottom-0 bg-white/85 py-0.5 text-center text-[9px] font-medium text-[#0f172a]">
                          {p.name}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[10px] leading-snug text-[#64748b]">
                    A chosen background replaces the template's ground. The grain in some presets shifts the colour a
                    few levels, which is the preset, not a fault. Reset returns to what the template was drawn with.
                  </p>
                </Section>
              ) : null}
              <div className="mt-2.5 flex items-baseline justify-between">
                <span className="text-[11.5px] text-[#475569]">Image behind the composition</span>
                {screen.bgImageId ? (
                  <button
                    onClick={() => onScreen({ bgImageId: undefined, bgImageOpacity: undefined })}
                    className="text-[10.5px] font-medium text-[#64748b] hover:text-[#0f172a]"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#e2e8f0] bg-[#f8fafc]">
                  {screen.bgImageId && images[screen.bgImageId] ? (
                    <img src={images[screen.bgImageId].dataUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[9px] text-[#94a3b8]">None</span>
                  )}
                </span>
                <select
                  value={screen.bgImageId ?? ''}
                  aria-label="Background image"
                  onChange={(e) => onScreen({ bgImageId: e.target.value || undefined })}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-[#e2e8f0] bg-white px-2 text-[11px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
                >
                  <option value="">No background image</option>
                  {Object.keys(images).map((id, i) => (
                    <option key={id} value={id}>
                      Screen {i + 1}
                    </option>
                  ))}
                </select>
              </div>
              {screen.bgImageId ? (
                <div className="mt-2">
                  <label className="text-[10px] text-[#64748b]">Opacity</label>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={screen.bgImageOpacity ?? 1}
                    aria-label="Background image opacity"
                    onChange={(e) => onScreen({ bgImageOpacity: Number(e.target.value) }, 'bg-opacity')}
                    className="h-1.5 w-full accent-[#2563eb]"
                  />
                </div>
              ) : null}

            <Section title="This screen">
              <label className="mb-1.5 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]">
                Replace screenshot
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  aria-label="Replace screenshot"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    if (file) onReplaceImage(file)
                  }}
                />
              </label>
              <div className="flex gap-1.5">
                <button
                  onClick={onDuplicate}
                  className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]"
                >
                  <Copy size={12} aria-hidden />
                  Duplicate
                </button>
                <button
                  onClick={onRemove}
                  disabled={doc.screens.length <= 1}
                  className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#b91c1c] hover:border-[#fecaca] hover:bg-[#fef2f2] disabled:opacity-40"
                >
                  <Trash2 size={12} aria-hidden />
                  Delete
                </button>
              </div>
              <button
                onClick={onResetScreen}
                className="mt-1.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg text-[11px] font-medium text-[#64748b] hover:bg-[#f8fafc]"
              >
                <RotateCcw size={12} aria-hidden />
                Reset this screen to the set
              </button>
            </Section>
          </>
        )}

        {tab === 'theme' && (
          <>
            <Section title="Theme" hint={screenPaletteId === doc.paletteId ? 'whole set' : 'this screen'}>
              <div className="grid grid-cols-4 gap-1.5">
                {[...(doc.customPalette ? [doc.customPalette] : []), ...PALETTES].map((p) => {
                  const selected = screenPaletteId === p.id
                  return (
                    <button
                      key={p.id}
                      onClick={() => onScreen({ paletteId: p.id })}
                      aria-pressed={selected}
                      aria-label={`${p.name} theme`}
                      title={p.name}
                      className={cn(
                        'relative overflow-hidden rounded-lg border transition-colors',
                        selected ? 'border-[#2563eb] ring-2 ring-[#2563eb]/25' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                      )}
                    >
                      <span className="block h-8 w-full" style={{ background: gradientCss(p, true) }} />
                      <span className="block truncate bg-white px-1 py-[3px] text-[9px] font-medium text-[#475569]">
                        {p.name}
                      </span>
                    </button>
                  )
                })}
              </div>
              <button
                onClick={() => void match()}
                disabled={matching}
                className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1] disabled:opacity-60"
              >
                <Pipette size={12} aria-hidden />
                {matching ? 'Reading colours…' : 'Match this screenshot'}
              </button>
              {screenPaletteId !== doc.paletteId ? (
                <div className="mt-2 flex gap-1.5">
                  <button
                    onClick={() => onDoc({ paletteId: screenPaletteId, customPalette: doc.customPalette })}
                    className="flex-1 rounded-md bg-[#eff6ff] px-2 py-1 text-[10.5px] font-medium text-[#1e3a8a] hover:bg-[#dbeafe]"
                  >
                    Use for all
                  </button>
                  <button
                    onClick={() => onScreen({ paletteId: undefined })}
                    className="flex-1 rounded-md px-2 py-1 text-[10.5px] font-medium text-[#64748b] hover:bg-[#f8fafc]"
                  >
                    Reset
                  </button>
                </div>
              ) : null}
            </Section>

            <Section title="Colour roles" hint={screen.colors ? 'this screen' : 'theme'}>
              <div className="space-y-1.5">
                {(
                  [
                    ['bg', 'Background', typeof palette.bg === 'string' ? palette.bg : palette.bg[0]],
                    ['ink', 'Headline', palette.ink],
                    ['accent', 'Accent', palette.accent],
                  ] as const
                ).map(([key, label, value]) => (
                  <label key={key} className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#475569]">{label}</span>
                    <span className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={value.startsWith('#') ? value : '#0f172a'}
                        aria-label={`${label} colour`}
                        onChange={(e) => onScreen({ colors: { ...(screen.colors ?? {}), [key]: e.target.value } }, `colour:${key}`)}
                        className="h-6 w-8 cursor-pointer rounded border border-[#e2e8f0] bg-white p-0.5"
                      />
                      <span className="w-[54px] text-right font-mono text-[9.5px] uppercase text-[#64748b]">
                        {value.slice(0, 7)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              {screen.colors ? (
                <button
                  onClick={() => onScreen({ colors: undefined })}
                  className="mt-2 w-full rounded-md px-2 py-1 text-[10.5px] font-medium text-[#64748b] hover:bg-[#f8fafc]"
                >
                  Reset to theme colours
                </button>
              ) : null}
            </Section>

            <Section title="Typeface">
              <div className="grid grid-cols-2 gap-1.5">
                {['geist', 'inter', 'playfair', 'space'].map((id) => {
                  const selected = doc.fontId === id
                  const css =
                    id === 'playfair'
                      ? '"Playfair Display", Georgia, serif'
                      : id === 'inter'
                        ? '"Inter", system-ui, sans-serif'
                        : id === 'space'
                          ? '"Space Grotesk", system-ui, sans-serif'
                          : '"Geist", system-ui, sans-serif'
                  return (
                    <button
                      key={id}
                      onClick={() => onDoc({ fontId: id as Doc['fontId'] })}
                      aria-pressed={selected}
                      className={cn(
                        'flex h-9 items-center justify-center rounded-lg border text-[13px] transition-colors',
                        selected ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                      )}
                      style={{ fontFamily: css }}
                    >
                      Aa
                    </button>
                  )
                })}
              </div>
            </Section>
          </>
        )}

        {tab === 'layers' && (
          <>
            <Section title="Elements" hint={layers.length ? `${layers.length}` : 'none'}>
              <div className="flex gap-1.5">
                <button
                  onClick={() => addLayer('text')}
                  className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]"
                >
                  <Plus size={12} aria-hidden />
                  Text
                </button>
                <button
                  onClick={() => addLayer('pill')}
                  className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]"
                >
                  <Plus size={12} aria-hidden />
                  Pill
                </button>
              </div>
              {layers.length === 0 ? (
                <p className="mt-2 text-[10.5px] leading-[1.45] text-[#64748b]">
                  Extra lines and pills that sit on top of the composition. Drag them on the canvas.
                </p>
              ) : (
                <ul className="mt-2 space-y-1">
                  {layers.map((l, i) => (
                    <li
                      key={l.id}
                      className={cn(
                        'flex items-center gap-1 rounded-lg border px-1.5 py-1',
                        l.id === selectedLayerId ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0]',
                      )}
                    >
                      <button
                        onClick={() => onSelectLayer(l.id)}
                        className="min-w-0 flex-1 truncate text-left text-[11px] text-[#0f172a]"
                        aria-pressed={l.id === selectedLayerId}
                      >
                        <span className="text-[9.5px] uppercase tracking-wide text-[#64748b]">{l.type}</span>{' '}
                        {l.text.replace(/\n/g, ' ').slice(0, 22) || 'Empty'}
                      </button>
                      <button
                        onClick={() => moveLayer(l.id, 1)}
                        disabled={i === layers.length - 1}
                        aria-label="Bring forward"
                        className="rounded p-0.5 text-[#64748b] hover:bg-white disabled:opacity-30"
                      >
                        <ArrowUp size={11} aria-hidden />
                      </button>
                      <button
                        onClick={() => moveLayer(l.id, -1)}
                        disabled={i === 0}
                        aria-label="Send back"
                        className="rounded p-0.5 text-[#64748b] hover:bg-white disabled:opacity-30"
                      >
                        <ArrowDown size={11} aria-hidden />
                      </button>
                      <button
                        onClick={() => {
                          setLayers(layers.filter((x) => x.id !== l.id))
                          if (l.id === selectedLayerId) onSelectLayer(null)
                        }}
                        aria-label="Delete layer"
                        className="rounded p-0.5 text-[#b91c1c] hover:bg-white"
                      >
                        <Trash2 size={11} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            {selectedLayer ? (
              <>
                <Section title={selectedLayer.type === 'pill' ? 'Pill' : 'Text layer'}>
                  <TextArea
                    value={selectedLayer.text}
                    onChange={(v) => patchLayer(selectedLayer.id, { text: v }, `layer-text:${selectedLayer.id}`)}
                    rows={2}
                    maxLength={80}
                    ariaLabel="Layer text"
                  />
                </Section>
                <Section title="Size">
                  <input
                    type="range"
                    min={0.015}
                    max={0.11}
                    step={0.001}
                    value={selectedLayer.size}
                    aria-label="Layer size"
                    onChange={(e) => patchLayer(selectedLayer.id, { size: Number(e.target.value) }, `layer-size:${selectedLayer.id}`)}
                    className="h-1.5 w-full accent-[#2563eb]"
                  />
                </Section>
                <Section title="Colour">
                  <Segmented<Layer['color']>
                    ariaLabel="Layer colour"
                    value={selectedLayer.color}
                    onChange={(v) => patchLayer(selectedLayer.id, { color: v })}
                    options={[
                      { value: 'ink', label: 'Ink' },
                      { value: 'soft', label: 'Soft' },
                      { value: 'accent', label: 'Accent' },
                    ]}
                  />
                </Section>
                {selectedLayer.type === 'text' ? (
                  <Section title="Align">
                    <Segmented<Layer['align']>
                      ariaLabel="Layer align"
                      value={selectedLayer.align}
                      onChange={(v) => patchLayer(selectedLayer.id, { align: v })}
                      options={[
                        { value: 'left', label: 'Left' },
                        { value: 'center', label: 'Center' },
                        { value: 'right', label: 'Right' },
                      ]}
                    />
                  </Section>
                ) : null}
              </>
            ) : null}
          </>
        )}

        {tab === 'text' && (
          <>
            <Section title="Headline" hint={`${screen.headline.length} chars`}>
              <TextArea
                value={screen.headline}
                onChange={(v) => onScreen({ headline: v }, 'headline')}
                rows={4}
                maxLength={120}
                ariaLabel="Headline"
                placeholder="Two beats.&#10;Like this."
              />
              <div className="mt-1.5 flex items-center justify-between">
                <p className="text-[10px] text-[#64748b]">Line breaks are kept exactly.</p>
                <button
                  onClick={shuffle}
                  className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[10.5px] font-medium text-[#475569] hover:bg-[#f1f5f9]"
                >
                  <Shuffle size={11} aria-hidden />
                  Another line
                </button>
              </div>
            </Section>

            <Section title="Supporting line" hint="optional">
              <TextArea
                value={screen.sub}
                onChange={(v) => onScreen({ sub: v }, 'sub')}
                rows={2}
                maxLength={120}
                ariaLabel="Supporting line"
                placeholder="One short sentence under the headline."
              />
              <p className="mt-1.5 text-[10px] leading-[1.4] text-[#64748b]">
                Shown in Spotlight, Panorama and Band.
              </p>
            </Section>

            <Section title="Copy check">
              <ul className="space-y-1.5 text-[10.5px] leading-[1.4] text-[#64748b]">
                <li className={cn(screen.headline.length > 64 && 'text-[#b45309]')}>
                  {screen.headline.length > 64 ? 'Long for a store screen. 64 characters reads best.' : 'Length reads well at store size.'}
                </li>
                <li className={cn(/!/.test(screen.headline) && 'text-[#b45309]')}>
                  {/!/.test(screen.headline) ? 'The product voice avoids exclamation marks.' : 'No exclamation marks.'}
                </li>
              </ul>
            </Section>
          </>
        )}
      </div>
    </div>
  )
}
