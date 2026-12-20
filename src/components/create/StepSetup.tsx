import { Check, Languages, LayoutGrid, Monitor, Smartphone, Square } from 'lucide-react'
import type { Doc, FormatId } from '../../types'
import { FORMATS, FORMAT_BY_ID } from '../../data/formats'
import { PALETTES, gradientCss } from '../../data/palettes'
import { FONTS, LAYOUTS, LAYOUT_BY_ID } from '../../data/layouts'
import { cn } from '../ui/ui'

const ICON: Record<string, typeof Smartphone> = {
  phone: Smartphone,
  tablet: Square,
  feature: Monitor,
  social: LayoutGrid,
}

/** Store formats here; social and ad sizes are picked in the editor. */
const STORE_FORMATS = FORMATS.filter((f) => f.family !== 'social')

const LOCALES: Array<[string, string]> = [
  ['de', 'German'],
  ['fr', 'French'],
  ['es', 'Spanish'],
  ['pt-BR', 'Portuguese'],
  ['ja', 'Japanese'],
  ['ko', 'Korean'],
  ['zh-Hans', 'Chinese'],
  ['hi', 'Hindi'],
]

/**
 * Three cards for the format you are most likely to want, and a select for the
 * rest of the store sizes: thirteen cards in one grid is what pushed the only
 * decision on this step below the fold.
 */
