/**
 * Quantisation: an area-weighted histogram, median cut, then k-means refinement.
 *
 * Deterministic on purpose. There is no random seeding and every sort has a
 * stable tie-break, so the same pixels give the same palette on every run and in
 * every browser, and the tests can assert exact colours.
 */

import type { Pixels, Rgb } from './color'
import { deltaE, rgbToHex } from './color'

export interface Cluster {
  rgb: Rgb
  /** Share of the opaque area, 0..1. */
  share: number
  /** Pixels (alpha-weighted) this cluster accounts for. */
  weight: number
}

const BITS = 5
const LEVELS = 1 << BITS
const SHIFT = 8 - BITS
/** Pixels below this alpha are treated as not there at all. */
const ALPHA_FLOOR = 16

interface Bin {
  key: number
  r: number
  g: number
  b: number
  weight: number
}

function histogram(pixels: Pixels): { bins: Bin[]; total: number } {
  const sums = new Float64Array(LEVELS * LEVELS * LEVELS * 4)
  const { data } = pixels
  let total = 0
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]
    if (a < ALPHA_FLOOR) continue
    const w = a / 255
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const key = ((r >> SHIFT) << (BITS * 2)) | ((g >> SHIFT) << BITS) | (b >> SHIFT)
    const base = key * 4
    sums[base] += r * w
    sums[base + 1] += g * w
    sums[base + 2] += b * w
    sums[base + 3] += w
    total += w
  }
  const bins: Bin[] = []
  for (let key = 0; key < LEVELS * LEVELS * LEVELS; key++) {
    const w = sums[key * 4 + 3]
    if (w <= 0) continue
    bins.push({
      key,
      r: sums[key * 4] / w,
      g: sums[key * 4 + 1] / w,
      b: sums[key * 4 + 2] / w,
      weight: w,
    })
  }
  return { bins, total }
}

interface Box {
  bins: Bin[]
  weight: number
}

function boxWeight(bins: Bin[]): number {
  let w = 0
  for (const bin of bins) w += bin.weight
  return w
}

function channel(bin: Bin, axis: 0 | 1 | 2): number {
  return axis === 0 ? bin.r : axis === 1 ? bin.g : bin.b
}

/** The widest channel spread in the box, weighted by how much of the icon it holds. */
function boxScore(box: Box): number {
  let best = 0
  for (const axis of [0, 1, 2] as const) {
    let min = Infinity
    let max = -Infinity
    for (const bin of box.bins) {
      const v = channel(bin, axis)
      if (v < min) min = v
      if (v > max) max = v
    }
    const spread = max - min
    if (spread > best) best = spread
  }
  return best * Math.sqrt(box.weight)
}

function splitBox(box: Box): [Box, Box] | null {
  if (box.bins.length < 2) return null
  let axis: 0 | 1 | 2 = 0
  let bestSpread = -1
  for (const a of [0, 1, 2] as const) {
    let min = Infinity
    let max = -Infinity
    for (const bin of box.bins) {
      const v = channel(bin, a)
      if (v < min) min = v
      if (v > max) max = v
    }
    if (max - min > bestSpread) {
      bestSpread = max - min
      axis = a
    }
  }
  const sorted = [...box.bins].sort((x, y) => channel(x, axis) - channel(y, axis) || x.key - y.key)
  const half = box.weight / 2
  let running = 0
  let cut = 0
  for (let i = 0; i < sorted.length - 1; i++) {
    running += sorted[i].weight
    cut = i + 1
    if (running >= half) break
  }
  if (cut <= 0 || cut >= sorted.length) return null
  const left = sorted.slice(0, cut)
  const right = sorted.slice(cut)
  return [
    { bins: left, weight: boxWeight(left) },
    { bins: right, weight: boxWeight(right) },
  ]
}

function centroid(bins: Bin[]): Rgb {
  let r = 0
  let g = 0
  let b = 0
  let w = 0
  for (const bin of bins) {
    r += bin.r * bin.weight
    g += bin.g * bin.weight
    b += bin.b * bin.weight
    w += bin.weight
  }
  return [r / w, g / w, b / w]
}

