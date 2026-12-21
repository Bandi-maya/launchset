import { useState } from 'react'
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Image as ImageIcon, Lock, LockOpen, Pipette, Plus, RotateCcw, Shuffle, Square, Trash2, Type, Upload } from 'lucide-react'
import type { DeviceStyle, Doc, Format, Layer, Palette, ScreenDoc, ScreenPartId } from '../../types'
import { PALETTES, gradientCss } from '../../data/palettes'
import { LAYOUTS } from '../../data/layouts'
import { HEADLINE_BANK } from '../../data/copy'
import { cn, Segmented, Switch, TextArea, TextField, useToast } from '../ui/ui'
import { TypefacePanel } from './TypefacePanel'
import { hasRun } from '../../lib/highlight'
import type { Highlight } from '../../types'
import { LayoutSchematic } from '../create/LayoutSchematic'
import { paletteFromImage } from '../../lib/image'
import { TemplateSlide } from '../templates/TemplateSlide'
import type { Template } from '../../data/templates'
import { BACKGROUND_PRESETS, DEFAULT_BACKGROUND, backgroundFor, cssFrom, stackFor } from '../../lib/background'
import { colourwaysForSlug, paletteFromColourway } from '../../data/colourways'
import { extractBrandPalette } from '../../brand-palette'
import { toLaunchsetPalette } from '../../brand-palette/adapter'
import { DESCRIPTORS } from '../../data/descriptors'
import { DescriptorSlide } from '../templates/DescriptorSlide'
import { isHidden, isLocked, togglePart } from '../../lib/parts'

type Tab = 'layout' | 'theme' | 'text' | 'layers'

/** A glow placed somewhere else, with a different reach and warmth. */
function shuffledGlow(i: number): { x: number; y: number; r: number; color: string } {
  const spots = [
    { x: 0.22, y: 0.18, color: '#FFD9A8' },
    { x: 0.78, y: 0.34, color: '#9BD1FF' },
    { x: 0.5, y: 0.86, color: '#FFFFFF' },
  ]
  const spot = spots[i % spots.length]
  return { x: spot.x, y: spot.y, r: 0.55 + 0.1 * i, color: spot.color }
}

