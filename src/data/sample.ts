import type { EventKind, OshiEvent, Target } from '../types'
import { addDays } from '../lib/date'

// 対象は要件ドキュメントの初期 13 件から一部。予定はすべて動作確認用のサンプルで、実在の予定ではない。
export const TARGETS: Target[] = [
  { id: 'jo1', name: 'JO1', kind: 'group' },
  { id: 'ini', name: 'INI', kind: 'group' },
  { id: 'yoasobi', name: 'YOASOBI', kind: 'artist' },
  { id: 'feiler', name: 'FEILER', kind: 'brand' },
  { id: 'ricoh-gr', name: 'RICOH GR', kind: 'product' },
  { id: 'chiikawa', name: 'ちいかわ', kind: 'character' },
]

export const EVENT_KINDS: EventKind[] = [
  { id: 'lottery', label: '抽選', color: '#C2255C' },
  { id: 'sale', label: '販売', color: '#1E7A46' },
  { id: 'release', label: '発売', color: '#2457C5' },
  { id: 'live', label: 'ライブ', color: '#7B4BC4' },
  { id: 'appearance', label: '出演', color: '#B45309' },
  { id: 'other', label: 'その他', color: '#5E5A63' },
]

const at = (day: string, hm: string) => `${day}T${hm}:00+09:00`

/** 今日を基準にサンプルの予定を作る（いつ開いても近い予定が並ぶように） */
export function sampleEvents(today: string): OshiEvent[] {
  const d = (n: number) => addDays(today, n)
  return [
    {
      id: 'ev-jo1-tour', targetId: 'jo1', kind: 'lottery', title: 'サンプル：ツアー FC 先行抽選',
      url: 'https://example.com/jo1-tour', status: 'verified',
      dates: [
        { role: 'open', at: at(d(-3), '12:00'), allDay: false },
        { role: 'deadline', at: at(d(2), '23:59'), allDay: false },
        { role: 'result', at: at(d(9), '15:00'), allDay: false },
        { role: 'payment', at: at(d(12), '21:00'), allDay: false },
      ],
    },
    {
      id: 'ev-jo1-live', targetId: 'jo1', kind: 'live', title: 'サンプル：アリーナ公演',
      url: 'https://example.com/jo1-live', status: 'verified',
      dates: [{ role: 'held', at: at(d(30), '18:00'), allDay: false }],
    },
    {
      id: 'ev-ini-lottery', targetId: 'ini', kind: 'lottery', title: 'サンプル：ファンミーティング一般抽選',
      url: 'https://example.com/ini-fm', status: 'auto',
      dates: [
        { role: 'deadline', at: at(d(0), '23:59'), allDay: false },
        { role: 'result', at: at(d(6), '18:00'), allDay: false },
      ],
    },
    {
      id: 'ev-ini-tv', targetId: 'ini', kind: 'appearance', title: 'サンプル：音楽番組 出演',
      url: 'https://example.com/ini-tv', status: 'verified',
      dates: [{ role: 'held', at: at(d(4), '19:00'), allDay: false }],
    },
    {
      id: 'ev-yoasobi-cd', targetId: 'yoasobi', kind: 'release', title: 'サンプル：新曲 配信',
      url: 'https://example.com/yoasobi', status: 'verified',
      dates: [{ role: 'release', at: d(8), allDay: true }],
    },
    {
      id: 'ev-feiler-winter', targetId: 'feiler', kind: 'release', title: 'サンプル：冬の新作ハンカチ',
      url: 'https://example.com/feiler', status: 'verified',
      dates: [{ role: 'release', at: d(5), allDay: true }],
    },
    {
      id: 'ev-feiler-shop', targetId: 'feiler', kind: 'sale', title: 'サンプル：オンライン限定販売',
      url: 'https://example.com/feiler-online', status: 'auto',
      dates: [{ role: 'sale', at: at(d(14), '10:00'), allDay: false }],
    },
    {
      id: 'ev-gr-lottery', targetId: 'ricoh-gr', kind: 'lottery', title: 'サンプル：限定モデル 抽選販売',
      url: 'https://example.com/gr', status: 'verified',
      dates: [
        { role: 'deadline', at: at(d(1), '10:00'), allDay: false },
        { role: 'result', at: d(7), allDay: true },
      ],
    },
    {
      id: 'ev-chiikawa-goods', targetId: 'chiikawa', kind: 'sale', title: 'サンプル：ポップアップストア',
      url: 'https://example.com/chiikawa', status: 'verified',
      dates: [{ role: 'held', at: d(10), allDay: true }],
    },
  ]
}
