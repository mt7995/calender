import type { CalendarItem, EventKind } from '../types'
import { ROLE_LABELS } from '../lib/ics'
import { dayLabel, remainLabel, timeLabel } from '../lib/date'

interface Props {
  item: CalendarItem
  kinds: EventKind[]
  today: string
  showDate?: boolean
  showRemain?: boolean
  onOpen: (item: CalendarItem) => void
}

export function ItemRow({ item, kinds, today, showDate, showRemain, onOpen }: Props) {
  const kind = kinds.find((k) => k.id === item.event.kind)
  const remain = remainLabel(today, item.day)
  const urgent = item.day <= today
  return (
    <button className="row" onClick={() => onOpen(item)}>
      <span className="bar" style={{ background: kind?.color }} aria-hidden="true" />
      <span className="row-main">
        <span className="row-meta">
          <span className="role" style={{ color: kind?.color }}>
            {ROLE_LABELS[item.date.role]}
          </span>
          <span>{item.target.name}</span>
          {item.event.status !== 'verified' && <span className="badge-unverified">未確認</span>}
        </span>
        <span className="row-title">{item.event.title}</span>
        <span className="row-sub">
          {showDate ? `${dayLabel(item.day)} ` : ''}
          {timeLabel(item.date.at, item.date.allDay)}
        </span>
      </span>
      {showRemain && <span className={`remain ${urgent ? 'urgent' : ''}`}>{remain}</span>}
    </button>
  )
}
