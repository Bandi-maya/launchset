/**
 * There is no navigation to the written pages today, so the footer is the way in.
 * It is also where the privacy line lives: the claim is checked, not asserted, and
 * the page it links to says how it was checked.
 */
const LINKS: Array<{ href: string; label: string }> = [
  { href: '#/checker', label: 'Check a file' },
  { href: '#/guides', label: 'Guides' },
  { href: '#/faq', label: 'Questions' },
  { href: '#/guides/transparency-and-alpha', label: 'Transparency' },
  { href: '#/privacy', label: 'Privacy' },
  { href: '#/terms', label: 'Terms' },
  { href: '#/contact', label: 'Contact' },
]

export function Footer({ onHome }: { onHome?: () => void }) {
  return (
    <footer className="border-t border-[#e5e7eb] bg-white px-5 py-7">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md">
          <button type="button" onClick={onHome} className="text-[12.5px] font-semibold text-[#0f172a]">
            Launchset
          </button>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#64748b]">
            Your screenshots never leave your browser. They are read in the tab, kept in this browser, and exported in
            the tab. No account, no upload, no analytics.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-4 gap-y-1.5">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-[11.5px] font-medium text-[#475569] hover:text-[#0f172a]">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
