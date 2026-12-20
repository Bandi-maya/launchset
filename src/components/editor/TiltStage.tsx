import { useCallback, useEffect, useRef, useState } from 'react'

export interface TiltRotation {
  /** Pitch in degrees. Positive tips the top of the card away from the viewer. */
  x: number
  /** Yaw in degrees. Positive turns the left edge towards the viewer. */
  y: number
}

/**
 * The furthest the card turns. Past this the type starts to shear and the card
 * stops reading as a store screenshot, which is the whole point of the view.
 */
export const TILT_LIMITS = { x: 14, y: 22 } as const

export const STRAIGHT: TiltRotation = { x: 0, y: 0 }

export function isStraight(r: TiltRotation): boolean {
  return Math.abs(r.x) < 0.5 && Math.abs(r.y) < 0.5
}

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v))

/** Cut edge of the card, per ground tone. The card itself paints the front. */
const EDGE = {
  light: { top: '#e9edf3', side: '#c6cdd8', bottom: '#96a0af', back: '#8b95a5' },
  dark: { top: '#39404d', side: '#20252e', bottom: '#090b10', back: '#06080c' },
} as const

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

/**
 * The card the editor is showing, seen as an object: the same node at the same
 * size, turned in a real perspective and given a cut edge, a ground shadow and a
 * sheen. No engine, no image of the card - four CSS planes around the live node.
 *
 * Drag turns it on two axes, double-click or Escape straightens it. At rest the
 * extra planes are edge-on and the sheen is zero, so straight-on is the flat view.
 */
