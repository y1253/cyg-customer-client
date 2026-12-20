import { useState } from 'react'
import { CalendarClock, Sparkles } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAssistantEnabled } from '@/hooks/assistant/useAssistantEnabled'
import { useAiSchedules } from '@/hooks/schedules/useAiSchedules'
import { useSchedules } from '@/hooks/schedules/useSchedules'
import { ErrorText } from '@/components/common/ErrorText'
import { AiRow } from './AiRow'
import { BuiltInRow } from './BuiltInRow'
import { SectionHeader } from './SectionHeader'

/**
 * step11b + step12 — the Schedules tab: everything this book sends the customer on a
 * schedule, as one list of rows. The two built-ins first, then the ones they asked the AI
 * assistant for ("text me my financial report every day at 6am"). A minute cron on the
 * server sends them.
 */
export function SchedulesPanel() {
  const { t } = useTranslation(['books', 'common'])
  const builtIn = useSchedules()
  const custom = useAiSchedules()
  const assistantOn = useAssistantEnabled()
  const [open, setOpen] = useState<string | null>(null)
  const toggle = (key: string) => setOpen((o) => (o === key ? null : key))

  if (builtIn.isLoading || custom.isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10 w-2/3 rounded-lg" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    )
  }
  const error = builtIn.error ?? custom.error
  if (error) return <ErrorText>{error.message}</ErrorText>

  const own = custom.data ?? []
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-2 text-base font-semibold text-[#0B1C2C]">
          <CalendarClock className="size-5 text-brand" /> {t('schedules.title')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('schedules.intro')}
        </p>
      </div>

      <Card className="gap-0 overflow-hidden rounded-2xl py-0">
        <SectionHeader title={t('schedules.builtIn')} count={(builtIn.data ?? []).length} />
        <ul className="divide-y">
          {(builtIn.data ?? []).map((s) => (
            <BuiltInRow key={s.type} s={s} open={open === s.type} onToggle={() => toggle(s.type)} />
          ))}
        </ul>

        <SectionHeader title={t('schedules.askedInChat')} count={own.length} />
        {own.length ? (
          <ul className="divide-y">
            {own.map((s) => (
              <AiRow key={s.id} s={s} open={open === `ai-${s.id}`} onToggle={() => toggle(`ai-${s.id}`)} />
            ))}
          </ul>
        ) : (
          <div className="flex items-start gap-3 px-4 py-5 sm:px-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Sparkles className="size-5" />
            </span>
            <div className="text-sm">
              <p className="font-medium text-[#0B1C2C]">{t('schedules.noCustom')}</p>
              <p className="text-muted-foreground">
                {assistantOn ? (
                  <Trans t={t} i18nKey="schedules.askHint" components={{ i: <i /> }} />
                ) : (
                  t('schedules.askHintOff')
                )}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
