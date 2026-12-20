import { useEffect, useState } from 'react'
import { Check, Download, FileArchive, Loader2 } from 'lucide-react'
import type { Doc, FormatId } from '../../types'
import { FORMATS, FORMAT_BY_ID, FORMAT_FAMILIES } from '../../data/formats'
import { Button, Dialog, cn } from '../ui/ui'

export interface ExportResult {
  name: string
  blob: Blob
  w: number
  h: number
  formatLabel: string
  screen: number
}

export interface ExportState {
  running: boolean
  done: number
  total: number
  label: string
  results: ExportResult[]
  error: string | null
}

export const EMPTY_EXPORT: ExportState = {
  running: false,
  done: 0,
  total: 0,
  label: '',
  results: [],
  error: null,
}

function kb(bytes: number): string {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`
}

export function ExportDialog({
  open,
  onClose,
  doc,
  state,
  onStart,
  onBundle,
  onDownloadOne,
  onDownloadZip,
  onReset,
}: {
  open: boolean
  onClose: () => void
  doc: Doc
  state: ExportState
  onStart: (formats: FormatId[], scope: 'all' | 'current') => void
  onBundle: () => void
  onDownloadOne: (r: ExportResult) => void
  onDownloadZip: () => void
  onReset: () => void
}) {
  const [selected, setSelected] = useState<FormatId[]>([doc.formatId])
  const [scope, setScope] = useState<'all' | 'current'>('all')
  const [family, setFamily] = useState<'all' | 'appstore' | 'play' | 'social'>('all')

  const shown = family === 'all' ? FORMATS : FORMATS.filter((f) => f.family === family)

  useEffect(() => {
    if (open) setSelected((prev) => (prev.includes(doc.formatId) ? prev : [doc.formatId]))
  }, [open, doc.formatId])

  const toggle = (id: FormatId) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  const total = selected.length * (scope === 'all' ? doc.screens.length : 1)
  const progress = state.total ? Math.round((state.done / state.total) * 100) : 0

  return (
    <Dialog
      open={open}
      onClose={state.running ? () => undefined : onClose}
      title={state.results.length ? 'Your set is ready' : 'Export'}
      description={
        state.results.length
          ? `${state.results.length} PNG${state.results.length === 1 ? '' : 's'}, rendered at exact store size in this tab.`
          : 'Pick the formats to render. Each PNG is produced in your browser at exactly these pixels.'
      }
      width="max-w-[560px]"
      footer={
        state.results.length ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#64748b]">
              {state.results.length} files · {kb(state.results.reduce((sum, r) => sum + r.blob.size, 0))}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={onReset}>
                New export
              </Button>
              <Button variant="secondary" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={onDownloadZip}>
                <FileArchive size={13} aria-hidden />
                Download ZIP
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[11px] leading-[1.4] text-[#64748b]">
              {selected.length === 0
                ? 'Pick at least one format.'
                : `${total} PNG${total === 1 ? '' : 's'} at ${selected.map((s) => FORMAT_BY_ID[s].short).join(', ')}`}
            </span>
            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <Button variant="ghost" size="sm" onClick={onClose} disabled={state.running}>
                Cancel
              </Button>
              <Button variant="secondary" size="sm" onClick={onBundle} disabled={state.running}>
                Download bundle
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onStart(selected, scope)}
                disabled={state.running || selected.length === 0}
              >
                {state.running ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <Download size={13} aria-hidden />}
                {state.running ? 'Rendering…' : 'Export'}
              </Button>
            </div>
          </div>
        )
      }
    >
      {state.running && (
        <div className="py-4">
          <div className="flex items-center justify-between text-[12px] text-[#475569]">
            <span>{state.label}</span>
            <span className="tabular-nums text-[#0f172a]">{progress}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eef1f5]">
            <div
              className="h-full rounded-full bg-[#2563eb] transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 text-[11px] leading-[1.5] text-[#64748b]">
            The page is rendering each screen at full resolution, one at a time. Keep this tab open.
          </p>
        </div>
      )}

      {!state.running && state.error && (
        <p className="mb-3 rounded-lg bg-[#fef2f2] px-3 py-2 text-[11.5px] text-[#b91c1c]">{state.error}</p>
      )}

      {!state.running && state.results.length === 0 && (
        <>
          <div className="mb-2 flex flex-wrap gap-1">
            {(['all', ...FORMAT_FAMILIES.map((f) => f.id)] as const).map((id) => (
              <button
                key={id}
                onClick={() => setFamily(id as typeof family)}
                aria-pressed={family === id}
                className={cn(
                  'h-6 rounded-md px-2 text-[10.5px] font-medium transition-colors',
                  family === id ? 'bg-[#0f172a] text-white' : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e8ecf1]',
                )}
              >
                {id === 'all' ? 'All formats' : FORMAT_FAMILIES.find((f) => f.id === id)?.label}
              </button>
            ))}
          </div>
          <div className="thin-scroll mb-3 grid max-h-[240px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {shown.map((f) => {
              const on = selected.includes(f.id)
              return (
                <button
                  key={f.id}
                  onClick={() => toggle(f.id)}
                  aria-pressed={on}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors',
                    on ? 'border-[#2563eb] bg-[#f5f9ff]' : 'border-[#e2e8f0] hover:border-[#cbd5e1]',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border',
                      on ? 'border-[#2563eb] bg-[#2563eb] text-white' : 'border-[#cbd5e1] bg-white',
                    )}
                  >
                    {on && <Check size={10} strokeWidth={3} aria-hidden />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-semibold text-[#0f172a]">{f.label}</span>
                    <span className="block font-mono text-[10.5px] text-[#64748b]">
                      {f.w} × {f.h}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          <div className="rounded-xl border border-[#e2e8f0] p-2.5">
            <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">Screens</p>
            <div className="flex gap-1.5">
              {(['all', 'current'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setScope(s)}
                  aria-pressed={scope === s}
                  className={cn(
                    'h-7 rounded-lg px-2.5 text-[11.5px] font-medium transition-colors',
                    scope === s ? 'bg-[#0f172a] text-white' : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e8ecf1]',
                  )}
                >
                  {s === 'all' ? `All ${doc.screens.length}` : 'This screen'}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {!state.running && state.results.length > 0 && (
        <ul className="space-y-1">
          {state.results.map((r) => (
            <li
              key={r.name}
              className="flex items-center gap-2 rounded-lg border border-[#eef1f5] px-2.5 py-2 text-[11.5px]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#ecfdf5] text-[#047857]">
                <Check size={11} strokeWidth={3} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-[#0f172a]">{r.name}</span>
                <span className="block font-mono text-[10px] text-[#64748b]">
                  {r.w} × {r.h} px · {kb(r.blob.size)}
                </span>
              </span>
              <button
                onClick={() => onDownloadOne(r)}
                aria-label={`Download ${r.name}`}
                className="rounded-md p-1 text-[#475569] hover:bg-[#f1f5f9]"
              >
                <Download size={13} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
