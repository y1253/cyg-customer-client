import { StickyNote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

export function NoteLine({ label, text, className }: { label: string; text: string; className: string }) {
  const { t } = useTranslation(['portal', 'common'])
  return (
    <div className={cn('flex gap-2 rounded-md px-2 py-1.5 text-xs', className)}>
      <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <p className="min-w-0 break-words whitespace-pre-wrap">
        <span className="font-medium">{t('tasks.noteLabel', { label })} </span>
        {text}
      </p>
    </div>
  )
}
