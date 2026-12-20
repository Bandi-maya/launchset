import { generateSet } from '../lib/launchset-copy.js'
import AUTHORED from './copy-authored.json'

/**
 * Headlines come from the copy engine, not from the record. The engine writes
 * real lines (its own breaks are kept, never re-wrapped here), and the cover is
 * scaled so its tallest line reaches the measured box height.
 *
 * The project name is a stand-in until the user's own screenshots feed the
 * reader; the shape of each headline is what the renderer needs now.
 */
// The engine throws on an empty read ("Cannot read properties of undefined
// (reading 'words')"), so it gets the labels a finance project would produce.
const SET = generateSet({
  projectName: 'Tally',
  lines: ['Total balance', 'Send money', 'Budget', 'Split the bill'],
}) as {
  templates: Array<{ template: { id: string } | string; slides: Array<{ headline: string }> }>
}

const ENGINE: Record<string, string[]> = Object.fromEntries(
  SET.templates.map((t) => [
    typeof t.template === 'string' ? t.template : t.template.id,
    t.slides.map((s) => s.headline),
  ]),
)

/**
 * Authored headlines land here as data, keyed by template id, one entry per
 * slide, in the same shape the engine produces. Nothing else has to change when
 * they arrive: an authored line wins over the engine's, slide by slide, and a
 * template the authored file does not name keeps its engine copy.
 *
 * The engine writes from four placeholder input lines, which is why it can emit
 * the same phrase twice ("Total balance / by total balance") and why many cards
 * share words. Authored copy exists to replace it card by card, not all at once.
 */
export const HEADLINES: Record<string, string[]> = { ...ENGINE }
for (const [id, lines] of Object.entries(AUTHORED as Record<string, string[]>)) {
  if (!Array.isArray(lines) || !lines.length) continue
  const engine = ENGINE[id] ?? []
  HEADLINES[id] = engine.map((line, i) => lines[i] ?? line)
  for (let i = engine.length; i < lines.length; i += 1) HEADLINES[id][i] = lines[i]
}
