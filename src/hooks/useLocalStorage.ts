import { useCallback, useState } from 'react'
import { readStorage, writeStorage } from '../lib/storage'

/**
 * useState + localStorage (`sorik.` önekli). Okuma/yazma hataları sessizce yutulur.
 * `normalize` yalnızca ilk okumada uygulanır (eski/bozuk veriyi düzeltmek için).
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  normalize?: (v: T) => T,
): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    const stored = readStorage(key, initial)
    return normalize ? normalize(stored) : stored
  })
  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v
        writeStorage(key, next)
        return next
      })
    },
    [key],
  )
  return [value, set]
}
