import { X } from 'lucide-react'

const SHORTCUTS: Array<[string, string]> = [
  ['⌘/Ctrl + Z', 'Undo the last change'],
  ['⇧ + ⌘/Ctrl + Z', 'Redo'],
  ['← / →', 'Previous or next screen'],
  ['Delete', 'Remove the selected layer'],
]

export function HelpPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-3" role="dialog" aria-modal="true" aria-label="Help">
      <div className="max-h-[90dvh] w-full max-w-[520px] overflow-auto rounded-2xl bg-white p-5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.45)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0f172a]">How Launchset works</h2>
            <p className="mt-0.5 text-[11.5px] text-[#64748b]">Everything runs in this browser. Nothing is uploaded.</p>
          </div>
          <button onClick={onClose} aria-label="Close help" className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]">
            <X size={16} aria-hidden />
          </button>
        </div>

        <ol className="mt-3 space-y-2 text-[12px] leading-[1.55] text-[#334155]">
          <li>
            <b className="font-semibold text-[#0f172a]">1. Add screenshots.</b> Three to ten PNG, JPEG or WebP screens. The
            shape of the upload sets the device class.
          </li>
          <li>
            <b className="font-semibold text-[#0f172a]">2. Say what the app is.</b> Name, category and a few sentences of
            context. Every headline is written from those.
          </li>
          <li>
            <b className="font-semibold text-[#0f172a]">3. Shape the set.</b> Theme, layout, typeface, then drag elements on
            the canvas. Each screen can differ.
          </li>
          <li>
            <b className="font-semibold text-[#0f172a]">4. Export.</b> Single PNGs, a ZIP, or the whole bundle with every
            store size and language.
          </li>
        </ol>

        <h3 className="mt-4 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#64748b]">Keyboard</h3>
        <dl className="mt-1.5 space-y-1">
          {SHORTCUTS.map(([key, what]) => (
            <div key={key} className="flex items-baseline justify-between gap-3 text-[11.5px]">
              <dt className="font-mono text-[10.5px] text-[#0f172a]">{key}</dt>
              <dd className="text-right text-[#64748b]">{what}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 rounded-lg bg-[#f8fafc] px-3 py-2 text-[11px] leading-[1.5] text-[#64748b]">
          Store publishing, keyword tracking and accounts are not here on purpose: they need a server and an account, and
          this build keeps every file on your device.
        </p>
      </div>
    </div>
  )
}
