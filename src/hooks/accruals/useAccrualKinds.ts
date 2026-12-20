import { useQuery } from '@tanstack/react-query'
import { ACCRUAL_KINDS_KEY, fetchAccrualKinds } from '@/api/bookkeeping/accruals'
import { useBook } from '@/hooks/useBook'

/** step8 (2026-12-18): the book's own accrual types ("Credit memo"). */
export function useAccrualKinds() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(ACCRUAL_KINDS_KEY),
    queryFn: () => fetchAccrualKinds(book.auth),
  })
}
