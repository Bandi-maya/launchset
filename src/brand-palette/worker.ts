/**
 * The worker side of the palette. It decodes and quantises off the main thread
 * and posts the finished palette back, so a large icon cannot stall the editor.
 */

import { analyseIcon, type BrandPalette, type PaletteOptions } from './palette'
import { MAX_EDGE, rasterise } from './decode'
import type { Pixels } from './color'

export interface PaletteWorkerRequest {
  id: number
  /** The original file. The worker decodes, draws and reads it, so the main
   *  thread never touches a pixel of a large icon. */
  blob?: Blob
  /** Or a decoded bitmap, transferred in. */
  bitmap?: ImageBitmap
  /** Or raw pixels, when the caller already has them. */
  pixels?: Pixels
  maxEdge?: number
  options?: PaletteOptions
}

export interface PaletteWorkerResponse {
  id: number
  palette?: BrandPalette
  error?: string
}

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<PaletteWorkerRequest>) => void) | null
  postMessage: (message: PaletteWorkerResponse) => void
}

scope.onmessage = async (event) => {
  const { id, blob, bitmap, pixels, maxEdge, options } = event.data
  try {
    let input = pixels ?? null
    if (!input) {
      const source = bitmap ?? (blob ? await createImageBitmap(blob) : null)
      if (!source) throw new Error('brand-palette: the worker received no pixels')
      input = rasterise(source, source.width, source.height, maxEdge ?? MAX_EDGE)
    }
    scope.postMessage({ id, palette: analyseIcon(input, options) })
  } catch (error) {
    scope.postMessage({ id, error: error instanceof Error ? error.message : String(error) })
  }
}
