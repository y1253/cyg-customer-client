import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NAME_FOLDERS_KEY } from '@/api/attachments'
import { setSubNameSettings, type SubNameSettings } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step9 part 3: a sub-name's own name, group, profile and split rules. */
export function useSetSubNameSettings() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: SubNameSettings & { id: number }) => setSubNameSettings(book.auth, id, body),
    // A rename moves the sub-name's folders too.
    onSettled: () => Promise.all([invalidate(), queryClient.invalidateQueries({ queryKey: NAME_FOLDERS_KEY })]),
  })
}
