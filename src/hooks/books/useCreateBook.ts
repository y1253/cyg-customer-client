import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createBook } from '@/api/books'
import { useAuth } from '@/context/AuthContext'
import { BOOKS_KEY } from './keys'

export function useCreateBook() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => createBook(token!, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: BOOKS_KEY }),
  })
}
