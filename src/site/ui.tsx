import { useEffect, useState, type ReactNode } from 'react'

/** Site navigation is the app's own hash router; a link is just a hash. */
export function go(to: string) {
  window.location.hash = to
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1180px] px-5 sm:px-8 ${className}`}>{children}</div>
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`site-label text-[#8b98ab] ${className}`}>{children}</p>
}

export function PrimaryLink({
  to,
  children,
  className = '',
}: {
  to: string
  children: ReactNode
  className?: string
}) {
  return (
    <a
      href={`#${to}`}
      className={`inline-flex h-12 select-none items-center justify-center gap-2 rounded-xl bg-[#f5f5f7] px-5 text-[14px] font-medium text-[#0f172a] transition-colors duration-150 hover:bg-white active:bg-[#e7e7ea] ${className}`}
    >
      {children}
    </a>
  )
}

export function SecondaryLink({
  to,
  children,
  className = '',
}: {
  to: string
  children: ReactNode
  className?: string
}) {
  return (
    <a
      href={`#${to}`}
      className={`inline-flex h-12 select-none items-center justify-center gap-2 rounded-xl border border-white/15 px-5 text-[14px] font-medium text-[#f5f5f7] transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.04] ${className}`}
    >
      {children}
    </a>
  )
}

/** A quiet link with an underline that only appears on hover. */
export function TextLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={`#${to}`}
      className={`group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#f5f5f7] transition-colors hover:text-white ${className}`}
    >
      <span className="border-b border-white/25 pb-0.5 transition-colors group-hover:border-white/60">{children}</span>
    </a>
  )
}

/** Mount children only when the element is near the viewport. Keeps 100 covers cheap. */
export function useNear(ref: React.RefObject<HTMLElement | null>, margin = '900px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin, near])
  return near
}

/** The element's own width, tracked through a resize observer. */
export function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setWidth(el.getBoundingClientRect().width)
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return width
}

/** Section heading used across the site pages. */
export function SectionHead({
  eyebrow,
  title,
  sub,
  id,
}: {
  eyebrow?: string
  title: ReactNode
  sub?: ReactNode
  id?: string
}) {
  return (
    <div id={id} className="max-w-[720px] scroll-mt-24">
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="site-display mt-3 text-[clamp(1.75rem,3.6vw,2.6rem)] text-[#f5f5f7]">{title}</h2>
      {sub ? <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.65] text-[#94a3b8]">{sub}</p> : null}
    </div>
  )
}
