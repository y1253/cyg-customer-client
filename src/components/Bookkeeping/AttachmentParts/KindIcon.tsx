import { FileText, Landmark, Mail, MessageSquareText, Mic, Receipt, ScrollText, Wallet } from 'lucide-react'
import type { AttachmentKind } from '@/api/bookkeeping/ledger'

export function KindIcon({ kind, className = 'size-4' }: { kind: AttachmentKind; className?: string }) {
  if (kind === 'RECEIPT') return <Receipt className={className} />
  if (kind === 'INVOICE') return <ScrollText className={className} />
  if (kind === 'CHECK') return <Wallet className={className} />
  if (kind === 'DEPOSIT_SLIP') return <Landmark className={className} />
  if (kind === 'DOCUMENT') return <Mail className={className} />
  if (kind === 'AUDIO') return <Mic className={className} />
  if (kind === 'TEXT') return <MessageSquareText className={className} />
  return <FileText className={className} />
}
