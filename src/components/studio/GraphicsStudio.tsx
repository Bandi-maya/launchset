import { useMemo, useRef, useState } from 'react'
import { Download, FileArchive, Loader2 } from 'lucide-react'
import type { Doc, Format, ImageMeta, LayoutId, ScreenDoc } from '../../types'
import { FORMATS } from '../../data/formats'
import { LAYOUTS } from '../../data/layouts'
import { download, rasterise, zipFiles, type ExportFile } from '../../lib/export'
import { ScreenCanvas } from '../canvas/ScreenCanvas'
import { MiniCanvas } from '../editor/MiniCanvas'
import { Button, useToast } from '../ui/ui'
import { slug } from './IconStudio'

const SOCIAL = FORMATS.filter((f) => f.platform === 'social')

export function GraphicsStudio({
  doc,
  images,
  onDoc,
}: {
  doc: Doc
  images: Record<string, ImageMeta>
  onDoc: (patch: Partial<Doc>) => void
}) {
  const graphics = doc.graphics ?? { formatIds: SOCIAL.map((f) => f.id), templateId: doc.layoutId, screenCount: 1 }
  const toast = useToast()
  const stageRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [stage, setStage] = useState<{ format: Format; screen: ScreenDoc } | null>(null)

  const template = graphics.templateId
  const screenCount = Math.min(graphics.screenCount || 1, doc.screens.length)
  const selected = graphics.formatIds.filter((id) => SOCIAL.some((f) => f.id === id))

  const graphicsScreen = (index: number): ScreenDoc => {
    const base = doc.screens[index] ?? doc.screens[0]
    return { ...base, layoutId: template, paletteId: base.paletteId, layers: base.layers }
  }

  const preview = useMemo(
    () => SOCIAL.filter((f) => selected.includes(f.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selected.join(','), template, screenCount, doc.screens.length],
  )

  const patch = (p: Partial<typeof graphics>) => onDoc({ graphics: { ...graphics, ...p } })

  const toggleFormat = (id: string) => {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]
    patch({ formatIds: next })
  }

  const renderOne = async (format: Format, screen: ScreenDoc): Promise<Blob> => {
    setStage({ format, screen })
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))))
    const node = stageRef.current?.querySelector<HTMLElement>('[data-screen-canvas]')
    if (!node) throw new Error('missing stage')
    return rasterise(node, format.w, format.h)
  }

  const exportAll = async () => {
    if (!selected.length) return
    setBusy(true)
    try {
      const files: ExportFile[] = []
      for (const id of selected) {
        const format = SOCIAL.find((f) => f.id === id)
        if (!format) continue
        for (let i = 0; i < screenCount; i += 1) {
          const blob = await renderOne(format, graphicsScreen(i))
          files.push({ name: `${format.id}-${String(i + 1).padStart(2, '0')}.png`, blob })
        }
      }
      download(await zipFiles(files), `${slug(doc.name)}-graphics.zip`)
      toast(`${files.length} graphics exported`, 'success')
    } catch {
      toast('Couldn’t export the graphics. Try again.', 'error')
    } finally {
      setStage(null)
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-4">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Template</h2>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {LAYOUTS.map((l) => {
              const isOn = l.id === template
              return (
                <button
                  key={l.id}
                  onClick={() => patch({ templateId: l.id as LayoutId })}
                  aria-pressed={isOn}
                  className={
                    'rounded-lg border px-2 py-1.5 text-left text-[10.5px] font-medium transition-colors ' +
                    (isOn ? 'border-[#2563eb] bg-[#f5f9ff] text-[#1e3a8a]' : 'border-[#e2e8f0] text-[#334155] hover:border-[#cbd5e1]')
                  }
                >
                  {l.name}
                </button>
              )
            })}
          </div>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Screens in each graphic</h2>
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                onClick={() => patch({ screenCount: n })}
                disabled={n > doc.screens.length}
                aria-pressed={screenCount === n}
                className={
                  'h-8 flex-1 rounded-lg border text-[11.5px] font-medium transition-colors disabled:opacity-40 ' +
                  (screenCount === n ? 'border-[#2563eb] bg-[#f5f9ff] text-[#1e3a8a]' : 'border-[#e2e8f0] text-[#334155] hover:border-[#cbd5e1]')
                }
              >
                {n}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[10px] leading-[1.4] text-[#64748b]">Uses the first screens of the set, in order.</p>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[12px] font-semibold text-[#0f172a]">Formats</h2>
            <span className="text-[10.5px] text-[#64748b]">{selected.length} selected</span>
          </div>
          <ul className="mt-2 space-y-1">
            {SOCIAL.map((f) => {
              const on = selected.includes(f.id)
              return (
                <li key={f.id}>
                  <label className="flex items-center gap-2 rounded-md px-1 py-1 text-[11px] text-[#334155] hover:bg-[#f8fafc]">
                    <input type="checkbox" checked={on} onChange={() => toggleFormat(f.id)} className="accent-[#2563eb]" />
                    <span className="flex-1 truncate">{f.label}</span>
                    <span className="text-[10px] text-[#94a3b8]">
                      {f.w}×{f.h}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
          <div className="mt-2.5 flex gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => patch({ formatIds: SOCIAL.map((f) => f.id) })}>
              All
            </Button>
            <Button variant="ghost" size="sm" onClick={() => patch({ formatIds: [] })}>
              None
            </Button>
          </div>
          <Button variant="primary" size="sm" className="mt-2 w-full" onClick={exportAll} disabled={busy || !selected.length}>
            {busy ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <FileArchive size={13} aria-hidden />}
            Export {selected.length * screenCount} PNGs
          </Button>
        </section>
      </div>

      <div className="space-y-4">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[12px] font-semibold text-[#0f172a]">Preview</h2>
            <span className="text-[10.5px] text-[#64748b]">True composition, scaled to fit</span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {preview.map((f) => (
              <figure key={f.id} className="overflow-hidden rounded-lg border border-[#e2e8f0]">
                <div className="flex items-center justify-center bg-[#f8fafc] p-2">
                  <MiniCanvas
                    doc={doc}
                    screen={graphicsScreen(0)}
                    format={f}
                    image={images[(doc.screens[0]?.imageId ?? '')]}
                    bgImage={doc.screens[0]?.bgImageId ? images[doc.screens[0].bgImageId] : undefined}
                    index={0}
                    total={doc.screens.length}
                    width={196}
                    radius={4}
                  />
                </div>
              </figure>
            ))}
          </div>
          {!preview.length ? (
            <p className="mt-3 text-[11px] text-[#64748b]">Pick at least one format to see a preview.</p>
          ) : null}
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Also on this project</h2>
          <p className="mt-0.5 text-[10.5px] leading-[1.5] text-[#64748b]">
            App icon, store listing, landing page, translations and the promo video are in the tabs above. They read the
            same project, so a change to the theme or the copy reaches all of them.
          </p>
          <div className="mt-2 flex gap-2">
            <Button variant="secondary" size="sm" onClick={exportAll} disabled={busy || !selected.length}>
              <Download size={13} aria-hidden />
              Download ZIP
            </Button>
          </div>
        </section>
      </div>

      <div ref={stageRef} aria-hidden style={{ position: 'fixed', left: -30000, top: 0, pointerEvents: 'none' }}>
        {stage ? (
          <ScreenCanvas
            doc={doc}
            screen={stage.screen}
            format={stage.format}
            image={images[(stage.screen.imageId ?? '')]}
            bgImage={stage.screen.bgImageId ? images[stage.screen.bgImageId] : undefined}
            index={0}
            total={doc.screens.length}
          />
        ) : null}
      </div>
    </div>
  )
}
