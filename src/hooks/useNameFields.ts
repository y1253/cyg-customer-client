import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NAMES_KEY } from '@/api/bookkeeping/book'
import { setNameFields, type NameField } from '@/api/bookkeeping/names'
import { useBook } from './useBook'

/** step2 (2026-11-09): save a name's profile fields (phone, email, …) — the whole list. */
export function useNameFields() {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: { name: string; fields: NameField[] }) => setNameFields(book.auth, values),
    onSuccess: (data) => queryClient.setQueryData(book.key(NAMES_KEY), data),
    // step11 (2026-11-23): the Names tab's server pages too.
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...NAMES_KEY, 'page'] }),
  })
}
