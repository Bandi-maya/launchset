import { resolvePalette } from '../data/palettes'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Doc, ImageMeta, ScreenDoc } from '../types'
import { idbDelete, idbGet, idbGetAll, idbPut } from '../lib/idb'
import { screensFrom, uid } from '../lib/project'

export interface ProjectRecord {
  doc: Doc
  images: Record<string, ImageMeta>
  savedAt: string
  thumb?: string
}

export interface ProjectSummary {
  id: string
  name: string
  appName: string
  screens: number
  formatId: string
  updatedAt: string
  thumb?: string
}

interface StoreValue {
  doc: Doc | null
  images: Record<string, ImageMeta>
  ready: boolean
  savedAt: string | null
  saving: boolean
  canUndo: boolean
  canRedo: boolean
  selection: number
  /** Slides selected besides the primary one. Empty for a single selection. */
  alsoSelected: number[]
  projects: ProjectSummary[]
  select: (index: number) => void
  /** Add or remove a slide from the selection without dropping the others. */
  selectToggle: (index: number) => void
  /** Select every slide between the primary one and this one. */
  selectRange: (index: number) => void
  update: (patch: Partial<Doc>, coalesceKey?: string) => void
  updateScreen: (id: string, patch: Partial<ScreenDoc>, coalesceKey?: string) => void
  /** Patch several slides as one undo step, for a paste that lands on more than one. */
  updateScreens: (ids: string[], patch: (screen: ScreenDoc) => Partial<ScreenDoc>) => void
  addImages: (metas: ImageMeta[]) => void
  addScreens: (metas: ImageMeta[]) => void
  removeScreen: (id: string) => void
  duplicateScreen: (id: string) => void
  moveScreen: (from: number, to: number) => void
  undo: () => void
  redo: () => void
  start: (doc: Doc, images: Record<string, ImageMeta>) => Promise<string>
  close: () => void
  openProject: (id: string) => Promise<boolean>
  deleteProject: (id: string) => Promise<void>
  duplicateProject: (id: string) => Promise<string | null>
  renameProject: (id: string, name: string) => Promise<void>
  importProject: (file: File) => Promise<string>
}

const Ctx = createContext<StoreValue | null>(null)
const HISTORY_LIMIT = 60

function summarise(record: ProjectRecord): ProjectSummary {
  return {
    id: record.doc.id,
    name: record.doc.name || 'Untitled set',
    appName: record.doc.appName,
    screens: record.doc.screens.length,
    formatId: record.doc.formatId,
    updatedAt: record.doc.updatedAt,
    thumb: record.thumb,
  }
}

/**
 * A small composed JPEG of the first screen: theme, headline and device, so the
 * library shows the finished design rather than the raw screenshot.
 */
