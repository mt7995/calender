export type TargetKind = 'artist' | 'group' | 'brand' | 'product' | 'character'

export interface Target {
  id: string
  name: string
  kind: TargetKind
}

export type EventKindId = 'lottery' | 'sale' | 'release' | 'live' | 'appearance' | 'other'

export interface EventKind {
  id: EventKindId
  label: string
  color: string
}

/** 1 イベントの中の日付の役割（要件「日付」テーブル） */
export type DateRole = 'open' | 'deadline' | 'result' | 'payment' | 'held' | 'sale' | 'release'

export interface EventDate {
  role: DateRole
  /** 終日なら YYYY-MM-DD、時刻ありなら +09:00 付きの ISO 文字列 */
  at: string
  allDay: boolean
}

export interface OshiEvent {
  id: string
  targetId: string
  kind: EventKindId
  title: string
  url: string
  status: 'auto' | 'verified'
  dates: EventDate[]
}

/** カレンダーに並ぶ 1 件（イベント × 日付） */
export interface CalendarItem {
  uid: string
  event: OshiEvent
  target: Target
  date: EventDate
  /** 日本時間の YYYY-MM-DD */
  day: string
}

export type AlertTiming = 'eve' | 'morning' | 'none'

export interface SyncSettings {
  roles: Record<DateRole, boolean>
  includeUnverified: boolean
  alert: AlertTiming
}
