import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react'
import type { DeviceClass, Doc, FormatId, ImageMeta } from '../../types'
import { useStore } from '../../state/store'
import { Button, cn, useToast } from '../ui/ui'
import { StepCreate, CREATE_TYPES, type CreateType } from './StepCreate'
import { StepInputs } from './StepInputs'
import { StepDetails } from './StepDetails'
import { StepSetup } from './StepSetup'
import { PreviewPane, ScreenPreview, SlotGrid, deckCount } from './WizardPreview'
import { newDoc, screensFrom } from '../../lib/project'
import { readIntent, type Intent } from '../../lib/intent'
import { aggregatePlatform, detectDeviceClass, MAX_FILES, MIN_FILES } from '../../lib/image'
import { applyHeadlines } from '../../lib/copy'
import { headlineFor } from '../../data/copy'
import { takeSeed } from '../../lib/seed'
import { TEMPLATE_BY_ID, RHYTHM_LAYOUTS, paletteFromRoles, fontIdFor } from '../../data/templates'
import { DESCRIPTORS } from '../../data/descriptors'
import { FORMAT_BY_ID } from '../../data/formats'
import { LAYOUT_BY_ID } from '../../data/layouts'

const STEPS = ['Create', 'Inputs', 'Details', 'Setup'] as const

