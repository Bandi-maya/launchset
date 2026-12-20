import type { MockKind } from '../components/canvas/MockScreen'

export type Rhythm = 'alternate' | 'escalate' | 'tiles' | 'editorial' | 'descend' | 'film'

export type Treatment =
  | 'oversized'
  | 'serif-italic'
  | 'stacked-bold'
  | 'smallcaps-rule'
  | 'kicker-title'
  | 'split-words'
  | 'badge'
  | 'margin-caps'
  | 'quote'
  | 'vertical'
  | 'numeral'
  | 'lowercase'
  | 'knockout'
  | 'title-sub'
  | 'label-underline'
  | 'outline'
  | 'mixed-weight'
  | 'wide-caps'
  | 'editorial-serif'
  | 'mono-label'

export type Field =
  | 'solid'
  | 'gradient-v'
  | 'vignette'
  | 'split-v'
  | 'split-d'
  | 'panel'
  | 'blocks'
  | 'grid'
  | 'bar'
  | 'bar-h'
  | 'paper-grid'
  | 'scanlines'
  | 'horizon'
  | 'photo-duotone'
  | 'photo-concrete'
  | 'photo-interior'
  | 'photo-city'

export type FontKey = 'geist' | 'space' | 'playfair' | 'playfair-italic' | 'inter' | 'mono'

export interface Roles {
  base: string
  base2?: string
  type: string
  accent: string
  frame: string
}

export interface Template {
  id: string
  name: string
  direction: string
  rhythm: Rhythm
  treatment: Treatment
  field: Field
  roles: Roles
  head: FontKey
  body: FontKey
  /** Device arrangement: how many, at what tilt, shadow, frame shape. */
  device: { count: number; tilt: number; shadow: 'soft' | 'long' | 'none'; shape: 'modern' | 'slim' | 'none' }
  /** Photography-led templates declare their photo; until it lands the slot stays obvious. */
  photo?: string
  mock: MockKind
  sample: { app: string; letter: string; headlines: string[]; caption: string }
}

const t = (
  id: string,
  name: string,
  direction: string,
  rhythm: Rhythm,
  treatment: Treatment,
  field: Field,
  roles: Roles,
  head: FontKey,
  body: FontKey,
  device: Template['device'],
  mock: MockKind,
  app: string,
  letter: string,
  caption: string,
  headlines: string[],
  photo?: string,
): Template => ({
  id,
  name,
  direction,
  rhythm,
  treatment,
  field,
  roles,
  head,
  body,
  device,
  mock,
  photo,
  sample: { app, letter, caption, headlines },
})

