import { useMutation } from '@tanstack/react-query'
import { phoneUploadLink, type FilePlace } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'

/** The QR code's link — a new one each time it is asked for (30 minutes). */
export function usePhoneUploadLink() {
  const book = useBook()
  return useMutation({ mutationFn: (place: FilePlace = {}) => phoneUploadLink(book.auth, place) })
}
