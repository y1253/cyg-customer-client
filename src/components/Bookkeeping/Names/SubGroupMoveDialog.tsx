import { useTranslation } from 'react-i18next'
import { type SubName } from '@/api/bookkeeping/names'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useSetSubNameSettings } from '@/hooks/splits/useSetSubNameSettings'

interface SubGroupMoveDialogProps {
  move: { sub: SubName; key: string } | null
  onClose: () => void
  groupLabel: (key: string) => string
  setSubSettings: ReturnType<typeof useSetSubNameSettings>
}

/** Asks before a sub-name dropped on a group section joins that group. */
export function SubGroupMoveDialog({ move, onClose, groupLabel, setSubSettings }: SubGroupMoveDialogProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <Dialog open={!!move} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t('subGroupMove.title', {
              sub: move?.sub.name,
              group: move ? groupLabel(move.key) : '',
            })}
          </DialogTitle>
          <DialogDescription>{t('subGroupMove.text', { parent: move?.sub.parent })}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
          <Button
            disabled={setSubSettings.isPending}
            onClick={() =>
              move &&
              setSubSettings.mutate(
                { id: move.sub.id, group: move.key },
                { onSettled: () => onClose() },
              )
            }
          >
            {setSubSettings.isPending ? t('common:actions.saving') : t('subGroupMove.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
