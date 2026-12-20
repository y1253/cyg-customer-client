import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { NAMES_KEY } from '@/api/bookkeeping/book'
import { mergeNames, type MergeEnd, type NamesData, type NamesPage, type SubName } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'
import { SUB_NAMES_KEY } from '@/hooks/splits/keys'

/**
 * step8: merge one payee name into another — every row moves, so the whole page refetches.
 * step9 (2026-11-18, part 2): a dragged sub-name leaves the list at once (its descriptions
 * move onto the sub-name it was dropped on) — put back if the merge fails.
 */
export function useMergeNames() {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  const subsKey = book.key(SUB_NAMES_KEY)
  const namesKey = book.key(NAMES_KEY)
  return useMutation({
    mutationFn: (ends: { from: MergeEnd; into: MergeEnd }) => mergeNames(book.auth, ends),
    onMutate: async ({ from, into }) => {
      const fromId = from.subId
      if (!fromId) return undefined
      await Promise.all([
        queryClient.cancelQueries({ queryKey: subsKey, exact: true }),
        queryClient.cancelQueries({ queryKey: namesKey, exact: true }),
      ])
      // step11 (2026-11-23): the Names tab's server pages — the dragged sub-name leaves them too.
      const pagesKey = [...NAMES_KEY, 'page']
      await queryClient.cancelQueries({ queryKey: pagesKey })
      const pages = queryClient.getQueriesData<InfiniteData<NamesPage>>({ queryKey: pagesKey })
      queryClient.setQueriesData<InfiniteData<NamesPage>>({ queryKey: pagesKey }, (old) =>
        old && {
          ...old,
          pages: old.pages.map((p) => ({ ...p, subNames: p.subNames.filter((s) => s.id !== fromId) })),
        },
      )
      const subs = queryClient.getQueryData<SubName[]>(subsKey)
      const names = queryClient.getQueryData<NamesData>(namesKey)
      if (subs) queryClient.setQueryData<SubName[]>(subsKey, subs.filter((s) => s.id !== fromId))
      if (names?.subDescriptions?.[fromId] || names?.subContains?.[fromId]) {
        const move = <T,>(all: Record<number, T[]> | undefined) => {
          if (!all?.[fromId]) return all
          const { [fromId]: moved, ...rest } = all
          if (into.subId) rest[into.subId] = [...(rest[into.subId] ?? []), ...moved]
          return rest
        }
        queryClient.setQueryData<NamesData>(namesKey, {
          ...names,
          subDescriptions: move(names.subDescriptions),
          subContains: move(names.subContains),
        })
      }
      return { subs, names, pages }
    },
    onError: (_error, _ends, before) => {
      if (before?.subs) queryClient.setQueryData(subsKey, before.subs)
      if (before?.names) queryClient.setQueryData(namesKey, before.names)
      for (const [key, data] of before?.pages ?? []) queryClient.setQueryData(key, data)
    },
    onSuccess: (data) => queryClient.setQueryData(namesKey, data),
    onSettled: invalidate,
  })
}
