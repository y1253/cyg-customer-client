import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createNameFolder,
  deleteNameFolder,
  NAME_FOLDERS_KEY,
  renameNameFolder,
  type NameFolder,
} from '@/api/attachments'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Create / rename / delete a subfolder — each answers the whole list, written straight in. */
export function useNameFolderActions() {
  const book = useBook()
  const qc = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  const set = (list: NameFolder[]) => qc.setQueryData(book.key(NAME_FOLDERS_KEY), list)
  const create = useMutation({
    mutationFn: (body: { name: string | null; parentId: number | null; title: string }) =>
      createNameFolder(book.auth, body),
    onSuccess: set,
  })
  const rename = useMutation({
    mutationFn: ({ id, title }: { id: number; title: string }) => renameNameFolder(book.auth, id, title),
    onSuccess: set,
  })
  const remove = useMutation({
    mutationFn: (id: number) => deleteNameFolder(book.auth, id),
    onSuccess: set,
    // Its files moved up a level.
    onSettled: invalidate,
  })
  return { create, rename, remove }
}
