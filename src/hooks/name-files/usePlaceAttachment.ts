import { useMutation } from '@tanstack/react-query'
import { placeAttachment } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Move a file to another name / subfolder, or give it its own name. */
export function usePlaceAttachment() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: number
      name?: string | null
      folderId?: number | null
      displayName?: string | null
    }) => placeAttachment(book.auth, id, body),
    onSettled: invalidate,
  })
}
