import { deleteCustomColumn } from '@/api/customColumns'
import { useWrite } from './useWrite'

export const useDeleteCustomColumn = () => useWrite((auth, id: number) => deleteCustomColumn(auth, id))
