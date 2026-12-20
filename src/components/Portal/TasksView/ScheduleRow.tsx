import { Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PortalSchedule } from '@/api/portal'
import { cycleLabel } from '@/lib/cycle'
import { Notes } from './Notes'
import { fmtDay } from './format'

export function ScheduleRow({ schedule }: { schedule: PortalSchedule }) {
  const { t } = useTranslation(['portal', 'common'])
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Repeat className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 font-medium break-words">{schedule.title}</span>
        {schedule.nextDue && (
          <span className="shrink-0 text-xs text-muted-foreground">{t('tasks.next', { date: fmtDay(schedule.nextDue) })}</span>
        )}
      </div>
      <p className="pl-7 text-xs text-muted-foreground">{cycleLabel(schedule)}</p>
      <Notes adminNote={schedule.adminNote} teamNote={schedule.teamNote} />
    </div>
  )
}
