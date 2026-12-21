import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react'
import { ArrowRight, Check, Download, ImageUp, RotateCcw, Upload, X } from 'lucide-react'
import { FORMATS } from '../data/formats'
import { Container, Eyebrow, PrimaryLink, TextLink } from './ui'
import { SitePage } from './SiteChrome'
import { takePendingImage, setPendingImage } from './tool-handoff'

/* ------------------------------- file reading ------------------------------ */

type Kind = 'png' | 'jpeg' | 'webp' | 'gif' | 'avif' | 'svg' | 'other'

const KIND_LABEL: Record<Kind, string> = {
  png: 'PNG',
  jpeg: 'JPEG',
  webp: 'WebP',
  gif: 'GIF',
  avif: 'AVIF',
  svg: 'SVG',
  other: 'Unknown',
}

/** Magic bytes first: a wrong extension is exactly what a size checker should catch. */
async function sniff(file: File): Promise<Kind> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  const at = (i: number) => head[i]
  if (at(0) === 0x89 && at(1) === 0x50 && at(2) === 0x4e && at(3) === 0x47) return 'png'
  if (at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff) return 'jpeg'
  if (at(0) === 0x52 && at(1) === 0x49 && at(2) === 0x46 && at(3) === 0x46 && at(8) === 0x57 && at(9) === 0x45) return 'webp'
  if (at(0) === 0x47 && at(1) === 0x49 && at(2) === 0x46) return 'gif'
  if (at(4) === 0x66 && at(5) === 0x74 && at(6) === 0x79 && at(7) === 0x70 && at(8) === 0x61) return 'avif'
  const text = new TextDecoder().decode(head).trim().toLowerCase()
  if (text.startsWith('<svg') || text.startsWith('<?xml')) return 'svg'
  return 'other'
}

export interface Probe {
  file: File
  name: string
  bytes: number
  kind: Kind
  w: number
  h: number
  /** True when a pixel with alpha below 255 was found. */
  alpha: 'yes' | 'no' | 'unknown'
  /** Set when the image is too large to scan on a phone. */
  scanNote?: string
}

const DECODE_LIMIT = 64 * 1024 * 1024
const SCAN_LIMIT = 40_000_000

async function decode(file: File): Promise<{ w: number; h: number; bitmap: ImageBitmap | HTMLImageElement }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return { w: bitmap.width, h: bitmap.height, bitmap }
    } catch {
      /* fall through to the image element, which handles a few files createImageBitmap refuses */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('decode'))
      el.src = url
    })
    return { w: img.naturalWidth, h: img.naturalHeight, bitmap: img }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Scan the alpha channel in bands so a 4000 px image does not allocate 64 MB at once. */
function scanAlpha(source: CanvasImageSource, w: number, h: number): boolean {
  const canvas = document.createElement('canvas')
  const band = Math.max(1, Math.min(h, Math.floor(4_000_000 / Math.max(1, w))))
  canvas.width = w
  canvas.height = band
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return false
  for (let y = 0; y < h; y += band) {
    const rows = Math.min(band, h - y)
    ctx.clearRect(0, 0, w, band)
    ctx.drawImage(source, 0, -y)
    const data = ctx.getImageData(0, 0, w, rows).data
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 255) return true
    }
  }
  return false
}

/** An error the person reading the page should see verbatim. */
export class ToolError extends Error {}

export async function probeFile(file: File): Promise<Probe> {
  if (file.size > DECODE_LIMIT) {
    throw new ToolError(
      `${file.name} is ${(file.size / 1024 / 1024).toFixed(1)} MB. A file this large will not decode reliably in a phone browser; export it smaller and try again.`,
    )
  }
  const kind = await sniff(file)
  const { w, h, bitmap } = await decode(file)
  let alpha: Probe['alpha'] = 'no'
  let scanNote: string | undefined
  if (kind === 'png' || kind === 'webp' || kind === 'avif' || kind === 'gif') {
    if (w * h > SCAN_LIMIT) {
      alpha = 'unknown'
      scanNote = `${w.toLocaleString()} × ${h.toLocaleString()} is too large to scan for transparency on a phone, so the alpha check was skipped.`
    } else {
      alpha = scanAlpha(bitmap, w, h) ? 'yes' : 'no'
    }
  }
  if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close()
  return { file, name: file.name, bytes: file.size, kind, w, h, alpha, scanNote }
}

