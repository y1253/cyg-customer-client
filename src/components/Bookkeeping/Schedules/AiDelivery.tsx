import { Trans, useTranslation } from 'react-i18next'
import type { AiSchedule } from '@/api/schedules'
import { fmtPhone } from '@/lib/attachment-labels'
import { accountLink } from './schedule-delivery'

export function AiDelivery({ s }: { s: AiSchedule }) {
  const { t } = useTranslation(['books', 'common'])
  const d = s.delivery
  const b = { b: <b /> }
  // How the channel was picked: their preferred contact, or a call that is not available.
  const why =
    s.channel === null
      ? t('schedules.delivery.preferred')
      : s.channel === 'CALL' && d.channel !== 'CALL'
        ? t('schedules.delivery.noCalls')
        : ''
  return (
    <>
      {d.channel === 'CALL' ? t('schedules.delivery.aiPrepares') : t('schedules.delivery.aiWrites')}{' '}
      {!d.channel ? (
        t('schedules.delivery.nowhere')
      ) : d.channel === 'CALL' ? (
        <Trans t={t} i18nKey="schedules.delivery.aiCall" values={{ to: fmtPhone(d.to), why }} components={b} />
      ) : (
        <Trans
          t={t}
          i18nKey={d.channel === 'SMS' ? 'schedules.delivery.aiSms' : 'schedules.delivery.aiEmail'}
          values={{ to: d.channel === 'SMS' ? fmtPhone(d.to) : d.to, why }}
          components={b}
        />
      )}{' '}
      <Trans t={t} i18nKey="schedules.delivery.changeContact" components={{ link: accountLink }} />
    </>
  )
}
