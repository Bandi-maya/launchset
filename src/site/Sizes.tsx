import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { FORMATS, FORMAT_BY_ID, FORMAT_FAMILIES } from '../data/formats'
import { Container, Eyebrow, PrimaryLink } from './ui'
import { SitePage } from './SiteChrome'
import { ScaledSlide } from './Cover'
import { SIZE_COPY, SIZE_SOURCES } from './size-copy'

const CHECKED = '21 December 2026'
const PREVIEW_TEMPLATE = 'bloom'
const PREVIEW_MAX = { w: 320, h: 360 }

const FAMILY_NOTE: Record<string, string> = {
  appstore: 'What App Store Connect accepts, and what its review guidelines ask of the image.',
  play: 'What Play Console asks for, in the listing’s own preview-asset rules.',
  social: 'Sizes for link previews, posts and ad slots, with what goes wrong at each.',
}

function familyLabel(id: string) {
  return FORMAT_FAMILIES.find((f) => f.id === id)?.label ?? id
}

function ratio(w: number, h: number) {
  return (w / h).toFixed(2)
}

export function SizesPage() {
  return (
    <SitePage path="/sizes">
      <Container className="pt-14 pb-16 sm:pt-20 sm:pb-24">
        <Eyebrow>Sizes</Eyebrow>
        <h1 className="site-display mt-4 max-w-[20ch] text-[clamp(2.3rem,6vw,4rem)] text-[#f5f5f7]">
          Every size Launchset exports.
        </h1>
        <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.65] text-[#94a3b8] sm:text-[16.5px]">
          {FORMATS.length} sizes, grouped by where they are used. Each page has the exact pixels, what the slot
          is for, and what goes wrong at that size. The store rules were read on {CHECKED} and are linked from
          each page.
        </p>
      </Container>

      {FORMAT_FAMILIES.map((family) => {
        const list = FORMATS.filter((f) => f.family === family.id)
        return (
          <section key={family.id} className="border-t border-white/10">
            <Container className="py-12 sm:py-16">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">{family.label}</h2>
                <p className="max-w-[52ch] text-[12.5px] leading-[1.6] text-[#64748b]">{FAMILY_NOTE[family.id]}</p>
              </div>
              <ul className="mt-6 border-t border-white/10">
                {list.map((f) => (
                  <li key={f.id} className="border-b border-white/[0.07]">
                    <a href={`#/sizes/${f.id}`} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-4 sm:grid-cols-[1.1fr_1.4fr_auto]">
                      <span className="text-[14.5px] font-medium text-[#f5f5f7]">{f.label}</span>
                      <span className="hidden text-[12.5px] text-[#64748b] sm:block">{f.note}</span>
                      <span className="flex items-baseline gap-3">
                        <span className="site-num text-[13.5px] text-[#94a3b8] group-hover:text-[#f5f5f7]">
                          {f.w} × {f.h}
                        </span>
                        <ArrowUpRight
                          size={14}
                          aria-hidden
                          className="text-[#475569] transition-colors group-hover:text-[#f5f5f7]"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </Container>
          </section>
        )
      })}

      <section className="border-t border-white/10">
        <Container className="py-12 sm:py-16">
          <p className="max-w-[70ch] text-[13px] leading-[1.7] text-[#64748b]">
            The store pages cite{' '}
            <a href={SIZE_SOURCES.APPLE.url} target="_blank" rel="noreferrer" className="text-[#94a3b8] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]">
              Apple’s screenshot specifications
            </a>
            , the{' '}
            <a href={SIZE_SOURCES.APPLE_GUIDELINES.url} target="_blank" rel="noreferrer" className="text-[#94a3b8] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]">
              App Store Review Guidelines
            </a>{' '}
            and{' '}
            <a href={SIZE_SOURCES.PLAY_ASSETS.url} target="_blank" rel="noreferrer" className="text-[#94a3b8] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]">
              Play Console’s preview-asset requirements
            </a>
            . They change; check them before you submit.
          </p>
        </Container>
      </section>
    </SitePage>
  )
}

export function SizeGuidePage({ id }: { id: string }) {
  const f = FORMAT_BY_ID[id]
  if (!f) {
    return (
      <SitePage path="/sizes">
        <Container className="py-24">
          <h1 className="site-display text-[2rem] text-[#f5f5f7]">That size is not in the list.</h1>
          <p className="mt-3 text-[14px] text-[#94a3b8]">
            <a href="#/sizes" className="underline decoration-white/25 underline-offset-2">
              All {FORMATS.length} sizes
            </a>
          </p>
        </Container>
      </SitePage>
    )
  }
  const copy = SIZE_COPY[f.id]
  const index = FORMATS.findIndex((x) => x.id === f.id)
  const prev = FORMATS[(index - 1 + FORMATS.length) % FORMATS.length]
  const next = FORMATS[(index + 1) % FORMATS.length]
  const fit = Math.min(PREVIEW_MAX.w / f.w, PREVIEW_MAX.h / f.h)
  const preview = { w: Math.max(56, Math.round(f.w * fit)), h: Math.max(26, Math.round(f.h * fit)) }
  const hasAccepts = Boolean(copy?.accepts?.length)
  const orientation = f.h >= f.w ? 'Portrait' : 'Landscape'
  const guide = f.id === 'android-feature' ? 'A banner, not a screenshot' : `${orientation} · ${ratio(f.w, f.h)}:1 · ${familyLabel(f.family)}`

  return (
    <SitePage path="/sizes">
      <Container className="pt-10 sm:pt-14">
        <a href="#/sizes" className="inline-flex items-center gap-1.5 text-[12.5px] text-[#64748b] transition-colors hover:text-[#f5f5f7]">
          <ArrowLeft size={13} aria-hidden />
          All sizes
        </a>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
          <div>
            <Eyebrow>{familyLabel(f.family)}</Eyebrow>
            <h1 className="site-display mt-3 text-[clamp(2.2rem,5.4vw,3.6rem)] text-[#f5f5f7]">{f.label}</h1>
            <p className="site-num mt-5 text-[clamp(1.5rem,3.4vw,2.1rem)] text-[#3b82f6]">
              {f.w} × {f.h}
            </p>
            <p className="mt-2 text-[12.5px] uppercase tracking-[0.12em] text-[#64748b]">{guide}</p>
            <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.7] text-[#cbd5e1]">{copy?.forWhat}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <PrimaryLink to={`/app/new?format=${f.id}`}>
                Open the editor at {f.w} × {f.h}
                <ArrowRight size={15} aria-hidden />
              </PrimaryLink>
            </div>
            <p className="mt-3 text-[12px] text-[#64748b]">{f.note}.</p>
          </div>

          {/* A real template, composed at this format's own pixels. */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-full max-w-[360px]">
              <p className="site-num mb-2 text-center text-[11px] text-[#64748b]">{f.w} px</p>
              <div className="flex items-center gap-2">
                <span className="site-num rotate-180 text-[11px] text-[#64748b] [writing-mode:vertical-rl]">
                  {f.h} px
                </span>
                <div
                  className="mx-auto overflow-hidden rounded-[6px] shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/15"
                  style={{ width: preview.w, height: preview.h }}
                >
                  <ScaledSlide id={PREVIEW_TEMPLATE} w={f.w} h={f.h} eager radius={0} />
                </div>
              </div>
              <p className="mt-3 text-center text-[11.5px] leading-[1.5] text-[#64748b]">
                The Bloom template, rendered at {f.w} × {f.h}.
              </p>
            </div>
          </div>
        </div>
      </Container>

      <Container className="mt-12 pb-16 sm:mt-16">
        <div
          className={`grid gap-px overflow-hidden rounded-xl bg-white/10 ${hasAccepts ? 'sm:grid-cols-2' : ''}`}
        >
          {hasAccepts ? (
            <div className="bg-[#0f172a] p-6 sm:p-7">
              <h2 className="site-label text-[#64748b]">What the platform accepts</h2>
              <ul className="mt-4 max-w-[68ch] space-y-3">
                {copy?.accepts?.map((a) => (
                  <li key={a} className="relative pl-4 text-[13.5px] leading-[1.65] text-[#cbd5e1]">
                    <span aria-hidden className="absolute left-0 top-[0.6em] h-[3px] w-[3px] rounded-full bg-[#3b82f6]" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="bg-[#0f172a] p-6 sm:p-7">
            <h2 className="site-label text-[#64748b]">
              {f.family === 'social' ? 'What goes wrong at this size' : 'Why screenshots get rejected'}
            </h2>
            <ul className="mt-4 max-w-[68ch] space-y-3">
              {copy?.pitfalls.map((p) => (
                <li key={p} className="relative pl-4 text-[13.5px] leading-[1.65] text-[#cbd5e1]">
                  <span aria-hidden className="absolute left-0 top-[0.6em] h-[3px] w-[3px] rounded-full bg-[#475569]" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {copy?.source ? (
          <p className="mt-6 text-[12.5px] leading-[1.7] text-[#64748b]">
            Rules read on {CHECKED} from{' '}
            <a
              href={copy.source.url}
              target="_blank"
              rel="noreferrer"
              className="text-[#94a3b8] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]"
            >
              {copy.source.label}
            </a>
            . The store can change them; check before you submit.
          </p>
        ) : null}

        <nav aria-label="Other sizes" className="mt-12 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2">
          <a href={`#/sizes/${prev.id}`} className="group bg-[#0f172a] p-5 transition-colors hover:bg-white/[0.03]">
            <span className="site-label flex items-center gap-1.5 text-[#64748b]">
              <ArrowLeft size={12} aria-hidden /> Previous
            </span>
            <span className="mt-2 flex items-baseline justify-between gap-3">
              <span className="text-[14px] text-[#f5f5f7]">{prev.label}</span>
              <span className="site-num text-[12px] text-[#64748b]">
                {prev.w} × {prev.h}
              </span>
            </span>
          </a>
          <a href={`#/sizes/${next.id}`} className="group bg-[#0f172a] p-5 text-right transition-colors hover:bg-white/[0.03]">
            <span className="site-label flex items-center justify-end gap-1.5 text-[#64748b]">
              Next <ArrowRight size={12} aria-hidden />
            </span>
            <span className="mt-2 flex items-baseline justify-between gap-3">
              <span className="site-num text-[12px] text-[#64748b]">
                {next.w} × {next.h}
              </span>
              <span className="text-[14px] text-[#f5f5f7]">{next.label}</span>
            </span>
          </a>
        </nav>
      </Container>
    </SitePage>
  )
}