/* --------------------------------- matches -------------------------------- */

interface Match {
  id: string
  label: string
  w: number
  h: number
  rotated: boolean
  note: string
}

interface Near {
  id: string
  label: string
  w: number
  h: number
  off: number
}

function findMatches(w: number, h: number) {
  const exact: Match[] = []
  const near: Near[] = []
  for (const f of FORMATS) {
    if ((f.w === w && f.h === h) || (f.w === h && f.h === w)) {
      exact.push({ id: f.id, label: f.label, w: f.w, h: f.h, rotated: f.w !== w, note: f.note })
      continue
    }
    const off = Math.max(Math.abs(w - f.w) / f.w, Math.abs(h - f.h) / f.h)
    if (off <= 0.04) near.push({ id: f.id, label: f.label, w: f.w, h: f.h, off })
  }
  near.sort((a, b) => a.off - b.off)
  return { exact, near: near.slice(0, 3) }
}

interface Problem {
  title: string
  body: string
  fix?: 'alpha'
}

function problemsFor(p: Probe, exact: Match[]): Problem[] {
  const out: Problem[] = []
  const long = Math.max(p.w, p.h)
  const short = Math.min(p.w, p.h)
  const ratio = long / short

  if (p.alpha === 'yes') {
    out.push({
      title: 'It has an alpha channel',
      body: 'Both stores ask for a flattened image. Apple states that images cannot include alpha channels or transparencies; Play asks for JPEG or 24-bit PNG. This is the most common upload rejection, and it is a one-step fix.',
      fix: 'alpha',
    })
  }
  if (p.kind !== 'png' && p.kind !== 'jpeg') {
    out.push({
      title: `${KIND_LABEL[p.kind]} is not a store format`,
      body: 'Apple accepts .jpeg, .jpg and .png. Play accepts JPEG or 24-bit PNG. Export again as PNG or JPEG.',
    })
  }
  if (p.bytes > 8 * 1024 * 1024) {
    out.push({
      title: `The file is ${(p.bytes / 1024 / 1024).toFixed(1)} MB`,
      body: 'Play caps each screenshot at 8 MB. A flat image at these pixels is usually well under 1 MB, so this one is carrying more detail than the store needs.',
    })
  }
  if (p.w < 320 || p.h < 320) {
    out.push({
      title: `${p.w} × ${p.h} is below the minimum`,
      body: 'Play asks for each side between 320 px and 3,840 px.',
    })
  }
  if (long > 3840) {
    out.push({
      title: `${long.toLocaleString()} px on the long side is over the cap`,
      body: 'Play asks for each side between 320 px and 3,840 px. Apple’s store sizes top out at 2,868 px tall.',
    })
  }
  if (ratio > 2.3 && exact.length === 0) {
    out.push({
      title: `The long side is ${ratio.toFixed(2)}× the short side`,
      body: 'Play caps standard phone and tablet screenshots at 2.3× the short side. A 9:19.5 phone screen sits at 2.17×; anything taller is not a store screenshot.',
    })
  }
  if (exact.length === 0 && out.length === 0) {
    out.push({
      title: 'No store size matches these pixels',
      body: 'The dimensions are valid for Play, but they are not one of the sizes in this app. Pick the closest format below, or open the editor and export at the exact size.',
    })
  }
  return out
}

/* ---------------------------------- shared -------------------------------- */

function DropZone({
  onFile,
  busy,
  label = 'Drop a screenshot here',
  hint = 'PNG, JPEG, WebP or GIF. It is read in this tab and never uploaded.',
}: {
  onFile: (file: File) => void
  busy: boolean
  label?: string
  hint?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  const drop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onFile(file)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      className={`rounded-2xl border border-dashed p-6 transition-colors sm:p-10 ${
        over ? 'border-[#3b82f6] bg-[#3b82f6]/[0.06]' : 'border-white/20 bg-white/[0.02]'
      }`}
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-[#94a3b8]">
            <ImageUp size={17} aria-hidden />
          </span>
          <div>
            <p className="text-[15px] font-medium text-[#f5f5f7]">{label}</p>
            <p className="mt-1 max-w-[46ch] text-[12.5px] leading-[1.6] text-[#94a3b8]">{hint}</p>
          </div>
        </div>
        <button
          onClick={() => input.current?.click()}
          disabled={busy}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#f5f5f7] px-4 text-[13.5px] font-medium text-[#0f172a] transition-colors hover:bg-white disabled:opacity-60"
        >
          <Upload size={14} aria-hidden />
          {busy ? 'Reading…' : 'Choose a file'}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onFile(file)
        }}
      />
    </div>
  )
}

function bytesLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#0f172a] p-4">
      <dt className="site-label text-[#64748b]">{label}</dt>
      <dd className="site-num mt-1.5 text-[15px] text-[#f5f5f7]">{value}</dd>
    </div>
  )
}

/* ------------------------------ size checker ------------------------------ */

export function SizeChecker() {
  const [probe, setProbe] = useState<Probe | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  const read = useCallback(async (file: File) => {
    setBusy(true)
    setError(null)
    try {
      const next = await probeFile(file)
      setProbe(next)
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old)
        return URL.createObjectURL(file)
      })
    } catch (e) {
      setProbe(null)
      setError(
        e instanceof ToolError
          ? e.message
          : `${file.name} could not be decoded in this browser. It may be damaged, or in a format this browser does not read.`,
      )
    } finally {
      setBusy(false)
    }
  }, [])

  const { exact, near } = probe ? findMatches(probe.w, probe.h) : { exact: [], near: [] }
  const problems = probe ? problemsFor(probe, exact) : []
  const hasAlphaProblem = problems.some((p) => p.fix === 'alpha')

  return (
    <SitePage path="/tools">
      <Container className="pt-12 pb-16 sm:pt-16">
        <a href="#/tools" className="inline-flex items-center gap-1.5 text-[12.5px] text-[#64748b] transition-colors hover:text-[#f5f5f7]">
          <ArrowRight size={13} className="rotate-180" aria-hidden />
          All tools
        </a>
        <Eyebrow className="mt-8">Free tool</Eyebrow>
        <h1 className="site-display mt-3 max-w-[20ch] text-[clamp(2.2rem,5.4vw,3.6rem)] text-[#f5f5f7]">
          Screenshot size checker
        </h1>
        <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.65] text-[#94a3b8]">
          Drop an image in and it tells you its exact pixels, which store size it matches, and what would get it
          rejected. Read in this tab: nothing is uploaded, and the file never leaves your device.
        </p>

        <div className="mt-9">
          <DropZone onFile={read} busy={busy} />
        </div>

        {error ? (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#7f1d1d] bg-[#7f1d1d]/20 p-4">
            <X size={16} aria-hidden className="mt-0.5 shrink-0 text-[#fca5a5]" />
            <p className="text-[13.5px] leading-[1.6] text-[#fecaca]">{error}</p>
          </div>
        ) : null}

        {probe ? (
          <div className="mt-8">
            <div className="grid gap-6 sm:grid-cols-[200px_1fr] sm:gap-8">
              <div className="flex max-h-[360px] items-center justify-center overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/10">
                {preview ? <img src={preview} alt="" className="block max-h-[360px] w-auto max-w-full object-contain" /> : null}
              </div>
              <div>
                <dl className="grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-4">
                  <Fact label="Pixels" value={`${probe.w} × ${probe.h}`} />
                  <Fact label="Format" value={KIND_LABEL[probe.kind]} />
                  <Fact label="File" value={bytesLabel(probe.bytes)} />
                  <Fact label="Alpha" value={probe.alpha === 'yes' ? 'Yes' : probe.alpha === 'no' ? 'None' : 'Not scanned'} />
                </dl>
                {probe.scanNote ? <p className="mt-3 text-[12px] leading-[1.6] text-[#64748b]">{probe.scanNote}</p> : null}

                <div className="mt-6">
                  <h2 className="site-label text-[#64748b]">Store sizes</h2>
                  {exact.length ? (
                    <ul className="mt-3 space-y-2">
                      {exact.map((m) => (
                        <li key={m.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg bg-white/[0.03] px-3 py-2.5">
                          <Check size={14} aria-hidden className="text-[#3b82f6]" />
                          <a href={`#/sizes/${m.id}`} className="text-[13.5px] font-medium text-[#f5f5f7] underline decoration-white/20 underline-offset-2 hover:decoration-white/60">
                            {m.label}
                          </a>
                          <span className="site-num text-[12px] text-[#94a3b8]">
                            {m.w} × {m.h}
                          </span>
                          <span className="text-[12px] text-[#64748b]">{m.rotated ? 'landscape' : 'portrait'}</span>
                          <a href={`#/app/new?format=${m.id}`} className="ml-auto text-[12px] font-medium text-[#94a3b8] hover:text-[#f5f5f7]">
                            Open the editor →
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-[13.5px] leading-[1.6] text-[#94a3b8]">
                      No size in this app matches exactly.{' '}
                      {near.length
                        ? `The closest ${near.length === 1 ? 'is' : 'are'} listed below.`
                        : 'Pick a format from the size list and export at its pixels.'}
                    </p>
                  )}
                  {near.length ? (
                    <ul className="mt-3 space-y-1.5">
                      {near.map((n) => (
                        <li key={n.id} className="flex flex-wrap items-baseline gap-x-3 text-[12.5px] text-[#94a3b8]">
                          <a href={`#/sizes/${n.id}`} className="text-[#cbd5e1] underline decoration-white/15 underline-offset-2 hover:decoration-white/50">
                            {n.label}
                          </a>
                          <span className="site-num">
                            {n.w} × {n.h}
                          </span>
                          <span className="text-[#64748b]">{Math.round(n.off * 100)}% off</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="site-label text-[#64748b]">{problems.length ? 'What would get it rejected' : 'Nothing wrong with the file'}</h2>
              {problems.length ? (
                <ul
                  className={`mt-3 grid gap-px overflow-hidden rounded-xl bg-white/10 ${
                    problems.length > 1 ? 'sm:grid-cols-2' : ''
                  }`}
                >
                  {problems.map((p) => (
                    <li key={p.title} className="bg-[#0f172a] p-5">
                      <p className="text-[13.5px] font-medium text-[#f5f5f7]">{p.title}</p>
                      <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#94a3b8]">{p.body}</p>
                      {p.fix === 'alpha' ? (
                        <button
                          onClick={() => {
                            if (probe) setPendingImage(probe.file)
                            window.location.hash = '/tools/alpha'
                          }}
                          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#f5f5f7] px-3 text-[12.5px] font-medium text-[#0f172a] hover:bg-white"
                        >
                          Flatten it now
                          <ArrowRight size={13} aria-hidden />
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 flex items-center gap-2 text-[13.5px] text-[#cbd5e1]">
                  <Check size={15} aria-hidden className="text-[#3b82f6]" />
                  Correct pixels, no transparency, a store format, and a size the stores accept.
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <PrimaryLink to={exact[0] ? `/app/new?format=${exact[0].id}` : '/app'}>
                {exact[0] ? `Make a set at ${exact[0].w} × ${exact[0].h}` : 'Open the editor'}
                <ArrowRight size={15} aria-hidden />
              </PrimaryLink>
              <button
                onClick={() => {
                  setProbe(null)
                  setError(null)
                }}
                className="inline-flex items-center gap-1.5 text-[13px] text-[#94a3b8] hover:text-[#f5f5f7]"
              >
                <RotateCcw size={13} aria-hidden />
                Check another file
              </button>
              {hasAlphaProblem ? (
                <span className="text-[12.5px] text-[#64748b]">Or fix the transparency in one step.</span>
              ) : null}
            </div>
          </div>
        ) : null}

        <p className="mt-12 max-w-[70ch] text-[12px] leading-[1.7] text-[#64748b]">
          The rules this checks come from Apple’s screenshot specifications and Play Console’s preview-asset
          requirements, read on 21 December 2026: no alpha channels, PNG or JPEG, 320 to 3,840 px a side for
          Play, at most 8 MB a file, and the long side no more than 2.3× the short side.{' '}
          <a href="#/sizes" className="text-[#94a3b8] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]">
            Every size, with its guide
          </a>
          .
        </p>
      </Container>
    </SitePage>
  )
}

/* ------------------------------ alpha fixer ------------------------------- */

const SWATCHES = ['#ffffff', '#000000', '#0f172a', '#f5f5f7']

export function AlphaFixer() {
  const [probe, setProbe] = useState<Probe | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [colour, setColour] = useState('#ffffff')
  const [out, setOut] = useState<{ url: string; bytes: number; w: number; h: number } | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [making, setMaking] = useState(false)

  const read = useCallback(async (file: File) => {
    setBusy(true)
    setError(null)
    setOut(null)
    try {
      const next = await probeFile(file)
      setProbe(next)
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old)
        return URL.createObjectURL(file)
      })
    } catch (e) {
      setProbe(null)
      setError(e instanceof ToolError ? e.message : `${file.name} could not be decoded in this browser.`)
    } finally {
      setBusy(false)
    }
  }, [])

  // A file handed over from the size checker is read straight away.
  useEffect(() => {
    const handed = takePendingImage()
    if (handed) void read(handed)
  }, [read])

  const flatten = async () => {
    if (!probe) return
    setMaking(true)
    setError(null)
    try {
      const { bitmap, w, h } = await decode(probe.file)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('canvas')
      ctx.fillStyle = colour
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(bitmap, 0, 0)
      if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close()
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('encode')
      setOut((old) => {
        if (old) URL.revokeObjectURL(old.url)
        return { url: URL.createObjectURL(blob), bytes: blob.size, w, h }
      })
    } catch {
      setError('This browser could not re-encode the image. Try a smaller file.')
    } finally {
      setMaking(false)
    }
  }

  const base = probe ? probe.name.replace(/\.[^.]+$/, '') : 'screenshot'

  return (
    <SitePage path="/tools">
      <Container className="pt-12 pb-16 sm:pt-16">
        <a href="#/tools" className="inline-flex items-center gap-1.5 text-[12.5px] text-[#64748b] transition-colors hover:text-[#f5f5f7]">
          <ArrowRight size={13} className="rotate-180" aria-hidden />
          All tools
        </a>
        <Eyebrow className="mt-8">Free tool</Eyebrow>
        <h1 className="site-display mt-3 max-w-[22ch] text-[clamp(2.2rem,5.4vw,3.6rem)] text-[#f5f5f7]">
          Alpha channel fixer
        </h1>
        <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.65] text-[#94a3b8]">
          Drop a PNG with transparency in and get a flat PNG back at the same pixel size, filled with a colour you
          choose. Apple states that images cannot include alpha channels; Play asks for JPEG or 24-bit PNG. This is
          the fix, in your browser.
        </p>

        <div className="mt-9">
          <DropZone
            onFile={read}
            busy={busy}
            label="Drop a PNG with transparency here"
            hint="Any format this browser can read. The result is always a PNG at the same pixels, never uploaded."
          />
        </div>

        {error ? (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#7f1d1d] bg-[#7f1d1d]/20 p-4">
            <X size={16} aria-hidden className="mt-0.5 shrink-0 text-[#fca5a5]" />
            <p className="text-[13.5px] leading-[1.6] text-[#fecaca]">{error}</p>
          </div>
        ) : null}

        {probe ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-[220px_1fr] sm:gap-8">
            <div>
              <div className="flex max-h-[360px] items-center justify-center overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/10">
                {preview ? <img src={preview} alt="" className="block max-h-[360px] w-auto max-w-full object-contain" /> : null}
              </div>
              <p className="site-num mt-2 text-center text-[11.5px] text-[#64748b]">
                {probe.w} × {probe.h}
              </p>
            </div>
            <div>
              <dl className="grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-3">
                <Fact label="Pixels" value={`${probe.w} × ${probe.h}`} />
                <Fact label="Format" value={KIND_LABEL[probe.kind]} />
                <Fact
                  label="Transparency"
                  value={probe.alpha === 'yes' ? 'Found' : probe.alpha === 'no' ? 'None' : 'Not scanned'}
                />
              </dl>

              <div className="mt-6">
                <p className="site-label text-[#64748b]">Fill colour</p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {SWATCHES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColour(c)}
                      aria-label={`Fill with ${c}`}
                      aria-pressed={colour.toLowerCase() === c}
                      className={`h-9 w-9 rounded-lg ring-1 transition-transform ${
                        colour.toLowerCase() === c ? 'ring-2 ring-[#3b82f6]' : 'ring-white/20 hover:scale-105'
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                  <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 px-2.5">
                    <input
                      type="color"
                      value={colour}
                      onChange={(e) => setColour(e.target.value)}
                      aria-label="Custom fill colour"
                      className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      value={colour}
                      onChange={(e) => setColour(e.target.value)}
                      aria-label="Fill colour hex"
                      className="site-num w-[72px] bg-transparent text-[12.5px] text-[#f5f5f7] outline-none"
                    />
                  </label>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={flatten}
                  disabled={making}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#f5f5f7] px-4 text-[13.5px] font-medium text-[#0f172a] hover:bg-white disabled:opacity-60"
                >
                  <ImageUp size={14} aria-hidden />
                  {making ? 'Flattening…' : 'Flatten to PNG'}
                </button>
                {out ? (
                  <a
                    href={out.url}
                    download={`${base}-flat.png`}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-[13.5px] font-medium text-[#f5f5f7] hover:border-white/30"
                  >
                    <Download size={14} aria-hidden />
                    Download {out.w} × {out.h}
                  </a>
                ) : null}
              </div>

              {out ? (
                <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-[#3b82f6]" />
                  <div>
                    <p className="text-[13.5px] font-medium text-[#f5f5f7]">Flat PNG ready</p>
                    <p className="mt-1 text-[12.5px] leading-[1.6] text-[#94a3b8]">
                      Same pixels, {out.w} × {out.h}, {bytesLabel(out.bytes)}, no alpha channel. It was
                      built in this tab; nothing was uploaded.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-4 text-[12.5px] text-[#64748b]">
                <TextLink to="/tools/size-check">Check a size</TextLink>
                <TextLink to={probe ? '/app' : '/sizes'}>Open the editor</TextLink>
              </div>
            </div>
          </div>
        ) : null}

        <p className="mt-12 max-w-[70ch] text-[12px] leading-[1.7] text-[#64748b]">
          The flattening is a canvas fill plus a draw: the pixels are copied, the transparency is replaced by your
          colour, and the PNG is encoded by the browser. Nothing is resampled, so the dimensions are unchanged.
        </p>
      </Container>
    </SitePage>
  )
}

/* -------------------------------- tools index ------------------------------ */

const TOOLS = [
  {
    to: '/tools/size-check',
    name: 'Screenshot size checker',
    body: 'Exact pixels, the store size it matches, and every reason a store would turn it down: alpha, format, weight, ratio.',
  },
  {
    to: '/tools/alpha',
    name: 'Alpha channel fixer',
    body: 'Flatten a transparent PNG onto a colour of your choice, at the same pixel size. The most common App Store rejection, fixed in one step.',
  },
]

export function ToolsIndex() {
  return (
    <SitePage path="/tools">
      <Container className="pt-14 pb-16 sm:pt-20">
        <Eyebrow>Tools</Eyebrow>
        <h1 className="site-display mt-4 max-w-[20ch] text-[clamp(2.3rem,5.8vw,3.8rem)] text-[#f5f5f7]">
          Two free tools, no account.
        </h1>
        <p className="mt-5 max-w-[60ch] text-[15px] leading-[1.65] text-[#94a3b8]">
          The two checks that stop a store submission before it starts. Both run in this tab, both take a file
          from your device, and neither sends a byte anywhere.
        </p>

        <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2">
          {TOOLS.map((t) => (
            <li key={t.to} className="bg-[#0f172a] p-6 sm:p-7">
              <a href={`#${t.to}`} className="group block">
                <span className="site-label text-[#64748b]">Free tool</span>
                <h2 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">{t.name}</h2>
                <p className="mt-2.5 text-[13.5px] leading-[1.65] text-[#94a3b8]">{t.body}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#f5f5f7]">
                  Open
                  <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap gap-4">
          <PrimaryLink to="/app">
            Open the editor
            <ArrowRight size={15} aria-hidden />
          </PrimaryLink>
          <TextLink to="/sizes" className="self-center">
            Every store size
          </TextLink>
        </div>
      </Container>
    </SitePage>
  )
}
