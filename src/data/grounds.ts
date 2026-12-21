/**
 * Which templates stand on a photograph, and how each photograph is graded.
 *
 * The manifest names a file per template; this file records the subset that beat
 * the painted fill against the card's own reference, the grade each one needs,
 * and the reason for anything left painted. The grade is a record field, not
 * baked into the file, so it can change without touching the image.
 *
 * Licences: Unsplash License and Pexels License, both free for commercial use,
 * no attribution required. Files are 2400 px on the long side, so nothing is
 * upscaled at the 1320x2868 export.
 */
export const GROUND_PHOTO: Record<string, string> = {
  // strong matches, from the sourcing notes
  '31': '31',
  '57': '57',
  '65': '65',
  '67': '67',
  '94': '94',
  '69': '69',
  '73': '73',
  '87': '87',
  '91': '91',
  '99': '99',
  // partial matches kept after the design agent checked them against their references
  '27': '27',
  '45': '45',
  '68': '68',
  '70': '70',
  '75': '75',
  '77': '77',
  '82': '82',
  '88': '88',
  // photographed paper and stone grounds for cards whose reference is a
  // photograph of a surface: edge-to-edge (83) and side-label (92). Both files
  // were sourced and licensed with the rest; neither was wired until now.
  '83': '83',
  '92': '92',
  // grey plaster and stone surfaces: cast-relief (76), painted-wall (85),
  // split-stone (71). Each reference is a photograph of a mottled grey wall or
  // floor, so each card gets one rather than a flat fill pretending to be one.
  '71': '71',
  '76': '76',
  '85': '85',
}

/** A CSS filter plus an optional overlay, per template. */
export const GROUND_GRADE: Record<string, { filter?: string; overlay?: string; note: string }> = {
  '27': { filter: 'sepia(0.22) saturate(1.12) brightness(1.05)', note: 'warm to ivory, grain kept' },
  '42': { filter: 'saturate(0.22) hue-rotate(228deg) brightness(0.96) contrast(1.06)', note: 'cool to grey-violet, warm patches killed' },
  '68': { filter: 'sepia(0.28) saturate(1.14) brightness(1.05)', note: 'cool grey paper warmed to cream, grid pitch kept' },
  '70': {
    filter: 'contrast(1.28) saturate(0.45) sepia(0.18)',
    overlay:
      'linear-gradient(168deg, rgba(226,214,186,0.55) 0%, rgba(226,214,186,0.15) 46%, rgba(96,104,72,0.5) 54%, rgba(96,104,72,0.62) 100%)',
    note: 'duotone, pale sand above the ridge and olive below, split on the diagonal',
  },
  '75': { filter: 'saturate(0.32) brightness(1.1) contrast(0.98)', note: 'desaturated, tan lifted toward off-white' },
  '77': { filter: 'grayscale(1) sepia(0.34) contrast(1.18) brightness(1.06)', note: 'monochrome sepia panel, treeline contrast raised, sky lifted' },
  '82': { filter: 'saturate(0.28) hue-rotate(196deg) brightness(1.03) contrast(1.12)', note: 'cooled to grey, warm cast dropped, fold edges raised' },
  '88': { filter: 'saturate(0.42) brightness(1.09)', note: 'beige lifted to cream and desaturated' },
  '45': { note: 'kept as is' },
}

/** Left painted on purpose, with the reason. */
export const GROUND_REVERTED: Record<string, string> = {
  '92': 'coarse basket weave reads as visual noise at card scale, and the reference is a fabric with a label on it',
  '35': 'pale sheet with a printed grid the reference does not have, and too light to carry black type',
  '72': 'random scatter of mixed dots with no fade, reads as noise',
  '79': 'blurred multicolour pile rather than three offset sheets',
  '83': 'sparse embossed dots, not a dense halftone field',
  '89': 'thick stack seen edge-on, not a single cut sheet',
  '95': 'blurred warm light, not a metal surface',
  '97': 'solid blue paper; the card needs cream with a blue block',
  '98': 'a heart-shaped tape prop the design did not ask for',
  '100': 'crumpled paper where the brief wants flat',
}
