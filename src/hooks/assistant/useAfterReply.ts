import { useRefreshEverything } from '@/hooks/useRefreshEverything'

/**
 * After EVERY answer the page refetches what is on screen (step12h: it used to refetch only
 * some book data, and only when an action was reported, so contacts, books, categories, the
 * profile… stayed stale until a reload).
 */
export function useAfterReply() {
  const refresh = useRefreshEverything()
  return () => void refresh()
}
