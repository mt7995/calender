import type { CalendarItem, EventKind } from '../types'
import { WEEK_LABELS, pad, weekdayOf } from '../lib/date'

interface Props {
  month: string // YYYY-MM
  today: string
  selected: string
  items: CalendarItem[]
  kinds: EventKind[]
  onSelect: (day: string) => void
  onMonth: (delta: number) => void
}

export function MonthCalendar({ month, today, selected, items, kinds, onSelect, onMonth }: Props) {
  const [y, m] = month.split('-').map(Number)
  const first = `${month}-01`
  const lead = weekdayOf(first)
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const color = new Map(kinds.map((k) => [k.id, k.color]))

  const byDay = new Map<string, CalendarItem[]>()
  for (const i of items) byDay.set(i.day, [...(byDay.get(i.day) ?? []), i])

  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${pad(i + 1)}`),
  ]

  return (
    <section className="card month">
      <div className="month-head">
        <button className="icon-btn" aria-label="前の月" onClick={() => onMonth(-1)}>
          <Chevron dir="left" />
        </button>
        <h2>
          {y}年{m}月
        </h2>
        <button className="icon-btn" aria-label="次の月" onClick={() => onMonth(1)}>
          <Chevron dir="right" />
        </button>
      </div>
      <div className="month-grid">
        {WEEK_LABELS.map((w, i) => (
          <div key={w} className={`week ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}`} aria-hidden="true">
            {w}
          </div>
        ))}
        {cells.map((day, idx) =>
          day === null ? (
            <div key={`e${idx}`} />
          ) : (
            <DayCell
              key={day}
              day={day}
              isToday={day === today}
              isSelected={day === selected}
              items={byDay.get(day) ?? []}
              color={color}
              onSelect={onSelect}
            />
          ),
        )}
      </div>
    </section>
  )
}

function DayCell({
  day,
  isToday,
  isSelected,
  items,
  color,
  onSelect,
}: {
  day: string
  isToday: boolean
  isSelected: boolean
  items: CalendarItem[]
  color: Map<string, string>
  onSelect: (d: string) => void
}) {
  const hasDeadline = items.some((i) => i.date.role === 'deadline' || i.date.role === 'payment')
  const dots = [...new Set(items.map((i) => i.event.kind))].slice(0, 3)
  const n = Number(day.slice(8))
  return (
    <button
      className={`day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
      aria-label={`${n}日 予定${items.length}件${hasDeadline ? '、締切あり' : ''}`}
      aria-pressed={isSelected}
      onClick={() => onSelect(day)}
    >
      <span className="num">{n}</span>
      <span className="dots" aria-hidden="true">
        {dots.map((k) => (
          <span key={k} className="dot" style={{ background: color.get(k) }} />
        ))}
      </span>
      {hasDeadline && <span className="warn" aria-hidden="true">!</span>}
    </button>
  )
}

export function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  )
}
