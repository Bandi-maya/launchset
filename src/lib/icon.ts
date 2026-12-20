import type { Doc, IconSettings } from '../types'
import { resolvePalette } from '../data/palettes'

export const ICON_SIZES = [
  { size: 1024, name: 'ios-1024', note: 'App Store' },
  { size: 180, name: 'ios-180', note: 'iPhone @3x' },
  { size: 167, name: 'ipad-167', note: 'iPad Pro' },
  { size: 152, name: 'ipad-152', note: 'iPad @2x' },
  { size: 120, name: 'ios-120', note: 'iPhone @2x' },
  { size: 87, name: 'ios-87', note: 'Settings @3x' },
  { size: 80, name: 'ios-80', note: 'Spotlight @2x' },
  { size: 76, name: 'ipad-76', note: 'iPad @1x' },
  { size: 60, name: 'ios-60', note: 'Notification @3x' },
  { size: 58, name: 'ios-58', note: 'Settings @2x' },
  { size: 40, name: 'ios-40', note: 'Spotlight @1x' },
  { size: 29, name: 'ios-29', note: 'Settings @1x' },
  { size: 20, name: 'ios-20', note: 'Notification @1x' },
  { size: 512, name: 'android-512', note: 'Play Store' },
  { size: 192, name: 'android-192', note: 'Launcher xxxhdpi' },
  { size: 144, name: 'android-144', note: 'Launcher xxhdpi' },
  { size: 96, name: 'android-96', note: 'Launcher xhdpi' },
  { size: 72, name: 'android-72', note: 'Launcher hdpi' },
  { size: 48, name: 'android-48', note: 'Launcher mdpi' },
  { size: 32, name: 'web-32', note: 'Favicon' },
  { size: 16, name: 'web-16', note: 'Favicon small' },
]

export function defaultIcon(_doc: Doc): IconSettings {
  return { style: 'monogram', background: 'gradient', customBg: '#111827', radius: 0.22, scale: 0.52 }
}

/** Up to two letters, from the app name the user set. */
export function monogram(doc: Doc): string {
  const words = doc.appName.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return ''
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

export function iconBackground(doc: Doc, icon: IconSettings): string {
  const palette = resolvePalette(doc)
  if (icon.background === 'custom') return icon.customBg
  if (icon.background === 'solid') return typeof palette.bg === 'string' ? palette.bg : palette.bg[0]
  return `linear-gradient(${palette.angle}deg, ${palette.bg[0]}, ${palette.bg[1]})`
}

/** Downscale the 1024 master to one size, keeping it crisp on white backgrounds. */
export async function resizePng(master: Blob, size: number): Promise<Blob> {
  const bitmap = await createImageBitmap(master)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no 2d context')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, size, size)
  bitmap.close()
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('empty png'))), 'image/png')
  })
}
