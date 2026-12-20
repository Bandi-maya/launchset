import type { FontId } from '../types'
import geistUrl from '../assets/fonts/geist-normal.woff2?url'
import interUrl from '../assets/fonts/inter-normal.woff2?url'
import playfairUrl from '../assets/fonts/playfair-normal.woff2?url'
import playfairItalicUrl from '../assets/fonts/playfair-italic.woff2?url'
import spaceUrl from '../assets/fonts/space-normal.woff2?url'
import archivoUrl from '../assets/fonts/archivo-variable.woff2?url'
import archivoItalicUrl from '../assets/fonts/archivo-italic-variable.woff2?url'
import bricolageUrl from '../assets/fonts/bricolage-grotesque-variable.woff2?url'
import outfitUrl from '../assets/fonts/outfit-variable.woff2?url'
import sourceSansUrl from '../assets/fonts/source-sans-3-variable.woff2?url'
import oswaldUrl from '../assets/fonts/oswald-variable.woff2?url'
import nunitoUrl from '../assets/fonts/nunito-variable.woff2?url'
import martianUrl from '../assets/fonts/martian-mono-variable.woff2?url'
import newsreaderUrl from '../assets/fonts/newsreader-variable.woff2?url'
import newsreaderItalicUrl from '../assets/fonts/newsreader-italic-variable.woff2?url'
import bodoniUrl from '../assets/fonts/bodoni-moda-variable.woff2?url'
import bodoniItalicUrl from '../assets/fonts/bodoni-moda-italic-variable.woff2?url'
import frauncesUrl from '../assets/fonts/fraunces-variable.woff2?url'
import frauncesItalicUrl from '../assets/fonts/fraunces-italic-variable.woff2?url'
import cormorantUrl from '../assets/fonts/cormorant-garamond-variable.woff2?url'
import anybodyUrl from '../assets/fonts/anybody-variable.woff2?url'
import anybodyItalicUrl from '../assets/fonts/anybody-italic-variable.woff2?url'

/**
 * The faces the type panel offers. Sixteen, grouped by classification so the
 * list reads as a choice rather than sixteen rows of the same letters.
 *
 * Every face is a variable font whose weight axis covers the four weights the
 * panel exposes (400 to 700), so a weight is never a promise the file cannot
 * keep. Licence for each is recorded in `font-licences.json`; the licence text
 * itself sits next to the file in `src/assets/fonts/LICENCES/`.
 */
export type FaceClass = 'Grotesque' | 'Geometric' | 'Humanist' | 'Condensed' | 'Rounded' | 'Monospace' | 'Serif' | 'Display'

export interface Face {
  id: FontId
  name: string
  /** The @font-face family name, and the stack the canvas draws with. */
  family: string
  css: string
  cls: FaceClass
  /** The weight axis range the file actually carries. */
  weights: [number, number]
  /** Default headline weight for this face. */
  weight: number
  /**
   * Minimum line height this face can be set at without one line's descenders
   * touching the next line's caps, measured as cap height plus descender from
   * the file. The ten layouts were drawn for the four grotesques at 1.02 to
   * 1.12, so those four keep 1.0 here and draw exactly as before; a face with a
   * taller ink box gets the floor it needs.
   */
  leading: number
  tracking: string
  /** What the specimen shows, chosen per face so sixteen tiles do not look alike. */
  specimen: string
  /** One line: what that specimen is meant to show. */
  specimenNote: string
  /** Key into font-licences.json. */
  licence: string
  file: { normal: string; italic?: string }
  /** Variable axes carried by the file, in file order. */
  axes: string[]
  /** Added by the type lane; the first four were already in the app. */
  added: boolean
}

export const FONT_WEIGHTS = [400, 500, 600, 700] as const
export type FontWeight = (typeof FONT_WEIGHTS)[number]

