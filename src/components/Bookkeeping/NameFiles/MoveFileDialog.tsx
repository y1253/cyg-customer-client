import type { Attachment } from '@/api/attachments'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useClosingValue } from '@/hooks/useClosingValue'
import { MoveFileBody } from './MoveFileBody'

/**
 * step2 (2026-11-11): move a file to another name (typing a new name makes it) and/or into
 * one of that name's subfolders. The file is still matched to its transaction as before —
 * this only says where it is filed.
 */
export function MoveFileDialog({
  attachment,
  onOpenChange,
}: {
  attachment: Attachment | null
  onOpenChange: (open: boolean) => void
}) {
  const shown = useClosingValue(attachment)
  return (
    <Dialog open={!!attachment} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {shown && <MoveFileBody key={shown.id} a={shown} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}
