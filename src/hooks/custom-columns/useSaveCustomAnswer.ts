import { saveCustomAnswer } from '@/api/customColumns'
import { useWrite } from './useWrite'

export const useSaveCustomAnswer = () =>
  useWrite(
    (auth, v: { transactionId: number; columnId: number; value?: string | null; dropDownId?: number | null }) =>
      saveCustomAnswer(auth, v),
  )
