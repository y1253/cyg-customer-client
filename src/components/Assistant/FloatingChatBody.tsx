import { useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useAttachFiles } from '@/hooks/attachments/useAttachFiles'
import { useConversationMessages } from '@/hooks/assistant/useConversationMessages'
import { useConversations } from '@/hooks/assistant/useConversations'
import { useSendAssistantMessage } from '@/hooks/assistant/useSendAssistantMessage'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'
import { ChatPanel } from './ChatPanel'
import type { Draft } from './floating-chat-draft'

/** The chat inside the sheet: the book's newest website conversation, or a new one. */
export function FloatingChatBody({ draft }: { draft: Draft }) {
  const { t } = useTranslation(['assistant', 'common'])
  const conversations = useConversations()
  // undefined = not chosen yet (the newest website chat is picked once the list loads).
  const [chosen, setChosen] = useState<number | null | undefined>(undefined)
  const newest =
    (conversations.data ?? []).find(
      (c) => c.channel === 'BOT' && !c.attachmentId && !c.statementId,
    )?.id ?? null
  const selected = chosen === undefined ? (conversations.isLoading ? null : newest) : chosen
  const messages = useConversationMessages(selected)
  const send = useSendAssistantMessage()
  const attachFiles = useAttachFiles()
  const invalidate = useInvalidateBookkeeping()

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {selected === null ? t('floating.newConversation') : t('floating.latestConversation')}
        </p>
        <Button variant="outline" size="sm" className="gap-1" onClick={() => setChosen(null)}>
          <Plus className="size-3.5" /> {t('panel.newChat')}
        </Button>
      </div>
      <ChatPanel
        key={`${selected ?? 'new'}:${draft.n}`}
        className="min-h-0 flex-1"
        initialDraft={draft.text}
        autoDictate={draft.dictate}
        messages={selected === null ? [] : (messages.data ?? [])}
        loading={conversations.isLoading || (selected !== null && messages.isLoading)}
        allowFiles
        onSend={async (text, files) => {
          const added = files.length ? await attachFiles(files) : []
          if (added.length) void invalidate()
          const r = await send.mutateAsync({
            conversationId: selected ?? undefined,
            text,
            attachmentIds: added.map((a) => a.id),
          })
          setChosen(r.conversationId)
        }}
        empty={
          <>
            <Sparkles className="mx-auto mb-2 size-6 text-brand" />
            {t('floating.empty')}
          </>
        }
      />
    </div>
  )
}
