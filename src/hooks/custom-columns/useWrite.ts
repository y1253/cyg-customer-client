import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CUSTOM_COLUMNS_KEY, type CustomColumnsData } from '@/api/customColumns'
import { useBook } from '@/hooks/useBook'

/** Every write answers the whole view: put it straight into the cache. */
export function useWrite<V>(fn: (auth: ReturnType<typeof useBook>['auth'], v: V) => Promise<CustomColumnsData>) {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (v: V) => fn(book.auth, v),
    onSuccess: (data) => queryClient.setQueryData(book.key(CUSTOM_COLUMNS_KEY), data),
  })
}
