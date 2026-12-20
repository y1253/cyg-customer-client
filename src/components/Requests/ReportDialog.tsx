import type { FeatureType } from '@/api/featureRequests'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { ReportForm } from './ReportForm'

/**
 * 2026-12-09: report a bug or suggest a feature — from the bug button or Building together.
 * Two ways: DESCRIBE it (a typed request), or RECORD the screen — this tab, the mouse and
 * their voice, no AI (`useLive().startRecording`); the request is filed when it stops.
 * 2026-12-11: the voice can come from a phone call instead ("Recording started" on the phone).
 * 2026-12-13: a described request can carry files (documents, pictures …), sent with it.
 */
export function ReportDialog({
  open,
  onOpenChange,
  type,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Preset from the menu; the customer can switch it. */
  type: FeatureType
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && <ReportForm initialType={type} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}
