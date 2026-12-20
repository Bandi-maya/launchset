import type { AppCategory, Doc } from '../types'

/**
 * A local copy engine. It reads what the user typed (app name, category,
 * context) and writes a different headline per screen. No model, no network:
 * the same input always gives the same set, and every line is derived from
 * something the user actually said.
 */

const STOP = new Set([
  'a','an','the','and','or','but','for','to','of','in','on','with','that','this','it','its','is','are','was','were','be','been',
  'you','your','we','our','us','they','their','i','my','me','can','will','would','should','could','do','does','did','has','have',
  'had','from','by','at','as','so','than','then','also','very','just','more','most','much','many','some','any','all','every',
  'app','apps','application','users','user','people','helps','help','lets','let','makes','make','allows','allow','built','build',
  'designed','design','easy','easily','simple','simply','fast','quickly','better','best','new','using','use','uses','used',
])

/** Verbs that make a line active instead of descriptive. */
const VERB_MAP: Record<string, string> = {
  track: 'Track',
  tracks: 'Track',
  tracking: 'Track',
  manage: 'Manage',
  manages: 'Manage',
  managing: 'Manage',
  organize: 'Organize',
  organise: 'Organize',
  plan: 'Plan',
  plans: 'Plan',
  planning: 'Plan',
  save: 'Save',
  saves: 'Save',
  saving: 'Save',
  learn: 'Learn',
  learns: 'Learn',
  learning: 'Learn',
  create: 'Create',
  creates: 'Create',
  creating: 'Create',
  share: 'Share',
  shares: 'Share',
  sharing: 'Share',
  find: 'Find',
  finds: 'Find',
  finding: 'Find',
  book: 'Book',
  books: 'Book',
  booking: 'Book',
  order: 'Order',
  orders: 'Order',
  ordering: 'Order',
  send: 'Send',
  sends: 'Send',
  sending: 'Send',
  split: 'Split',
  splits: 'Split',
  splitting: 'Split',
  scan: 'Scan',
  scans: 'Scan',
  scanning: 'Scan',
  compare: 'Compare',
  compares: 'Compare',
  comparing: 'Compare',
  monitor: 'Monitor',
  monitors: 'Monitor',
  monitoring: 'Monitor',
  sync: 'Sync',
  syncs: 'Sync',
  syncing: 'Sync',
  automate: 'Automate',
  automates: 'Automate',
  automating: 'Automate',
  translate: 'Translate',
  translates: 'Translate',
  practise: 'Practise',
  practice: 'Practise',
  train: 'Train',
  trains: 'Train',
  training: 'Train',
  meditate: 'Meditate',
  journal: 'Journal',
  journals: 'Journal',
  budget: 'Budget',
  budgets: 'Budget',
  invest: 'Invest',
  invests: 'Invest',
  cook: 'Cook',
  cooks: 'Cook',
  read: 'Read',
  reads: 'Read',
  write: 'Write',
  writes: 'Write',
  listen: 'Listen',
  watch: 'Watch',
  sleep: 'Sleep',
  focus: 'Focus',
  remember: 'Remember',
  reminds: 'Remind',
  remind: 'Remind',
  collaborate: 'Collaborate',
  hire: 'Hire',
  pay: 'Pay',
  pays: 'Pay',
  sell: 'Sell',
  sells: 'Sell',
  buy: 'Buy',
  buys: 'Buy',
}

const PAYOFF: Record<string, string[]> = {
  promise: ['One place.', 'In one place.', 'Every day.', 'From the first tap.', 'Without the busywork.'],
  speed: ['In seconds.', 'Before your coffee.', 'Without the setup.', 'One tap away.', 'In a single pass.'],
  control: ['On your terms.', 'Exactly how you like it.', 'Nothing left to guess.', 'Every detail in view.'],
  trust: ['Private by default.', 'Stays on your device.', 'No account needed.', 'Nothing to sign up for.'],
  delight: ['Worth a look.', 'Better than a note.', 'Yours in a minute.', 'Made to be shared.'],
}

const CATEGORY_ANGLES: Record<string, { verbs: string[]; objects: string[]; payoffs: string[] }> = {
  Productivity: {
    verbs: ['Plan', 'Capture', 'Organize', 'Finish'],
    objects: ['the week', 'every task', 'your notes', 'the whole list'],
    payoffs: ['In one place.', 'Before the day starts.', 'Without the clutter.'],
  },
  Finance: {
    verbs: ['Track', 'Budget', 'Split', 'Save'],
    objects: ['every rupee', 'each expense', 'the month', 'your savings'],
    payoffs: ['To the last rupee.', 'Without a spreadsheet.', 'In one screen.'],
  },
  Health: {
    verbs: ['Train', 'Sleep', 'Recover', 'Move'],
    objects: ['every session', 'your streak', 'the long run', 'each habit'],
    payoffs: ['One day at a time.', 'Without the guesswork.', 'At your pace.'],
  },
  Education: {
    verbs: ['Learn', 'Practise', 'Review', 'Remember'],
    objects: ['a little every day', 'what you missed', 'the whole topic', 'each lesson'],
    payoffs: ['In short bursts.', 'Without a tutor.', 'Before the exam.'],
  },
  Photo: {
    verbs: ['Shoot', 'Edit', 'Retouch', 'Share'],
    objects: ['in one pass', 'every frame', 'the good ones', 'your best work'],
    payoffs: ['In a few taps.', 'Without the desktop.', 'Straight to the feed.'],
  },
  Social: {
    verbs: ['Post', 'Plan', 'Schedule', 'Reply'],
    objects: ['the week', 'every comment', 'your best ideas', 'each update'],
    payoffs: ['In one place.', 'Before the deadline.', 'Without the noise.'],
  },
  Travel: {
    verbs: ['Plan', 'Book', 'Pack', 'Explore'],
    objects: ['the whole trip', 'every stop', 'the next city', 'the good places'],
    payoffs: ['Before you leave.', 'In one itinerary.', 'Without the tabs.'],
  },
  Business: {
    verbs: ['Manage', 'Invoice', 'Track', 'Close'],
    objects: ['every client', 'the pipeline', 'each deal', 'the books'],
    payoffs: ['In one place.', 'Before month end.', 'Without the chase.'],
  },
  Lifestyle: {
    verbs: ['Plan', 'Track', 'Keep', 'Share'],
    objects: ['the little things', 'every day', 'your routines', 'the good habits'],
    payoffs: ['One day at a time.', 'Without the effort.', 'In one place.'],
  },
  Other: {
    verbs: ['Keep', 'Track', 'Find', 'Share'],
    objects: ['it all together', 'every detail', 'what matters', 'the good parts'],
    payoffs: ['In one place.', 'In a minute.', 'Without the fuss.'],
  },
}

