import { useTranslation } from 'react-i18next'
import { type CommCall } from '@/api/communications'
import { Skeleton } from '@/components/ui/skeleton'
import { useCallTranscript } from '@/hooks/useCallTranscript'
import { cn } from '@/lib/utils'
import { ErrorText } from '@/components/common/ErrorText'
import { fmtClock } from './channels'

/** step12g: what was said on a call — the person on the left, the AI on the right. */
export function CallTranscript({ call }: { call: CommCall }) {
  const { t } = useTranslation(['books', 'common'])
  const q = useCallTranscript(call.id, true)
  const them = call.purpose === 'THIRD_PARTY' ? (call.contactName ?? call.withName ?? t('comm.them')) : t('comm.youCap')
  if (q.isLoading) return <Skeleton className="h-16 w-full" />
  if (q.error) return <ErrorText size="xs">{q.error.message}</ErrorText>
  const lines = q.data ?? []
  if (!lines.length) return <p className="text-xs text-muted-foreground">{t('comm.noTranscript')}</p>
  return (
    <div className="flex max-h-80 flex-col gap-1.5 overflow-y-auto pr-1">
      {lines.map((l) => {
        const ai = l.role !== 'USER'
        return (
          <div key={l.id} className={cn('flex flex-col', ai ? 'items-end' : 'items-start')}>
            <div
              className={cn(
                'max-w-[90%] rounded-2xl px-3 py-1.5 text-[13px] break-words whitespace-pre-wrap',
                ai ? 'rounded-br-md bg-[#3BBFB4]/15 text-[#0B1C2C]' : 'rounded-bl-md bg-muted',
              )}
            >
              {l.text}
            </div>
            <span className="mt-0.5 text-[10px] text-muted-foreground">
              {ai ? t('comm.ai') : them} · {fmtClock(l.at)}
            </span>
          </div>
        )
      })}
    </div>
  )
}
