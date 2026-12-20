import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { uploadAttachments, type FilePlace } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Files per request — the server's limit. */
const UPLOAD_BATCH = 20

/** Upload files (to one transaction, or to be matched), reporting overall progress 0..1. */
export function useUploadAttachments() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  const [progress, setProgress] = useState(0)
  const mutation = useMutation({
    mutationFn: async ({
      files,
      transactionId = null,
      place = {},
    }: {
      files: File[]
      transactionId?: number | null
      /** step2: into a name's folder (and subfolder) on the Names tab. */
      place?: FilePlace
    }) => {
      setProgress(0)
      const total = files.reduce((s, f) => s + f.size, 0) || 1
      let done = 0
      for (let i = 0; i < files.length; i += UPLOAD_BATCH) {
        const batch = files.slice(i, i + UPLOAD_BATCH)
        const size = batch.reduce((s, f) => s + f.size, 0)
        await uploadAttachments(book.auth, batch, transactionId, (f) => setProgress((done + f * size) / total), place)
        done += size
      }
      setProgress(1)
    },
    onSettled: invalidate,
  })
  return { ...mutation, progress }
}
