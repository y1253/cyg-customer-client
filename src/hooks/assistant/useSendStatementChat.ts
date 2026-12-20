import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sendStatementChat, STATEMENT_CHAT_KEY, type AssistantReply } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'
import { useAfterReply } from './useAfterReply'

export function useSendStatementChat(statementId: number) {
  const book = useBook()
  const queryClient = useQueryClient()
  const after = useAfterReply()
  return useMutation({
    mutationFn: (text: string) => sendStatementChat(book.auth, statementId, text),
    onSuccess: (r) => {
      queryClient.setQueryData(book.key([...STATEMENT_CHAT_KEY, statementId]), (old: unknown) => {
        const prev = old as { messages: AssistantReply['message'][] } | undefined
        return { conversationId: r.conversationId, messages: [...(prev?.messages ?? []), r.message, r.reply] }
      })
      after()
    },
  })
}
