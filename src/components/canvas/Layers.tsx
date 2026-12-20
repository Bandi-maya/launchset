import type { CSSProperties } from 'react'
import type { Layer, Palette } from '../../types'
import type { FontOption } from '../../data/layouts'

export function layerColor(layer: Layer, palette: Palette): string {
  if (layer.color === 'accent') return palette.accent
  if (layer.color === 'soft') return palette.inkSoft
  return palette.ink
}

/** Geometry in canvas pixels, shared by the canvas and the editor overlay. */
export function layerBox(layer: Layer, W: number, H: number) {
  const size = layer.size * W
  if (layer.type === 'pill') {
    const padX = size * 0.85
    const width = Math.max(size * 3.2, layer.text.length * size * 0.62 + padX * 2)
    return { left: layer.x * W, top: layer.y * H, width, height: size, fontSize: size * 0.46, padX }
  }
  return { left: layer.x * W, top: layer.y * H, width: Math.min(W * 0.9, W - layer.x * W), height: size * 1.3, fontSize: size, padX: 0 }
}

export function LayerView({
  layer,
  W,
  H,
  palette,
  font,
}: {
  layer: Layer
  W: number
  H: number
  palette: Palette
  font: FontOption
}) {
  const box = layerBox(layer, W, H)
  const color = layerColor(layer, palette)

  if (layer.type === 'pill') {
    const style: CSSProperties = {
      position: 'absolute',
      left: box.left,
      top: box.top,
      height: box.height,
      paddingInline: box.padX,
      borderRadius: 999,
      border: `${Math.max(1, W * 0.0015)}px solid ${color}`,
      display: 'flex',
      alignItems: 'center',
      color,
      fontFamily: font.css,
      fontWeight: 600,
      fontSize: box.fontSize,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      zIndex: 6,
    }
    return <div style={style}>{layer.text}</div>
  }

  const style: CSSProperties = {
    position: 'absolute',
    left: box.left,
    top: box.top,
    width: box.width,
    color,
    fontFamily: font.css,
    fontWeight: 600,
    fontSize: box.fontSize,
    lineHeight: 1.15,
    letterSpacing: font.tracking,
    textAlign: layer.align,
    whiteSpace: 'pre-wrap',
    zIndex: 6,
  }
  return <div style={style}>{layer.text}</div>
}

export function ScreenLayers({
  layers,
  W,
  H,
  palette,
  font,
}: {
  layers: Layer[]
  W: number
  H: number
  palette: Palette
  font: FontOption
}) {
  return (
    <>
      {layers.map((layer) => (
        <LayerView key={layer.id} layer={layer} W={W} H={H} palette={palette} font={font} />
      ))}
    </>
  )
}
