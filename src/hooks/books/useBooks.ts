import { useQuery } from '@tanstack/react-query'
import { fetchBooks } from '@/api/books'
import { useAuth } from '@/context/AuthContext'
import { BOOKS_KEY } from './keys'

/** step12c: the customer's bookkeeping companies (the Bookkeeping switcher). */
export function useBooks() {
  const { token } = useAuth()
  return useQuery({
    queryKey: BOOKS_KEY,
    queryFn: () => fetchBooks(token!),
    enabled: !!token,
  })
}
