import { useQuery } from '@tanstack/react-query'
import { fetchNameFolders, NAME_FOLDERS_KEY } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'

/** step2 (2026-11-11): the customer's subfolders inside the Names tab's name folders. */
export function useNameFolders({ enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key(NAME_FOLDERS_KEY),
    queryFn: () => fetchNameFolders(book.auth),
    enabled: !!book.token && enabled,
  })
}