/**
 * Median cut to `maxClusters` boxes, then k-means over the histogram bins.
 * Returns clusters sorted by area, largest first.
 */
export function quantise(pixels: Pixels, maxClusters = 16): Cluster[] {
  const { bins, total } = histogram(pixels)
  if (!bins.length || total <= 0) return []

  let boxes: Box[] = [{ bins, weight: total }]
  while (boxes.length < Math.max(1, maxClusters)) {
    let pick = -1
    let bestScore = -1
    for (let i = 0; i < boxes.length; i++) {
      const score = boxScore(boxes[i])
      if (boxes[i].bins.length > 1 && score > bestScore) {
        bestScore = score
        pick = i
      }
    }
    if (pick < 0) break
    const split = splitBox(boxes[pick])
    if (!split) break
    boxes = [...boxes.slice(0, pick), ...split, ...boxes.slice(pick + 1)]
  }

  let centres = boxes.map((box) => centroid(box.bins))

  // Lloyd iterations over the bins, weighted by area.
  for (let iter = 0; iter < 8; iter++) {
    const sums = centres.map(() => ({ r: 0, g: 0, b: 0, w: 0 }))
    for (const bin of bins) {
      let best = 0
      let bestD = Infinity
      for (let c = 0; c < centres.length; c++) {
        const dr = bin.r - centres[c][0]
        const dg = bin.g - centres[c][1]
        const db = bin.b - centres[c][2]
        const d = dr * dr + dg * dg + db * db
        if (d < bestD) {
          bestD = d
          best = c
        }
      }
      const acc = sums[best]
      acc.r += bin.r * bin.weight
      acc.g += bin.g * bin.weight
      acc.b += bin.b * bin.weight
      acc.w += bin.weight
    }
    const next: Rgb[] = []
    for (let c = 0; c < centres.length; c++) {
      const s = sums[c]
      next.push(s.w > 0 ? [s.r / s.w, s.g / s.w, s.b / s.w] : centres[c])
    }
    const moved = next.some((c, i) => deltaE(c, centres[i]) > 0.5)
    centres = next
    if (!moved) break
  }

  // Recover each centre's weight, then merge centres that are visually the same.
  const clusters: Cluster[] = centres.map((rgb) => ({ rgb, share: 0, weight: 0 }))
  for (const bin of bins) {
    let best = 0
    let bestD = Infinity
    for (let c = 0; c < centres.length; c++) {
      const dr = bin.r - centres[c][0]
      const dg = bin.g - centres[c][1]
      const db = bin.b - centres[c][2]
      const d = dr * dr + dg * dg + db * db
      if (d < bestD) {
        bestD = d
        best = c
      }
    }
    clusters[best].weight += bin.weight
  }

  const merged: Cluster[] = []
  for (const cluster of clusters.sort((a, b) => b.weight - a.weight || a.rgb[0] - b.rgb[0] || a.rgb[1] - b.rgb[1] || a.rgb[2] - b.rgb[2])) {
    if (cluster.weight <= 0) continue
    const near = merged.find((m) => deltaE(m.rgb, cluster.rgb) < 2.5)
    if (near) {
      const w = near.weight + cluster.weight
      near.rgb = [
        (near.rgb[0] * near.weight + cluster.rgb[0] * cluster.weight) / w,
        (near.rgb[1] * near.weight + cluster.rgb[1] * cluster.weight) / w,
        (near.rgb[2] * near.weight + cluster.rgb[2] * cluster.weight) / w,
      ]
      near.weight = w
    } else merged.push({ ...cluster })
  }

  const out = merged
    .filter((c) => c.weight / total >= 0.0005)
    .map((c) => ({
      rgb: [Math.round(c.rgb[0]), Math.round(c.rgb[1]), Math.round(c.rgb[2])] as Rgb,
      weight: c.weight,
      share: c.weight / total,
    }))
    .sort((a, b) => b.share - a.share || (rgbToHex(a.rgb) < rgbToHex(b.rgb) ? -1 : 1))

  return out
}
