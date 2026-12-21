import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { FORMATS } from '../data/formats'
import { GALLERY } from '../data/gallery'
import { Container, Eyebrow, PrimaryLink, SecondaryLink, SectionHead, TextLink } from './ui'
import { CoverRow, TemplateWall } from './Cover'
import { SiteFooter, SiteHeader, TemplatesLink } from './SiteChrome'

// Five cards across five app categories, and no two neighbours share one: atlas
// and ledger are both Finance and both draw the finance sample screen, so side
// by side they repeated the same label twice in the first thing a visitor sees.
// Reordered rather than swapped so the row is still the same five cards.
const HERO_COVERS = ['bloom', 'atlas', 'poster', 'ledger', 'loom']
const STORE_FORMATS = FORMATS.filter((f) => f.family !== 'social')
const HEADLINE_FORMATS = ['ios-69', 'ios-65', 'ios-55', 'ipad-13', 'android-phone', 'android-feature']

const FACTS = [
  { value: String(GALLERY.length), label: 'templates' },
  { value: String(FORMATS.length), label: 'export sizes' },
  { value: 'PNG', label: 'and a ZIP of the set' },
  { value: 'Local', label: 'nothing is uploaded' },
]

const STEPS = [
  {
    n: '01',
    title: 'Pick a template',
    body: 'Each one is a five-screen set with its own ground, type and device treatment. Or start empty and build from ten layouts, ten themes and four typefaces.',
  },
  {
    n: '02',
    title: 'Add your screens',
    body: 'Drop 3 to 10 screenshots. Every file is decoded on your device, downscaled to a 2000px working copy and read for its platform from its own pixels.',
  },
  {
    n: '03',
    title: 'Export',
    body: 'One PNG per screen at the format’s true pixel size, or the whole set as a ZIP. The dialog reports the measured width and height of every file it made.',
  },
]

