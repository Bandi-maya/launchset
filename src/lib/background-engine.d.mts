export function render(
  stack: unknown,
  index: number,
  count: number,
): { style: Record<string, string>; tone: string; ink: string; provenance: unknown }
export function renderSet(stack: unknown, count: number): Array<{ style: Record<string, string>; tone: string; ink: string }>
export function validate(stack: unknown): { ok: boolean; warnings: string[] }
