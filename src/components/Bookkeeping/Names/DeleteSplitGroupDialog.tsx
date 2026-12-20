import { useTranslation } from 'react-i18next'
import { type SplitGroup } from '@/api/bookkeeping/tax'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDeleteSplitGroup } from '@/hooks/split-groups/useDeleteSplitGroup'
import { ErrorText } from '@/components/common/ErrorText'

interface DeleteSplitGroupDialogProps {
  group: SplitGroup | null
  onClose: () => void
  remove: ReturnType<typeof useDeleteSplitGroup>
}

/** Asks before a split group is deleted (its rules become individual). */
export function DeleteSplitGroupDialog({ group, onClose, remove }: DeleteSplitGroupDialogProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <Dialog open={!!group} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('splitGroup.confirmTitle', { name: group?.name })}</DialogTitle>
          <DialogDescription>{t('splitGroup.confirmText')}</DialogDescription>
        </DialogHeader>
        <ErrorText error={remove.error} />
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() =>
              group &&
              remove.mutate(group.id, { onSuccess: () => onClose() })
            }
          >
            {remove.isPending ? t('splitGroup.deleting') : t('splitGroup.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
