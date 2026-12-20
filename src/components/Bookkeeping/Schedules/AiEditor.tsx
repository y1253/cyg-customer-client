import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'
import type { AiSchedule, AiScheduleChannel } from '@/api/schedules'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useAiScheduleActions } from '@/hooks/schedules/useAiScheduleActions'
import { RunHistory } from './RunHistory'
import { isRule, ruleChange, type Rule } from './schedule-format'
import { ErrorText } from '@/components/common/ErrorText'
import { EditorSection } from './EditorSection'
import { ScheduleRuleFields } from './ScheduleRuleFields'
import { ruleChanged, ruleOf } from './schedule-rule'

const channelLabel = (c: 'PREFERRED' | AiScheduleChannel) => i18n.t(`books:schedules.channel.${c}`)

/** A schedule the AI made: its name, what it sends, when and how — all editable. */
export function AiEditor({ s, note }: { s: AiSchedule; note: React.ReactNode }) {
  const { t } = useTranslation(['books', 'common'])
  const { update } = useAiScheduleActions()
  const [title, setTitle] = useState(s.title)
  const [task, setTask] = useState(s.task)
  const [rule, setRule] = useState<Rule>(ruleOf(s))
  const [channel, setChannel] = useState<'PREFERRED' | AiScheduleChannel>(s.channel ?? 'PREFERRED')
  const changed =
    title.trim() !== s.title ||
    task.trim() !== s.task ||
    channel !== (s.channel ?? 'PREFERRED') ||
    ruleChanged(rule, ruleOf(s))
  const reset = () => {
    setTitle(s.title)
    setTask(s.task)
    setRule(ruleOf(s))
    setChannel(s.channel ?? 'PREFERRED')
  }
  const valid = title.trim() && task.trim() && isRule(rule)
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`ai-${s.id}-title`}>{t('schedules.name')}</Label>
          <Input
            id={`ai-${s.id}-title`}
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            className="h-9"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`ai-${s.id}-channel`}>{t('schedules.sendBy')}</Label>
          <Select value={channel} onValueChange={(v) => v && setChannel(v as typeof channel)}>
            <SelectTrigger id={`ai-${s.id}-channel`} className="h-9 w-full">
              <SelectValue>{(v: typeof channel) => channelLabel(v)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(['PREFERRED', 'SMS', 'EMAIL', 'CALL'] as const).map((c) => (
                <SelectItem key={c} value={c}>
                  {channelLabel(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`ai-${s.id}-task`}>{t('schedules.task')}</Label>
        <Textarea
          id={`ai-${s.id}-task`}
          value={task}
          maxLength={4000}
          rows={3}
          onChange={(e) => setTask(e.target.value)}
        />
      </div>
      <ScheduleRuleFields
        id={`ai-${s.id}`}
        rule={rule}
        onChange={setRule}
        frequencies={['DAILY', 'WEEKLY', 'MONTHLY', 'ONCE']}
      />
      {changed && (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            disabled={update.isPending || !valid}
            onClick={() =>
              update.mutate({
                id: s.id,
                change: {
                  title: title.trim(),
                  task: task.trim(),
                  channel: channel === 'PREFERRED' ? null : channel,
                  ...ruleChange(rule),
                },
              })
            }
          >
            {update.isPending && <Loader2 className="size-4 animate-spin" />} {t('common:actions.save')}
          </Button>
          <Button size="sm" variant="ghost" onClick={reset}>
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
