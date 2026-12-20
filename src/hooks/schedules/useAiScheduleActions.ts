import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  AI_SCHEDULES_KEY,
  deleteAiSchedule,
  sendAiScheduleNow,
  updateAiSchedule,
  type AiSchedule,
  type AiScheduleChange,
} from '@/api/schedules'
import { useBook } from '@/hooks/useBook'

export function useAiScheduleActions() {
  const book = useBook()
  const queryClient = useQueryClient()
  const key = book.key(AI_SCHEDULES_KEY)
  const put = (s: AiSchedule) =>
    queryClient.setQueryData<AiSchedule[]>(key, (old) => (old ?? []).map((x) => (x.id === s.id ? s : x)))
  const update = useMutation({
    mutationFn: ({ id, change }: { id: number; change: AiScheduleChange }) => updateAiSchedule(book.auth, id, change),
    onSuccess: put,
  })
  const sendNow = useMutation({
    mutationFn: (id: number) => sendAiScheduleNow(book.auth, id),
    onSuccess: put,
  })
  const remove = useMutation({
    mutationFn: (id: number) => deleteAiSchedule(book.auth, id),
    onSuccess: (_, id) => queryClient.setQueryData<AiSchedule[]>(key, (old) => (old ?? []).filter((x) => x.id !== id)),
  })
  return { update, sendNow, remove }
}
