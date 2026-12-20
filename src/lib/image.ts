import type { DeviceClass } from '../types'
import type { ImageMeta, Platform } from '../types'

export const MAX_FILES = 10
export const MIN_FILES = 3
export const MAX_BYTES = 20 * 1024 * 1024
const MAX_EDGE = 2000

const IOS_SIZES: Array<[number, number]> = [
  [1320, 2868],
  [1290, 2796],
  [1284, 2778],
  [1242, 2688],
  [1179, 2556],
  [1170, 2532],
  [1125, 2436],
  [1242, 2208],
  [750, 1334],
  [2064, 2752],
  [2048, 2732],
  [1668, 2388],
  [1620, 2160],
]

const ANDROID_SIZES: Array<[number, number]> = [
  [1080, 1920],
  [1080, 2340],
  [1080, 2400],
  [1440, 2560],
  [1440, 3120],
  [1440, 3200],
  [720, 1280],
  [1600, 2560],
  [2160, 3840],
]

function matches(list: Array<[number, number]>, w: number, h: number): boolean {
  return list.some(([a, b]) => (a === w && b === h) || (a === h && b === w))
}

export function detectPlatform(w: number, h: number): Platform {
  if (matches(IOS_SIZES, w, h)) return 'ios'
  if (matches(ANDROID_SIZES, w, h)) return 'android'
  const ratio = Math.max(w, h) / Math.min(w, h)
  if (ratio >= 1.2 && ratio <= 1.45) return 'tablet'
  return 'unknown'
}

export function platformLabel(w: number, h: number, p: Platform): string {
  const base = p === 'ios' ? 'iPhone' : p === 'android' ? 'Android' : p === 'tablet' ? 'Tablet' : 'Phone'
  return `${base} · ${w}×${h}`
}

export function aggregatePlatform(metas: ImageMeta[]): Platform {
  if (!metas.length) return 'unknown'
  const first = metas[0].platform
  return metas.every((m) => m.platform === first) ? first : 'unknown'
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('decode'))
    img.src = src
  })
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('read'))
    reader.readAsDataURL(file)
  })
}

export class ImageError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImageError'
  }
}

/** Decode, downscale to a sane working size and keep the pixels in the browser. */
export async function ingestFile(file: File): Promise<ImageMeta> {
  if (!/^image\/(png|jpeg|jpg|webp)$/.test(file.type)) {
    throw new ImageError(`${file.name || 'That file'} isn’t a PNG or JPEG.`)
  }
  if (file.size > MAX_BYTES) {
    throw new ImageError(`${file.name} is over 20 MB. Try a smaller export.`)
  }
  const raw = await readAsDataUrl(file)
  let img: HTMLImageElement
  try {
    img = await loadImage(raw)
  } catch {
    throw new ImageError(`Couldn’t open ${file.name}. The file may be incomplete.`)
  }
  const longEdge = Math.max(img.naturalWidth, img.naturalHeight)
  if (!longEdge) throw new ImageError(`Couldn’t read the size of ${file.name}.`)

  const scale = Math.min(1, MAX_EDGE / longEdge)
  // Platform detection uses the file's own pixels, not the working copy.
  const originalW = img.naturalWidth
  const originalH = img.naturalHeight
  let dataUrl = raw
  let w = originalW
  let h = originalH
  if (scale < 1) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new ImageError('Couldn’t prepare the image in this browser.')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    dataUrl = canvas.toDataURL('image/png')
  }

  return {
    id: `img_${Math.random().toString(36).slice(2, 10)}`,
    name: file.name || 'screenshot',
    w: originalW,
    h: originalH,
    platform: detectPlatform(originalW, originalH),
    dataUrl,
  }
}

/** Average the top band of a screenshot, then push it to a usable gradient pair. */
export async function paletteFromImage(dataUrl: string): Promise<{ bg: [string, string]; ink: string; accent: string }> {
  const img = await loadImage(dataUrl)
  const canvas = document.createElement('canvas')
  canvas.width = 48
  canvas.height = 48
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no ctx')
  ctx.drawImage(img, 0, 0, 48, 48)
  const { data } = ctx.getImageData(0, 0, 48, 12)

  let r = 0
  let g = 0
  let b = 0
  let n = 0
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
    n += 1
  }
  r = Math.round(r / n)
  g = Math.round(g / n)
  b = Math.round(b / n)

  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  const light = luminance > 0.55
  const hex = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  const shade = (k: number) => `#${hex(r * k)}${hex(g * k)}${hex(b * k)}`
  return {
    bg: light ? [shade(1.02), shade(0.9)] : [shade(0.34), shade(0.94)],
    ink: light ? '#0F172A' : '#FFFFFF',
    accent: light ? '#2563EB' : '#93C5FD',
  }
}


/** Phone, tablet or desktop, from the shape of the uploads. */
export function detectDeviceClass(images: Array<{ w: number; h: number }>): DeviceClass {
  if (!images.length) return 'phone'
  const ratios = images.map((i) => i.h / i.w).sort((a, b) => a - b)
  const median = ratios[Math.floor(ratios.length / 2)]
  if (median >= 1.55) return 'phone'
  if (median >= 1.12) return 'tablet'
  return 'desktop'
}
