import { useMutation } from '@tanstack/react-query'
import { setSubNameCategory } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

export function useSetSubNameCategory() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, category }: { id: number; category: string }) => setSubNameCategory(book.auth, id, category),
    onSettled: invalidate,
  })
}
