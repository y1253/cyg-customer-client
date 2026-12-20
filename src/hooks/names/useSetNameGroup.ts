import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NAMES_KEY } from '@/api/bookkeeping/book'
import { setNameGroup } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'

/** step9: put a name in a Names-tab group (a label: its accounts and tax stay). */
export function useSetNameGroup() {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: { name: string; group: string | null }) => setNameGroup(book.auth, values),
    onSuccess: (data) => queryClient.setQueryData(book.key(NAMES_KEY), data),
    // step11 (2026-11-23): the Names tab's server pages too.
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...NAMES_KEY, 'page'] }),
  })
}