export const TEMPLATES: Template[] = [
  t('atlas', 'Atlas', 'Oversized single word and a cropped screen', 'alternate', 'oversized', 'solid',
    { base: '#0F1211', type: '#F2EFE6', accent: '#B6F36A', frame: '#0B0D0C' }, 'space', 'geist',
    { count: 1, tilt: 0, shadow: 'soft', shape: 'slim' }, 'chart', 'North', 'N', 'Every number, one place.',
    ['Everything in one place.', 'See the whole month.', 'Track it without thinking.', 'Numbers that make sense.', 'Start your first week.']),
  t('bloom', 'Bloom', 'Serif italic over a duotone photograph', 'editorial', 'serif-italic', 'photo-duotone',
    { base: '#1C3A2A', base2: '#F4EDDF', type: '#F4EDDF', accent: '#E2703A', frame: '#EFE7D6' }, 'playfair-italic', 'geist',
    { count: 1, tilt: 0, shadow: 'soft', shape: 'slim' }, 'cards', 'Ladle', 'L', 'Recipes worth keeping.',
    ['Good food, a calmer you.', 'Cook from what you have.', 'Every step, in order.', 'Twenty minutes, start to plate.', 'Eat well this week.'], 'duotone: kitchen, forest green and cream'),
  t('tandem', 'Tandem', 'Fanned pair and stacked bold', 'escalate', 'stacked-bold', 'gradient-v',
    { base: '#EDE7DE', base2: '#D9C9B4', type: '#232323', accent: '#C4633F', frame: '#1A1A1A' }, 'geist', 'geist',
    { count: 2, tilt: 9, shadow: 'soft', shape: 'modern' }, 'list', 'Twogether', 'T', 'Plan it together.',
    ['Shared lists, no repeats.', 'Plan the week as a pair.', 'See who did what.', 'Two calendars, one view.', 'Nobody buys milk twice.']),
  t('ledger', 'Ledger', 'Modular grid and small caps with a rule', 'tiles', 'smallcaps-rule', 'solid',
    { base: '#FFFFFF', base2: '#F1F3F6', type: '#1C1F24', accent: '#2B5CE6', frame: '#111318' }, 'inter', 'inter',
    { count: 4, tilt: 0, shadow: 'none', shape: 'slim' }, 'chart', 'Tab', 'T', 'Every expense, sorted.',
    ['Spending, in plain sight.', 'Every expense, one list.', 'Know the month early.', 'Bills before they bite.', 'Save without thinking.']),
  t('halo', 'Halo', 'Floating device with a soft shadow on a colour field', 'descend', 'kicker-title', 'solid',
    { base: '#B65A3C', type: '#FBF3E7', accent: '#F2D8B0', frame: '#14161A' }, 'geist', 'geist',
    { count: 1, tilt: 3, shadow: 'soft', shape: 'modern' }, 'player', 'Still', 'S', 'Five quiet minutes.',
    ['A calmer, brighter you.', 'Five minutes of quiet.', 'Breathe with the sound.', 'Sit down, switch off.', 'Come back to yourself.']),
  t('monolith', 'Monolith', 'Tilted device and type split around it', 'alternate', 'split-words', 'vignette',
    { base: '#07080A', base2: '#14161A', type: '#F4F5F7', accent: '#3B82F6', frame: '#101216' }, 'space', 'geist',
    { count: 1, tilt: 8, shadow: 'soft', shape: 'slim' }, 'chart', 'Rep', 'R', 'Stronger every week.',
    ['Stronger every week.', 'Log it, then forget it.', 'Progress you can see.', 'Plates, reps, rest.', 'Your next session.']),
  t('stack', 'Stack', 'Deck of three devices in perspective', 'escalate', 'badge', 'split-v',
    { base: '#14161A', base2: '#F0EBE2', type: '#14161A', accent: '#C8F169', frame: '#0E1013' }, 'geist', 'geist',
    { count: 3, tilt: 6, shadow: 'long', shape: 'modern' }, 'list', 'Chip', 'C', 'Small tasks, cleared.',
    ['Done by six.', 'Small tasks, cleared.', 'Tag it and forget it.', 'Today only, no backlog.', 'Two taps per task.']),
  t('frame', 'Frame', 'Inset panel with condensed caps in the margin', 'editorial', 'margin-caps', 'panel',
    { base: '#CFC9BF', base2: '#F6F1E7', type: '#6B2B2B', accent: '#6B2B2B', frame: '#1B1B1B' }, 'space', 'inter',
    { count: 1, tilt: 0, shadow: 'soft', shape: 'modern' }, 'reader', 'Plain', 'P', 'Just your notes.',
    ['Notes, kept quiet.', 'No folders to manage.', 'Find it in a second.', 'Write and get on.', 'Quietly organised.']),
  t('orbit', 'Orbit', 'Trio on an arc with a quote block', 'film', 'quote', 'gradient-v',
    { base: '#C98B3E', base2: '#3A2418', type: '#FBF1E2', accent: '#FBF1E2', frame: '#14100C' }, 'playfair', 'geist',
    { count: 3, tilt: 4, shadow: 'soft', shape: 'modern' }, 'feed', 'Lingo', 'L', 'Ten minutes a day.',
    ['Ten minutes a day.', 'Words that stick.', 'Speak from week one.', 'Real conversations.', 'Your streak starts now.']),
  t('column', 'Column', 'Staggered column and vertical type', 'descend', 'vertical', 'bar',
    { base: '#F2EEE6', type: '#3B3F9E', accent: '#3B3F9E', frame: '#17181C' }, 'space', 'inter',
    { count: 3, tilt: 0, shadow: 'soft', shape: 'slim' }, 'reader', 'Folio', 'F', 'Read more this year.',
    ['Read more this year.', 'A shelf in your pocket.', 'Pick up where you left off.', 'Notes in the margin.', 'Finish the chapter.']),
  t('quarry', 'Quarry', 'Macro crop of one screen region and a number-led headline', 'tiles', 'numeral', 'solid',
    { base: '#F3EDE3', type: '#1B1A17', accent: '#B4552D', frame: '#1B1A17' }, 'space', 'inter',
    { count: 1, tilt: 0, shadow: 'none', shape: 'none' }, 'donut', 'Quiet', 'Q', 'Twenty five minutes.',
    ['Twenty five minutes.', 'One thing at a time.', 'Take the break.', 'Stop when it rings.', 'Start again tomorrow.']),
  t('drift', 'Drift', 'Mirrored pair and lowercase tight type', 'escalate', 'lowercase', 'gradient-v',
    { base: '#AFC6DA', base2: '#E8EEF3', type: '#1B2A38', accent: '#1B2A38', frame: '#12181F' }, 'geist', 'geist',
    { count: 2, tilt: -7, shadow: 'soft', shape: 'modern' }, 'player', 'Dusk', 'D', 'Sleep you can measure.',
    ['fall asleep faster.', 'wind down with sound.', 'a quieter last hour.', 'wake up rested.', 'eight hours, tracked.']),
  t('poster', 'Poster', 'Type masked inside a shape over a photograph', 'editorial', 'knockout', 'photo-concrete',
    { base: '#B9B3A8', type: '#FFFFFF', accent: '#C4643C', frame: '#1A1A1A' }, 'geist', 'geist',
    { count: 1, tilt: 0, shadow: 'soft', shape: 'modern' }, 'photo', 'Reef', 'R', 'Log every dive.',
    ['Make room.', 'Every dive, logged.', 'Depth, time, visibility.', 'Sites worth returning to.', 'Bring home a story.'], 'photograph: sunlit concrete wall, hard shadow'),
  t('relay', 'Relay', 'Film strip of five screens', 'film', 'title-sub', 'horizon',
    { base: '#9FAE9B', type: '#F3F0E7', accent: '#F3F0E7', frame: '#14161A' }, 'geist', 'geist',
    { count: 5, tilt: 0, shadow: 'none', shape: 'slim' }, 'grid', 'Swap', 'S', 'Sell it in a minute.',
    ['Sell it in a minute.', 'Local buyers, real prices.', 'Chat before you meet.', 'No fees on the first sale.', 'Clear out the cupboard.']),
  t('chorus', 'Chorus', 'Overlapping trio with leader-line callouts', 'escalate', 'label-underline', 'panel',
    { base: '#F4F2ED', type: '#24262B', accent: '#E4694B', frame: '#1A1B1F' }, 'geist', 'geist',
    { count: 3, tilt: 5, shadow: 'soft', shape: 'modern' }, 'photo', 'Fern', 'F', 'Your plants, in good hands.',
    ['Your plants, in good hands.', 'Water on time.', 'Know what it needs.', 'Every leaf tracked.', 'Green, not guesswork.']),
  t('meridian', 'Meridian', 'Diagonal split and oversized number', 'alternate', 'numeral', 'split-d',
    { base: '#10454A', base2: '#EFE9DC', type: '#F6F1E6', accent: '#F6F1E6', frame: '#12181A' }, 'space', 'inter',
    { count: 1, tilt: 0, shadow: 'soft', shape: 'modern' }, 'chart', 'Yield', 'Y', 'Four point nine, average.',
    ['4.9', 'Rated by 12,000 savers.', 'Every rupee, counted.', 'Bills before they bite.', 'Save without thinking.']),
  t('loom', 'Loom', 'Hand-held device and a script accent', 'descend', 'kicker-title', 'photo-interior',
    { base: '#C9B7A3', type: '#FBF6EE', accent: '#4A2E1E', frame: '#2A211B' }, 'playfair-italic', 'geist',
    { count: 1, tilt: -4, shadow: 'soft', shape: 'modern' }, 'cards', 'Ladle', 'L', 'Recipes worth keeping.',
    ['Cook something good.', 'Tonight, sorted.', 'Shop from the list.', 'Cook along, step by step.', 'Leftovers planned.'], 'photograph: warm neutral interior, daylight'),
  t('foundry', 'Foundry', 'Stacked pair and outlined type', 'alternate', 'outline', 'grid',
    { base: '#191A1C', type: '#F1EBDD', accent: '#E0A32E', frame: '#0F1011' }, 'space', 'geist',
    { count: 2, tilt: 0, shadow: 'soft', shape: 'slim' }, 'chart', 'Iron', 'I', 'Built for the long haul.',
    ['Built to last.', 'Every session, logged.', 'Progress you can see.', 'Plates, reps, rest.', 'Start week one.']),
  t('mosaic', 'Mosaic', 'Colour-block grid with three screens', 'tiles', 'smallcaps-rule', 'blocks',
    { base: '#B4653F', base2: '#DCC9A8', type: '#1B1B1B', accent: '#1B1B1B', frame: '#141414' }, 'inter', 'inter',
    { count: 3, tilt: 0, shadow: 'none', shape: 'slim' }, 'grid', 'Grid', 'G', 'Work worth showing.',
    ['Work worth showing.', 'Every project, laid out.', 'Clients see the process.', 'Feedback in one place.', 'A portfolio that loads fast.']),
  t('signal', 'Signal', 'Bold colour bar crossing the device', 'editorial', 'wide-caps', 'bar-h',
    { base: '#F4F1EA', type: '#14161A', accent: '#D2452C', frame: '#14161A' }, 'space', 'geist',
    { count: 1, tilt: 0, shadow: 'soft', shape: 'modern' }, 'cards', 'Holler', 'H', 'Deals that shout.',
    ['Deals that shout.', 'Price drops, tracked.', 'Never miss a sale.', 'Compare in one view.', 'Buy when it dips.']),
  t('terrace', 'Terrace', 'Three phones on a stepped terrace', 'descend', 'editorial-serif', 'gradient-v',
    { base: '#A44A28', base2: '#5E2A18', type: '#F7EDDF', accent: '#F7EDDF', frame: '#1A1512' }, 'playfair', 'geist',
    { count: 3, tilt: 0, shadow: 'long', shape: 'modern' }, 'map', 'Wander', 'W', 'Go somewhere.',
    ['Go somewhere.', 'Every stop on one map.', 'Days that fit together.', 'Booked, packed, ready.', 'Bring home a story.']),
  t('patch', 'Patch', 'Sticker collage around a device', 'film', 'badge', 'photo-duotone',
    { base: '#1D3BE0', base2: '#F6F1E2', type: '#12131A', accent: '#F6F1E2', frame: '#12131A' }, 'geist', 'geist',
    { count: 1, tilt: 0, shadow: 'soft', shape: 'modern' }, 'grid', 'Kicks', 'K', 'Sneakers, found.',
    ['Fresh drops, found.', 'Every size, tracked.', 'Price alerts that work.', 'Compare in one view.', 'Buy when it dips.']),
  t('pulse', 'Pulse', 'Asymmetric grid with one enlarged hero screen', 'tiles', 'mixed-weight', 'scanlines',
    { base: '#0B0C0E', type: '#F7F8FA', accent: '#38E1E6', frame: '#14161A' }, 'geist', 'inter',
    { count: 4, tilt: 0, shadow: 'soft', shape: 'slim' }, 'feed', 'After', 'A', 'Tonight, nearby.',
    ['Tonight, nearby.', 'Doors open at nine.', 'Guest list in one tap.', 'Tables, sorted.', 'Out without the planning.']),
  t('veil', 'Veil', 'Ghost device over a photograph', 'escalate', 'wide-caps', 'photo-city',
    { base: '#26343F', type: '#F2EDE2', accent: '#F2B25C', frame: '#E9E3D5' }, 'geist', 'inter',
    { count: 1, tilt: 0, shadow: 'none', shape: 'none' }, 'map', 'Voyage', 'V', 'Explore. Travel. Belong.',
    ['Explore. Travel. Belong.', 'Every stop on one map.', 'Days that fit together.', 'Booked, packed, ready.', 'Bring home a story.'], 'photograph: dusk city skyline, desaturated'),
  t('atelier', 'Atelier', 'Editorial spread with screens in the margin', 'editorial', 'editorial-serif', 'paper-grid',
    { base: '#F3EEE4', type: '#1B1A18', accent: '#7E8F73', frame: '#1B1A18' }, 'playfair', 'geist',
    { count: 2, tilt: 0, shadow: 'soft', shape: 'slim' }, 'cards', 'Sheen', 'S', 'Book in seconds.',
    ['A kinder way to see more.', 'Book in seconds.', 'Your stylist, remembered.', 'Reminders, never missed.', 'Walk out glowing.']),
  t('cascade', 'Cascade', 'Cascading cards with mono labels', 'alternate', 'mono-label', 'solid',
    { base: '#4A1218', type: '#F1E7D8', accent: '#F1E7D8', frame: '#12100F' }, 'mono', 'geist',
    { count: 3, tilt: 11, shadow: 'long', shape: 'modern' }, 'feed', 'Crest', 'C', 'Your brand, everywhere.',
    ['Your brand, everywhere.', 'Every asset, one place.', 'Exports in every size.', 'Shared with the team.', 'Ship the campaign.']),
]

