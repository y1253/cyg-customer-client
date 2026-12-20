import { useQuery } from '@tanstack/react-query'
import { CUSTOM_COLUMNS_KEY, fetchCustomColumns } from '@/api/customColumns'
import { useBook } from '@/hooks/useBook'

/** step8: this book's own ledger columns and every answer in them. */
export function useCustomColumns() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(CUSTOM_COLUMNS_KEY),
    queryFn: () => fetchCustomColumns(book.auth),
  })
}
