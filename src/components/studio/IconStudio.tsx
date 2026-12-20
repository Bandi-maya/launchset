import { useRef, useState } from 'react'
import { Download, FileArchive, Loader2 } from 'lucide-react'
import type { Doc, IconSettings, ImageMeta } from '../../types'
import { fontFor } from '../../data/layouts'
import { resolvePalette } from '../../data/palettes'
import { download, rasterise, zipFiles, type ExportFile } from '../../lib/export'
import { ICON_SIZES, defaultIcon, iconBackground, monogram, resizePng } from '../../lib/icon'
import { Button, Segmented, useToast } from '../ui/ui'

export function IconTile({
  doc,
  icon,
  size,
  images,
}: {
  doc: Doc
  icon: IconSettings
  size: number
  images: Record<string, ImageMeta>
}) {
  const palette = resolvePalette(doc)
  const font = fontFor(doc.fontId)
  const shot = doc.screens[0] ? images[doc.screens[0].imageId] : undefined
  const letters = monogram(doc)
  const radius = Math.round(size * icon.radius)
  const art = size * icon.scale

  return (
    <div
      data-icon-tile
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: iconBackground(doc, icon),
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 'none',
      }}
    >
      {icon.style === 'screenshot' && shot ? (
        <img
          src={shot.dataUrl}
          alt=""
          style={{
            width: art,
            height: art * 2.1,
            objectFit: 'cover',
            objectPosition: 'top center',
            borderRadius: Math.round(size * icon.radius * 0.45),
            boxShadow: `0 ${Math.round(size * 0.02)}px ${Math.round(size * 0.05)}px rgba(0,0,0,0.22)`,
          }}
        />
      ) : letters ? (
        <span
          style={{
            fontFamily: font.css,
            fontWeight: 600,
            fontSize: art,
            lineHeight: 1,
            color: palette.ink,
            letterSpacing: '-0.02em',
          }}
        >
          {letters}
        </span>
      ) : null}
    </div>
  )
}

