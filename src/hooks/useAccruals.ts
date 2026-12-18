import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ACCRUAL_KINDS_KEY,
  createAccrual,
  createAccrualKind,
  deleteAccrual,
  deleteAccrualKind,
  editAccrual,
  fetchAccrualKinds,
  renameAccrualKind,
  type AccrualInput,
} from '@/api/bookkeeping'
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

/** step8 (2026-12-18): the book's own accrual types ("Credit memo"). */
export function useAccrualKinds() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(ACCRUAL_KINDS_KEY),
    queryFn: () => fetchAccrualKinds(book.auth),
  })
}

/** A kind's name shows on its rows, so a change refreshes the ledger too. */
function useKindWrite<V, R>(fn: (auth: ReturnType<typeof useBook>['auth'], v: V) => Promise<R>) {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (v: V) => fn(book.auth, v),
    onSettled: () => Promise.all([queryClient.invalidateQueries({ queryKey: ACCRUAL_KINDS_KEY }), invalidate()]),
  })
}

export const useCreateAccrualKind = () =>
  useKindWrite((auth, v: { name: string; incoming: boolean; posts: boolean }) => createAccrualKind(auth, v))
export const useRenameAccrualKind = () =>
  useKindWrite((auth, v: { id: number; name: string }) => renameAccrualKind(auth, v.id, v.name))
export const useDeleteAccrualKind = () => useKindWrite((auth, id: number) => deleteAccrualKind(auth, id))
