import { useTranslation } from 'react-i18next'
import { FileSpreadsheet } from 'lucide-react'
import { isSpreadsheetMime } from '@/api/attachments'
import { useAttachmentUrl } from '@/hooks/attachments/useAttachmentUrl'
import { ErrorText } from '@/components/common/ErrorText'
import { Spinner } from '@/components/common/Spinner'
import type { Previewed } from './types'

export function FilePreview({ a, view }: { a: Previewed; view: 'file' | 'whole' | 'raw' }) {
  const { t } = useTranslation('ledger')
  const whole = view !== 'file'
  const file = useAttachmentUrl(a.id, `${a.size ?? ''}:${a.mimeType}`, view === 'raw' ? 'raw' : whole)
  if (file.error) return <ErrorText>{file.error}</ErrorText>
  if (!file.url) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl bg-muted/50">
        <Spinner />
      </div>
    )
  }
  if (a.mimeType.startsWith('image/') || whole) {
    return (
      <a href={file.url} target="_blank" rel="noreferrer" title={t('preview.fullSize')}>
        <img src={file.url} alt={a.filename} className="max-h-[50vh] w-full rounded-xl bg-muted/30 object-contain" />
      </a>
    )
  }
  if (a.mimeType.startsWith('audio/')) {
    return <audio controls src={file.url} className="w-full" />
  }
  if (isSpreadsheetMime(a.mimeType)) {
    return (
      <a
        href={file.url}
        download={a.filename}
        className="flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-4 text-sm font-medium text-brand hover:underline"
      >
        <FileSpreadsheet className="size-5" />
        {t('preview.download', { name: a.filename })}
      </a>
    )
  }
  return <iframe src={file.url} title={a.filename} className="h-[50vh] w-full rounded-xl border" />
}
