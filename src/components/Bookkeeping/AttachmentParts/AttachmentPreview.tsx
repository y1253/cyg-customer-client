import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FilePreview } from './FilePreview'
import type { Previewed } from './types'

export function AttachmentPreview({ a }: { a: Previewed }) {
  const { t } = useTranslation('ledger')
  // The file, the whole image a crop was cut from (step9), or the picture as it was sent
  // before the clean-up pass (step2, 2026-11-13).
  const [view, setView] = useState<'file' | 'whole' | 'raw'>('file')
  if (a.mimeType.startsWith('text/')) return null
  const toggle = (v: 'whole' | 'raw') => setView((cur) => (cur === v ? 'file' : v))
  return (
    <div className="flex flex-col gap-1">
      <FilePreview a={a} view={view} />
      <div className="flex flex-wrap gap-x-3">
        {/* step9: a cheque cut out of an image that held several — the whole image on demand. */}
        {a.cropped && (
          <button type="button" onClick={() => toggle('whole')} className="text-xs font-medium text-brand hover:underline">
            {view === 'whole' ? t('preview.onlyThis') : t('preview.whole')}
          </button>
        )}
        {a.hasOriginal && (
          <button type="button" onClick={() => toggle('raw')} className="text-xs font-medium text-brand hover:underline">
            {view === 'raw' ? t('preview.cleaned') : t('preview.original')}
          </button>
        )}
      </div>
    </div>
  )
}
