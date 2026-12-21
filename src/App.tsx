import { Suspense, lazy, useEffect, useState } from 'react'
import { useStore } from './state/store'
import { Skeleton } from './components/ui/ui'

/**
 * The editor, the studio, the create flow and the hub are the app; the landing,
 * the size pages and the legal pages are the site. They are different moments -
 * a visitor reads a headline before they have a project - so the app is split
 * out of the entry chunk and only fetched when a route needs it. Before this,
 * one 1.9 MB bundle carried both and the landing page paid for the editor.
 */
const CreateFlow = lazy(() => import('./components/create/CreateFlow').then((m) => ({ default: m.CreateFlow })))
const Editor = lazy(() => import('./components/editor/Editor').then((m) => ({ default: m.Editor })))
const Hub = lazy(() => import('./components/hub/Hub').then((m) => ({ default: m.Hub })))
const Studio = lazy(() => import('./components/studio/Studio').then((m) => ({ default: m.Studio })))
import { FORMAT_BY_ID } from './data/formats'
import { Landing } from './site/Landing'
import { FreePage } from './site/Free'
import { PrivacyPage, TermsPage } from './site/Legal'
import { SizeGuidePage, SizesPage } from './site/Sizes'
import { SiteNotFound } from './site/SiteChrome'
import { AlphaFixer, SizeChecker, ToolsIndex } from './site/Tools'
import { CompareIndex, ComparePage } from './site/Compare'
import { COMPETITOR_BY_SLUG } from './site/compare'

type Route =
  | { kind: 'landing' }
  | { kind: 'free' }
  | { kind: 'terms' }
  | { kind: 'privacy' }
  | { kind: 'sizes' }
  | { kind: 'size'; id: string }
  | { kind: 'tools' }
  | { kind: 'tool'; id: 'size-check' | 'alpha' }
  | { kind: 'compare' }
  | { kind: 'vs'; slug: string }
  | { kind: 'hub' }
  | { kind: 'new'; format?: string }
  | { kind: 'editor'; id: string }
  | { kind: 'studio'; id: string }
  | { kind: 'missing'; path: string }

/**
 * The site and the app share one document, so the route is the hash: "/" is the
 * marketing site and "/app" is the tool. That keeps GitHub Pages working with no
 * rewrite rules, and keeps every page a real, linkable address.
 */
