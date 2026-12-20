import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type FeatureRequest } from '@/api/featureRequests'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDeleteFeatureRequest } from '@/hooks/feature-requests/useDeleteFeatureRequest'
import { ErrorText } from '@/components/common/ErrorText'

/** "Delete this request?" — the whole request when only they asked, else only them from it. */
export function DeleteRequestDialog({
  request: r,
  open,
  onOpenChange,
}: {
  request: FeatureRequest
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation(['dashboard', 'common'])
  const remove = useDeleteFeatureRequest()
  const others = r.people - 1
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('requests.delete.title')}</DialogTitle>
          <DialogDescription>
            {others > 0 ? t('requests.delete.shared', { count: others }) : t('requests.delete.only')}
          </DialogDescription>
        </DialogHeader>
        {remove.isError && <ErrorText>{remove.error.message}</ErrorText>}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => remove.mutate(r.id, { onSuccess: () => onOpenChange(false) })}
          >
            {remove.isPending && <Loader2 className="size-4 animate-spin" />}
            {others > 0 ? t('requests.delete.leave') : t('common:actions.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
