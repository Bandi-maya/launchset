/**
 * Reads what a store decides on from a file's own bytes: pixel size, whether the
 * PNG carries an alpha channel, and the container format. No decoding, no canvas:
 * a checker should answer from the header, not from a re-encode.
 */
export interface Probe {
  name: string
  bytes: number
  format: 'png' | 'jpeg' | 'unknown'
  width: number
  height: number
  alpha: boolean | null
}

export async function probeFile(file: File): Promise<Probe> {
  const buf = new Uint8Array(await file.arrayBuffer())
  const base: Probe = { name: file.name, bytes: file.size, format: 'unknown', width: 0, height: 0, alpha: null }
  const png = buf.length > 33 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
  if (png) {
    const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
    const width = view.getUint32(16)
    const height = view.getUint32(20)
    const colourType = buf[25]
    return { ...base, format: 'png', width, height, alpha: colourType === 4 || colourType === 6 }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i++; continue }
      const marker = buf[i + 1]
      const len = (buf[i + 2] << 8) | buf[i + 3]
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const height = (buf[i + 5] << 8) | buf[i + 6]
        const width = (buf[i + 7] << 8) | buf[i + 8]
        return { ...base, format: 'jpeg', width, height, alpha: false }
      }
      i += 2 + len
    }
    return { ...base, format: 'jpeg' }
  }
  return base
}
