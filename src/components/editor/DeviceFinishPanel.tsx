import { useId, useLayoutEffect, useRef, useState } from 'react'
import { FINISHES, finishFor, finishSwatchCss, type FinishId } from '../../data/frame-finishes'
import { ANGLE_LIMIT, clampAngle, pitchForAngle } from '../../lib/device-tilt'
import type { Frame } from '../../data/frames'
import { Device } from '../canvas/Device'

/**
 * The device as an object: its metal, and the angle it is photographed at.
 *
 * Every control here writes the project, so the canvas and the export both
 * follow. The one thing that does not write is the hold-to-see preview: it
 * paints the device at the far end of the range so the user can judge the tilt
 * before choosing one, and it can never reach the export because it is local
 * state on this panel.
 */
export function DeviceFinishPanel({
  frame,
  finish,
  angle,
  pitch,
  tone,
  src,
  screen,
  onFinish,
  onAngle,
  onPitch,
}: {
  frame: Frame
  finish: FinishId
  angle: number
  pitch?: number
  tone: 'light' | 'dark'
  src?: string
  screen?: React.ReactNode
  onFinish: (finish: FinishId) => void
  onAngle: (deg: number) => void
  onPitch?: (deg: number) => void
}) {
  const id = useId()
  const [held, setHeld] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const [stageW, setStageW] = useState(0)
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const w = el.clientWidth
    setStageW((prev) => (prev === w ? prev : w))
  })
  const metal = finishFor(finish)
  const value = clampAngle(angle)
  const ratio = frame.vb.h / frame.vb.w
  const stageH = 232
  const width = Math.min(112, (stageH - 24) / ratio)
  const shownAngle = held ? -ANGLE_LIMIT : value
  const shownPitch = held ? pitchForAngle(-ANGLE_LIMIT) : (pitch ?? pitchForAngle(value))

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[11.5px] text-[#475569]">Metal</span>
        <span className="text-[10.5px] text-[#94a3b8]">{metal.label}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {FINISHES.map((option) => {
          const selected = option.id === finish
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onFinish(option.id)}
              className={`group flex flex-col items-center gap-1 rounded-lg border px-1 py-1.5 transition-colors ${
                selected ? 'border-[#2563eb] bg-[#eff6ff]' : 'border-[#e2e8f0] bg-white hover:border-[#cbd5e1]'
              }`}
            >
              <span
                aria-hidden
                className="h-7 w-7 rounded-full ring-1 ring-inset ring-black/15"
                style={{ backgroundImage: finishSwatchCss(option.id) }}
              />
              <span className={`text-[9.5px] leading-tight ${selected ? 'text-[#1e3a8a]' : 'text-[#64748b]'}`}>
                {option.label.split(' ')[0]}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3.5 flex items-baseline justify-between">
        <label htmlFor={`${id}-angle`} className="text-[11.5px] text-[#475569]">
          Angle
        </label>
        <div className="flex items-center gap-1.5">
          <span className="tabular-nums text-[10.5px] text-[#94a3b8]">{value === 0 ? 'dead on' : `${value > 0 ? '+' : ''}${value}°`}</span>
          {value !== 0 ? (
            <button
              type="button"
              onClick={() => {
                onAngle(0)
                onPitch?.(0)
              }}
              className="rounded-md bg-[#eff6ff] px-1.5 py-0.5 text-[10px] font-medium text-[#1e3a8a] hover:bg-[#dbeafe]"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>
      <input
        id={`${id}-angle`}
        type="range"
        min={-ANGLE_LIMIT}
        max={ANGLE_LIMIT}
        step={0.5}
        value={value}
        onChange={(event) => {
          const next = Number(event.target.value)
          onAngle(next)
          onPitch?.(pitchForAngle(next))
        }}
        aria-label="Device angle"
        className="mt-1.5 w-full accent-[#2563eb]"
      />
      <div className="flex justify-between text-[9.5px] text-[#94a3b8]">
        <span>−{ANGLE_LIMIT}°</span>
        <span>0°</span>
        <span>+{ANGLE_LIMIT}°</span>
      </div>

      <div
        ref={stage}
        className="relative mt-2 overflow-hidden rounded-xl border border-[#e2e8f0]"
        style={{
          height: stageH,
          background: tone === 'dark' ? 'radial-gradient(120% 80% at 50% 0%, #1e2430 0%, #0b0f16 100%)' : 'radial-gradient(120% 80% at 50% 0%, #ffffff 0%, #eef2f7 100%)',
        }}
      >
        {stageW > 0 ? (
          <Device
            src={src}
            screen={screen}
            frame={frame}
            mode="framed"
            aspect={2.15}
            width={width}
            left={(stageW - width) / 2}
            top={(stageH - width * ratio) / 2}
            tone={tone}
            shadow="strong"
            finish={finish}
            angle={shownAngle}
            pitch={shownPitch}
            card={{ w: stageW, h: stageH }}
          />
        ) : null}
      </div>

      <button
        type="button"
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') setHeld(true)
        }}
        onKeyUp={() => setHeld(false)}
        className="mt-2 w-full rounded-md border border-[#e2e8f0] bg-white px-2 py-1.5 text-[10.5px] font-medium text-[#475569] hover:border-[#cbd5e1] hover:text-[#1e293b]"
      >
        {held ? 'At −' + ANGLE_LIMIT + '°' : 'Hold to see the full tilt'}
      </button>
      <p className="mt-1.5 text-[10.5px] leading-[1.45] text-[#64748b]">
        The metal is the frame's own, so the screen is untouched. The angle is exported as set; dead on is what the stores expect.
      </p>
      <span className="sr-only" aria-live="polite">
        {metal.label}, {value === 0 ? 'dead on' : `${value} degrees`}
      </span>
    </div>
  )
}
