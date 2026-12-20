import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NAME_FOLDERS_KEY } from '@/api/attachments'
import { setSubNameParent } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step9 (2026-11-23): a sub-name moves under another name (it may be renamed, so folders refetch). */
export function useSetSubNameParent() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => setSubNameParent(book.auth, id, name),
    onSettled: () => Promise.all([invalidate(), queryClient.invalidateQueries({ queryKey: NAME_FOLDERS_KEY })]),
  })
}
