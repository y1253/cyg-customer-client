import { renameAccrualKind } from '@/api/bookkeeping/accruals'
import { useKindWrite } from './useKindWrite'

export const useRenameAccrualKind = () =>
  useKindWrite((auth, v: { id: number; name: string }) => renameAccrualKind(auth, v.id, v.name))