function parse(hash: string): Route {
  const raw = hash.replace(/^#/, '')
  const [path, query] = raw.split('?')
  const clean = path.replace(/\/+$/, '') || '/'
  const params = new URLSearchParams(query ?? '')

  if (clean === '/') return { kind: 'landing' }
  if (clean === '/free') return { kind: 'free' }
  if (clean === '/terms') return { kind: 'terms' }
  if (clean === '/privacy') return { kind: 'privacy' }
  if (clean === '/sizes') return { kind: 'sizes' }
  const size = clean.match(/^\/sizes\/([a-z0-9-]+)$/)
  if (size) return { kind: 'size', id: size[1] }

  if (clean === '/compare') return { kind: 'compare' }
  const vs = clean.match(/^\/compare\/([a-z0-9-]+)$/)
  if (vs) return { kind: 'vs', slug: vs[1] }

  if (clean === '/tools') return { kind: 'tools' }
  if (clean === '/tools/size-check') return { kind: 'tool', id: 'size-check' }
  if (clean === '/tools/alpha') return { kind: 'tool', id: 'alpha' }

  // The app, moved off the root. "/projects" still resolves so old links land.
  if (clean === '/app' || clean === '/projects') return { kind: 'hub' }
  if (clean === '/app/new') return { kind: 'new', format: params.get('format') ?? undefined }
  const studio = clean.match(/^\/app\/p\/([^/]+)\/studio$/)
  if (studio) return { kind: 'studio', id: studio[1] }
  const editor = clean.match(/^\/app\/p\/([^/]+)$/)
  if (editor) return { kind: 'editor', id: editor[1] }

  return { kind: 'missing', path: clean }
}

function go(hash: string) {
  window.location.hash = hash
}

function isSite(route: Route): boolean {
  return (
    route.kind === 'landing' ||
    route.kind === 'free' ||
    route.kind === 'terms' ||
    route.kind === 'privacy' ||
    route.kind === 'sizes' ||
    route.kind === 'size' ||
    route.kind === 'tools' ||
    route.kind === 'tool' ||
    route.kind === 'compare' ||
    route.kind === 'vs'
  )
}

function routeKey(route: Route): string {
  if (route.kind === 'size') return `size:${route.id}`
  if (route.kind === 'tool') return `tool:${route.id}`
  if (route.kind === 'vs') return `vs:${route.slug}`
  if (route.kind === 'editor' || route.kind === 'studio') return `${route.kind}:${route.id}`
  return route.kind
}

function titleFor(route: Route, projectName?: string): string {
  switch (route.kind) {
    case 'landing':
      return 'Launchset — store screenshots, in your browser.'
    case 'free':
      return 'Free — Launchset'
    case 'terms':
      return 'Terms — Launchset'
    case 'privacy':
      return 'Privacy — Launchset'
    case 'sizes':
      return 'Screenshot sizes — Launchset'
    case 'tools':
      return 'Free tools — Launchset'
    case 'tool':
      return route.id === 'size-check' ? 'Screenshot size checker — Launchset' : 'Alpha channel fixer — Launchset'
    case 'compare':
      return 'Compare — Launchset'
    case 'vs':
      return `Launchset vs ${COMPETITOR_BY_SLUG[route.slug]?.name ?? 'the other tools'} — Launchset`
    case 'size': {
      const f = FORMAT_BY_ID[route.id]
      return f ? `${f.w}×${f.h} ${f.label} — Launchset` : 'Screenshot sizes — Launchset'
    }
    case 'hub':
      return 'Projects — Launchset'
    case 'new':
      return 'New project — Launchset'
    case 'studio':
      return projectName ? `${projectName} — Studio — Launchset` : 'Studio — Launchset'
    case 'editor':
      return projectName ? `${projectName} — Launchset` : 'Launchset'
    default:
      return 'Page not found — Launchset'
  }
}

function AppRoutes() {
  const store = useStore()
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash))
  const [loadingProject, setLoadingProject] = useState(false)

  useEffect(() => {
    const onHash = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const wantsProject = route.kind === 'editor' || route.kind === 'studio'

  useEffect(() => {
    if (!wantsProject) return
    if (store.doc?.id === route.id) return
    let alive = true
    setLoadingProject(true)
    store
      .openProject(route.id)
      .then((ok) => {
        if (alive && !ok) go('#/app')
      })
      .finally(() => {
        if (alive) setLoadingProject(false)
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsProject, route.kind === 'editor' || route.kind === 'studio' ? route.id : '', store.doc?.id])

  // A new page starts at the top, and the marketing pages carry the dark ground
  // out to the overscroll area so a phone never shows a white band.
  const site = isSite(route)
  useEffect(() => {
    if (site) window.scrollTo(0, 0)
    document.body.style.backgroundColor = site ? '#0f172a' : ''
  }, [routeKey(route), site])

  useEffect(() => {
    document.title = titleFor(route, store.doc?.name)
  }, [route, store.doc])

  if (route.kind === 'landing') {
    return <Landing onOpenEditor={() => go('#/app/new')} />
  }
  if (route.kind === 'free') return <FreePage />
  if (route.kind === 'terms') return <TermsPage />
  if (route.kind === 'privacy') return <PrivacyPage />
  if (route.kind === 'sizes') return <SizesPage />
  if (route.kind === 'size') return <SizeGuidePage id={route.id} />
  if (route.kind === 'tools') return <ToolsIndex />
  if (route.kind === 'tool') return route.id === 'size-check' ? <SizeChecker /> : <AlphaFixer />
  if (route.kind === 'compare') return <CompareIndex />
  if (route.kind === 'vs') return <ComparePage slug={route.slug} />
  if (route.kind === 'missing') return <SiteNotFound path={route.path} />

  if (!store.ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f5f5f7]">
        <div className="w-[280px] space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      </div>
    )
  }

  if (route.kind === 'new') {
    return (
      <CreateFlow
        formatId={route.format}
        onOpenEditor={(id, area) => go(area ? `#/app/p/${id}/studio?tab=${area}` : `#/app/p/${id}`)}
        onExit={() => go('#/app')}
      />
    )
  }

  if (route.kind === 'studio') {
    if (loadingProject || !store.doc || store.doc.id !== route.id) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-[#f5f5f7]">
          <div className="flex items-center gap-2 text-[12px] text-[#64748b]">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#2563eb] border-t-transparent" />
            Opening your project…
          </div>
        </div>
      )
    }
    return (
      <Studio
        doc={store.doc}
        images={store.images}
        onDoc={(patch) => store.update(patch)}
        onExit={() => go('#/app')}
        onOpenEditor={() => go(`#/app/p/${store.doc!.id}`)}
      />
    )
  }

  if (route.kind === 'editor') {
    if (loadingProject || !store.doc || store.doc.id !== route.id) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-[#f5f5f7]">
          <div className="flex items-center gap-2 text-[12px] text-[#64748b]">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#2563eb] border-t-transparent" />
            Opening your project…
          </div>
        </div>
      )
    }
    return <Editor onExit={() => go('#/app')} />
  }

  return (
    <Hub
      onOpen={(id) => go(`#/app/p/${id}`)}
      onStudio={(id) => go(`#/app/p/${id}/studio`)}
      onCreate={() => go('#/app/new')}
    />
  )
}

/**
 * The app's own code is fetched on demand, so a route that needs it shows this
 * while the chunk arrives. The site routes never reach it.
 */
export function App() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#f5f5f7]">
          <div className="w-[280px] space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      }
    >
      <AppRoutes />
    </Suspense>
  )
}
