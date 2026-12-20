import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Contact } from '@/api/contacts'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDeleteContact } from '@/hooks/contacts/useDeleteContact'
import { ErrorText } from '@/components/common/ErrorText'

export function RemoveContactDialog({ contact, onClose }: { contact: Contact | null; onClose: () => void }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const remove = useDeleteContact()
  return (
    <Dialog open={!!contact} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('contacts.removeTitle', { name: contact?.name ?? '' })}</DialogTitle>
          <DialogDescription>{t('contacts.removeDescription')}</DialogDescription>
        </DialogHeader>
        <ErrorText error={remove.error} />
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => contact && remove.mutate(contact.id, { onSuccess: onClose })}
          >
            {remove.isPending && <Loader2 className="size-4 animate-spin" />}
            {t('common:actions.remove')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