export function IconStudio({
  doc,
  images,
  onDoc,
}: {
  doc: Doc
  images: Record<string, ImageMeta>
  onDoc: (patch: Partial<Doc>) => void
}) {
  const icon = doc.icon ?? defaultIcon(doc)
  const patch = (p: Partial<IconSettings>) => onDoc({ icon: { ...icon, ...p } })
  const toast = useToast()
  const stageRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState<null | string>(null)

  const master = async (): Promise<Blob> => {
    const node = stageRef.current
    if (!node) throw new Error('missing stage')
    return rasterise(node, 1024, 1024)
  }

  const exportAll = async () => {
    setBusy('zip')
    try {
      const base = await master()
      const files: ExportFile[] = []
      for (const entry of ICON_SIZES) {
        const blob = entry.size === 1024 ? base : await resizePng(base, entry.size)
        files.push({ name: `icon-${entry.name}.png`, blob })
      }
      const zip = await zipFiles(files)
      download(zip, `${slug(doc.name)}-app-icon.zip`)
      toast(`${ICON_SIZES.length} icon sizes exported`, 'success')
    } catch {
      toast('Couldn’t export the icon. Try again.', 'error')
    } finally {
      setBusy(null)
    }
  }

  const exportOne = async () => {
    setBusy('one')
    try {
      download(await master(), `${slug(doc.name)}-icon-1024.png`)
      toast('1024 icon exported', 'success')
    } catch {
      toast('Couldn’t export the icon. Try again.', 'error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-4">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Artwork</h2>
          <div className="mt-2.5">
            <Segmented<IconSettings['style']>
              ariaLabel="Icon artwork"
              value={icon.style}
              onChange={(v) => patch({ style: v })}
              options={[
                { value: 'monogram', label: 'Letters' },
                { value: 'screenshot', label: 'Screenshot' },
              ]}
            />
          </div>
          <p className="mt-2 text-[10.5px] leading-[1.45] text-[#64748b]">
            {icon.style === 'monogram'
              ? monogram(doc)
                ? `Uses “${monogram(doc)}” from the app name. Set the app name in the editor header.`
                : 'Add an app name in the editor to draw letters.'
              : 'Crops the first screen into the icon.'}
          </p>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Background</h2>
          <div className="mt-2.5">
            <Segmented<IconSettings['background']>
              ariaLabel="Icon background"
              value={icon.background}
              onChange={(v) => patch({ background: v })}
              options={[
                { value: 'gradient', label: 'Gradient' },
                { value: 'solid', label: 'Solid' },
                { value: 'custom', label: 'Custom' },
              ]}
            />
          </div>
          {icon.background === 'custom' ? (
            <label className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#475569]">Colour</span>
              <input
                type="color"
                value={icon.customBg}
                aria-label="Icon colour"
                onChange={(e) => patch({ customBg: e.target.value })}
                className="h-7 w-10 cursor-pointer rounded border border-[#e2e8f0] bg-white p-0.5"
              />
            </label>
          ) : (
            <p className="mt-2 text-[10.5px] leading-[1.45] text-[#64748b]">
              Follows the project theme, so the icon and the screens agree.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Shape</h2>
          <label className="mt-2.5 block text-[10.5px] text-[#64748b]">
            Corner radius
            <input
              type="range"
              min={0}
              max={0.28}
              step={0.01}
              value={icon.radius}
              aria-label="Icon corner radius"
              onChange={(e) => patch({ radius: Number(e.target.value) })}
              className="mt-1 h-1.5 w-full accent-[#2563eb]"
            />
          </label>
          <label className="mt-2 block text-[10.5px] text-[#64748b]">
            Artwork size
            <input
              type="range"
              min={0.3}
              max={0.78}
              step={0.01}
              value={icon.scale}
              aria-label="Icon artwork size"
              onChange={(e) => patch({ scale: Number(e.target.value) })}
              className="mt-1 h-1.5 w-full accent-[#2563eb]"
            />
          </label>
        </section>
      </div>

      <div className="space-y-4">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[12px] font-semibold text-[#0f172a]">Preview</h2>
            <span className="text-[10.5px] text-[#64748b]">1024 × 1024 master</span>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-4">
            <IconTile doc={doc} icon={icon} size={192} images={images} />
            <IconTile doc={doc} icon={icon} size={120} images={images} />
            <IconTile doc={doc} icon={icon} size={80} images={images} />
            <IconTile doc={doc} icon={icon} size={60} images={images} />
            <IconTile doc={doc} icon={icon} size={40} images={images} />
            <IconTile doc={doc} icon={icon} size={29} images={images} />
          </div>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[12px] font-semibold text-[#0f172a]">Export</h2>
              <p className="mt-0.5 text-[10.5px] text-[#64748b]">
                {ICON_SIZES.length} PNGs, rendered here at exact pixels.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={exportOne} disabled={busy !== null}>
                {busy === 'one' ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <Download size={13} aria-hidden />}
                1024 PNG
              </Button>
              <Button variant="primary" size="sm" onClick={exportAll} disabled={busy !== null}>
                {busy === 'zip' ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <FileArchive size={13} aria-hidden />}
                All sizes
              </Button>
            </div>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
            {ICON_SIZES.map((s) => (
              <li key={s.name} className="flex items-baseline justify-between gap-2 text-[10.5px]">
                <span className="text-[#475569]">{s.name}</span>
                <span className="text-[#94a3b8]">{s.note}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div
        ref={stageRef}
        aria-hidden
        style={{ position: 'fixed', left: -20000, top: 0, width: 1024, height: 1024, pointerEvents: 'none' }}
      >
        <IconTile doc={doc} icon={icon} size={1024} images={images} />
      </div>
    </div>
  )
}

export function slug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'launchset'
  )
}
