import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Doc, Format, ImageMeta, ScreenDoc } from '../../types'
import { ScreenCanvas } from './ScreenCanvas'

/** Fits a true-pixel canvas into a box without ever re-laying it out at the wrong size. */
export function PreviewFrame({
  doc,
  screen,
  format,
  image,
  bgImage,
  index,
  total,
  padding = 0,
  className,
  rounded = 10,
}: {
  doc: Doc
  screen: ScreenDoc
  format: Format
  image?: ImageMeta
  bgImage?: ImageMeta
  index: number
  total: number
  padding?: number
  className?: string
  rounded?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect()
      setBox({ w: rect.width, h: rect.height })
    })
    observer.observe(el)
    const rect = el.getBoundingClientRect()
    setBox({ w: rect.width, h: rect.height })
    return () => observer.disconnect()
  }, [])

  const scale = Math.min(
    Math.max(0.01, (box.w - padding * 2) / format.w),
    Math.max(0.01, (box.h - padding * 2) / format.h),
  )

  return (
    <div ref={ref} className={className} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {box.w > 0 && (
        <div
          style={{
            width: format.w * scale,
            height: format.h * scale,
            borderRadius: rounded,
            overflow: 'hidden',
            boxShadow: '0 18px 44px -22px rgba(15,23,42,0.45), 0 0 0 1px rgba(15,23,42,0.06)',
            flex: 'none',
          }}
        >
          <div style={{ width: format.w, height: format.h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <ScreenCanvas doc={doc} screen={screen} format={format} image={image} bgImage={bgImage} index={index} total={total} />
          </div>
        </div>
      )}
    </div>
  )
}

export function useDebouncedValue<T>(value: T, delay = 120): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const handle = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(handle)
  }, [value, delay])
  return debounced
}
