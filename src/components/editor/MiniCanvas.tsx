import type { Doc, Format, ImageMeta, ScreenDoc } from '../../types'
import { ScreenCanvas } from '../canvas/ScreenCanvas'
import type { DecorKind } from '../canvas/Decor'
import type { MockKind } from '../canvas/MockScreen'

/** A true-to-composition thumbnail: the same renderer, scaled down. */
export function MiniCanvas({
  doc,
  screen,
  format,
  image,
  bgImage,
  index,
  total,
  width,
  radius = 6,
  decor,
  mock,
}: {
  doc: Doc
  screen: ScreenDoc
  format: Format
  image?: ImageMeta
  bgImage?: ImageMeta
  index: number
  total: number
  width: number
  radius?: number
  decor?: DecorKind
  mock?: MockKind
}) {
  const scale = width / format.w
  return (
    <div
      style={{
        width,
        height: format.h * scale,
        borderRadius: radius,
        overflow: 'hidden',
        flex: 'none',
        position: 'relative',
        boxShadow: '0 0 0 1px rgba(15,23,42,0.08)',
      }}
    >
      <div style={{ width: format.w, height: format.h, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        <ScreenCanvas
          doc={doc}
          screen={screen}
          format={format}
          image={image}
          bgImage={bgImage}
          index={index}
          total={total}
          decor={decor}
          mock={mock}
        />
      </div>
    </div>
  )
}