function Section({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <section className="border-b border-[#f1f5f9] px-3 py-3 last:border-0">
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
  selectedPart,
  onSelectPart,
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
  /** The part picked in the Layers tab, outlined on the canvas. */
  selectedPart?: string | null
  onSelectPart?: (part: ScreenPartId | null) => void
}) {
  const COLOURWAYS = colourwaysForSlug(template?.id)
  const [tab, setTab] = useState<Tab>('layout')
  const [matching, setMatching] = useState(false)
  const toast = useToast()

  const [readingIcon, setReadingIcon] = useState(false)

  /** The stack the background panel edits, and the writer for it. */
  const current = stackFor(doc.background) ?? { version: 1, layers: [{ type: 'solid', color: '#FFFFFF' }] }
  const glows = (current.glows ?? []) as Array<{ x: number; y: number; r: number; color: string }>
  const setBackground = (stack: typeof current, scope: 'slide' | 'set' = doc.background?.scope ?? 'slide') => {
    onDoc({ background: { preset: doc.background?.preset ?? DEFAULT_BACKGROUND, stack, scope } })
  }

  /**
   * Read the five roles out of an app icon and set them as the document palette.
   * The module reports its own failure: if it had to fall back it says which pair
   * it could not make readable, and that goes in the toast rather than a silent
   * unreadable palette.
   */
  const readIcon = async (file: File) => {
    setReadingIcon(true)
    try {
      const brand = await extractBrandPalette(file)
      const next = toLaunchsetPalette(brand, { id: 'brand', name: 'From your icon' })
      onDoc({ customPalette: next, paletteId: next.id })
      onScreen({ paletteId: next.id })
      const fg = brand.contrast.foregroundOnBackground.toFixed(2)
      if (brand.fallback.used) toast(`Read the icon, but had to fall back: ${brand.fallback.reason ?? 'no pair passed'}. Text on ground is ${fg}:1.`, 'error')
      else toast(`Palette read from the icon. Text on ground ${fg}:1.`, 'success')
    } catch {
      toast('Couldn’t read that icon.', 'error')
    } finally {
      setReadingIcon(false)
    }
  }


  const palette =
    (screen.paletteId && PALETTES.find((p) => p.id === screen.paletteId)) ||
    (doc.paletteId === 'custom' && doc.customPalette ? doc.customPalette : null) ||
    PALETTES.find((p) => p.id === doc.paletteId) ||
    PALETTES[0]

  const layers = screen.layers ?? []
  const setLayers = (next: Layer[]) => onScreen({ layers: next })
  const selectedLayer = layers.find((l) => l.id === selectedLayerId) ?? null

  const hl = screen.highlight
  const lastWord = (screen.headline.trim().split(/\s+/).pop() ?? '').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
  const hlFound = hl ? hasRun(screen.headline, hl.run) : false
  const setHl = (patch: Partial<Highlight>) =>
    onScreen({ highlight: { run: '', style: 'marker', tone: 'accent', ink: false, ...(hl ?? {}), ...patch } }, 'highlight')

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

  /**
   * One row of the layers list: the part, what it holds, and the two switches
   * that make the list worth having. Picking a row picks that part on the canvas
   * and opens the place that edits it.
   */
  const partRow = ({
    part,
    label,
    detail,
    icon,
    added,
    layer,
  }: {
    part: ScreenPartId
    label: string
    detail: string
    icon: React.ReactNode
    added?: boolean
    layer?: Layer
  }) => {
    const hidden = layer ? Boolean(layer.hidden) : isHidden(screen, part)
    const locked = layer ? Boolean(layer.locked) : isLocked(screen, part)
    const active = layer ? layer.id === selectedLayerId : selectedPart === part
    const pick = () => {
      if (layer) {
        onSelectLayer(layer.id)
        onSelectPart?.('layers')
        return
      }
      onSelectPart?.(part)
      if (part === 'headline' || part === 'sub') setTab('text')
      else if (part === 'screenshot' || part === 'background') setTab('layout')
    }
    const toggleHidden = () => {
      if (layer) patchLayer(layer.id, { hidden: !layer.hidden })
      else onScreen({ hiddenParts: togglePart(screen.hiddenParts, part) })
    }
    const toggleLocked = () => {
      if (layer) patchLayer(layer.id, { locked: !layer.locked })
      else onScreen({ lockedParts: togglePart(screen.lockedParts, part) })
    }
    return (
      <li
        key={layer ? layer.id : part}
        className={cn(
          'flex items-center gap-1 rounded-lg border px-1.5 py-1',
          active ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0]',
        )}
      >
        <button
          onClick={pick}
          aria-pressed={active}
          aria-label={`Select ${label}`}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
        >
          <span className="shrink-0 text-[#64748b]">{icon}</span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1">
              <span className={cn('truncate text-[11px] font-medium text-[#0f172a]', hidden && 'line-through opacity-60')}>
                {label}
              </span>
              {added ? (
                <span className="shrink-0 rounded bg-[#eff6ff] px-1 text-[8.5px] font-semibold uppercase tracking-[0.04em] text-[#2563eb]">
                  Added
                </span>
              ) : null}
            </span>
            <span className="mt-[1px] block truncate text-[9.5px] leading-[1.2] text-[#94a3b8]">{detail}</span>
          </span>
        </button>
        <button
          onClick={toggleHidden}
          aria-pressed={hidden}
          aria-label={`${hidden ? 'Show' : 'Hide'} ${label}`}
          className={cn('rounded p-0.5 hover:bg-white', hidden ? 'text-[#2563eb]' : 'text-[#64748b]')}
        >
          {hidden ? <EyeOff size={12} aria-hidden /> : <Eye size={12} aria-hidden />}
        </button>
        <button
          onClick={toggleLocked}
          aria-pressed={locked}
          aria-label={`${locked ? 'Unlock' : 'Lock'} ${label}`}
          className={cn('rounded p-0.5 hover:bg-white', locked ? 'text-[#b45309]' : 'text-[#64748b]')}
        >
          {locked ? <Lock size={12} aria-hidden /> : <LockOpen size={12} aria-hidden />}
        </button>
      </li>
    )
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
              <div className="grid grid-cols-3 gap-1.5">
                {LAYOUTS.map((l) => {
                  const selected = (screen.layoutId ?? doc.layoutId) === l.id
                  return (
                    <button
                      key={l.id}
                      onClick={() => onScreen({ layoutId: l.id })}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-lg border p-1 text-left transition-colors',
                        selected ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                      )}
                    >
                      <span
                        className="block h-[40px] overflow-hidden rounded-[4px]"
                        style={{ background: gradientCss(palette, doc.gradient) }}
                      >
                        <LayoutSchematic id={l.id} ink={palette.ink} accent={palette.accent} tone={palette.tone} />
                      </span>
                      <span className="mt-0.5 block truncate text-[9.5px] font-semibold leading-[1.2] text-[#0f172a]">
                        {l.name}
                      </span>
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
              <p className="mt-1.5 text-[10px] leading-[1.4] text-[#64748b]">
                Follows the store format. Bare keeps only the rounded screen.
              </p>
            </Section>

            <Section title="Background">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#475569]">Gradient</span>
                <Switch checked={doc.gradient} onChange={(v) => onDoc({ gradient: v })} label="Gradient background" />
              </div>
            </Section>
            {/* The background panel is for every project, not only the ones built
                from a descriptor template: a project made through the wizard has
                no descriptor, and gating on one left the panel unreachable for
                exactly the people the wizard is for. A card preview is drawn when
                there is a descriptor to draw; otherwise the preset's own CSS is
                the swatch. */}
            {(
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
                          {DESCRIPTORS[doc.templateId as string] ? (
                            <DescriptorSlide
                              d={DESCRIPTORS[doc.templateId as string]}
                              index={0}
                              W={1320}
                              H={2868}
                              background={backgroundFor(p.name, 0, 1)}
                            />
                          ) : (
                            <span style={{ position: 'absolute', inset: 0, ...cssFrom(backgroundFor(p.name, 0, 1) ?? {}) }} />
                          )}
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
                  {/* The stack editor. It writes to the same document field the
                      preset buttons write to, so a tuned background is still a
                      preset plus a difference - which is what keeps it legible
                      when it is read back later. */}
                  {doc.background ? (
                    <div className="mt-2 space-y-2 rounded-lg border border-[#e2e8f0] p-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-medium text-[#475569]">Glows</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-[#64748b]">{glows.length} of 3</span>
                          <button
                            onClick={() => setBackground({ ...current, glows: [...glows, shuffledGlow(glows.length)] })}
                            disabled={glows.length >= 3}
                            className="rounded-md border border-[#e2e8f0] px-1.5 py-0.5 text-[10px] font-medium text-[#334155] hover:border-[#cbd5e1] disabled:opacity-40"
                          >
                            Add
                          </button>
                          <button
                            onClick={() => setBackground({ ...current, glows: glows.map((_g, i) => shuffledGlow(i)) })}
                            disabled={glows.length === 0}
                            className="rounded-md border border-[#e2e8f0] px-1.5 py-0.5 text-[10px] font-medium text-[#334155] hover:border-[#cbd5e1] disabled:opacity-40"
                          >
                            Shuffle
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-medium text-[#475569]">Texture</span>
                        <div className="flex gap-1">
                          {(['none', 'grain', 'noise', 'grid'] as const).map((t) => (
                            <button
                              key={t}
                              onClick={() => setBackground({ ...current, texture: t === 'none' ? undefined : { ...(current.texture ?? {}), type: t } })}
                              aria-pressed={(current.texture?.type ?? 'none') === t}
                              className={cn(
                                'rounded-md border px-1.5 py-0.5 text-[10px] font-medium capitalize',
                                (current.texture?.type ?? 'none') === t ? 'border-[#2563eb] text-[#1e3a8a]' : 'border-[#e2e8f0] text-[#475569]',
                              )}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-medium text-[#475569]">Applies to</span>
                        <div className="flex gap-1">
                          {(['slide', 'set'] as const).map((sc) => (
                            <button
                              key={sc}
                              onClick={() => setBackground({ ...current, continuity: { ...(current.continuity ?? {}), mode: 'pan' } }, sc)}
                              aria-pressed={(doc.background?.scope ?? 'slide') === sc}
                              className={cn(
                                'rounded-md border px-1.5 py-0.5 text-[10px] font-medium',
                                (doc.background?.scope ?? 'slide') === sc ? 'border-[#2563eb] text-[#1e3a8a]' : 'border-[#e2e8f0] text-[#475569]',
                              )}
                            >
                              {sc === 'slide' ? 'This slide' : 'All slides'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="text-[10px] leading-snug text-[#64748b]">
                        All slides pans one background across the set, so slide three is the third of it rather than a repeat.
                      </p>
                    </div>
                  ) : null}
                </Section>
              )}
            <Section title="Behind the composition">
              <div className="flex items-baseline justify-between">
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
            </Section>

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
              {COLOURWAYS.length > 0 ? (
                <div className="mt-2">
                  <p className="mb-1 text-[10px] text-[#64748b]">
                    This template's own colourways, each measured against the contrast its pairs need.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOURWAYS.map((cw) => {
                      const id = `cw-${template?.id ?? ''}-${cw.key}`
                      const selected = screenPaletteId === id
                      return (
                        <button
                          key={cw.key}
                          onClick={() => {
                            const p = paletteFromColourway(template?.id ?? 0, cw)
                            onDoc({ customPalette: p, paletteId: p.id })
                            onScreen({ paletteId: p.id })
                          }}
                          aria-pressed={selected}
                          title={`${cw.name}: ground ${cw.tokens.ground}, ink ${cw.tokens.ink}, accent ${cw.tokens.accent}`}
                          className={cn(
                            'flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-[10px] font-medium',
                            selected ? 'border-[#2563eb] text-[#1e3a8a]' : 'border-[#e2e8f0] text-[#475569] hover:border-[#cbd5e1]',
                          )}
                        >
                          <span className="h-3 w-3 rounded-sm border border-black/10" style={{ background: cw.tokens.ground }} />
                          <span className="h-3 w-3 rounded-sm border border-black/10" style={{ background: cw.tokens.ink }} />
                          <span className="h-3 w-3 rounded-sm border border-black/10" style={{ background: cw.tokens.accent }} />
                          {cw.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : null}
              {/* An app icon does what a website's colours would do, on the
                  device: the palette module reads five roles out of it and
                  measures every pair. It says so when it cannot make a readable
                  pair rather than shipping one that fails. */}
              <label className="mt-2 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]">
                <Upload size={12} aria-hidden />
                {readingIcon ? 'Reading the icon…' : 'Read colours from an app icon'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    e.currentTarget.value = ''
                    if (f) void readIcon(f)
                  }}
                />
              </label>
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

            <Section title="Typeface" hint="open licence">
              <TypefacePanel doc={doc} onDoc={onDoc} />
            </Section>
          </>
        )}

        {tab === 'layers' && (
          <>
            <Section title="Layers" hint={`${5 + layers.length} parts`}>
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
              <ul className="mt-2 space-y-1">
                {partRow({
                  part: 'headline',
                  label: 'Headline',
                  detail: screen.headline.replace(/\n/g, ' ').slice(0, 24) || 'Empty',
                  icon: <Type size={11} aria-hidden />,
                })}
                {partRow({
                  part: 'sub',
                  label: 'Supporting line',
                  detail: screen.sub.replace(/\n/g, ' ').slice(0, 24) || 'Empty',
                  icon: <Type size={11} aria-hidden />,
                })}
                {layers.length
                  ? layers.map((l) =>
                      partRow({
                        part: 'layers',
                        label: l.type === 'pill' ? 'Pill' : 'Text',
                        detail: l.text.replace(/\n/g, ' ').slice(0, 22) || 'Empty',
                        icon: <Square size={11} aria-hidden />,
                        added: true,
                        layer: l,
                      }),
                    )
                  : partRow({
                      part: 'layers',
                      label: 'Pill and extra text',
                      detail: 'none yet',
                      icon: <Square size={11} aria-hidden />,
                    })}
                {partRow({
                  part: 'screenshot',
                  label: 'Screenshot',
                  detail: 'inside the device',
                  icon: <ImageIcon size={11} aria-hidden />,
                })}
                {partRow({
                  part: 'background',
                  label: 'Background',
                  detail: 'theme and image',
                  icon: <Square size={11} aria-hidden />,
                })}
              </ul>
              <p className="mt-2 text-[10px] leading-[1.45] text-[#64748b]">
                What this screen is made of, top to bottom. The eye hides a part; the lock keeps it from being picked on
                the canvas. The two you add are marked.
              </p>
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
                <Section title="Stacking">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => moveLayer(selectedLayer.id, 1)}
                      className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]"
                    >
                      <ArrowUp size={11} aria-hidden />
                      Bring forward
                    </button>
                    <button
                      onClick={() => moveLayer(selectedLayer.id, -1)}
                      className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]"
                    >
                      <ArrowDown size={11} aria-hidden />
                      Send back
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setLayers(layers.filter((x) => x.id !== selectedLayer.id))
                      onSelectLayer(null)
                    }}
                    className="mt-1.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg text-[11px] font-medium text-[#b91c1c] hover:bg-[#fef2f2]"
                  >
                    <Trash2 size={12} aria-hidden />
                    Delete this element
                  </button>
                </Section>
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

            <Section title="Highlight" hint={hl ? hl.style : 'off'}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#475569]">A run of words on colour</span>
                <Switch
                  checked={!!hl}
                  onChange={(on) =>
                    onScreen(
                      {
                        highlight: on
                          ? { run: lastWord || screen.headline.trim(), style: 'marker', tone: 'accent', ink: false }
                          : undefined,
                      },
                      'highlight',
                    )
                  }
                  label="Highlight a run in the headline"
                />
              </div>
              {hl ? (
                <div className="mt-2 space-y-2">
                  <TextField
                    value={hl.run}
                    onChange={(v) => setHl({ run: v })}
                    placeholder="the words to cover"
                    ariaLabel="Highlighted words"
                    maxLength={64}
                  />
                  <p className={cn('text-[10px] leading-[1.4]', hlFound ? 'text-[#475569]' : 'text-[#b45309]')}>
                    {hlFound ? 'Covers those words in this headline.' : 'Not in this headline. '}
                    {!hlFound && lastWord ? (
                      <button onClick={() => setHl({ run: lastWord })} className="font-medium text-[#2563eb] hover:underline">
                        Use “{lastWord}”
                      </button>
                    ) : null}
                  </p>
                  <Segmented
                    size="sm"
                    ariaLabel="Highlight style"
                    value={hl.style}
                    onChange={(v) => setHl({ style: v })}
                    options={[
                      { value: 'bar', label: 'Bar' },
                      { value: 'marker', label: 'Marker' },
                      { value: 'block', label: 'Block' },
                    ]}
                  />
                  <div className="flex items-center gap-1">
                    {(['accent', 'ink', 'custom'] as const).map((tone) => (
                      <button
                        key={tone}
                        onClick={() => setHl({ tone })}
                        aria-pressed={hl.tone === tone}
                        className={cn(
                          'flex h-7 flex-1 items-center justify-center gap-1 rounded-md border text-[10px] font-medium capitalize transition-colors',
                          hl.tone === tone
                            ? 'border-[#2563eb] bg-[#f5f9ff] text-[#1e3a8a]'
                            : 'border-[#e2e8f0] text-[#475569] hover:border-[#cbd5e1]',
                        )}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/10"
                          style={{
                            background:
                              tone === 'accent' ? palette.accent : tone === 'ink' ? palette.ink : hl.color || palette.accent,
                          }}
                          aria-hidden
                        />
                        {tone}
                      </button>
                    ))}
                  </div>
                  {hl.tone === 'custom' ? (
                    <label className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] text-[#475569]">Colour</span>
                      <input
                        type="color"
                        value={hl.color || palette.accent}
                        aria-label="Highlight colour"
                        onChange={(e) => setHl({ color: e.target.value })}
                        className="h-6 w-8 cursor-pointer rounded border border-[#e2e8f0] bg-white p-0.5"
                      />
                    </label>
                  ) : null}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] text-[#475569]">Recolour the words</span>
                    <Switch checked={hl.ink} onChange={(v) => setHl({ ink: v })} label="Recolour the highlighted words for contrast" />
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-[10px] leading-[1.45] text-[#64748b]">
                  A bar, a marker stroke or a block behind part of the headline. Matched on the words, so it survives the copy
                  being rewritten.
                </p>
              )}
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
