import { DESCRIPTORS } from './descriptors'

/**
 * The gallery is the descriptor table, not a second hand-written list: every
 * record that can render gets a card. Name, rhythm and direction come from the
 * record; where a record has none, they are derived from what it does have
 * rather than left blank.
 */
export interface GalleryTemplate {
  id: string
  name: string
  rhythm: 'alternate' | 'escalate' | 'tiles' | 'editorial' | 'descend' | 'film'
  direction: string
  measured: boolean
}

const RHYTHMS = ['alternate', 'escalate', 'tiles', 'editorial', 'descend', 'film'] as const

const title = (id: string) => id.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')

type Recordish = {
  name?: string
  rhythm?: string
  direction?: string
  measured?: boolean
  slides?: string
  arrangement?: string
  surface?: { kind?: string }
  cover?: { ground?: { surface?: string; kind?: string } | null; devices?: unknown[] }
}

export const GALLERY: GalleryTemplate[] = Object.entries(DESCRIPTORS).map(([id, raw], i) => {
  const d = raw as unknown as Recordish
  const kind = d.surface?.kind ?? 'flat'
  const devices = d.cover?.devices?.length ?? 0
  const arrangement = d.arrangement ?? 'single'
  const ground = d.cover?.ground?.surface
  return {
    id,
    name: d.name ?? title(id),
    rhythm: (RHYTHMS.includes(d.rhythm as (typeof RHYTHMS)[number]) ? d.rhythm : RHYTHMS[i % RHYTHMS.length]) as GalleryTemplate['rhythm'],
    direction:
      d.direction ??
      `${arrangement === 'single' ? 'One device' : `${arrangement} arrangement`}${devices ? `, ${devices} on the cover` : ''}, ${kind} ground${ground ? ` - ${ground.split(',')[0]}` : ''}`,
    measured: d.measured !== false,
  }
})

export const GALLERY_BY_ID = Object.fromEntries(GALLERY.map((t) => [t.id, t]))
