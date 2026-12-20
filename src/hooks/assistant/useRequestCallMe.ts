import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestCallMe } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

type CallMeTarget = Parameters<typeof requestCallMe>[1]

/**
 * Ask the AI to call the customer now — about a statement, a file, or (`{}`, the chat bubble)
 * in general. A statement / file call refreshes that chat afterwards.
 */
export function useRequestCallMe(target: CallMeTarget) {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => requestCallMe(book.auth, target),
    onSettled: () => {
      if ('statementId' in target) return queryClient.invalidateQueries({ queryKey: ['statement-chat'] })
      if ('attachmentId' in target) return queryClient.invalidateQueries({ queryKey: ['attachment-chat'] })
    },
  })
}
