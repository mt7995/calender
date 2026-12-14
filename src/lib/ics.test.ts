import { describe, expect, it } from 'vitest'
import type { CalendarItem } from '../types'
import { alertInstant, buildIcs, escapeText, foldLine, googleCalendarUrl } from './ics'
import { itemsForExport, toItems } from './items'
import { TARGETS, sampleEvents } from '../data/sample'

const timed: CalendarItem = {
  uid: 'ev1-deadline',
  day: '2026-12-16',
  target: { id: 'jo1', name: 'JO1', kind: 'group' },
  date: { role: 'deadline', at: '2026-12-16T23:59:00+09:00', allDay: false },
  event: { id: 'ev1', targetId: 'jo1', kind: 'lottery', title: 'ツアー先行', url: 'https://example.com/a', status: 'verified', dates: [] },
}
const allDay: CalendarItem = {
  ...timed,
  uid: 'ev2-release',
  day: '2026-12-31',
  date: { role: 'release', at: '2026-12-31', allDay: true },
  event: { ...timed.event, id: 'ev2', status: 'auto' },
}

describe('buildIcs', () => {
  const ics = buildIcs([timed, allDay], { alert: 'eve', now: new Date('2026-12-14T00:00:00Z') })

  it('時刻ありの予定は UTC で書く', () => {
    expect(ics).toContain('DTSTART:20261216T145900Z')
  })
  it('終日の予定は日付で書き、終わりは翌日（年をまたぐ）', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231')
    expect(ics).toContain('DTEND;VALUE=DATE:20270101')
  })
  it('タイトルに役割と推しの名前、未確認の印が入る', () => {
    expect(ics).toContain('SUMMARY:【締切】JO1 ツアー先行')
    expect(ics).toContain('SUMMARY:【発売】JO1 ツアー先行（未確認）')
  })
  it('前日 20:00（日本時間）に通知する', () => {
    expect(ics).toContain('TRIGGER;VALUE=DATE-TIME:20261215T110000Z')
  })
  it('UID は予定ごとに固定で、もう一度読み込んでも重複しない', () => {
    expect(ics).toContain('UID:ev1-deadline@oshi-calendar')
  })
  it('改行は CRLF で、75 オクテットを超える行はない', () => {
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    const enc = new TextEncoder()
    for (const line of ics.split('\r\n')) expect(enc.encode(line).length).toBeLessThanOrEqual(75)
  })
})

describe('通知の時刻', () => {
  it('当日 8:00 より前に始まる予定は 1 時間前に通知する', () => {
    const early = { ...timed, date: { ...timed.date, at: '2026-12-16T07:00:00+09:00' } }
    expect(alertInstant(early, 'morning')?.toISOString()).toBe('2026-12-15T21:00:00.000Z')
  })
  it('なしなら通知しない', () => {
    expect(alertInstant(timed, 'none')).toBeNull()
    expect(buildIcs([timed], { alert: 'none' })).not.toContain('VALARM')
  })
})

describe('テキスト', () => {
  it('カンマ・セミコロン・改行をエスケープする', () => {
    expect(escapeText('a,b;c\nd\\e')).toBe('a\\,b\\;c\\nd\\\\e')
  })
  it('日本語の途中で折り返しても文字が壊れない', () => {
    const folded = foldLine('SUMMARY:' + 'あ'.repeat(60))
    expect(folded.replace(/\r\n /g, '')).toBe('SUMMARY:' + 'あ'.repeat(60))
  })
})

describe('googleCalendarUrl', () => {
  it('終日の予定は日付の範囲で開く', () => {
    const url = new URL(googleCalendarUrl(allDay))
    expect(url.searchParams.get('dates')).toBe('20261231/20270101')
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
  })
})

describe('itemsForExport', () => {
  const items = toItems(sampleEvents('2026-12-14'), TARGETS)
  const base = {
    roles: { open: true, deadline: true, result: true, payment: true, held: true, sale: true, release: true },
    includeUnverified: true,
    alert: 'eve' as const,
  }
  it('過去の予定は入れない', () => {
    expect(itemsForExport(items, base, '2026-12-14').every((i) => i.day >= '2026-12-14')).toBe(true)
  })
  it('未確認を外すと確認済みだけになる', () => {
    const r = itemsForExport(items, { ...base, includeUnverified: false }, '2026-12-14')
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((i) => i.event.status === 'verified')).toBe(true)
  })
  it('外した種類は入れない', () => {
    const r = itemsForExport(items, { ...base, roles: { ...base.roles, deadline: false } }, '2026-12-14')
    expect(r.some((i) => i.date.role === 'deadline')).toBe(false)
  })
})
