import { toBlob } from 'html-to-image'
import JSZip from 'jszip'
import geistUrl from '../assets/fonts/geist-normal.woff2?url'
import interUrl from '../assets/fonts/inter-normal.woff2?url'
import playfairUrl from '../assets/fonts/playfair-normal.woff2?url'
import playfairItalicUrl from '../assets/fonts/playfair-italic.woff2?url'
import spaceUrl from '../assets/fonts/space-normal.woff2?url'
import { inflatePixels, readPng, type PngInfo } from './png'
import { byteFloor } from './export-floor'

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

/** The ground an exported file is flattened onto. A store image has no transparency. */
export const EXPORT_GROUND = '#ffffff'

/**
 * Turn whatever the rasteriser produced into 8-bit RGB with no alpha and no
 * embedded profile.
 *
 * html-to-image draws into a canvas that has an alpha channel, so its PNG is
 * RGBA. A canvas created with `alpha: false` has no alpha to encode, so the
 * composite is opaque by construction and the encoder writes colour type 2. The
 * ground is painted first, which is what makes a card with its background hidden
 * come out white rather than black or transparent.
 *
 * Every failure here throws. The old version returned the RGBA blob when the
 * conversion could not run, which is exactly the case this is meant to prevent.
 */
async function flattenToRgb(blob: Blob, width: number, height: number, ground: string): Promise<Blob> {
  const bitmap = await createImageBitmap(blob)
  try {
    if (bitmap.width !== width || bitmap.height !== height) {
      throw new Error(`rasterised ${bitmap.width} x ${bitmap.height}, slot is ${width} x ${height}`)
    }
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('this browser gave no 2D context for the flat conversion')
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(bitmap, 0, 0)
    const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!out) throw new Error('the browser could not encode the flattened PNG')
    return out
  } finally {
    bitmap.close()
  }
}

/**
 * Rasterise one node at its true pixel size and hand back a file that is known
 * to be flat RGB. The check is on the bytes, not on the code path: if the file
 * that came out is not 8-bit RGB at the slot's size, this throws and the export
 * reports a failure instead of offering the file.
 */
export async function rasterise(node: HTMLElement, width: number, height: number): Promise<Blob> {
  const fontEmbedCSS = await fontEmbedCss()
  await document.fonts.ready
  const raw = await toBlob(node, {
    width,
    height,
    pixelRatio: 1,
    fontEmbedCSS,
    cacheBust: false,
    skipAutoScale: true,
    style: { transform: 'none', transformOrigin: 'top left', margin: '0' },
  })
  if (!raw) throw new Error('the rasteriser returned nothing')
  const flat = await flattenToRgb(raw, width, height, EXPORT_GROUND)
  const info = await readPng(flat)
  if (!info.complete) throw new Error(`the flattened file is not a readable PNG: ${info.reason ?? 'unknown'}`)
  if (info.colorType !== 2 || info.bitDepth !== 8) {
    throw new Error(`the flattened file is ${info.bitDepth}-bit ${info.colorLabel}, not 8-bit RGB`)
  }
  if (info.width !== width || info.height !== height) {
    throw new Error(`the flattened file is ${info.width} x ${info.height}, slot is ${width} x ${height}`)
  }
  return flat
}

export interface ExportCheck {
  id: string
  label: string
  pass: boolean
  detail: string
}

export interface Slot {
  w: number
  h: number
  label: string
}

export interface Verified {
  ok: boolean
  checks: ExportCheck[]
  /** The first failing check, worded for the UI. */
  reason: string | null
  w: number
  h: number
  bytes: number
  colorLabel: string
  info: PngInfo
}

const fmt = (n: number) => n.toLocaleString('en-US')

/**
 * Read the produced file back and assert what a store requires of it.
 *
 * Dimensions come from the PNG header and are cross-checked against the decode,
 * so a file whose header says one size and whose pixels are another cannot pass.
 */
export async function verifyPng(blob: Blob, slot: Slot): Promise<Verified> {
  const buffer = await blob.arrayBuffer()
  const info = await readPng(blob)
  const checks: ExportCheck[] = []
  const add = (id: string, label: string, pass: boolean, detail: string) => checks.push({ id, label, pass, detail })

  add('png', 'Valid PNG', info.complete, info.complete ? `${info.chunks.length} chunk types, ends at IEND` : (info.reason ?? 'unreadable'))

  let decoded: { w: number; h: number } | null = null
  let decodeError = ''
  try {
    const bitmap = await createImageBitmap(blob)
    decoded = { w: bitmap.width, h: bitmap.height }
    bitmap.close()
  } catch (err) {
    decodeError = err instanceof Error ? err.message : String(err)
  }
  add('decode', 'Decodes', Boolean(decoded), decoded ? `${fmt(decoded.w)} x ${fmt(decoded.h)} on decode` : `could not decode: ${decodeError}`)

  const pixels = await inflatePixels(buffer, info)
  add('pixels', 'Pixel data complete', pixels.ok, pixels.detail)

  const dimsOk = info.width === slot.w && info.height === slot.h && (!decoded || (decoded.w === slot.w && decoded.h === slot.h))
  add('dims', 'Slot size', dimsOk, `${fmt(info.width)} x ${fmt(info.height)} vs slot ${fmt(slot.w)} x ${fmt(slot.h)} (${slot.label})`)

  const rgb = info.colorType === 2 && info.bitDepth === 8
  add('rgb', '8-bit RGB', rgb, `${info.bitDepth}-bit ${info.colorLabel}${info.interlace ? ', interlaced' : ''}`)

  const noAlpha = info.colorType !== 4 && info.colorType !== 6 && !info.hasTrns
  add('alpha', 'No alpha channel', noAlpha, noAlpha ? 'colour type 2, no tRNS' : `${info.colorLabel}${info.hasTrns ? ' with tRNS' : ''}`)

  const noProfile = !info.hasIccp
  add(
    'profile',
    'No embedded profile',
    noProfile,
    noProfile
      ? `no iCCP${info.hasSrgb ? ', sRGB marker' : ''}${info.hasGamma ? ', gAMA' : ''}`
      : 'carries an iCCP colour profile',
  )

  const floor = byteFloor(slot.w, slot.h)
  const sized = blob.size >= floor
  add('size', 'Not blank or truncated', sized, `${fmt(blob.size)} bytes, floor ${fmt(floor)}`)

  const firstBad = checks.find((c) => !c.pass)
  return {
    ok: checks.every((c) => c.pass),
    checks,
    reason: firstBad ? `${firstBad.label}: ${firstBad.detail}` : null,
    w: info.width,
    h: info.height,
    bytes: blob.size,
    colorLabel: `${info.bitDepth}-bit ${info.colorLabel}`,
    info,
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
