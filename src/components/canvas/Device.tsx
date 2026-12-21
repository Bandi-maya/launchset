import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { frameOverlay, type Frame } from '../../data/frames'
import { DEFAULT_FINISH, finishFor, isFinishId, type FinishId } from '../../data/frame-finishes'
import { clampAngle, clampPitch, deviceTilt, pitchForAngle } from '../../lib/device-tilt'
import { useOptionalStore } from '../../state/store'

interface DeviceProps {
  src?: string
  /** Drawn content for previews that have no screenshot, in place of the image. */
  screen?: React.ReactNode
  frame: Frame
  mode: 'framed' | 'bare'
  aspect: number
  width: number
  left: number
  top: number
  rotate?: number
  tone: 'light' | 'dark'
  shadow?: 'strong' | 'soft' | 'none'
  zIndex?: number
  screenBorder?: string
  /** Metal finish for the frame. Absent follows the project. */
  finish?: FinishId
  /** Presentation angle in degrees, yaw. Absent follows the project. */
  angle?: number
  /** Pitch in degrees. Absent derives it from the angle. */
  pitch?: number
  /** The card the device sits on, so the angle can be kept inside it. */
  card?: { w: number; h: number }
}

/**
 * The frame SVG carries the body, buttons, glass and its own drop shadow; the
 * screenshot is placed behind it at the frame's screen rect and clipped to the
 * screen's corner radius.
 *
 * The finish re-colours the frame's own metal gradients in its SVG, so the
 * screen is untouched: the body is masked out of the screen rect before any
 * colour is applied. The angle is one 3D transform on the wrapper that holds
 * both the screenshot and the frame, so the screenshot turns with the glass
 * rather than floating above it, and a bare screenshot is never turned at all.
 */
export function Device({
  src,
  screen,
  frame,
  mode,
  aspect,
  width,
  left,
  top,
  rotate = 0,
  tone,
  shadow = 'strong',
  zIndex = 1,
  screenBorder,
  finish,
  angle,
  pitch,
  card,
}: DeviceProps) {
  const store = useOptionalStore()
  const doc = store?.doc
  const metal = isFinishId(finish) ? finish : isFinishId(doc?.deviceFinish) ? (doc!.deviceFinish as FinishId) : DEFAULT_FINISH
  const yaw = clampAngle(angle ?? doc?.deviceAngle ?? 0)
  const tilt = clampPitch(pitch ?? doc?.devicePitch ?? pitchForAngle(yaw))

  const outerH = mode === 'bare' ? width * aspect : (width * frame.vb.h) / frame.vb.w
  const k = width / frame.vb.w

  // The card is the nearest positioned ancestor. Measuring it here means a card
  // that has not been wired through yet still clamps the angle: no caller has to
  // know the device is turned.
  const box = useRef<HTMLDivElement>(null)
  const [measured, setMeasured] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    if (card || mode === 'bare') return
    const parent = box.current?.offsetParent as HTMLElement | null
    if (!parent) return
    const w = parent.clientWidth
    const h = parent.clientHeight
    if (!w || !h) return
    setMeasured((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }))
  })

  // A bare screenshot is not a device: it is the user's own picture of one, so
  // it is placed exactly as drawn and only ever rolled in the card's plane.
  const presentation =
    mode === 'bare'
      ? { transform: rotate ? `rotate(${rotate}deg)` : undefined, yaw: 0, pitch: 0 }
      : deviceTilt({ width, height: outerH, left, top, card: card ?? measured ?? undefined }, yaw, tilt, rotate)

  const outer: CSSProperties = {
    position: 'absolute',
    left,
    top,
    width,
    height: outerH,
    transform: presentation.transform,
    transformOrigin: '50% 50%',
    zIndex,
  }

  if (mode === 'bare') {
    return (
      <div style={outer} data-device="bare" data-finish={metal}>
        {src ? (
        <img
          src={src}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            borderRadius: (width * frame.radius) / frame.screen.w,
            boxShadow:
              shadow === 'none'
                ? `inset 0 0 0 1px ${screenBorder ?? 'rgba(0,0,0,0.10)'}`
                : `0 ${width * 0.03}px ${width * 0.09}px rgba(0,0,0,${tone === 'dark' ? 0.45 : 0.2})`,
          }}
        />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              borderRadius: (width * frame.radius) / frame.screen.w,
              boxShadow: `0 ${width * 0.03}px ${width * 0.09}px rgba(0,0,0,${tone === 'dark' ? 0.45 : 0.2})`,
            }}
          >
            {screen}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      ref={box}
      style={outer}
      data-device={frame.id}
      data-finish={finishFor(metal).id}
      data-angle={presentation.yaw}
      data-angle-requested={yaw}
    >
      {src ? (
      <img
        src={src}
        alt=""
        style={{
          position: 'absolute',
          left: frame.screen.x * k,
          top: frame.screen.y * k,
          width: frame.screen.w * k,
          height: frame.screen.h * k,
          borderRadius: frame.radius * k,
          objectFit: 'cover',
          display: 'block',
          background: tone === 'dark' ? '#0b0b0e' : '#ffffff',
        }}
      />
      ) : (
        <div
          style={{
            position: 'absolute',
            left: frame.screen.x * k,
            top: frame.screen.y * k,
            width: frame.screen.w * k,
            height: frame.screen.h * k,
            borderRadius: frame.radius * k,
            overflow: 'hidden',
            background: tone === 'dark' ? '#0b0b0e' : '#ffffff',
          }}
        >
          {screen}
        </div>
      )}
      <img
        src={frameOverlay(frame, metal)}
        alt=""
        data-frame-overlay={frame.id}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
      />
    </div>
  )
}
