/**
 * The public entry point.
 *
 *   const palette = await extractBrandPalette(file)
 *   palette.roles.background.hex               // '#16534C'
 *   palette.contrast.foregroundOnBackground    // 8.84
 *   palette.roles.accent.reason                // why, with the numbers
 *
 * Everything runs on the device. Nothing is uploaded, there is no server, and
 * there are no dependencies.
 */

import { analyseIcon, type BrandPalette, type PaletteOptions } from './palette'
import { MAX_EDGE, decodeToPixels, imageSizeOf, type ImageSource } from './decode'
import type { Pixels } from './color'
import type { PaletteWorkerRequest, PaletteWorkerResponse } from './worker'

/**
 * Above this many source pixels the icon is decoded and quantised in a Web
 * Worker, so the main thread never touches its pixels. The number comes from
 * measuring the inline path (README.md has the table): a 512 px icon costs about
 * 19 ms inline, a 1024 px icon about 28 ms and a 4096 px icon about 234 ms, which
 * is a visible freeze. The switch sits at a megapixel, so a 512 or 1024 px icon
 * that a store actually ships is read off the main thread and a small icon is
 * not made to pay for a worker.
 */
export const WORKER_PIXEL_THRESHOLD = 1_000_000

export type ExtractionPath = 'inline' | 'worker'

export interface ExtractOptions extends PaletteOptions {
  /** Longest edge the palette reads, in pixels. Defaults to MAX_EDGE (256). */
  maxEdge?: number
}

export interface Extraction {
  palette: BrandPalette
  path: ExtractionPath
  /** Wall-clock milliseconds for the whole job, decode included. */
  ms: number
}

function now(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now()
}

function canUseWorker(): boolean {
  return typeof Worker !== 'undefined' && typeof document !== 'undefined'
}

function runInWorker(
  payload: { blob?: Blob; bitmap?: ImageBitmap },
  maxEdge: number,
  options: PaletteOptions,
): Promise<BrandPalette> {
  return new Promise<BrandPalette>((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    const id = 1
    const finish = (fn: () => void): void => {
      worker.terminate()
      fn()
    }
    worker.onmessage = (event: MessageEvent<PaletteWorkerResponse>) => {
      const data = event.data
      finish(() => {
        if (data.palette) resolve(data.palette)
        else reject(new Error(data.error ?? 'brand-palette: the worker returned nothing'))
      })
    }
    worker.onerror = (event: ErrorEvent) => {
      finish(() => reject(new Error(event.message || 'brand-palette: the worker failed')))
    }
    const request: PaletteWorkerRequest = { id, maxEdge, options, ...payload }
    worker.postMessage(request, payload.bitmap ? [payload.bitmap] : [])
  })
}

/** Extract a palette from a file, blob, bitmap, image element, canvas or data URL. */
export async function extractBrandPalette(source: ImageSource, options: ExtractOptions = {}): Promise<BrandPalette> {
  return (await extractBrandPaletteWithPath(source, options)).palette
}

/** The same, plus which path ran and how long it took. */
export async function extractBrandPaletteWithPath(
  source: ImageSource,
  options: ExtractOptions = {},
): Promise<Extraction> {
  const started = now()
  const maxEdge = options.maxEdge ?? MAX_EDGE
  const blob = typeof Blob !== 'undefined' && source instanceof Blob ? source : null

  // Read the file's own dimensions from its header first: the worker decision
  // has to be made before any pixel work, or the main thread has already paid
  // for the decode the worker was meant to take off it.
  const size = blob ? await imageSizeOf(blob) : null
  if (canUseWorker() && blob && size && size.width * size.height > WORKER_PIXEL_THRESHOLD) {
    try {
      const palette = await runInWorker({ blob }, maxEdge, options)
      return { palette, path: 'worker', ms: now() - started }
    } catch {
      // A blocked worker (a strict CSP, a browser without module workers) must
      // not cost the user their palette. Fall through to the inline path.
    }
  }

  const { pixels } = await decodeToPixels(source, maxEdge)
  const palette = analyseIcon(pixels, options)
  return { palette, path: 'inline', ms: now() - started }
}

/** When the caller already holds pixels, skip the decode entirely. */
export function paletteFromPixels(pixels: Pixels, options: PaletteOptions = {}): BrandPalette {
  return analyseIcon(pixels, options)
}

export { MAX_EDGE, decodeToPixels, imageSizeOf, rasterise, type ImageSource } from './decode'
export { analyseIcon, DEFAULT_TARGETS, FALLBACK_ROLES } from './palette'
export type {
  BrandPalette,
  CaseKind,
  CaseReport,
  ContrastCheck,
  Diagnostics,
  PaletteOptions,
  RoleChoice,
  RoleId,
  RoleSource,
} from './palette'
export type { Pixels, Rgb } from './color'
export { contrastRatio, grade, relativeLuminance, rgbToHex } from './color'
export { quantise, type Cluster } from './quantise'
export { selectRoles } from './roles'
export { toLaunchsetPalette, toTemplateRoles, type LaunchsetPalette } from './adapter'
