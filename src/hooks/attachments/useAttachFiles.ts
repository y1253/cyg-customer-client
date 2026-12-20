import { uploadAttachments } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'

/** Uploads the files a customer adds to a chat message (unlinked, no progress bar). */
export function useAttachFiles() {
  const { auth } = useBook()
  return (files: File[]) => uploadAttachments(auth, files, null, () => {})
}
