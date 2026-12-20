import { ListChecks } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PortalTodo, PortalTodoStatus } from '@/api/portal'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortalTasks } from '@/hooks/portal/usePortalTasks'
import { ErrorText } from '@/components/common/ErrorText'
import { ScheduleRow } from './ScheduleRow'
import { Section } from './Section'
import { SnoozedList } from './SnoozedList'
import { TodoRow } from './TodoRow'

/**
 * What our team is working on for this business: open and recently completed tasks with
 * their status, and the recurring schedules behind them. Read-only. The task descriptions
 * are the firm's own instructions and never reach this page — only the notes written for
 * this company do.
 */
export function TasksView({ companyId }: { companyId: number }) {
  const { t } = useTranslation(['portal', 'common'])
  const tasks = usePortalTasks(companyId)

  if (tasks.isPending) {
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    )
  }
  if (tasks.isError) return <ErrorText>{tasks.error.message}</ErrorText>

  const { todos, schedules } = tasks.data
  const open = todos
    .filter((td) => OPEN_ORDER[td.status] !== undefined)
    .sort((a, b) => OPEN_ORDER[a.status]! - OPEN_ORDER[b.status]! || byDue(a, b))
  const snoozed = todos.filter((td) => td.status === 'SNOOZED').sort(byDue)
  const completed = todos
    .filter((td) => td.status === 'COMPLETED')
    .sort((a, b) => (b.resolvedAt ?? '').localeCompare(a.resolvedAt ?? ''))

  if (todos.length === 0 && schedules.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <ListChecks className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{t('tasks.empty')}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Section title={t('tasks.open')} count={open.length}>
        {open.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('tasks.nothingOpen')}</p>
        ) : (
          open.map((td) => <TodoRow key={td.id} todo={td} />)
        )}
        {snoozed.length > 0 && <SnoozedList todos={snoozed} />}
      </Section>

      {completed.length > 0 && (
        <Section title={t('tasks.completedRecent')} count={completed.length}>
          {completed.map((td) => (
            <TodoRow key={td.id} todo={td} />
          ))}
        </Section>
      )}

      {schedules.length > 0 && (
        <Section title={t('tasks.recurring')} count={schedules.length}>
          {schedules.map((s) => (
            <ScheduleRow key={s.id} schedule={s} />
          ))}
        </Section>
      )}
    </div>
  )
}

/** Open tasks: overdue first, then due today, then upcoming. */
const OPEN_ORDER: Partial<Record<PortalTodoStatus, number>> = { OVERDUE: 0, DUE_TODAY: 1, UPCOMING: 2 }

function byDue(a: PortalTodo, b: PortalTodo): number {
  return (a.dueDate ?? '').localeCompare(b.dueDate ?? '')
}
