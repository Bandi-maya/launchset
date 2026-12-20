import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  CloudOff,
  Download,
  Home,
  Image as ImageIcon,
  Languages,
  Layers,
  Menu,
  LayoutGrid,
  ListChecks,
  Play,
  Redo2,
  Share2,
  Sparkles,
  X,
  Undo2,
} from 'lucide-react'
import type { Doc, FormatId, ImageMeta, ScreenDoc } from '../../types'
import { FORMATS, FORMAT_BY_ID, FORMAT_FAMILIES } from '../../data/formats'
import { useStore } from '../../state/store'
import { Button, IconButton, cn, useToast } from '../ui/ui'
import { CanvasStage } from './CanvasStage'
import { DESCRIPTORS } from '../../data/descriptors'
import { TEMPLATE_BY_ID } from '../../data/templates'
import { materialiseTemplate } from '../../lib/materialise'
import { MiniCanvas } from './MiniCanvas'
import { ingestFile } from '../../lib/image'
import { LAYOUTS } from '../../data/layouts'
import { PALETTES } from '../../data/palettes'
import { ScreenRail } from './ScreenRail'
import { Inspector } from './Inspector'
import { ExportStage } from './ExportStage'
import { ExportDialog, EMPTY_EXPORT, type ExportResult, type ExportState } from './ExportDialog'
import { download, measurePng, rasterise, zipFiles } from '../../lib/export'
import { slug } from '../../lib/project'

