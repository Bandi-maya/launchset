import { useState } from 'react'

import type { AppCategory, Doc } from '../../types'
import { APP_CATEGORIES } from '../../data/categories'


import { cn, useToast } from '../ui/ui'



export function StepDetails({
  draft,
  onPatch,
}: {
  draft: Doc
  onPatch: (patch: Partial<Doc>) => void
}) {
  const toast = useToast()
  const [moreOpen, setMoreOpen] = useState(true)
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')

  const readDetails = () => {
    const text = importText.trim()
    if (!text) {
      toast('Paste your store link or listing text first.', 'error')
      return
    }
    const patch: Partial<Doc> = {}
    const urlMatch = text.match(/apps\.apple\.com\/[^/]+\/app\/([a-z0-9-]+)/i)
    const playMatch = text.match(/play\.google\.com\/store\/apps\/details\?id=([a-z0-9_.]+)/i)
    if (urlMatch) {
      patch.appName = urlMatch[1]
        .split('-')
        .filter((w) => !/^id\d+$/.test(w))
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    } else if (playMatch) {
      patch.appName = playMatch[1].split('.').pop()!.replace(/_/g, ' ')
    } else {
      const firstLine = text.split('\n').map((l) => l.trim()).find((l) => l.length > 1 && l.length < 40)
      if (firstLine) patch.appName = firstLine.replace(/\s*[-|–].*$/, '')
    }
    const found = APP_CATEGORIES.find((c) => new RegExp(c, 'i').test(text))
    if (found) patch.category = found
    if (!patch.appName && !patch.category) {
      toast('Couldn’t read a name or category from that. Paste the app name and category line.', 'error')
      return
    }
    onPatch({ ...patch, name: patch.appName || draft.name })
    setImportOpen(false)
    setImportText('')
    toast('Details read from what you pasted', 'success')
  }

  const uploadLogo = (file: File | undefined) => {
    if (!file) return
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      toast('Use a PNG, JPG or WebP for the logo.', 'error')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast('The logo has to be under 2 MB.', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => onPatch({ logoDataUrl: String(reader.result) })
    reader.onerror = () => toast('Couldn’t read that file. Try again.', 'error')
    reader.readAsDataURL(file)
  }

  return (
    <div className="mx-auto w-full max-w-[860px] px-4 pb-24 sm:px-6">
      <div className="mx-auto w-full max-w-[790px] pt-6">
        <div>
          <h1 className="text-center text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#0f172a] sm:text-[27px]">
            About your app
          </h1>
          <p className="mx-auto mt-1.5 max-w-[560px] text-[12.5px] leading-[1.55] text-[#64748b]">
            Optional: add your app name, category, or store listing to personalize your Screenshot layouts.
          </p>

          <section className="mt-6">
            <h2 className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">
              Default platform
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {([
                ['ios', 'iOS', 'M17.05 12.5c0-2.2 1.8-3.3 1.9-3.35-1-1.5-2.6-1.7-3.15-1.72-1.34-.14-2.6.78-3.28.78-.7 0-1.72-.76-2.83-.74-1.45.02-2.8.84-3.55 2.14-1.5 2.62-.38 6.5 1.08 8.63.72 1.04 1.57 2.2 2.7 2.16 1.08-.04 1.49-.7 2.8-.7 1.3 0 1.67.7 2.8.68 1.16-.02 1.9-1.06 2.6-2.1.82-1.2 1.16-2.36 1.18-2.42-.03-.01-2.25-.87-2.25-3.46zM15 5.5c.6-.72 1-1.72.9-2.72-.87.04-1.93.58-2.55 1.3-.56.65-1.03 1.68-.9 2.66.97.08 1.96-.49 2.55-1.24z'],
                ['android', 'Android', 'M4.5 9.5v6a1.2 1.2 0 0 0 1.2 1.2h.9V9.5H5.7A1.2 1.2 0 0 0 4.5 9.5zm13.8 0v7.2h.9a1.2 1.2 0 0 0 1.2-1.2v-6a1.2 1.2 0 0 0-2.1 0zM8 9.5v9.1c0 .7.5 1.2 1.2 1.2h.9v2.4a1.2 1.2 0 0 0 2.4 0v-2.4h1v2.4a1.2 1.2 0 0 0 2.4 0v-2.4h.9c.7 0 1.2-.5 1.2-1.2V9.5H8zm1.6-3.2-.9-1.5a.3.3 0 0 1 .5-.3l.9 1.5c.6-.25 1.3-.4 2-.4s1.4.15 2 .4l.9-1.5a.3.3 0 0 1 .5.3l-.9 1.5c1.3.6 2.2 1.7 2.4 3H7.2c.2-1.3 1.1-2.4 2.4-3zm.9 1.4a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zm5.4 0a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z'],
              ] as const).map(([id, label, path]) => {
                const selected = draft.platform === id
                return (
                  <button
                    key={id}
                    onClick={() => onPatch({ platform: id, formatId: id === 'ios' ? 'ios-69' : 'android-phone' })}
                    aria-pressed={selected}
                    className={cn(
                      'flex h-12 items-center justify-center gap-2 rounded-xl border text-[13px] font-medium transition-colors',
                      selected
                        ? 'border-[#2563eb] bg-[#f5f9ff] text-[#1e3a8a] shadow-[0_0_0_1px_#2563eb]'
                        : 'border-[#e2e8f0] bg-white text-[#334155] hover:border-[#cbd5e1]',
                    )}
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
                      <path d={path} fill={id === 'ios' ? '#0f172a' : '#34a853'} />
                    </svg>
                    {label}
                  </button>
                )
              })}
            </div>
            <p className="mt-1.5 text-[10.5px] leading-[1.45] text-[#64748b]">
              Sets the sizes, frames and store rules the set is built for.
            </p>
          </section>

          <div className="mt-6">
            <label htmlFor="app-name" className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">
              App name <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <input
              id="app-name"
              value={draft.appName}
              onChange={(e) => onPatch({ appName: e.target.value, name: e.target.value || 'Untitled set' })}
              placeholder="Your app"
              maxLength={40}
              className="h-10 w-full max-w-[360px] rounded-[10px] border border-[#e2e8f0] bg-white px-3 text-[13px] text-[#0f172a] outline-none placeholder:text-[#64748b] focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/25"
            />
          </div>

          <div className="mt-3">
            <button
              onClick={() => setImportOpen((v) => !v)}
              aria-expanded={importOpen}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#2563eb] hover:underline"
            >
              <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden>
                <rect x="3" y="4" width="18" height="16" rx="3" fill="#2563eb" opacity="0.14" />
                <path d="M7 12h10M12 7v10" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Already published? Import app details
            </button>
            {importOpen ? (
              <div className="mt-2 rounded-xl border border-[#e2e8f0] bg-white p-3">
                <p className="text-[10.5px] leading-[1.45] text-[#64748b]">
                  Paste your App Store or Play link, or the listing’s first lines. It reads the name and category here, in
                  this browser, with no lookup.
                </p>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={3}
                  aria-label="Paste store listing"
                  placeholder="https://apps.apple.com/us/app/tempo-habit-tracker/id123456789"
                  className="mt-2 w-full resize-y rounded-lg border border-[#e2e8f0] px-2.5 py-2 text-[11.5px] text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#3b82f6]"
                />
                <div className="mt-2 flex gap-1.5">
                  <button
                    onClick={readDetails}
                    className="h-8 rounded-lg bg-[#0f172a] px-3 text-[11.5px] font-medium text-white hover:bg-[#1e293b]"
                  >
                    Read details
                  </button>
                  <button
                    onClick={() => {
                      setImportOpen(false)
                      setImportText('')
                    }}
                    className="h-8 rounded-lg px-2.5 text-[11.5px] font-medium text-[#64748b] hover:bg-[#f8fafc]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <section className="mt-6 rounded-xl border border-[#e2e8f0] bg-white">
            <button
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
            >
              <span>
                <span className="block text-[12px] font-semibold text-[#0f172a]">Add more details</span>
                <span className="mt-0.5 block text-[10.5px] text-[#64748b]">
                  Logo, category and app context. They write the copy and set the icon.
                </span>
              </span>
              <span className="text-[#64748b]">{moreOpen ? '−' : '+'}</span>
            </button>
            {moreOpen ? (
              <div className="border-t border-[#f1f5f9] px-3.5 py-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <span className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">
                      Logo <span className="font-normal normal-case tracking-normal">(optional)</span>
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[#e2e8f0] bg-[#f8fafc]">
                        {draft.logoDataUrl ? (
                          <img src={draft.logoDataUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-[#94a3b8]">None</span>
                        )}
                      </span>
                      <label className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-[#e2e8f0] bg-white px-2.5 text-[11px] font-medium text-[#334155] hover:border-[#cbd5e1]">
                        {draft.logoDataUrl ? 'Change' : 'Browse'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          aria-label="Upload logo"
                          onChange={(e) => uploadLogo(e.target.files?.[0])}
                        />
                      </label>
                      {draft.logoDataUrl ? (
                        <button
                          onClick={() => onPatch({ logoDataUrl: undefined })}
                          className="text-[10.5px] font-medium text-[#64748b] hover:text-[#0f172a]"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[10px] text-[#64748b]">PNG, JPG or WebP up to 2 MB.</p>
                  </div>
                  <div>
                    <label
                      htmlFor="app-category"
                      className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]"
                    >
                      App category
                    </label>
                    <select
                      id="app-category"
                      value={draft.category ?? ''}
                      onChange={(e) => onPatch({ category: (e.target.value || undefined) as AppCategory | undefined })}
                      className="h-10 w-full rounded-[10px] border border-[#e2e8f0] bg-white px-2.5 text-[12.5px] text-[#0f172a] outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/25"
                    >
                      <option value="">Select a category…</option>
                      {APP_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <label
                      htmlFor="app-context"
                      className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]"
                    >
                      App context
                    </label>
                    <span className="text-[10px] text-[#64748b]">{(draft.appContext ?? '').length} / 4000</span>
                  </div>
                  <textarea
                    id="app-context"
                    value={draft.appContext ?? ''}
                    onChange={(e) => onPatch({ appContext: e.target.value.slice(0, 4000) })}
                    rows={4}
                    placeholder="What does the app do, what are its key features, and what makes it different? Every headline is written from this."
                    className="w-full resize-y rounded-[10px] border border-[#e2e8f0] bg-white px-3 py-2 text-[12.5px] leading-[1.55] text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/25"
                  />
                </div>
              </div>
            ) : null}
          </section>


        </div>

      </div>
    </div>
  )
}
