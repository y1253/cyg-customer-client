import { useEffect, useState } from 'react'
import { attachmentObjectUrl } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'

/** The protected file as an object URL while mounted; revoked on unmount or change. */
export function useAttachmentUrl(
  id: number | null,
  /** step9: changes when the file itself changes (a re-read cut it), so it is fetched again. */
  version = '',
  /** step9: the whole image a cropped file was cut out of; 'raw' = as sent (step2, 2026-11-13). */
  original: boolean | 'raw' = false,
) {
  const { token, companyId, bookId } = useBook()
  const [state, setState] = useState<{ id: number; url: string | null; error: string | null } | null>(null)
  useEffect(() => {
    if (id == null || !token) return
    let url: string | null = null
    let alive = true
    attachmentObjectUrl({ token, companyId, bookId }, id, original).then(
      (u) => {
        url = u
        if (alive) setState({ id, url: u, error: null })
        else URL.revokeObjectURL(u)
      },
      (err: Error) => alive && setState({ id, url: null, error: err.message }),
    )
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [id, token, companyId, bookId, version, original])
  return state && state.id === id ? state : { id, url: null, error: null }
}
