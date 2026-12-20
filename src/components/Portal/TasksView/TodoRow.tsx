import { CalendarClock, CheckCircle2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PortalTodo, PortalTodoStatus } from '@/api/portal'
import { Badge } from '@/components/ui/badge'
import i18n, { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { Notes } from './Notes'
import { fmtDay } from './format'

// Labels: `portal:tasks.status.<status>`, resolved at render time.
const STATUS_CLASS: Record<PortalTodoStatus, string> = {
  OVERDUE: 'border-red-200 bg-red-50 text-red-700',
  DUE_TODAY: 'border-orange-200 bg-orange-50 text-orange-700',
  UPCOMING: 'border-blue-200 bg-blue-50 text-blue-700',
  SNOOZED: 'border-slate-200 bg-slate-50 text-slate-600',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
}

function fmtMoment(iso: string): string {
  return new Date(iso).toLocaleString(currentLocale(), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function TodoRow({ todo }: { todo: PortalTodo }) {
  const { t } = useTranslation(['portal', 'common'])
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {todo.status === 'COMPLETED' ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        ) : (
          <CalendarClock className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <span className="min-w-0 flex-1 font-medium break-words">{todo.title}</span>
        <Badge variant="outline" className={cn('shrink-0', STATUS_CLASS[todo.status])}>
          {t(`tasks.status.${todo.status}`)}
        </Badge>
      </div>
      <p className="pl-7 text-xs text-muted-foreground">{whenLine(todo)}</p>
      <Notes adminNote={todo.adminNote} teamNote={todo.teamNote} />
    </div>
  )
}

function whenLine(todo: PortalTodo): string {
  if (todo.status === 'COMPLETED') {
    return todo.resolvedAt
      ? i18n.t('portal:tasks.completedAt', { when: fmtMoment(todo.resolvedAt) })
      : i18n.t('portal:tasks.status.COMPLETED')
  }
  const due = todo.dueDate ? i18n.t('portal:tasks.dueOn', { date: fmtDay(todo.dueDate) }) : i18n.t('portal:tasks.noDueDate')
  if (todo.status === 'SNOOZED' && todo.snoozedUntil) return `${due} · ${i18n.t('portal:tasks.snoozedUntil', { date: fmtDay(todo.snoozedUntil) })}`
  if (todo.status === 'OVERDUE' && todo.dueDate) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const days = Math.round((today.getTime() - new Date(todo.dueDate + 'T00:00:00').getTime()) / 86_400_000)
    return `${due} · ${i18n.t('portal:tasks.daysOverdue', { count: days })}`
  }
  return due
}
