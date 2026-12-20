import { useMutation } from '@tanstack/react-query'
import { setProduct } from '@/api/bookkeeping/ledger'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step2 (2026-11-15): a transaction's Product column. */
export function useSetProduct() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, itemName }: { id: number; itemName: string }) => setProduct(book.auth, id, itemName),
    onSettled: invalidate,
  })
}
