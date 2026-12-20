import { Dialog } from '../ui/ui'

interface Row {
  keys: string[]
  what: string
}

interface Group {
  title: string
  rows: Row[]
}

const GROUPS: Group[] = [
  {
    title: 'Editing',
    rows: [
      { keys: ['Cmd/Ctrl', 'Z'], what: 'Undo' },
      { keys: ['Shift', 'Cmd/Ctrl', 'Z'], what: 'Redo' },
      { keys: ['Cmd/Ctrl', 'C'], what: 'Copy the selection' },
      { keys: ['Cmd/Ctrl', 'X'], what: 'Cut the selection' },
      { keys: ['Cmd/Ctrl', 'V'], what: 'Paste, onto every selected slide' },
      { keys: ['Cmd/Ctrl', 'D'], what: 'Duplicate the selection, or the slide' },
      { keys: ['Cmd/Ctrl', 'A'], what: 'Select every object on this slide' },
      { keys: ['Delete'], what: 'Delete the selection' },
      { keys: ['Esc'], what: 'Deselect' },
    ],
  },
  {
    title: 'Moving',
    rows: [
      { keys: ['←', '→', '↑', '↓'], what: 'Nudge by one card pixel' },
      { keys: ['Shift', '←', '→', '↑', '↓'], what: 'Nudge by ten card pixels' },
      { keys: ['Alt'], what: 'Hold while dragging to move without snapping' },
    ],
  },
  {
    title: 'Getting around',
    rows: [
      { keys: ['←', '→'], what: 'Previous or next slide, when nothing is selected' },
      { keys: ['Shift', 'click'], what: 'Select a range of slides' },
      { keys: ['Cmd/Ctrl', 'click'], what: 'Add or remove one slide' },
      { keys: ['Cmd/Ctrl', 'E'], what: 'Export' },
      { keys: ['?'], what: 'This list' },
    ],
  },
]

function Key({ children }: { children: string }) {
  return (
    <kbd
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 20, minWidth: 22, padding: '0 5px', flex: 'none' }}
      className="rounded border border-[#e2e8f0] bg-[#f8fafc] font-mono text-[10.5px] font-medium text-[#0f172a]"
    >
      {children}
    </kbd>
  )
}

export function ShortcutsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Keyboard shortcuts"
      description="The conventions your other tools already use. Objects snap within 6 screen pixels."
      width="max-w-[560px]"
    >
      {/*
        The spacing is inline rather than utility classes: the app's own spacing
        utilities do not resolve in the built stylesheet (checked on the deployed
        site as well), and this panel has to stay legible either way.
      */}
      <div style={{ padding: '0 4px' }}>
        {GROUPS.map((group) => (
          <section key={group.title} style={{ marginBottom: 18 }}>
            <h3
              style={{ margin: '0 0 6px' }}
              className="text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#64748b]"
            >
              {group.title}
            </h3>
            <dl style={{ margin: 0 }}>
              {group.rows.map((row) => (
                <div
                  key={row.what}
                  style={{ display: 'grid', gridTemplateColumns: '124px minmax(0, 1fr)', columnGap: 10, padding: '3px 0' }}
                >
                  <dt style={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'nowrap' }}>
                    {row.keys.map((k) => (
                      <Key key={k}>{k}</Key>
                    ))}
                  </dt>
                  <dd style={{ margin: 0, textAlign: 'right' }} className="text-[11.5px] leading-[1.45] text-[#475569]">
                    {row.what}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <p style={{ marginTop: 4, padding: '10px 12px' }} className="rounded-lg bg-[#f8fafc] text-[11px] leading-[1.5] text-[#64748b]">
        Paste keeps an object's position, so a copy taken on slide 1 lands in the same place on slide 3. Select several
        slides in the rail first and one paste covers all of them, as a single undo step.
      </p>
    </Dialog>
  )
}
