/**
 * Which sample screen each card shows. The category comes from the reference
 * picture's own app (a finance reference gets finance screens), and the tiles of
 * one card walk that category so a four-tile card reads as four screens of one
 * app rather than four different apps.
 */
export const SCREEN_CATEGORY: Record<string, string> = {
  atlas: 'Finance',
  bloom: 'Food & delivery',
  tandem: 'Finance',
  ledger: 'Finance',
  halo: 'Health & fitness',
  monolith: 'Music & audio',
  stack: 'Travel',
  frame: 'Productivity',
  orbit: 'Health & fitness',
  column: 'Productivity',
  quarry: 'Health & fitness',
  drift: 'Travel',
  poster: 'Shopping',
  relay: 'Health & fitness',
  chorus: 'Productivity',
  meridian: 'Finance',
  loom: 'Productivity',
  foundry: 'Finance',
  mosaic: 'Social & chat',
  signal: 'Food & delivery',
  terrace: 'Food & delivery',
  patch: 'Shopping',
  pulse: 'Finance',
  veil: 'Travel',
  atelier: 'Productivity',
  cascade: 'Productivity',
}

const BY_CATEGORY: Record<string, string[]> = {
  Finance: ['finance-summary', 'finance-activity', 'finance-insight', 'finance-budget'],
  'Food & delivery': ['food-home', 'food-menu', 'food-tracking', 'food-cart'],
  Travel: ['travel-search', 'travel-trip', 'travel-explore', 'travel-pass'],
  'Health & fitness': ['health-today', 'health-workouts', 'health-detail', 'health-sleep'],
  'Social & chat': ['social-chats', 'social-thread', 'social-feed', 'social-profile'],
  'Music & audio': ['music-player', 'music-library', 'music-playlist', 'music-podcast'],
  Shopping: ['shop-grid', 'shop-product', 'shop-cart', 'shop-orders'],
  Productivity: ['work-today', 'work-project', 'work-calendar', 'work-stats'],
}

/**
 * The screen id for one device on one slide.
 *
 * Templates 27-100 have no category recorded yet, so they get a stable one from
 * their id rather than a blank device: an empty phone reads as broken, and there
 * are seventy-four of them. Recorded categories always win.
 */
const FALLBACK = Object.keys(BY_CATEGORY)
function fallbackCategory(template: string): string {
  let h = 0
  for (let i = 0; i < template.length; i++) h = (h * 31 + template.charCodeAt(i)) >>> 0
  return FALLBACK[h % FALLBACK.length]
}

export function screenFor(template: string, slide: number, device: number): string | null {
  const cat = SCREEN_CATEGORY[template] ?? fallbackCategory(template)
  const pool = BY_CATEGORY[cat]
  if (!pool) return null
  return pool[(slide + device) % pool.length]
}
