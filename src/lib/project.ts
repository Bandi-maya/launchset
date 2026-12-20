import type { Doc, FormatId, ImageMeta, Platform, ScreenDoc } from '../types'
import { headlineFor } from '../data/copy'

export function uid(prefix = 'scr'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}

export function defaultFormatFor(platform: Platform): FormatId {
  if (platform === 'android') return 'android-phone'
  if (platform === 'tablet') return 'ipad-13'
  return 'ios-69'
}

export function slug(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'launchset'
  )
}

export function screensFrom(images: ImageMeta[], startIndex = 0): ScreenDoc[] {
  return images.map((img, i) => ({
    id: uid(),
    imageId: img.id,
    headline: headlineFor(startIndex + i),
    sub: '',
  }))
}

export function newDoc(input: {
  appName: string
  prompt: string
  platform: Platform
  images: ImageMeta[]
}): Doc {
  const now = new Date().toISOString()
  return {
    version: 1,
    id: uid('prj'),
    name: input.appName.trim() || 'Untitled set',
    // A prompt sets layout, theme and typeface. It never names the app.
    appName: input.appName.trim(),
    prompt: input.prompt,
    platform: input.platform,
    formatId: defaultFormatFor(input.platform),
    layoutId: 'spotlight',
    paletteId: 'midnight',
    customPalette: null,
    gradient: true,
    deviceStyle: 'framed',
    fontId: 'geist',
    screens: screensFrom(input.images),
    createdAt: now,
    updatedAt: now,
  }
}

export function deriveName(prompt: string, files: ImageMeta[]): string {
  const cleaned = prompt
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/^(set of|screenshots?|screens?)\s+(for|of)\s+/i, '')
    .replace(/[.!?]+$/, '')
    .trim()
  if (cleaned.length >= 3) {
    const words = cleaned.split(/\s+/).slice(0, 5).join(' ')
    return words.charAt(0).toUpperCase() + words.slice(1)
  }
  const fromFile = files[0]?.name.replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ')
  if (fromFile && fromFile.length > 2) return fromFile.charAt(0).toUpperCase() + fromFile.slice(1)
  return 'Untitled set'
}
