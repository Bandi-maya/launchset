/**
 * A generated linen ground: large folds from fractal noise pushed through a
 * lighting filter, a fine weave on top, and a green tint. No image, no licence,
 * nothing to download.
 */
export function ClothGround({ W, H, tint, base, typeZone = 58, deviceZone = 100 }: { W: number; H: number; tint: string; base?: string; typeZone?: number; deviceZone?: number }) {
  // The reference's own luminance in the two zones that matter: the type sits in
  // shadow (58), the material is lit where the device sits (100). The crop is
  // graded toward those values rather than left as it happens to fall.
  const lift = Math.max(0, Math.min(1, (deviceZone - typeZone) / 255))
  const id = 'cloth'
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: tint }}>
      {base ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${base})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'saturate(0.85) brightness(1.02)',
          }}
        />
      ) : null}
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.92 }}>
        <defs>
          <filter id={`${id}-folds`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.0042" numOctaves="4" seed="7" result="n" />
            <feDiffuseLighting in="n" lightingColor="#ffffff" surfaceScale="9" diffuseConstant="1.05" result="l">
              <feDistantLight azimuth="215" elevation="52" />
            </feDiffuseLighting>
          </filter>
          <filter id={`${id}-weave`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.9" numOctaves="2" seed="3" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${id}-folds)`} />
        <rect width="100%" height="100%" filter={`url(#${id}-weave)`} opacity="0.42" style={{ mixBlendMode: 'multiply' }} />
      </svg>
      {/* Light falling from the upper left, so the folds read directionally. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(90% 62% at 74% 55%, rgba(255,255,255,${(0.16 + lift * 0.5).toFixed(2)}) 0%, rgba(255,255,255,0.05) 45%, rgba(0,0,0,${(0.42 - lift * 0.18).toFixed(2)}) 100%), linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.02) 26%, rgba(0,0,0,0.26) 100%)`,
        }}
      />
    </div>
  )
}
