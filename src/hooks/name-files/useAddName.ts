import { useMutation } from '@tanstack/react-query'
import { addName } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** A name added by hand on the Names tab. */
export function useAddName() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ name, group }: { name: string; group: string | null }) => addName(book.auth, name, group),
    onSettled: invalidate,
  })
}
