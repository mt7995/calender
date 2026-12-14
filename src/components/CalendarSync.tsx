import { useState } from 'react'
import type { AlertTiming, CalendarItem, DateRole, SyncSettings } from '../types'
import { ROLE_LABELS, buildIcs, calendarTitle, downloadIcs } from '../lib/ics'
import { dayLabel } from '../lib/date'

interface Props {
  items: CalendarItem[] // 設定で絞り込んだ後の、書き出す予定
  followCount: number
  settings: SyncSettings
  onChange: (s: SyncSettings) => void
  onOpenOshi: () => void
}

const ROLE_ORDER: DateRole[] = ['deadline', 'open', 'result', 'payment', 'held', 'sale', 'release']
const ALERTS: { id: AlertTiming; label: string }[] = [
  { id: 'eve', label: '前日 20:00' },
  { id: 'morning', label: '当日 8:00' },
  { id: 'none', label: 'なし' },
]

export function CalendarSync({ items, followCount, settings, onChange, onOpenOshi }: Props) {
  const [done, setDone] = useState<string | null>(null)

  const exportAll = (target: 'device' | 'google') => {
    if (items.length === 0) return
    downloadIcs(buildIcs(items, { alert: settings.alert }), 'oshi-calendar.ics')
    setDone(
      target === 'device'
        ? `${items.length}件のファイルを作りました。開いて「すべて追加」を押してください。`
        : `${items.length}件のファイルを作りました。下の手順で Google カレンダーに読み込んでください。`,
    )
  }

  const toggleRole = (r: DateRole) => onChange({ ...settings, roles: { ...settings.roles, [r]: !settings.roles[r] } })
  const example = items[0]

  return (
    <div className="stack">
      <p className="lead">フォロー中の推しの締切・発売日を、いつものカレンダーに入れます。</p>

      <section className="group">
        <h2 className="group-title">接続先</h2>
        <div className="card list">
          <div className="conn">
            <span className="conn-icon pink" aria-hidden="true">
              <CalendarIcon />
            </span>
            <span className="conn-text">
              <strong>iPhone のカレンダー・Lifebear</strong>
              <small>ファイルを開いて「すべて追加」</small>
            </span>
            <button className="pill" disabled={items.length === 0} onClick={() => exportAll('device')}>
              書き出す
            </button>
          </div>
          <div className="conn">
            <span className="conn-icon blue" aria-hidden="true">G</span>
            <span className="conn-text">
              <strong>Google カレンダー</strong>
              <small>ファイルを PC の Google カレンダーで読み込む</small>
            </span>
            <button className="pill" disabled={items.length === 0} onClick={() => exportAll('google')}>
              書き出す
            </button>
          </div>
          <div className="conn muted">
            <span className="conn-icon gray" aria-hidden="true">
              <SyncIcon />
            </span>
            <span className="conn-text">
              <strong>自動で同期</strong>
              <small>予定の変更も反映する（Google 接続・URL 購読）</small>
            </span>
            <span className="soon">準備中</span>
          </div>
        </div>
        {done && (
          <p className="done" role="status">
            {done}
          </p>
        )}
        <details className="howto">
          <summary>Google カレンダーへの読み込み方</summary>
          <ol>
            <li>PC で Google カレンダーを開き、右上の歯車 › 設定 › インポート/エクスポート</li>
            <li>「oshi-calendar.ics」を選び、追加先のカレンダーを選んで「インポート」</li>
          </ol>
          <p>1 件だけなら、予定を開いて「Google カレンダーに追加」がスマホでも使えます。</p>
        </details>
      </section>

      <section className="group">
        <h2 className="group-title">書き出す予定（{items.length}件）</h2>
        <div className="card list">
          <button className="row-link" onClick={onOpenOshi}>
            <span>対象の推し</span>
            <span className="value">フォロー中 {followCount}件</span>
          </button>
        </div>
        <div className="role-grid">
          {ROLE_ORDER.map((r) => (
            <label key={r} className={`check ${settings.roles[r] ? 'on' : ''}`}>
              <input type="checkbox" checked={settings.roles[r]} onChange={() => toggleRole(r)} />
              {ROLE_LABELS[r]}
            </label>
          ))}
        </div>
        <label className="card switch-row">
          <span>
            未確認の予定も入れる
            <small>オフにすると運営が確認した予定だけ</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={settings.includeUnverified}
            onChange={(e) => onChange({ ...settings, includeUnverified: e.target.checked })}
          />
        </label>
      </section>

      <section className="group">
        <h2 className="group-title">カレンダー側の通知</h2>
        <div className="segmented" role="radiogroup" aria-label="カレンダー側の通知">
          {ALERTS.map((a) => (
            <button
              key={a.id}
              role="radio"
              aria-checked={settings.alert === a.id}
              className={settings.alert === a.id ? 'on' : ''}
              onClick={() => onChange({ ...settings, alert: a.id })}
            >
              {a.label}
            </button>
          ))}
        </div>
      </section>

      {example && (
        <section className="group">
          <h2 className="group-title">こう入ります</h2>
          <div className="card preview">
            <span className="bar" aria-hidden="true" />
            <span>
              <strong>{calendarTitle(example)}</strong>
              <small>{dayLabel(example.day)} · メモ欄に公式ページのリンク</small>
            </span>
          </div>
        </section>
      )}
    </div>
  )
}

function CalendarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="3" y="4.5" width="18" height="16" rx="3" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    </svg>
  )
}

function SyncIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 11a8 8 0 00-14.5-4.5L3 9M4 13a8 8 0 0014.5 4.5L21 15" />
      <path d="M3 4v5h5M21 20v-5h-5" />
    </svg>
  )
}