export function CreateFlow({
  onOpenEditor,
  onExit,
  formatId,
}: {
  onOpenEditor: (id: string, area?: string) => void
  onExit: () => void
  /** A format chosen on a size page, before the flow starts. */
  formatId?: string
}) {
  const store = useStore()
  const toast = useToast()
  const [seeded] = useState(() => takeSeed())
  const [step, setStep] = useState(seeded?.image ? 1 : 0)
  const [prompt, setPrompt] = useState('')
  const [type, setType] = useState<CreateType>('screenshots')
  const [typeMenu, setTypeMenu] = useState(false)
  const [intent, setIntent] = useState<Intent>({ matched: [] })
  const [images, setImages] = useState<ImageMeta[]>(seeded?.image ? [seeded.image] : [])
  const [deviceClass, setDeviceClass] = useState<DeviceClass | null>(null)
  const [draft, setDraft] = useState<Doc | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const imageMap = useMemo(() => Object.fromEntries(images.map((i) => [i.id, i])), [images])

  const applyIntent = (patch: Partial<Doc>): Partial<Doc> => {
    const next = { ...patch }
    if (intent.layoutId) next.layoutId = intent.layoutId
    if (intent.paletteId) next.paletteId = intent.paletteId
    if (intent.fontId) next.fontId = intent.fontId
    if (intent.gradient !== undefined) next.gradient = intent.gradient
    return next
  }

  /**
   * What the preview pane draws. Before the draft exists it is built from the
   * choices made so far, so the pane answers the step you are on rather than the
   * one you have not reached. With no screenshots yet it shows the composition
   * with a drawn mock screen, which is what the first render will look like.
   */
  const previewDoc = useMemo<Doc>(() => {
    if (draft) return draft
    const platform = aggregatePlatform(images)
    const base = newDoc({ appName: '', prompt, platform, images })
    const screens = images.length
      ? screensFrom(images)
      : [{ id: 'preview-first', imageId: '', headline: headlineFor(0), sub: '' }]
    return { ...base, ...applyIntent({}), screens }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, images, prompt, intent])

  const previewFormat = FORMAT_BY_ID[previewDoc.formatId] ?? FORMAT_BY_ID['ios-69']
  const previewScreen = previewDoc.screens[0] ?? null

  const buildDraft = (): Doc => {
    const platform = aggregatePlatform(images)
    // A card's id is looked up in the table the gallery draws from. The old
    // hand-written list is the fallback for the records that predate it, not the
    // first stop: resolving only there left every new template with no id, so the
    // editor fell back to the default layout and two templates exported alike.
    const descriptor = seeded ? (DESCRIPTORS[seeded.templateId] as unknown as { name?: string } | undefined) : undefined
    const template = seeded && !descriptor ? TEMPLATE_BY_ID[seeded.templateId] : undefined
    const klass = deviceClass ?? detectDeviceClass(images)
    const formatForClass =
      klass === 'tablet' ? (platform === 'android' ? 'android-10' : 'ipad-13') : klass === 'desktop' ? 'x-post' : undefined
    const styled: Partial<Doc> = descriptor
      ? {
          templateId: seeded!.templateId,
          name: descriptor.name ?? seeded!.templateId,
        }
      : template
      ? {
          layoutId: RHYTHM_LAYOUTS[template.rhythm][0],
          paletteId: 'custom',
          customPalette: paletteFromRoles(template),
          fontId: fontIdFor(template.head),
          gradient: template.field === 'gradient-v' || template.field === 'vignette',
          deviceStyle: template.device.shape === 'none' ? 'bare' : 'framed',
          templateId: template.id,
          name: template.name,
        }
      : {}
    const base = newDoc({ appName: '', prompt, platform, images })
    if (draft) {
      return {
        ...draft,
        ...applyIntent({}),
        ...styled,
        platform,
        deviceClass: klass,
        ...(formatId
          ? { formatId: formatId as FormatId }
          : formatForClass
            ? { formatId: formatForClass as FormatId }
            : {}),
        screens: screensFrom(images).map((s, i) => ({
          ...s,
          headline: draft.screens[i]?.headline ?? template?.sample.headlines[i % 5] ?? s.headline,
          layoutId: template ? RHYTHM_LAYOUTS[template.rhythm][i % 5] : s.layoutId,
        })),
      }
    }
    const built = {
      ...base,
      ...applyIntent({}),
      ...styled,
      deviceClass: klass,
      ...(formatId
        ? { formatId: formatId as FormatId }
        : formatForClass
          ? { formatId: formatForClass as FormatId }
          : {}),
    }
    if (template) {
      built.screens = built.screens.map((s, i) => ({
        ...s,
        layoutId: RHYTHM_LAYOUTS[template.rhythm][i % 5],
        headline: template.sample.headlines[i % 5],
      }))
    }
    if (seeded?.headline && built.screens[0]) {
      built.screens = built.screens.map((s, i) => (i === 0 ? { ...s, headline: seeded.headline! } : s))
    }
    return built
  }

  const patchDraft = (patch: Partial<Doc>) => setDraft((d) => (d ? { ...d, ...patch } : d))

  const moveImage = (from: number, to: number) => {
    if (from === to || to < 0 || to >= images.length) return
    const next = images.slice()
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    setImages(next)
  }

  const canContinue = () => {
    if (step === 0) return Boolean(type)
    if (step === 1) return images.length >= MIN_FILES && images.length <= MAX_FILES
    if (step === 2) return Boolean(draft)
    return Boolean(draft)
  }

  const next = () => {
    if (step === 1) {
      const built = buildDraft()
      setDraft(built)
      setStep(2)
      return
    }
    if (step === 2 && draft) {
      const lines = applyHeadlines(draft, draft.screens.length)
      setDraft({
        ...draft,
        screens: draft.screens.map((s, i) => ({
          ...s,
          headline: lines[i]?.headline ?? s.headline,
          sub: lines[i]?.sub || s.sub,
        })),
      })
      setStep(3)
      return
    }
    if (step === 3) {
      if (!draft) return
      const finalDoc: Doc = { ...draft, updatedAt: new Date().toISOString() }
      void store.start(finalDoc, imageMap).then((id) => {
        toast('Project saved on this device', 'success')
        onOpenEditor(id, type === 'screenshots' ? undefined : type)
      })
      return
    }
    setStep((s) => Math.min(3, s + 1))
  }

  const back = () => setStep((s) => Math.max(0, s - 1))

  const hint = () => {
    if (step === 0) return type ? 'Screenshot layouts selected' : 'Pick a project type to continue'
    if (step === 1)
      return images.length >= MIN_FILES
        ? `${images.length} screens ready`
        : `${Math.max(0, MIN_FILES - images.length)} more to reach the minimum of ${MIN_FILES}`
    if (step === 2) return 'Writes a headline per screen from your app name, category and context'
    return 'Opens the editor with your set'
  }

  const footerSummary = draft
    ? `${draft.screens.length} screens · ${LAYOUT_BY_ID[draft.layoutId]?.name ?? 'Spotlight'} · ${
        draft.appName || 'Untitled set'
      }`
    : ''

  return (
    <div className="flex min-h-dvh flex-col bg-[#f5f5f7]">
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 sm:h-16 sm:px-6">
          <button onClick={onExit} className="flex items-center gap-2 rounded-lg px-1 py-1 hover:bg-[#f1f5f9]" aria-label="Back to projects">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f172a]">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
                <path d="M8 5.5l10 6.5-10 6.5z" fill="#fff" />
              </svg>
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#0f172a]">
              Launch<span className="text-[#2563eb]">set</span>
            </span>
          </button>
          <span className="hidden h-5 w-px bg-[#e2e8f0] sm:block" />
          <span className="hidden text-[13px] font-medium text-[#475569] sm:block">Create new project</span>
          <div className="ml-auto flex items-center gap-1.5 rounded-full border border-[#e2e8f0] bg-white px-2.5 py-1">
            <ShieldCheck size={13} className="text-[#15803d]" aria-hidden />
            <span className="text-[11px] font-medium text-[#475569]">Runs in your browser</span>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1200px] px-4 pt-4 sm:px-6">
        <ol className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:justify-center" aria-label="Progress">
          {STEPS.map((label, i) => {
            const state = i === step ? 'current' : i < step ? 'done' : 'todo'
            return (
              <li key={label} className="relative flex items-center gap-1.5">
                <button
                  onClick={() => {
                    if (i === 0) setTypeMenu((v) => !v)
                    else if (i < step) setStep(i)
                  }}
                  aria-expanded={i === 0 ? typeMenu : undefined}
                  aria-label={i === 0 ? `${CREATE_TYPES.find((t) => t.id === type)?.label ?? label}, change creation type` : label}
                  className={cn(
                    'flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-medium transition-colors',
                    state === 'current' && 'bg-[#2563eb] text-white',
                    state === 'done' && 'bg-[#eff6ff] text-[#2563eb]',
                    state === 'todo' && 'bg-[#eef1f5] text-[#64748b]',
                  )}
                  aria-current={state === 'current' ? 'step' : undefined}
                >
                  {state === 'done' ? (
                    <Check size={11} strokeWidth={3} aria-hidden />
                  ) : (
                    <span className={cn('text-[10px] tabular-nums', state === 'todo' && 'opacity-70')}>{i + 1}</span>
                  )}
                  {i === 0 ? CREATE_TYPES.find((t) => t.id === type)?.label ?? label : label}
                  {i === 0 ? <span aria-hidden className="ml-0.5 text-[9px]">▾</span> : null}
                </button>
                {i === 0 && typeMenu ? (
                  <div className="absolute z-40 mt-1 w-[220px] rounded-xl border border-[#e2e8f0] bg-white p-1 shadow-[0_16px_40px_-16px_rgba(15,23,42,0.35)]" style={{ top: '100%' }}>
                    {CREATE_TYPES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setType(t.id)
                          setTypeMenu(false)
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11.5px]',
                          t.id === type ? 'bg-[#eff6ff] font-medium text-[#1e3a8a]' : 'text-[#334155] hover:bg-[#f8fafc]',
                        )}
                      >
                        {t.label}
                        {t.id === type ? <Check size={11} aria-hidden /> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
                {i < STEPS.length - 1 && <span className="h-px w-3 bg-[#dbe1e9] sm:w-5" aria-hidden />}
              </li>
            )
          })}
        </ol>
      </div>

      <main className="flex-1">
        {step === 3 ? (
          draft ? <StepSetup
            draft={draft}
            onFormat={(id: FormatId) => patchDraft({ formatId: id })}
            onGradient={(v) => patchDraft({ gradient: v })}
            onLocales={(locales) => patchDraft({ locales })}
            onPatch={patchDraft}
          /> : null
        ) : (
          <div className="mx-auto flex w-full max-w-[1072px] flex-col gap-6 px-4 pt-2 sm:px-6 lg:flex-row lg:items-start">
            <div className="min-w-0 lg:w-[560px] lg:flex-none">
              {step === 0 && (
                <StepCreate
                  applied={seeded ? { id: seeded.templateId, name: TEMPLATE_BY_ID[seeded.templateId]?.name ?? seeded.templateId } : null}
                  prompt={prompt}
                  onPrompt={(value) => {
                    setPrompt(value)
                    setIntent(readIntent(value))
                    if (value.trim()) setIntent(readIntent(value))
                  }}
                  intent={intent}
                  onClearIntent={() => {
                    setIntent({ matched: [] })
                    setPrompt('')
                  }}
                  onSubmitPrompt={() => {
                    setIntent(readIntent(prompt))
                    setStep(1)
                  }}
                />
              )}
              {step === 1 && (
                <StepInputs
                  images={images}
                  onChange={setImages}
                  onError={(m) => toast(m, 'error')}
                  deviceClass={deviceClass ?? detectDeviceClass(images)}
                  onDeviceClass={setDeviceClass}
                  inputRef={fileInput}
                />
              )}
              {step === 2 && draft && <StepDetails draft={draft} onPatch={patchDraft} />}
            </div>

            <aside className="w-full pb-10 lg:sticky lg:top-[104px] lg:w-[440px] lg:flex-none">
              {step === 0 && (
                <PreviewPane label="Preview" caption={previewFormat.short}>
                  <ScreenPreview
                    doc={previewDoc}
                    screen={previewScreen}
                    format={previewFormat}
                    image={undefined}
                    index={0}
                    total={1}
                    width={268}
                  />
                  <p className="mt-3 text-center text-[10.5px] leading-[1.45] text-[#64748b]">
                    The first screen of the set, in the theme and layout you choose. Your screenshots replace the mock.
                  </p>
                </PreviewPane>
              )}
              {step === 1 && (
                <PreviewPane label="Your deck" caption={deckCount(images.length)}>
                  <SlotGrid
                    images={images}
                    onPick={() => fileInput.current?.click()}
                    onRemove={(id) => setImages(images.filter((i) => i.id !== id))}
                    onMove={moveImage}
                  />
                  <p className="mt-3 text-[10.5px] leading-[1.45] text-[#64748b]">
                    Slots fill in order and export in this order. Drag a screen to move it, or use the arrows on it.
                  </p>
                </PreviewPane>
              )}
              {step === 2 && draft && (
                <PreviewPane label="Preview" caption={previewFormat.short}>
                  <ScreenPreview
                    doc={draft}
                    screen={draft.screens[0] ?? null}
                    format={FORMAT_BY_ID[draft.formatId] ?? previewFormat}
                    image={draft.screens[0] ? imageMap[draft.screens[0].imageId] : undefined}
                    index={0}
                    total={draft.screens.length}
                    width={268}
                  />
                  <p className="mt-3 text-center text-[10.5px] leading-[1.45] text-[#64748b]">
                    The headline updates as you type the context below.
                  </p>
                </PreviewPane>
              )}
            </aside>
          </div>
        )}
      </main>

      <div className="sticky bottom-0 z-30 border-t border-[#e2e8f0] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-3 sm:px-6">
          <Button variant="ghost" onClick={back} disabled={step === 0} className="shrink-0">
            <ArrowLeft size={14} aria-hidden />
            Back
          </Button>
          <p className="hidden min-w-0 flex-1 truncate text-[11.5px] text-[#64748b] sm:block">
            {step === 3 && footerSummary ? footerSummary : hint()}
          </p>
          <Button variant="primary" onClick={next} disabled={!canContinue()} className="ml-auto sm:ml-0">
            {step === 3 ? 'Open editor' : step === 2 ? 'Generate screenshots' : 'Continue'}
            <ArrowRight size={14} aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  )
}
