import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CONVERSATION_KEY, sendAssistantMessage, type AssistantReply } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'
import { useAfterReply } from './useAfterReply'

export function useSendAssistantMessage() {
  const book = useBook()
  const queryClient = useQueryClient()
  const after = useAfterReply()
  return useMutation({
    mutationFn: (body: { conversationId?: number; text: string; attachmentIds?: number[] }) =>
      sendAssistantMessage(book.auth, body),
    onSuccess: (r) => {
      queryClient.setQueryData(book.key([...CONVERSATION_KEY, r.conversationId]), (old: unknown) => [
        ...((old as AssistantReply['message'][] | undefined) ?? []),
        r.message,
        r.reply,
      ])
      after()
    },
  })
}
