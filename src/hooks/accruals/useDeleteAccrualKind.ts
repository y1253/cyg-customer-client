import { deleteAccrualKind } from '@/api/bookkeeping/accruals'
import { useKindWrite } from './useKindWrite'

export const useDeleteAccrualKind = () => useKindWrite((auth, id: number) => deleteAccrualKind(auth, id))
