import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ASSISTANT_RULES_KEY, deleteAssistantRule } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

export function useDeleteAssistantRule() {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteAssistantRule(book.auth, id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ASSISTANT_RULES_KEY }),
  })
}
