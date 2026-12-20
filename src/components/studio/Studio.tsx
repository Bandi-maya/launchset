import { useState } from 'react'
import { ArrowLeft, Image as ImageIcon, Layers, LayoutTemplate, Languages, ListChecks, Play, Share2 } from 'lucide-react'
import type { Doc, ImageMeta } from '../../types'
import { cn } from '../ui/ui'
import { GraphicsStudio } from './GraphicsStudio'
import { IconStudio } from './IconStudio'
import { CopyStudio } from './CopyStudio'
import { WebsiteStudio } from './WebsiteStudio'
import { LocaleStudio } from './LocaleStudio'
import { VideoStudio } from './VideoStudio'

export type StudioTab = 'graphics' | 'icon' | 'listing' | 'website' | 'locales' | 'video'

const TABS: Array<{ id: StudioTab; label: string; icon: React.ReactNode; hint: string }> = [
  { id: 'graphics', label: 'Graphics', icon: <LayoutTemplate size={14} aria-hidden />, hint: 'Headers, social and ad sizes' },
  { id: 'icon', label: 'App icon', icon: <Layers size={14} aria-hidden />, hint: 'One artwork, every size' },
  { id: 'listing', label: 'Store listing', icon: <ListChecks size={14} aria-hidden />, hint: 'Title, subtitle, keywords' },
  { id: 'website', label: 'Landing page', icon: <Share2 size={14} aria-hidden />, hint: 'A one-page site, exported' },
  { id: 'locales', label: 'Translations', icon: <Languages size={14} aria-hidden />, hint: 'Per-language copy and sets' },
  { id: 'video', label: 'Promo video', icon: <Play size={14} aria-hidden />, hint: 'Animated from your screens' },
]

export function Studio({
  doc,
  images,
  onDoc,
  onExit,
  onOpenEditor,
}: {
  doc: Doc
  images: Record<string, ImageMeta>
  onDoc: (patch: Partial<Doc>) => void
  onExit: () => void
  onOpenEditor: () => void
}) {
  const initial = (() => {
    const match = window.location.hash.match(/[?&]tab=([a-z]+)/)
    const found = TABS.find((t) => t.id === match?.[1])
    return found ? found.id : 'graphics'
  })()
  const [tab, setTab] = useState<StudioTab>(initial)

  return (
    <div className="flex min-h-dvh flex-col bg-[#f5f5f7]">
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-2.5 px-3 sm:px-5">
          <button
            onClick={onExit}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-[#f1f5f9]"
            aria-label="Back to projects"
          >
            <ArrowLeft size={16} aria-hidden />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[#0f172a]">{doc.name}</p>
            <p className="text-[10.5px] text-[#64748b]">{doc.screens.length} screens · everything stays in this browser</p>
          </div>
          <button
            onClick={onOpenEditor}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-2.5 text-[11.5px] font-medium text-[#334155] hover:border-[#cbd5e1]"
          >
            <ImageIcon size={13} aria-hidden />
            Screenshot editor
          </button>
        </div>
        <div className="mx-auto max-w-[1280px] px-3 pb-2 sm:px-5">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Studio areas">
            {TABS.map((t) => {
              const selected = t.id === tab
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[11.5px] font-medium transition-colors',
                    selected ? 'bg-[#0f172a] text-white' : 'text-[#475569] hover:bg-[#f1f5f9]',
                  )}
                >
                  {t.icon}
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-3 py-4 sm:px-5 sm:py-6">
        {tab === 'graphics' && <GraphicsStudio doc={doc} images={images} onDoc={onDoc} />}
        {tab === 'icon' && <IconStudio doc={doc} images={images} onDoc={onDoc} />}
        {tab === 'listing' && <CopyStudio doc={doc} onDoc={onDoc} />}
        {tab === 'website' && <WebsiteStudio doc={doc} images={images} onDoc={onDoc} />}
        {tab === 'locales' && <LocaleStudio doc={doc} images={images} onDoc={onDoc} />}
        {tab === 'video' && <VideoStudio doc={doc} images={images} />}
      </main>
    </div>
  )
}
