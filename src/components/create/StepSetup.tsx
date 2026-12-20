import { Check, Languages, LayoutGrid, Monitor, Smartphone, Square } from 'lucide-react'
import type { Doc, FormatId } from '../../types'
import { FORMATS } from '../../data/formats'
import { PALETTES, gradientCss } from '../../data/palettes'
import { FONTS, LAYOUTS } from '../../data/layouts'
import { LAYOUT_BY_ID } from '../../data/layouts'
import { cn } from '../ui/ui'

const ICON: Record<string, typeof Smartphone> = {
  phone: Smartphone,
  tablet: Square,
  feature: Monitor,
  social: LayoutGrid,
}

/** Store formats here; social and ad sizes are picked in the editor. */
const STORE_FORMATS = FORMATS.filter((f) => f.family !== 'social')

export function StepSetup({
  draft,
  onFormat,
  onGradient,
  onLocales,
  onPatch,
}: {
  draft: Doc
  onFormat: (id: FormatId) => void
  onGradient: (v: boolean) => void
  onLocales: (locales: Doc['locales']) => void
  onPatch: (patch: Partial<Doc>) => void
}) {
  const locales = draft.locales ?? []
  const addLocale = (code: string, label: string) => {
    if (locales.some((l) => l.code === code)) return
    onLocales([...locales, { code, label, headlines: draft.screens.map((s) => s.headline) }])
  }
  const recommended: FormatId =
    draft.platform === 'android' ? 'android-phone' : draft.platform === 'tablet' ? 'ipad-13' : 'ios-69'

  return (
    <div className="mx-auto w-full max-w-[880px] px-4 pb-24 sm:px-6">
      <div className="pt-6 text-center sm:pt-8">
        <h1 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#0f172a] sm:text-[27px]">
          Pick the store format
        </h1>
        <p className="mx-auto mt-1.5 max-w-[480px] text-[12.5px] leading-[1.55] text-[#64748b]">
          The editor and the export both work at exactly these pixels. Social and ad sizes are one switch away in the
          editor.
        </p>
      </div>

      <section className="mt-6 rounded-2xl border border-[#e2e8f0] bg-white p-3.5">
        <h2 className="text-[12.5px] font-semibold text-[#0f172a]">Style</h2>
        <p className="mt-0.5 text-[10.5px] text-[#64748b]">
          Applies to the whole set. Any screen can still be changed on its own in the editor.
        </p>

        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">Theme</p>
        <div className="mt-1.5 grid grid-cols-5 gap-1.5 sm:grid-cols-8">
          {[...(draft.customPalette ? [draft.customPalette] : []), ...PALETTES].map((p) => {
            const selected = draft.paletteId === p.id
            return (
              <button
                key={p.id}
                onClick={() => onPatch({ paletteId: p.id })}
                aria-pressed={selected}
                aria-label={`${p.name} theme`}
                title={p.name}
                className={cn(
                  'overflow-hidden rounded-lg border transition-colors',
                  selected ? 'border-[#2563eb] ring-2 ring-[#2563eb]/25' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                )}
              >
                <span className="block h-7 w-full" style={{ background: gradientCss(p, true) }} />
              </button>
            )
          })}
        </div>

        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">Layout</p>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {LAYOUTS.map((l) => {
            const selected = draft.layoutId === l.id
            return (
              <button
                key={l.id}
                onClick={() => onPatch({ layoutId: l.id })}
                aria-pressed={selected}
                className={cn(
                  'rounded-lg border px-1.5 py-1 text-[10.5px] font-medium transition-colors',
                  selected
                    ? 'border-[#2563eb] bg-[#f5f9ff] text-[#1e3a8a]'
                    : 'border-[#e2e8f0] text-[#334155] hover:border-[#cbd5e1]',
                )}
              >
                {l.name}
              </button>
            )
          })}
        </div>

        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">Typeface</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {FONTS.map((f) => {
            const selected = draft.fontId === f.id
            return (
              <button
                key={f.id}
                onClick={() => onPatch({ fontId: f.id })}
                aria-pressed={selected}
                className={cn(
                  'flex h-9 items-center gap-1.5 rounded-lg border px-2.5 transition-colors',
                  selected ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                )}
              >
                <span style={{ fontFamily: f.css, fontWeight: f.weight }} className="text-[14px] text-[#0f172a]">
                  Aa
                </span>
                <span className="text-[10.5px] font-medium text-[#475569]">{f.name}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-[#e2e8f0] bg-white p-3.5">
        <div className="flex items-center gap-2">
          <Languages size={15} className="text-[#475569]" aria-hidden />
          <h2 className="text-[12.5px] font-semibold text-[#0f172a]">Languages</h2>
          <span className="ml-auto text-[10.5px] text-[#64748b]">{locales.length || 'none'} selected</span>
        </div>
        <p className="mt-1 text-[10.5px] leading-[1.45] text-[#64748b]">
          Each language keeps the same layout and gets its own copy and folder in the export. Write the words in
          Translations once the project opens.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[
            ['de', 'German'],
            ['fr', 'French'],
            ['es', 'Spanish'],
            ['pt-BR', 'Portuguese'],
            ['ja', 'Japanese'],
            ['ko', 'Korean'],
            ['zh-Hans', 'Chinese'],
            ['hi', 'Hindi'],
          ].map(([code, label]) => {
            const on = locales.some((l) => l.code === code)
            return (
              <button
                key={code}
                onClick={() => (on ? onLocales(locales.filter((l) => l.code !== code)) : addLocale(code, label))}
                aria-pressed={on}
                className={cn(
                  'h-7 rounded-full px-2.5 text-[10.5px] font-medium transition-colors',
                  on ? 'bg-[#0f172a] text-white' : 'bg-[#f1f5f9] text-[#334155] hover:bg-[#e2e8f0]',
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {STORE_FORMATS.map((f) => {
          const Icon = ICON[f.kind] ?? LayoutGrid
          const selected = draft.formatId === f.id
          return (
            <button
              key={f.id}
              onClick={() => onFormat(f.id)}
              aria-pressed={selected}
              className={cn(
                'flex items-start gap-3 rounded-2xl border bg-white p-3.5 text-left transition-all duration-150',
                selected
                  ? 'border-[#2563eb] shadow-[0_0_0_1px_#2563eb,0_6px_16px_-10px_rgba(37,99,235,0.45)]'
                  : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
              )}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1f5f9] text-[#475569]">
                <Icon size={17} strokeWidth={1.9} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[13.5px] font-semibold text-[#0f172a]">{f.label}</span>
                  {f.id === recommended && (
                    <span className="rounded-full bg-[#eff6ff] px-1.5 py-[1px] text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#2563eb]">
                      Recommended
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-[#475569]">
                  {f.w} × {f.h} px
                </span>
                <span className="mt-0.5 block text-[11px] text-[#64748b]">{f.note}</span>
              </span>
              {selected && (
                <span className="mt-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563eb] text-white">
                  <Check size={10} strokeWidth={3} aria-hidden />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#e8ecf1] bg-white px-4 py-3">
        <div>
          <p className="text-[12.5px] font-semibold text-[#0f172a]">Background gradients</p>
          <p className="mt-0.5 text-[11px] text-[#64748b]">Off uses the theme’s flat base colour instead.</p>
        </div>
        <button
          role="switch"
          aria-checked={draft.gradient}
          aria-label="Background gradients"
          onClick={() => onGradient(!draft.gradient)}
          className={cn(
            'relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors duration-200',
            draft.gradient ? 'bg-[#2563eb]' : 'bg-[#cbd5e1]',
          )}
        >
          <span
            className={cn(
              'absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-200',
              draft.gradient ? 'translate-x-[18px]' : 'translate-x-[2px]',
            )}
          />
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-[#0f172a] p-4 text-white">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-white/55">Ready to open</p>
        <p className="mt-1.5 text-[14px] font-semibold">
          {draft.screens.length} screens · {LAYOUT_BY_ID[draft.layoutId].name} · {draft.appName || 'Your app'}
        </p>
        <p className="mt-1 text-[11.5px] leading-[1.5] text-white/65">
          Every screen exports at exactly the size you picked, rendered in this tab. No upload, no queue.
        </p>
      </div>
    </div>
  )
}
