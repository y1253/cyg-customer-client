import { saveCustomColumn, type CustomColumnInput } from '@/api/customColumns'
import { useWrite } from './useWrite'

export const useSaveCustomColumn = () =>
  useWrite((auth, v: CustomColumnInput & { id?: number }) => saveCustomColumn(auth, v))
