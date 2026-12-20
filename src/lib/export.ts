import { toBlob } from 'html-to-image'
import JSZip from 'jszip'
import geistUrl from '../assets/fonts/geist-normal.woff2?url'
import interUrl from '../assets/fonts/inter-normal.woff2?url'
import playfairUrl from '../assets/fonts/playfair-normal.woff2?url'
import playfairItalicUrl from '../assets/fonts/playfair-italic.woff2?url'
import spaceUrl from '../assets/fonts/space-normal.woff2?url'

let fontCssPromise: Promise<string> | null = null

async function toBase64(url: string): Promise<string> {
  const res = await fetch(url)
  const buf = await res.arrayBuffer()
  const bytes = new Uint8Array(buf)
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)) as unknown as number[])
  }
  return btoa(binary)
}

/**
 * Fonts travel inside the exported SVG, or the rasteriser falls back to a system
 * face and the PNG stops matching the canvas.
 */
export function fontEmbedCss(): Promise<string> {
  if (!fontCssPromise) {
    fontCssPromise = (async () => {
      const [geist, inter, playfair, playfairItalic, space] = await Promise.all([
        toBase64(geistUrl),
        toBase64(interUrl),
        toBase64(playfairUrl),
        toBase64(playfairItalicUrl),
        toBase64(spaceUrl),
      ])
      return [
        `@font-face{font-family:"Geist";src:url(data:font/woff2;base64,${geist}) format("woff2");font-weight:100 900;font-style:normal;}`,
        `@font-face{font-family:"Inter";src:url(data:font/woff2;base64,${inter}) format("woff2");font-weight:100 900;font-style:normal;}`,
        `@font-face{font-family:"Playfair Display";src:url(data:font/woff2;base64,${playfair}) format("woff2");font-weight:400 700;font-style:normal;}`,
        `@font-face{font-family:"Playfair Display";src:url(data:font/woff2;base64,${playfairItalic}) format("woff2");font-weight:400 700;font-style:italic;}`,
        `@font-face{font-family:"Space Grotesk";src:url(data:font/woff2;base64,${space}) format("woff2");font-weight:300 700;font-style:normal;}`,
      ].join('\n')
    })().catch((err) => {
      fontCssPromise = null
      throw err
    })
  }
  return fontCssPromise
}

/** Rasterise one node at its true pixel size. The DOM is the renderer; this is the shutter. */
export async function rasterise(node: HTMLElement, width: number, height: number): Promise<Blob> {
  const fontEmbedCSS = await fontEmbedCss()
  await document.fonts.ready
  const blob = await toBlob(node, {
    width,
    height,
    pixelRatio: 1,
    fontEmbedCSS,
    cacheBust: false,
    skipAutoScale: true,
    style: { transform: 'none', transformOrigin: 'top left', margin: '0' },
  })
  if (!blob) throw new Error('empty raster')
  return flatten(blob, width, height)
}

/**
 * A store rejects a PNG that carries an alpha channel, and html-to-image hands
 * back RGBA. The canvas below has no alpha channel at all, so the file that
 * leaves here is colour type 2 whatever the node looked like.
 */
async function flatten(blob: Blob, width: number, height: number): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(blob)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return blob
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(bitmap, 0, 0)
    const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    return out ?? blob
  } catch {
    return blob
  }
}

export interface ExportFile {
  name: string
  blob: Blob
}

export async function zipFiles(files: ExportFile[]): Promise<Blob> {
  const zip = new JSZip()
  for (const f of files) zip.file(f.name, f.blob)
  return zip.generateAsync({ type: 'blob', compression: 'STORE' })
}

export function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function measurePng(blob: Blob): Promise<{ w: number; h: number }> {
  const bitmap = await createImageBitmap(blob)
  const size = { w: bitmap.width, h: bitmap.height }
  bitmap.close()
  return size
}
