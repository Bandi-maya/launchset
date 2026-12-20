import { useMemo, useState } from 'react'
import { Image as ImageIcon, Search, X } from 'lucide-react'
import type { ImageMeta } from '../../types'
import { RHYTHM_LABEL, TEMPLATES as TRY_SOURCE, type Template as TryTemplate } from '../../data/templates'
import { GALLERY, type GalleryTemplate as Template } from '../../data/gallery'
import { setSeed } from '../../lib/seed'
import { TemplateSlide } from '../templates/TemplateSlide'
import { DescriptorStrip } from '../templates/DescriptorStrip'
import { Button, cn, useToast } from '../ui/ui'

type Filter = 'all' | 'covers' | 'photo'

export function TemplateGallery({ onUse }: { onUse: (template: Template) => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Template | null>(null)
  const list = useMemo(
    () =>
      GALLERY.filter((t) =>
        filter === 'all' ? true : filter === 'covers' ? t.rhythm === 'alternate' : Boolean(t.measured),
      ).filter((t) => `${t.name} ${t.direction} ${RHYTHM_LABEL[t.rhythm] ?? t.rhythm}`.toLowerCase().includes(query.trim().toLowerCase())),
    [filter, query],
  )

  return (
    <section aria-labelledby="templates-heading" className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="templates-heading" className="text-[16px] font-semibold tracking-[-0.01em] text-[#0f172a]">
            Templates
          </h2>
          <p className="mt-0.5 text-[11.5px] text-[#64748b]">
            Named starting points. Pick one and your screenshots drop straight into it.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All'],
              ['covers', 'Covers'],
              ['photo', 'Photography'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              className={cn(
                'h-7 rounded-full px-2.5 text-[11px] font-medium transition-colors',
                filter === id ? 'bg-[#0f172a] text-white' : 'bg-white text-[#475569] ring-1 ring-[#e2e8f0] hover:ring-[#cbd5e1]',
              )}
            >
              {label}
            </button>
          ))}
          <label className="relative">
            <Search size={12} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[#94a3b8]" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates"
              aria-label="Search templates"
              className="h-7 w-[150px] rounded-full border border-[#e2e8f0] bg-white pl-6 pr-2 text-[11px] text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#3b82f6]"
            />
          </label>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((t) => (
          <article key={t.id} className="group overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
            <button
              onClick={() => setOpen(t)}
              aria-label={`Preview the ${t.name} set`}
              className="block w-full overflow-hidden bg-[#f8fafc] px-2.5 py-2.5 text-left"
            >
              <DescriptorStrip id={t.id} width={54} gap={5} radius={4} />
            </button>
            <div className="flex items-start justify-between gap-2 px-3 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-[12.5px] font-semibold text-[#0f172a]">{t.name}</h3>
                  <span className="rounded-full bg-[#f1f5f9] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-[#64748b]">
                    {RHYTHM_LABEL[t.rhythm] ?? t.rhythm}
                  </span>
                </div>
                <p className="mt-0.5 text-[10.5px] leading-[1.4] text-[#64748b]">{t.direction}</p>
              </div>
              <button
                onClick={() => onUse(t)}
                className="shrink-0 rounded-lg bg-[#0f172a] px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#1e293b]"
                aria-label={`Use ${t.name} template`}
              >
                Use
              </button>
            </div>
          </article>
        ))}
      </div>
      {!list.length ? <p className="mt-3 text-[11.5px] text-[#64748b]">No template matches that search.</p> : null}
      <TemplatePreview open={open} onClose={() => setOpen(null)} onUse={onUse} />
    </section>
  )
}

/** The full five-slide strip, at a size you can actually read. */
function TemplatePreview({ open, onClose, onUse }: { open: Template | null; onClose: () => void; onUse: (t: Template) => void }) {
  if (!open) return null
  const t = open
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/45 p-3" role="dialog" aria-modal="true" aria-label={`${t.name} template`}>
      <div className="max-h-[92dvh] w-full max-w-[1180px] overflow-auto rounded-2xl bg-white p-4 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.5)] sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#0f172a]">{t.name}</h2>
              <span className="rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-[#64748b]">
                {RHYTHM_LABEL[t.rhythm] ?? t.rhythm}
              </span>
            </div>
            <p className="mt-0.5 text-[11.5px] text-[#64748b]">{t.direction}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => onUse(t)}>
              Use {t.name}
            </Button>
            <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]">
              <X size={16} aria-hidden />
            </button>
          </div>
        </div>
        <div className="mt-3 overflow-x-auto">
          <DescriptorStrip id={t.id} width={196} gap={10} radius={8} />
        </div>
        <p className="mt-3 text-[10.5px] text-[#64748b]">
          Five slides, five compositions. The rhythm decides how the device count, the crop and the type move from one screen to the next.
        </p>
      </div>
    </div>
  )
}

