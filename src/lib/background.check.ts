/** Proves the stack form and the preset form produce the same style, slide by slide. */
import { BACKGROUND_PRESETS, backgroundFor, stackFor } from './background'

const names = BACKGROUND_PRESETS.map((p) => p.name)
let checked = 0
let failures = 0
for (const name of names) {
  const legacy = backgroundFor(name, 0, 5)
  const choice = { preset: name }
  const stack = stackFor(choice)
  for (let i = 0; i < 5; i += 1) {
    const a = JSON.stringify(backgroundFor(name, i, 5))
    const b = JSON.stringify(backgroundFor({ preset: name }, i, 5))
    const c = JSON.stringify(backgroundFor({ preset: name, stack: stack ?? undefined }, i, 5))
    checked += 1
    if (a !== b || a !== c) {
      failures += 1
      console.log('MISMATCH', name, 'slide', i)
    }
  }
  if (!legacy) { failures += 1; console.log('NO STYLE', name) }
}
console.log(`${names.length} presets, ${checked} slide comparisons, ${failures} mismatches`)
if (failures) throw new Error(`${failures} mismatches`)
