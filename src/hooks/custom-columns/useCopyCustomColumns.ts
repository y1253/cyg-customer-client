import { copyCustomColumns } from '@/api/customColumns'
import { useWrite } from './useWrite'

export const useCopyCustomColumns = () => useWrite((auth, fromBookId: number) => copyCustomColumns(auth, fromBookId))
