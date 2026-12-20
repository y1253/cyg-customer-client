import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { acceptRequestFiles } from '@/lib/request-files'
import { ErrorText } from '@/components/common/ErrorText'
import { AddFilesButton } from './AddFilesButton'
import { RequestFileChip } from './RequestFileChip'
import { dropProps, useProblemText } from './request-files-drop'

/**
 * 2026-12-13: the files picked in "Describe it", sent with the request. The picker and a drop on
 * it go through `acceptRequestFiles`; so does a paste in the form (`ReportDialog`).
 */
export function NewRequestFiles({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
  const { t } = useTranslation('dashboard')
  const problemText = useProblemText()
  const [problem, setProblem] = useState<string | null>(null)
  const add = (picked: File[]) => {
    const r = acceptRequestFiles(picked, files.length)
    setProblem(problemText(r.problem))
    if (r.files.length) onChange([...files, ...r.files])
  }
  return (
    <div
      {...dropProps(add)}
      className="grid gap-1.5 rounded-lg border border-dashed px-3 py-2"
    >
      <div className="flex flex-wrap items-center gap-2">
        <AddFilesButton onPick={add} />
        <span className="text-xs text-muted-foreground">{t('requests.files.hint')}</span>
      </div>
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {files.map((f, i) => (
            <RequestFileChip
              key={`${f.name}-${i}`}
              name={f.name}
              mime={f.type}
              size={f.size}
              onRemove={() => {
                setProblem(null)
                onChange(files.filter((_, j) => j !== i))
              }}
            />
          ))}
        </div>
      )}
      {problem && <ErrorText size="xs">{problem}</ErrorText>}
    </div>
  )
}
