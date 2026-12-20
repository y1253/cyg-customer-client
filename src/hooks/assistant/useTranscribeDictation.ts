import { transcribeDictation } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** Turns a dictated recording into text, in the open book. */
export function useTranscribeDictation() {
  const { auth } = useBook()
  return (recording: Blob, filename: string) => transcribeDictation(auth, recording, filename)
}
