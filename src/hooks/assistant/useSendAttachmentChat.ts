import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ATTACHMENT_CHAT_KEY, sendAttachmentChat, type AssistantReply } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'
import { useAfterReply } from './useAfterReply'

export function useSendAttachmentChat(attachmentId: number) {
  const book = useBook()
  const queryClient = useQueryClient()
  const after = useAfterReply()
  return useMutation({
    mutationFn: (text: string) => sendAttachmentChat(book.auth, attachmentId, text),
    onSuccess: (r) => {
      queryClient.setQueryData(book.key([...ATTACHMENT_CHAT_KEY, attachmentId]), (old: unknown) => {
        const prev = old as { messages: AssistantReply['message'][] } | undefined
        return { conversationId: r.conversationId, messages: [...(prev?.messages ?? []), r.message, r.reply] }
      })
      after()
    },
  })
}
