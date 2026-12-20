import { MessageCircle, MessageSquareText, Phone, Sparkles } from 'lucide-react'
import type { AssistantConversation } from '@/api/assistant'

export function ChannelIcon({ c }: { c: AssistantConversation }) {
  if (c.channel === 'SMS') return <MessageSquareText className="size-4 shrink-0 text-sky-600" />
  if (c.channel === 'WHATSAPP') return <MessageCircle className="size-4 shrink-0 text-emerald-600" />
  if (c.channel === 'VOICE') return <Phone className="size-4 shrink-0 text-violet-600" />
  return <Sparkles className="size-4 shrink-0 text-brand" />
}
