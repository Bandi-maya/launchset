import type { FinishId } from './data/frame-finishes'

export type Platform = 'ios' | 'android' | 'tablet' | 'unknown'

export type FormatId = string

export type DeviceClass = 'phone' | 'tablet' | 'desktop'

export type AppCategory =
  | 'Productivity'
  | 'Finance'
  | 'Health'
  | 'Education'
  | 'Photo'
  | 'Social'
  | 'Travel'
  | 'Business'
  | 'Lifestyle'
  | 'Other'

export interface Format {
  id: FormatId
  label: string
  short: string
  platform: 'ios' | 'android' | 'social'
  kind: 'phone' | 'tablet' | 'feature' | 'social'
  family: 'appstore' | 'play' | 'social'
  w: number
  h: number
  note: string
}

export type LayoutId =
  | 'spotlight'
  | 'panorama'
  | 'duo'
  | 'bold'
  | 'frame'
  | 'band'
  | 'split'
  | 'cards'
  | 'handheld'
  | 'label'

export type DeviceStyle = 'framed' | 'bare'

/** Every face the type panel offers. Ids are persisted, so they never change. */
export type FontId =
  | 'geist'
  | 'inter'
  | 'space'
  | 'archivo'
  | 'bricolage'
  | 'outfit'
  | 'source-sans'
  | 'oswald'
  | 'nunito'
  | 'martian-mono'
  | 'newsreader'
  | 'playfair'
  | 'bodoni-moda'
  | 'fraunces'
  | 'cormorant'
  | 'anybody'

/**
 * A run of words inside a headline, drawn on top of a bar, a marker stroke or a
 * block. The run is matched case-insensitively against the headline text, so it
 * survives a headline being retyped or a template's own copy being swapped.
 */
export interface Highlight {
  /** The words to cover. Empty means no highlight. */
  run: string
  style: 'bar' | 'marker' | 'block'
  /** Colour role, resolved against the screen's palette. */
  tone: 'accent' | 'ink' | 'custom'
  /** Used when tone is custom. */
  color?: string
  /** Whether the words are also set in the accent colour. */
  ink: boolean
}

export interface Palette {
  id: string
  name: string
  bg: [string, string]
  angle: number
  ink: string
  inkSoft: string
  accent: string
  device: string
  glow: string
  tone: 'light' | 'dark'
}

export type LayerType = 'text' | 'pill'

/** A free-positioned element on top of the composition. */
export interface Layer {
  id: string
  type: LayerType
  text: string
  /** Left edge, 0..1 of the canvas width. */
  x: number
  /** Top edge, 0..1 of the canvas height. */
  y: number
  /** Font size for text, box height for a pill, as a fraction of the canvas width. */
  size: number
  color: 'ink' | 'soft' | 'accent'
  align: 'left' | 'center' | 'right'
  /** Switched off with the eye in the Layers tab. */
  hidden?: boolean
  /** Kept from being picked or dragged on the canvas. */
  locked?: boolean
}

export type ElementRole = 'headline' | 'caption' | 'device' | 'photo' | 'icon' | 'label' | 'shape'

/**
 * A real object on a slide. Colour is a role reference, never a hex, so a palette
 * change recolours everything without touching geometry or text.
 */
export interface SlideElement {
  id: string
  role: ElementRole
  /** False until the user moves, resizes, retypes or restyles it. */
  touched?: boolean
  /** Geometry in canvas fractions. */
  x: number
  y: number
  w: number
  h: number
  rotate?: number
  text?: string
  /** Font size as a fraction of canvas width. */
  size?: number
  weight?: number
  align?: 'left' | 'center' | 'right'
  font?: 'head' | 'body' | 'mono'
  italic?: boolean
  /** Captured type metrics, stored exactly as the renderer computed them. */
  textTransform?: string
  lineHeight?: number
  tracking?: number
  colorRole?: 'type' | 'accent' | 'base'
  colorVariant?: 'strong' | 'soft'
  /** Fit-to-width on by default; the user can turn it off per text block. */
  fit?: boolean
  /** Device contents: the screenshot, or a drawn mock when there is none. */
  imageId?: string
  mock?: string
  photo?: string
  label?: string
}

