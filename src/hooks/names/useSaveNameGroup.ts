import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NAMES_KEY } from '@/api/bookkeeping/book'
import { saveNameGroup } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'

/** step9: create (no id) or rename one of the customer's own groups. */
export function useSaveNameGroup() {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: { id?: number; name: string }) => saveNameGroup(book.auth, values),
    onSuccess: (data) => queryClient.setQueryData(book.key(NAMES_KEY), data),
    // step11 (2026-11-23): the Names tab's server pages too.
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...NAMES_KEY, 'page'] }),
  })
}
