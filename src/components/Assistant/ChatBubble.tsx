import { AlertTriangle, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AssistantMessage } from '@/api/assistant'
import { channelLabel, isFileLabel } from '@/lib/assistant'
import { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { MessageBubble } from '@/components/common/MessageBubble'
import { MessageFiles } from './MessageFiles'
import { MessageText } from './MessageText'

const when = (iso: string) =>
  new Date(iso).toLocaleString(currentLocale(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/** One message: the customer on the right (teal), the AI on the left, with what it did. */
export function ChatBubble({ m }: { m: AssistantMessage }) {
  const { t } = useTranslation(['assistant', 'common'])
  const own = m.role === 'USER'
  const files = m.files ?? []
  const text = files.length && isFileLabel(m.text) ? null : m.text
  return (
    <MessageBubble own={own} className={cn('max-w-[85%]', m.id < 0 && 'opacity-70')}>
      {!own && (
        <p className="mb-0.5 flex items-center gap-1 text-xs font-semibold text-[#1f8f86]">
          <Sparkles className="size-3" /> {t('chat.aiAssistant')}
        </p>
      )}
      {text && <MessageText text={text} own={own} />}
      {files.length > 0 && <MessageFiles files={files} own={own} />}
      {m.warning && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900 ring-1 ring-amber-600/20">
          <AlertTriangle className="mt-px size-3.5 shrink-0" />
          <span>{m.warning}</span>
        </p>
      )}
      {!!m.actions?.length && (
        <div className="mt-2 border-t pt-1.5 text-xs">
          <p className="font-medium text-muted-foreground">{t('chat.aiDid')}</p>
          <ul className="mt-0.5 flex flex-col gap-0.5">
            {m.actions.map((a, i) => (
              <li key={i} className={a.ok ? 'text-[#0B1C2C]/80' : 'text-red-600'}>
                {a.ok ? '✓' : '✗'} {a.summary}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p
        className={cn(
          'mt-1 flex justify-end gap-1.5 text-[10px]',
          own ? 'text-white/75' : 'text-muted-foreground',
        )}
      >
        <span className="rounded bg-black/5 px-1">{channelLabel(m.channel)}</span>
        {when(m.createdAt)}
      </p>
    </MessageBubble>
  )
}
