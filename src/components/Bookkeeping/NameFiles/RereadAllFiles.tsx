import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2, RotateCw } from 'lucide-react'
import { rereadableFile, type Attachment } from '@/api/attachments'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAttachmentActions } from '@/hooks/attachments/useAttachmentActions'

/**
 * 2026-11-11 (user's request): every file of the list we could not read or link, read again
 * at once — on the error list (the paperclip's red total) and in Unsorted. Hidden when none.
 */
export function RereadAllFiles({ files }: { files: Attachment[] }) {
  const { t } = useTranslation(['ledger', 'common'])
  const { retryAll } = useAttachmentActions()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const ids = files.filter(rereadableFile).map((a) => a.id)
  if (!ids.length && !note) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ids.length > 0 && (
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
          disabled={retryAll.isPending}
          onClick={() => setOpen(true)}
        >
          {retryAll.isPending ? <Loader2 className="size-4 animate-spin" /> : <RotateCw className="size-4" />}
          {t('reread.button', { count: ids.length })}
        </Button>
      )}
      {note && <span className="text-xs text-muted-foreground">{note}</span>}
      {retryAll.error && <span className="text-xs text-destructive">{retryAll.error.message}</span>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('reread.title', { count: ids.length })}</DialogTitle>
            <DialogDescription>{t('reread.description')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>{t('common:actions.cancel')}</DialogClose>
            <Button
              disabled={retryAll.isPending}
              onClick={() =>
                retryAll.mutate(ids, {
                  onSuccess: ({ queued }) => {
                    setOpen(false)
                    setNote(
                      queued ? t('reread.queued', { count: queued }) : t('reread.nothing'),
                    )
                  },
                })
              }
            >
              {retryAll.isPending ? t('reread.starting') : t('reread.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
