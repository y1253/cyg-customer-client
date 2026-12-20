import { FileText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AssistantMessageFile } from '@/api/assistant'
import { cn } from '@/lib/utils'

/** The files a message came with or is about; a deleted one stays, struck through. */
export function MessageFiles({ files, own }: { files: AssistantMessageFile[]; own: boolean }) {
  const { t } = useTranslation(['assistant', 'common'])
  return (
    <ul className="mt-1 flex flex-wrap gap-1.5">
      {files.map((f) => (
        <li
          key={`${f.id}:${f.role}`}
          title={f.live ? f.filename : t('chat.fileRemovedTitle')}
          className={cn(
            'flex max-w-56 items-center gap-1 rounded-md px-2 py-1 text-xs',
            own ? 'bg-white/20 text-white' : 'bg-muted text-[#0B1C2C]',
            !f.live && 'opacity-70',
          )}
        >
          <FileText className="size-3.5 shrink-0" />
          <span className={cn('truncate', !f.live && 'line-through')}>{f.filename}</span>
          {!f.live && <span className="shrink-0">{t('chat.removed')}</span>}
        </li>
      ))}
    </ul>
  )
}
