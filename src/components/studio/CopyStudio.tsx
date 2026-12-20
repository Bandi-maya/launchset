import { useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import type { Doc, ListingCopy } from '../../types'
import { download } from '../../lib/export'
import { Button, TextArea, useToast } from '../ui/ui'
import { slug } from './IconStudio'

const FIELDS: Array<{ key: keyof ListingCopy; label: string; limit: number; rows: number; hint: string }> = [
  { key: 'name', label: 'App name', limit: 30, rows: 1, hint: 'Shown under the icon on the store.' },
  { key: 'subtitle', label: 'Subtitle', limit: 30, rows: 1, hint: 'One line under the name. Say what it does.' },
  { key: 'promo', label: 'Promotional text', limit: 170, rows: 2, hint: 'Editable any time without a new review.' },
  { key: 'description', label: 'Description', limit: 4000, rows: 8, hint: 'First two lines are visible before “more”.' },
  { key: 'whatsNew', label: 'What’s new', limit: 4000, rows: 4, hint: 'Release notes for this version.' },
  { key: 'keywords', label: 'Keywords', limit: 100, rows: 2, hint: 'Comma separated. Commas count toward the limit.' },
]

export function emptyListing(doc: Doc): ListingCopy {
  return {
    name: doc.appName || '',
    subtitle: '',
    keywords: '',
    promo: '',
    description: doc.screens.map((s) => s.headline.replace(/\n/g, ' ')).filter(Boolean).join('\n\n'),
    whatsNew: '',
  }
}

/** Pack keywords into the 100 character field: trim, lower-case, drop duplicates and filler. */
export function packKeywords(raw: string, limit = 100): string {
  const seen = new Set<string>()
  const out: string[] = []
  for (const part of raw.split(/[,\n]/)) {
    const word = part.trim().toLowerCase().replace(/\s+/g, ' ')
    if (!word || seen.has(word)) continue
    seen.add(word)
    const next = [...out, word].join(',')
    if (next.length > limit) continue
    out.push(word)
  }
  return out.join(',')
}

export function CopyStudio({ doc, onDoc }: { doc: Doc; onDoc: (patch: Partial<Doc>) => void }) {
  const listing = doc.listing ?? emptyListing(doc)
  const toast = useToast()
  const [copied, setCopied] = useState<string | null>(null)

  const set = (key: keyof ListingCopy, value: string) => onDoc({ listing: { ...listing, [key]: value } })

  const copy = async (key: keyof ListingCopy) => {
    try {
      await navigator.clipboard.writeText(listing[key])
      setCopied(key)
      setTimeout(() => setCopied(null), 1400)
    } catch {
      toast('Couldn’t copy. Select the text instead.', 'error')
    }
  }

  const exportTxt = () => {
    const body = FIELDS.map((f) => `${f.label} (${listing[f.key].length}/${f.limit})\n${listing[f.key] || '—'}\n`).join('\n')
    download(new Blob([body], { type: 'text/plain' }), `${slug(doc.name)}-store-listing.txt`)
    toast('Listing exported as text', 'success')
  }

  return (
    <div className="mx-auto max-w-[760px] space-y-4">
      <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[12px] font-semibold text-[#0f172a]">Store listing</h2>
            <p className="mt-0.5 text-[10.5px] text-[#64748b]">
              Limits match App Store Connect. Nothing leaves this device.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={exportTxt}>
            <Download size={13} aria-hidden />
            Export text
          </Button>
        </div>
      </section>

      {FIELDS.map((field) => {
        const value = listing[field.key]
        const over = value.length > field.limit
        return (
          <section key={field.key} className="rounded-xl border border-[#e2e8f0] bg-white p-4">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor={`copy-${field.key}`} className="text-[11.5px] font-medium text-[#0f172a]">
                {field.label}
              </label>
              <span className={`text-[10.5px] ${over ? 'text-[#b91c1c]' : 'text-[#64748b]'}`}>
                {value.length}/{field.limit}
              </span>
            </div>
            <div className="mt-1.5">
              <TextArea
                value={value}
                onChange={(v) => set(field.key, v)}
                rows={field.rows}
                maxLength={field.limit + 200}
                ariaLabel={field.label}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <p className="text-[10px] leading-[1.4] text-[#64748b]">{field.hint}</p>
              <button
                onClick={() => void copy(field.key)}
                className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-1.5 text-[10.5px] font-medium text-[#475569] hover:bg-[#f1f5f9]"
                aria-label={`Copy ${field.label}`}
              >
                {copied === field.key ? <Check size={11} aria-hidden /> : <Copy size={11} aria-hidden />}
                {copied === field.key ? 'Copied' : 'Copy'}
              </button>
            </div>
          </section>
        )
      })}

      <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
        <h2 className="text-[12px] font-semibold text-[#0f172a]">Keyword field</h2>
        <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#64748b]">
          Packs the field under 100 characters: lower-case, duplicates and commas trimmed, nothing dropped that still fits.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => set('keywords', packKeywords(listing.keywords))}
            disabled={!listing.keywords.trim()}
          >
            Pack under 100
          </Button>
          <span className="self-center text-[10.5px] text-[#64748b]">{packKeywords(listing.keywords).length}/100 packed</span>
        </div>
        {listing.keywords ? (
          <p className="mt-2 rounded-lg bg-[#f8fafc] px-2.5 py-2 font-mono text-[10.5px] leading-[1.5] text-[#334155] break-words">
            {packKeywords(listing.keywords) || '—'}
          </p>
        ) : null}
      </section>
    </div>
  )
}
