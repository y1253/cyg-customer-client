import { createAccrualKind } from '@/api/bookkeeping/accruals'
import { useKindWrite } from './useKindWrite'

export const useCreateAccrualKind = () =>
  useKindWrite((auth, v: { name: string; incoming: boolean; posts: boolean }) => createAccrualKind(auth, v))
