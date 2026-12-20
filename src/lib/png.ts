/**
 * A PNG read back from its own bytes.
 *
 * The export used to trust the encoder: whatever the canvas handed back was the
 * file the user got. This reads the header instead, so a store's rule about the
 * colour type is checked against the file that leaves the browser rather than
 * against the code path that was supposed to produce it.
 */

export const COLOR_LABEL: Record<number, string> = {
  0: 'greyscale',
  2: 'RGB',
  3: 'indexed',
  4: 'greyscale + alpha',
  6: 'RGBA',
}

export interface PngInfo {
  /** The bytes are a PNG that runs from its signature to its IEND, unbroken. */
  complete: boolean
  width: number
  height: number
  bitDepth: number
  colorType: number
  colorLabel: string
  interlace: number
  /** Size of the file, in bytes. */
  bytes: number
  /** Every chunk type in the file, in order, without repeats. */
  chunks: string[]
  /** An embedded colour profile. A store image must not carry one. */
  hasIccp: boolean
  /** A palette's transparency chunk: alpha without a colour type that says so. */
  hasTrns: boolean
  hasSrgb: boolean
  hasGamma: boolean
  hasEnd: boolean
  /** Why the file could not be read, when it could not. */
  reason?: string
}

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

function empty(bytes: number, reason: string): PngInfo {
  return {
    complete: false,
    width: 0,
    height: 0,
    bitDepth: 0,
    colorType: -1,
    colorLabel: 'not a PNG',
    interlace: 0,
    bytes,
    chunks: [],
    hasIccp: false,
    hasTrns: false,
    hasSrgb: false,
    hasGamma: false,
    hasEnd: false,
    reason,
  }
}

function u32(b: Uint8Array, at: number): number {
  return ((b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3]) >>> 0
}

/** Walk the chunk stream. Anything that does not add up is reported, not thrown. */
export function readPngBytes(buffer: ArrayBuffer): PngInfo {
  const b = new Uint8Array(buffer)
  const bytes = b.byteLength
  if (bytes < 8) return empty(bytes, `only ${bytes} bytes, too short for a PNG signature`)
  for (let i = 0; i < 8; i += 1) {
    if (b[i] !== SIGNATURE[i]) return empty(bytes, 'the file does not start with the PNG signature')
  }
  let width = 0
  let height = 0
  let bitDepth = 0
  let colorType = -1
  let interlace = 0
  const chunks: string[] = []
  let hasIccp = false
  let hasTrns = false
  let hasSrgb = false
  let hasGamma = false
  let hasEnd = false
  let at = 8
  let reason: string | undefined
  while (at + 8 <= bytes) {
    const length = u32(b, at)
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7])
    if (!/^[A-Za-z]{4}$/.test(type)) {
      reason = `chunk name at byte ${at} is not four letters`
      break
    }
    if (at + 12 + length > bytes) {
      reason = `the ${type} chunk at byte ${at} runs past the end of the file: it is truncated`
      break
    }
    if (!chunks.includes(type)) chunks.push(type)
    if (type === 'IHDR') {
      if (length !== 13) {
        reason = `IHDR is ${length} bytes, not 13`
        break
      }
      width = u32(b, at + 8)
      height = u32(b, at + 12)
      bitDepth = b[at + 16]
      colorType = b[at + 17]
      interlace = b[at + 20]
    }
    if (type === 'iCCP') hasIccp = true
    if (type === 'tRNS') hasTrns = true
    if (type === 'sRGB') hasSrgb = true
    if (type === 'gAMA') hasGamma = true
    if (type === 'IEND') {
      hasEnd = true
      at += 12
      break
    }
    at += 12 + length
  }
  if (!width || !height) reason = reason ?? 'the file has no readable IHDR'
  const complete = hasEnd && !reason && at === bytes
  if (hasEnd && !reason && at !== bytes) reason = `${bytes - at} bytes of trailing data after IEND`
  return {
    complete,
    width,
    height,
    bitDepth,
    colorType,
    colorLabel: COLOR_LABEL[colorType] ?? `colour type ${colorType}`,
    interlace,
    bytes,
    chunks,
    hasIccp,
    hasTrns,
    hasSrgb,
    hasGamma,
    hasEnd,
    reason,
  }
}

export async function readPng(blob: Blob): Promise<PngInfo> {
  return readPngBytes(await blob.arrayBuffer())
}

/**
 * Inflate the image data and count the scanlines.
 *
 * A header can be perfect on a file whose pixel stream is cut short, and a
 * browser will happily decode the part it has. For 8-bit RGB with no interlacing
 * the inflated size is exactly `height * (1 + width * 3)`: the filter byte plus
 * three bytes per pixel on every row. Anything else is a file a store will
 * reject, whatever the header says.
 */
export async function inflatePixels(
  buffer: ArrayBuffer,
  info: PngInfo,
): Promise<{ ok: boolean; detail: string }> {
  if (info.colorType !== 2 || info.bitDepth !== 8 || info.interlace !== 0) {
    return { ok: false, detail: `no scanline model for ${info.bitDepth}-bit ${info.colorLabel}` }
  }
  const expected = info.height * (1 + info.width * 3)
  const b = new Uint8Array(buffer)
  const parts: Uint8Array[] = []
  let at = 8
  while (at + 8 <= b.length) {
    const length = u32(b, at)
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7])
    if (type === 'IDAT') parts.push(b.subarray(at + 8, at + 8 + length))
    if (type === 'IEND') break
    at += 12 + length
  }
  const joined = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let offset = 0
  for (const part of parts) {
    joined.set(part, offset)
    offset += part.length
  }
  try {
    const stream = new Blob([joined]).stream().pipeThrough(new DecompressionStream('deflate'))
    const raw = new Uint8Array(await new Response(stream).arrayBuffer())
    return raw.length === expected
      ? { ok: true, detail: `${raw.length} bytes of pixels, exact for ${info.width} x ${info.height} RGB` }
      : { ok: false, detail: `pixels inflate to ${raw.length} bytes, ${info.width} x ${info.height} RGB needs ${expected}` }
  } catch (err) {
    return { ok: false, detail: `the image data does not inflate: ${err instanceof Error ? err.message : String(err)}` }
  }
}
