import { useMemo, useState } from 'react'
import type { CalendarItem, EventKindId, SyncSettings } from './types'
import { EVENT_KINDS, TARGETS, sampleEvents } from './data/sample'
import { toItems, itemsForExport } from './lib/items'
import { useStoredState } from './lib/storage'
import { dayLabel, jstDay } from './lib/date'
import { MonthCalendar } from './components/MonthCalendar'
import { ItemRow } from './components/ItemRow'
import { EventSheet } from './components/EventSheet'
import { OshiPicker } from './components/OshiPicker'
import { CalendarSync } from './components/CalendarSync'

type Tab = 'calendar' | 'deadline' | 'oshi' | 'sync'

const TABS: { id: Tab; label: string }[] = [
  { id: 'calendar', label: 'カレンダー' },
  { id: 'deadline', label: '締切' },
  { id: 'oshi', label: '推し' },
  { id: 'sync', label: '連携' },
]

const DEFAULT_FOLLOWS: Record<string, boolean> = { jo1: true, ini: true, feiler: true, 'ricoh-gr': true }

const DEFAULT_SYNC: SyncSettings = {
  roles: { open: false, deadline: true, result: true, payment: true, held: true, sale: true, release: true },
  includeUnverified: true,
  alert: 'eve',
}

export default function App() {
  const today = jstDay(new Date())
  const [tab, setTab] = useState<Tab>('calendar')
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selected, setSelected] = useState(today)
  const [open, setOpen] = useState<CalendarItem | null>(null)
  const [follows, setFollows] = useStoredState('oshi.follows', DEFAULT_FOLLOWS)
  const [hiddenKinds, setHiddenKinds] = useStoredState<Record<string, boolean>>('oshi.hiddenKinds', {})
  const [sync, setSync] = useStoredState('oshi.sync', DEFAULT_SYNC)

  const allItems = useMemo(() => toItems(sampleEvents(today), TARGETS), [today])
  const followed = useMemo(() => allItems.filter((i) => follows[i.target.id]), [allItems, follows])
  const visible = useMemo(() => followed.filter((i) => !hiddenKinds[i.event.kind]), [followed, hiddenKinds])
  const exportItems = useMemo(() => itemsForExport(followed, sync, today), [followed, sync, today])
  const deadlines = visible.filter((i) => (i.date.role === 'deadline' || i.date.role === 'payment') && i.day >= today)
  const dayItems = visible.filter((i) => i.day === selected)
  const followCount = Object.values(follows).filter(Boolean).length

  const moveMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(Date.UTC(y, m - 1 + delta, 1))
    setMonth(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`)
  }
  const toggleKind = (k: EventKindId) => setHiddenKinds({ ...hiddenKinds, [k]: !hiddenKinds[k] })

  return (
    <div className="app">
      <header className="top">
        <h1>{tab === 'calendar' ? '推しカレンダー' : TABS.find((t) => t.id === tab)?.label}</h1>
        <span className="sample-badge">サンプルデータ</span>
      </header>

      <main className="content">
        {tab === 'calendar' && (
          <div className="stack">
            <div className="kind-filter" aria-label="種別の表示">
              {EVENT_KINDS.map((k) => (
                <button
                  key={k.id}
                  className={`kind ${hiddenKinds[k.id] ? 'off' : ''}`}
                  aria-pressed={!hiddenKinds[k.id]}
                  onClick={() => toggleKind(k.id)}
                >
                  <span className="dot" style={{ background: k.color }} aria-hidden="true" />
                  {k.label}
                </button>
              ))}
            </div>
            <MonthCalendar
              month={month}
              today={today}
              selected={selected}
              items={visible}
              kinds={EVENT_KINDS}
              onSelect={setSelected}
              onMonth={moveMonth}
            />
            <section className="group">
              <h2 className="group-title">{dayLabel(selected)}</h2>
              {dayItems.length === 0 ? (
                <p className="empty">この日の予定はありません</p>
              ) : (
                <div className="card list">
                  {dayItems.map((i) => (
                    <ItemRow key={i.uid} item={i} kinds={EVENT_KINDS} today={today} onOpen={setOpen} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === 'deadline' && (
          <div className="stack">
            <p className="lead">フォロー中の推しの、締切と入金期限です。</p>
            {deadlines.length === 0 ? (
              <p className="empty">これからの締切はありません</p>
            ) : (
              <div className="card list">
                {deadlines.map((i) => (
                  <ItemRow key={i.uid} item={i} kinds={EVENT_KINDS} today={today} showDate showRemain onOpen={setOpen} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'oshi' && (
          <OshiPicker targets={TARGETS} follows={follows} onToggle={(id) => setFollows({ ...follows, [id]: !follows[id] })} />
        )}

        {tab === 'sync' && (
          <CalendarSync
            items={exportItems}
            followCount={followCount}
            settings={sync}
            onChange={setSync}
            onOpenOshi={() => setTab('oshi')}
          />
        )}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <TabIcon id={t.id} />
            {t.label}
          </button>
        ))}
      </nav>

      {open && (
        <EventSheet
          item={open}
          siblings={allItems.filter((i) => i.event.id === open.event.id)}
          kinds={EVENT_KINDS}
          alert={sync.alert}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}

function TabIcon({ id }: { id: Tab }) {
  const d = {
    calendar: 'M4 5.5h16v14H4zM4 10h16M8.5 3v4M15.5 3v4',
    deadline: 'M12 7v5l3 2M12 21a9 9 0 110-18 9 9 0 010 18z',
    oshi: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
    sync: 'M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1.2-1.2',
  }[id]
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
