import type { AlertTiming, CalendarItem, DateRole } from '../types'
import { addDays, instantOf, jstDate } from './date'

export const ROLE_LABELS: Record<DateRole, string> = {
  open: '受付開始',
  deadline: '締切',
  result: '当落発表',
  payment: '入金期限',
  held: '開催',
  sale: '販売',
  release: '発売',
}

/** カレンダーに入れるときのタイトル。例：【締切】INI ツアー先行抽選 */
export function calendarTitle(item: CalendarItem): string {
  const base = `【${ROLE_LABELS[item.date.role]}】${item.target.name} ${item.event.title}`
  return item.event.status === 'verified' ? base : `${base}（未確認）`
}

export function calendarDescription(item: CalendarItem): string {
  const lines = [item.event.url]
  if (item.event.status !== 'verified') lines.push('自動取得した予定です。公式ページで日時を確認してください。')
  lines.push('推しカレンダーから追加')
  return lines.join('\n')
}

/** Date → 20261216T145900Z */
export function utcStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

const compactDay = (day: string) => day.replace(/-/g, '')

/** 通知の時刻。前日 20:00 か当日 8:00（日本時間）。なしは null */
export function alertInstant(item: CalendarItem, alert: AlertTiming): Date | null {
  if (alert === 'none') return null
  const day = item.day
  const at = alert === 'eve' ? jstDate(addDays(day, -1), 20) : jstDate(day, 8)
  // 予定そのものより後になる通知（当日 6:00 開始の予定に 8:00 の通知など）は、予定の 1 時間前にする
  const start = instantOf(item.date.at, item.date.allDay)
  if (!item.date.allDay && at.getTime() >= start.getTime()) return new Date(start.getTime() - 3_600_000)
  return at
}

/** RFC 5545 のテキスト値のエスケープ */
export function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** 1 行 75 オクテットで折り返す（マルチバイト文字の途中では切らない） */
export function foldLine(line: string): string {
  const enc = new TextEncoder()
  const out: string[] = []
  let cur = ''
  let curBytes = 0
  for (const ch of line) {
    const b = enc.encode(ch).length
    const limit = out.length === 0 ? 75 : 74 // 継続行は先頭の空白 1 バイトを含めて 75
    if (curBytes + b > limit) {
      out.push(cur)
      cur = ''
      curBytes = 0
    }
    cur += ch
    curBytes += b
  }
  out.push(cur)
  return out.join('\r\n ')
}

export interface IcsOptions {
  alert: AlertTiming
  now?: Date
  calendarName?: string
}

export function buildIcs(items: CalendarItem[], opts: IcsOptions): string {
  const now = opts.now ?? new Date()
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//oshi-calendar//web//JA',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(opts.calendarName ?? '推しカレンダー')}`,
    'X-WR-TIMEZONE:Asia/Tokyo',
  ]
  for (const item of items) {
    lines.push('BEGIN:VEVENT', `UID:${item.uid}@oshi-calendar`, `DTSTAMP:${utcStamp(now)}`)
    if (item.date.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${compactDay(item.day)}`, `DTEND;VALUE=DATE:${compactDay(addDays(item.day, 1))}`)
    } else {
      const start = new Date(item.date.at)
      lines.push(`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(start)}`)
    }
    lines.push(
      `SUMMARY:${escapeText(calendarTitle(item))}`,
      `DESCRIPTION:${escapeText(calendarDescription(item))}`,
      `URL:${item.event.url}`,
    )
    const alarm = alertInstant(item, opts.alert)
    if (alarm) {
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeText(calendarTitle(item))}`,
        `TRIGGER;VALUE=DATE-TIME:${utcStamp(alarm)}`,
        'END:VALARM',
      )
    }
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(foldLine).join('\r\n') + '\r\n'
}

/** Google カレンダーの「予定を作成」画面を開く URL（ログインや API キーは不要） */
export function googleCalendarUrl(item: CalendarItem): string {
  const dates = item.date.allDay
    ? `${compactDay(item.day)}/${compactDay(addDays(item.day, 1))}`
    : `${utcStamp(new Date(item.date.at))}/${utcStamp(new Date(item.date.at))}`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: calendarTitle(item),
    dates,
    details: calendarDescription(item),
    ctz: 'Asia/Tokyo',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** ICS をファイルとして保存させる。iPhone の Safari では「カレンダーに追加」の画面が開く */
export function downloadIcs(ics: string, filename: string): void {
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
