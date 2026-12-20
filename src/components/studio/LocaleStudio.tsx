import { useRef, useState } from 'react'
import { FileArchive, Languages, Loader2, Plus, Trash2 } from 'lucide-react'
import type { Doc, Format, ImageMeta, LocaleEntry, ScreenDoc } from '../../types'
import { FORMAT_BY_ID, FORMATS } from '../../data/formats'
import { download, rasterise, zipFiles, type ExportFile } from '../../lib/export'
import { ScreenCanvas } from '../canvas/ScreenCanvas'
import { Button, useToast } from '../ui/ui'
import { slug } from './IconStudio'

const SUGGESTED: Array<{ code: string; label: string }> = [
  { code: 'de', label: 'German' },
  { code: 'fr', label: 'French' },
  { code: 'es', label: 'Spanish' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
  { code: 'it', label: 'Italian' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh-Hans', label: 'Chinese (Simplified)' },
  { code: 'hi', label: 'Hindi' },
  { code: 'ar', label: 'Arabic' },
]

export function LocaleStudio({
  doc,
  images,
  onDoc,
}: {
  doc: Doc
  images: Record<string, ImageMeta>
  onDoc: (patch: Partial<Doc>) => void
}) {
  const locales = doc.locales ?? []
  const toast = useToast()
  const stageRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [active, setActive] = useState(0)
  const [stage, setStage] = useState<{ format: Format; screen: ScreenDoc } | null>(null)

  const setLocales = (next: LocaleEntry[]) => onDoc({ locales: next })

  const addLocale = (code: string, label: string) => {
    if (locales.some((l) => l.code === code)) {
      toast('That language is already here.', 'error')
      return
    }
    setLocales([
      ...locales,
      { code, label, headlines: doc.screens.map((s) => s.headline) },
    ])
    setActive(locales.length)
  }

  const patchLocale = (index: number, patch: Partial<LocaleEntry>) => {
    setLocales(locales.map((l, i) => (i === index ? { ...l, ...patch } : l)))
  }

  const renderLocale = async (locale: LocaleEntry, formatIds: string[]): Promise<ExportFile[]> => {
    const files: ExportFile[] = []
    for (const formatId of formatIds) {
      const format = FORMAT_BY_ID[formatId]
      if (!format) continue
      for (let i = 0; i < doc.screens.length; i += 1) {
        const screen: ScreenDoc = {
          ...doc.screens[i],
          headline: locale.headlines[i] ?? doc.screens[i].headline,
        }
        setStage({ format, screen })
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))))
        const node = stageRef.current?.querySelector<HTMLElement>('[data-screen-canvas]')
        if (!node) throw new Error('missing stage')
        const blob = await rasterise(node, format.w, format.h)
        files.push({ name: `${locale.code}/${format.id}-${String(i + 1).padStart(2, '0')}.png`, blob })
      }
    }
    return files
  }

  const storeFormats = FORMATS.filter((f) => f.family === 'appstore' || f.family === 'play').map((f) => f.id)

  const exportAll = async () => {
    if (!locales.length) return
    setBusy('all')
    try {
      const files: ExportFile[] = []
      for (const locale of locales) files.push(...(await renderLocale(locale, [doc.formatId])))
      download(await zipFiles(files), `${slug(doc.name)}-translations.zip`)
      toast(`${locales.length} languages exported`, 'success')
    } catch {
      toast('Couldn’t export the translations. Try again.', 'error')
    } finally {
      setStage(null)
      setBusy(null)
    }
  }

  const exportOne = async (locale: LocaleEntry) => {
    setBusy(locale.code)
    try {
      const files = await renderLocale(locale, [doc.formatId])
      download(await zipFiles(files), `${slug(doc.name)}-${locale.code}.zip`)
      toast(`${locale.label} exported`, 'success')
    } catch {
      toast('Couldn’t export that language. Try again.', 'error')
    } finally {
      setStage(null)
      setBusy(null)
    }
  }

  const exportEverySize = async () => {
    if (!locales.length) return
    setBusy('sizes')
    try {
      const files: ExportFile[] = []
      for (const locale of locales) files.push(...(await renderLocale(locale, storeFormats)))
      download(await zipFiles(files), `${slug(doc.name)}-all-sizes-translations.zip`)
      toast('Every size and language exported', 'success')
    } catch {
      toast('Couldn’t export. Try again.', 'error')
    } finally {
      setStage(null)
      setBusy(null)
    }
  }

  const current = locales[active]

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-4">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Languages</h2>
          {locales.length ? (
            <ul className="mt-2 space-y-1">
              {locales.map((l, i) => (
                <li
                  key={l.code}
                  className={
                    'flex items-center gap-1 rounded-lg border px-1.5 py-1 ' +
                    (i === active ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0]')
                  }
                >
                  <button
                    onClick={() => setActive(i)}
                    className="min-w-0 flex-1 truncate text-left text-[11px] text-[#0f172a]"
                    aria-pressed={i === active}
                  >
                    {l.label} <span className="text-[#94a3b8]">{l.code}</span>
                  </button>
                  <button
                    onClick={() => void exportOne(l)}
                    disabled={busy !== null}
                    aria-label={`Export ${l.label}`}
                    className="rounded p-0.5 text-[#64748b] hover:bg-white disabled:opacity-40"
                  >
                    {busy === l.code ? <Loader2 size={11} className="animate-spin" aria-hidden /> : <FileArchive size={11} aria-hidden />}
                  </button>
                  <button
                    onClick={() => {
                      setLocales(locales.filter((_, j) => j !== i))
                      setActive(0)
                    }}
                    aria-label={`Remove ${l.label}`}
                    className="rounded p-0.5 text-[#b91c1c] hover:bg-white"
                  >
                    <Trash2 size={11} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[10.5px] leading-[1.45] text-[#64748b]">
              Add a language and write its copy. The layout, theme and frames stay identical, which is what the stores
              expect across a localised set.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Add a language</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGGESTED.filter((s) => !locales.some((l) => l.code === s.code)).map((s) => (
              <button
                key={s.code}
                onClick={() => addLocale(s.code, s.label)}
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#e2e8f0] px-2 text-[10.5px] font-medium text-[#334155] hover:border-[#cbd5e1]"
              >
                <Plus size={10} aria-hidden />
                {s.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => addLocale(`x-${locales.length + 1}`, 'Another language')}
            className="mt-2 text-[10.5px] font-medium text-[#2563eb] hover:underline"
          >
            Add a custom language
          </button>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Export</h2>
          <Button variant="primary" size="sm" className="mt-2 w-full" onClick={exportAll} disabled={busy !== null || !locales.length}>
            {busy === 'all' ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <FileArchive size={13} aria-hidden />}
            All languages
          </Button>
          <Button variant="secondary" size="sm" className="mt-1.5 w-full" onClick={exportEverySize} disabled={busy !== null || !locales.length}>
            {busy === 'sizes' ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <Languages size={13} aria-hidden />}
            Every store size, every language
          </Button>
          <p className="mt-2 text-[10px] leading-[1.45] text-[#64748b]">
            Each language gets its own folder inside the ZIP, named by its store code.
          </p>
        </section>
      </div>

      <div className="space-y-4">
        {current ? (
          <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[12px] font-semibold text-[#0f172a]">
                {current.label} <span className="font-normal text-[#64748b]">{current.code}</span>
              </h2>
              <button
                onClick={() => patchLocale(active, { headlines: doc.screens.map((s) => s.headline) })}
                className="text-[10.5px] font-medium text-[#2563eb] hover:underline"
              >
                Copy the source copy
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {doc.screens.map((s, i) => (
                <label key={s.id} className="block">
                  <span className="text-[10px] text-[#64748b]">Screen {i + 1}</span>
                  <input
                    value={current.headlines[i] ?? ''}
                    onChange={(e) =>
                      patchLocale(active, {
                        headlines: doc.screens.map((_, j) => (j === i ? e.target.value : current.headlines[j] ?? '')),
                      })
                    }
                    aria-label={`${current.label} headline for screen ${i + 1}`}
                    className="mt-0.5 h-8 w-full rounded-lg border border-[#e2e8f0] px-2 text-[11.5px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
                  />
                </label>
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-xl border border-[#e2e8f0] bg-white p-6">
            <p className="text-[11.5px] leading-[1.55] text-[#64748b]">
              No languages yet. Add one on the left; the set keeps its layout and theme, and only the words change.
            </p>
          </section>
        )}

        {current ? (
          <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
            <h2 className="text-[12px] font-semibold text-[#0f172a]">Preview</h2>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {doc.screens.slice(0, 3).map((s, i) => {
                const format = FORMAT_BY_ID[doc.formatId]
                const screen: ScreenDoc = { ...s, headline: current.headlines[i] ?? s.headline }
                return (
                  <div key={s.id} className="overflow-hidden rounded-lg border border-[#e2e8f0]">
                    <div style={{ position: 'relative', width: '100%', aspectRatio: `${format.w} / ${format.h}`, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: format.w,
                          height: format.h,
                          transform: 'scale(0.16)',
                          transformOrigin: 'top left',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                        }}
                      >
                        <ScreenCanvas
                          doc={doc}
                          screen={screen}
                          format={format}
                          image={images[s.imageId]}
                          index={i}
                          total={doc.screens.length}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        ) : null}
      </div>

      <div ref={stageRef} aria-hidden style={{ position: 'fixed', left: -30000, top: 0, pointerEvents: 'none' }}>
        {stage ? (
          <ScreenCanvas
            doc={doc}
            screen={stage.screen}
            format={stage.format}
            image={images[stage.screen.imageId]}
            index={0}
            total={doc.screens.length}
          />
        ) : null}
      </div>
    </div>
  )
}
