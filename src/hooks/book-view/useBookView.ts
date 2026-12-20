import { useCallback } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BOOK_VIEWS, type BookView } from './keys'

export function isBookView(v: string | null | undefined): v is BookView {
  return BOOK_VIEWS.includes(v as BookView)
}

/**
 * step11 (2026-11-23, user's request): the open tab of a book page lives in the URL, so a
 * refresh (or a shared link) opens the same tab. At `/dashboard/bookkeeping/<view>` it is the
 * path; embedded in a business page (`/dashboard/businesses/:id`) it is `?view=`. `extra`
 * search params are set (a string) or removed (null) in the same navigation; every other
 * param — `?book=` included — is kept.
 */
export function useBookView(embedded: boolean): {
  view: BookView
  setView: (view: BookView, extra?: Record<string, string | null>) => void
} {
  const params = useParams()
  const [search, setSearch] = useSearchParams()
  const navigate = useNavigate()
  const raw = embedded ? search.get('view') : params.view
  const view: BookView = isBookView(raw) ? raw : 'statements'

  const setView = useCallback(
    (next: BookView, extra: Record<string, string | null> = {}) => {
      const query = new URLSearchParams(search)
      for (const [k, v] of Object.entries(extra)) {
        if (v === null) query.delete(k)
        else query.set(k, v)
      }
      if (embedded) {
        query.set('view', next)
        setSearch(query)
        return
      }
      const qs = query.toString()
      navigate(`/dashboard/bookkeeping/${next}${qs ? `?${qs}` : ''}`)
    },
    [embedded, navigate, search, setSearch],
  )
  return { view, setView }
}
