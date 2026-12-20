import { type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { type RequestFileProblem } from '@/lib/request-files'

/** The sentence for what was refused. */
export function useProblemText() {
  const { t } = useTranslation('dashboard')
  return (p: RequestFileProblem | null): string | null =>
    !p
      ? null
      : p.kind === 'tooMany'
        ? t('requests.files.tooMany', { max: p.max })
        : t(`requests.files.${p.kind}`, { name: p.name })
}

/** Files dropped onto an element, ready for `acceptRequestFiles`. */
export function dropProps(onFiles: (files: File[]) => void) {
  return {
    onDragOver: (e: DragEvent) => {
      if (e.dataTransfer.types.includes('Files')) e.preventDefault()
    },
    onDrop: (e: DragEvent) => {
      if (!e.dataTransfer.files.length) return
      e.preventDefault()
      onFiles(Array.from(e.dataTransfer.files))
    },
  }
}