/**
 * A part of the screen itself, as the Layers tab lists it. The first five are the
 * screen's own structure; layers the user adds are listed by their own id.
 */
export type ScreenPartId = 'headline' | 'sub' | 'screenshot' | 'background' | 'layers'

export interface ScreenDoc {
  id: string
  imageId: string
  headline: string
  sub: string
  /** Parts switched off with the eye in the Layers tab. The screen keeps its text. */
  hiddenParts?: ScreenPartId[]
  /** Parts that cannot be picked or dragged on the canvas until unlocked. */
  lockedParts?: ScreenPartId[]
  layoutId?: LayoutId
  paletteId?: string
  layers?: Layer[]
  /** Background image behind the composition, from the project's uploads. */
  bgImageId?: string
  bgImageOpacity?: number
  /** Colour roles this screen overrides. */
  colors?: { bg?: string; ink?: string; accent?: string }
  /** When present, these objects are the truth for this slide. */
  elements?: SlideElement[]
  /** A run of words in this slide's headline, drawn on a bar or a marker stroke. */
  highlight?: Highlight
}

export interface IconSettings {
  style: 'monogram' | 'screenshot'
  /** Background role: palette gradient, palette solid, or an explicit colour. */
  background: 'gradient' | 'solid' | 'custom'
  customBg: string
  /** Corner radius as a fraction of the icon size. */
  radius: number
  /** Artwork scale inside the icon. */
  scale: number
}

export interface ListingCopy {
  name: string
  subtitle: string
  keywords: string
  promo: string
  description: string
  whatsNew: string
}

export interface SiteSettings {
  headline: string
  sub: string
  ctaLabel: string
  ctaUrl: string
  features: string[]
  showScreens: number
}

export interface LocaleEntry {
  code: string
  label: string
  /** One headline per screen, in the set's order. */
  headlines: string[]
}

export interface GraphicsSettings {
  formatIds: FormatId[]
  templateId: LayoutId
  screenCount: number
}

export interface Doc {
  version: 1
  id: string
  name: string
  appName: string
  prompt: string
  platform: Platform
  formatId: FormatId
  layoutId: LayoutId
  paletteId: string
  customPalette: Palette | null
  gradient: boolean
  deviceStyle: DeviceStyle
  /** Device style per export format, when a format needs its own. */
  deviceByFormat?: Record<string, DeviceStyle>
  /** Metal finish for the device frame. Absent means graphite, the drawn body. */
  deviceFinish?: FinishId
  /** Presentation angle in degrees. Exported as set; 0 is dead-on. */
  deviceAngle?: number
  /** Pitch that pairs with the angle. Absent derives it from the angle. */
  devicePitch?: number
  /** A background the user chose. Absent means the template paints its own ground. */
  /** A named preset, or a stack the user built. See lib/background.ts. */
  background?: { preset: string; stack?: import('./lib/background').BackgroundStack; scope?: 'slide' | 'set' }
  fontId: FontId
  /** Headline weight, clamped to the range the chosen face carries. */
  fontWeight?: number
  /** The element a template's art direction names, drawn behind the type. */
  decor?: string
  /** The template this project was started from; its rhythm drives the slides. */
  templateId?: string
  screens: ScreenDoc[]
  /** Style snapshots: the directions a set can be compared in. */
  directions?: Array<{
    id: string
    name: string
    layoutId: LayoutId
    paletteId: string
    fontId: FontId
    gradient: boolean
    deviceStyle: DeviceStyle
  }>
  activeDirection?: string
  /** App metadata the user set on the Details step. Drives copy and icon defaults. */
  category?: AppCategory
  appContext?: string
  logoDataUrl?: string
  deviceClass?: DeviceClass
  icon?: IconSettings
  listing?: ListingCopy
  site?: SiteSettings
  locales?: LocaleEntry[]
  graphics?: GraphicsSettings
  createdAt: string
  updatedAt: string
}

export interface ImageMeta {
  id: string
  name: string
  w: number
  h: number
  platform: Platform
  dataUrl: string
}

export interface SavedProject {
  doc: Doc
  images: Record<string, ImageMeta>
  savedAt: string
}
