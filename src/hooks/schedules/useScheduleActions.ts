import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  SCHEDULES_KEY,
  sendScheduleNow,
  updateSchedule,
  type Schedule,
  type ScheduleChange,
  type ScheduleType,
} from '@/api/schedules'
import { useBook } from '@/hooks/useBook'

/** Saves a change (or sends now) and puts the server's answer straight into the list. */
export function useScheduleActions() {
  const book = useBook()
  const queryClient = useQueryClient()
  const put = (s: Schedule) =>
    queryClient.setQueryData<Schedule[]>(book.key(SCHEDULES_KEY), (old) =>
      (old ?? []).map((x) => (x.type === s.type ? s : x)),
    )
  const update = useMutation({
    mutationFn: ({ type, change }: { type: ScheduleType; change: ScheduleChange }) =>
      updateSchedule(book.auth, type, change),
    onSuccess: put,
  })
  const sendNow = useMutation({
    mutationFn: (type: ScheduleType) => sendScheduleNow(book.auth, type),
    onSuccess: put,
  })
  return { update, sendNow }
}