const MAX = 64

function clean(line: string): string {
  return line
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?])/g, '$1')
    .replace(/!+/g, '.')
    .replace(/\.{2,}/g, '.')
    .trim()
}

function titleCaseVerb(word: string): string {
  const mapped = VERB_MAP[word.toLowerCase()]
  if (mapped) return mapped
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

/** Feature phrases the user actually wrote, in their own order. */
export function contextFeatures(context: string): string[] {
  if (!context.trim()) return []
  const sentences = context
    .split(/[.;\n•·]|(?:\s-\s)/)
    .map((s) => s.trim())
    .filter(Boolean)
  const out: string[] = []
  for (const sentence of sentences) {
    const words = sentence.split(/[^A-Za-z0-9'’-]+/).filter(Boolean)
    for (let i = 0; i < words.length; i += 1) {
      const word = words[i].toLowerCase()
      const verb = VERB_MAP[word]
      if (!verb) continue
      const rest: string[] = []
      for (let j = i + 1; j < words.length && rest.length < 4; j += 1) {
        const w = words[j]
        if (STOP.has(w.toLowerCase())) {
          if (rest.length) break
          continue
        }
        rest.push(w.toLowerCase())
      }
      if (!rest.length) continue
      const phrase = `${verb} ${rest.join(' ')}`
      if (!out.some((p) => p.toLowerCase() === phrase.toLowerCase())) out.push(phrase)
    }
  }
  return out.slice(0, 6)
}

export interface CopyInput {
  appName: string
  category: AppCategory
  context: string
  count: number
}

export interface CopyLine {
  headline: string
  source: 'context' | 'category' | 'app'
}

const ANGLES: Array<keyof typeof PAYOFF> = ['promise', 'speed', 'control', 'trust', 'delight']

/** One headline per screen, each from a different angle, all under 64 characters. */
export function buildHeadlines({ appName, category, context, count }: CopyInput): CopyLine[] {
  const features = contextFeatures(context)
  const angle = CATEGORY_ANGLES[category] ?? CATEGORY_ANGLES.Other
  const lines: CopyLine[] = []

  for (let i = 0; i < count; i += 1) {
    let headline = ''
    let source: CopyLine['source'] = 'category'

    if (i < features.length) {
      const first = features[i]
      const payoff = PAYOFF[ANGLES[i % ANGLES.length]][i % PAYOFF[ANGLES[i % ANGLES.length]].length]
      headline = `${first.replace(/^./, (c) => c.toUpperCase())}.\n${payoff}`
      source = 'context'
    } else if (i === 0 && appName) {
      const verb = angle.verbs[0]
      const object = angle.objects[0]
      headline = `${verb} ${object}.\n${angle.payoffs[0]}`
      source = 'app'
    } else {
      const k = i % angle.verbs.length
      const verb = angle.verbs[k]
      const object = angle.objects[k]
      const payoff = angle.payoffs[k % angle.payoffs.length]
      headline = `${verb} ${object}.\n${payoff}`
      source = 'category'
    }

    if (clean(headline.replace(/\n/g, ' ')).length > MAX) {
      const payoff = PAYOFF[ANGLES[i % ANGLES.length]][0]
      headline = `${titleCaseVerb(angle.verbs[0])} ${angle.objects[0]}.\\n${payoff}`
    }
    lines.push({ headline: headline.replace(/\\n/g, '\n'), source })
  }
  return lines
}

/** Extra single lines for the "Another line" button, still derived from the input. */
export function altLines(doc: Doc): string[] {
  const input: CopyInput = {
    appName: doc.appName,
    category: doc.category ?? 'Other',
    context: doc.appContext ?? '',
    count: 12,
  }
  const base = buildHeadlines(input)
  return base.slice(0, 6).map((l) => l.headline)
}

export function applyHeadlines(doc: Doc, count: number): Array<{ headline: string; sub: string }> {
  const lines = buildHeadlines({
    appName: doc.appName,
    category: doc.category ?? 'Other',
    context: doc.appContext ?? '',
    count,
  })
  return lines.map((l, i) => ({
    headline: l.headline,
    sub: i === 0 && doc.category ? `${doc.appName || 'This app'} for ${doc.category.toLowerCase()}.` : '',
  }))
}
