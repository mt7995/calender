import type { Target, TargetKind } from '../types'

const KIND_LABELS: Record<TargetKind, string> = {
  group: 'グループ',
  artist: 'アーティスト',
  brand: 'ブランド',
  product: '商品',
  character: 'キャラクター',
}

interface Props {
  targets: Target[]
  follows: Record<string, boolean>
  onToggle: (id: string) => void
}

export function OshiPicker({ targets, follows, onToggle }: Props) {
  const kinds = [...new Set(targets.map((t) => t.kind))]
  return (
    <div className="stack">
      <p className="lead">選んだ推しの予定だけが、カレンダー・締切・書き出しに出ます。この端末の中だけに保存します。</p>
      {kinds.map((k) => (
        <section key={k} className="group">
          <h2 className="group-title">{KIND_LABELS[k]}</h2>
          <div className="chips">
            {targets
              .filter((t) => t.kind === k)
              .map((t) => (
                <button
                  key={t.id}
                  className={`follow ${follows[t.id] ? 'on' : ''}`}
                  aria-pressed={!!follows[t.id]}
                  onClick={() => onToggle(t.id)}
                >
                  {follows[t.id] ? '✓ ' : '＋ '}
                  {t.name}
                </button>
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}
