import { useCallback, useRef, useState, type DragEvent } from 'react'
import { AlertCircle, Loader2, Monitor, Smartphone, Square, Upload } from 'lucide-react'
import type { DeviceClass, ImageMeta } from '../../types'
import { MAX_BYTES, MAX_FILES, MIN_FILES, ingestFile } from '../../lib/image'
import { cn } from '../ui/ui'

const DEVICES: Array<{ id: DeviceClass; label: string; icon: typeof Smartphone }> = [
  { id: 'phone', label: 'Phone', icon: Smartphone },
  { id: 'tablet', label: 'Tablet', icon: Square },
  { id: 'desktop', label: 'Desktop', icon: Monitor },
]

const MB = Math.round(MAX_BYTES / (1024 * 1024))

/**
 * The drop target is a bar, not a page: what you dropped lives in the preview
 * pane as a deck of ten slots, where you can tell the screens apart and put them
 * in order. This step only holds the bar, the count and the device guess.
 */
export function StepInputs({
  deviceClass,
  onDeviceClass,
  images,
  onChange,
  onError,
  inputRef,
}: {
  images: ImageMeta[]
  onChange: (next: ImageMeta[]) => void
  onError: (message: string) => void
  deviceClass: DeviceClass
  onDeviceClass: (value: DeviceClass) => void
  /** The file input lives here; the deck in the preview pane opens it too. */
  inputRef?: React.RefObject<HTMLInputElement | null>
}) {
  const fallback = useRef<HTMLInputElement>(null)
  const input = inputRef ?? fallback
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null)
  const [errors, setErrors] = useState<string[]>([])

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files)
      if (!list.length) return
      const room = MAX_FILES - images.length
      if (room <= 0) {
        onError('Ten screens is the maximum for one set.')
        return
      }
      const slice = list.slice(0, room)
      if (list.length > room) onError(`${list.length - room} didn’t fit. Ten is the maximum for one set.`)

      setBusy({ done: 0, total: slice.length })
      const added: ImageMeta[] = []
      const failed: string[] = []
      for (let i = 0; i < slice.length; i += 1) {
        try {
          added.push(await ingestFile(slice[i]))
        } catch (err) {
          failed.push(err instanceof Error ? err.message : 'Couldn’t open that file.')
        }
        setBusy({ done: i + 1, total: slice.length })
      }
      setBusy(null)
      setErrors(failed)
      if (added.length) onChange([...images, ...added])
      if (failed.length) onError(failed[0])
    },
    [images, onChange, onError],
  )

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer?.files?.length) void handleFiles(e.dataTransfer.files)
  }

  const room = MAX_FILES - images.length

  return (
    <div className="w-full pb-10">
      <div className="pt-2 sm:pt-4">
        <h1 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#0f172a] sm:text-[27px]">
          Upload your app screenshots
        </h1>
        <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[#64748b]">
          Use at least {MIN_FILES} real screenshots from your app. They fill the ten slots in the order you add them, and
          you can drag them into a better order.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'mt-5 flex h-24 items-center gap-3 rounded-xl border border-dashed bg-white px-4 transition-colors duration-150',
          dragging ? 'border-[#2563eb] bg-[#eff6ff]' : 'border-[#d8dee7]',
        )}
      >
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="sr-only"
          aria-label="Choose screenshots"
          onChange={(e) => {
            if (e.target.files?.length) void handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1f5f9] text-[#64748b]">
          <Upload size={18} strokeWidth={1.8} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <button
            onClick={() => input.current?.click()}
            disabled={room <= 0}
            className="text-left text-[13px] font-medium text-[#0f172a] disabled:opacity-60"
          >
            {room <= 0 ? 'Ten is the maximum for one set' : 'Drop screenshots here, or '}
            {room > 0 ? <span className="text-[#2563eb]">browse</span> : null}
          </button>
          <p className="mt-1 text-[11px] leading-[1.4] text-[#64748b]">
            PNG, JPG or WebP · {MIN_FILES} to {MAX_FILES} screenshots · up to {MB} MB each
          </p>
        </div>
      </div>

      {busy && (
        <div className="mt-3 flex items-center gap-2 text-[12px] text-[#475569]">
          <Loader2 size={14} className="animate-spin text-[#2563eb]" aria-hidden />
          Reading {busy.done} of {busy.total}…
        </div>
      )}

      {errors.length ? (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#fef2f2] px-3 py-2 text-[11px] text-[#b91c1c]">
          <AlertCircle size={13} className="mt-0.5 shrink-0" aria-hidden />
          <span>{errors[0]}</span>
        </div>
      ) : null}

      <div className="mt-5 rounded-xl border border-[#e8ecf1] bg-white px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#eff6ff] px-2 py-1 text-[11px] font-medium text-[#1e3a8a]">
            <span className="h-1.5 w-1.5 rounded-sm bg-[#2563eb]" aria-hidden />
            Detected: {deviceClass[0].toUpperCase() + deviceClass.slice(1)}
          </span>
          <div className="flex gap-1.5">
            {DEVICES.map((d) => {
              const Icon = d.icon
              const on = deviceClass === d.id
              return (
                <button
                  key={d.id}
                  onClick={() => onDeviceClass(d.id)}
                  aria-pressed={on}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition-colors',
                    on
                      ? 'border-[#2563eb] bg-[#eff6ff] text-[#1e3a8a]'
                      : 'border-[#e2e8f0] bg-white text-[#475569] hover:border-[#cbd5e1]',
                  )}
                >
                  <Icon size={13} aria-hidden />
                  {d.label}
                </button>
              )
            })}
          </div>
        </div>
        <p className="mt-2 text-[10.5px] leading-[1.45] text-[#64748b]">
          Read from the screenshots themselves. It sets the frames and the sizes the set is built for.
        </p>
      </div>

      {images.length > 0 && images.length < MIN_FILES ? (
        <p className="mt-3 text-[11px] text-[#b45309]">
          Min {MIN_FILES} required. Upload {MIN_FILES - images.length} more.
        </p>
      ) : null}
    </div>
  )
}
