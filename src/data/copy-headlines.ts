import { generateSet } from '../lib/launchset-copy.js'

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

export const HEADLINES: Record<string, string[]> = Object.fromEntries(
  SET.templates.map((t) => [
    typeof t.template === 'string' ? t.template : t.template.id,
    t.slides.map((s) => s.headline),
  ]),
)
