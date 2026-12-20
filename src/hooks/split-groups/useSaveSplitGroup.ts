import { useMutation } from '@tanstack/react-query'
import { saveSplitGroup } from '@/api/bookkeeping/tax'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step9 (2026-11-17): creates (no id) or renames a split group; step9 (2026-11-18) or switches it on / off. */
export function useSaveSplitGroup() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: { id?: number; name?: string; active?: boolean }) => saveSplitGroup(book.auth, values),
    onSettled: invalidate,
  })
}
