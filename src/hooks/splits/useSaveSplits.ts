import { useMutation } from '@tanstack/react-query'
import { saveSplits, type SplitInput } from '@/api/bookkeeping/splits'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Save a transaction's hand-made splits (the whole set). */
export function useSaveSplits() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, splits }: { id: number; splits: SplitInput[] }) => saveSplits(book.auth, id, splits),
    onSettled: invalidate,
  })
}
