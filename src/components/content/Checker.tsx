import { useState } from 'react'
import { ArrowLeft, Check, FileUp, Minus, X } from 'lucide-react'
import { probeFile, type Probe } from '../../lib/image-probe'
import { checkFile, GAPS, SLOTS, type SlotResult } from '../../lib/store-check'
import { Footer } from './Footer'

interface Report {
  probe: Probe
  results: SlotResult[]
}

const GROUPS = [
  { id: 'apple-app-store', name: 'App Store' },
  { id: 'google-play', name: 'Google Play' },
]

/**
 * The checker. It answers one question from the file's own header: which store
 * slots this file satisfies, and which it does not, by name. Ambiguous is a real
 * answer - a rule that cannot be decided from the bytes is not a pass.
 */
export function Checker({ onHome }: { onHome: () => void }) {
  const [reports, setReports] = useState<Report[]>([])
  const [busy, setBusy] = useState(false)

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    const next: Report[] = []
    for (const file of Array.from(files).slice(0, 24)) {
      const probe = await probeFile(file)
      next.push({ probe, results: checkFile(probe) })
    }
    setReports(next)
    setBusy(false)
  }

  return (
    <div className="min-h-dvh bg-white">
      <div className="mx-auto max-w-3xl px-5 pb-12 pt-6">
        <button
          type="button"
          onClick={onHome}
          className="mb-6 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748b] hover:text-[#0f172a]"
        >
          <ArrowLeft size={13} /> All projects
        </button>
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-[#0f172a]">Check a file against the stores</h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[#475569]">
          Drop an exported screenshot in. It reads the file's own header - pixel size, whether the PNG carries an alpha
          channel, the container format - and tells you which {SLOTS.length} store slots it satisfies and which it does
          not, by name. Nothing is uploaded; the file is read in this tab.
        </p>

        <label className="mt-5 flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#e2e8f0] text-[12.5px] text-[#64748b] hover:border-[#cbd5e1]">
          <FileUp size={18} />
          {busy ? 'Reading…' : 'Choose PNG or JPEG files'}
          <input type="file" accept="image/png,image/jpeg" multiple className="hidden" onChange={(e) => void onFiles(e.target.files)} />
        </label>

        {reports.map((r) => {
          const byStore = GROUPS.map((g) => ({ ...g, rows: r.results.filter((x) => x.slot.store === g.id) }))
          const passes = r.results.filter((x) => x.verdict === 'pass').length
          const ambiguous = r.results.filter((x) => x.verdict === 'ambiguous').length
          return (
            <section key={r.probe.name} className="mt-7 rounded-xl border border-[#e2e8f0] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[14px] font-semibold text-[#0f172a]">{r.probe.name}</h2>
                <span className="text-[11.5px] text-[#64748b]">
                  {r.probe.width} × {r.probe.height} · {r.probe.format.toUpperCase()} · {(r.probe.bytes / 1e6).toFixed(2)} MB
                  {r.probe.alpha === null ? '' : r.probe.alpha ? ' · alpha' : ' · no alpha'}
                </span>
              </div>
              <p className="mt-1 text-[12px] text-[#475569]">
                Satisfies {passes} of {r.results.length} slots{ambiguous ? `, ${ambiguous} could not be decided` : ''}.
              </p>
              {byStore.map((g) => (
                <div key={g.id} className="mt-3">
                  <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">{g.name}</h3>
                  <ul className="mt-1.5 space-y-1">
                    {g.rows.map((row) => (
                      <li key={row.slot.id} className="flex items-start gap-2 text-[12px] leading-snug">
                        <span className="mt-[2px] shrink-0">
                          {row.verdict === 'pass' ? (
                            <Check size={13} className="text-[#15803d]" />
                          ) : row.verdict === 'ambiguous' ? (
                            <Minus size={13} className="text-[#a16207]" />
                          ) : (
                            <X size={13} className="text-[#b91c1c]" />
                          )}
                        </span>
                        <span className={row.verdict === 'pass' ? 'text-[#334155]' : 'text-[#64748b]'}>
                          {row.slot.label}
                          {row.slot.required ? ' (required)' : ''}
                          {row.verdict === 'fail' ? <span className="text-[#94a3b8]"> — {row.reasons.join('; ')}</span> : null}
                          {row.verdict === 'ambiguous' ? <span className="text-[#a16207]"> — {row.reasons.join('; ')}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )
        })}

        <section className="mt-9 rounded-xl bg-[#f8fafc] p-4">
          <h2 className="text-[13px] font-semibold text-[#0f172a]">What this tool cannot produce</h2>
          <ul className="mt-2 space-y-1.5 text-[12px] leading-snug text-[#475569]">
            {GAPS.map((g) => (
              <li key={g.id}>
                <span className="font-medium text-[#334155]">{g.missing}</span> {g.impact}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Footer onHome={onHome} />
    </div>
  )
}
