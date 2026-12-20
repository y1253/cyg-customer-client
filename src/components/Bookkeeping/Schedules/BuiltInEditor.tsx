import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Schedule } from '@/api/schedules'
import { Button } from '@/components/ui/button'
import { useScheduleActions } from '@/hooks/schedules/useScheduleActions'
import { RunHistory } from './RunHistory'
import { isRule, ruleChange, type Rule } from './schedule-format'
import { ErrorText } from '@/components/common/ErrorText'
import { EditorSection } from './EditorSection'
import { ScheduleRuleFields } from './ScheduleRuleFields'
import { ruleChanged, ruleOf } from './schedule-rule'

/** A built-in schedule's settings: when it goes out, plus what it is and its last sends. */
export function BuiltInEditor({ s, about, note }: { s: Schedule; about: string; note: React.ReactNode }) {
  const { t } = useTranslation(['books', 'common'])
  const { update } = useScheduleActions()
  const [rule, setRule] = useState<Rule>(ruleOf(s))
  const changed = ruleChanged(rule, ruleOf(s))
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">{about}</p>
      <ScheduleRuleFields id={s.type} rule={rule} onChange={setRule} frequencies={['WEEKLY', 'MONTHLY']} />
      {changed && (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            disabled={update.isPending || !isRule(rule)}
            onClick={() =>
              update.mutate({
                type: s.type,
                change: { ...ruleChange(rule), frequency: rule.frequency === 'MONTHLY' ? 'MONTHLY' : 'WEEKLY' },
              })
            }
          >
            {update.isPending && <Loader2 className="size-4 animate-spin" />} {t('common:actions.save')}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setRule(ruleOf(s))}>
            {t('common:actions.cancel')}
          </Button>
        </div>
      )}
      <ErrorText error={update.error} />
      <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">{note}</p>
      <EditorSection title={t('schedules.recent')}>
        <RunHistory runs={s.runs} />
      </EditorSection>
    </div>
  )
}
