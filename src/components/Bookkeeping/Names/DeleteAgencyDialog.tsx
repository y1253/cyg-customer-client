import { useTranslation } from 'react-i18next'
import { type TaxAgency } from '@/api/bookkeeping/tax'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDeleteAgency } from '@/hooks/useDeleteAgency'

interface DeleteAgencyDialogProps {
  agency: TaxAgency | null
  onClose: () => void
  remove: ReturnType<typeof useDeleteAgency>
}

/** Asks before a split rule is deleted. */
export function DeleteAgencyDialog({ agency, onClose, remove }: DeleteAgencyDialogProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <Dialog open={!!agency} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('deleteRule.title', { name: agency?.name })}</DialogTitle>
          <DialogDescription>{t('deleteRule.text')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => agency && remove.mutate(agency.id, { onSuccess: () => onClose() })}
          >
            {remove.isPending ? t('deleteRule.deleting') : t('deleteRule.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
