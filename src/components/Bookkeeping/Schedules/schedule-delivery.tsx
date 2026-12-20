import { Link } from 'react-router-dom'
import i18n from '@/i18n'
import { fmtPhone } from '@/lib/attachment-labels'

/** "by text to (514) 555-1234" — the row's short version. */
export function shortDelivery(d: { channel: string | null; to: string | null }) {
  if (!d.channel || !d.to) return i18n.t('books:schedules.to.nowhere')
  if (d.channel === 'CALL') return i18n.t('books:schedules.to.call', { to: fmtPhone(d.to) })
  if (d.channel === 'SMS') return i18n.t('books:schedules.to.sms', { to: fmtPhone(d.to) })
  return i18n.t('books:schedules.to.email', { to: d.to })
}

export const accountLink = <Link to="/dashboard/account" className="font-medium text-brand underline-offset-2 hover:underline" />
