import { useMemo, useState } from 'react'
import { Download, ExternalLink } from 'lucide-react'
import type { Doc, ImageMeta, SiteSettings } from '../../types'
import { resolvePalette } from '../../data/palettes'
import { fontFor } from '../../data/layouts'
import { download } from '../../lib/export'
import { Button, TextArea, useToast } from '../ui/ui'
import { slug } from './IconStudio'

export function defaultSite(doc: Doc): SiteSettings {
  return {
    headline: doc.screens[0]?.headline.replace(/\n/g, ' ') || `${doc.appName || 'Your app'}, without the busywork.`,
    sub: doc.screens[0]?.sub || '',
    ctaLabel: 'Get the app',
    ctaUrl: '',
    features: doc.screens.slice(0, 3).map((s) => s.headline.replace(/\n/g, ' ')).filter(Boolean),
    showScreens: Math.min(3, doc.screens.length),
  }
}

/** A single self-contained page: no network, no fonts to fetch, screens embedded. */
export function buildSiteHtml(doc: Doc, site: SiteSettings, images: Record<string, ImageMeta>): string {
  const palette = resolvePalette(doc)
  const font = fontFor(doc.fontId)
  const dark = palette.tone === 'dark'
  const bg = dark ? '#0b0d12' : '#ffffff'
  const ink = dark ? '#f8fafc' : '#0f172a'
  const soft = dark ? 'rgba(248,250,252,0.72)' : '#5b6577'
  const accent = palette.accent
  const shots = doc.screens.slice(0, Math.max(1, site.showScreens))
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const shotHtml = shots
    .map((s) => {
      const img = images[s.imageId]
      if (!img) return ''
      return `<figure class="shot"><img src="${img.dataUrl}" alt="${esc(s.headline.replace(/\n/g, ' '))}" loading="lazy" /></figure>`
    })
    .join('\n')

  const cta = site.ctaUrl
    ? `<a class="cta" href="${esc(site.ctaUrl)}" rel="noopener">${esc(site.ctaLabel || 'Get the app')}</a>`
    : `<span class="cta cta-muted" title="Add a store link in Launchset to make this button live">${esc(
        site.ctaLabel || 'Get the app',
      )}</span>`

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(doc.appName || doc.name)}</title>
<meta name="description" content="${esc(site.sub || site.headline)}" />
<meta property="og:title" content="${esc(doc.appName || doc.name)}" />
<meta property="og:description" content="${esc(site.sub || site.headline)}" />
<style>
  :root { color-scheme: ${dark ? 'dark' : 'light'}; }
  * { box-sizing: border-box; }
  body { margin: 0; background: ${bg}; color: ${ink}; font-family: ${font.css.replace(/"/g, "'")}, system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; }
  .wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
  header { padding: 28px 0 0; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; letter-spacing: -0.01em; }
  .mark { width: 28px; height: 28px; border-radius: 8px; background: ${accent}; display: inline-flex; align-items: center; justify-content: center; color: #fff; font-size: 13px; }
  .hero { padding: 72px 0 40px; text-align: center; }
  h1 { font-size: clamp(32px, 6vw, 56px); line-height: 1.05; letter-spacing: -0.03em; margin: 0 auto; max-width: 16ch; }
  .sub { margin: 18px auto 0; max-width: 54ch; color: ${soft}; font-size: 17px; line-height: 1.6; }
  .cta { display: inline-flex; align-items: center; gap: 8px; margin-top: 28px; padding: 13px 22px; border-radius: 999px; background: ${accent}; color: #fff; text-decoration: none; font-weight: 600; font-size: 15px; }
  .cta-muted { background: ${dark ? 'rgba(255,255,255,0.12)' : '#0f172a'}; opacity: 0.9; }
  .shots { display: flex; gap: 18px; overflow-x: auto; padding: 44px 0 12px; scroll-snap-type: x mandatory; }
  .shot { flex: 0 0 auto; margin: 0; width: 240px; scroll-snap-align: center; border-radius: 22px; overflow: hidden; box-shadow: 0 18px 40px -20px rgba(2,6,23,0.45); }
  .shot img { display: block; width: 100%; height: auto; }
  .features { display: grid; gap: 14px; padding: 56px 0; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
  .feature { border: 1px solid ${dark ? 'rgba(255,255,255,0.12)' : '#e6eaf0'}; border-radius: 14px; padding: 18px; font-size: 14px; line-height: 1.5; }
  .feature b { display: block; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: ${soft}; margin-bottom: 6px; }
  footer { border-top: 1px solid ${dark ? 'rgba(255,255,255,0.10)' : '#eef1f5'}; padding: 22px 0 40px; color: ${soft}; font-size: 12.5px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  @media (max-width: 640px) { .hero { padding: 48px 0 24px; } .shots { gap: 12px; } .shot { width: 190px; } }
</style>
</head>
<body>
<header><div class="wrap"><div class="brand"><span class="mark">${esc((doc.appName || 'L').slice(0, 1).toUpperCase())}</span>${esc(doc.appName || doc.name)}</div></div></header>
<main class="wrap">
  <section class="hero">
    <h1>${esc(site.headline)}</h1>
    ${site.sub ? `<p class="sub">${esc(site.sub)}</p>` : ''}
    ${cta}
  </section>
  <section class="shots">${shotHtml}</section>
  ${
    site.features.filter(Boolean).length
      ? `<section class="features">${site.features
          .filter(Boolean)
          .map(
            (f, i) =>
              `<div class="feature"><b>0${i + 1}</b>${esc(f)}</div>`,
          )
          .join('')}</section>`
      : ''
  }
</main>
<footer><div class="wrap" style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;width:100%">
  <span>${esc(doc.appName || doc.name)}</span><span>Made with Launchset</span>
</div></footer>
</body>
</html>`
}

export function WebsiteStudio({
  doc,
  images,
  onDoc,
}: {
  doc: Doc
  images: Record<string, ImageMeta>
  onDoc: (patch: Partial<Doc>) => void
}) {
  const site = doc.site ?? defaultSite(doc)
  const toast = useToast()
  const [showCode, setShowCode] = useState(false)
  const html = useMemo(() => buildSiteHtml(doc, site, images), [doc, site, images])

  const patch = (p: Partial<SiteSettings>) => onDoc({ site: { ...site, ...p } })

  const exportHtml = () => {
    download(new Blob([html], { type: 'text/html' }), `${slug(doc.name)}-landing.html`)
    toast('Landing page exported as one HTML file', 'success')
  }

  const openPreview = () => {
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank', 'noopener')
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="space-y-4">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Page</h2>
          <label className="mt-2 block text-[10.5px] text-[#64748b]">
            Headline
            <div className="mt-1">
              <TextArea value={site.headline} onChange={(v) => patch({ headline: v })} rows={2} maxLength={120} ariaLabel="Page headline" />
            </div>
          </label>
          <label className="mt-2 block text-[10.5px] text-[#64748b]">
            Supporting line
            <div className="mt-1">
              <TextArea value={site.sub} onChange={(v) => patch({ sub: v })} rows={2} maxLength={200} ariaLabel="Page supporting line" />
            </div>
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block text-[10.5px] text-[#64748b]">
              Button label
              <input
                value={site.ctaLabel}
                onChange={(e) => patch({ ctaLabel: e.target.value })}
                maxLength={24}
                aria-label="Button label"
                className="mt-1 h-8 w-full rounded-lg border border-[#e2e8f0] px-2 text-[11.5px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
              />
            </label>
            <label className="block text-[10.5px] text-[#64748b]">
              Button link
              <input
                value={site.ctaUrl}
                onChange={(e) => patch({ ctaUrl: e.target.value })}
                placeholder="https://"
                aria-label="Button link"
                className="mt-1 h-8 w-full rounded-lg border border-[#e2e8f0] px-2 text-[11.5px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
              />
            </label>
          </div>
          <p className="mt-1.5 text-[10px] leading-[1.4] text-[#64748b]">
            Without a link the button renders as a plain label, so the page never promises a download it can’t make.
          </p>
          <label className="mt-2 block text-[10.5px] text-[#64748b]">
            Screens shown: {site.showScreens}
            <input
              type="range"
              min={1}
              max={Math.max(1, doc.screens.length)}
              value={site.showScreens}
              aria-label="Screens shown"
              onChange={(e) => patch({ showScreens: Number(e.target.value) })}
              className="mt-1 h-1.5 w-full accent-[#2563eb]"
            />
          </label>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <h2 className="text-[12px] font-semibold text-[#0f172a]">Feature lines</h2>
          <div className="mt-2 space-y-1.5">
            {site.features.map((f, i) => (
              <input
                key={i}
                value={f}
                aria-label={`Feature ${i + 1}`}
                onChange={(e) => patch({ features: site.features.map((x, j) => (j === i ? e.target.value : x)) })}
                className="h-8 w-full rounded-lg border border-[#e2e8f0] px-2 text-[11.5px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
              />
            ))}
          </div>
          <div className="mt-2 flex gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => patch({ features: [...site.features, ''] })}>
              Add line
            </Button>
            {site.features.length > 1 ? (
              <Button variant="ghost" size="sm" onClick={() => patch({ features: site.features.slice(0, -1) })}>
                Remove
              </Button>
            ) : null}
          </div>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={exportHtml}>
              <Download size={13} aria-hidden />
              Export HTML
            </Button>
            <Button variant="secondary" size="sm" onClick={openPreview}>
              <ExternalLink size={13} aria-hidden />
              Open preview
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowCode((v) => !v)}>
              {showCode ? 'Hide' : 'Show'} code
            </Button>
          </div>
          <p className="mt-2 text-[10px] leading-[1.45] text-[#64748b]">
            One file, no network calls, screens embedded. Drop it on any static host.
          </p>
        </section>
      </div>

      <div className="space-y-3">
        <section className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="flex items-center justify-between border-b border-[#f1f5f9] px-3 py-2">
            <h2 className="text-[12px] font-semibold text-[#0f172a]">Preview</h2>
            <span className="text-[10.5px] text-[#64748b]">Rendered from the exported HTML</span>
          </div>
          <iframe title="Landing page preview" srcDoc={html} className="h-[640px] w-full bg-white" sandbox="" />
        </section>
        {showCode ? (
          <pre className="thin-scroll max-h-[320px] overflow-auto rounded-xl border border-[#e2e8f0] bg-[#0f172a] p-3 text-[10.5px] leading-[1.5] text-[#e2e8f0]">
            {html}
          </pre>
        ) : null}
      </div>
    </div>
  )
}
