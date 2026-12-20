import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import i18n from '@/i18n'
import { formatPhone } from '@/lib/portal-format'
import type { Selection } from '../portal-types'
import { StatusBadges } from '../StatusBadges'
import { CallDetail } from './CallDetail'
import { ChatThread } from './ChatThread'
import { EmailThread } from './EmailThread'
import { SmsThread } from './SmsThread'
import { WhatsAppThread } from './WhatsAppThread'

/** The read-only detail of whatever row was clicked. */
export function ThreadSheet({
  companyId,
  selection,
  onClose,
}: {
  companyId: number
  selection: Selection | null
  onClose: () => void
}) {
  const tags =
    selection?.kind === 'call'
      ? { isRead: selection.call.isRead, isCompleted: selection.call.isCompleted }
      : selection
  const title =
    selection?.kind === 'call'
      ? selection.call.counterpartyName || formatPhone(selection.call.counterparty)
      : (selection?.title ?? '')

  return (
    <Sheet open={selection !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-2xl">
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="truncate text-base">{title}</SheetTitle>
          <SheetDescription className="sr-only">{i18n.t('portal:sheet.details')}</SheetDescription>
          {tags && <StatusBadges isRead={tags.isRead} isCompleted={tags.isCompleted} className="mt-1.5" />}
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto bg-muted/30 p-4">
          {selection?.kind === 'email' && <EmailThread companyId={companyId} threadId={selection.threadId} />}
          {selection?.kind === 'chat' && (
            <ChatThread companyId={companyId} spaceId={selection.spaceId} anchorId={selection.msgId} />
          )}
          {selection?.kind === 'call' && <CallDetail companyId={companyId} sel={selection} />}
          {selection?.kind === 'sms' && (
            <SmsThread companyId={companyId} peer={selection.peer} anchorId={selection.msgId} />
          )}
          {selection?.kind === 'whatsapp' && (
            <WhatsAppThread companyId={companyId} peer={selection.peer} anchorId={selection.msgId} />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