export const FACES: Face[] = [
  {
    id: 'geist',
    name: 'Geist',
    family: 'Geist',
    css: '"Geist", system-ui, sans-serif',
    cls: 'Grotesque',
    weights: [100, 900],
    weight: 600,
    leading: 1.0,
    tracking: '-0.03em',
    specimen: 'Rg',
    specimenNote: 'Neutral grotesque: flat terminals, tight apertures.',
    licence: 'geist',
    file: { normal: geistUrl },
    axes: ['wght'],
    added: false,
  },
  {
    id: 'inter',
    name: 'Inter',
    family: 'Inter',
    css: '"Inter", system-ui, sans-serif',
    cls: 'Grotesque',
    weights: [100, 900],
    weight: 600,
    leading: 1.0,
    tracking: '-0.028em',
    specimen: 'Il1 0O',
    specimenNote: 'UI grotesque: tall x-height, digits that cannot be misread.',
    licence: 'inter',
    file: { normal: interUrl },
    axes: ['wght'],
    added: false,
  },
  {
    id: 'space',
    name: 'Space Grotesk',
    family: 'Space Grotesk',
    css: '"Space Grotesk", system-ui, sans-serif',
    cls: 'Grotesque',
    weights: [300, 700],
    weight: 600,
    leading: 1.0,
    tracking: '-0.02em',
    specimen: 'g ß',
    specimenNote: 'Grotesque with a mind of its own: single-storey g, wide ß.',
    licence: 'spacegrotesk',
    file: { normal: spaceUrl },
    axes: ['wght'],
    added: false,
  },
  {
    id: 'archivo',
    name: 'Archivo',
    family: 'Archivo',
    css: '"Archivo", system-ui, sans-serif',
    cls: 'Grotesque',
    weights: [100, 900],
    weight: 700,
    leading: 1.0,
    tracking: '-0.03em',
    specimen: 'Rw',
    specimenNote: 'Workhorse grotesque: sturdy diagonals, a width axis to push.',
    licence: 'archivo',
    file: { normal: archivoUrl, italic: archivoItalicUrl },
    axes: ['wght', 'wdth'],
    added: true,
  },
  {
    id: 'bricolage',
    name: 'Bricolage Grotesque',
    family: 'Bricolage Grotesque',
    css: '"Bricolage Grotesque", system-ui, sans-serif',
    cls: 'Grotesque',
    weights: [200, 800],
    weight: 600,
    leading: 1.0,
    tracking: '-0.03em',
    specimen: '&Qu',
    specimenNote: 'Tight, slightly awkward display grotesque with a real ampersand.',
    licence: 'bricolagegrotesque',
    file: { normal: bricolageUrl },
    axes: ['opsz', 'wght', 'wdth'],
    added: true,
  },
  {
    id: 'outfit',
    name: 'Outfit',
    family: 'Outfit',
    css: '"Outfit", system-ui, sans-serif',
    cls: 'Geometric',
    weights: [100, 900],
    weight: 600,
    leading: 1.0,
    tracking: '-0.025em',
    specimen: 'Ogo',
    specimenNote: 'Geometric: near-circular O, pointed apex.',
    licence: 'outfit',
    file: { normal: outfitUrl },
    axes: ['wght'],
    added: true,
  },
  {
    id: 'source-sans',
    name: 'Source Sans 3',
    family: 'Source Sans 3',
    css: '"Source Sans 3", system-ui, sans-serif',
    cls: 'Humanist',
    weights: [200, 900],
    weight: 700,
    leading: 1.13,
    tracking: '-0.02em',
    specimen: 'aeg',
    specimenNote: 'Humanist: open apertures, calligraphic stroke endings.',
    licence: 'sourcesans3',
    file: { normal: sourceSansUrl },
    axes: ['wght'],
    added: true,
  },
  {
    id: 'oswald',
    name: 'Oswald',
    family: 'Oswald',
    css: '"Oswald", system-ui, sans-serif',
    cls: 'Condensed',
    weights: [200, 700],
    weight: 600,
    leading: 1.18,
    tracking: '-0.01em',
    specimen: 'TALL',
    specimenNote: 'Condensed: fits a long word in a narrow column.',
    licence: 'oswald',
    file: { normal: oswaldUrl },
    axes: ['wght'],
    added: true,
  },
  {
    id: 'nunito',
    name: 'Nunito',
    family: 'Nunito',
    css: '"Nunito", system-ui, sans-serif',
    cls: 'Rounded',
    weights: [200, 1000],
    weight: 700,
    leading: 1.13,
    tracking: '-0.02em',
    specimen: 'aeo',
    specimenNote: 'Rounded: soft terminals, friendly without being childish.',
    licence: 'nunito',
    file: { normal: nunitoUrl },
    axes: ['wght'],
    added: true,
  },
  {
    id: 'martian-mono',
    name: 'Martian Mono',
    family: 'Martian Mono',
    css: '"Martian Mono", ui-monospace, monospace',
    cls: 'Monospace',
    weights: [100, 800],
    weight: 500,
    leading: 1.07,
    tracking: '-0.04em',
    specimen: '0O1',
    specimenNote: 'Monospace: wide, squared, digits that read as data.',
    licence: 'martianmono',
    file: { normal: martianUrl },
    axes: ['wght', 'wdth'],
    added: true,
  },
  {
    id: 'newsreader',
    name: 'Newsreader',
    family: 'Newsreader',
    css: '"Newsreader", Georgia, serif',
    cls: 'Serif',
    weights: [200, 800],
    weight: 500,
    leading: 1.0,
    tracking: '-0.015em',
    specimen: 'Rg',
    specimenNote: 'Editorial serif: sharp serifs, optical sizes down to text.',
    licence: 'newsreader',
    file: { normal: newsreaderUrl, italic: newsreaderItalicUrl },
    axes: ['wght', 'opsz'],
    added: true,
  },
  {
    id: 'playfair',
    name: 'Playfair Display',
    family: 'Playfair Display',
    css: '"Playfair Display", Georgia, serif',
    cls: 'Serif',
    weights: [400, 900],
    weight: 500,
    leading: 1.0,
    tracking: '-0.02em',
    specimen: 'O',
    specimenNote: 'High-contrast transitional: thick stems, hairline joins.',
    licence: 'playfairdisplay',
    file: { normal: playfairUrl, italic: playfairItalicUrl },
    axes: ['wght'],
    added: false,
  },
  {
    id: 'bodoni-moda',
    name: 'Bodoni Moda',
    family: 'Bodoni Moda',
    css: '"Bodoni Moda", Didot, serif',
    cls: 'Serif',
    weights: [400, 900],
    weight: 500,
    leading: 1.23,
    tracking: '-0.015em',
    specimen: 'O',
    specimenNote: 'Didone: flat, unbracketed serifs and the most contrast here.',
    licence: 'bodonimoda',
    file: { normal: bodoniUrl, italic: bodoniItalicUrl },
    axes: ['wght', 'opsz'],
    added: true,
  },
  {
    id: 'fraunces',
    name: 'Fraunces',
    family: 'Fraunces',
    css: '"Fraunces", Georgia, serif',
    cls: 'Serif',
    weights: [100, 900],
    weight: 600,
    leading: 1.02,
    tracking: '-0.02em',
    specimen: '&g',
    specimenNote: 'Soft display serif with a wonky streak: a headline face, not a text face.',
    licence: 'fraunces',
    file: { normal: frauncesUrl, italic: frauncesItalicUrl },
    axes: ['wght', 'opsz'],
    added: true,
  },
  {
    id: 'cormorant',
    name: 'Cormorant Garamond',
    family: 'Cormorant Garamond',
    css: '"Cormorant Garamond", Garamond, serif',
    cls: 'Serif',
    weights: [300, 700],
    weight: 500,
    leading: 1.0,
    tracking: '-0.01em',
    specimen: 'Qu',
    specimenNote: 'Light display serif: fine strokes, small x-height, airy lines.',
    licence: 'cormorantgaramond',
    file: { normal: cormorantUrl },
    axes: ['wght'],
    added: true,
  },
  {
    id: 'anybody',
    name: 'Anybody',
    family: 'Anybody',
    css: '"Anybody", system-ui, sans-serif',
    cls: 'Display',
    weights: [100, 900],
    weight: 700,
    leading: 1.0,
    tracking: '-0.03em',
    specimen: 'WA',
    specimenNote: 'Heavy display: extreme weights and widths for a poster line.',
    licence: 'anybody',
    file: { normal: anybodyUrl, italic: anybodyItalicUrl },
    axes: ['wght', 'wdth'],
    added: true,
  },
]