export const TEMPLATE_BY_ID = Object.fromEntries(TEMPLATES.map((x) => [x.id, x])) as Record<string, Template>

export const COVER_TEMPLATES = TEMPLATES.filter((x) => x.rhythm === 'alternate')

export const RHYTHM_LABEL: Record<Rhythm, string> = {
  alternate: 'Alternate',
  escalate: 'Escalate',
  tiles: 'Tiles',
  editorial: 'Editorial',
  descend: 'Descend',
  film: 'Film',
}

/** Signature for the checks: no two templates may share arrangement and treatment. */
export function combinationKey(x: Template): string {
  return `${x.device.count}|${x.device.tilt}|${x.device.shape}|${x.treatment}|${x.field}`
}

/** Where each rhythm starts when a template seeds the editor. */
export const RHYTHM_LAYOUTS: Record<Rhythm, import('../types').LayoutId[]> = {
  alternate: ['spotlight', 'panorama', 'bold', 'cards', 'label'],
  escalate: ['duo', 'duo', 'cards', 'band', 'spotlight'],
  tiles: ['cards', 'cards', 'frame', 'split', 'label'],
  editorial: ['bold', 'frame', 'band', 'cards', 'label'],
  descend: ['handheld', 'spotlight', 'panorama', 'split', 'label'],
  film: ['band', 'spotlight', 'panorama', 'duo', 'cards'],
}

export function paletteFromRoles(t: Template) {
  return {
    id: 'custom',
    name: t.name,
    bg: [t.roles.base, t.roles.base2 ?? t.roles.base] as [string, string],
    angle: 180,
    ink: t.roles.type,
    inkSoft: t.roles.type,
    accent: t.roles.accent,
    device: t.roles.frame,
    glow: t.roles.accent,
    tone: 'dark' as const,
  }
}

export function fontIdFor(k: FontKey): import('../types').FontId {
  if (k === 'space' || k === 'mono') return 'space'
  if (k === 'playfair' || k === 'playfair-italic') return 'playfair'
  if (k === 'inter') return 'inter'
  return 'geist'
}
