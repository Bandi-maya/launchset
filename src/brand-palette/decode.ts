/**
 * Decoding: an image in, RGBA pixels out, at a size the quantiser can chew.
 *
 * The palette never needs the full file. Reading a 1024 px icon down to 256 px
 * keeps every colour the eye can see in the icon and cuts the work by sixteen.
 * `MAX_EDGE` is that ceiling.
 */

import type { Pixels } from './color'

/** Longest edge the palette reads. Above this the icon is area-averaged down. */
export const MAX_EDGE = 256

export type ImageSource = Blob | ImageBitmap | HTMLImageElement | HTMLCanvasElement | ImageData | string

function makeCanvas(width: number, height: number): {
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
  get: () => ImageData
} {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('brand-palette: no 2d context on OffscreenCanvas')
    return { ctx, get: () => ctx.getImageData(0, 0, width, height) }
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('brand-palette: no 2d context on canvas')
  return { ctx, get: () => ctx.getImageData(0, 0, width, height) }
}

/** Draw any source into a buffer at most `maxEdge` on the long side. */
export function rasterise(
  source: CanvasImageSource,
  width: number,
  height: number,
  maxEdge = MAX_EDGE,
): Pixels {
  if (!width || !height) throw new Error('brand-palette: the image has no pixels')
  const scale = Math.min(1, maxEdge / Math.max(width, height))
  const w = Math.max(1, Math.round(width * scale))
  const h = Math.max(1, Math.round(height * scale))
  const { ctx, get } = makeCanvas(w, h)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, w, h)
  const image = get()
  return { data: image.data, width: w, height: h }
}

/**
 * The file's own pixel dimensions, read from its header without decoding it.
 *
 * The worker decision has to be made before any pixel work happens, or the main
 * thread has already paid for the decode. A PNG carries its size in the IHDR
 * chunk at byte 16, a JPEG in its SOF marker; anything else returns null and the
 * caller decodes normally.
 */
export async function imageSizeOf(source: Blob): Promise<{ width: number; height: number } | null> {
  const head = new Uint8Array(await source.slice(0, 64).arrayBuffer())
  const view = new DataView(head.buffer)
  const png = head.length >= 24 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47
  if (png) return { width: view.getUint32(16), height: view.getUint32(20) }
  const jpeg = head.length >= 4 && head[0] === 0xff && head[1] === 0xd8
  if (!jpeg) return null
  // Walk the JPEG markers to the first start-of-frame, which carries the size.
  const bytes = new Uint8Array(await source.slice(0, Math.min(source.size, 256 * 1024)).arrayBuffer())
  let i = 2
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) {
      i++
      continue
    }
    const marker = bytes[i + 1]
    const length = (bytes[i + 2] << 8) | bytes[i + 3]
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
    if (isSof) {
      const height = (bytes[i + 5] << 8) | bytes[i + 6]
      const width = (bytes[i + 7] << 8) | bytes[i + 8]
      return width && height ? { width, height } : null
    }
    if (length < 2) return null
    i += 2 + length
  }
  return null
}

async function bitmapFrom(source: ImageSource): Promise<{ bitmap: ImageBitmap; width: number; height: number }> {
  if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) {
    return { bitmap: source, width: source.width, height: source.height }
  }
  if (typeof source === 'string') {
    const blob = await (await fetch(source)).blob()
    const bitmap = await createImageBitmap(blob)
    return { bitmap, width: bitmap.width, height: bitmap.height }
  }
  if (typeof Blob !== 'undefined' && source instanceof Blob) {
    const bitmap = await createImageBitmap(source)
    return { bitmap, width: bitmap.width, height: bitmap.height }
  }
  if (typeof HTMLImageElement !== 'undefined' && source instanceof HTMLImageElement) {
    return { bitmap: await createImageBitmap(source), width: source.naturalWidth, height: source.naturalHeight }
  }
  if (typeof HTMLCanvasElement !== 'undefined' && source instanceof HTMLCanvasElement) {
    return { bitmap: await createImageBitmap(source), width: source.width, height: source.height }
  }
  const data = source as ImageData
  return { bitmap: await createImageBitmap(data), width: data.width, height: data.height }
}

/**
 * Decode a source into pixels. `natural` reports the file's own size, which is
 * what the worker decision is made on.
 */
export async function decodeToPixels(
  source: ImageSource,
  maxEdge = MAX_EDGE,
): Promise<{ pixels: Pixels; natural: { width: number; height: number }; bitmap: ImageBitmap }> {
  const { bitmap, width, height } = await bitmapFrom(source)
  const pixels = rasterise(bitmap, width, height, maxEdge)
  return { pixels, natural: { width, height }, bitmap }
}