export const FACE_BY_ID: Record<string, Face> = Object.fromEntries(FACES.map((f) => [f.id, f]))

/** The panel's groups, in reading order. A class with no face is not listed. */
export const FACE_GROUPS: Array<{ cls: FaceClass; blurb: string }> = [
  { cls: 'Grotesque', blurb: 'Neutral to characterful sans' },
  { cls: 'Geometric', blurb: 'Built from circles' },
  { cls: 'Humanist', blurb: 'Calligraphic bones' },
  { cls: 'Condensed', blurb: 'Narrow, tall' },
  { cls: 'Rounded', blurb: 'Soft terminals' },
  { cls: 'Monospace', blurb: 'Fixed width' },
  { cls: 'Serif', blurb: 'Editorial to Didone' },
  { cls: 'Display', blurb: 'Poster weight' },
]

export type FontOption = Face

export function faceFor(id: string): Face {
  return FACE_BY_ID[id] ?? FACES[0]
}

/** Kept for the call sites that ask for a font option by id. */
export const fontFor = faceFor

/** The weights this face can actually draw, narrowed to the panel's set. */
export function weightsFor(face: Face): number[] {
  return FONT_WEIGHTS.filter((w) => w >= face.weights[0] && w <= face.weights[1])
}

export function clampWeight(face: Face, weight: number | undefined): number {
  if (!weight) return face.weight
  return Math.min(face.weights[1], Math.max(face.weights[0], weight))
}
