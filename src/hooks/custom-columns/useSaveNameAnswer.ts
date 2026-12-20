import { saveNameAnswer, type NameAnswerTarget } from '@/api/customColumns'
import { useWrite } from './useWrite'

/** step9 (2026-11-19): a name's / sub-name's default answer — the view comes back with its rows filled. */
export const useSaveNameAnswer = () =>
  useWrite(
    (auth, v: NameAnswerTarget & { columnId: number; value?: string | null; dropDownId?: number | null }) =>
      saveNameAnswer(auth, v),
  )
