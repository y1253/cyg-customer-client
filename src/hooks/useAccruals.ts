import { useMutation } from '@tanstack/react-query'
import { createAccrual, deleteAccrual, editAccrual, type AccrualInput } from '@/api/bookkeeping'
import { useBook } from './useBook'
import { useInvalidateBookkeeping } from './useInvalidateBookkeeping'

/** step8 (2026-12-17): an invoice / estimate / bill / purchase order added by hand. */
export function useCreateAccrual() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: AccrualInput) => createAccrual(book.auth, values),
    onSettled: invalidate,
  })
}

export function useEditAccrual() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: Partial<Omit<AccrualInput, 'type'>> }) =>
      editAccrual(book.auth, id, values),
    onSettled: invalidate,
  })
}

export function useDeleteAccrual() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (id: number) => deleteAccrual(book.auth, id),
    onSettled: invalidate,
  })
}
