import { ArrowLeft, ArrowRight, Check, Minus } from 'lucide-react'
import { Container, Eyebrow, PrimaryLink, TextLink } from './ui'
import { SitePage } from './SiteChrome'
import { CHECKED, COMPETITORS, COMPETITOR_BY_SLUG, OURS } from './compare'

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="site-label text-[#64748b]">{children}</h2>
}

export function CompareIndex() {
  return (
    <SitePage path="/compare">
      <Container className="pt-14 pb-16 sm:pt-20">
        <Eyebrow>Compare</Eyebrow>
        <h1 className="site-display mt-4 max-w-[22ch] text-[clamp(2.3rem,5.8vw,3.8rem)] text-[#f5f5f7]">
          The other tools, read honestly.
        </h1>
        <p className="mt-5 max-w-[64ch] text-[15px] leading-[1.65] text-[#94a3b8]">
          Four tools that do part of this job. Each page below lists what that product's own page said on{' '}
          {CHECKED}, what Launchset does, and where the other tool is ahead. Nothing is inferred, and nothing is
          softened in our favour.
        </p>

        <ul className="mt-10 border-t border-white/10">
          {COMPETITORS.map((c) => (
            <li key={c.slug} className="border-b border-white/[0.07]">
              <a href={`#/compare/${c.slug}`} className="group flex flex-wrap items-baseline gap-x-4 gap-y-1 py-5">
                <span className="text-[15px] font-medium text-[#f5f5f7]">Launchset vs {c.name}</span>
                <span className="text-[12.5px] text-[#64748b]">{c.domain}</span>
                <ArrowRight
                  size={14}
                  aria-hidden
                  className="ml-auto text-[#475569] transition-all group-hover:translate-x-0.5 group-hover:text-[#f5f5f7]"
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <PrimaryLink to="/app">
            Open the editor
            <ArrowRight size={15} aria-hidden />
          </PrimaryLink>
          <TextLink to="/free" className="self-center">
            What free includes
          </TextLink>
        </div>
      </Container>
    </SitePage>
  )
}

export function ComparePage({ slug }: { slug: string }) {
  const c = COMPETITOR_BY_SLUG[slug]
  if (!c) {
    return (
      <SitePage path="/compare">
        <Container className="py-24">
          <h1 className="site-display text-[2rem] text-[#f5f5f7]">No comparison here.</h1>
          <p className="mt-3 text-[14px] text-[#94a3b8]">
            <a href="#/compare" className="underline decoration-white/25 underline-offset-2">
              All comparisons
            </a>
          </p>
        </Container>
      </SitePage>
    )
  }

  return (
    <SitePage path="/compare">
      <Container className="pt-10 pb-16 sm:pt-14">
        <a href="#/compare" className="inline-flex items-center gap-1.5 text-[12.5px] text-[#64748b] transition-colors hover:text-[#f5f5f7]">
          <ArrowLeft size={13} aria-hidden />
          All comparisons
        </a>

        <Eyebrow className="mt-8">Comparison</Eyebrow>
        <h1 className="site-display mt-3 text-[clamp(2.2rem,5.4vw,3.6rem)] text-[#f5f5f7]">
          Launchset vs {c.name}
        </h1>
        <p className="mt-5 max-w-[64ch] text-[15px] leading-[1.7] text-[#cbd5e1]">{c.what}</p>

        {/* Their page */}
        <section className="mt-12">
          <SectionLabel>What {c.name}'s own page says</SectionLabel>
          <ul className="mt-4 max-w-[78ch] space-y-3">
            {c.theySay.map((line) => (
              <li key={line} className="relative pl-4 text-[14px] leading-[1.7] text-[#cbd5e1]">
                <span aria-hidden className="absolute left-0 top-[0.62em] h-[3px] w-[3px] rounded-full bg-[#3b82f6]" />
                {line}
              </li>
            ))}
          </ul>
          {c.theirClaims?.length ? (
            <ul className="mt-4 max-w-[78ch] space-y-2">
              {c.theirClaims.map((line) => (
                <li key={line} className="text-[13px] leading-[1.7] text-[#94a3b8]">
                  {line}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-5 text-[12.5px] leading-[1.7] text-[#64748b]">
            Read on {CHECKED} at{' '}
            <a
              href={c.pricingUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#94a3b8] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]"
            >
              {c.pricingUrl.replace('https://', '')}
            </a>{' '}
            and{' '}
            <a
              href={c.homeUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#94a3b8] underline decoration-white/20 underline-offset-2 hover:text-[#f5f5f7]"
            >
              {c.domain}
            </a>
            . We did not sign up, so anything a page did not state is not claimed here.
          </p>
        </section>

        {/* Ours */}
        <section className="mt-12">
          <SectionLabel>What Launchset does</SectionLabel>
          <div className="mt-4 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2">
            <div className="bg-[#0f172a] p-6">
              <ul className="space-y-3">
                {OURS.do.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-[13.5px] leading-[1.65] text-[#cbd5e1]">
                    <Check size={14} aria-hidden className="mt-0.5 shrink-0 text-[#3b82f6]" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#0f172a] p-6">
              <p className="site-label text-[#475569]">And what it does not</p>
              <ul className="mt-3 space-y-3">
                {OURS.dont.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-[13.5px] leading-[1.65] text-[#94a3b8]">
                    <Minus size={14} aria-hidden className="mt-0.5 shrink-0 text-[#475569]" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Where they are ahead */}
        <section className="mt-12">
          <SectionLabel>Where {c.name} is ahead</SectionLabel>
          <ul
            className={`mt-4 grid gap-px overflow-hidden rounded-xl bg-white/10 ${
              c.ahead.length % 2 === 0 ? 'sm:grid-cols-2' : ''
            }`}
          >
            {c.ahead.map((line) => (
              <li key={line} className="bg-[#0f172a] p-5 text-[13.5px] leading-[1.65] text-[#cbd5e1]">
                {line}
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-10 max-w-[70ch] text-[12.5px] leading-[1.7] text-[#64748b]">
          Prices and features change. Everything above about {c.name} was read from its own pages on {CHECKED};
          check them before you buy anything. Launchset is free and does not need you to buy anything at all.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <PrimaryLink to="/app">
            Open the editor
            <ArrowRight size={15} aria-hidden />
          </PrimaryLink>
          <TextLink to="/free" className="self-center">
            What free includes
          </TextLink>
          <TextLink to="/tools" className="self-center">
            The free tools
          </TextLink>
        </div>
      </Container>
    </SitePage>
  )
}
