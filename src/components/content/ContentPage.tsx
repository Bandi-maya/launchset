import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { PAGE_BY_ROUTE } from '../../data/content-pages'
import { Footer } from './Footer'

/**
 * One written page. The markdown is compiled to HTML at build time by
 * scripts/build-content.mjs, so this is a renderer and nothing else.
 */
export function ContentPage({ path, onHome }: { path: string; onHome: () => void }) {
  const page = PAGE_BY_ROUTE[path.replace(/^\//, '')]
  useEffect(() => {
    document.title = page ? `${page.title} — Launchset` : 'Page not found — Launchset'
  }, [page])
  if (!page) {
    return (
      <div className="min-h-dvh bg-white">
        <div className="mx-auto max-w-2xl px-5 py-16">
          <h1 className="text-[22px] font-semibold text-[#0f172a]">That page is not here</h1>
          <p className="mt-2 text-[13.5px] text-[#475569]">
            Nothing lives at this address. The <a className="underline" href="#/guides">guides index</a> lists everything
            that does.
          </p>
        </div>
        <Footer onHome={onHome} />
      </div>
    )
  }
  return (
    <div className="min-h-dvh bg-white">
      <div className="mx-auto max-w-2xl px-5 pb-12 pt-6">
        <button
          type="button"
          onClick={onHome}
          className="mb-6 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748b] hover:text-[#0f172a]"
        >
          <ArrowLeft size={13} /> All projects
        </button>
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-[#0f172a]">{page.title}</h1>
        <p className="mt-1.5 text-[11.5px] text-[#94a3b8]">Updated {page.updated}</p>
        <article
          className="mt-6 space-y-3.5 text-[14px] leading-[1.65] text-[#334155] [&_a]:text-[#2563eb] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-[#e2e8f0] [&_blockquote]:pl-3.5 [&_blockquote]:text-[#475569] [&_code]:rounded [&_code]:bg-[#f1f5f9] [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12.5px] [&_h2]:mt-7 [&_h2]:text-[17px] [&_h2]:font-semibold [&_h2]:text-[#0f172a] [&_h3]:mt-5 [&_h3]:text-[14.5px] [&_h3]:font-semibold [&_h3]:text-[#0f172a] [&_li]:ml-5 [&_li]:list-disc [&_ol_li]:list-decimal [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-[#e2e8f0] [&_td]:px-2 [&_td]:py-1.5 [&_td]:text-[12.5px]"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      </div>
      <Footer onHome={onHome} />
    </div>
  )
}
