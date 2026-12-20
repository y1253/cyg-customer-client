import { ClipboardList, FileBarChart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'
import type { Schedule, ScheduleType } from '@/api/schedules'
import { useScheduleActions } from '@/hooks/schedules/useScheduleActions'
import { BuiltInEditor } from './BuiltInEditor'
import { ruleChange } from './schedule-format'
import { ScheduleRow } from './ScheduleRow'
import { ErrorText } from '@/components/common/ErrorText'
import { BuiltInDelivery } from './BuiltInDelivery'
import { shortDelivery } from './schedule-delivery'

const ICON: Record<ScheduleType, typeof ClipboardList> = {
  ACCOUNT_STATUS: ClipboardList,
  FINANCIAL_REPORT: FileBarChart,
}

const about = (type: ScheduleType) => ({
  title: i18n.t(`books:schedules.builtin.${type}.title`),
  icon: ICON[type],
  what: i18n.t(`books:schedules.builtin.${type}.what`),
})

export function BuiltInRow({ s, open, onToggle }: { s: Schedule; open: boolean; onToggle: () => void }) {
  const { update, sendNow } = useScheduleActions()
  const { t } = useTranslation(['books', 'common'])
  const info = about(s.type)
  const Icon = info.icon
  const rule = {
    frequency: s.frequency,
    weekday: s.weekday ?? 1,
    monthDay: s.monthDay ?? 1,
    time: s.time,
    date: '',
  }
  const error = sendNow.error ?? (open ? null : update.error)
  return (
    <ScheduleRow
      icon={<Icon className="size-5" />}
      title={info.title}
      badge={{ label: t('schedules.builtIn'), tone: 'muted' }}
      when={s.description}
      delivery={shortDelivery(s.delivery)}
      on={s.enabled}
      nextRunAt={s.nextRunAt}
      busy={update.isPending || sendNow.isPending}
      canSend={!!s.delivery.channel}
      sending={sendNow.isPending}
      open={open}
      onToggleOpen={onToggle}
      onSwitch={(on) =>
        update.mutate({
          type: s.type,
          change: { ...ruleChange(rule), frequency: s.frequency, enabled: on },
        })
      }
      onSendNow={() => sendNow.mutate(s.type)}
    >
      <ErrorText error={error} className="mb-3" />
      <BuiltInEditor s={s} about={info.what} note={<BuiltInDelivery s={s} />} />
    </ScheduleRow>
  )
}
