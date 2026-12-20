import { useEffect, useState } from 'react'
import { useStore } from './state/store'
import { CreateFlow } from './components/create/CreateFlow'
import { Editor } from './components/editor/Editor'
import { Hub } from './components/hub/Hub'
import { Studio } from './components/studio/Studio'
import { NotFound } from './components/hub/NotFound'
import { ContentPage } from './components/content/ContentPage'
import { Checker } from './components/content/Checker'
import { Footer } from './components/content/Footer'
import { PAGE_BY_ROUTE } from './data/content-pages'
import { Skeleton } from './components/ui/ui'

type Route =
  | { kind: 'hub' }
  | { kind: 'new' }
  | { kind: 'editor'; id: string }
  | { kind: 'studio'; id: string }
  | { kind: 'content'; path: string }
  | { kind: 'checker' }
  | { kind: 'missing'; path: string }

function parse(hash: string): Route {
  const raw = hash.replace(/^#/, '')
  const clean = raw.split('?')[0]
  if (clean === '' || clean === '/' || clean === '/projects') return { kind: 'hub' }
  if (clean.startsWith('/new')) return { kind: 'new' }
  if (clean === '/checker') return { kind: 'checker' }
  if (PAGE_BY_ROUTE[clean.replace(/^\//, '')]) return { kind: 'content', path: clean }
  const studio = clean.match(/^\/p\/([^/]+)\/studio$/)
  if (studio) return { kind: 'studio', id: studio[1] }
  const editor = clean.match(/^\/p\/([^/]+)$/)
  if (editor) return { kind: 'editor', id: editor[1] }
  return { kind: 'missing', path: clean }
}

function go(hash: string) {
  window.location.hash = hash
}

export function App() {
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
        if (alive && !ok) go('#/')
      })
      .finally(() => {
        if (alive) setLoadingProject(false)
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsProject, route.kind === 'editor' || route.kind === 'studio' ? route.id : '', store.doc?.id])

  useEffect(() => {
    document.title =
      route.kind === 'missing'
        ? 'Page not found — Launchset'
        : route.kind === 'studio' && store.doc
          ? `${store.doc.name} — Studio — Launchset`
          : route.kind === 'editor' && store.doc
        ? `${store.doc.name} — Launchset`
        : route.kind === 'new'
          ? 'New project — Launchset'
          : 'Launchset — store screenshots, in minutes.'
  }, [route, store.doc])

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
        onOpenEditor={(id, area) => go(area ? `#/p/${id}/studio?tab=${area}` : `#/p/${id}`)}
        onExit={() => go('#/')}
      />
    )
  }

  if (route.kind === 'checker') {
    return <Checker onHome={() => go('#/')} />
  }

  if (route.kind === 'content') {
    return <ContentPage path={route.path} onHome={() => go('#/')} />
  }

  if (route.kind === 'missing') {
    return <NotFound path={route.path} onHome={() => go('#/')} onBack={() => (window.history.length > 1 ? window.history.back() : go('#/'))} />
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
        onExit={() => go('#/')}
        onOpenEditor={() => go(`#/p/${store.doc!.id}`)}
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
    return <Editor onExit={() => go('#/')} />
  }

  return (
    <>
      <Hub
        onOpen={(id) => go(`#/p/${id}`)}
        onStudio={(id) => go(`#/p/${id}/studio`)}
        onCreate={() => go('#/new')}
      />
      <Footer onHome={() => go('#/')} />
    </>
  )
}
