import { useMemo, useRef, useState } from 'react'
import { ArrowUpDown, Copy, FolderPlus, MoreHorizontal, Plus, Search, Upload } from 'lucide-react'
import { useStore, type ProjectSummary } from '../../state/store'
import { FORMAT_BY_ID } from '../../data/formats'
import { Button, cn, useToast } from '../ui/ui'
import { download } from '../../lib/export'
import { slug } from '../../lib/project'
import { idbGet } from '../../lib/idb'
import { TemplateGallery, TryScreenDialog } from './Templates'
import { HelpPanel } from '../ui/HelpPanel'
import { Menu, X } from 'lucide-react'
import { setSeed } from '../../lib/seed'
import { ScaledSlide } from '../../site/Cover'

/** Five cards across five app categories, no two from one category. */
const SAMPLES: string[] = ['bloom', 'atlas', 'poster', 'loom', 'stack']

function ago(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days} d ago`
  return new Date(iso).toLocaleDateString()
}

export function Hub({
  onOpen,
  onStudio,
  onCreate,
}: {
  onOpen: (id: string) => void
  onStudio: (id: string) => void
  onCreate: () => void
}) {
  const store = useStore()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [tryOpen, setTryOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [sort, setSort] = useState<'updated' | 'name'>('updated')
  const [menu, setMenu] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const [folder, setFolder] = useState<string | null>(null)
  const [newFolder, setNewFolder] = useState('')
  const [folderMap, setFolderMap] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('launchset-folders') ?? '{}') as Record<string, string>
    } catch {
      return {}
    }
  })

  const setProjectFolder = (id: string, name: string) => {
    const next = { ...folderMap, [id]: name }
    setFolderMap(next)
    localStorage.setItem('launchset-folders', JSON.stringify(next))
  }

  const folders = useMemo(() => Array.from(new Set(Object.values(folderMap))), [folderMap])

  const visible = useMemo(() => {
    const list = store.projects
      .filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
      .filter((p) => (folder ? folderMap[p.id] === folder : true))
    return sort === 'name' ? [...list].sort((a, b) => a.name.localeCompare(b.name)) : list
  }, [store.projects, query, sort, folder, folderMap])

  const exportProject = async (p: ProjectSummary) => {
    const record = await idbGet<unknown>(p.id)
    if (!record) {
      toast('Couldn’t read that project.', 'error')
      return
    }
    download(new Blob([JSON.stringify(record)], { type: 'application/json' }), `${slug(p.name)}.launchset`)
    toast('Project exported', 'success')
  }

  const card = (p: ProjectSummary) => {
    const format = FORMAT_BY_ID[p.formatId]
    return (
      <div
        key={p.id}
        className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white transition-shadow hover:shadow-[0_10px_30px_-18px_rgba(15,23,42,0.4)]"
      >
        <button
          onClick={() => onOpen(p.id)}
          className="relative block aspect-[9/19.5] w-full overflow-hidden bg-[#f1f3f6]"
          aria-label={`Open ${p.name}`}
        >
          {p.thumb ? (
            <img src={p.thumb} alt="" className="h-full w-full object-cover object-top" />
          ) : (
            <span className="flex h-full items-center justify-center text-[11px] text-[#64748b]">No preview</span>
          )}
        </button>
        <div className="flex items-start gap-1 p-2.5">
          <div className="min-w-0 flex-1">
            {renaming === p.id ? (
              <input
                autoFocus
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={() => {
                  void store.renameProject(p.id, draftName.trim() || 'Untitled set')
                  setRenaming(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                  if (e.key === 'Escape') setRenaming(null)
                }}
                aria-label="Project name"
                className="w-full rounded border border-[#3b82f6] px-1 py-0.5 text-[12px] font-semibold text-[#0f172a] outline-none"
              />
            ) : (
              <p className="truncate text-[12.5px] font-semibold text-[#0f172a]">{p.name}</p>
            )}
            <p className="mt-0.5 truncate text-[10.5px] text-[#64748b]">
              {p.screens} screens · {format ? format.short : p.formatId} · {ago(p.updatedAt)}
            </p>
          </div>
          <div className="relative">
            <button
              onClick={() => setMenu(menu === p.id ? null : p.id)}
              aria-label={`Options for ${p.name}`}
              aria-expanded={menu === p.id}
              className="flex h-6 w-6 items-center justify-center rounded-md text-[#64748b] hover:bg-[#f1f5f9]"
            >
              <MoreHorizontal size={14} />
            </button>
            {menu === p.id && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} aria-hidden />
                <div className="absolute right-0 top-7 z-20 w-44 overflow-hidden rounded-lg border border-[#e2e8f0] bg-white py-1 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.35)]">
                  <MenuItem onClick={() => { setMenu(null); onOpen(p.id) }}>Open</MenuItem>
                  <MenuItem onClick={() => { setMenu(null); onStudio(p.id) }}>Graphics, icon, copy…</MenuItem>
                  <MenuItem onClick={() => { setMenu(null); setRenaming(p.id); setDraftName(p.name) }}>Rename</MenuItem>
                  <MenuItem
                    onClick={async () => {
                      setMenu(null)
                      const id = await store.duplicateProject(p.id)
                      if (id) toast('Project duplicated', 'success')
                    }}
                  >
                    Duplicate
                  </MenuItem>
                  <MenuItem onClick={() => { setMenu(null); void exportProject(p) }}>Export .launchset</MenuItem>
                  {folders.length ? (
                    <>
                      <div className="my-1 h-px bg-[#f1f5f9]" />
                      <p className="px-2.5 pb-1 pt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#94a3b8]">
                        Folder
                      </p>
                      {folders.map((f) => (
                        <MenuItem
                          key={f}
                          onClick={() => {
                            setMenu(null)
                            setProjectFolder(p.id, f)
                            toast(`Moved to ${f}`, 'success')
                          }}
                        >
                          {folderMap[p.id] === f ? '✓ ' : ''}
                          {f}
                        </MenuItem>
                      ))}
                    </>
                  ) : null}
                  <div className="px-2.5 py-1">
                    <input
                      value={newFolder}
                      onChange={(e) => setNewFolder(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter' || !newFolder.trim()) return
                        setProjectFolder(p.id, newFolder.trim())
                        toast(`Moved to ${newFolder.trim()}`, 'success')
                        setNewFolder('')
                        setMenu(null)
                      }}
                      placeholder="New folder, then Enter"
                      aria-label={`Folder for ${p.name}`}
                      className="h-7 w-full rounded-md border border-[#e2e8f0] px-2 text-[10.5px] text-[#0f172a] outline-none focus:border-[#3b82f6]"
                    />
                  </div>
                  <div className="my-1 h-px bg-[#f1f5f9]" />
                  <MenuItem
                    danger
                    onClick={async () => {
                      setMenu(null)
                      await store.deleteProject(p.id)
                      toast('Project deleted', 'success')
                    }}
                  >
                    Delete
                  </MenuItem>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[#f5f5f7]">
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 sm:h-16 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#475569] hover:bg-[#f1f5f9]"
            >
              <Menu size={15} aria-hidden />
            </button>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f172a]">
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
                <path d="M8 5.5l10 6.5-10 6.5z" fill="#fff" />
              </svg>
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#0f172a]">
              Launch<span className="text-[#2563eb]">set</span>
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-2.5 text-[11.5px] font-medium text-[#334155] hover:border-[#cbd5e1] sm:inline-flex"
            >
              <Upload size={13} aria-hidden />
              Import
            </button>
            <button
              onClick={() => setTryOpen(true)}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-2.5 text-[11.5px] font-medium text-[#334155] hover:border-[#cbd5e1] sm:inline-flex"
            >
              Preview my screenshot
            </button>
            <Button variant="primary" size="sm" onClick={onCreate}>
              <Plus size={14} aria-hidden />
              Create new project
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#0f172a] sm:text-[26px]">My projects</h1>
            <p className="mt-1 text-[12px] text-[#64748b]">
              Showing {visible.length} of {store.projects.length} projects
            </p>
          </div>
          <div className="flex items-center gap-2">
            {folders.length ? (
              <select
                value={folder ?? ''}
                onChange={(e) => setFolder(e.target.value || null)}
                aria-label="Filter by folder"
                className="h-8 rounded-lg border border-[#e2e8f0] bg-white px-2 text-[11.5px] font-medium text-[#334155] outline-none focus:border-[#3b82f6]"
              >
                <option value="">All folders</option>
                {folders.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            ) : null}
            <label className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748b]" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects…"
                aria-label="Search projects"
                className="h-8 w-[180px] rounded-lg border border-[#e2e8f0] bg-white pl-7 pr-2 text-[11.5px] text-[#0f172a] outline-none placeholder:text-[#64748b] focus:border-[#3b82f6]"
              />
            </label>
            <button
              onClick={() => setSort(sort === 'updated' ? 'name' : 'updated')}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-2.5 text-[11.5px] font-medium text-[#334155] hover:border-[#cbd5e1]"
            >
              <ArrowUpDown size={12} aria-hidden />
              {sort === 'updated' ? 'Recently updated' : 'Name'}
            </button>
          </div>
        </div>

        {store.projects.length === 0 ? (
          <div className="mt-8">
            {/* A first visit shows a finished set before it shows a form. These are
                real cards from the template set, drawn by the same renderer the
                editor exports, so what a visitor sees first is what they get. */}
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {SAMPLES.map((id) => (
                <button
                  key={id}
                  onClick={onCreate}
                  className="aspect-[9/19.5] overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition-transform hover:-translate-y-0.5"
                  title={`Open the editor and make a set like this one (${id})`}
                >
                  <ScaledSlide id={id} radius={0} />
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-[#e2e8f0] bg-white px-5 py-5 sm:flex-row sm:items-center">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
                <FolderPlus size={18} strokeWidth={1.8} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] font-semibold text-[#0f172a]">These five are samples from the template set</h2>
                <p className="mt-1 text-[12.5px] leading-[1.55] text-[#64748b]">
                  Pick any of them and it opens in the editor with the layout already set, so the first thing you do is look at a card, not fill in a form. Swap the screenshots for yours when you are ready.
                </p>
              </div>
              <Button variant="primary" size="md" onClick={onCreate}>
                Make a set
              </Button>
            </div>
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#e2e8f0] bg-white px-6 py-12 text-center">
            <p className="text-[13px] font-medium text-[#0f172a]">No projects match your search</p>
            <p className="mt-1 text-[12px] text-[#64748b]">Try a different word, or clear the search.</p>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map(card)}
            <button
              onClick={onCreate}
              className="flex aspect-[9/19.5] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#dbe1e9] text-[#64748b] transition-colors hover:border-[#2563eb] hover:text-[#2563eb]"
            >
              <Plus size={18} aria-hidden />
              <span className="text-[11px] font-medium">New project</span>
            </button>
          </div>
        )}

        <TemplateGallery
          onUse={(t) => {
            setSeed({ templateId: t.id })
            onCreate()
          }}
        />

        {store.projects.length > 0 && (
          <p className="mt-6 flex items-center gap-1.5 text-[11px] text-[#64748b]">
            <Copy size={11} aria-hidden />
            Everything is stored in this browser. Export a project to move it to another device.
          </p>
        )}
      </main>

      {navOpen ? (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="fixed inset-0 bg-[#0f172a]/35" onClick={() => setNavOpen(false)} aria-hidden />
          <nav className="relative z-10 flex h-full w-[260px] flex-col border-r border-[#e2e8f0] bg-white p-3">
            <div className="flex items-center justify-between px-1 pb-3">
              <span className="text-[13px] font-semibold text-[#0f172a]">
                Launch<span className="text-[#2563eb]">set</span>
              </span>
              <button onClick={() => setNavOpen(false)} aria-label="Close navigation" className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]">
                <X size={15} aria-hidden />
              </button>
            </div>
            <button
              onClick={() => {
                setNavOpen(false)
                onCreate()
              }}
              className="mb-2 flex h-8 items-center gap-1.5 rounded-lg bg-[#0f172a] px-2.5 text-[11.5px] font-medium text-white hover:bg-[#1e293b]"
            >
              <Plus size={13} aria-hidden />
              New project
            </button>
            {[
              ['Projects', () => setNavOpen(false)],
              ['Templates', () => { setNavOpen(false); document.getElementById('templates-heading')?.scrollIntoView({ behavior: 'smooth' }) }],
              ['Help and shortcuts', () => { setNavOpen(false); setHelpOpen(true) }],
            ].map(([label, action]) => (
              <button
                key={label as string}
                onClick={action as () => void}
                className="flex h-8 items-center rounded-lg px-2.5 text-left text-[11.5px] font-medium text-[#334155] hover:bg-[#f8fafc]"
              >
                {label as string}
              </button>
            ))}
            <p className="mt-auto px-1 text-[10px] leading-[1.45] text-[#94a3b8]">
              Local only. No account, no upload, no server.
            </p>
          </nav>
        </div>
      ) : null}

      <HelpPanel open={helpOpen} onClose={() => setHelpOpen(false)} />

      <TryScreenDialog
        open={tryOpen}
        onClose={() => setTryOpen(false)}
        onUse={(t, image, headline) => {
          setSeed({ templateId: t.id, image, headline })
          setTryOpen(false)
          onCreate()
        }}
      />

      <input
        ref={fileRef}
        type="file"
        accept=".launchset,application/json"
        className="sr-only"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          try {
            const id = await store.importProject(file)
            toast('Project imported', 'success')
            onOpen(id)
          } catch {
            toast('Couldn’t import that file. It may not be a Launchset project.', 'error')
          }
        }}
      />
    </div>
  )
}

function MenuItem({ children, onClick, danger }: { children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] transition-colors',
        danger ? 'text-[#dc2626] hover:bg-[#fef2f2]' : 'text-[#334155] hover:bg-[#f8fafc]',
      )}
    >
      {children}
    </button>
  )
}
