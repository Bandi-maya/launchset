import { useEffect, useState, type KeyboardEvent } from 'react'
import { ArrowRight, Check, LayoutTemplate, Sparkles, Wand2, X } from 'lucide-react'
import { PROMPT_EXAMPLES } from '../../data/copy'
import type { Intent } from '../../lib/intent'
import { intentSummary } from '../../lib/intent'
import { cn } from '../ui/ui'
import { DESCRIPTORS } from '../../data/descriptors'
import { DescriptorSlide } from '../templates/DescriptorSlide'

export const CREATE_TYPES = [
  { id: 'screenshots', label: 'Screenshot layouts', note: 'Store-ready sets with copy, themes and frames.' },
  { id: 'graphics', label: 'App and social graphics', note: 'Headers, social posts and Play feature graphics.' },
  { id: 'video', label: 'Promo video', note: 'Animated scenes from your screens.' },
  { id: 'icon', label: 'App icon', note: 'One artwork, every store size.' },
  { id: 'listing', label: 'Store listing', note: 'Title, subtitle, keywords, description.' },
  { id: 'website', label: 'Landing page', note: 'A one-page site, exported as HTML.' },
  { id: 'locales', label: 'Translations', note: 'The same set, per language.' },
] as const

export type CreateType = (typeof CREATE_TYPES)[number]['id']