export function TiltStage({
  width,
  height,
  radius = 6,
  tone,
  rotation,
  onRotation,
  children,
}: {
  width: number
  height: number
  radius?: number
  tone: 'light' | 'dark'
  rotation: TiltRotation
  onRotation: (next: TiltRotation) => void
  children: React.ReactNode
}) {
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ id: number; x: number; y: number; rx: number; ry: number } | null>(null)
  const reduced = usePrefersReducedMotion()

  const thickness = Math.max(8, Math.min(18, width * 0.036))
  // Short enough that the near edge clearly gains on the far one, long enough
  // that the card does not look drawn in a fisheye.
  const perspective = Math.max(700, Math.round(width * 2.6))
  const edge = EDGE[tone]

  const { x, y } = rotation
  // How far into the turn we are, 0 at rest and 1 at the limit on either axis.
  const turn = Math.min(1, (Math.abs(x) / TILT_LIMITS.x + Math.abs(y) / TILT_LIMITS.y) / 2)

  const reset = useCallback(() => onRotation(STRAIGHT), [onRotation])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') reset()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reset])

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, rx: x, ry: y }
    setDragging(true)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    if (!start || start.id !== event.pointerId) return
    // One card width of travel is a full turn, so a phone-sized card and a
    // desktop-sized one feel the same under the finger.
    const perPixel = TILT_LIMITS.y / Math.max(240, width)
    onRotation({
      x: clamp(start.rx + (event.clientY - start.y) * perPixel, TILT_LIMITS.x),
      y: clamp(start.ry - (event.clientX - start.x) * perPixel, TILT_LIMITS.y),
    })
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 3
    if (event.key === 'ArrowLeft') onRotation({ x, y: clamp(y + step, TILT_LIMITS.y) })
    else if (event.key === 'ArrowRight') onRotation({ x, y: clamp(y - step, TILT_LIMITS.y) })
    else if (event.key === 'ArrowUp') onRotation({ x: clamp(x - step, TILT_LIMITS.x), y })
    else if (event.key === 'ArrowDown') onRotation({ x: clamp(x + step, TILT_LIMITS.x), y })
    else if (event.key === 'Home' || event.key === '0') reset()
    else return
    // The editor turns the arrow keys into screen changes; while the card has
    // focus they turn the card instead.
    event.preventDefault()
    event.stopPropagation()
  }

  const ease = dragging || reduced ? 'none' : 'transform 220ms cubic-bezier(.22,.61,.36,1)'

  return (
    <div
      data-tilt-stage
      role="group"
      aria-label="Tilt preview. Drag to turn the card. Double-click or press Escape to straighten it."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
      onDragStart={(event) => event.preventDefault()}
      style={{
        position: 'relative',
        width,
        height,
        flex: 'none',
        touchAction: 'none',
        userSelect: 'none',
        cursor: dragging ? 'grabbing' : 'grab',
        outline: 'none',
      }}
    >
      {/* Cast shadow. A drop-shadow on the perspective box shadows the card's
          own projected silhouette, so it stays under the card at every angle and
          no plane of the box has to be guessed at. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          filter: `drop-shadow(0 ${10 + Math.abs(x) * 0.9}px ${20 + turn * 12}px rgba(15, 23, 42, ${0.26 + turn * 0.12}))`,
          pointerEvents: 'none',
        }}
      >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          perspective,
          perspectiveOrigin: '50% 47%',
          pointerEvents: 'none',
        }}
      >
        <div
          data-tilt-scene
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${x}deg) rotateY(${y}deg)`,
            transition: ease,
            willChange: 'transform',
          }}
        >
          {/* The four cut edges of the card. Each is a plane standing on one
              side, built so its front faces outwards; the ones turning away are
              culled, so the card reads solid from any angle in range. */}
          <div
            style={{
              position: 'absolute',
              left: -thickness,
              top: radius * 0.6,
              width: thickness,
              height: height - radius * 1.2,
              transformOrigin: 'right center',
              transform: 'rotateY(-90deg)',
              background: `linear-gradient(180deg, ${edge.top}, ${edge.side} 45%, ${edge.bottom})`,
              backfaceVisibility: 'hidden',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: width,
              top: radius * 0.6,
              width: thickness,
              height: height - radius * 1.2,
              transformOrigin: 'left center',
              transform: 'rotateY(90deg)',
              background: `linear-gradient(180deg, ${edge.top}, ${edge.side} 45%, ${edge.bottom})`,
              backfaceVisibility: 'hidden',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: radius * 0.6,
              top: -thickness,
              width: width - radius * 1.2,
              height: thickness,
              transformOrigin: 'center bottom',
              transform: 'rotateX(90deg)',
              background: `linear-gradient(90deg, ${edge.side}, ${edge.top} 45%, ${edge.side})`,
              backfaceVisibility: 'hidden',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: radius * 0.6,
              top: height,
              width: width - radius * 1.2,
              height: thickness,
              transformOrigin: 'center top',
              transform: 'rotateX(-90deg)',
              background: `linear-gradient(90deg, ${edge.bottom}, ${edge.side} 50%, ${edge.bottom})`,
              backfaceVisibility: 'hidden',
            }}
          />
          {/* The back of the card, seen only through the open corners. */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: radius,
              background: edge.back,
              transform: `translateZ(-${thickness}px)`,
              backfaceVisibility: 'hidden',
            }}
          />

          {/* The card itself: the live node the editor is showing. */}
          <div
            data-tilt-face
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: radius,
              overflow: 'hidden',
              background: tone === 'dark' ? '#0b0b0e' : '#ffffff',
              transform: 'translateZ(0.2px)',
              boxShadow: `inset 0 1px 0 rgba(255,255,255,${0.06 + turn * 0.06}), inset 0 0 ${Math.round(
                48 * turn,
              )}px rgba(15,23,42,${0.06 * turn})`,
            }}
          >
            {children}
          </div>

          {/* Light on the surface: only present while the card is turned. */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: radius,
              pointerEvents: 'none',
              transform: 'translateZ(0.6px)',
              opacity: 0.15 * turn,
              background: `linear-gradient(${110 - y * 2.2}deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.65) 100%)`,
            }}
          />
        </div>
        </div>
      </div>
    </div>
  )
}
