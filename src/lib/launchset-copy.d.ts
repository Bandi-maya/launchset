export function generateSet(opts: { projectName?: string; lines?: string[] }): {
  templates: Array<{ template: string; slides: Array<{ headline: string; sub?: string; features?: string[]; cta?: string }> }>
}
export function generateCopy(opts: { projectName?: string; lines?: string[]; templateId: string; slideIndex?: number }): { headline: string; sub?: string }
export function classifyProject(opts: { projectName?: string; lines?: string[] }): { category: string; confidence: number }
export function templateFit(category: string): Array<{ id: string; score: number }>
export function shapeProblems(templateId: string, line: string): string[]
export const HEADLINE_SHAPES: Record<string, { kind: string; words: number[] }>
