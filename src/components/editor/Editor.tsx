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
import type { Doc, Format, FormatId, ImageMeta, ScreenDoc } from '../../types'
import { FORMATS, FORMAT_BY_ID, FORMAT_FAMILIES } from '../../data/formats'
import { useStore } from '../../state/store'
import { Button, IconButton, cn, useToast } from '../ui/ui'
import { ArtboardRow } from './ArtboardRow'
import { DESCRIPTORS } from '../../data/descriptors'
import { TEMPLATE_BY_ID } from '../../data/templates'
import { materialiseTemplate } from '../../lib/materialise'
import { ingestFile } from '../../lib/image'
import { LAYOUTS } from '../../data/layouts'
import { PALETTES } from '../../data/palettes'
import { ScreenRail } from './ScreenRail'
import { Inspector } from './Inspector'
import { ExportStage } from './ExportStage'
import {
  ExportDialog,
  EMPTY_EXPORT,
  STORE_FORMATS,
  type ExportFailure,
  type ExportResult,
  type ExportState,
} from './ExportDialog'
import { download, rasterise, verifyPng, zipFiles } from '../../lib/export'
import { slug } from '../../lib/project'
import { ShortcutsPanel } from './ShortcutsPanel'
import { EMPTY_SELECTION, selectionSize, type ObjectMove, type ObjectSelection } from '../../lib/objects'
import { cloneElements, cloneLayers, readClip, writeClip } from '../../lib/clipboard'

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
  const [selection, setSelection] = useState<ObjectSelection>(EMPTY_SELECTION)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [selectedPart, setSelectedPart] = useState<string | null>(null)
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

  // A selection only survives while the objects it names exist on this slide.
  const liveSelection: ObjectSelection = {
    elements: (screen?.elements ?? []).filter((el) => selection.elements.includes(el.id)).map((el) => el.id),
    layers: (screen?.layers ?? []).filter((l) => selection.layers.includes(l.id)).map((l) => l.id),
  }
  const selectedLayerId = liveSelection.layers[0] ?? null
  const selectionCount = selectionSize(liveSelection)

  // Moving to another slide drops the selection: the objects it names are not there.
  useEffect(() => {
    setSelection(EMPTY_SELECTION)
  }, [screen?.id])

  /** The slides an action covers: the one on screen plus anything multi-selected in the rail. */
  const targetIndices = useCallback(() => {
    const primary = Math.min(store.selection, doc.screens.length - 1)
    return Array.from(new Set([primary, ...store.alsoSelected]))
      .filter((i) => i >= 0 && i < doc.screens.length)
      .sort((a, b) => a - b)
  }, [doc.screens.length, store.selection, store.alsoSelected])

  const copySelection = useCallback(() => {
    if (!screen) return false
    const els = (screen.elements ?? []).filter((el) => liveSelection.elements.includes(el.id))
    const lys = (screen.layers ?? []).filter((l) => liveSelection.layers.includes(l.id))
    if (!els.length && !lys.length) return false
    writeClip({ elements: els, layers: lys, from: store.selection })
    return true
  }, [screen, liveSelection.elements, liveSelection.layers, store.selection])

  const deleteSelection = useCallback(() => {
    if (!screen || !selectionCount) return
    const patch: Partial<ScreenDoc> = {}
    if (liveSelection.elements.length) {
      patch.elements = (screen.elements ?? []).filter((el) => !liveSelection.elements.includes(el.id))
    }
    if (liveSelection.layers.length) {
      patch.layers = (screen.layers ?? []).filter((l) => !liveSelection.layers.includes(l.id))
    }
    patchScreen(patch)
    setSelection(EMPTY_SELECTION)
  }, [screen, liveSelection.elements, liveSelection.layers, selectionCount, patchScreen])

  /**
   * Paste onto every selected slide at once. The objects keep their fractions of
   * the card, so the copy lands where it sat on the slide it came from. A slide
   * with no objects of its own is drawn by its template and is skipped rather
   * than converted: writing one object onto it would replace the composition.
   */
  const pasteClipboard = useCallback(() => {
    const clip = readClip()
    if (!clip) {
      toast('Nothing copied yet. Select an object and press Cmd/Ctrl + C.', 'default')
      return
    }
    const patches = new Map<string, Partial<ScreenDoc>>()
    const firstNew: ObjectSelection = { elements: [], layers: [] }
    let slides = 0
    let objects = 0
    let skipped = 0
    for (const i of targetIndices()) {
      const target = doc.screens[i]
      if (!target) continue
      const canTakeElements = clip.elements.length > 0 && (target.elements?.length ?? 0) > 0
      if (clip.elements.length && !canTakeElements && !clip.layers.length) {
        skipped += 1
        continue
      }
      const patch: Partial<ScreenDoc> = {}
      if (canTakeElements) {
        const copies = cloneElements(clip.elements)
        patch.elements = [...(target.elements ?? []), ...copies]
        objects += copies.length
        if (i === store.selection) firstNew.elements = copies.map((c) => c.id)
      }
      if (clip.layers.length) {
        const copies = cloneLayers(clip.layers)
        patch.layers = [...(target.layers ?? []), ...copies]
        objects += copies.length
        if (i === store.selection) firstNew.layers = copies.map((c) => c.id)
      }
      patches.set(target.id, patch)
      slides += 1
    }
    if (!patches.size) {
      toast('This slide is drawn by its template, so there is no object layer to paste onto.', 'default')
      return
    }
    store.updateScreens([...patches.keys()], (s) => patches.get(s.id) ?? {})
    setSelection(firstNew)
    toast(
      slides > 1
        ? `Pasted ${objects} object${objects === 1 ? '' : 's'} onto ${slides} slides`
        : `Pasted ${objects} object${objects === 1 ? '' : 's'}`,
      'success',
    )
    if (skipped) toast(`${skipped} slide${skipped === 1 ? '' : 's'} skipped: drawn by a template.`, 'default')
  }, [doc.screens, store, targetIndices, toast])

  const duplicateSelection = useCallback(() => {
    if (!screen) return
    if (!selectionCount) {
      store.duplicateScreen(screen.id)
      return
    }
    const offset = 0.02
    const patch: Partial<ScreenDoc> = {}
    const fresh: ObjectSelection = { elements: [], layers: [] }
    if (liveSelection.elements.length) {
      const copies = cloneElements((screen.elements ?? []).filter((el) => liveSelection.elements.includes(el.id))).map(
        (el) => ({
          ...el,
          x: Math.min(1 - el.w, el.x + offset),
          y: Math.min(1 - el.h, el.y + offset),
        }),
      )
      patch.elements = [...(screen.elements ?? []), ...copies]
      fresh.elements = copies.map((c) => c.id)
    }
    if (liveSelection.layers.length) {
      const copies = cloneLayers((screen.layers ?? []).filter((l) => liveSelection.layers.includes(l.id))).map((l) => ({
        ...l,
        x: Math.min(0.98, l.x + offset),
        y: Math.min(0.98, l.y + offset),
      }))
      patch.layers = [...(screen.layers ?? []), ...copies]
      fresh.layers = copies.map((c) => c.id)
    }
    patchScreen(patch)
    setSelection(fresh)
  }, [screen, liveSelection.elements, liveSelection.layers, selectionCount, patchScreen, store])

  const nudgeSelection = useCallback(
    (dxPx: number, dyPx: number) => {
      if (!screen || !selectionCount) return
      const dx = dxPx / format.w
      const dy = dyPx / format.h
      const patch: Partial<ScreenDoc> = {}
      if (liveSelection.elements.length) {
        patch.elements = (screen.elements ?? []).map((el) =>
          liveSelection.elements.includes(el.id) ? { ...el, x: el.x + dx, y: el.y + dy, touched: true } : el,
        )
      }
      if (liveSelection.layers.length) {
        patch.layers = (screen.layers ?? []).map((l) =>
          liveSelection.layers.includes(l.id)
            ? { ...l, x: Math.max(0, Math.min(0.98, l.x + dx)), y: Math.max(0, Math.min(0.98, l.y + dy)) }
            : l,
        )
      }
      patchScreen(patch, `nudge:${liveSelection.elements.join(',')}|${liveSelection.layers.join(',')}`)
    },
    [screen, liveSelection.elements, liveSelection.layers, selectionCount, patchScreen, format.w, format.h],
  )

  const selectAllOnSlide = useCallback(() => {
    if (!screen) return
    setSelection({
      elements: (screen.elements ?? []).map((el) => el.id),
      layers: (screen.layers ?? []).map((l) => l.id),
    })
  }, [screen])

  /**
   * A drag hands back where each moving object should sit. Only the objects the
   * drag named are touched, and one coalesce key per drag keeps the whole
   * gesture as a single undo step.
   */
  const moveObjects = useCallback(
    (next: ObjectMove, key: string) => {
      if (!screen) return
      const patch: Partial<ScreenDoc> = {}
      if (next.elements.length) {
        const byId = new Map(next.elements.map((m) => [m.id, m]))
        patch.elements = (screen.elements ?? []).map((el) => {
          const move = byId.get(el.id)
          return move ? { ...el, x: move.x, y: move.y, touched: true } : el
        })
      }
      if (next.layers.length) {
        const byId = new Map(next.layers.map((m) => [m.id, m]))
        patch.layers = (screen.layers ?? []).map((l) => {
          const move = byId.get(l.id)
          return move ? { ...l, x: move.x, y: move.y } : l
        })
      }
      patchScreen(patch, key)
    },
    [screen, patchScreen],
  )

  /**
   * One key handler for the editor. It reads the latest render through a ref so
   * the listener is bound once: a re-render during a drag must not leave a
   * handler holding a stale slide or a stale selection.
   */
  const keyHandler = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null
    const typing = !!target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)
    const mod = e.metaKey || e.ctrlKey
    const key = e.key.toLowerCase()

    if (mod && key === 'z') {
      e.preventDefault()
      if (e.shiftKey) store.redo()
      else store.undo()
      return
    }
    if (mod && key === 'y') {
      e.preventDefault()
      store.redo()
      return
    }
    if (mod && key === 'e') {
      e.preventDefault()
      setExportOpen(true)
      return
    }
    if (typing) return
    if (exportOpen || shortcutsOpen) {
      if (e.key === 'Escape') setShortcutsOpen(false)
      return
    }
    if (e.key === '?') {
      e.preventDefault()
      setShortcutsOpen(true)
      return
    }
    if (e.key === 'Escape') {
      if (selectionCount) {
        e.preventDefault()
        setSelection(EMPTY_SELECTION)
      }
      return
    }
    if (mod && key === 'a') {
      e.preventDefault()
      selectAllOnSlide()
      return
    }
    if (mod && key === 'c') {
      e.preventDefault()
      if (copySelection()) toast('Copied', 'success')
      return
    }
    if (mod && key === 'x') {
      e.preventDefault()
      if (copySelection()) deleteSelection()
      return
    }
    if (mod && key === 'v') {
      e.preventDefault()
      pasteClipboard()
      return
    }
    if (mod && key === 'd') {
      e.preventDefault()
      duplicateSelection()
      return
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selectionCount) {
        e.preventDefault()
        deleteSelection()
      }
      return
    }
    if (e.key.startsWith('Arrow')) {
      if (selectionCount) {
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        if (e.key === 'ArrowLeft') nudgeSelection(-step, 0)
        if (e.key === 'ArrowRight') nudgeSelection(step, 0)
        if (e.key === 'ArrowUp') nudgeSelection(0, -step)
        if (e.key === 'ArrowDown') nudgeSelection(0, step)
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        store.select(Math.min(doc.screens.length - 1, store.selection + 1))
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        store.select(Math.max(0, store.selection - 1))
      }
    }
  }

  const keyRef = useRef(keyHandler)
  keyRef.current = keyHandler

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /**
   * One file, rendered off-screen and then read back.
   *
   * `rasterise` hands back a file that is already flat 8-bit RGB; `verifyPng`
   * re-opens those bytes and checks the dimensions, the colour type, the absence
   * of alpha and of an embedded profile, that it decodes, and that it is not
   * blank. Nothing reaches the user without both.
   */
  const renderOne = async (fmt: Format, index: number, headline: string | undefined, name: string) => {
    const ready = new Promise<void>((resolve) => {
      stageResolve.current = resolve
    })
    setStage({ formatId: fmt.id, index, headline })
    await ready
    const node = document.querySelector<HTMLElement>('#export-stage [data-screen-canvas]')
    if (!node) throw new Error('the export stage did not render')
    const blob = await rasterise(node, fmt.w, fmt.h)
    const checked = await verifyPng(blob, { w: fmt.w, h: fmt.h, label: fmt.short })
    return { name, blob, checked }
  }

  const runSet = async (formatIds: FormatId[], scope: 'all' | 'current') => {
    if (!doc) return
    const here = Math.min(store.selection, doc.screens.length - 1)
    const indices = scope === 'current' ? [here] : doc.screens.map((_, i) => i)
    const formats = formatIds.map((id) => FORMAT_BY_ID[id]).filter(Boolean)
    const total = formats.length * indices.length
    const results: ExportResult[] = []
    const failures: ExportFailure[] = []
    setExportState({ running: true, done: 0, total, label: 'Preparing the renderer…', results: [], failures: [], error: null })
    try {
      for (const fmt of formats) {
        for (const index of indices) {
          setExportState((s) => ({
            ...s,
            label: `Screen ${index + 1} of ${doc.screens.length} · ${fmt.short}`,
          }))
          const name = `${slug(doc.appName)}-${fmt.id.replace(/\./g, '-')}-${String(index + 1).padStart(2, '0')}.png`
          try {
            const out = await renderOne(fmt, index, undefined, name)
            if (out.checked.ok) {
              results.push({
                name,
                blob: out.blob,
                w: out.checked.w,
                h: out.checked.h,
                bytes: out.checked.bytes,
                color: out.checked.colorLabel,
                formatLabel: fmt.short,
                screen: index + 1,
                checks: out.checked.checks,
              })
            } else {
              failures.push({
                name,
                formatLabel: fmt.short,
                screen: index + 1,
                reason: out.checked.reason ?? 'failed the export check',
                checks: out.checked.checks,
              })
            }
          } catch (err) {
            failures.push({
              name,
              formatLabel: fmt.short,
              screen: index + 1,
              reason: err instanceof Error ? err.message : String(err),
              checks: [],
            })
          }
          setExportState((s) => ({ ...s, done: s.done + 1, results: [...results], failures: [...failures] }))
        }
      }
      setStage(null)
      setExportState({ running: false, done: total, total, label: 'Done', results, failures, error: null })
      if (failures.length) {
        toast(`${results.length} exported, ${failures.length} failed the export check`, 'error')
        return
      }
      const zip = await zipFiles(results.map((r) => ({ name: r.name, blob: r.blob })))
      download(zip, `${slug(doc.appName)}-store-screenshots.zip`)
      toast(`Exported ${results.length} file${results.length === 1 ? '' : 's'}, all checked`, 'success')
    } catch (err) {
      setStage(null)
      setExportState({
        running: false,
        done: 0,
        total,
        label: '',
        results,
        failures,
        error: 'Couldn’t export that set. Try again, and keep this tab in front while it renders.',
      })
      console.error(err)
    }
  }

  const runBundle = async () => {
    if (!doc) return
    const formats = FORMATS.filter((f) => f.platform === 'ios' || f.platform === 'android')
    const locales = doc.locales?.length ? [null, ...doc.locales] : [null]
    const total = formats.length * doc.screens.length * locales.length
    const results: ExportResult[] = []
    setExportState({ running: true, done: 0, total, label: 'Preparing the bundle…', results: [], failures: [], error: null })
    try {
      for (const locale of locales) {
        for (const fmt of formats) {
          for (let index = 0; index < doc.screens.length; index += 1) {
            setExportState((s) => ({ ...s, label: `${locale?.label ?? 'Source'} · ${fmt.short} · screen ${index + 1}` }))
            const name = `${locale?.code ?? 'source'}/${fmt.platform}/${fmt.id}-${String(index + 1).padStart(2, '0')}.png`
            const out = await renderOne(fmt, index, locale?.headlines[index], name)
            if (!out.checked.ok) throw new Error(`${name} failed the export check: ${out.checked.reason}`)
            results.push({
              name,
              blob: out.blob,
              w: out.checked.w,
              h: out.checked.h,
              bytes: out.checked.bytes,
              color: out.checked.colorLabel,
              formatLabel: fmt.short,
              screen: index + 1,
              checks: out.checked.checks,
            })
            setExportState((s) => ({ ...s, done: s.done + 1 }))
          }
        }
      }
      setStage(null)
      const zip = await zipFiles(results.map((r) => ({ name: r.name, blob: r.blob })))
      download(zip, `${slug(doc.appName)}-bundle.zip`)
      setExportState({ running: false, done: total, total, label: 'Done', results, failures: [], error: null })
      toast(`Bundle exported: ${results.length} files, all checked`, 'success')
    } catch (err) {
      setStage(null)
      setExportState({
        running: false,
        done: 0,
        total,
        label: '',
        results: [],
        failures: [],
        error:
          err instanceof Error && /failed the export check/.test(err.message)
            ? err.message
            : 'Couldn’t build the bundle. Try again, and keep this tab in front while it renders.',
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
      onSelectLayer={(id) => setSelection(id ? { elements: [], layers: [id] } : EMPTY_SELECTION)}
      template={template}
      onSelect={store.select}
      selectedPart={selectedPart}
      onSelectPart={setSelectedPart}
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
            <a href="#/app" className="flex h-9 items-center gap-2 rounded-lg px-2 text-[12px] font-medium text-[#334155] hover:bg-[#f8fafc]">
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
                href={`#/app/p/${doc.id}/studio?tab=${id}`}
                className="flex h-9 items-center gap-2 rounded-lg px-2 text-[12px] font-medium text-[#334155] hover:bg-[#f8fafc]"
              >
                <Icon size={15} aria-hidden /> {label}
              </a>
            ))}
          </nav>
        </div>
      ) : null}

      <nav aria-label="Product areas" className="hidden w-14 shrink-0 flex-col items-center gap-1 border-r border-[#e2e8f0] bg-white py-2 sm:flex">
          <a href="#/app" aria-label="Hub" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9]">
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
              href={`#/app/p/${doc.id}/studio?tab=${id}`}
              aria-label={label}
              title={label}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9]"
            >
              <Icon size={16} aria-hidden />
            </a>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col">
          <ArtboardRow
            doc={doc}
            format={format}
            images={store.images as Record<string, ImageMeta>}
            selection={selected}
            canvasRef={canvasRef}
            objectSelection={liveSelection}
            onSelectObjects={setSelection}
            onMoveObjects={moveObjects}
            onShowShortcuts={() => setShortcutsOpen(true)}
            selectedPart={selectedPart}
            template={template}
            copy={templateCopy}
            actions={{
              onSelect: store.select,
              alsoSelected: store.alsoSelected,
              onSelectToggle: store.selectToggle,
              onSelectRange: store.selectRange,
              onMove: store.moveScreen,
              onDuplicate: (i) => store.duplicateScreen(doc.screens[i].id),
              onRemove: (i) => {
                if (doc.screens.length <= 1) {
                  toast('Cannot delete the last screen', 'error')
                  return
                }
                store.removeScreen(doc.screens[i].id)
                toast('Screenshot deleted', 'success')
              },
              onAdd: () => {
                const unused = Object.values(store.images).filter((img) => !doc.screens.some((s) => s.imageId === img.id))
                if (unused.length) {
                  store.addScreens(unused.slice(0, 1))
                  toast('Screen added from your uploads', 'success')
                } else {
                  toast('Every uploaded screenshot is already in the set. Go back to add more.', 'default')
                }
              },
              onReplace: (i, file) => {
                const target = doc.screens[i]
                if (!target) return
                void ingestFile(file).then((meta) => {
                  store.addImages([meta])
                  store.updateScreen(target.id, { imageId: meta.id })
                  toast('Screenshot replaced', 'success')
                }).catch(() => toast('Couldn’t read that image. Try again.', 'error'))
              },
            }}
          />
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
                      alsoSelected={store.alsoSelected}
                      onSelect={store.select}
                      onSelectToggle={store.selectToggle}
                      onSelectRange={store.selectRange}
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

      <ShortcutsPanel open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        doc={doc}
        state={exportState}
        onStart={(formats, scope) => void runSet(formats, scope)}
        onStartAllStore={(scope) => void runSet(STORE_FORMATS.map((f) => f.id), scope)}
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
