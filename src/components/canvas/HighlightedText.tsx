import { Fragment, createContext, useContext, type ReactNode } from 'react'
import type { Highlight } from '../../types'
import { activeHighlight, highlightPaint, splitRun, type HighlightGround } from '../../lib/highlight'

/**
 * The screen's highlight, offered to every text block inside the composition.
 * A layout's headline is drawn in a dozen places, so the highlight travels by
 * context rather than by a prop on each of them.
 */
const Ctx = createContext<{ hl: Highlight; ground: HighlightGround } | null>(null)

export function HighlightProvider({
  highlight,
  ground,
  children,
}: {
  highlight?: Highlight | null
  ground: HighlightGround
  children: ReactNode
}) {
  const hl = activeHighlight(highlight ?? undefined)
  if (!hl) return <>{children}</>
  return <Ctx.Provider value={{ hl, ground }}>{children}</Ctx.Provider>
}

export function useHighlight(): Highlight | null {
  return useContext(Ctx)?.hl ?? null
}

/**
 * Draws `text` with `highlight.run` sitting on the bar, stroke or block.
 * Returns the plain string when there is no run, or when the run is not in
 * this string, so a headline that has been retyped simply stops highlighting.
 */
export function HighlightedText({
  text,
  highlight,
  ground,
  enabled = true,
}: {
  text: string
  highlight?: Highlight | null
  ground?: HighlightGround
  enabled?: boolean
}) {
  const ctx = useContext(Ctx)
  const hl = activeHighlight(highlight ?? ctx?.hl ?? undefined)
  const g = ground ?? ctx?.ground
  if (!enabled || !hl || !g) return <>{text}</>
  const segments = splitRun(text, hl.run)
  if (!segments.some((s) => s.hit)) return <>{text}</>
  const paint = highlightPaint(hl, g)
  return (
    <>
      {segments.map((s, i) =>
        s.hit ? (
          <span key={i} data-highlight={hl.style} style={paint.mark}>
            {s.text}
          </span>
        ) : (
          <Fragment key={i}>{s.text}</Fragment>
        ),
      )}
    </>
  )
}
