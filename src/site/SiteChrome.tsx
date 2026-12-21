import { useEffect, useState, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'
import { Container } from './ui'

/** The template wall lives on the landing page; these links jump to it from anywhere. */
export function TemplatesLink({
  children,
  className = '',
  onNavigate,
}: {
  children: ReactNode
  className?: string
  onNavigate?: () => void
}) {
  return (
    <a
      href="#/"
      className={className}
      onClick={(e) => {
        const hash = window.location.hash
        const onHome = hash === '' || hash === '#' || hash === '#/'
        if (onHome) {
          e.preventDefault()
          document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else {
          // The route change lands on the landing page; scroll once it has rendered.
          window.setTimeout(() => {
            document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 90)
        }
        onNavigate?.()
      }}
    >
      {children}
    </a>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <a href="#/" aria-label="Launchset home" className={`flex items-center gap-2.5 ${className}`}>
      <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-[#f5f5f7]">
        <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden>
          <path d="M8 5.5l10 6.5-10 6.5z" fill="#0f172a" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#f5f5f7]">
        Launch<span className="text-[#3b82f6]">set</span>
      </span>
    </a>
  )
}

export function SiteHeader({ path }: { path: string }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [path])

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0f172a]/85 backdrop-blur-xl">
      <Container>
        <div className="flex h-16 items-center gap-8">
          <Logo />
          <nav aria-label="Site" className="hidden items-center gap-7 sm:flex">
            <TemplatesLink className="text-[13.5px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
              Templates
            </TemplatesLink>
            <a
              href="#/tools"
              className={`text-[13.5px] transition-colors ${
                path.startsWith('/tools') ? 'text-[#f5f5f7]' : 'text-[#94a3b8] hover:text-[#f5f5f7]'
              }`}
            >
              Tools
            </a>
            <a
              href="#/sizes"
              className={`text-[13.5px] transition-colors ${
                path.startsWith('/sizes') ? 'text-[#f5f5f7]' : 'text-[#94a3b8] hover:text-[#f5f5f7]'
              }`}
            >
              Sizes
            </a>
            <a
              href="#/compare"
              className={`text-[13.5px] transition-colors ${
                path.startsWith('/compare') ? 'text-[#f5f5f7]' : 'text-[#94a3b8] hover:text-[#f5f5f7]'
              }`}
            >
              Compare
            </a>
            <a
              href="#/free"
              className={`text-[13.5px] transition-colors ${
                path.startsWith('/free') ? 'text-[#f5f5f7]' : 'text-[#94a3b8] hover:text-[#f5f5f7]'
              }`}
            >
              Free
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a
              href="#/app"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#f5f5f7] px-3.5 text-[13px] font-medium text-[#0f172a] transition-colors hover:bg-white"
            >
              Open the editor
            </a>
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#94a3b8] hover:bg-white/[0.06] hover:text-[#f5f5f7] sm:hidden"
            >
              {open ? <X size={17} aria-hidden /> : <Menu size={17} aria-hidden />}
            </button>
          </div>
        </div>
      </Container>
      {open ? (
        <div className="border-t border-white/10 bg-[#0f172a] sm:hidden">
          <Container>
            <nav aria-label="Site" className="flex flex-col py-2">
              <TemplatesLink
                onNavigate={() => setOpen(false)}
                className="border-b border-white/[0.06] py-3.5 text-[15px] text-[#f5f5f7]"
              >
                Templates
              </TemplatesLink>
              <a
                href="#/tools"
                onClick={() => setOpen(false)}
                className="border-b border-white/[0.06] py-3.5 text-[15px] text-[#f5f5f7]"
              >
                Tools
              </a>
              <a
                href="#/sizes"
                onClick={() => setOpen(false)}
                className="border-b border-white/[0.06] py-3.5 text-[15px] text-[#f5f5f7]"
              >
                Sizes
              </a>
              <a
                href="#/compare"
                onClick={() => setOpen(false)}
                className="border-b border-white/[0.06] py-3.5 text-[15px] text-[#f5f5f7]"
              >
                Compare
              </a>
              <a href="#/free" onClick={() => setOpen(false)} className="border-b border-white/[0.06] py-3.5 text-[15px] text-[#f5f5f7]">
                Free
              </a>
              <a href="#/app" onClick={() => setOpen(false)} className="py-3.5 text-[15px] text-[#94a3b8]">
                Open the editor
              </a>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[30ch] text-[13px] leading-[1.6] text-[#94a3b8]">
              Store screenshots, made in your browser. Nothing is uploaded, and there is nothing to pay.
            </p>
          </div>
          <FooterColumn
            title="Product"
            links={
              <>
                <li>
                  <a href="#/app" className="text-[13px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                    Open the editor
                  </a>
                </li>
                <li>
                  <TemplatesLink className="text-[13px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                    Templates
                  </TemplatesLink>
                </li>
                <li>
                  <a href="#/tools" className="text-[13px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                    Tools
                  </a>
                </li>
                <li>
                  <a href="#/sizes" className="text-[13px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                    Sizes
                  </a>
                </li>
                <li>
                  <a href="#/compare" className="text-[13px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                    Compare
                  </a>
                </li>
              </>
            }
          />
          <FooterColumn
            title="Store sizes"
            links={
              <>
                {[
                  ['iPhone 6.9"', '/sizes/ios-69'],
                  ['iPhone 6.5"', '/sizes/ios-65'],
                  ['iPad 13"', '/sizes/ipad-13'],
                  ['Play phone', '/sizes/android-phone'],
                  ['Feature graphic', '/sizes/android-feature'],
                ].map(([label, to]) => (
                  <li key={to}>
                    <a href={`#${to}`} className="text-[13px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                      {label}
                    </a>
                  </li>
                ))}
              </>
            }
          />
          <FooterColumn
            title="Free and legal"
            links={
              <>
                {[
                  ['Free', '/free'],
                  ['Terms', '/terms'],
                  ['Privacy', '/privacy'],
                ].map(([label, to]) => (
                  <li key={to}>
                    <a href={`#${to}`} className="text-[13px] text-[#94a3b8] transition-colors hover:text-[#f5f5f7]">
                      {label}
                    </a>
                  </li>
                ))}
              </>
            }
          />
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] text-[#64748b] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Launchset</p>
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Runs entirely in your browser.</span>
            <a
              href="https://github.com/Bandi-maya/launchset"
              target="_blank"
              rel="noreferrer"
              className="text-[#94a3b8] transition-colors hover:text-[#f5f5f7]"
            >
              Source on GitHub
            </a>
          </p>
        </div>
      </Container>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: ReactNode }) {
  return (
    <div>
      <p className="site-label text-[#64748b]">{title}</p>
      <ul className="mt-4 space-y-2.5">{links}</ul>
    </div>
  )
}

/** The dark shell every marketing page sits in. */
export function SitePage({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#0f172a] text-[#f5f5f7]">
      <SiteHeader path={path} />
      <main>{children}</main>
      <SiteFooter />
    </div>
  )
}

/** A dark 404 that still offers a way into the app and the site. */
export function SiteNotFound({ path }: { path: string }) {
  return (
    <SitePage path="">
      <Container className="py-24 sm:py-32">
        <p className="site-label text-[#64748b]">404</p>
        <h1 className="site-display mt-4 max-w-[20ch] text-[clamp(2.2rem,5.4vw,3.4rem)] text-[#f5f5f7]">
          That page is not here.
        </h1>
        <p className="mt-4 max-w-[54ch] text-[14.5px] leading-[1.65] text-[#94a3b8]">
          The address may have moved. Everything the site offers is one link away.
          {path ? <span className="mt-2 block font-mono text-[11.5px] text-[#475569]">#{path}</span> : null}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#/app"
            className="inline-flex h-11 items-center rounded-xl bg-[#f5f5f7] px-5 text-[13.5px] font-medium text-[#0f172a] hover:bg-white"
          >
            Open the editor
          </a>
          <a
            href="#/"
            className="inline-flex h-11 items-center rounded-xl border border-white/15 px-5 text-[13.5px] font-medium text-[#f5f5f7] hover:border-white/30"
          >
            Back to the site
          </a>
        </div>
      </Container>
    </SitePage>
  )
}
