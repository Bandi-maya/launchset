import { useEffect, useMemo, useRef, useState } from 'react'
import { ScreenCanvas } from '../components/canvas/ScreenCanvas'
import { TypefacePanel } from '../components/editor/TypefacePanel'
import { FORMAT_BY_ID } from '../data/formats'
import { DESCRIPTORS } from '../data/descriptors'
import { headlineFor } from '../data/copy'
import { clampWeight, faceFor } from '../data/fonts'
import { highlightColor } from '../lib/highlight'
import { rasterise } from '../lib/export'
import type { Doc, Highlight, ScreenDoc } from '../types'

/**
 * Dev harness for the type panel and the inline highlight. Two cards and the
 * real panel, so a screenshot shows what the app draws rather than a mock of
 * it. Driven from Playwright through `window.__type`.
 */

const format = FORMAT_BY_ID['ios-69'] ?? Object.values(FORMAT_BY_ID)[0]

const screen = (headline: string, highlight?: Highlight): ScreenDoc => ({
  id: 'scr1',
  imageId: '',
  headline,
  sub: '',
  highlight,
})

const baseDoc = (fontId: Doc['fontId'], headline: string, highlight?: Highlight): Doc => ({
  version: 1,
  id: 'prj-type',
  name: 'Type harness',
  appName: 'Ledger',
  prompt: '',
  platform: 'ios',
  formatId: format.id,
  layoutId: 'spotlight',
  paletteId: 'midnight',
  customPalette: null,
  gradient: true,
  deviceStyle: 'framed',
  fontId,
  fontWeight: 600,
  screens: [screen(headline, highlight)],
  createdAt: '2026-12-20T00:00:00.000Z',
  updatedAt: '2026-12-20T00:00:00.000Z',
})

/** The last two words of a line: a run that is always in the copy being drawn. */
function lastRun(text: string): string {
  const words = text.replace(/\s+/g, ' ').trim().split(' ')
  return words.slice(-2).join(' ').replace(/[.,;:!?]+$/, '')
}

function Card({
  id,
  doc,
  width,
}: {
  id: string
  doc: Doc
  width: number
}) {
  const h = (width * format.h) / format.w
  return (
    <div id={id} data-card style={{ width, height: h, position: 'relative', overflow: 'hidden', flex: 'none', boxShadow: '0 8px 30px rgba(15,23,42,0.14)' }}>
      <div style={{ transform: `scale(${width / format.w})`, transformOrigin: 'top left' }}>
        <ScreenCanvas doc={doc} screen={doc.screens[0]} format={format} index={0} total={5} />
      </div>
    </div>
  )
}

