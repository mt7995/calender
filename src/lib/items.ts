import type { CalendarItem, OshiEvent, SyncSettings, Target } from '../types'
import { dayOf, instantOf } from './date'

/** イベント × 日付を、カレンダーに並べる 1 件ずつに展開して時刻順に並べる */
export function toItems(events: OshiEvent[], targets: Target[]): CalendarItem[] {
  const byId = new Map(targets.map((t) => [t.id, t]))
  const items: CalendarItem[] = []
  for (const event of events) {
    const target = byId.get(event.targetId)
    if (!target) continue
    for (const date of event.dates) {
      items.push({ uid: `${event.id}-${date.role}`, event, target, date, day: dayOf(date.at, date.allDay) })
    }
  }
  return items.sort(
    (a, b) => instantOf(a.date.at, a.date.allDay).getTime() - instantOf(b.date.at, b.date.allDay).getTime(),
  )
}

/** カレンダー連携の設定に合う予定だけにする（今日以降のもの） */
export function itemsForExport(items: CalendarItem[], settings: SyncSettings, today: string): CalendarItem[] {
  return items.filter(
    (i) =>
      i.day >= today &&
      settings.roles[i.date.role] &&
      (settings.includeUnverified || i.event.status === 'verified'),
  )
}