export function Landing({ onOpenEditor }: { onOpenEditor: () => void }) {
  return (
    <div className="min-h-dvh bg-[#0f172a] text-[#f5f5f7]">
      <SiteHeader path="/" />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-[0.55]"
            style={{
              background:
                'radial-gradient(60% 100% at 18% 0%, rgba(59,130,246,0.16) 0%, rgba(59,130,246,0) 70%)',
            }}
          />
          <Container className="relative pt-14 sm:pt-24">
            <Eyebrow>Free · no account · no upload</Eyebrow>
            <h1 className="site-display mt-5 max-w-[15ch] text-[clamp(2.5rem,7.4vw,4.9rem)] text-[#f5f5f7]">
              Store screenshots, without the design project.
            </h1>
            <p className="mt-6 max-w-[54ch] text-[15px] leading-[1.65] text-[#94a3b8] sm:text-[17px]">
              Drop in your app screens, choose a template, and export at the exact pixel size the App Store
              and Google Play ask for. It runs in your browser, on your device.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <PrimaryLink to="/app">
                Open the editor
                <ArrowRight size={15} aria-hidden />
              </PrimaryLink>
              <TemplatesLink className="inline-flex h-12 select-none items-center justify-center gap-2 rounded-xl border border-white/15 px-5 text-[14px] font-medium text-[#f5f5f7] transition-colors hover:border-white/30 hover:bg-white/[0.04]">
                See the templates
              </TemplatesLink>
            </div>
            <p className="mt-4 text-[12.5px] text-[#64748b]">
              No card, no watermark, no export limit, no trial clock.
            </p>
          </Container>

          {/* Facts */}
          <Container className="mt-14 sm:mt-20">
            <dl className="grid grid-cols-2 border-y border-white/10 sm:grid-cols-4">
              {FACTS.map((f, i) => (
                <div
                  key={f.label}
                  className={`px-0 py-5 sm:px-6 sm:py-6 ${i % 2 === 1 ? 'pl-5 sm:pl-6' : ''} ${
                    i > 1 ? 'border-t border-white/10 sm:border-t-0' : ''
                  } ${i > 0 ? 'sm:border-l sm:border-white/10' : ''}`}
                >
                  <dt className="site-num text-[22px] leading-none text-[#f5f5f7]">{f.value}</dt>
                  <dd className="mt-2 text-[11.5px] uppercase tracking-[0.12em] text-[#64748b]">{f.label}</dd>
                </div>
              ))}
            </dl>
          </Container>

          {/* A row of real covers */}
          <Container className="mt-14 pb-16 sm:mt-20 sm:pb-24">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="site-label text-[#64748b]">From the library</p>
                <p className="mt-2 text-[15px] text-[#f5f5f7]">
                  Bloom, Atlas, Ledger, Poster, Loom. Each one is a five-screen set, and this is how it starts.
                </p>
              </div>
              <TemplatesLink className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                See all {GALLERY.length}
                <ArrowUpRight size={14} aria-hidden className="transition-transform group-hover:-translate-y-0.5" />
              </TemplatesLink>
            </div>
            <div className="mt-5">
              <CoverRow ids={HERO_COVERS} />
            </div>
          </Container>
        </section>

        {/* Templates */}
        <section id="templates" className="scroll-mt-16 border-t border-white/10">
          <Container className="py-16 sm:py-24">
            <SectionHead
              eyebrow="Templates"
              title={`${GALLERY.length} templates, each a full set.`}
              sub="Every template is five screens: a cover, three inside screens and a close. Pick one and your screenshots drop straight into it. What you see here is the template itself, drawn from its own data, not a picture of it."
            />
            <div className="mt-10 sm:mt-14">
              <TemplateWall onUse={onOpenEditor} />
            </div>
          </Container>
        </section>

        {/* How it works */}
        <section className="border-t border-white/10">
          <Container className="py-16 sm:py-24">
            <SectionHead eyebrow="How it works" title="Three steps, no account." />
            <ol className="mt-10 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:mt-14 sm:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="bg-[#0f172a] p-6 sm:p-7">
                  <span className="site-num text-[11px] text-[#3b82f6]">{s.n}</span>
                  <h3 className="mt-3 text-[17px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">{s.title}</h3>
                  <p className="mt-2.5 text-[13.5px] leading-[1.65] text-[#94a3b8]">{s.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[13px] text-[#64748b]">
              Headlines, layout, theme, typeface and device frames are editable per screen, and undo keeps 60
              steps.
            </p>
          </Container>
        </section>

        {/* Sizes */}
        <section className="border-t border-white/10">
          <Container className="py-16 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
              <SectionHead
                eyebrow="Sizes"
                title="The numbers the stores actually ask for."
                sub={`Launchset exports at exact pixel sizes, not a scaled-up guess. ${STORE_FORMATS.length} store formats and ${
                  FORMATS.length - STORE_FORMATS.length
                } social and ad sizes, with a page for each: the pixels, what it is for, and what gets screenshots rejected.`}
              />
              <div>
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="site-label text-[#64748b]">
                      <th className="border-b border-white/10 pb-2.5 font-medium">Format</th>
                      <th className="border-b border-white/10 pb-2.5 text-right font-medium">Pixels</th>
                      <th className="w-8 border-b border-white/10" />
                    </tr>
                  </thead>
                  <tbody>
                    {HEADLINE_FORMATS.map((id) => {
                      const f = FORMATS.find((x) => x.id === id)
                      if (!f) return null
                      return (
                        <tr key={id} className="group">
                          <td className="border-b border-white/[0.07] py-3 pr-4 text-[13.5px] text-[#f5f5f7]">
                            <a href={`#/sizes/${id}`} className="block group-hover:text-white">
                              {f.label}
                            </a>
                          </td>
                          <td className="site-num border-b border-white/[0.07] py-3 text-right text-[13.5px] text-[#94a3b8]">
                            <a href={`#/sizes/${id}`} className="block group-hover:text-[#f5f5f7]">
                              {f.w} × {f.h}
                            </a>
                          </td>
                          <td className="border-b border-white/[0.07] py-3 text-right">
                            <a href={`#/sizes/${id}`} aria-label={`${f.label} size guide`}>
                              <ArrowUpRight size={14} aria-hidden className="text-[#475569] group-hover:text-[#f5f5f7]" />
                            </a>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                <div className="mt-5">
                  <TextLink to="/sizes">All {FORMATS.length} sizes</TextLink>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* Privacy */}
        <section className="border-t border-white/10">
          <Container className="py-16 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
              <SectionHead
                eyebrow="Privacy"
                title="Nothing leaves the device."
                sub="Screenshots are decoded in the browser and stored in this browser’s IndexedDB. There is no upload step, no account, no analytics and no third-party request once the page has loaded."
              />
              <div className="grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-3">
                {[
                  { t: 'Decoded locally', d: 'Files are read by the page you are looking at, not by a server.' },
                  { t: 'Stored locally', d: 'Projects live in IndexedDB on this device. Export a .launchset file to move one.' },
                  { t: 'Nothing to sign into', d: 'No email, no password, no account to lose.' },
                ].map((x) => (
                  <div key={x.t} className="bg-[#0f172a] p-6">
                    <p className="text-[13.5px] font-medium text-[#f5f5f7]">{x.t}</p>
                    <p className="mt-2 text-[12.5px] leading-[1.6] text-[#94a3b8]">{x.d}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-8">
              <TextLink to="/privacy">Read the privacy page</TextLink>
            </div>
          </Container>
        </section>

        {/* Free */}
        <section className="border-t border-white/10">
          <Container className="py-16 sm:py-24">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[640px]">
                <Eyebrow>Free</Eyebrow>
                <h2 className="site-display mt-3 text-[clamp(2rem,5vw,3.4rem)] text-[#f5f5f7]">
                  Free. Not a trial.
                </h2>
                <p className="mt-5 max-w-[58ch] text-[15px] leading-[1.65] text-[#94a3b8]">
                  One version, every template, every size. No card, no account, no watermark, no export limit,
                  and nothing that stops working in seven days.
                </p>
                <div className="mt-7">
                  <TextLink to="/free">What free includes</TextLink>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryLink to="/app">
                  Open the editor
                  <ArrowRight size={15} aria-hidden />
                </PrimaryLink>
                <SecondaryLink to="/sizes">Browse sizes</SecondaryLink>
              </div>
            </div>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
