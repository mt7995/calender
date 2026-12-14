import { useEffect, useRef } from 'react'
import type { AlertTiming, CalendarItem, EventKind } from '../types'
import { ROLE_LABELS, buildIcs, calendarTitle, downloadIcs, googleCalendarUrl } from '../lib/ics'
import { dayLabel, timeLabel } from '../lib/date'

interface Props {
  item: CalendarItem
  /** 同じイベントの他の日付（受付開始・締切・当落発表…） */
  siblings: CalendarItem[]
  kinds: EventKind[]
  alert: AlertTiming
  onClose: () => void
}

/** 予定の詳細と「カレンダーに追加」。1 件だけ入れたいときの入口 */
export function EventSheet({ item, siblings, kinds, alert, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])
  const kind = kinds.find((k) => k.id === item.event.kind)

  const addToDevice = () => {
    downloadIcs(buildIcs([item], { alert }), `${item.uid}.ics`)
  }

  return (
    <dialog ref={dialog} className="sheet" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="sheet-body">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-top">
          <span className="chip" style={{ color: kind?.color, borderColor: kind?.color }}>
            {kind?.label}
          </span>
          <button className="text-btn" onClick={onClose}>
            閉じる
          </button>
        </div>
        <p className="sheet-target">{item.target.name}</p>
        <h2 className="sheet-title">{item.event.title}</h2>
        {item.event.status !== 'verified' && (
          <p className="notice">自動取得した予定です。日時は公式ページで確認してください。</p>
        )}

        <ul className="timeline">
          {siblings.map((s) => (
            <li key={s.uid} className={s.uid === item.uid ? 'current' : ''}>
              <span className="tl-role">{ROLE_LABELS[s.date.role]}</span>
              <span>
                {dayLabel(s.day)} {timeLabel(s.date.at, s.date.allDay)}
              </span>
            </li>
          ))}
        </ul>

        <a className="link-out" href={item.event.url} target="_blank" rel="noreferrer">
          公式ページを開く
        </a>

        <div className="add-box">
          <p className="add-label">「{calendarTitle(item)}」をカレンダーに追加</p>
          <a className="btn btn-dark" href={googleCalendarUrl(item)} target="_blank" rel="noreferrer">
            <span className="g-mark" aria-hidden="true">G</span>Google カレンダーに追加
          </a>
          <button className="btn btn-primary" onClick={addToDevice}>
            iPhone・Lifebear に追加（.ics）
          </button>
          <p className="hint">
            Lifebear は iPhone のカレンダーと同期しているときに表示されます。
          </p>
        </div>
      </div>
    </dialog>
  )
}
