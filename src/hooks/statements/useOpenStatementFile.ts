import { openOriginal } from '@/api/bookkeeping/statements'
import { useBook } from '@/hooks/useBook'

/** Opens a statement's original file in a new tab — call it inside the click (popup blockers). */
export function useOpenStatementFile() {
  const { auth } = useBook()
  return (statementId: number) => openOriginal(auth, statementId)
}
