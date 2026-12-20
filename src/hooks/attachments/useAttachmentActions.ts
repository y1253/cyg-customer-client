import { useMutation } from '@tanstack/react-query'
import {
  applyAttachmentItems,
  deleteAttachment,
  retryAttachment,
  retryAttachments,
  setAttachmentTransaction,
} from '@/api/attachments'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Attach / detach, use the receipt's items, read again, delete. */
export function useAttachmentActions() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  const attach = useMutation({
    mutationFn: ({ id, transactionId }: { id: number; transactionId: number | null }) =>
      setAttachmentTransaction(book.auth, id, transactionId),
    onSettled: invalidate,
  })
  const applyItems = useMutation({
    mutationFn: (id: number) => applyAttachmentItems(book.auth, id),
    onSettled: invalidate,
  })
  const retry = useMutation({
    mutationFn: (id: number) => retryAttachment(book.auth, id),
    onSettled: invalidate,
  })
  const retryAll = useMutation({
    mutationFn: (ids: number[]) => retryAttachments(book.auth, ids),
    onSettled: invalidate,
  })
  const remove = useMutation({
    mutationFn: (id: number) => deleteAttachment(book.auth, id),
    onSettled: invalidate,
  })
  return { attach, applyItems, retry, retryAll, remove }
}
