/**
 * Device presentation angle.
 *
 * The device is a plane in the card, so the angle is a real 3D rotation with a
 * camera distance, not a skew. The transform goes on the wrapper that holds both
 * the frame and the screenshot, so the screenshot is drawn with the same matrix
 * as the frame and sits in the glass instead of on top of it. A skew would shear
 * the type inside the screenshot; this cannot.
 *
 * The range is deliberately small: enough to read as an object photographed at
 * an angle, not enough to narrow the screen or distort the screenshot inside it.
 * A turned plane projects slightly larger on its near edge, so the angle is
 * damped, never the device scaled, until the projection fits the card: the
 * device keeps its size and simply turns a little less in a card that has no
 * room for the full range.
 */

/** Degrees of yaw either side. Past this the screen reads as squeezed, not turned. */
export const ANGLE_LIMIT = 14

/** Degrees of pitch either side. */
export const PITCH_LIMIT = 10

/**
 * A little pitch follows the yaw, the way a photographed object tips as it
 * turns: the top of the device falls away from the camera by this fraction of
 * the turn, whichever way it is turned. Without it a pure yaw reads as a flat
 * card being swivelled rather than an object photographed.
 */
export const PITCH_RATIO = 0.34

const rad = Math.PI / 180

export function clampAngle(deg: number): number {
  if (!Number.isFinite(deg)) return 0
  return Math.max(-ANGLE_LIMIT, Math.min(ANGLE_LIMIT, deg))
}

export function clampPitch(deg: number): number {
  if (!Number.isFinite(deg)) return 0
  return Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, deg))
}

/** The pitch that pairs with a yaw when the project has not set one. */
export function pitchForAngle(angle: number): number {
  return clampPitch(Math.abs(clampAngle(angle)) * PITCH_RATIO)
}

export interface TiltInput {
  /** Card pixels: the device's own box, as it is laid out. */
  width: number
  height: number
  left: number
  top: number
  /** The card the device sits on. Without it the tilt fits the untilted box. */
  card?: { w: number; h: number }
}

export interface TiltResult {
  /** `undefined` when the device is dead-on: no transform to pay for. */
  transform?: string
  /** The yaw actually drawn, after damping. */
  yaw: number
  /** The pitch actually drawn, after damping. */
  pitch: number
}

interface Extents {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

/**
 * Project the four corners of the device box through the same matrix the CSS
 * transform builds: roll, then yaw, then pitch, then the perspective divide.
 */
function project(width: number, height: number, yaw: number, pitch: number, roll: number): Extents {
  const perspective = Math.max(1200, width * 2.6)
  const cy = Math.cos(yaw * rad)
  const sy = Math.sin(yaw * rad)
  const cx = Math.cos(pitch * rad)
  const sx = Math.sin(pitch * rad)
  const cr = Math.cos(roll * rad)
  const sr = Math.sin(roll * rad)
  const hw = width / 2
  const hh = height / 2

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (const [px, py] of [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ] as Array<[number, number]>) {
    // roll, in the card's own plane
    const x1 = px * cr - py * sr
    const y1 = px * sr + py * cr
    // yaw, about the vertical axis
    const x2 = x1 * cy
    const z2 = -x1 * sy
    // pitch, about the horizontal axis
    const y3 = y1 * cx - z2 * sx
    const z3 = y1 * sx + z2 * cx
    const k = perspective / (perspective - z3)
    const x = x2 * k
    const y = y3 * k
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  return { minX, maxX, minY, maxY }
}

interface Room {
  left: number
  right: number
  top: number
  bottom: number
}

function fits(extents: Extents, room: Room): boolean {
  return (
    -extents.minX <= room.left + 0.5 &&
    extents.maxX <= room.right + 0.5 &&
    -extents.minY <= room.top + 0.5 &&
    extents.maxY <= room.bottom + 0.5
  )
}

export function deviceTilt(input: TiltInput, yaw: number, pitch: number, roll = 0): TiltResult {
  const angle = clampAngle(yaw)
  const tilt = clampPitch(pitch)
  if (angle === 0 && tilt === 0 && roll === 0) return { yaw: 0, pitch: 0 }

  const { width, height, left, top, card } = input
  const halfW = width / 2
  const halfH = height / 2

  // How much room each side has. A side the device already bleeds past is not a
  // constraint: that bleed is the composition, and the angle must not add to it.
  let room: Room
  if (card) {
    const cx = left + halfW
    const cy = top + halfH
    const toLeft = cx
    const toRight = card.w - cx
    const toTop = cy
    const toBottom = card.h - cy
    room = {
      left: halfW <= toLeft + 0.5 ? toLeft : Infinity,
      right: halfW <= toRight + 0.5 ? toRight : Infinity,
      top: halfH <= toTop + 0.5 ? toTop : Infinity,
      bottom: halfH <= toBottom + 0.5 ? toBottom : Infinity,
    }
  } else {
    // No card to measure against: the untilted box is the promise.
    room = { left: halfW, right: halfW, top: halfH, bottom: halfH }
  }

  let damp = 1
  if (!fits(project(width, height, angle, tilt, roll), room)) {
    let lo = 0
    let hi = 1
    for (let i = 0; i < 22; i += 1) {
      const mid = (lo + hi) / 2
      if (fits(project(width, height, angle * mid, tilt * mid, roll), room)) lo = mid
      else hi = mid
    }
    damp = lo
  }

  const drawnYaw = angle * damp
  const drawnPitch = tilt * damp
  const perspective = Math.max(1200, width * 2.6)
  const parts = [`perspective(${perspective.toFixed(1)}px)`]
  if (drawnPitch !== 0) parts.push(`rotateX(${drawnPitch.toFixed(2)}deg)`)
  if (drawnYaw !== 0) parts.push(`rotateY(${drawnYaw.toFixed(2)}deg)`)
  if (roll !== 0) parts.push(`rotate(${roll.toFixed(2)}deg)`)
  return { transform: parts.join(' '), yaw: Number(drawnYaw.toFixed(2)), pitch: Number(drawnPitch.toFixed(2)) }
}
