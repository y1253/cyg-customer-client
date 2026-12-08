import { useState } from 'react'
import { ChevronDown, Loader2, MonitorUp, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LiveSession, LiveStatus } from '@/api/live'
import { useLive } from '@/components/LiveAssist/LiveContext'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useLiveSessions, useLiveTranscript } from '@/hooks/useLiveSessions'
import { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'

const STATUS_CLASS: Record<LiveStatus, string> = {
  ACTIVE: 'border-sky-200 bg-sky-50 text-sky-700',
  PROCESSING: 'border-amber-200 bg-amber-50 text-amber-700',
  DONE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  FAILED: 'border-slate-200 bg-white text-muted-foreground',
}

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString(currentLocale(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

const clock = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

/**
 * 2026-12-08: "Building together" — the customer's live assistance sessions (shared tab +
 * voice with the AI): when, how long, the AI's summary, the request that came out of it, and
 * the conversation. The video itself is for our team (internal app).
 */
export function LiveSessions() {
  const { t } = useTranslation(['dashboard', 'common'])
  const live = useLive()
  const sessions = useLiveSessions()
  const list = sessions.data ?? []

  return (
    <section className="mb-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0B1C2C]">
            <Video className="size-5 text-brand" /> {t('requests.live.title')}
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">{t('requests.live.intro')}</p>
        </div>
        {live.connected && (
          <Button
            variant="outline"
            onClick={live.open}
            disabled={live.phase !== 'idle'}
            className="gap-1.5 border-brand/30 text-brand hover:bg-brand/5"
          >
            {live.phase === 'starting' ? <Loader2 className="size-4 animate-spin" /> : <MonitorUp className="size-4" />}
            {t('requests.live.start')}
          </Button>
        )}
      </div>

      {sessions.error ? (
        <p className="text-sm text-destructive">{sessions.error.message}</p>
      ) : sessions.isPending ? (
        <Skeleton className="h-16 w-full" />
      ) : !list.length ? (
        <p className="rounded-2xl bg-white px-5 py-4 text-sm text-muted-foreground ring-1 ring-black/5">
          {t('requests.live.empty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((s) => (
            <SessionCard key={s.id} session={s} />
          ))}
        </ul>
      )}
    </section>
  )
}

function SessionCard({ session: s }: { session: LiveSession }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const [open, setOpen] = useState(false)
  const status: LiveStatus = s.status in STATUS_CLASS ? s.status : 'DONE'
  return (
    <li className="rounded-2xl bg-white px-5 py-4 ring-1 ring-black/5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-medium text-[#0B1C2C]">{fmtWhen(s.startedAt)}</p>
        {s.durationSec !== null && (
          <span className="text-sm text-muted-foreground">
            · {t('requests.live.minutes', { count: Math.max(1, Math.round(s.durationSec / 60)) })}
          </span>
        )}
        <Badge variant="outline" className={cn('ml-auto', STATUS_CLASS[status])}>
          {(status === 'PROCESSING' || status === 'ACTIVE') && <Loader2 className="size-3 animate-spin" />}
          {t(`requests.live.status.${status}`)}
        </Badge>
      </div>
      <p className="mt-1.5 text-sm whitespace-pre-line text-muted-foreground">
        {s.summary ?? (status === 'PROCESSING' || status === 'ACTIVE' ? t('requests.live.summaryPending') : t('requests.live.noSummary'))}
      </p>
      {s.request && (
        <p className="mt-2 rounded-lg bg-brand/5 px-3 py-2 text-sm text-[#0B1C2C]">
          {t('requests.live.request', { summary: s.request.summary })}
        </p>
      )}
      {status !== 'ACTIVE' && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
        >
          <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} />
          {open ? t('requests.live.hideConversation') : t('requests.live.showConversation')}
        </button>
      )}
      {open && <Transcript id={s.id} />}
    </li>
  )
}

function Transcript({ id }: { id: number }) {
  const { t } = useTranslation('dashboard')
  const transcript = useLiveTranscript(id)
  if (transcript.isPending) return <Skeleton className="mt-2 h-12 w-full" />
  if (transcript.error) return <p className="mt-2 text-sm text-destructive">{transcript.error.message}</p>
  const who = { USER: t('requests.live.you'), AGENT: t('requests.live.agent'), ACTION: t('requests.live.action') }
  return (
    <ol className="mt-2 flex max-h-80 flex-col gap-1.5 overflow-y-auto rounded-lg bg-muted/40 p-3 text-sm">
      {transcript.data.map((l, i) => (
        <li key={i} className={cn('flex gap-2', l.who === 'ACTION' && 'text-xs text-muted-foreground italic')}>
          <span className="w-10 shrink-0 text-xs text-muted-foreground tabular-nums">{clock(l.t)}</span>
          <span>
            <span className="font-medium text-[#0B1C2C]">{who[l.who]}: </span>
            {l.text}
          </span>
        </li>
      ))}
    </ol>
  )
}
