import type { ReactNode } from 'react'
import { Container, Eyebrow } from './ui'
import { SitePage } from './SiteChrome'

const UPDATED = '21 December 2026'

function H2({ children }: { children: ReactNode }) {
  return <h2 className="mt-11 text-[15px] font-semibold tracking-[-0.01em] text-[#f5f5f7]">{children}</h2>
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-[14px] leading-[1.72] text-[#94a3b8]">{children}</p>
}

function UL({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item, i) => (
        <li key={i} className="relative pl-4 text-[14px] leading-[1.72] text-[#94a3b8]">
          <span aria-hidden className="absolute left-0 top-[0.62em] h-[3px] w-[3px] rounded-full bg-[#475569]" />
          {item}
        </li>
      ))}
    </ul>
  )
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noreferrer' : undefined}
      className="text-[#f5f5f7] underline decoration-white/25 underline-offset-[3px] transition-colors hover:decoration-white/70"
    >
      {children}
    </a>
  )
}

function LegalShell({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <Container className="pt-14 pb-20 sm:pt-20">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="site-display mt-4 max-w-[22ch] text-[clamp(2.2rem,5.4vw,3.4rem)] text-[#f5f5f7]">{title}</h1>
      <p className="mt-5 max-w-[64ch] text-[15px] leading-[1.7] text-[#cbd5e1]">{lead}</p>
      <p className="site-label mt-8 text-[#64748b]">Last updated {UPDATED}</p>
      <div className="mt-8 max-w-[68ch] border-t border-white/10 pt-2">{children}</div>
    </Container>
  )
}

export function TermsPage() {
  return (
    <SitePage path="/terms">
      <LegalShell
        eyebrow="Terms"
        title="Terms of use"
        lead="Launchset is a free tool that runs in your browser. These terms are short because there is not much to them."
      >
        <H2>Using it</H2>
        <P>
          You can use Launchset for anything you like, including commercial work, at no cost. No account is
          created, no payment is taken and nothing is asked of you beyond opening the page.
        </P>

        <H2>Your work is yours</H2>
        <P>
          The screenshots you load, the text you write and the files you export belong to you. No licence is
          claimed over them. They are never received here: the app composes and exports them inside your own
          browser.
        </P>

        <H2>What you are responsible for</H2>
        <P>
          Store rules are set by Apple and Google, not by this tool, and they change. You are responsible for
          the images you upload and for making sure they follow the{' '}
          <A href="https://developer.apple.com/app-store/review/guidelines/">App Store Review Guidelines</A> and
          the <A href="https://support.google.com/googleplay/android-developer/answer/9898842">Play metadata policy</A>,
          including holding the rights to any imagery, trademarks or account data shown in a screenshot.
        </P>
        <P>
          Do not use the site to break the law, to publish a listing that misleads people, or to attack or
          overload it.
        </P>

        <H2>No warranty</H2>
        <P>
          Launchset is provided as it is. There is no warranty that it will stay available, that a store will
          accept an export, or that a project will survive your browser clearing its storage. If a project
          matters, export it as a .launchset file.
        </P>

        <H2>Liability</H2>
        <P>
          To the extent the law allows, there is no liability for lost projects, rejected listings or lost
          sales. Nothing here limits a right you have that cannot be limited.
        </P>

        <H2>Changes</H2>
        <P>
          The tool and these terms can change, and the date above is when they last did. A change that affects
          what you can do with your work will be stated on this page.
        </P>

        <H2>Contact</H2>
        <P>
          Questions or problems: open an issue at{' '}
          <A href="https://github.com/Bandi-maya/launchset">github.com/Bandi-maya/launchset</A>.
        </P>
      </LegalShell>
    </SitePage>
  )
}

export function PrivacyPage() {
  return (
    <SitePage path="/privacy">
      <LegalShell
        eyebrow="Privacy"
        title="Privacy"
        lead="Nothing you load into Launchset is sent anywhere. The app runs in your browser and the work stays there."
      >
        <H2>What is stored on your device</H2>
        <UL
          items={[
            <>
              <span className="text-[#e2e8f0]">Projects.</span> The screenshots you add (downscaled to 2000px
              working copies), your headlines, layout, theme and format, saved in IndexedDB in this browser.
            </>,
            <>
              <span className="text-[#e2e8f0]">Folder labels.</span> The names you give folders on the projects
              screen, kept in localStorage.
            </>,
            'Nothing else. No tracking cookie, no analytics script, no session identifier.',
          ]}
        />

        <H2>What is not collected</H2>
        <P>
          No name, no email address, no account, no password, no usage data and no crash reports. The app makes
          no request to a third-party server: the fonts, the code and the template images are served from the
          same place as the page.
        </P>

        <H2>Hosting</H2>
        <P>
          The site is served by GitHub Pages. As with any web host, GitHub's servers see the request that loads
          the page, and that is covered by{' '}
          <A href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
            GitHub's privacy statement
          </A>
          . Your screenshots are not part of that request, because they never leave the browser.
        </P>

        <H2>Deleting your data</H2>
        <P>
          Clearing this site's data in your browser removes every project with it, and there is no copy
          anywhere else to delete. To keep a project, export it as a .launchset file first.
        </P>

        <H2>Changes</H2>
        <P>
          If this ever changes, for example if a feature needs a server, this page will say so before it ships,
          with the date above.
        </P>

        <H2>Contact</H2>
        <P>
          Questions: open an issue at <A href="https://github.com/Bandi-maya/launchset">github.com/Bandi-maya/launchset</A>.
        </P>
      </LegalShell>
    </SitePage>
  )
}
