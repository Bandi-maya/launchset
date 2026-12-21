/**
 * Comparison pages. Every fact about another product below was read from that
 * product's own page on 21 December 2026, and each page links the URL it came
 * from. Prices and features change; the date travels with the claim.
 *
 * Rules for editing this file: nothing here may be inferred, remembered or
 * paraphrased into a stronger claim than the page made. No disparagement. If a
 * fact could not be read on that date, it does not appear.
 */
export interface Competitor {
  slug: string
  name: string
  domain: string
  /** The page the facts below came from. */
  pricingUrl: string
  homeUrl: string
  /** One sentence on what the product is, from its own pages. */
  what: string
  /** What their page says, quoted as fact with the page linked. */
  theySay: string[]
  /** Their own marketing numbers, marked as theirs. */
  theirClaims?: string[]
  /** Where they are genuinely ahead of us. */
  ahead: string[]
}

export const CHECKED = '21 December 2026'

export const COMPETITORS: Competitor[] = [
  {
    slug: 'applaunchpad',
    name: 'AppLaunchpad',
    domain: 'theapplaunchpad.com',
    pricingUrl: 'https://theapplaunchpad.com/pricing',
    homeUrl: 'https://theapplaunchpad.com/',
    what: 'A browser editor for App Store and Google Play screenshots: a drag-and-drop canvas, templates and device frames, with a mockup generator and an App Store tracker alongside it.',
    theySay: [
      'Free is $0: the drag-and-drop editor, 10 templates, 100+ graphics, 100 layouts, 70 fonts, scaling to all iOS and Android device sizes, and Pro features with limited exports.',
      'Pro is $10 a month billed annually, with a monthly/annual switch on the page that reads "save 33%": unlimited exports, 1,000+ templates, 10K+ graphics, 100+ layouts, 700+ fonts, latest devices, localization through an AI translator, a mockup generator, brand asset management and priority support.',
      'The pricing page shows two plans and no one-time purchase.',
    ],
    theirClaims: ['"Trusted by 1 million apps worldwide", on their pricing page.'],
    ahead: [
      'A thousand templates against our hundred.',
      'Localization through an AI translator, which we do not have at all.',
      'A mockup generator and other design tools bundled with the same account.',
      'Brand asset management and priority support on the paid plan.',
    ],
  },
  {
    slug: 'appscreens',
    name: 'AppScreens',
    domain: 'appscreens.com',
    pricingUrl: 'https://appscreens.com/pricing',
    homeUrl: 'https://appscreens.com/',
    what: 'A screenshot generator for iOS and Android with one responsive design, localization, AI captions, and upload straight to the stores.',
    theySay: [
      'Free is $0: essential iOS and Android sizes, up to 5 screens per project, 1 saved project, and Pro features shown with watermarks.',
      'Pro is $8.25 a month billed annually at $99.00: all device sizes, AI agents that can create, edit and upload through MCP, translation into 80+ languages, direct upload to App Store Connect and Google Play, 50 saved projects, 200+ Pro templates, a standard licence, AI captions and restyling, and advanced device frames including 3D.',
      'Scale is $15.00 a month billed annually at $180.00: an extended licence for client work, unlimited apps and saved projects, and up to 25 screens per project.',
    ],
    theirClaims: [
      '"2,800+ fully customizable templates", "14M+ screenshots exported" and "200K+ app professionals", on their home page.',
    ],
    ahead: [
      'Direct upload to App Store Connect and Google Play, which we do not do: you export and upload yourself.',
      'Localization into 80+ languages and AI-written captions.',
      'A far larger template library and 3D device frames.',
      'An agency licence and unlimited projects on the Scale plan.',
    ],
  },
  {
    slug: 'screenshots-pro',
    name: 'Screenshots Pro',
    domain: 'screenshots.pro',
    pricingUrl: 'https://screenshots.pro/pricing',
    homeUrl: 'https://screenshots.pro/',
    what: 'A panoramic screenshot editor for the App Store and Google Play, which says on its home page that no account is needed to use the editor.',
    theySay: [
      'Basic is $0 forever: the editor and downloads, all devices, all pre-made templates, all editor features, auto-save and smart export for all sizes.',
      'Standard is $19 a month: 3D angles, template storage, custom fonts, localization and a standard licence.',
      'Extended is $49 a month: API access, the right to charge end clients, and an extended licence.',
    ],
    theirClaims: ['A conversion uplift guarantee on its pricing page: an uplift or a refund.'],
    ahead: [
      '3D angles and custom font uploads.',
      'Localization and cloud template storage.',
      'An API and a client-work licence on Extended.',
    ],
  },
  {
    slug: 'previewed',
    name: 'Previewed',
    domain: 'previewed.app',
    pricingUrl: 'https://previewed.app/',
    homeUrl: 'https://previewed.app/',
    what: 'A mockup generator: 2D device mockups, 3D snapshots and 3D animations, made in the browser and aimed at store screenshots, promo images and video.',
    theySay: [
      'Lite is $0 free-forever: unlimited 2D exports at 720p under a CC attribution licence.',
      'Plus is $9.99 one time: ten exports at 1080p and above, 3D exports, video exports at 30fps and a commercial licence.',
      'Pro is $19 a month, billed $228 a year: unlimited exports, 3D exports, video exports at 60fps, a commercial licence and priority support.',
      'The page also lists team collaboration and template storage in the cloud.',
    ],
    ahead: [
      '3D snapshots and animations, which we do not render at all.',
      'Video exports for promo clips.',
      'Team collaboration and cloud storage for saved templates.',
      'A commercial licence on a $9.99 one-time plan, cheaper than any subscription here.',
    ],
  },
]

export const COMPETITOR_BY_SLUG = Object.fromEntries(COMPETITORS.map((c) => [c.slug, c]))

/** What we do and do not do, stated the same way on every comparison page. */
export const OURS = {
  do: [
    '100 templates, each a five-screen set, and 25 export sizes at their exact pixels.',
    'PNG per screen or a ZIP of the set, with no watermark and no export limit.',
    'No account, no email address and no card.',
    'Nothing uploaded: screenshots are decoded and composed in your browser, and projects are stored in this browser.',
    'A screenshot size checker and an alpha channel fixer, both free and both local.',
  ],
  dont: [
    'No direct upload to App Store Connect or Google Play.',
    'No localization, and no AI-written copy.',
    'No 3D mockups, no device animation and no video export.',
    'No team accounts, cloud storage or API.',
    'Four embedded typefaces, not a font upload.',
  ],
}
