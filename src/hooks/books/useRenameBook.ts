import { useMutation, useQueryClient } from '@tanstack/react-query'
import { renameBook } from '@/api/books'
import { useAuth } from '@/context/AuthContext'
import { BOOKS_KEY } from './keys'

export function useRenameBook() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => renameBook(token!, id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: BOOKS_KEY }),
  })
}
