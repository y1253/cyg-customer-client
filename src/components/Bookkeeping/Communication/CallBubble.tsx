import { useEffect, useState } from 'react'
import { ChevronDown, Loader2, PhoneIncoming, PhoneMissed, PhoneOutgoing } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'
import { callRecordingUrl, type CommCall } from '@/api/communications'
import { Badge } from '@/components/ui/badge'
import { useBook } from '@/hooks/useBook'
import { formatPhone } from '@/lib/portal-format'
import { cn } from '@/lib/utils'
import { ErrorText } from '@/components/common/ErrorText'
import { CallTranscript } from './CallTranscript'
import { fmtClock, fmtTime } from './channels'

const PURPOSES = ['INBOUND', 'ACCOUNT_STATUS', 'FINANCIAL_REPORT', 'AI_SCHEDULE', 'REQUESTED', 'THIRD_PARTY'] as const

const purposeLabel = (p: string) =>
  (PURPOSES as readonly string[]).includes(p)
    ? i18n.t(`books:comm.purpose.${p as (typeof PURPOSES)[number]}`)
    : i18n.t('books:comm.phoneCall')

type CallStatus = 'COMPLETED' | 'IN_PROGRESS' | 'RINGING' | 'NO_ANSWER' | 'FAILED'

const CALL_TONE: Record<CallStatus, string> = {
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  IN_PROGRESS: 'bg-sky-50 text-sky-800',
  RINGING: 'bg-sky-50 text-sky-800',
  NO_ANSWER: 'bg-amber-50 text-amber-700',
  FAILED: 'bg-red-50 text-red-700',
}

const callStatus = (s: string): { label: string; tone: string } | undefined =>
  s in CALL_TONE
    ? { label: i18n.t(`books:comm.callStatus.${s as CallStatus}`), tone: CALL_TONE[s as CallStatus] }
    : undefined

const fmtDuration = (s: number | null) =>
  s == null
    ? ''
    : s < 60
      ? i18n.t('common:duration.sec', { s })
      : i18n.t('common:duration.minSec', { m: Math.floor(s / 60), s: String(s % 60).padStart(2, '0') })

/**
 * step12: one phone call with the AI — who it was with, from which number to which, from
 * when till when (step12c). step12g: click it open for its recording (fetched with the
 * sign-in token only then) and what was said, line by line.
 */
export function CallBubble({ call, at }: { call: CommCall; at: string }) {
  const { t } = useTranslation(['books', 'common'])
  const { auth } = useBook()
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const missed = call.status === 'NO_ANSWER' || call.status === 'FAILED'
  const canOpen = !missed && (call.hasRecording || call.hasTranscript !== false)
  const Icon = missed ? PhoneMissed : call.direction === 'OUTBOUND' ? PhoneOutgoing : PhoneIncoming
  const thirdParty = call.purpose === 'THIRD_PARTY'
  const who = call.withName
  const title = thirdParty
    ? t('comm.callWith', { who: who ?? t('comm.you') })
    : call.direction === 'INBOUND'
      ? who
        ? t('comm.theyCalled', { who })
        : t('comm.youCalled')
      : who
        ? t('comm.weCalledThem', { who })
        : t('comm.weCalledYou')
  const status = callStatus(call.status)
  const start = call.answeredAt ?? at
  const span = call.endedAt ? `${fmtTime(start)} – ${fmtClock(call.endedAt)}` : fmtTime(at)
  // The recording is fetched when the card opens and its object URL dropped when it closes.
  const toggle = () => {
    if (open) {
      setOpen(false)
      setUrl(null)
      return
    }
    setOpen(true)
    if (!call.hasRecording || url) return
    setLoading(true)
    setError(null)
    callRecordingUrl(auth, call.id)
      .then(setUrl, (e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url)
  }, [url])
  return (
    <div className="flex justify-center">
      <div className="flex w-full max-w-md flex-col gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-sm shadow-sm">
        <button
          type="button"
          disabled={!canOpen}
          onClick={toggle}
          aria-expanded={open}
          className={cn('flex flex-col gap-2 text-left', canOpen ? 'cursor-pointer' : 'cursor-default')}
          title={canOpen ? (open ? t('comm.closeCall') : t('comm.openCall')) : undefined}
        >
          <div className="flex w-full items-start gap-2">
            <Icon className={cn('mt-0.5 size-4 shrink-0', missed ? 'text-red-600' : 'text-brand')} />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-[#0B1C2C]">{title}</p>
              <p className="text-xs text-muted-foreground">
                {missed
                  ? thirdParty
                    ? t('comm.nobodyAnswered')
                    : t('comm.missed')
                  : purposeLabel(call.purpose)}
              </p>
            </div>
            {status && <Badge className={cn('shrink-0 text-[10px]', status.tone)}>{status.label}</Badge>}
            {canOpen && (
              <ChevronDown
                className={cn('mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')}
              />
            )}
          </div>
          {(call.fromNumber || call.toNumber) && (
            <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-[#0B1C2C]">
              <span className="text-muted-foreground">{t('comm.from')}</span>
              <span className="font-medium tabular-nums">{call.fromNumber ? formatPhone(call.fromNumber) : '—'}</span>
              <span className="text-muted-foreground">→ {t('comm.to')}</span>
              <span className="font-medium tabular-nums">{call.toNumber ? formatPhone(call.toNumber) : '—'}</span>
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {[span, fmtDuration(call.durationSec)].filter(Boolean).join(' · ')}
            {canOpen && !open && (
              <span className="ml-1.5 font-medium text-[#1f8f86]">
                · {call.hasRecording ? t('comm.recordingTranscript') : t('comm.transcript')}
              </span>
            )}
          </p>
        </button>
        {open && (
          <div className="flex flex-col gap-2 border-t pt-2">
            {call.hasRecording &&
              (url ? (
                <audio controls src={url} className="w-full" />
              ) : loading ? (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" /> {t('comm.loadingRecording')}
                </p>
              ) : null)}
            {error && <ErrorText size="xs">{error}</ErrorText>}
            <CallTranscript call={call} />
          </div>
        )}
      </div>
    </div>
  )
}