const TRY_TEMPLATES = ['bloom', 'atlas', 'cascade']

export function TryScreenDialog({
  open,
  onClose,
  onUse,
}: {
  open: boolean
  onClose: () => void
  onUse: (template: TryTemplate, image: ImageMeta, headline: string) => void
}) {
  const toast = useToast()
  const [image, setImage] = useState<ImageMeta | null>(null)
  const [headline, setHeadline] = useState('Ship faster.')
  const [picked, setPicked] = useState('bloom')

  if (!open) return null

  const upload = (file: File | undefined) => {
    if (!file) return
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      toast('Use a PNG, JPEG or WebP.', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result)
      const probe = new Image()
      probe.onload = () =>
        setImage({ id: `try-${Date.now()}`, name: file.name, w: probe.width, h: probe.height, platform: 'ios', dataUrl })
      probe.onerror = () => toast('Couldn’t read that image. Try again.', 'error')
      probe.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  const templates = TRY_TEMPLATES.map((id) => TRY_SOURCE.find((t) => t.id === id)).filter(Boolean) as TryTemplate[]
  const chosen = templates.find((t) => t.id === picked) ?? templates[0]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-3" role="dialog" aria-modal="true" aria-label="Try your own screen">
      <div className="max-h-[92dvh] w-full max-w-[880px] overflow-auto rounded-2xl bg-white p-4 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.45)] sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#0f172a]">Try your own screen</h2>
            <p className="mt-0.5 text-[11.5px] text-[#64748b]">
              One screenshot, three covers. Your image stays in this browser.
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]">
            <X size={16} aria-hidden />
          </button>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-[220px_minmax(0,1fr)]">
          <div>
            <label className="flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cbd5e1] text-[11.5px] font-medium text-[#334155] hover:border-[#94a3b8]">
              <ImageIcon size={13} aria-hidden />
              {image ? 'Change screenshot' : 'Choose screenshot'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                aria-label="Choose screenshot for preview"
                onChange={(e) => upload(e.target.files?.[0])}
              />
            </label>
            <label className="mt-3 block text-[10.5px] text-[#64748b]">
              Cover headline
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                maxLength={48}
                aria-label="Cover headline"
                className="mt-1 h-9 w-full rounded-lg border border-[#e2e8f0] px-2.5 text-[12px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
              />
            </label>
            <Button
              variant="primary"
              size="sm"
              className="mt-4 w-full"
              onClick={() => {
                if (!image) {
                  toast('Choose a screenshot first.', 'error')
                  return
                }
                onUse(chosen, image, headline)
              }}
            >
              Use {chosen.name} in the editor
            </Button>
            <p className="mt-2 text-[10px] leading-[1.45] text-[#64748b]">
              A rough preview. The editor opens with this template; add the rest of your screens there.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => setPicked(t.id)}
                aria-pressed={picked === t.id}
                className={cn(
                  'rounded-lg border p-1.5 text-left transition-colors',
                  picked === t.id ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                )}
              >
                <div style={{ width: 150, height: 326, overflow: 'hidden', borderRadius: 5, position: 'relative' }}>
                  <div style={{ width: 1320, height: 2868, transform: 'scale(0.1136)', transformOrigin: 'top left' }}>
                    <TemplateSlide t={t} index={0} W={1320} H={2868} img={image?.dataUrl} />
                  </div>
                </div>
                <span className="mt-1 block text-center text-[10.5px] font-medium text-[#334155]">{t.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function useTemplateSeed(onCreate: () => void) {
  return (template: Template, image?: ImageMeta, headline?: string) => {
    setSeed({ templateId: template.id, image, headline })
    onCreate()
  }
}
