/**
 * Copy for the size guides. Every number comes from src/data/formats.ts; the
 * store rules come from Apple's screenshot specification page and Play Console's
 * preview-asset page, both read on 21 December 2026 and linked per page. The
 * social and ad pages describe the size and the craft, not a policy we cannot
 * point at.
 */
export interface SizeCopy {
  /** What the format is for, in one or two sentences. */
  forWhat: string
  /** Rules the platform publishes for this slot. Store formats only. */
  accepts?: string[]
  /** What goes wrong at this size, and why a store turns an image down. */
  pitfalls: string[]
  source?: { label: string; url: string }
}

const APPLE = {
  label: 'App Store Connect: screenshot specifications',
  url: 'https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications',
}
const APPLE_GUIDELINES = {
  label: 'App Store Review Guidelines, 2.3.3',
  url: 'https://developer.apple.com/app-store/review/guidelines/',
}
const PLAY_ASSETS = {
  label: 'Play Console: add preview assets',
  url: 'https://support.google.com/googleplay/android-developer/answer/9866151',
}
const PLAY_METADATA = {
  label: 'Play Console: metadata policy',
  url: 'https://support.google.com/googleplay/android-developer/answer/9898842',
}

const COMMON_APPLE = [
  'One to ten screenshots per device size, in .jpeg, .jpg or .png.',
  'No alpha channel and no transparency: flatten the image onto a solid colour.',
]

