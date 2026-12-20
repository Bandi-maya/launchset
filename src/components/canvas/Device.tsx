import type { CSSProperties } from 'react'
import type { Frame } from '../../data/frames'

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
}

/**
 * The frame SVG carries the body, buttons, glass and its own drop shadow; the
 * screenshot is placed behind it at the frame's screen rect and clipped to the
 * screen's corner radius.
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
}: DeviceProps) {
  const outerH = mode === 'bare' ? width * aspect : (width * frame.vb.h) / frame.vb.w
  const k = width / frame.vb.w

  const outer: CSSProperties = {
    position: 'absolute',
    left,
    top,
    width,
    height: outerH,
    transform: rotate ? `rotate(${rotate}deg)` : undefined,
    zIndex,
  }

  if (mode === 'bare') {
    return (
      <div style={outer} data-device="bare">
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
    <div style={outer} data-device={frame.id}>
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
        src={frame.overlayUrl}
        alt=""
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
      />
    </div>
  )
}
