import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { Doc, LayoutId } from '../types'
import { StoreProvider, useStore } from '../state/store'
import { ScreenCanvas } from '../components/canvas/ScreenCanvas'
import { DeviceFinishPanel } from '../components/editor/DeviceFinishPanel'
import { Device } from '../components/canvas/Device'
import { FORMAT_BY_ID } from '../data/formats'
import { frameForFormat } from '../data/frames'
import { isFinishId, type FinishId } from '../data/frame-finishes'
import { newDoc } from '../lib/project'
import { rasterise } from '../lib/export'
import '../index.css'

/**
 * The check page for device finishes and the presentation angle. It draws the
 * real card through the real renderer at the format's true pixel size, so the
 * screenshot this page produces is the card a user would export.
 *
 *   /device-check.html?finish=silver&angle=-12&layout=spotlight
 *   /device-check.html?...&mode=export   (runs the PNG export and shows the file)
 *   /device-check.html?...&mode=panel    (the control, as the Inspector mounts it)
 */

const params = new URLSearchParams(window.location.search)
const finishParam = params.get('finish')
const finish: FinishId = isFinishId(finishParam) ? finishParam : 'graphite'
const angle = Number(params.get('angle') ?? 0) || 0
const pitchRaw = params.get('pitch')
const pitch = pitchRaw === null ? undefined : Number(pitchRaw)
const layout = (params.get('layout') ?? 'spotlight') as LayoutId
const formatId = params.get('format') ?? 'ios-69'
const mode = params.get('mode') ?? 'card'
const tone = params.get('tone') === 'light' ? 'light' : 'dark'

function docFor(): Doc {
  const base = newDoc({ appName: 'Halo', prompt: 'a calm sleep app', platform: 'ios', images: [] })
  return {
    ...base,
    formatId,
    layoutId: layout,
    paletteId: 'midnight',
    deviceStyle: 'framed',
    deviceFinish: finish,
    deviceAngle: angle,
    ...(pitch === undefined ? {} : { devicePitch: pitch }),
    screens: [
      {
        id: 'scr_check',
        imageId: '',
        headline: 'Sleep deeper, wake lighter',
        sub: 'Wind down in four minutes',
      },
    ],
  }
}

function Card() {
  const store = useStore()
  const [ready, setReady] = useState(false)
  const [exported, setExported] = useState<string | null>(null)
  const node = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    void store.start(docFor(), {}).then(() => setReady(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const doc = store.doc
  const format = FORMAT_BY_ID[formatId]
  const screen = doc?.screens[0]

  useEffect(() => {
    if ((mode !== 'export' && mode !== 'export-inplace') || !ready || !doc || !screen || !node.current) return
    let alive = true
    const run = async () => {
      await document.fonts.ready
      await new Promise<void>((r) => setTimeout(r, Number(params.get('settle') ?? 1200)))
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
      const target = (node.current as HTMLElement).querySelector<HTMLElement>('[data-screen-canvas]') ?? (node.current as HTMLElement)
      const blob = await rasterise(target, format.w, format.h)
      if (!alive) return
      setExported(URL.createObjectURL(blob))
    }
    void run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, mode])

  if (!ready || !doc || !screen) return <div id="loading" style={{ width: 10, height: 10 }} />

  if (mode === 'device') {
    const w = Number(params.get('w') ?? 640)
    const stageW = Number(params.get('stagew') ?? 1100)
    const stageH = Number(params.get('stageh') ?? 1500)
    const frame = frameForFormat(format.id)
    const h = (w * frame.vb.h) / frame.vb.w
    return (
      <div id="shot" style={{ width: stageW, height: stageH, position: 'relative', background: '#6b7280', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: (stageW - w) / 2, top: (stageH - h) / 2, width: w, height: h }}>
          <Device
            screen={<div style={{ width: '100%', height: '100%', background: 'linear-gradient(160deg,#1b2432,#0b0f16)' }} />}
            frame={frame}
            mode="framed"
            aspect={2.15}
            width={w}
            left={0}
            top={0}
            tone="dark"
            shadow="strong"
            finish={finish}
            angle={angle}
            pitch={pitch}
            card={{ w: stageW, h: stageH }}
          />
        </div>
      </div>
    )
  }

  if (mode === 'panel') {
    return (
      <div id="shot" style={{ width: 320, padding: 16, background: '#ffffff', fontFamily: 'Geist, system-ui, sans-serif' }}>
        <DeviceFinishPanel
          frame={frameForFormat(format.id)}
          finish={finish}
          angle={angle}
          pitch={pitch}
          tone={tone}
          onFinish={() => undefined}
          onAngle={() => undefined}
          onPitch={() => undefined}
        />
      </div>
    )
  }

  if (mode === 'export-inplace') {
    return (
      <div>
        <div id="shot" ref={node} style={{ width: format.w, height: format.h }}>
          <ScreenCanvas doc={doc} screen={screen} format={format} index={0} total={1} />
        </div>
        {exported ? <img id="exported" src={exported} alt="" width={format.w} height={format.h} /> : <div id="loading" />}
      </div>
    )
  }

  if (mode === 'export') {
    return exported ? (
      <img
        id="exported"
        src={exported}
        alt=""
        width={format.w}
        height={format.h}
        data-ready="1"
        style={{ display: 'block' }}
      />
    ) : (
      <>
        <div style={{ position: 'fixed', left: -30000, top: 0, width: format.w, height: format.h }} ref={node}>
          <ScreenCanvas doc={doc} screen={screen} format={format} index={0} total={1} />
        </div>
        <div id="loading" style={{ width: 10, height: 10 }} />
      </>
    )
  }

  return (
    <div id="shot" style={{ width: format.w, height: format.h }}>
      <ScreenCanvas ref={node} doc={doc} screen={screen} format={format} index={0} total={1} />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StoreProvider><Card /></StoreProvider>,
)
