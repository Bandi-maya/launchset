import { useEffect, useRef } from 'react'
import type { Doc, FormatId, ImageMeta } from '../../types'
import { FORMAT_BY_ID } from '../../data/formats'
import { ScreenCanvas } from '../canvas/ScreenCanvas'
import { drawableView } from '../../lib/parts'

/**
 * Off-screen renderer. The same component that draws the canvas draws the export,
 * at the target format's exact pixel size, from the same view the canvas draws:
 * `drawableView` removes the parts switched off in the Layers tab, so the file
 * cannot contain a part the artboard is not showing.
 */
export function ExportStage({
  doc,
  images,
  stage,
  onReady,
}: {
  doc: Doc
  images: Record<string, ImageMeta>
  stage: { formatId: FormatId; index: number; headline?: string } | null
  onReady: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!stage) return
    let cancelled = false
    const run = async () => {
      const root = ref.current
      if (!root) return
      const imgs = Array.from(root.querySelectorAll('img'))
      await Promise.all(
        imgs.map(
          (img) =>
            new Promise<void>((resolve) => {
              if (img.complete && img.naturalWidth > 0) return resolve()
              img.onload = () => resolve()
              img.onerror = () => resolve()
            }),
        ),
      )
      await document.fonts.ready
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      if (!cancelled) onReady()
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [stage, onReady])

  if (!stage) return null
  const format = FORMAT_BY_ID[stage.formatId]
  const base = doc.screens[stage.index]
  const view = drawableView(doc, base, images, stage.headline)

  return (
    <div
      id="export-stage"
      ref={ref}
      aria-hidden
      style={{
        position: 'fixed',
        left: -30000,
        top: 0,
        width: format.w,
        height: format.h,
        pointerEvents: 'none',
        zIndex: -1,
      }}
    >
      <ScreenCanvas
        doc={view.doc}
        screen={view.screen}
        format={format}
        image={view.image}
        bgImage={view.bgImage}
        index={stage.index}
        total={doc.screens.length}
      />
    </div>
  )
}
