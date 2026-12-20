import type { Platform } from '../types'

export interface ProjectType {
  id: string
  title: string
  body: string
  tone: 'blue' | 'amber' | 'emerald' | 'rose' | 'cyan' | 'violet' | 'orange' | 'slate'
  available: boolean
}

/** The eight cards on the create screen, in the order the product shows them. */
export const PROJECT_TYPES: ProjectType[] = [
  {
    id: 'screenshots',
    title: 'Screenshot layouts',
    body: 'Turn app screenshots into store-ready screens with headlines, themes and professional layouts.',
    tone: 'blue',
    available: true,
  },
  {
    id: 'graphics',
    title: 'App & social graphics',
    body: 'Create App Store headers, search creatives, Google Play feature graphics and social posts.',
    tone: 'amber',
    available: false,
  },
  {
    id: 'promo',
    title: 'Promo video',
    body: 'Build an app preview or social video with animated scenes and copy.',
    tone: 'emerald',
    available: false,
  },
  {
    id: 'device-video',
    title: 'Device video',
    body: 'Animate one screenshot or screen recording on a 3D device.',
    tone: 'cyan',
    available: false,
  },
  {
    id: 'icon',
    title: 'App Icon',
    body: 'Generate editable app icon concepts from your screenshots and app context.',
    tone: 'rose',
    available: false,
  },
  {
    id: 'listing',
    title: 'Store Listing',
    body: 'Write an optimised title, description and keyword set based on competitors.',
    tone: 'orange',
    available: false,
  },
  {
    id: 'landing',
    title: 'Landing page',
    body: 'Publish a landing page with a device hero, features and legal pages for your listing.',
    tone: 'violet',
    available: false,
  },
  {
    id: 'keywords',
    title: 'Keyword Monitor',
    body: 'Track App Store keyword rankings, competitors and position trends.',
    tone: 'slate',
    available: false,
  },
]

export const PROMPT_EXAMPLES = [
  'Screenshots for my habit tracker',
  'A calm set for a meditation app',
  'Bold store screens for a fitness app',
  'Clean screens for a finance app',
]

/**
 * Headline bank. Two beats, sentence case, trailing period, no exclamation marks,
 * following the product's own voice rules. Every line is editable per screen.
 */
export const HEADLINE_BANK: Array<[string, string]> = [
  ['Everything in one place.', 'Nothing in the way.'],
  ['Built for the way', 'you already work.'],
  ['Start in seconds.', 'Stay for the detail.'],
  ['Small app.', 'Serious tool.'],
  ['Your whole week.', 'One screen.'],
  ['Fast where it counts.', 'Quiet everywhere else.'],
  ['Made to be used.', 'Not configured.'],
  ['Less tapping.', 'More done.'],
  ['The details', 'do the work.'],
  ['Set it once.', 'Forget it.'],
]

export const SUBHEAD_BANK = [
  'No account. No setup. Everything stays on your device.',
  'Built for phones first, then everywhere else.',
  'One screen that answers the question you actually asked.',
  'Designed to be read at arm’s length.',
]

export function headlineFor(index: number): string {
  const pair = HEADLINE_BANK[index % HEADLINE_BANK.length]
  return `${pair[0]}\n${pair[1]}`
}

export function platformName(p: Platform): string {
  switch (p) {
    case 'ios':
      return 'iPhone'
    case 'android':
      return 'Android'
    case 'tablet':
      return 'Tablet'
    default:
      return 'Unrecognised'
  }
}
