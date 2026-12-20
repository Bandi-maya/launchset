import type { Doc, ImageMeta, SavedProject } from '../types'
import { idbGetAll } from './idb'

/** The newest saved project, so template previews can borrow its screens. */
export async function latestProjectAssets(): Promise<{ doc: Doc; images: Record<string, ImageMeta> } | null> {
  try {
    const all = await idbGetAll<SavedProject>()
    if (!all?.length) return null
    const newest = all.slice().sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? ''))[0]
    if (!newest?.doc || !newest.images) return null
    return { doc: newest.doc, images: newest.images }
  } catch {
    return null
  }
}

/** Hand-off between the public template gallery and the create flow. */
let seed: { templateId: string; image?: ImageMeta; headline?: string } | null = null

export function setSeed(next: { templateId: string; image?: ImageMeta; headline?: string }) {
  seed = next
}

export function takeSeed() {
  const current = seed
  seed = null
  return current
}
