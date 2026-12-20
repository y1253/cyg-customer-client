import { useMemo, useState } from 'react'
import { Loader2, Paperclip } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { FilesDialog } from '@/components/Bookkeeping/NameFiles/FilesDialog/FilesDialog'
import type { FilesTarget } from '@/components/Bookkeeping/NameFiles/FilesDialog/types'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAssistantEnabled } from '@/hooks/assistant/useAssistantEnabled'
import { useAttachments } from '@/hooks/attachments/useAttachments'
import { OPEN_TRANSACTION_EVENT } from '@/lib/floating-chat'
import { BUCKET_LABEL, totalCounts } from '@/lib/name-files'
import { cn } from '@/lib/utils'
import { SendWays } from './SendWays'

export function DocumentsPopover() {
  const { t } = useTranslation(['assistant', 'common'])
  const attachments = useAttachments()
  const counts = useMemo(() => totalCounts(attachments.data ?? []), [attachments.data])
  const [card, setCard] = useState(false)
  const [list, setList] = useState<FilesTarget | null>(null)
  // Beside the AI bubble when it shows; in the corner itself when the assistant is off.
  const beside = useAssistantEnabled()

  return (
    <>
      <Popover open={card} onOpenChange={setCard}>
        <PopoverTrigger
          openOnHover
          delay={120}
          closeDelay={250}
          aria-label={t('documents.openLabel')}
          className={cn(
            'fixed z-40 flex size-12 items-center justify-center rounded-full bg-white text-[#0B1C2C] shadow-lg ring-1 ring-black/10 transition-transform hover:scale-105 focus-visible:outline-none',
            beside ? 'right-[5.5rem] bottom-6 sm:right-[6.5rem] sm:bottom-8' : 'right-4 bottom-4 sm:right-6 sm:bottom-6',
            card && 'scale-105',
          )}
        >
          <Paperclip className="size-5" />
          {counts.error > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-[11px] leading-5 font-semibold text-white tabular-nums ring-2 ring-white">
              {counts.error > 99 ? '99+' : counts.error}
            </span>
          )}
        </PopoverTrigger>
        <PopoverContent side="top" align="end" sideOffset={10} className="w-[22rem] gap-0 overflow-hidden rounded-xl p-0">
          <div className="rounded-t-xl bg-gradient-to-br from-[#0B1C2C] to-[#12384a] px-4 py-3 text-white">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Paperclip className="size-4 text-[#47c4bc]" /> {t('documents.title')}
            </p>
            <p className="text-xs text-white/70">{t('documents.subtitle')}</p>
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-2">
            {(
              [
                ['RELATED', counts.related, 'text-emerald-700 bg-emerald-50 ring-emerald-600/20'],
                ['DOCUMENT', counts.document, 'text-slate-700 bg-slate-50 ring-slate-500/20'],
                ['ERROR', counts.error, 'text-red-700 bg-red-50 ring-red-600/25'],
              ] as const
            ).map(([bucket, n, tone]) => (
              <button
                key={bucket}
                type="button"
                onClick={() => {
                  setCard(false)
                  setList({ kind: 'bucket', bucket })
                }}
                className={cn('flex flex-col items-start rounded-lg px-2.5 py-2 text-left ring-1 hover:brightness-95', tone)}
              >
                <span className="text-lg leading-none font-bold tabular-nums">{n}</span>
                <span className="mt-1 text-[11px] leading-tight font-medium">{BUCKET_LABEL[bucket]}</span>
              </button>
            ))}
          </div>
          {counts.reading > 0 && (
            <p className="flex items-center gap-1.5 px-3 pb-1 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin" /> {t('documents.reading', { count: counts.reading })}
            </p>
          )}
          <SendWays />
        </PopoverContent>
      </Popover>
      <FilesDialog
        target={list}
        onOpenChange={(o) => !o && setList(null)}
        onViewTransaction={(id) => window.dispatchEvent(new CustomEvent(OPEN_TRANSACTION_EVENT, { detail: id }))}
      />
    </>
  )
}