function primaryFormats(platform: Doc['platform']): FormatId[] {
  const pool = STORE_FORMATS.filter((f) => (platform === 'android' ? f.family === 'play' : f.family === 'appstore'))
  const preferred =
    platform === 'android'
      ? ['android-phone', 'android-7', 'android-10']
      : platform === 'tablet'
        ? ['ipad-13', 'ipad-129', 'ipad-11']
        : ['ios-69', 'ios-65', 'ios-63']
  const ids = preferred.filter((id) => pool.some((f) => f.id === id))
  return ids.length === 3 ? ids : pool.slice(0, 3).map((f) => f.id)
}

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
  const primaries = primaryFormats(draft.platform)
  const palette = [...(draft.customPalette ? [draft.customPalette] : []), ...PALETTES]
  const themeName = palette.find((p) => p.id === draft.paletteId)?.name ?? 'Theme'
  const font = FONTS.find((f) => f.id === draft.fontId) ?? FONTS[0]

  return (
    <div className="mx-auto w-full max-w-[1112px] px-4 pb-10 sm:px-6">
      <div className="pt-2 sm:pt-4">
        <h1 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#0f172a] sm:text-[27px]">
          Pick the store format
        </h1>
        <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-[1.55] text-[#64748b]">
          The editor and the export both work at exactly these pixels. Social and ad sizes are one switch away in the
          editor.
        </p>
      </div>

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[640px_minmax(0,1fr)]">
        <div className="min-w-0">
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12.5px] font-semibold text-[#0f172a]">Style</h2>
          <p className="mt-0.5 text-[10.5px] text-[#64748b]">
            Applies to the whole set. Any screen can still be changed on its own in the editor.
          </p>

          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">Theme</p>
          <div className="mt-1.5 flex gap-[5px] overflow-x-auto pb-0.5">
            {palette.map((p) => {
              const selected = draft.paletteId === p.id
              return (
                <button
                  key={p.id}
                  onClick={() => onPatch({ paletteId: p.id })}
                  aria-pressed={selected}
                  aria-label={`${p.name} theme`}
                  title={p.name}
                  className={cn(
                    'h-[34px] w-[56px] shrink-0 overflow-hidden rounded-lg border transition-colors',
                    selected ? 'border-[#2563eb] ring-2 ring-[#2563eb]/25' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                  )}
                >
                  <span className="block h-full w-full" style={{ background: gradientCss(p, true) }} />
                </button>
              )
            })}
          </div>

          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">Layout</p>
          <div className="mt-1.5 grid grid-cols-5 gap-1.5">
            {LAYOUTS.map((l) => {
              const selected = draft.layoutId === l.id
              return (
                <button
                  key={l.id}
                  onClick={() => onPatch({ layoutId: l.id })}
                  aria-pressed={selected}
                  className={cn(
                    'h-8 rounded-lg border px-1.5 text-[10.5px] font-medium transition-colors',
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
          <div className="mt-1.5 grid grid-cols-4 gap-1.5">
            {FONTS.map((f) => {
              const selected = draft.fontId === f.id
              return (
                <button
                  key={f.id}
                  onClick={() => onPatch({ fontId: f.id })}
                  aria-pressed={selected}
                  className={cn(
                    'flex h-9 items-center gap-1.5 rounded-lg border px-2 transition-colors',
                    selected ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                  )}
                >
                  <span
                    style={{ fontFamily: f.css, fontWeight: f.weight, letterSpacing: (f as { tracking?: string }).tracking }}
                    className="text-[13px] leading-none text-[#0f172a]"
                  >
                    {(f as { specimen?: string }).specimen ?? 'Aa'}
                  </span>
                  <span className="truncate text-[10.5px] font-medium text-[#475569]">{f.name}</span>
                </button>
              )
            })}
          </div>
        </section>

      <section className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[12.5px] font-semibold text-[#0f172a]">Store format</h2>
          <span className="text-[10.5px] text-[#64748b]">One set exports at exactly this size</span>
        </div>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {primaries.map((id) => {
            const f = FORMAT_BY_ID[id]
            if (!f) return null
            const Icon = ICON[f.kind] ?? LayoutGrid
            const selected = draft.formatId === f.id
            return (
              <button
                key={f.id}
                onClick={() => onFormat(f.id)}
                aria-pressed={selected}
                className={cn(
                  'w-full max-w-[200px] rounded-2xl border bg-white p-3 text-left transition-all duration-150',
                  selected
                    ? 'border-[#2563eb] shadow-[0_0_0_1px_#2563eb,0_6px_16px_-10px_rgba(37,99,235,0.45)]'
                    : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] text-[#475569]">
                    <Icon size={15} strokeWidth={1.9} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-[#0f172a]">{f.label}</span>
                  {selected ? (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-white">
                      <Check size={10} strokeWidth={3} aria-hidden />
                    </span>
                  ) : null}
                </span>
                <span className="mt-1.5 block font-mono text-[10.5px] text-[#475569]">
                  {f.w} × {f.h} px
                </span>
                <span className="mt-0.5 block text-[10.5px] leading-[1.35] text-[#64748b]">{f.note}</span>
                {f.id === recommended ? (
                  <span className="mt-1.5 inline-block rounded-full bg-[#eff6ff] px-1.5 py-[1px] text-[9px] font-semibold uppercase tracking-[0.06em] text-[#2563eb]">
                    Best
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
        <label className="mt-3 flex max-w-[620px] items-center gap-2 text-[11px] text-[#64748b]">
          <span className="shrink-0">Another store size</span>
          <select
            value={primaries.includes(draft.formatId) ? '' : draft.formatId}
            onChange={(e) => e.target.value && onFormat(e.target.value)}
            aria-label="Another store size"
            className="h-8 min-w-0 flex-1 rounded-lg border border-[#e2e8f0] bg-white px-2 text-[11.5px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
          >
            <option value="">Pick from all {STORE_FORMATS.length} store sizes…</option>
            {STORE_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} · {f.w}×{f.h}
              </option>
            ))}
          </select>
        </label>
      </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#e2e8f0] bg-white p-4">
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
              {LOCALES.map(([code, label]) => {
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

          <section className="rounded-2xl border border-[#e2e8f0] bg-white p-4">
            <h2 className="text-[12.5px] font-semibold text-[#0f172a]">Your set</h2>
            <dl className="mt-2 space-y-1.5 text-[11.5px]">
              {[
                ['Screens', `${draft.screens.length}`],
                ['App', draft.appName || 'Untitled set'],
                ['Layout', LAYOUT_BY_ID[draft.layoutId].name],
                ['Theme', themeName],
                ['Typeface', font.name],
                ['Format', FORMAT_BY_ID[draft.formatId]?.short ?? draft.formatId],
                ['Languages', locales.length ? locales.map((l) => l.label).join(', ') : 'none'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3">
                  <dt className="shrink-0 text-[#64748b]">{label}</dt>
                  <dd className="truncate text-right font-medium text-[#0f172a]">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#f8fafc] px-3 py-2">
              <span className="text-[11.5px] text-[#475569]">Background gradients</span>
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
                    'absolute left-0 top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-200',
                    draft.gradient ? 'translate-x-[18px]' : 'translate-x-[2px]',
                  )}
                />
              </button>
            </div>
          </section>
        </div>
      </div>

    </div>
  )
}
