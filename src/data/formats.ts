import type { Format } from '../types'

/**
 * Store sizes come from the audit's export table. Social and ad sizes are the
 * platforms' published standards.
 */
export const FORMATS: Format[] = [
  { id: 'ios-69', label: 'iPhone 6.9"', short: 'iOS 6.9', platform: 'ios', kind: 'phone', family: 'appstore', w: 1320, h: 2868, note: 'App Store default since 2025' },
  { id: 'ios-65', label: 'iPhone 6.5"', short: 'iOS 6.5', platform: 'ios', kind: 'phone', family: 'appstore', w: 1242, h: 2688, note: 'Still required for older listings' },
  { id: 'ios-63', label: 'iPhone 6.3"', short: 'iOS 6.3', platform: 'ios', kind: 'phone', family: 'appstore', w: 1290, h: 2796, note: 'iPhone 16 Pro' },
  { id: 'ios-61', label: 'iPhone 6.1"', short: 'iOS 6.1', platform: 'ios', kind: 'phone', family: 'appstore', w: 1179, h: 2556, note: 'iPhone 15 / 14 Pro' },
  { id: 'ios-55', label: 'iPhone 5.5"', short: 'iOS 5.5', platform: 'ios', kind: 'phone', family: 'appstore', w: 1242, h: 2208, note: 'Optional legacy size' },
  { id: 'ipad-13', label: 'iPad 13"', short: 'iPad 13', platform: 'ios', kind: 'tablet', family: 'appstore', w: 2064, h: 2752, note: 'App Store tablet slot' },
  { id: 'ipad-129', label: 'iPad 12.9"', short: 'iPad 12.9', platform: 'ios', kind: 'tablet', family: 'appstore', w: 2048, h: 2732, note: 'Older tablet slot' },
  { id: 'ipad-11', label: 'iPad 11"', short: 'iPad 11', platform: 'ios', kind: 'tablet', family: 'appstore', w: 1668, h: 2388, note: '11-inch iPad Pro' },
  { id: 'ipad-105', label: 'iPad 10.5"', short: 'iPad 10.5', platform: 'ios', kind: 'tablet', family: 'appstore', w: 1668, h: 2224, note: '10.5-inch iPad' },
  { id: 'android-phone', label: 'Android phone', short: 'Play phone', platform: 'android', kind: 'phone', family: 'play', w: 1080, h: 1920, note: 'Play Store phone screenshots' },
  { id: 'android-7', label: 'Android 7"', short: 'Play 7"', platform: 'android', kind: 'tablet', family: 'play', w: 1200, h: 1920, note: 'Play tablet slot' },
  { id: 'android-10', label: 'Android 10"', short: 'Play 10"', platform: 'android', kind: 'tablet', family: 'play', w: 1600, h: 2560, note: 'Play large tablet slot' },
  { id: 'android-feature', label: 'Feature graphic', short: 'Feature graphic', platform: 'android', kind: 'feature', family: 'play', w: 1024, h: 500, note: 'Play Store header banner' },
  { id: 'og', label: 'Open Graph', short: 'OG 1.91:1', platform: 'social', kind: 'social', family: 'social', w: 1200, h: 630, note: 'Link previews' },
  { id: 'x-post', label: 'X post', short: 'X 16:9', platform: 'social', kind: 'social', family: 'social', w: 1200, h: 675, note: 'Timeline image' },
  { id: 'x-header', label: 'X header', short: 'X header', platform: 'social', kind: 'social', family: 'social', w: 1500, h: 500, note: 'Profile banner' },
  { id: 'ig-post', label: 'Instagram post', short: 'IG square', platform: 'social', kind: 'social', family: 'social', w: 1080, h: 1080, note: 'Feed square' },
  { id: 'ig-story', label: 'Instagram story', short: 'IG story', platform: 'social', kind: 'social', family: 'social', w: 1080, h: 1920, note: 'Story and Reels cover' },
  { id: 'linkedin', label: 'LinkedIn banner', short: 'LinkedIn', platform: 'social', kind: 'social', family: 'social', w: 1584, h: 396, note: 'Company page banner' },
  { id: 'appstore-header', label: 'App Store header', short: 'Store header', platform: 'social', kind: 'social', family: 'social', w: 1200, h: 600, note: 'Product page header' },
  { id: 'ad-leaderboard', label: 'Ad leaderboard', short: '728x90', platform: 'social', kind: 'social', family: 'social', w: 728, h: 90, note: 'Display leaderboard' },
  { id: 'ad-mrec', label: 'Ad medium rectangle', short: '300x250', platform: 'social', kind: 'social', family: 'social', w: 300, h: 250, note: 'In-page display unit' },
  { id: 'ad-mobile-banner', label: 'Ad mobile banner', short: '320x50', platform: 'social', kind: 'social', family: 'social', w: 320, h: 50, note: 'Mobile leaderboard' },
  { id: 'ad-phone-portrait', label: 'Ad phone portrait', short: 'Ad 1080x1920', platform: 'social', kind: 'social', family: 'social', w: 1080, h: 1920, note: 'Full-screen interstitial' },
  { id: 'ad-tablet-landscape', label: 'Ad tablet landscape', short: 'Ad 2048x1536', platform: 'social', kind: 'social', family: 'social', w: 2048, h: 1536, note: 'Tablet interstitial' },
]

export const FORMAT_BY_ID = Object.fromEntries(FORMATS.map((f) => [f.id, f])) as Record<string, Format>

export const FORMAT_FAMILIES = [
  { id: 'appstore', label: 'App Store' },
  { id: 'play', label: 'Google Play' },
  { id: 'social', label: 'Social and ads' },
] as const

export function formatLabel(id: string): string {
  const f = FORMAT_BY_ID[id]
  return f ? `${f.short} · ${f.w}×${f.h}` : id
}
