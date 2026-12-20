import { Dialog, DialogContent } from '@/components/ui/dialog'
import { PhoneForm } from './PhoneForm'

/**
 * 2026-12-11: "What number should we call?" — before live assistance or a screen recording
 * by phone, when the account has no phone yet (or they change it). Saved on the account
 * (`PATCH me`), so the next time we just call. 2026-12-13: `title` = another question (a
 * request's updates by text ask "What number should we text?").
 */
export function PhoneNumberDialog({
  open,
  onOpenChange,
  onSaved,
  title,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
  title?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-live-ignore className="sm:max-w-sm">
        {open && <PhoneForm onSaved={onSaved} onCancel={() => onOpenChange(false)} title={title} />}
      </DialogContent>
    </Dialog>
  )
}
