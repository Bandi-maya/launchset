import RULES from '../data/store-rules.json'

export interface StoreSlot {
  store: string
  storeName: string
  id: string
  label: string
  orientation: string
  required: boolean
  sizes: Array<[number, number]>
  range?: { minSide: number; maxSide: number; maxRatio: number }
  alphaAllowed: boolean
  formats: string[]
  maxBytes: number | null
  note?: string
}

interface RawSlot {
  id: string
  label: string
  orientation?: string
  required?: boolean
  required_note?: string
  sizes?: Record<string, unknown>
  screens?: Record<string, unknown>
  size_rule?: { type?: string; min_side?: number; max_side?: number; max_ratio?: number }
  alpha_allowed?: boolean
  formats?: string[]
  max_bytes?: number | null
}

function collectSizes(node: unknown, out: Array<[number, number]>) {
  if (Array.isArray(node)) {
    if (node.length === 2 && typeof node[0] === 'number' && typeof node[1] === 'number') out.push([node[0], node[1]])
    else node.forEach((n) => collectSizes(n, out))
    return
  }
  if (node && typeof node === 'object') Object.values(node).forEach((n) => collectSizes(n, out))
}

const STORES = (RULES as unknown as { stores: Array<{ id: string; name: string; slots: RawSlot[] }> }).stores

export const SLOTS: StoreSlot[] = STORES.flatMap((store) =>
  store.slots.map((s) => {
    const sizes: Array<[number, number]> = []
    collectSizes(s.sizes ?? {}, sizes)
    collectSizes(s.screens ?? {}, sizes)
    const rule = s.size_rule
    return {
      store: store.id,
      storeName: store.name,
      id: s.id,
      label: s.label,
      orientation: s.orientation ?? 'portrait',
      required: Boolean(s.required),
      sizes,
      range:
        rule && rule.type === 'range' && rule.min_side && rule.max_side && rule.max_ratio
          ? { minSide: rule.min_side, maxSide: rule.max_side, maxRatio: rule.max_ratio }
          : undefined,
      alphaAllowed: Boolean(s.alpha_allowed),
      formats: s.formats ?? ['png', 'jpeg'],
      maxBytes: s.max_bytes ?? null,
      note: s.required_note ?? undefined,
    }
  }),
)

export const GAPS = (RULES as unknown as { editor_gaps: Array<{ id: string; missing: string; impact: string }> }).editor_gaps

export type Verdict = 'pass' | 'fail' | 'ambiguous'

export interface SlotResult {
  slot: StoreSlot
  verdict: Verdict
  pass: boolean
  reasons: string[]
}

export function checkFile(file: { name: string; format: string; width: number; height: number; alpha: boolean | null; bytes: number }): SlotResult[] {
  return SLOTS.map((slot) => {
    const reasons: string[] = []
    // A rule we cannot evaluate from the bytes is not a pass. It is not a fail
    // either: say so, because a checker that guesses is worse than no checker.
    if (!file.width || !file.height || file.format === 'unknown') {
      return { slot, verdict: 'ambiguous' as Verdict, pass: false, reasons: ['the file header could not be read'] }
    }
    if (!slot.sizes.length && !slot.range) {
      return { slot, verdict: 'ambiguous' as Verdict, pass: false, reasons: ['this slot has no size rule in the dataset'] }
    }
    const exact = slot.sizes.some(([w, h]) => (w === file.width && h === file.height) || (w === file.height && h === file.width))
    if (slot.range) {
      const short = Math.min(file.width, file.height)
      const long = Math.max(file.width, file.height)
      if (short < slot.range.minSide) reasons.push(`${short} px on the short side is under the ${slot.range.minSide} px minimum`)
      if (long > slot.range.maxSide) reasons.push(`${long} px on the long side is over the ${slot.range.maxSide} px maximum`)
      const ratio = long / short
      if (ratio > slot.range.maxRatio + 1e-9) reasons.push(`aspect ${ratio.toFixed(2)}:1 is over the ${slot.range.maxRatio}:1 limit`)
    } else if (!exact) {
      reasons.push(`size ${file.width} x ${file.height} is not one this slot accepts`)
    }
    if (!slot.alphaAllowed && file.alpha) reasons.push('the PNG carries an alpha channel')
    if (!slot.formats.includes(file.format === 'jpeg' ? 'jpeg' : file.format)) reasons.push(`${file.format.toUpperCase()} is not accepted here`)
    if (slot.maxBytes && file.bytes > slot.maxBytes) reasons.push(`${(file.bytes / 1e6).toFixed(1)} MB is over the ${(slot.maxBytes / 1e6).toFixed(0)} MB limit`)
    return { slot, verdict: (reasons.length === 0 ? 'pass' : 'fail') as Verdict, pass: reasons.length === 0, reasons }
  })
}
