import { useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AssistantConversation } from '@/api/assistant'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAttachFiles } from '@/hooks/attachments/useAttachFiles'
import { useConversationMessages } from '@/hooks/assistant/useConversationMessages'
import { useConversations } from '@/hooks/assistant/useConversations'
import { useSendAssistantMessage } from '@/hooks/assistant/useSendAssistantMessage'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'
import { channelLabel, conversationLabel } from '@/lib/assistant'
import i18n, { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { ChatPanel } from './ChatPanel'
import { ErrorText } from '@/components/common/ErrorText'
import { ChannelIcon } from './ChannelIcon'
import { LearnedRules } from './LearnedRules'

const ago = (iso: string) => new Date(iso).toLocaleDateString(currentLocale(), { month: 'short', day: 'numeric' })

/** Why a thread can only be read here (it is answered somewhere else). */
function readOnlyReason(c: AssistantConversation | undefined): string | undefined {
  if (!c) return undefined
  if (c.channel !== 'BOT') return i18n.t(`assistant:panel.readOnly.${c.channel}`)
  if (c.attachmentId) return i18n.t('assistant:panel.readOnly.attachment')
  if (c.statementId) return i18n.t('assistant:panel.readOnly.statement')
  return undefined
}

/**
 * The AI assistant for this book (the general one, or one business's — `BookScopeProvider`):
 * ask about the books ("my transactions from March") or ask for a change ("move Costco to
 * Office supplies") and it does it. Every conversation of the book is listed, the ones the
 * customer had by text or WhatsApp too, plus what the AI learned about this book.
 */
export function AssistantPanel() {
  const { t } = useTranslation(['assistant', 'common'])
  const conversations = useConversations()
  const [selected, setSelected] = useState<number | null>(null)
  const messages = useConversationMessages(selected)
  const send = useSendAssistantMessage()
  const attachFiles = useAttachFiles()
  const invalidate = useInvalidateBookkeeping()
  const list = conversations.data ?? []
  const current = list.find((c) => c.id === selected)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label={t('panel.conversations')} className="flex flex-col gap-2">
          <Button variant="outline" className="justify-start gap-1.5" onClick={() => setSelected(null)}>
            <Plus className="size-4" /> {t('panel.newChat')}
          </Button>
          {conversations.isLoading ? (
            [0, 1, 2].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)
          ) : (
            <div className="flex max-h-[32rem] flex-col gap-1.5 overflow-y-auto">
              {list.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelected(c.id)}
                  aria-current={c.id === selected ? 'true' : undefined}
                  className={cn(
                    'flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm ring-1 transition-colors',
                    c.id === selected
                      ? 'bg-brand/10 ring-brand/30'
                      : 'bg-white ring-black/5 hover:bg-muted/50',
                  )}
                >
                  <ChannelIcon c={c} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-medium text-[#0B1C2C]">{conversationLabel(c)}</span>
                      <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{ago(c.lastMessageAt)}</span>
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {channelLabel(c.channel)}
                      {c.preview ? ` · ${c.preview}` : ''}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
          <ErrorText error={conversations.error} />
        </nav>

        <section className="flex min-h-[28rem] flex-col rounded-2xl bg-white p-4 ring-1 ring-black/5">
          <ChatPanel
            key={selected ?? 'new'}
            className="h-[32rem]"
            messages={selected === null ? [] : (messages.data ?? [])}
            loading={selected !== null && messages.isLoading}
            disabled={readOnlyReason(current)}
            allowFiles
            onSend={async (text, files) => {
              // Files go up first (into this book, like any upload); the message then carries
              // their ids and the AI answers once they are read.
              const added = files.length ? await attachFiles(files) : []
              if (added.length) void invalidate()
              const r = await send.mutateAsync({
                conversationId: selected ?? undefined,
                text,
                attachmentIds: added.map((a) => a.id),
              })
              setSelected(r.conversationId)
            }}
            empty={
              <>
                <Sparkles className="mx-auto mb-2 size-6 text-brand" />
                {t('panel.empty')}
              </>
            }
          />
        </section>
      </div>

      <LearnedRules />
    </div>
  )
}
