import { useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AiSchedule } from '@/api/schedules'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAiScheduleActions } from '@/hooks/schedules/useAiScheduleActions'
import { AiEditor } from './AiEditor'
import { ScheduleRow } from './ScheduleRow'
import { ErrorText } from '@/components/common/ErrorText'
import { AiDelivery } from './AiDelivery'
import { shortDelivery } from './schedule-delivery'

export function AiRow({ s, open, onToggle }: { s: AiSchedule; open: boolean; onToggle: () => void }) {
  const { t } = useTranslation(['books', 'common'])
  const { update, sendNow, remove } = useAiScheduleActions()
  const [confirm, setConfirm] = useState(false)
  const error = sendNow.error ?? (open ? null : update.error)
  return (
    <>
      <ScheduleRow
        icon={<Sparkles className="size-5" />}
        title={s.title}
        badge={{ label: s.createdBy === 'AI' ? t('schedules.madeByAi') : t('schedules.yours'), tone: 'brand' }}
        when={s.description}
        delivery={shortDelivery(s.delivery)}
        on={s.active}
        nextRunAt={s.nextRunAt}
        busy={update.isPending || sendNow.isPending || remove.isPending}
        canSend={!!s.delivery.channel}
        sending={sendNow.isPending}
        open={open}
        onToggleOpen={onToggle}
        onSwitch={(on) => update.mutate({ id: s.id, change: { active: on } })}
        onSendNow={() => sendNow.mutate(s.id)}
        onDelete={() => setConfirm(true)}
      >
        <ErrorText error={error} className="mb-3" />
        <AiEditor s={s} note={<AiDelivery s={s} />} />
      </ScheduleRow>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('schedules.deleteTitle', { title: s.title })}</DialogTitle>
            <DialogDescription>{t('schedules.deleteText')}</DialogDescription>
          </DialogHeader>
          <ErrorText error={remove.error} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              {t('schedules.keep')}
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate(s.id, { onSuccess: () => setConfirm(false) })}
            >
              {remove.isPending && <Loader2 className="size-4 animate-spin" />} {t('common:actions.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