export const SIZE_COPY: Record<string, SizeCopy> = {
  'ios-69': {
    forWhat:
      'The App Store product page on current large iPhones. It is the first set most people see, and the one Apple displays largest.',
    accepts: [
      ...COMMON_APPLE,
      'One of the accepted sizes for the iPhone with Dynamic Island large display, with 1260 × 2736 and 1290 × 2796.',
      'Apple requires at least one screenshot for iPhone with Dynamic Island before a submission is complete.',
    ],
    pitfalls: [
      'A transparent PNG. An alpha channel is the single most common upload error; flatten onto a solid ground first.',
      'Title art, a login screen or a splash screen on its own. Guideline 2.3.3 asks for screenshots that show the app in use.',
      'Prices, discounts or other terms drawn into the image, which guideline 2.3.7 rules out.',
      'Another platform’s name, logo or device in frame, which guideline 2.3.10 rules out.',
    ],
    source: APPLE,
  },
  'ios-65': {
    forWhat:
      'The Face ID large display size. Apple uses it when a submission has no Dynamic Island screenshots, and older listings were built at it.',
    accepts: [
      ...COMMON_APPLE,
      'Accepted for the iPhone with Face ID large display, with 1284 × 2778.',
      'Required if the app runs on iPhone and no Dynamic Island screenshot is provided.',
    ],
    pitfalls: [
      'Uploading only this size when the app could ship a Dynamic Island set: the newer sizes are what the store shows on current phones.',
      'A flattened design with the text too close to the top edge; the status bar sits over the first ~60 px of the image.',
      'Screenshots that are upscaled from a smaller capture. Type goes soft at 1242 px wide.',
    ],
    source: APPLE,
  },
  'ios-63': {
    forWhat: 'The 6.3-inch iPhone resolution (iPhone 16 Pro and the 17/18 Pro line).',
    accepts: [
      ...COMMON_APPLE,
      'One of the accepted sizes for the iPhone with Dynamic Island large display.',
    ],
    pitfalls: [
      'Treating it as a second, different design: Apple scales one set across sizes, so the composition has to survive the crop.',
      'An alpha channel, which the store rejects regardless of size.',
      'A headline that only fits at this width and collides with the device on a 6.9" render.',
    ],
    source: APPLE,
  },
  'ios-61': {
    forWhat: 'The 6.1-inch iPhone resolution (iPhone 15 and 14 Pro), used for composing on the medium display’s own grid.',
    accepts: [
      ...COMMON_APPLE,
      'An accepted size for the iPhone with Dynamic Island medium display, with 1206 × 2622.',
      'A submission needs at least one Dynamic Island screenshot; a medium-display set satisfies that.',
    ],
    pitfalls: [
      'Assuming medium and large are interchangeable. The store shows the large set on large phones, so a medium-only submission can look scaled.',
      'Small type. At 1179 px wide a 24 px caption is unreadable on a phone thumbnail.',
      'Leaving a transparent margin around the artwork instead of filling the frame.',
    ],
    source: APPLE,
  },
  'ios-55': {
    forWhat: 'The 5.5-inch iPhone size: still listed by Apple, optional, and only shown on older hardware.',
    accepts: [...COMMON_APPLE, 'Listed as the 5.5-inch display size. Optional rather than required.'],
    pitfalls: [
      'Spending a whole design pass on it. Fewer devices show this size every year.',
      'Copying the 6.9" set down without re-breaking the lines: 1242 × 2208 is much shorter.',
      'An alpha channel, which is rejected at any size.',
    ],
    source: APPLE,
  },
  'ipad-13': {
    forWhat: 'The App Store product page on iPad. Apple requires it for any app that runs on iPadOS.',
    accepts: [
      ...COMMON_APPLE,
      'Required if the app runs on iPad: at least one screenshot for the iPad 13-inch display.',
      '2064 × 2752 and 2048 × 2732 are both accepted for the 13-inch display.',
    ],
    pitfalls: [
      'Shipping iPhone screenshots only while the app supports iPad. That is a missing required asset, not a style choice.',
      'Portrait artwork used for a landscape-first app: the tablet page is the one place a wide composition earns its space.',
      'Type set at phone scale, which reads as an empty sheet on a 13-inch canvas.',
    ],
    source: APPLE,
  },
  'ipad-129': {
    forWhat: 'The 12.9-inch iPad Pro size. Apple uses scaled 13-inch screenshots when this is not supplied.',
    accepts: [...COMMON_APPLE, 'Accepted for the 12.9-inch display, which shares 2048 × 2732 with the 13-inch slot.'],
    pitfalls: [
      'Uploading both 12.9" and 13" sets with different artwork; the store treats them as one page and the jump shows.',
      'An alpha channel.',
      'Ignoring the safe area around the iPad’s rounded corners.',
    ],
    source: APPLE,
  },
  'ipad-11': {
    forWhat: 'The 11-inch iPad Pro resolution, for composing at the tablet’s own pixel grid.',
    accepts: [
      ...COMMON_APPLE,
      'Accepted for the 11-inch display, alongside 1488 × 2266, 1512 × 2316 and 1668 × 2420.',
    ],
    pitfalls: [
      'Assuming the 11" set replaces the 13" one. Apple still asks for the 13-inch screenshot when the app runs on iPad.',
      'Text sized for a 13" canvas, which overflows at 11".',
      'An alpha channel.',
    ],
    source: APPLE,
  },
  'ipad-105': {
    forWhat: 'The 10.5-inch iPad size (iPad Pro, iPad Air 3, iPad 7 to 9).',
    accepts: [...COMMON_APPLE, 'Accepted for the 10.5-inch display. Apple falls back to scaled 12.9" screenshots if it is missing.'],
    pitfalls: [
      'Rendering it as a phone set with wider margins. The 4:3 ratio is the whole point of the size.',
      'An alpha channel.',
      'Type that depends on the exact 10.5" height and breaks when Apple scales a 12.9" set instead.',
    ],
    source: APPLE,
  },

  'android-phone': {
    forWhat: 'The Play Store phone screenshots: the first images a listing shows, and the ones that appear in search and on the home page.',
    accepts: [
      'Between 2 and 8 phone screenshots.',
      'PNG or JPEG, up to 8 MB each, with each side between 320 px and 3,840 px.',
      '9:16 portrait or 16:9 landscape. 1080 × 1920 is exactly 9:16.',
      'JPEG or 24-bit PNG with no alpha. The long side can be at most 2.3 times the short side.',
    ],
    pitfalls: [
      'Fewer than two screenshots, which stops the listing being published at all.',
      'Alpha channels. Play asks for JPEG or 24-bit PNG.',
      'Words that suggest ranking, awards, testimonials or price: "Best", "#1", "Top", "Free", "Sale", "Million downloads". The metadata policy lists them by name.',
      'Device frames or mock hardware around the screens; Play asks for the app’s own interface.',
      'Taglines over 20% of the image, which Play’s guidance singles out as a reason an image stops being shown in large-format collections.',
    ],
    source: PLAY_ASSETS,
  },
  'android-7': {
    forWhat: 'The 7-inch tablet slot in Play Console’s large-screen section.',
    accepts: [
      'Play asks for at least four screenshots to show the large-screen experience.',
      'Sides between 1,080 px and 7,680 px, 16:9 landscape or 9:16 portrait.',
      'JPEG or 24-bit PNG with no alpha.',
    ],
    pitfalls: [
      'The ratio. 1200 × 1920 is 10:16, the 7-inch panel’s own shape, not the 9:16 Play asks for on large screens: check it before uploading.',
      'Reusing phone screenshots, which Play warns can be cut off on large-screen homepages.',
      'Adding interface text that is not part of the app.',
    ],
    source: PLAY_ASSETS,
  },
  'android-10': {
    forWhat: 'The 10-inch tablet slot in Play Console’s large-screen section.',
    accepts: [
      'At least four screenshots for tablets and Chromebooks.',
      'Sides between 1,080 px and 7,680 px, 16:9 landscape or 9:16 portrait.',
      'JPEG or 24-bit PNG with no alpha.',
    ],
    pitfalls: [
      'The ratio: 1600 × 2560 is 10:16 rather than the 9:16 Play asks for on large screens.',
      'Phone compositions stretched to the wider canvas.',
      'Skipping the tablet slot entirely while the app is tablet-ready, which costs the large-format placements.',
    ],
    source: PLAY_ASSETS,
  },
  'android-feature': {
    forWhat:
      'The Play Store feature graphic: the wide banner at the top of the listing, the cover for the preview video, and the image used when Play shows a collection of apps.',
    accepts: [
      'Required to publish a store listing.',
      'JPEG or 24-bit PNG with no alpha.',
      'Exactly 1024 × 500.',
    ],
    pitfalls: [
      'A pure white, black or dark grey ground, which Play’s guidance says blends into its own background.',
      'A call to action such as "Download now" or "Install now", which the policy rules out.',
      'Ranking, award or price claims: "Best", "#1", "Top", "New", "Free", "Discount".',
      'Text that only works at full size. The banner is shown as a wide strip, often far smaller than 1024 px.',
    ],
    source: PLAY_ASSETS,
  },

  og: {
    forWhat: 'The link preview card for a page: what appears when a URL is pasted into a chat, a post or a messaging app.',
    pitfalls: [
      'Text within the outer 5% of the frame, which different apps crop differently.',
      'A 1:1 or 4:3 crop of a wide design, which loses the headline on one side.',
      'Exporting at 630 px tall from a taller composition, so the type sits below the fold of the card.',
    ],
  },
  'x-post': {
    forWhat: 'The in-timeline image on X, at 16:9.',
    pitfalls: [
      'Using a 1.91:1 open-graph crop for a timeline that shows 16:9: the sides go.',
      'Small type. The timeline renders the image at roughly a third of its pixel width on a phone.',
      'A headline that runs into the timestamp area when the image is opened.',
    ],
  },
  'x-header': {
    forWhat: 'The profile banner on X, at 3:1.',
    pitfalls: [
      'Putting the mark in the middle: the avatar covers the left of the banner on both web and mobile.',
      'Designing at 1500 × 500 and exporting at 1500 × 1500, which the profile crops back down.',
      'Thin rules and small labels, which disappear at banner scale.',
    ],
  },
  'ig-post': {
    forWhat: 'The square feed post on Instagram.',
    pitfalls: [
      'A 9:16 story design squeezed into a square, which leaves two empty bands.',
      'Type within the outer 40 px: the feed rounds the corners of the image.',
      'Exporting at 1080 × 1920 for a feed slot, which Instagram then crops to the square.',
    ],
  },
  'ig-story': {
    forWhat: 'The full-screen story frame, and the same canvas used for Reels covers.',
    pitfalls: [
      'The message at the top or bottom of the frame, where the story controls and the reply box sit.',
      'A design that only reads as a whole: a story is seen one frame at a time.',
      'Fine text at 1080 px wide, which is smaller on a phone than it looks in the editor.',
    ],
  },
  linkedin: {
    forWhat: 'The company page banner on LinkedIn, at 4:1.',
    pitfalls: [
      'The logo or name in the lower left, where the page’s own avatar and name overlay it.',
      'Designing at 1.91:1 and letting LinkedIn crop to 4:1.',
      'Small type: the banner is displayed at roughly 1128 px wide on desktop.',
    ],
  },
  'appstore-header': {
    forWhat: 'A wide 2:1 header for a product page or a press kit, sized to sit above a screenshot set.',
    pitfalls: [
      'Treating it as a store asset: App Store Connect does not take this size. It is for your own page.',
      'A composition that needs the full width, then gets placed in a column half that wide.',
      'Copy that repeats the page headline directly above it.',
    ],
  },
  'ad-leaderboard': {
    forWhat: 'The 728 × 90 display leaderboard, the classic banner above or below page content.',
    pitfalls: [
      'Anything but one line of type. At 90 px tall there is room for a name and a mark.',
      'Small legal text drawn into the banner; ad networks supply their own.',
      'Designing at a larger size and letting the network scale it down, which softens the type.',
    ],
  },
  'ad-mrec': {
    forWhat: 'The 300 × 250 medium rectangle, the most common in-page display unit.',
    pitfalls: [
      'A screenshot set shrunk to fit: a phone screen at 300 px wide is a grey rectangle.',
      'More than three words.',
      'A border or drop shadow: the ad slot supplies its own frame.',
    ],
  },
  'ad-mobile-banner': {
    forWhat: 'The 320 × 50 mobile leaderboard.',
    pitfalls: [
      'Any type below about 12 px, which is unreadable on a phone.',
      'A logo and a line of copy side by side: at 320 px there is room for one or the other.',
      'Upscaling from a smaller export.',
    ],
  },
  'ad-phone-portrait': {
    forWhat: 'A full-screen portrait interstitial, 9:16 at 1080 × 1920.',
    pitfalls: [
      'Copy in the bottom 15%, where the network’s own close button and attribution sit.',
      'A design that depends on the exact crop; interstitials are letterboxed on some screens.',
      'Exporting a store screenshot set and calling it an ad: the store’s rules on claims still apply to the copy.',
    ],
  },
  'ad-tablet-landscape': {
    forWhat: 'A 4:3 landscape interstitial for tablets, 2048 × 1536.',
    pitfalls: [
      'A phone composition stretched to 4:3.',
      'Text that assumes the viewer holds the device upright.',
      'Fine detail at 2048 px wide that the network then serves at half size.',
    ],
  },
}

export const SIZE_SOURCES = { APPLE, APPLE_GUIDELINES, PLAY_ASSETS, PLAY_METADATA }
