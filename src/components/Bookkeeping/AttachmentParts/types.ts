import { type Attachment } from '@/api/attachments'

/**
 * The file itself: a picture, a player, or the PDF in a frame. Fetched with the token. A
 * text message has no file worth showing — its words are shown by `ReadingSummary`.
 */
export type Previewed = Pick<Attachment, 'id' | 'mimeType' | 'filename'> &
  Partial<Pick<Attachment, 'size' | 'cropped' | 'hasOriginal'>>
