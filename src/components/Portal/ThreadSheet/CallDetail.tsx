import { recordingUrl } from '@/api/portal'
import { Skeleton } from '@/components/ui/skeleton'
import i18n from '@/i18n'
import { usePortalCallRecordings } from '@/hooks/portal/usePortalCallRecordings'
import { formatDuration, formatFull, formatPhone } from '@/lib/portal-format'
import type { Selection } from '../portal-types'
import { ErrorText } from '@/components/common/ErrorText'
import { Info } from './Info'

// ─── Call ────────────────────────────────────────────────────────────────────

export function CallDetail({ companyId, sel }: { companyId: number; sel: Extract<Selection, { kind: 'call' }> }) {
  const c = sel.call
  const recs = usePortalCallRecordings(companyId, c.hasRecording ? c.sid : null)
  const outcome = c.hasVoicemail
    ? i18n.t('portal:sheet.voicemail')
    : c.outcome === 'answered'
      ? i18n.t('portal:sheet.answered')
      : c.outcome === 'in-progress'
        ? i18n.t('portal:sheet.inProgress')
        : c.direction === 'outbound'
          ? i18n.t('portal:sheet.noAnswer')
          : i18n.t('portal:sheet.missed')

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 rounded-xl border bg-background p-4 text-sm shadow-sm">
        <Info label={i18n.t('portal:sheet.direction')} value={c.direction === 'inbound' ? i18n.t('portal:sheet.incoming') : i18n.t('portal:sheet.outgoing')} />
        <Info label={i18n.t('portal:sheet.result')} value={outcome} />
        <Info label={i18n.t('portal:sheet.number')} value={formatPhone(c.counterparty)} />
        <Info label={i18n.t('portal:sheet.when')} value={formatFull(c.at)} />
        {c.durationSec > 0 && <Info label={i18n.t('portal:sheet.duration')} value={formatDuration(c.durationSec)} />}
      </div>
      {c.hasRecording && (
        <div className="flex flex-col gap-2 rounded-xl border bg-background p-4 shadow-sm">
          <p className="text-sm font-medium">{c.hasVoicemail ? i18n.t('portal:sheet.voicemail') : i18n.t('portal:sheet.recording')}</p>
          {recs.isPending ? (
            <Skeleton className="h-10 w-full" />
          ) : recs.isError ? (
            <ErrorText>{recs.error.message}</ErrorText>
          ) : recs.data.recordings.length === 0 ? (
            <p className="text-sm text-muted-foreground">{i18n.t('portal:sheet.noRecording')}</p>
          ) : (
            recs.data.recordings.map((r) => <audio key={r.sid} src={recordingUrl(r)} controls className="w-full" />)
          )}
        </div>
      )}
    </div>
  )
}
