import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'
import type { AiFrequency } from '@/api/schedules'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MonthDaySelect } from '@/components/ui/MonthDaySelect'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { weekdays, todayIso, type Rule } from './schedule-format'

const freqLabel = (f: AiFrequency) => i18n.t(`books:schedules.freq.${f}`)

/** Repeat · day · time — the three fields every schedule has. */
export function ScheduleRuleFields({
  id,
  rule,
  onChange,
  frequencies,
}: {
  id: string
  rule: Rule
  onChange: (r: Rule) => void
  frequencies: AiFrequency[]
}) {
  const { t } = useTranslation(['books', 'common'])
  const set = (patch: Partial<Rule>) => onChange({ ...rule, ...patch })
  const days = weekdays()
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-repeat`}>{t('schedules.repeat')}</Label>
        <Select value={rule.frequency} onValueChange={(v) => v && set({ frequency: v as AiFrequency })}>
          <SelectTrigger id={`${id}-repeat`} className="h-9 w-full">
            <SelectValue>{(v: AiFrequency) => freqLabel(v)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {frequencies.map((f) => (
              <SelectItem key={f} value={f}>
                {freqLabel(f)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {rule.frequency === 'ONCE' && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-date`}>{t('schedules.day')}</Label>
          <Input
            id={`${id}-date`}
            type="date"
            min={todayIso()}
            value={rule.date}
            onChange={(e) => set({ date: e.target.value })}
            className="h-9"
          />
        </div>
      )}
      {(rule.frequency === 'WEEKLY' || rule.frequency === 'MONTHLY') && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-day`}>{rule.frequency === 'WEEKLY' ? t('schedules.day') : t('schedules.dayOfMonth')}</Label>
          {rule.frequency === 'WEEKLY' ? (
            <Select value={String(rule.weekday)} onValueChange={(v) => v !== null && set({ weekday: Number(v) })}>
              <SelectTrigger id={`${id}-day`} className="h-9 w-full">
                <SelectValue>{(v: string) => days[Number(v)]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {days.map((d, i) => (
                  <SelectItem key={d} value={String(i)}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <MonthDaySelect id={`${id}-day`} value={rule.monthDay} onChange={(monthDay) => set({ monthDay })} />
          )}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-time`}>{t('schedules.time')}</Label>
        <Input
          id={`${id}-time`}
          type="time"
          value={rule.time}
          onChange={(e) => set({ time: e.target.value })}
          className="h-9"
        />
      </div>
    </div>
  )
}
