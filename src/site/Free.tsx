import { ArrowRight, Check, Minus } from 'lucide-react'
import { Container, Eyebrow, PrimaryLink, SecondaryLink, TextLink } from './ui'
import { SitePage } from './SiteChrome'
import { FORMATS } from '../data/formats'
import { GALLERY } from '../data/gallery'

const INCLUDED = [
  `All ${GALLERY.length} templates, each a five-screen set`,
  `All ${FORMATS.length} export sizes: App Store, Google Play, social and ads`,
  'Unlimited exports, PNG per screen or the whole set as a ZIP',
  'No watermark and no export limit',
  'No account, no email address, no card',
  'Projects saved in this browser, and a .launchset file to move one',
]

const WHY = [
  {
    title: 'No server',
    body: 'The site is a set of static files. Nothing renders your exports on a machine that bills by the minute.',
  },
  {
    title: 'No accounts',
    body: 'Nothing to store, nothing to reset, nothing to support. There is no user database because there are no users to record.',
  },
  {
    title: 'No per-export cost',
    body: 'Your browser composes the screen and encodes the PNG. The thousandth export costs the same as the first.',
  },
]

const NOT = [
  {
    title: 'It does not upload to the stores',
    body: 'You export the PNGs and upload them to App Store Connect or Play Console yourself. There is no store connection and no publishing step.',
  },
  {
    title: 'It does not write your copy',
    body: 'Headlines come with the template and from a copy bank, and you edit them by hand. There is no AI generating them, so nothing is invented on your behalf.',
  },
  {
    title: 'It does not sync',
    body: 'Projects live in this browser on this device. Export a .launchset file to open one somewhere else.',
  },
  {
    title: 'It does not produce Fastlane packages',
    body: 'Exports are PNG. No store API, no package for a build pipeline.',
  },
]

export function FreePage() {
  return (
    <SitePage path="/free">
      <Container className="pt-14 pb-14 sm:pt-20 sm:pb-20">
        <Eyebrow>Free</Eyebrow>
        <h1 className="site-display mt-4 max-w-[18ch] text-[clamp(2.4rem,6.4vw,4.2rem)] text-[#f5f5f7]">
          Free. Not a trial.
        </h1>
        <p className="mt-6 max-w-[60ch] text-[15px] leading-[1.65] text-[#94a3b8] sm:text-[17px]">
          There is one version of Launchset and it costs nothing. Every template, every size, every export.
          No tier above this one, no feature held back, nothing that stops working when a clock runs out.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <PrimaryLink to="/app">
            Open the editor
            <ArrowRight size={15} aria-hidden />
          </PrimaryLink>
          <SecondaryLink to="/sizes">See the sizes</SecondaryLink>
        </div>
      </Container>

      <section className="border-t border-white/10">
        <Container className="py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div>
              <h2 className="site-display text-[clamp(1.6rem,3vw,2.2rem)] text-[#f5f5f7]">What free includes</h2>
              <p className="mt-4 max-w-[42ch] text-[14px] leading-[1.65] text-[#94a3b8]">
                The whole app. There is no line where the free part ends.
              </p>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-3 bg-[#0f172a] p-5">
                  <Check size={15} aria-hidden className="mt-0.5 shrink-0 text-[#3b82f6]" />
                  <span className="text-[13.5px] leading-[1.55] text-[#e2e8f0]">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="border-t border-white/10">
        <Container className="py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div>
              <h2 className="site-display text-[clamp(1.6rem,3vw,2.2rem)] text-[#f5f5f7]">Why it costs nothing</h2>
              <p className="mt-4 max-w-[42ch] text-[14px] leading-[1.65] text-[#94a3b8]">
                Not a launch offer, and not a plan to start charging later. The work happens on your device, so
                there is no meter to read.
              </p>
            </div>
            <div>
              <dl className="grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-3">
                {WHY.map((x) => (
                  <div key={x.title} className="bg-[#0f172a] p-5">
                    <dt className="text-[13.5px] font-medium text-[#f5f5f7]">{x.title}</dt>
                    <dd className="mt-2 text-[12.5px] leading-[1.6] text-[#94a3b8]">{x.body}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 max-w-[64ch] text-[13.5px] leading-[1.7] text-[#94a3b8]">
                Every product on the comparison pages charges something for this job. Here there is nothing to
                buy: one version, no tier, no watermark, no export limit and no card. The prices are on{' '}
                <a href="#/compare" className="text-[#cbd5e1] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]">
                  the comparisons
                </a>
                , next to the product that charges them, so you can check them yourself.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-white/10">
        <Container className="py-14 sm:py-20">
          <h2 className="site-display max-w-[24ch] text-[clamp(1.6rem,3.4vw,2.4rem)] text-[#f5f5f7]">
            What it does not do
          </h2>
          <p className="mt-4 max-w-[60ch] text-[14.5px] leading-[1.65] text-[#94a3b8]">
            A free tool should be clear about its edges. These are the ones that matter before you start.
          </p>
          <dl className="mt-9 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2">
            {NOT.map((x) => (
              <div key={x.title} className="bg-[#0f172a] p-6">
                <dt className="flex items-start gap-2.5 text-[14px] font-medium text-[#f5f5f7]">
                  <Minus size={15} aria-hidden className="mt-0.5 shrink-0 text-[#475569]" />
                  {x.title}
                </dt>
                <dd className="mt-2.5 pl-[26px] text-[13px] leading-[1.65] text-[#94a3b8]">{x.body}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-7 max-w-[62ch] text-[13px] leading-[1.65] text-[#64748b]">
            Everything above is a limit of a static, offline-first tool. None of it is waiting on a paid plan.
          </p>
        </Container>
      </section>

      <section className="border-t border-white/10">
        <Container className="py-14 sm:py-20">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="site-display text-[clamp(1.7rem,3.6vw,2.6rem)] text-[#f5f5f7]">Start a set.</h2>
              <p className="mt-3 max-w-[48ch] text-[14px] leading-[1.65] text-[#94a3b8]">
                Pick a template or open an empty project. The editor is one click away and nothing asks you to
                sign in.
              </p>
              <div className="mt-6">
                <TextLink to="/privacy">What is stored on your device</TextLink>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <PrimaryLink to="/app">
                Open the editor
                <ArrowRight size={15} aria-hidden />
              </PrimaryLink>
            </div>
          </div>
        </Container>
      </section>
    </SitePage>
  )
}
