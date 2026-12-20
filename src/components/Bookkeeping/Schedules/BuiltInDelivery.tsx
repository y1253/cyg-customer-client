import { Trans, useTranslation } from 'react-i18next'
import type { Schedule } from '@/api/schedules'
import { fmtPhone } from '@/lib/attachment-labels'
import { accountLink } from './schedule-delivery'

/** The long version under a built-in schedule's settings. */
export function BuiltInDelivery({ s }: { s: Schedule }) {
  const { t } = useTranslation(['books', 'common'])
  const d = s.delivery
  const b = { b: <b /> }
  let what: React.ReactNode
  if (!d.channel) what = t('schedules.delivery.nowhere')
  else if (d.channel === 'CALL')
    what = <Trans t={t} i18nKey="schedules.delivery.builtinCall" values={{ to: fmtPhone(d.to) }} components={b} />
  else if (d.channel === 'SMS')
    what = (
      <Trans
        t={t}
        i18nKey={d.preferred === 'WHATSAPP' ? 'schedules.delivery.builtinSmsWhatsapp' : 'schedules.delivery.builtinSms'}
        values={{ to: fmtPhone(d.to) }}
        components={b}
      />
    )
  else
    what = (
      <Trans
        t={t}
        i18nKey={
          d.preferred === 'SMS' || d.preferred === 'WHATSAPP' || d.preferred === 'CALL'
            ? 'schedules.delivery.builtinEmailAddPhone'
            : 'schedules.delivery.builtinEmail'
        }
        values={{ to: d.to }}
        components={b}
      />
    )
  return (
    <>
      {what} <Trans t={t} i18nKey="schedules.delivery.changePreferred" components={{ link: accountLink }} />
    </>
  )
}
