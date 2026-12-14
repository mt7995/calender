// 日付はすべて日本時間（UTC+9、夏時間なし）で扱う。
const JST_OFFSET_MS = 9 * 60 * 60 * 1000

export const pad = (n: number) => String(n).padStart(2, '0')

/** Date → 日本時間の YYYY-MM-DD */
export function jstDay(d: Date): string {
  const j = new Date(d.getTime() + JST_OFFSET_MS)
  return `${j.getUTCFullYear()}-${pad(j.getUTCMonth() + 1)}-${pad(j.getUTCDate())}`
}

/** 日本時間の日付＋時刻 → Date */
export function jstDate(day: string, hour = 0, minute = 0): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, hour, minute) - JST_OFFSET_MS)
}

export function addDays(day: string, n: number): string {
  return jstDay(new Date(jstDate(day).getTime() + n * 86_400_000))
}

/** 2 つの日付（YYYY-MM-DD）の差の日数 */
export function diffDays(from: string, to: string): number {
  return Math.round((jstDate(to).getTime() - jstDate(from).getTime()) / 86_400_000)
}

/** EventDate.at → 日本時間の YYYY-MM-DD */
export function dayOf(at: string, allDay: boolean): string {
  return allDay ? at : jstDay(new Date(at))
}

/** EventDate.at → その瞬間（終日は日本時間の 0:00） */
export function instantOf(at: string, allDay: boolean): Date {
  return allDay ? jstDate(at) : new Date(at)
}

export function timeLabel(at: string, allDay: boolean): string {
  if (allDay) return '終日'
  const j = new Date(new Date(at).getTime() + JST_OFFSET_MS)
  return `${pad(j.getUTCHours())}:${pad(j.getUTCMinutes())}`
}

const WEEK = ['日', '月', '火', '水', '木', '金', '土']

export function weekdayOf(day: string): number {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function dayLabel(day: string): string {
  const [, m, d] = day.split('-').map(Number)
  return `${m}月${d}日（${WEEK[weekdayOf(day)]}）`
}

export const WEEK_LABELS = WEEK

/** 締切までの残り日数を「今日まで」「あと3日」で表す */
export function remainLabel(today: string, day: string): string {
  const n = diffDays(today, day)
  if (n < 0) return '終了'
  if (n === 0) return '今日まで'
  if (n === 1) return '明日まで'
  return `あと${n}日`
}
