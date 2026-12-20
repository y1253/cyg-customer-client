import { useTranslation } from 'react-i18next'
import { type CommItem } from '@/api/communications'
import { cn } from '@/lib/utils'
import { MessageBubble } from '@/components/common/MessageBubble'
import { CallBubble } from './CallBubble'
import { FileChip } from './FileChip'
import { fmtTime } from './channels'

export function Bubble({ m, onError }: { m: CommItem; onError: (msg: string) => void }) {
  const { t } = useTranslation(['books', 'common'])
  if (m.kind === 'call' && m.call) return <CallBubble call={m.call} at={m.at} />
  const own = m.side === 'customer'
  return (
    <MessageBubble
      own={own}
      who={own ? undefined : 'CYG Finance'}
      time={fmtTime(m.at)}
      className="max-w-[85%] sm:max-w-[70%]"
    >
      {m.kind === 'upload' && (
        <p className={cn('mb-1 text-xs', own ? 'text-white/85' : 'text-muted-foreground')}>
          {m.files[0]?.type === 'statement' ? t('comm.uploadedStatement') : t('comm.sentFile')}
        </p>
      )}
      {m.files.length > 0 && (
        <div className="mb-1 flex flex-col gap-1">
          {m.files.map((f) => (
            <FileChip key={`${f.type}:${f.id}`} f={f} own={own} onError={onError} />
          ))}
        </div>
      )}
      {m.text && <p className="break-words whitespace-pre-wrap">{m.text}</p>}
      {m.warning && <p className="mt-1 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800">{m.warning}</p>}
    </MessageBubble>
  )
}
