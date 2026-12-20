import { BookScopeProvider } from '@/context/BookScopeContext'
import { useFloatingChatState } from '@/lib/floating-chat'
import { DocumentsPopover } from './DocumentsPopover'

/**
 * step2 (2026-11-11): the paperclip beside the AI bubble, on every dashboard page. Its badge
 * is the book's files that need attention; hovering (or clicking) it shows the three counts —
 * each opens that list — and every way to send documents in: text, WhatsApp, email (with a
 * welcome email to any address), this computer, or a phone by QR code. Like the chat it sits
 * outside the book scope and works on the book the page has open, else the default one.
 */
export function DocumentsButton() {
  const { scope } = useFloatingChatState()
  return (
    <BookScopeProvider
      key={scope ? `${scope.bookId}:${scope.companyId}` : 'default'}
      bookId={scope?.bookId ?? null}
      companyId={scope?.companyId ?? null}
    >
      <DocumentsPopover />
    </BookScopeProvider>
  )
}
