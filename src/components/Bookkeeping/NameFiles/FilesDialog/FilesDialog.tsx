import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useClosingValue } from '@/hooks/useClosingValue'
import { FilesBody } from './FilesBody'
import type { FilesTarget } from './types'

/**
 * step2 (2026-11-11): the files window of the Names tab and of the paperclip button — a
 * name's folder (subfolders, files newest first, the three lists, add files here), a bank
 * account's statements (click one for its transactions), or one list across the whole book.
 */
export function FilesDialog({
  target,
  onOpenChange,
  onViewTransaction,
  onOpenStatement,
}: {
  target: FilesTarget | null
  onOpenChange: (open: boolean) => void
  onViewTransaction?: (transactionId: number) => void
  onOpenStatement?: (statementId: number) => void
}) {
  const shown = useClosingValue(target)
  const key =
    shown?.kind === 'name'
      ? `n:${shown.name}:${shown.filter ?? ''}`
      : shown?.kind === 'account'
        ? `a:${shown.account.name}`
        : `b:${shown?.bucket ?? ''}`
  return (
    <Dialog open={!!target} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[88vh] flex-col gap-4 sm:max-w-3xl">
        {shown && (
          <FilesBody
            key={key}
            target={shown}
            onViewTransaction={
              onViewTransaction &&
              ((id) => {
                onOpenChange(false)
                onViewTransaction(id)
              })
            }
            onOpenStatement={
              onOpenStatement &&
              ((id) => {
                onOpenChange(false)
                onOpenStatement(id)
              })
            }
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
