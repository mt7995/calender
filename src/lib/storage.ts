import { useEffect, useState } from 'react'

/** 端末内（localStorage）に保存する state。ログインなしの方針どおり、サーバーには送らない */
export function useStoredState<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return initial
      const saved = JSON.parse(raw)
      // 項目が増えたときに備えて、オブジェクトは初期値に重ねる
      const isRecord = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v)
      return isRecord(initial) && isRecord(saved) ? { ...initial, ...saved } : saved
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // 保存できない環境（プライベートブラウズなど）では、その場限りで動く
    }
  }, [key, value])
  return [value, setValue]
}
