import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { FeatureRequest, RequestFile } from '@/api/featureRequests'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { useOpenRequestFile } from '@/hooks/feature-requests/useOpenRequestFile'
import { useAddRequestFiles } from '@/hooks/feature-requests/useAddRequestFiles'
import { useDeleteRequestFile } from '@/hooks/feature-requests/useDeleteRequestFile'
import { acceptRequestFiles } from '@/lib/request-files'
import { cn } from '@/lib/utils'
import { ErrorText } from '@/components/common/ErrorText'
import { AddFilesButton } from './AddFilesButton'
import { RequestFileChip } from './RequestFileChip'
import { dropProps, useProblemText } from './request-files-drop'

/** 2026-12-13: their files on a request card — open, remove, add more. */
export function RequestCardFiles({ request: r }: { request: FeatureRequest }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const { token } = useAuth()
  const openFile = useOpenRequestFile()
  const problemText = useProblemText()
  const addFiles = useAddRequestFiles()
  const removeFile = useDeleteRequestFile()
  const [error, setError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<RequestFile | null>(null)

  const add = (picked: File[]) => {
    const res = acceptRequestFiles(picked, r.attachments.length)
    setError(problemText(res.problem))
    if (!res.files.length) return
    addFiles.mutate(
      { requestId: r.id, files: res.files },
      { onError: (e) => setError(e instanceof Error ? e.message : String(e)) },
    )
  }
  const open = (f: RequestFile) => {
    if (!token) return
    setError(null)
    openFile(f.id).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
  }

  return (
    <div {...dropProps(add)} className={cn('mt-3 flex flex-wrap items-center gap-1.5')}>
      {r.attachments.map((f) => (
        <RequestFileChip
          key={f.id}
          name={f.filename}
          mime={f.mimeType}
          size={f.sizeBytes}
          onOpen={() => open(f)}
          onRemove={() => setRemoving(f)}
        />
      ))}
      <AddFilesButton onPick={add} busy={addFiles.isPending} />
      {error && <ErrorText size="xs" className="w-full">{error}</ErrorText>}

      <Dialog open={removing !== null} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('requests.files.removeYes')}</DialogTitle>
            <DialogDescription>
              {removing && t('requests.files.removeConfirm', { name: removing.filename })}
            </DialogDescription>
          </DialogHeader>
          {removeFile.isError && <ErrorText>{removeFile.error.message}</ErrorText>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              variant="destructive"
              disabled={removeFile.isPending}
              onClick={() => removing && removeFile.mutate(removing.id, { onSuccess: () => setRemoving(null) })}
            >
              {removeFile.isPending && <Loader2 className="size-4 animate-spin" />}
              {t('requests.files.removeYes')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