export function TypePage() {
  const [fontId, setFontId] = useState<Doc['fontId']>('bodoni-moda')
  const [weight, setWeight] = useState<number>(500)
  const [style, setStyle] = useState<Highlight['style']>('marker')
  const [tone, setTone] = useState<Highlight['tone']>('accent')
  const [runs, setRuns] = useState<{ tpl: string; layout: string }>({ tpl: '', layout: '' })
  const [report, setReport] = useState<string>('')
  const tplRef = useRef<HTMLDivElement>(null)
  const laid = useRef(false)

  const headline = headlineFor(3)

  const layoutDoc = useMemo(
    () => baseDoc(fontId, headline, runs.layout ? { run: runs.layout, style, tone, ink: false } : undefined),
    [fontId, runs.layout, style, tone],
  )
  const tplDoc = useMemo<Doc>(
    () => ({
      ...baseDoc(fontId, '', runs.tpl ? { run: runs.tpl, style, tone, ink: false } : undefined),
      templateId: 'halo',
    }),
    [fontId, runs.tpl, style, tone],
  )
  const panelDoc = useMemo<Doc>(() => ({ ...layoutDoc, fontWeight: weight }), [layoutDoc, weight])

  // The template's headline comes from the copy engine, so the run is read off
  // the card that was actually drawn rather than guessed.
  useEffect(() => {
    if (laid.current) return
    const t = setTimeout(() => {
      const tplEl = document.querySelector('#card-tpl [data-text="headline"]') as HTMLElement | null
      const layEl = document.querySelector('#card-layout [data-headline]') as HTMLElement | null
      laid.current = true
      setRuns({
        tpl: tplEl ? lastRun(tplEl.textContent || '') : '',
        layout: layEl ? lastRun(layEl.textContent || '') : '',
      })
    }, 900)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>
    w.__type = {
      setFont: (id: Doc['fontId']) => setFontId(id),
      setWeight: (n: number) => setWeight(n),
      setStyle: (s: Highlight['style']) => setStyle(s),
      setTone: (t: Highlight['tone']) => setTone(t),
      setRun: (which: 'tpl' | 'layout', run: string) => setRuns((r) => ({ ...r, [which]: run })),
      state: () => ({ fontId, weight, style, tone, runs }),
      /**
       * Rasterise the template card the way the editor does and count the pixels
       * that carry the highlight colour, so "survives export as flat colour" is a
       * number rather than a claim.
       */
      exportCheck: async () => {
        const node = document.querySelector('#card-tpl [data-screen-canvas]') as HTMLElement | null
        const mark = document.querySelector('#card-tpl [data-highlight]') as HTMLElement | null
        if (!node || !mark) return { error: 'no card or no highlight' }
        const nodeRect = node.getBoundingClientRect()
        const markRect = mark.getBoundingClientRect()
        const scale = format.w / nodeRect.width
        const record = DESCRIPTORS['halo'] as unknown as { roles: { type: string; accent: string; base: string } }
        const ground = { ink: record.roles.type, accent: record.roles.accent, bg: record.roles.base }
        const expected = highlightColor({ run: runs.tpl, style, tone, ink: false }, ground)
        const blob = await rasterise(node, format.w, format.h)
        const bitmap = await createImageBitmap(blob)
        const canvas = document.createElement('canvas')
        canvas.width = bitmap.width
        canvas.height = bitmap.height
        const ctx = canvas.getContext('2d')
        if (!ctx) return { error: 'no 2d context' }
        ctx.drawImage(bitmap, 0, 0)
        const x = Math.round((markRect.left - nodeRect.left) * scale)
        const y = Math.round((markRect.top - nodeRect.top) * scale)
        const w = Math.max(1, Math.round(markRect.width * scale))
        const h = Math.max(1, Math.round(markRect.height * scale))
        const data = ctx.getImageData(x, y, w, h).data
        const want = [parseInt(expected.slice(1, 3), 16), parseInt(expected.slice(3, 5), 16), parseInt(expected.slice(5, 7), 16)]
        let hits = 0
        for (let i = 0; i < data.length; i += 4) {
          if (Math.abs(data[i] - want[0]) < 10 && Math.abs(data[i + 1] - want[1]) < 10 && Math.abs(data[i + 2] - want[2]) < 10) hits++
        }
        const out = {
          expected,
          hits,
          pixels: w * h,
          blobBytes: blob.size,
          size: `${bitmap.width}x${bitmap.height}`,
          dataUrl: canvas.toDataURL('image/png'),
        }
        setReport(`${out.size} PNG, ${(out.blobBytes / 1024).toFixed(0)} KB, ${hits} of ${out.pixels} px in the run carry ${expected}`)
        const img = document.getElementById('export-out') as HTMLImageElement | null
        if (img) img.src = out.dataUrl
        return { ...out, dataUrl: '' }
      },
    }
  }, [fontId, weight, style, tone, runs, tplDoc])

  const face = faceFor(fontId)

  return (
    <div style={{ minHeight: '100vh', background: '#eef1f5', padding: 16, display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'flex-start' }}>
      <div
        id="panel"
        style={{ width: 320, flex: 'none', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '14px 14px 16px' }}
      >
        <TypefacePanel doc={panelDoc} onDoc={(patch) => {
          if (patch.fontId) setFontId(patch.fontId)
          if (patch.fontWeight) setWeight(clampWeight(faceFor(patch.fontId ?? fontId), patch.fontWeight))
        }} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'flex-start' }} ref={tplRef}>
        <div>
          <div style={{ font: '500 11px system-ui, sans-serif', color: '#475569', marginBottom: 6 }}>
            Template card · halo · run “{runs.tpl || '—'}” · {style}
          </div>
          <Card id="card-tpl" doc={tplDoc} width={340} />
        </div>
        <div>
          <div style={{ font: '500 11px system-ui, sans-serif', color: '#475569', marginBottom: 6 }}>
            Layout card · {face.name} {weight} · run “{runs.layout || '—'}” · {style}
          </div>
          <Card id="card-layout" doc={layoutDoc} width={340} />
        </div>
      </div>

      <div style={{ width: '100%', font: '500 11px system-ui, sans-serif', color: '#475569' }} id="report">
        {report || 'export check not run'}
        <img id="export-out" alt="" style={{ display: 'block', marginTop: 6, maxHeight: 64, maxWidth: 64, border: '1px solid #cbd5e1' }} />
      </div>
    </div>
  )
}
