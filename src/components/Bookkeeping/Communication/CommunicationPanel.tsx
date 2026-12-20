import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type CommChannel } from '@/api/communications'
import { Skeleton } from '@/components/ui/skeleton'
import { useCommChannels } from '@/hooks/communications/useCommChannels'
import { cn } from '@/lib/utils'
import { ErrorText } from '@/components/common/ErrorText'
import { ChannelRow } from './ChannelRow'
import { Thread } from './Thread'

/**
 * Everything the customer exchanged with us (step12), one chat per channel — WhatsApp,
 * text, email, the website chat — opened like a phone conversation, and a chat of what
 * they uploaded on the site, each file with the time it came in and where it stands.
 * Read-only: texts and emails are answered on the phone / by email, the website chat on
 * the Assistant tab.
 */
export function CommunicationPanel({ onOpenAssistant }: { onOpenAssistant?: () => void }) {
  const { t } = useTranslation(['books', 'common'])
  const channels = useCommChannels()
  const [picked, setOpen] = useState<CommChannel | null>(null)
  // On a wide screen the newest chat is open from the start; a phone starts on the list.
  const [wide] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  // The channels that have something, newest first; the empty ones after, in fixed order.
  const list = [...(channels.data ?? [])].sort(
    (a, b) => (b.lastAt ?? '').localeCompare(a.lastAt ?? ''),
  )
  const open = picked ?? (wide && list[0]?.lastAt ? list[0].channel : null)

  return (
    <div className="grid overflow-hidden rounded-2xl bg-white ring-1 ring-black/5 md:grid-cols-[18rem_1fr]">
      <aside className={cn('border-b md:border-r md:border-b-0', open && 'hidden md:block')}>
        {channels.isLoading ? (
          <div className="flex flex-col gap-2 p-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : (
          <ul className="flex flex-col p-2">
            {list.map((c) => (
              <ChannelRow key={c.channel} c={c} active={open === c.channel} onClick={() => setOpen(c.channel)} />
            ))}
          </ul>
        )}
        <ErrorText error={channels.error} className="px-4 pb-3" />
      </aside>
      <section className={cn('min-w-0', !open && 'hidden md:block')}>
        {open ? (
          <Thread
            key={open}
            channel={open}
            onBack={() => setOpen(null)}
            onOpenAssistant={open === 'BOT' ? onOpenAssistant : undefined}
          />
        ) : (
          <div className="flex h-full min-h-60 items-center justify-center p-8 text-center text-sm text-muted-foreground">
            {t('comm.pick')}
          </div>
        )}
      </section>
    </div>
  )
}
