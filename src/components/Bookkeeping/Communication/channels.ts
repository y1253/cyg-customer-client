import { Bot, Mail, MessageCircle, MessageSquare, Phone, Upload } from 'lucide-react'
import i18n, { currentLocale } from '@/i18n'
import { type CommChannel } from '@/api/communications'

const CHANNEL_ICON: Record<CommChannel, typeof Mail> = {
  WHATSAPP: MessageCircle,
  SMS: MessageSquare,
  VOICE: Phone,
  EMAIL: Mail,
  BOT: Bot,
  UPLOADS: Upload,
}

export const channelInfo = (c: CommChannel) => ({
  label: i18n.t(`books:comm.channel.${c}.label`),
  icon: CHANNEL_ICON[c],
  empty: i18n.t(`books:comm.channel.${c}.empty`),
})

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString(currentLocale(), { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export const fmtClock = (iso: string) =>
  new Date(iso).toLocaleTimeString(currentLocale(), { hour: 'numeric', minute: '2-digit' })
