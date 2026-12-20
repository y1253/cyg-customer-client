import { useMutation } from '@tanstack/react-query'
import { applySplitRule } from '@/api/bookkeeping/splits'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step12 (2026-11-22): a one-time split by a split group / rule — this row, or every row of its name now. */
export function useApplySplitRule() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, ...body }: Parameters<typeof applySplitRule>[2] & { id: number }) =>
      applySplitRule(book.auth, id, body),
    onSettled: invalidate,
  })
}
