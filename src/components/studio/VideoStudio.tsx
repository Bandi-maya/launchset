import { useEffect, useRef, useState } from 'react'
import { Loader2, Play, Video } from 'lucide-react'
import type { Doc, ImageMeta } from '../../types'
import { FORMAT_BY_ID } from '../../data/formats'
import { resolvePalette } from '../../data/palettes'
import { download, rasterise } from '../../lib/export'
import { ScreenCanvas } from '../canvas/ScreenCanvas'
import { Button, Segmented, useToast } from '../ui/ui'
import { slug } from './IconStudio'

type VideoStyle = 'screens' | 'device'

const VIDEO_FORMATS = [
  { id: 'ig-story', label: 'Vertical 1080×1920' },
  { id: 'ig-post', label: 'Square 1080×1080' },
  { id: 'x-post', label: 'Landscape 1200×675' },
]

export function VideoStudio({
  doc,
  images,
}: {
  doc: Doc
  images: Record<string, ImageMeta>
}) {
  const toast = useToast()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [style, setStyle] = useState<VideoStyle>('device')
  const [formatId, setFormatId] = useState('ig-story')
  const [seconds, setSeconds] = useState(2.4)
  const [busy, setBusy] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [stageScreen, setStageScreen] = useState(0)
  const cancelRef = useRef(false)

  // A format id this build does not know must not become an undefined format that
  // is read for its width later.
  const format = FORMAT_BY_ID[formatId] ?? FORMAT_BY_ID['ios-69']

  const shootFrames = async (): Promise<HTMLImageElement[]> => {
    const shots: HTMLImageElement[] = []
    for (let i = 0; i < doc.screens.length; i += 1) {
      setStageScreen(i)
      setBusy(`frame-${i}`)
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))))
      const node = stageRef.current
      if (!node) throw new Error('missing stage')
      const blob = await rasterise(node.querySelector<HTMLElement>('[data-screen-canvas]') ?? node, format.w, format.h)
      const url = URL.createObjectURL(blob)
      const img = new Image()
      img.src = url
      await img.decode()
      shots.push(img)
      framesRef.current.push(img)
    }
    setBusy(null)
    return shots
  }

  const record = async () => {
    if (!shotsReady()) return
    const canvas = canvasRef.current
    if (!canvas) return
    if (typeof MediaRecorder === 'undefined') {
      toast('This browser can’t record video.', 'error')
      return
    }
    setBusy('record')
    setProgress(0)
    cancelRef.current = false
    try {
      const frames = await shootFrames()
      canvas.width = format.w
      canvas.height = format.h
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('no canvas')

      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) =>
        MediaRecorder.isTypeSupported(m),
      )
      if (!mime) throw new Error('no webm support')
      const stream = canvas.captureStream(30)
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 })
      const chunks: Blob[] = []
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime }))
      })
      recorder.start(200)

      const palette = resolvePalette(doc)
      const perScreen = seconds * 1000
      const fade = 420
      const total = frames.length * perScreen
      const start = performance.now()

      await new Promise<void>((resolve) => {
        const tick = () => {
          const t = performance.now() - start
          if (cancelRef.current || t >= total) {
            resolve()
            return
          }
          const index = Math.min(frames.length - 1, Math.floor(t / perScreen))
          const local = (t % perScreen) / perScreen
          const zoom = 1 + local * 0.06
          ctx.save()
          ctx.fillStyle = typeof palette.bg === 'string' ? palette.bg : palette.bg[0]
          ctx.fillRect(0, 0, format.w, format.h)
          if (style === 'device') {
            const grad = ctx.createLinearGradient(0, 0, format.w, format.h)
            grad.addColorStop(0, palette.bg[0])
            grad.addColorStop(1, palette.bg[1])
            ctx.fillStyle = grad
            ctx.fillRect(0, 0, format.w, format.h)
          }
          const img = frames[index]
          if (style === 'screens') {
            const scale = Math.max(format.w / img.width, format.h / img.height) * zoom
            const w = img.width * scale
            const h = img.height * scale
            ctx.globalAlpha = 1
            ctx.drawImage(img, (format.w - w) / 2, (format.h - h) / 2, w, h)
          } else {
            const pad = format.w * 0.09
            const w = format.w - pad * 2
            const h = (img.height / img.width) * w
            const y = (format.h - h) / 2 + Math.sin(local * Math.PI) * format.h * 0.012
            ctx.shadowColor = 'rgba(2,6,23,0.45)'
            ctx.shadowBlur = format.w * 0.05
            ctx.shadowOffsetY = format.w * 0.03
            const r = format.w * 0.06
            ctx.beginPath()
            ctx.roundRect((format.w - w) / 2, y, w, h, r)
            ctx.clip()
            ctx.globalAlpha = 1
            ctx.drawImage(img, (format.w - w) / 2, y, w, h)
            ctx.restore()
            ctx.save()
            ctx.shadowColor = 'transparent'
          }
          ctx.restore()

          // crossfade the incoming screen
          const remaining = perScreen - (t % perScreen)
          if (index < frames.length - 1 && remaining < fade) {
            const alpha = 1 - remaining / fade
            ctx.save()
            ctx.globalAlpha = alpha
            const next = frames[index + 1]
            if (style === 'screens') {
              const scale = Math.max(format.w / next.width, format.h / next.height)
              const w = next.width * scale
              const h = next.height * scale
              ctx.drawImage(next, (format.w - w) / 2, (format.h - h) / 2, w, h)
            } else {
              const pad = format.w * 0.09
              const w = format.w - pad * 2
              const h = (next.height / next.width) * w
              ctx.beginPath()
              ctx.roundRect((format.w - w) / 2, (format.h - h) / 2, w, h, format.w * 0.06)
              ctx.clip()
              ctx.drawImage(next, (format.w - w) / 2, (format.h - h) / 2, w, h)
            }
            ctx.restore()
          }

          setProgress(Math.min(1, t / total))
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })

      recorder.stop()
      stream.getTracks().forEach((t) => t.stop())
      const blob = await done
      download(blob, `${slug(doc.name)}-promo-${formatId}.webm`)
      toast('Video exported as WebM', 'success')
    } catch {
      toast('Couldn’t render the video. Try again.', 'error')
    } finally {
      setBusy(null)
      setProgress(0)
      framesCleanup()
    }
  }

  const framesRef = useRef<HTMLImageElement[]>([])
  const framesCleanup = () => {
    for (const f of framesRef.current) URL.revokeObjectURL(f.src)
    framesRef.current = []
  }

  const shotsReady = () => doc.screens.length > 0

  useEffect(() => {
    const first = setTimeout(() => preview(), 40)
    const second = setTimeout(() => preview(), 600)
    return () => {
      clearTimeout(first)
      clearTimeout(second)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formatId, style, doc.screens.length, doc.screens[0]?.imageId])

  const preview = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = format.w
    canvas.height = format.h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const palette = resolvePalette(doc)
    const grad = ctx.createLinearGradient(0, 0, format.w, format.h)
    grad.addColorStop(0, palette.bg[0])
    grad.addColorStop(1, palette.bg[1])
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, format.w, format.h)
    const first = doc.screens[0]
    const img = first ? images[first.imageId] : undefined
    if (!img) return
    const el = new Image()
    el.onerror = () => {
      ctx.fillStyle = palette.ink
      ctx.font = `600 ${Math.round(format.w * 0.06)}px "Geist", system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.fillText('Scene 1', format.w / 2, format.h / 2)
    }
    el.onload = () => {
      const pad = format.w * 0.09
      const w = format.w - pad * 2
      const h = (el.height / el.width) * w
      ctx.save()
      ctx.shadowColor = 'rgba(2,6,23,0.45)'
      ctx.shadowBlur = format.w * 0.05
      ctx.beginPath()
      ctx.roundRect((format.w - w) / 2, (format.h - h) / 2, w, h, format.w * 0.06)
      ctx.clip()
      ctx.drawImage(el, (format.w - w) / 2, (format.h - h) / 2, w, h)
      ctx.restore()
    }
    el.src = img.dataUrl
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-4">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Video</h2>
          <div className="mt-2">
            <Segmented<VideoStyle>
              ariaLabel="Video style"
              value={style}
              onChange={setStyle}
              options={[
                { value: 'screens', label: 'Full screen' },
                { value: 'device', label: 'On a device' },
              ]}
            />
          </div>
          <label className="mt-2.5 block text-[10.5px] text-[#64748b]">
            Size
            <select
              value={formatId}
              onChange={(e) => setFormatId(e.target.value)}
              aria-label="Video size"
              className="mt-1 h-8 w-full rounded-lg border border-[#e2e8f0] bg-white px-2 text-[11.5px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
            >
              {VIDEO_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-2 block text-[10.5px] text-[#64748b]">
            Seconds per screen: {seconds.toFixed(1)}
            <input
              type="range"
              min={1.2}
              max={4}
              step={0.2}
              value={seconds}
              aria-label="Seconds per screen"
              onChange={(e) => setSeconds(Number(e.target.value))}
              className="mt-1 h-1.5 w-full accent-[#2563eb]"
            />
          </label>
          <p className="mt-2 text-[10px] leading-[1.45] text-[#64748b]">
            {(doc.screens.length * seconds).toFixed(1)}s total, {doc.screens.length} scenes, recorded frame by frame in
            this tab.
          </p>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <div className="flex gap-1.5">
            <Button variant="secondary" size="sm" onClick={preview}>
              <Play size={13} aria-hidden />
              Still frame
            </Button>
            <Button variant="primary" size="sm" onClick={record} disabled={busy !== null || !shotsReady()}>
              {busy === 'record' ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <Video size={13} aria-hidden />}
              Render video
            </Button>
          </div>
          {busy === 'record' ? (
            <div className="mt-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eef1f5]">
                <div className="h-full rounded-full bg-[#2563eb] transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <p className="mt-1 text-[10px] text-[#64748b]">
                {progress < 0.02 ? 'Rendering the frames…' : `Recording ${Math.round(progress * 100)}%`}
              </p>
              <button onClick={() => (cancelRef.current = true)} className="mt-1 text-[10px] font-medium text-[#b91c1c]">
                Stop
              </button>
            </div>
          ) : null}
          <p className="mt-2 text-[10px] leading-[1.45] text-[#64748b]">
            Exports WebM at {format.w}×{format.h}. WebM plays in browsers and most editors; the App Store wants MP4, so
            convert before uploading.
          </p>
        </section>
      </div>

      <div className="space-y-3">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-3">
          <div className="flex items-center justify-between px-1 pb-2">
            <h2 className="text-[12px] font-semibold text-[#0f172a]">Stage</h2>
            <span className="text-[10.5px] text-[#64748b]">
              {format.w}×{format.h}
            </span>
          </div>
          <div className="flex justify-center rounded-lg bg-[#0b0d12] p-3">
            <canvas
              ref={canvasRef}
              style={{ width: '100%', maxWidth: format.w > format.h ? 520 : 300, borderRadius: 10 }}
              aria-label="Video stage"
            />
          </div>
        </section>
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Scenes</h2>
          <ol className="mt-2 grid gap-2 sm:grid-cols-2">
            {doc.screens.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2 rounded-lg border border-[#e2e8f0] px-2 py-1.5">
                <span className="text-[10px] tabular-nums text-[#94a3b8]">{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1 truncate text-[11px] text-[#334155]">{s.headline.replace(/\n/g, ' ')}</span>
                <span className="text-[10px] text-[#94a3b8]">{seconds.toFixed(1)}s</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div ref={stageRef} aria-hidden style={{ position: 'fixed', left: -30000, top: 0, pointerEvents: 'none' }}>
        <ScreenCanvas
          doc={doc}
          screen={doc.screens[Math.min(stageScreen, doc.screens.length - 1)]}
          format={format}
          image={images[doc.screens[Math.min(stageScreen, doc.screens.length - 1)]?.imageId]}
          index={0}
          total={doc.screens.length}
        />
      </div>
    </div>
  )
}