export function StepCreate({
  prompt,
  onPrompt,
  intent,
  onClearIntent,
  onSubmitPrompt,
  applied,
}: {
  prompt: string
  onPrompt: (v: string) => void
  intent: Intent
  onClearIntent: () => void
  onSubmitPrompt: () => void
  /** The template chosen on the gallery, shown so the choice is visible. */
  applied?: { id: string; name: string } | null
}) {
  const [focused, setFocused] = useState(false)
  const [narrow, setNarrow] = useState(() => (typeof window === 'undefined' ? false : window.innerWidth < 640))

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = () => setNarrow(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const submit = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && prompt.trim()) onSubmitPrompt()
  }

  const reading = intentSummary(intent)

  return (
    <div className="mx-auto w-full max-w-[720px] px-4 pb-40 sm:px-6 sm:pb-28">
      {applied ? (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#dbe3ee] bg-white p-2.5 text-left shadow-[0_1px_0_rgba(15,23,42,0.03)] sm:mt-8">
          <div className="h-[84px] w-[40px] shrink-0 overflow-hidden rounded-md ring-1 ring-[#e2e8f0]">
            <div style={{ width: 40, height: 84, position: 'relative' }}>
              <DescriptorSlide d={DESCRIPTORS[applied.id]} index={0} W={40} H={84} />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0f172a]">
              <Check size={13} className="text-[#16a34a]" aria-hidden />
              {applied.name} applied
            </div>
            <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#64748b]">
              This set will use the {applied.name} template. Add your screens next.
            </p>
          </div>
        </div>
      ) : null}

      <div className="pt-8 text-center sm:pt-12">
        <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#0f172a] sm:text-[30px]">
          What would you like to create?
        </h1>
        <p className="mx-auto mt-2 max-w-[440px] text-[13px] leading-[1.55] text-[#64748b]">
          Describe the set, or start from scratch. Everything runs in this browser, so your screens never leave the
          device.
        </p>
      </div>

      <div className="mt-5">
        <div
          className={cn(
            'flex items-center gap-2 rounded-2xl border bg-white p-2 pl-3.5 transition-shadow duration-200',
            focused
              ? 'border-[#3b82f6] shadow-[0_0_0_4px_rgba(59,130,246,0.12)]'
              : 'border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]',
          )}
        >
          <Sparkles size={16} className="shrink-0 text-[#2563eb]" aria-hidden />
          <input
            value={prompt}
            onChange={(e) => onPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={submit}
            aria-label="Describe what you want to create"
            placeholder={narrow ? 'Describe the set you want' : 'Describe the set, e.g. bold dark screens for a fitness app'}
            className="h-9 min-w-0 flex-1 bg-transparent text-[13px] text-[#0f172a] outline-none placeholder:text-[#64748b]"
          />
          <button
            onClick={onSubmitPrompt}
            disabled={!prompt.trim()}
            aria-label="Start with this prompt"
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-150',
              prompt.trim() ? 'bg-[#0f172a] text-white hover:bg-[#1e293b]' : 'bg-[#f1f5f9] text-[#94a3b8]',
            )}
          >
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="-mx-4 mt-2.5 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
          {PROMPT_EXAMPLES.map((example) => (
            <button
              key={example}
              onClick={() => onPrompt(example)}
              className="shrink-0 whitespace-nowrap rounded-full border border-transparent bg-[#f1f3f6] px-2.5 py-1 text-[11.5px] text-[#475569] transition-colors duration-150 hover:border-[#e2e8f0] hover:bg-white"
            >
              {example}
            </button>
          ))}
        </div>

        {reading && (
          <div className="rise mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#dbeafe] bg-[#eff6ff] px-3 py-2">
            <Wand2 size={13} className="shrink-0 text-[#2563eb]" aria-hidden />
            <span className="text-[11.5px] text-[#1e3a8a]">
              Reading it as <span className="font-semibold">{reading}</span>. You can change any of it in the editor.
            </span>
            <button
              onClick={onClearIntent}
              aria-label="Clear the reading"
              className="ml-auto flex h-5 w-5 items-center justify-center rounded-md text-[#3b5bdb] hover:bg-white"
            >
              <X size={12} aria-hidden />
            </button>
          </div>
        )}
      </div>

      <div className="mt-5">
        <div
          className={cn(
            'flex items-center gap-2 rounded-2xl border bg-white p-2 pl-3.5 transition-shadow duration-200',
            focused
              ? 'border-[#3b82f6] shadow-[0_0_0_4px_rgba(59,130,246,0.12)]'
              : 'border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,23,42,0.04)]',
          )}
        >
          <Sparkles size={16} className="shrink-0 text-[#2563eb]" aria-hidden />
          <input
            value={prompt}
            onChange={(e) => onPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={submit}
            aria-label="Describe what you want to create"
            placeholder={narrow ? 'Describe the set you want' : 'Describe the set, e.g. bold dark screens for a fitness app'}
            className="h-9 min-w-0 flex-1 bg-transparent text-[13px] text-[#0f172a] outline-none placeholder:text-[#64748b]"
          />
          <button
            onClick={onSubmitPrompt}
            disabled={!prompt.trim()}
            aria-label="Start with this prompt"
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-150',
              prompt.trim() ? 'bg-[#0f172a] text-white hover:bg-[#1e293b]' : 'bg-[#f1f5f9] text-[#94a3b8]',
            )}
          >
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="-mx-4 mt-2.5 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
          {PROMPT_EXAMPLES.map((example) => (
            <button
              key={example}
              onClick={() => onPrompt(example)}
              className="shrink-0 whitespace-nowrap rounded-full border border-transparent bg-[#f1f3f6] px-2.5 py-1 text-[11.5px] text-[#475569] transition-colors duration-150 hover:border-[#e2e8f0] hover:bg-white"
            >
              {example}
            </button>
          ))}
        </div>

        {reading && (
          <div className="rise mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#dbeafe] bg-[#eff6ff] px-3 py-2">
            <Wand2 size={13} className="shrink-0 text-[#2563eb]" aria-hidden />
            <span className="text-[11.5px] text-[#1e3a8a]">
              Reading it as <span className="font-semibold">{reading}</span>. You can change any of it in the editor.
            </span>
            <button
              onClick={onClearIntent}
              aria-label="Clear the reading"
              className="ml-auto flex h-5 w-5 items-center justify-center rounded-md text-[#3b5bdb] hover:bg-white"
            >
              <X size={12} aria-hidden />
            </button>
          </div>
        )}
      </div>

      <div className="mt-8">
        <div className="flex items-start gap-3 rounded-2xl border border-[#2563eb] bg-white p-3.5 shadow-[0_0_0_1px_#2563eb,0_8px_20px_-12px_rgba(37,99,235,0.45)]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
            <LayoutTemplate size={18} strokeWidth={1.9} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="text-[14px] font-semibold text-[#0f172a]">Screenshot layouts</span>
            <span className="mt-0.5 block text-[12px] leading-[1.5] text-[#64748b]">
              Turn app screenshots into store-ready screens with headlines, themes and professional layouts.
            </span>
          </span>
        </div>
        <p className="mt-2 px-1 text-[11.5px] leading-[1.5] text-[#64748b]">
          Promo video, app icons, store listings and keyword tracking come next.
        </p>
      </div>
    </div>
  )
}
