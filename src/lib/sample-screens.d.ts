export const SCREENS: Array<{ id: string; category: string; name: string; mode: string; html: string }>
export const CSS: string
export const SCREEN_WIDTH: number
export const SCREEN_HEIGHT: number
export const CATEGORIES: string[]
export const FOCAL: Record<string, number>
export function screenMarkup(id: string): string
export function screenIds(): string[]
export function mountScreen(el: HTMLElement, id: string, width?: number): number
export function renderScreenDocument(id: string, opts?: { width?: number; background?: string }): string
export function injectStyles(doc?: Document): void
export function cropPosition(id: string, box: { width?: number; height: number }): string