async function makeThumb(record: ProjectRecord): Promise<string | undefined> {
  const doc = record.doc
  const first = doc.screens[0]
  const img = first ? record.images[first.imageId] : undefined
  try {
    const w = 270
    const h = 585
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return record.thumb
    const palette = resolvePalette(doc)

    const grad = ctx.createLinearGradient(0, 0, w * 0.6, h)
    grad.addColorStop(0, palette.bg[0])
    grad.addColorStop(1, doc.gradient ? palette.bg[1] : palette.bg[0])
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)

    const lines = (first?.headline || doc.name).split('\n').slice(0, 3)
    ctx.fillStyle = palette.ink
    ctx.textAlign = 'center'
    ctx.font = `600 ${Math.round(w * 0.082)}px "Geist", system-ui, sans-serif`
    lines.forEach((line, i) => ctx.fillText(line.slice(0, 22), w / 2, h * 0.13 + i * w * 0.098))

    if (img) {
      const source = new Image()
      await new Promise<void>((resolve, reject) => {
        source.onload = () => resolve()
        source.onerror = () => reject(new Error('thumb'))
        source.src = img.dataUrl
      })
      const dw = w * 0.62
      const dh = (source.height / source.width) * dw
      const dx = (w - dw) / 2
      const dy = h * 0.34
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(dx, dy, dw, Math.min(dh, h - dy - 10), w * 0.07)
      ctx.clip()
      ctx.drawImage(source, dx, dy, dw, dh)
      ctx.restore()
      ctx.strokeStyle = palette.tone === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.14)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(dx, dy, dw, Math.min(dh, h - dy - 10), w * 0.07)
      ctx.stroke()
    }
    return canvas.toDataURL('image/jpeg', 0.8)
  } catch {
    return record.thumb
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [doc, setDoc] = useState<Doc | null>(null)
  const [images, setImages] = useState<Record<string, ImageMeta>>({})
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [ready, setReady] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [selection, setSelection] = useState(0)
  const [alsoSelected, setAlsoSelected] = useState<number[]>([])
  const [historyTick, setHistoryTick] = useState(0)

  const past = useRef<Doc[]>([])
  const future = useRef<Doc[]>([])
  const lastCoalesce = useRef<{ key: string; at: number } | null>(null)
  const docRef = useRef<Doc | null>(null)
  docRef.current = doc
  const selectionRef = useRef(0)
  selectionRef.current = doc ? Math.min(selection, doc.screens.length - 1) : 0
  const thumbRef = useRef<string | undefined>(undefined)

  const refresh = useCallback(async () => {
    const all = await idbGetAll<ProjectRecord>()
    setProjects(all.map(summarise).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
  }, [])

  useEffect(() => {
    refresh()
      .catch(() => undefined)
      .finally(() => setReady(true))
  }, [refresh])

  const persist = useCallback(async (nextDoc: Doc, nextImages: Record<string, ImageMeta>) => {
    const record: ProjectRecord = { doc: nextDoc, images: nextImages, savedAt: new Date().toISOString() }
    record.thumb = await makeThumb({ ...record, thumb: thumbRef.current })
    thumbRef.current = record.thumb
    await idbPut(record)
    setSavedAt(record.savedAt)
    setProjects((list) => {
      const summary = summarise(record)
      const rest = list.filter((p) => p.id !== summary.id)
      return [summary, ...rest].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    })
  }, [])

  useEffect(() => {
    if (!ready || !doc) return
    setSaving(true)
    const handle = window.setTimeout(() => {
      persist(doc, images)
        .catch(() => undefined)
        .finally(() => setSaving(false))
    }, 450)
    return () => window.clearTimeout(handle)
  }, [doc, images, ready, persist])

  const pushHistory = useCallback((current: Doc) => {
    past.current = [...past.current.slice(-HISTORY_LIMIT + 1), current]
    future.current = []
  }, [])

  const select = useCallback((index: number) => {
    setSelection(index)
    setAlsoSelected([])
  }, [])

  const selectToggle = useCallback((index: number) => {
    const primary = selectionRef.current
    if (index === primary) return
    setAlsoSelected((also) => (also.includes(index) ? also.filter((i) => i !== index) : [...also, index]))
  }, [])

  const selectRange = useCallback((index: number) => {
    const primary = selectionRef.current
    const from = Math.min(primary, index)
    const to = Math.max(primary, index)
    const range: number[] = []
    for (let i = from; i <= to; i += 1) if (i !== primary) range.push(i)
    setAlsoSelected(range)
  }, [])

  const update = useCallback(
    (patch: Partial<Doc>, coalesceKey?: string) => {
      setDoc((current) => {
        if (!current) return current
        const now = Date.now()
        const same =
          coalesceKey &&
          lastCoalesce.current &&
          lastCoalesce.current.key === coalesceKey &&
          now - lastCoalesce.current.at < 900
        if (!same) pushHistory(current)
        lastCoalesce.current = coalesceKey ? { key: coalesceKey, at: now } : null
        setHistoryTick((t) => t + 1)
        return { ...current, ...patch, updatedAt: new Date().toISOString() }
      })
    },
    [pushHistory],
  )

  const updateScreen = useCallback(
    (id: string, patch: Partial<ScreenDoc>, coalesceKey?: string) => {
      setDoc((current) => {
        if (!current) return current
        const now = Date.now()
        const key = coalesceKey ? `${coalesceKey}:${id}` : undefined
        const same =
          key && lastCoalesce.current && lastCoalesce.current.key === key && now - lastCoalesce.current.at < 900
        if (!same) pushHistory(current)
        lastCoalesce.current = key ? { key, at: now } : null
        setHistoryTick((t) => t + 1)
        return {
          ...current,
          updatedAt: new Date().toISOString(),
          screens: current.screens.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }
      })
    },
    [pushHistory],
  )

  const updateScreens = useCallback(
    (ids: string[], patch: (screen: ScreenDoc) => Partial<ScreenDoc>) => {
      if (!ids.length) return
      const wanted = new Set(ids)
      setDoc((current) => {
        if (!current) return current
        if (!current.screens.some((s) => wanted.has(s.id))) return current
        pushHistory(current)
        setHistoryTick((t) => t + 1)
        lastCoalesce.current = null
        return {
          ...current,
          updatedAt: new Date().toISOString(),
          screens: current.screens.map((s) => (wanted.has(s.id) ? { ...s, ...patch(s) } : s)),
        }
      })
    },
    [pushHistory],
  )

  const addImages = useCallback((metas: ImageMeta[]) => {
    setImages((current) => {
      const next = { ...current }
      for (const m of metas) next[m.id] = m
      return next
    })
  }, [])

  const addScreens = useCallback(
    (metas: ImageMeta[]) => {
      setImages((current) => {
        const next = { ...current }
        for (const m of metas) next[m.id] = m
        return next
      })
      setDoc((current) => {
        if (!current) return current
        pushHistory(current)
        setHistoryTick((t) => t + 1)
        return {
          ...current,
          updatedAt: new Date().toISOString(),
          screens: [...current.screens, ...screensFrom(metas, current.screens.length)],
        }
      })
    },
    [pushHistory],
  )

  const removeScreen = useCallback(
    (id: string) => {
      setDoc((current) => {
        if (!current || current.screens.length <= 1) return current
        pushHistory(current)
        setHistoryTick((t) => t + 1)
        const index = current.screens.findIndex((s) => s.id === id)
        setSelection((sel) => Math.max(0, Math.min(sel > index ? sel - 1 : sel, current.screens.length - 2)))
        setAlsoSelected([])
        return { ...current, updatedAt: new Date().toISOString(), screens: current.screens.filter((s) => s.id !== id) }
      })
    },
    [pushHistory],
  )

  const duplicateScreen = useCallback(
    (id: string) => {
      setDoc((current) => {
        if (!current) return current
        const index = current.screens.findIndex((s) => s.id === id)
        if (index < 0) return current
        pushHistory(current)
        setHistoryTick((t) => t + 1)
        const copy: ScreenDoc = { ...current.screens[index], id: uid() }
        const screens = [...current.screens]
        screens.splice(index + 1, 0, copy)
        setSelection(index + 1)
        setAlsoSelected([])
        return { ...current, updatedAt: new Date().toISOString(), screens }
      })
    },
    [pushHistory],
  )

  const moveScreen = useCallback(
    (from: number, to: number) => {
      setDoc((current) => {
        if (!current) return current
        if (to < 0 || to >= current.screens.length || from === to) return current
        pushHistory(current)
        setHistoryTick((t) => t + 1)
        const screens = [...current.screens]
        const [moved] = screens.splice(from, 1)
        screens.splice(to, 0, moved)
        setSelection(to)
        setAlsoSelected([])
        return { ...current, updatedAt: new Date().toISOString(), screens }
      })
    },
    [pushHistory],
  )

  const undo = useCallback(() => {
    const current = docRef.current
    if (!current || !past.current.length) return
    const previous = past.current[past.current.length - 1]
    past.current = past.current.slice(0, -1)
    future.current = [current, ...future.current].slice(0, HISTORY_LIMIT)
    lastCoalesce.current = null
    setDoc(previous)
    setSelection((sel) => Math.min(sel, previous.screens.length - 1))
    setHistoryTick((t) => t + 1)
  }, [])

  const redo = useCallback(() => {
    const current = docRef.current
    if (!current || !future.current.length) return
    const next = future.current[0]
    future.current = future.current.slice(1)
    past.current = [...past.current, current]
    lastCoalesce.current = null
    setDoc(next)
    setSelection((sel) => Math.min(sel, next.screens.length - 1))
    setHistoryTick((t) => t + 1)
  }, [])

  const start = useCallback(
    async (nextDoc: Doc, nextImages: Record<string, ImageMeta>) => {
      past.current = []
      future.current = []
      lastCoalesce.current = null
      thumbRef.current = undefined
      setDoc(nextDoc)
      setImages(nextImages)
      setSelection(0)
      setAlsoSelected([])
      setHistoryTick((t) => t + 1)
      await persist(nextDoc, nextImages)
      return nextDoc.id
    },
    [persist],
  )

  const close = useCallback(() => {
    setDoc(null)
    setImages({})
    setSavedAt(null)
    setSelection(0)
    setAlsoSelected([])
    past.current = []
    future.current = []
    thumbRef.current = undefined
    setHistoryTick((t) => t + 1)
  }, [])

  const openProject = useCallback(async (id: string) => {
    const record = await idbGet<ProjectRecord>(id)
    if (!record?.doc) return false
    past.current = []
    future.current = []
    lastCoalesce.current = null
    thumbRef.current = record.thumb
    setDoc({
      ...record.doc,
      deviceStyle: record.doc.deviceStyle === 'bare' ? 'bare' : 'framed',
      deviceAngle: Number.isFinite(record.doc.deviceAngle) ? record.doc.deviceAngle : 0,
    })
    setImages(record.images ?? {})
    setSavedAt(record.savedAt)
    setSelection(0)
    setAlsoSelected([])
    setHistoryTick((t) => t + 1)
    return true
  }, [])

  const deleteProject = useCallback(
    async (id: string) => {
      await idbDelete(id)
      setProjects((list) => list.filter((p) => p.id !== id))
      if (docRef.current?.id === id) close()
    },
    [close],
  )

  const duplicateProject = useCallback(async (id: string) => {
    const record = await idbGet<ProjectRecord>(id)
    if (!record) return null
    const copy: ProjectRecord = {
      doc: {
        ...record.doc,
        id: uid('prj'),
        name: `${record.doc.name} copy`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        screens: record.doc.screens.map((s) => ({ ...s, id: uid() })),
      },
      images: record.images,
      savedAt: new Date().toISOString(),
      thumb: record.thumb,
    }
    await idbPut(copy)
    setProjects((list) => [summarise(copy), ...list])
    return copy.doc.id
  }, [])

  const renameProject = useCallback(async (id: string, name: string) => {
    const record = await idbGet<ProjectRecord>(id)
    if (!record) return
    const next: ProjectRecord = {
      ...record,
      doc: { ...record.doc, name, appName: name, updatedAt: new Date().toISOString() },
    }
    await idbPut(next)
    setProjects((list) => list.map((p) => (p.id === id ? summarise(next) : p)))
    setDoc((current) => (current && current.id === id ? next.doc : current))
  }, [])

  const importProject = useCallback(async (file: File) => {
    const text = await file.text()
    const parsed = JSON.parse(text) as ProjectRecord
    if (!parsed?.doc?.screens?.length) throw new Error('That file is not a Launchset project.')
    const record: ProjectRecord = {
      doc: { ...parsed.doc, id: uid('prj'), updatedAt: new Date().toISOString() },
      images: parsed.images ?? {},
      savedAt: new Date().toISOString(),
    }
    record.thumb = await makeThumb(record)
    await idbPut(record)
    setProjects((list) => [summarise(record), ...list])
    return record.doc.id
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      doc,
      images,
      ready,
      savedAt,
      saving,
      canUndo: past.current.length > 0,
      canRedo: future.current.length > 0,
      selection: doc ? Math.min(selection, doc.screens.length - 1) : 0,
      alsoSelected: doc
        ? alsoSelected.filter((i) => i !== Math.min(selection, doc.screens.length - 1) && i < doc.screens.length)
        : [],
      projects,
      select,
      selectToggle,
      selectRange,
      update,
      updateScreen,
      updateScreens,
      addImages,
      addScreens,
      removeScreen,
      duplicateScreen,
      moveScreen,
      undo,
      redo,
      start,
      close,
      openProject,
      deleteProject,
      duplicateProject,
      renameProject,
      importProject,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doc, images, ready, savedAt, saving, selection, alsoSelected, projects, historyTick, select, selectToggle, selectRange, update, updateScreen, updateScreens, addImages, addScreens, removeScreen, duplicateScreen, moveScreen, undo, redo, start, close, openProject, deleteProject, duplicateProject, renameProject, importProject],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** The store when there is one. For renderers that also run outside the app. */
export function useOptionalStore(): StoreValue | null {
  return useContext(Ctx)
}

export function useStore(): StoreValue {
  const value = useOptionalStore()
  if (!value) throw new Error('useStore outside provider')
  return value
}

export function useSelectedScreen(): ScreenDoc | null {
  const { doc, selection } = useStore()
  if (!doc) return null
  return doc.screens[Math.min(selection, doc.screens.length - 1)] ?? null
}
