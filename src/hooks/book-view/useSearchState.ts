import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * step11 (2026-11-23): a tab's own filter kept in the URL (`?filter=`), so a refresh keeps it.
 * The fallback is never written (a clean URL); `allowed` rejects a value the tab does not know.
 */
export function useSearchState<T extends string>(
  key: string,
  fallback: T,
  allowed?: (v: string) => v is T,
): [T, (v: T) => void] {
  const [search, setSearch] = useSearchParams()
  const raw = search.get(key)
  const value = raw !== null && (!allowed || allowed(raw)) ? (raw as T) : fallback
  const set = useCallback(
    (v: T) =>
      setSearch(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (v === fallback) next.delete(key)
          else next.set(key, v)
          return next
        },
        { replace: true },
      ),
    [fallback, key, setSearch],
  )
  return [value, set]
}
