import type { AiFrequency } from '@/api/schedules'
import { todayIso, type Rule } from './schedule-format'

export const ruleOf = (s: {
  frequency: AiFrequency
  weekday: number | null
  monthDay: number | null
  time: string
  runDate?: string | null
}): Rule => ({
  frequency: s.frequency,
  weekday: s.weekday ?? 1,
  monthDay: s.monthDay ?? 1,
  time: s.time,
  date: s.runDate ?? todayIso(),
})

export const ruleChanged = (a: Rule, b: Rule) =>
  a.frequency !== b.frequency ||
  a.time !== b.time ||
  (a.frequency === 'WEEKLY' && a.weekday !== b.weekday) ||
  (a.frequency === 'MONTHLY' && a.monthDay !== b.monthDay) ||
  (a.frequency === 'ONCE' && a.date !== b.date)