function useWidth(): number {
  const [width, setWidth] = useState(typeof window === 'undefined' ? 1440 : window.innerWidth)
  useLayoutEffect(() => {
    const onResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return width
}

export function Editor({ onExit }: { onExit: () => void }) {
  const store = useStore()
  const toast = useToast()
  const width = useWidth()
  const wide = width >= 1024

  const doc = store.doc as Doc
  const [localeCode, setLocaleCode] = useState<string | null>(null)
  const [areasOpen, setAreasOpen] = useState(false)
  const baseScreen = doc?.screens[Math.min(store.selection, doc.screens.length - 1)] as ScreenDoc | undefined
  const activeLocale = doc?.locales?.find((l) => l.code === localeCode) ?? null
  const screen =
    baseScreen && activeLocale
      ? { ...baseScreen, headline: activeLocale.headlines[store.selection] ?? baseScreen.headline }
      : baseScreen
  const format = FORMAT_BY_ID[doc?.formatId ?? 'ios-69']

  const canvasRef = useRef<HTMLDivElement>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportState, setExportState] = useState<ExportState>(EMPTY_EXPORT)
  const [stage, setStage] = useState<{ formatId: FormatId; index: number; headline?: string } | null>(null)
  const stageResolve = useRef<(() => void) | null>(null)
  const [sheet, setSheet] = useState<'screens' | 'design'>('design')
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null)
  const [setView, setSetView] = useState(false)
  const klass = format.kind === 'tablet' ? 'tablet' : format.kind === 'phone' ? 'phone' : 'desktop'
  const directions =
    doc.directions && doc.directions.length
      ? doc.directions
      : [
          {
            id: 'v1',
            name: 'V1',
            layoutId: doc.layoutId,
            paletteId: doc.paletteId,
            fontId: doc.fontId,
            gradient: doc.gradient,
            deviceStyle: doc.deviceStyle,
          },
        ]
  const [sheetOpen, setSheetOpen] = useState(false)

  const onStageReady = useCallback(() => {
    const resolve = stageResolve.current
    stageResolve.current = null
    resolve?.()
  }, [])

  const patchDoc = useCallback((patch: Partial<Doc>) => store.update(patch), [store])
  const patchScreen = useCallback(
    (patch: Partial<ScreenDoc>, coalesce?: string) => {
      if (!screen) return
      if (localeCode && typeof patch.headline === 'string' && doc?.locales) {
        const locales = doc.locales.map((l) =>
          l.code === localeCode
            ? { ...l, headlines: doc.screens.map((s, i) => (i === store.selection ? patch.headline! : l.headlines[i] ?? s.headline)) }
            : l,
        )
        store.update({ locales }, coalesce)
        return
      }
      store.updateScreen(screen.id, patch, coalesce)
    },
    [screen, store, localeCode, doc],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault()
        setExportOpen(true)
        return
      }
      if (typing) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        store.select(Math.min(doc.screens.length - 1, store.selection + 1))
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        store.select(Math.max(0, store.selection - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [doc?.screens.length, store])

  const runBundle = async () => {
    if (!doc) return
    const formats = FORMATS.filter((f) => f.platform === 'ios' || f.platform === 'android')
    const locales = doc.locales?.length ? [null, ...doc.locales] : [null]
    const total = formats.length * doc.screens.length * locales.length
    const results: ExportResult[] = []
    setExportState({ running: true, done: 0, total, label: 'Preparing the bundle…', results: [], error: null })
    try {
      for (const locale of locales) {
        for (const fmt of formats) {
          for (let index = 0; index < doc.screens.length; index += 1) {
            setExportState((s) => ({ ...s, label: `${locale?.label ?? 'Source'} · ${fmt.short} · screen ${index + 1}` }))
            const ready = new Promise<void>((resolve) => {
              stageResolve.current = resolve
            })
            setStage({ formatId: fmt.id, index, headline: locale?.headlines[index] })
            await ready
            const node = document.querySelector<HTMLElement>('#export-stage [data-screen-canvas]')
            if (!node) throw new Error('stage missing')
            const blob = await rasterise(node, fmt.w, fmt.h)
            const size = await measurePng(blob)
            results.push({
              name: `${locale?.code ?? 'source'}/${fmt.platform}/${fmt.id}-${String(index + 1).padStart(2, '0')}.png`,
              blob,
              w: size.w,
              h: size.h,
              formatLabel: fmt.short,
              screen: index + 1,
            })
            setExportState((s) => ({ ...s, done: s.done + 1 }))
          }
        }
      }
      setStage(null)
      const zip = await zipFiles(results.map((r) => ({ name: r.name, blob: r.blob })))
      download(zip, `${slug(doc.appName)}-bundle.zip`)
      setExportState({ running: false, done: total, total, label: 'Done', results, error: null })
      toast(`Bundle exported: ${results.length} files`, 'success')
    } catch (err) {
      setStage(null)
      setExportState({
        running: false,
        done: 0,
        total,
        label: '',
        results: [],
        error: 'Couldn’t build the bundle. Try again, and keep this tab in front while it renders.',
      })
      console.error(err)
    }
  }

  const runExport = async (formatIds: FormatId[], scope: 'all' | 'current') => {
    if (!doc) return
    const indices = scope === 'current' ? [store.selection] : doc.screens.map((_, i) => i)
    const total = formatIds.length * indices.length
    const results: ExportResult[] = []
    setExportState({ running: true, done: 0, total, label: 'Preparing the renderer…', results: [], error: null })
    try {
      for (const fid of formatIds) {
        // A saved project can name a format this build no longer has. Skipping it
        // is right; reading .short off undefined would take the whole export down.
        const fmt = FORMAT_BY_ID[fid]
        if (!fmt) continue
        for (const index of indices) {
          setExportState((s) => ({
            ...s,
            label: `Rendering screen ${index + 1} of ${doc.screens.length} · ${fmt.short}`,
          }))
          const ready = new Promise<void>((resolve) => {
            stageResolve.current = resolve
          })
          setStage({ formatId: fid, index })
          await ready
          const node = document.querySelector<HTMLElement>('#export-stage [data-screen-canvas]')
          if (!node) throw new Error('stage missing')
          const blob = await rasterise(node, fmt.w, fmt.h)
          const size = await measurePng(blob)
          results.push({
            name: `${slug(doc.appName)}-${fid.replace(/\./g, '-')}-${String(index + 1).padStart(2, '0')}.png`,
            blob,
            w: size.w,
            h: size.h,
            formatLabel: fmt.short,
            screen: index + 1,
          })
          setExportState((s) => ({ ...s, done: s.done + 1 }))
        }
      }
      setStage(null)
      const zip = await zipFiles(results.map((r) => ({ name: r.name, blob: r.blob })))
      download(zip, `${slug(doc.appName)}-store-screenshots.zip`)
      setExportState({ running: false, done: total, total, label: 'Done', results, error: null })
      toast(`Exported ${results.length} file${results.length === 1 ? '' : 's'}`, 'success')
    } catch (err) {
      setStage(null)
      setExportState({
        running: false,
        done: 0,
        total,
        label: '',
        results: [],
        error: 'Couldn’t export that set. Try again, and keep this tab in front while it renders.',
      })
      console.error(err)
    }
  }

  if (!doc || !screen) return null

  const selected = Math.min(store.selection, doc.screens.length - 1)

  // A descriptor project draws from its record; the old materialise path turns a
  // template into loose objects and would put the original twenty-six back on the
  // renderer the descriptors replaced.
  const template = doc.templateId && !DESCRIPTORS[doc.templateId] ? TEMPLATE_BY_ID[doc.templateId] : undefined
  const materialised = useRef<string | null>(null)

  // A template project becomes objects the first time it is opened; from then on
  // the objects are what the stage, the check and the export read.
  useEffect(() => {
    if (!template || !doc) return
    if (materialised.current === doc.id) return
    if (doc.screens.every((s) => s.elements?.length)) {
      materialised.current = doc.id
      return
    }
    materialised.current = doc.id
    let alive = true
    void materialiseTemplate(template, doc.screens.map((s) => s.headline)).then((sets) => {
      if (!alive) return
      sets.forEach((elements, i) => {
        const sc = doc.screens[i]
        if (!sc || sc.elements?.length) return
        store.updateScreen(sc.id, {
          elements: elements.map((el) => (el.role === 'device' ? { ...el, imageId: sc.imageId } : el)),
        })
      })
    })
    return () => {
      alive = false
    }
  }, [template, doc?.id, store])
  const templateCopy = template ? { headlines: doc.screens.map((s) => s.headline || '') } : undefined

  const rail = (variant: 'vertical' | 'strip') => (
    <ScreenRail
      doc={doc}
      template={template}
      format={format}
      images={store.images as Record<string, ImageMeta>}
      selection={selected}
      onSelect={store.select}
      onAdd={() => {
        const unused = Object.values(store.images).filter((img) => !doc.screens.some((s) => s.imageId === img.id))
        if (unused.length) {
          store.addScreens(unused.slice(0, 1))
          toast('Screen added from your uploads', 'success')
        } else {
          toast('Every uploaded screenshot is already in the set. Go back to add more.', 'default')
        }
      }}
      onDuplicate={(i) => store.duplicateScreen(doc.screens[i].id)}
      onRemove={(i) => {
        if (doc.screens.length <= 1) {
          toast('Cannot delete the last screen', 'error')
          return
        }
        store.removeScreen(doc.screens[i].id)
        toast('Screenshot deleted', 'success')
      }}
      onMove={store.moveScreen}
      variant={variant}
    />
  )

  const inspector = (sheetMode: boolean) => (
    <Inspector
      doc={doc}
      screen={screen}
      format={format}
      images={store.images}
      onDoc={patchDoc}
      onScreen={patchScreen}
      onResetScreen={() => {
        store.updateScreen(screen.id, { layoutId: undefined, paletteId: undefined })
        toast('Screen reset to the set', 'success')
      }}
      selectedLayerId={selectedLayerId}
      onSelectLayer={setSelectedLayerId}
      template={template}
      onSelect={store.select}
      onReplaceImage={async (file) => {
        try {
          const meta = await ingestFile(file)
          store.addImages([meta])
          store.updateScreen(screen.id, { imageId: meta.id })
          toast('Screenshot replaced', 'success')
        } catch {
          toast('Couldn’t read that image. Try again.', 'error')
        }
      }}
      onDuplicate={() => store.duplicateScreen(screen.id)}
      onRemove={() => {
        if (doc.screens.length <= 1) {
          toast('Cannot delete the last screen', 'error')
          return
        }
        store.removeScreen(screen.id)
      }}
      sheet={sheetMode}
    />
  )

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f5f5f7]">
      <header className="z-30 flex h-14 shrink-0 items-center gap-2 border-b border-[#e2e8f0] bg-white px-2.5 sm:px-3.5">
        <button
          onClick={() => setAreasOpen(true)}
          aria-label="Open areas"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#475569] hover:bg-[#f1f5f9] sm:hidden"
        >
          <Menu size={17} aria-hidden />
        </button>
        <IconButton label="Back to projects" onClick={onExit}>
          <ArrowLeft size={16} />
        </IconButton>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0f172a]">
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden>
              <path d="M8 5.5l10 6.5-10 6.5z" fill="#fff" />
            </svg>
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <input
            value={doc.name}
            onChange={(e) => store.update({ name: e.target.value, appName: e.target.value }, 'name')}
            aria-label="Project name"
            className="w-full max-w-[240px] truncate rounded-md border border-transparent bg-transparent px-1.5 py-1 text-[13px] font-semibold text-[#0f172a] hover:border-[#e2e8f0] focus:border-[#3b82f6] focus:outline-none"
          />
        </div>

        <span
          className={cn(
            'hidden items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-medium sm:flex',
            store.saving ? 'bg-[#f1f5f9] text-[#64748b]' : 'bg-[#ecfdf5] text-[#047857]',
          )}
        >
          {store.saving ? <CloudOff size={11} aria-hidden /> : <Check size={11} strokeWidth={3} aria-hidden />}
          {store.saving ? 'Saving…' : 'Saved locally'}
        </span>

        <div className="flex items-center gap-0.5">
          <IconButton label="Undo" onClick={store.undo} disabled={!store.canUndo}>
            <Undo2 size={15} />
          </IconButton>
          <IconButton label="Redo" onClick={store.redo} disabled={!store.canRedo}>
            <Redo2 size={15} />
          </IconButton>
        </div>

        <label className="relative hidden sm:block">
          <span className="sr-only">Version</span>
          <select
            value={doc.activeDirection ?? directions[0]?.id ?? 'v1'}
            onChange={(e) => {
              const d = directions.find((x) => x.id === e.target.value)
              if (!d) return
              store.update({
                activeDirection: d.id,
                layoutId: d.layoutId,
                paletteId: d.paletteId,
                fontId: d.fontId,
                gradient: d.gradient,
                deviceStyle: d.deviceStyle,
              })
            }}
            className="h-8 appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-2.5 pr-7 text-[11.5px] font-medium text-[#0f172a] hover:border-[#cbd5e1] focus:border-[#3b82f6] focus:outline-none"
          >
            {directions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-[#64748b]">▾</span>
        </label>

        <IconButton
          label="Another direction"
          onClick={() => {
            const current = {
              id: `dir-${Math.random().toString(36).slice(2, 8)}`,
              name: `V${directions.length + 1}`,
              layoutId: doc.layoutId,
              paletteId: doc.paletteId,
              fontId: doc.fontId,
              gradient: doc.gradient,
              deviceStyle: doc.deviceStyle,
            }
            const layoutIndex = LAYOUTS.findIndex((l) => l.id === doc.layoutId)
            const nextLayout = LAYOUTS[(layoutIndex + 1) % LAYOUTS.length]
            const paletteIndex = PALETTES.findIndex((p) => p.id === doc.paletteId)
            const nextPalette = PALETTES[(paletteIndex + 1) % PALETTES.length]
            const next = {
              ...current,
              id: current.id,
              layoutId: nextLayout.id,
              paletteId: nextPalette.id,
            }
            store.update({
              directions: [...directions, next],
              activeDirection: next.id,
              layoutId: next.layoutId,
              paletteId: next.paletteId,
            })
            toast(`${next.name} added: ${nextLayout.name}, ${nextPalette.name}`, 'success')
          }}
        >
          <Sparkles size={15} />
        </IconButton>

        {doc.locales && doc.locales.length ? (
          <label className="relative hidden sm:block">
            <span className="sr-only">Language</span>
            <select
              value={localeCode ?? ''}
              onChange={(e) => setLocaleCode(e.target.value || null)}
              className="h-8 appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-2.5 pr-7 text-[11.5px] font-medium text-[#0f172a] hover:border-[#cbd5e1] focus:border-[#3b82f6] focus:outline-none"
            >
              <option value="">Source language</option>
              {doc.locales.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-[#64748b]">▾</span>
          </label>
        ) : null}

        <label className="relative hidden md:block">
          <span className="sr-only">Platform</span>
          <select
            value={doc.platform === 'android' ? 'android' : 'ios'}
            onChange={(e) => {
              const platform = e.target.value
              const next =
                platform === 'android'
                  ? klass === 'tablet'
                    ? 'android-10'
                    : 'android-phone'
                  : klass === 'tablet'
                    ? 'ipad-13'
                    : 'ios-69'
              store.update({ platform: platform as Doc['platform'], formatId: next })
            }}
            className="h-8 appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-2.5 pr-7 text-[11.5px] font-medium text-[#0f172a] hover:border-[#cbd5e1] focus:border-[#3b82f6] focus:outline-none"
          >
            <option value="ios">iOS</option>
            <option value="android">Android</option>
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-[#64748b]">▾</span>
        </label>

        <label className="relative hidden md:block">
          <span className="sr-only">Device class</span>
          <select
            value={format.kind === 'tablet' ? 'tablet' : format.kind === 'phone' ? 'phone' : 'desktop'}
            onChange={(e) => {
              const klass = e.target.value
              const next =
                klass === 'tablet'
                  ? doc.platform === 'android'
                    ? 'android-10'
                    : 'ipad-13'
                  : klass === 'phone'
                    ? doc.platform === 'android'
                      ? 'android-phone'
                      : 'ios-69'
                    : 'x-post'
              store.update({ formatId: next, deviceClass: klass as Doc['deviceClass'] })
            }}
            className="h-8 appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-2.5 pr-7 text-[11.5px] font-medium text-[#0f172a] hover:border-[#cbd5e1] focus:border-[#3b82f6] focus:outline-none"
          >
            <option value="phone">Phone</option>
            <option value="tablet">Tablet</option>
            <option value="desktop">Desktop</option>
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-[#64748b]">▾</span>
        </label>

        <label className="relative hidden sm:block">
          <span className="sr-only">Store format</span>
          <select
            value={doc.formatId}
            onChange={(e) => store.update({ formatId: e.target.value as FormatId })}
            className="h-8 appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-2.5 pr-7 text-[11.5px] font-medium text-[#0f172a] hover:border-[#cbd5e1] focus:border-[#3b82f6] focus:outline-none"
          >
            {FORMAT_FAMILIES.map((family) => (
              <optgroup key={family.id} label={family.label}>
                {FORMATS.filter((f) => f.family === family.id).map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.short} · {f.w}×{f.h}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-[#64748b]">▾</span>
        </label>

        <button
          onClick={() => setSetView((v) => !v)}
          aria-pressed={setView}
          className={
            'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium ' +
            (setView ? 'border-[#2563eb] bg-[#eff6ff] text-[#1e3a8a]' : 'border-[#e2e8f0] bg-white text-[#334155] hover:border-[#cbd5e1]')
          }
        >
          <LayoutGrid size={13} aria-hidden />
          {setView ? 'One screen' : 'All screens'}
        </button>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            if (!exportState.running) setExportState(EMPTY_EXPORT)
            setExportOpen(true)
          }}
        >
          <Download size={13} aria-hidden />
          Export
        </Button>
      </header>


      <div className="flex min-h-0 flex-1">
        {areasOpen ? (
        <div className="fixed inset-0 z-50 flex sm:hidden" role="dialog" aria-modal="true" aria-label="Product areas">
          <div className="fixed inset-0 bg-[#0f172a]/35" onClick={() => setAreasOpen(false)} aria-hidden />
          <nav className="relative z-10 flex h-full w-[260px] flex-col border-r border-[#e2e8f0] bg-white p-2">
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="text-[12px] font-semibold text-[#0f172a]">Areas</span>
              <button onClick={() => setAreasOpen(false)} aria-label="Close areas" className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]">
                <X size={15} aria-hidden />
              </button>
            </div>
            <a href="#/" className="flex h-9 items-center gap-2 rounded-lg px-2 text-[12px] font-medium text-[#334155] hover:bg-[#f8fafc]">
              <Home size={15} aria-hidden /> Hub
            </a>
            <button
              onClick={() => setAreasOpen(false)}
              className="flex h-9 items-center gap-2 rounded-lg bg-[#eff6ff] px-2 text-left text-[12px] font-medium text-[#1e3a8a]"
            >
              <ImageIcon size={15} aria-hidden /> Screenshots
            </button>
            {([
              ['graphics', 'Graphics', LayoutGrid],
              ['video', 'Promo video', Play],
              ['icon', 'App icon', Layers],
              ['listing', 'ASO copy', ListChecks],
              ['website', 'Landing page', Share2],
              ['locales', 'Translations', Languages],
            ] as Array<[string, string, typeof Home]>).map(([id, label, Icon]) => (
              <a
                key={id}
                href={`#/p/${doc.id}/studio?tab=${id}`}
                className="flex h-9 items-center gap-2 rounded-lg px-2 text-[12px] font-medium text-[#334155] hover:bg-[#f8fafc]"
              >
                <Icon size={15} aria-hidden /> {label}
              </a>
            ))}
          </nav>
        </div>
      ) : null}

      <nav aria-label="Product areas" className="hidden w-14 shrink-0 flex-col items-center gap-1 border-r border-[#e2e8f0] bg-white py-2 sm:flex">
          <a href="#/" aria-label="Hub" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9]">
            <Home size={16} aria-hidden />
          </a>
          <span aria-current="page" aria-label="Screenshots" className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
            <ImageIcon size={16} aria-hidden />
          </span>
          {([
            ['graphics', 'Graphics', LayoutGrid],
            ['video', 'Promo video', Play],
            ['icon', 'App icon', Layers],
            ['listing', 'ASO copy', ListChecks],
            ['website', 'Landing page', Share2],
            ['locales', 'Translations', Languages],
          ] as Array<[string, string, typeof Home]>).map(([id, label, Icon]) => (
            <a
              key={id}
              href={`#/p/${doc.id}/studio?tab=${id}`}
              aria-label={label}
              title={label}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9]"
            >
              <Icon size={16} aria-hidden />
            </a>
          ))}
        </nav>
        {wide && rail('vertical')}
        <div className="flex min-w-0 flex-1 flex-col">
          {!wide && (
            <div className="shrink-0 border-b border-[#e2e8f0] bg-[#fafbfc]">
              {rail('strip')}
            </div>
          )}
          {setView ? (
            <div className="thin-scroll min-h-0 flex-1 overflow-auto bg-[#fafbfc] p-4">
              <div className="flex items-start gap-4">
                {doc.screens.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      store.select(i)
                      setSetView(false)
                    }}
                    className={
                      'shrink-0 rounded-xl border p-1.5 text-left transition-colors ' +
                      (i === selected ? 'border-[#2563eb] bg-[#eff6ff]' : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1]')
                    }
                    aria-label={`Open screen ${i + 1}`}
                  >
                    <MiniCanvas
                      doc={doc}
                      screen={s}
                      format={format}
                      image={store.images[s.imageId]}
                      bgImage={s.bgImageId ? store.images[s.bgImageId] : undefined}
                      index={i}
                      total={doc.screens.length}
                      width={200}
                      radius={8}
                    />
                    <span className="mt-1 flex items-center justify-between px-0.5">
                      <span className="text-[10px] tabular-nums text-[#64748b]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="max-w-[150px] truncate text-[10.5px] text-[#334155]">
                        {s.headline.replace(/\n/g, ' ')}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
          <CanvasStage
            doc={doc}
            screen={screen}
            format={format}
            image={store.images[screen.imageId]}
            index={selected}
            total={doc.screens.length}
            onIndex={store.select}
            canvasRef={canvasRef}
            bgImage={screen.bgImageId ? store.images[screen.bgImageId] : undefined}
            selectedLayerId={selectedLayerId}
            onSelectLayer={setSelectedLayerId}
            onMoveLayer={(id, x, y) => {
              const layers = (screen.layers ?? []).map((l) => (l.id === id ? { ...l, x, y } : l))
              store.updateScreen(screen.id, { layers }, `move:${id}`)
            }}
            template={template}
            copy={templateCopy}
            images={store.images as Record<string, ImageMeta>}
          />
          )}
        </div>
        {wide && inspector(false)}
      </div>

      {!wide && (
        <>
          <div className="shrink-0 border-t border-[#e2e8f0] bg-white">
            <div className="flex items-center gap-1 px-2 py-1.5">
              {(['screens', 'design'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setSheet(tab)
                    setSheetOpen(true)
                  }}
                  aria-pressed={sheetOpen && sheet === tab}
                  className={cn(
                    'h-8 flex-1 rounded-lg text-[11.5px] font-medium capitalize transition-colors',
                    sheetOpen && sheet === tab ? 'bg-[#0f172a] text-white' : 'bg-[#f1f5f9] text-[#475569]',
                  )}
                >
                  {tab === 'screens' ? `Screens · ${doc.screens.length}` : 'Design'}
                </button>
              ))}
            </div>
          </div>
          {sheetOpen && (
            <div className="fixed inset-x-0 bottom-0 z-40 flex max-h-[62dvh] flex-col rounded-t-2xl border-t border-[#e2e8f0] bg-white shadow-[0_-20px_40px_-24px_rgba(15,23,42,0.4)]">
              <div className="flex items-center gap-1 border-b border-[#eef1f5] px-2 py-1.5">
                {(['screens', 'design'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setSheet(tab)}
                    aria-pressed={sheet === tab}
                    className={cn(
                      'h-7 rounded-md px-2.5 text-[11px] font-medium capitalize transition-colors',
                      sheet === tab ? 'bg-[#0f172a] text-white' : 'text-[#475569] hover:bg-[#f1f5f9]',
                    )}
                  >
                    {tab === 'screens' ? `Screens · ${doc.screens.length}` : 'Design'}
                  </button>
                ))}
                <button
                  onClick={() => setSheetOpen(false)}
                  className="ml-auto rounded-md px-2 py-1 text-[11px] font-semibold text-[#2563eb] hover:bg-[#eff6ff]"
                >
                  Done
                </button>
              </div>
              <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
                {sheet === 'screens' ? (
                  <div className="p-2 [&>div]:!h-auto [&>div]:!w-full [&>div]:!border-r-0">
                    <ScreenRail
                      doc={doc}
                      format={format}
                      images={store.images as Record<string, ImageMeta>}
                      selection={selected}
                      onSelect={store.select}
                      onAdd={() => {
                        const unused = Object.values(store.images).filter(
                          (img) => !doc.screens.some((s) => s.imageId === img.id),
                        )
                        if (unused.length) store.addScreens(unused.slice(0, 1))
                        else toast('Every uploaded screenshot is already in the set.', 'default')
                      }}
                      onDuplicate={(i) => store.duplicateScreen(doc.screens[i].id)}
                      onRemove={(i) => {
                        if (doc.screens.length <= 1) {
                          toast('Cannot delete the last screen', 'error')
                          return
                        }
                        store.removeScreen(doc.screens[i].id)
                      }}
                      onMove={store.moveScreen}
                      variant="vertical"
                      hideHeader
                    />
                  </div>
                ) : (
                  inspector(true)
                )}
              </div>
            </div>
          )}
        </>
      )}

      <ExportStage doc={doc} images={store.images} stage={stage} onReady={onStageReady} />

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        doc={doc}
        state={exportState}
        onStart={(formats, scope) => void runExport(formats, scope)}
        onBundle={() => void runBundle()}
        onDownloadOne={(r) => download(r.blob, r.name)}
        onReset={() => setExportState(EMPTY_EXPORT)}
        onDownloadZip={() => {
          void zipFiles(exportState.results.map((r) => ({ name: r.name, blob: r.blob }))).then((zip) =>
            download(zip, `${slug(doc.appName)}-store-screenshots.zip`),
          )
        }}
      />
    </div>
  )
}
