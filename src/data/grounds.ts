/**
 * Which templates stand on a photograph.
 *
 * The manifest names a file per template; this list is the subset that beat the
 * painted fill against the card's own reference. Everything else stays painted,
 * and the record says which, so the choice is visible rather than implied.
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
  // partial matches kept only if the card reads closer to its reference
  '27': '27',
  '35': '35',
  '42': '42',
  '45': '45',
  '68': '68',
  '70': '70',
  '72': '72',
  '75': '75',
  '77': '77',
  '79': '79',
  '82': '82',
  '83': '83',
  '88': '88',
  '89': '89',
  '92': '92',
}

/** Left painted on purpose, with the reason from the sourcing notes. */
export const GROUND_REVERTED: Record<string, string> = {
  '95': 'blurred warm light, not a metal surface',
  '97': 'solid blue paper; the card needs cream with a blue block',
  '98': 'a heart-shaped tape prop the design did not ask for',
  '100': 'crumpled paper where the brief wants flat',
}
