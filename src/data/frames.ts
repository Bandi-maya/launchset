import overlay69 from '../assets/frames/iphone-6-9-overlay.svg?raw'
import overlay65 from '../assets/frames/iphone-6-5-overlay.svg?raw'
import overlay55 from '../assets/frames/iphone-5-5-overlay.svg?raw'
import overlayPad from '../assets/frames/ipad-13-overlay.svg?raw'
import overlayAndroid from '../assets/frames/android-phone-overlay.svg?raw'
import overlayAndroidTablet from '../assets/frames/android-tablet-overlay.svg?raw'
import { DEFAULT_FINISH, recolourOverlay, type FinishId } from './frame-finishes'
import type { FormatId } from '../types'

export type FrameId = 'iphone-6-9' | 'iphone-6-5' | 'iphone-5-5' | 'ipad-13' | 'android-phone' | 'android-tablet'

export interface Frame {
  id: FrameId
  label: string
  vb: { w: number; h: number }
  screen: { x: number; y: number; w: number; h: number }
  radius: number
  /** The default finish, as the frame was drawn. */
  overlayUrl: string
  /** The SVG source, so a finish can re-colour the metal and nothing else. */
  overlayRaw: string
}

const svgUrl = (source: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`

/**
 * Hand-authored frames. One user unit is one pixel of the store format, so the
 * screen rect is the format itself and the body is the bezel around it.
 */
export const FRAMES: Record<FrameId, Frame> = {
  'iphone-6-9': {
    id: 'iphone-6-9',
    label: 'iPhone 6.9"',
    vb: { w: 1508, h: 3056 },
    screen: { x: 94, y: 94, w: 1320, h: 2868 },
    radius: 165,
    overlayUrl: svgUrl(overlay69),
    overlayRaw: overlay69,
  },
  'iphone-6-5': {
    id: 'iphone-6-5',
    label: 'iPhone 6.5"',
    vb: { w: 1436, h: 2882 },
    screen: { x: 97, y: 97, w: 1242, h: 2688 },
    radius: 120,
    overlayUrl: svgUrl(overlay65),
    overlayRaw: overlay65,
  },
  'iphone-5-5': {
    id: 'iphone-5-5',
    label: 'iPhone 5.5"',
    vb: { w: 1520, h: 2976 },
    screen: { x: 139, y: 415, w: 1242, h: 2208 },
    radius: 0,
    overlayUrl: svgUrl(overlay55),
    overlayRaw: overlay55,
  },
  'ipad-13': {
    id: 'ipad-13',
    label: 'iPad 13"',
    vb: { w: 2362, h: 3050 },
    screen: { x: 149, y: 149, w: 2064, h: 2752 },
    radius: 111,
    overlayUrl: svgUrl(overlayPad),
    overlayRaw: overlayPad,
  },
  'android-phone': {
    id: 'android-phone',
    label: 'Android phone',
    vb: { w: 1226, h: 2074 },
    screen: { x: 73, y: 75, w: 1080, h: 1920 },
    radius: 59,
    overlayUrl: svgUrl(overlayAndroid),
    overlayRaw: overlayAndroid,
  },
  'android-tablet': {
    id: 'android-tablet',
    label: 'Android tablet',
    vb: { w: 1846, h: 2842 },
    screen: { x: 123, y: 131, w: 1600, h: 2560 },
    radius: 48,
    overlayUrl: svgUrl(overlayAndroidTablet),
    overlayRaw: overlayAndroidTablet,
  },
}

const BY_FORMAT: Record<FormatId, FrameId> = {
  'ios-69': 'iphone-6-9',
  'ios-63': 'iphone-6-9',
  'ios-65': 'iphone-6-5',
  'ios-61': 'iphone-6-5',
  'ios-55': 'iphone-5-5',
  'ipad-13': 'ipad-13',
  'ipad-129': 'ipad-13',
  'ipad-11': 'ipad-13',
  'ipad-105': 'ipad-13',
  'android-phone': 'android-phone',
  'android-7': 'android-tablet',
  'android-10': 'android-tablet',
  'android-feature': 'android-phone',
}

const overlayCache = new Map<string, string>()

/**
 * The frame's SVG for one finish. The default finish returns the drawn bytes
 * untouched, so a project that never picks a metal renders exactly as before.
 */
export function frameOverlay(frame: Frame, finish: FinishId = DEFAULT_FINISH): string {
  const key = `${frame.id}:${finish}`
  const cached = overlayCache.get(key)
  if (cached) return cached
  const url = finish === DEFAULT_FINISH ? frame.overlayUrl : svgUrl(recolourOverlay(frame.overlayRaw, finish))
  overlayCache.set(key, url)
  return url
}

export function frameForFormat(id: FormatId): Frame {
  const frameId = BY_FORMAT[id]
  if (frameId && FRAMES[frameId]) return FRAMES[frameId]
  // Social and ad formats have no frame of their own; the phone reads best.
  return FRAMES['android-phone']
}

/** Outer height per unit of outer width: the bezel's own ratio, or the screenshot's when bare. */
export function deviceRatio(frame: Frame, mode: 'framed' | 'bare', aspect: number): number {
  return mode === 'bare' ? aspect : frame.vb.h / frame.vb.w
}
