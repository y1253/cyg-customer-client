import { useState } from 'react'
import { Bug, CheckCircle2, Lightbulb, Loader2, MonitorPlay, Plus, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { fetchRequestVideoUrl, INCOMPLETE, type FeatureRequest, type FeatureStatus, type FeatureType } from '@/api/featureRequests'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/context/AuthContext'
import { useAssistantEnabled } from '@/hooks/useAssistant'
import { useFeatureRequests } from '@/hooks/useFeatureRequests'
import i18n, { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { LiveSessions } from './LiveSessions'
import { ReportDialog } from './ReportDialog'

const STATUS_CLASS: Record<FeatureStatus, string> = {
  OPEN: 'border-slate-200 bg-slate-50 text-slate-700',
  VIEWED: 'border-sky-200 bg-sky-50 text-sky-700',
  PLANNED: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  DONE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  DECLINED: 'border-slate-200 bg-white text-muted-foreground',
}
const statusLabel = (s: FeatureStatus) => i18n.t(`dashboard:requests.status.${s}`)

const TYPE_CLASS: Record<FeatureType, string> = {
  BUG: 'border-rose-200 bg-rose-50 text-rose-700',
  FEATURE: 'border-violet-200 bg-violet-50 text-violet-700',
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(currentLocale(), { month: 'short', day: 'numeric', year: 'numeric' })

type Filter = 'all' | 'bugs' | 'features' | 'open'

const FILTERS: Record<Filter, (r: FeatureRequest) => boolean> = {
  all: () => true,
  bugs: (r) => r.type === 'BUG',
  features: (r) => r.type === 'FEATURE',
  open: (r) => INCOMPLETE.includes(r.status),
}

/** "Submitted Dec 9 · Viewed Dec 10 · Complete Dec 12" — the date each status was reached. */
function statusDates(r: FeatureRequest): string {
  const steps: [FeatureStatus, string | null][] = [
    ['OPEN', r.createdAt],
    ['VIEWED', r.viewedAt],
    ['PLANNED', r.plannedAt],
    ['DONE', r.doneAt],
    ['DECLINED', r.declinedAt],
  ]
  return steps
    .filter((s): s is [FeatureStatus, string] => !!s[1])
    .map(([s, at]) => i18n.t(`dashboard:requests.dates.${s}`, { date: fmtDate(at) }))
    .join(' · ')
}

/**
 * step12e: "My requests" (2026-12-08: "Building together", with the live sessions on top).
 * 2026-12-09: bug reports and feature requests — from the AI, typed, or a screen recording
 * with the customer's voice (the bug button). Each shows its type, its status with the date
 * of every step (Submitted · Viewed · Planned · Complete), the team's note, and its video.
 */
export function RequestsPage() {
  const { t } = useTranslation(['dashboard', 'common'])
  const requests = useFeatureRequests()
  const assistantOn = useAssistantEnabled()
  const all = requests.data ?? []
  const [filter, setFilter] = useState<Filter>('all')
  const list = all.filter(FILTERS[filter])
  const [asking, setAsking] = useState<FeatureType | null>(null)

  const newButton = (
    <Button onClick={() => setAsking('FEATURE')} className="bg-brand text-white hover:bg-brand/85">
      <Plus className="size-4" />
      {t('requests.new')}
    </Button>
  )

  return (
    <>
      <PageHeader title={t('requests.title')} description={t('requests.description')} actions={newButton} />

      {/* 2026-12-08: live assistance sessions (shared tab + voice with the AI). */}
      {assistantOn && <LiveSessions />}

      {requests.error ? (
        <p className="text-sm text-destructive">{requests.error.message}</p>
      ) : requests.isPending ? (
        <div className="space-y-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : !all.length ? (
        <div className="rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-black/5">
          <Lightbulb className="mx-auto size-8 text-brand" />
          <p className="mt-3 font-medium text-[#0B1C2C]">{t('requests.emptyTitle')}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{t('requests.emptyText')}</p>
          <div className="mt-5">{newButton}</div>
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(Object.keys(FILTERS) as Filter[]).map((f) => (
              <Button
                key={f}
                size="sm"
                variant={filter === f ? 'default' : 'outline'}
                onClick={() => setFilter(f)}
                className={cn(filter === f && 'bg-brand text-white hover:bg-brand/85')}
              >
                {t(`requests.filter.${f}`)}
                <span className="tabular-nums opacity-70">{all.filter(FILTERS[f]).length}</span>
              </Button>
            ))}
          </div>
          {!list.length ? (
            <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              {t('requests.noMatch')}
            </p>
          ) : (
            // Room at the end: the bug button and the paperclip float over the corner.
            <ul className="flex flex-col gap-3 pb-20">
              {list.map((r) => (
                <RequestCard key={r.id} request={r} />
              ))}
            </ul>
          )}
        </>
      )}

      <ReportDialog open={asking !== null} onOpenChange={(o) => !o && setAsking(null)} type={asking ?? 'FEATURE'} />
    </>
  )
}

function RequestCard({ request: r }: { request: FeatureRequest }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const status: FeatureStatus = r.status in STATUS_CLASS ? r.status : 'OPEN'
  const type: FeatureType = r.type === 'BUG' ? 'BUG' : 'FEATURE'
  const done = r.status === 'DONE'
  const video = r.video
  const processing = video && (video.status === 'ACTIVE' || video.status === 'PROCESSING')
  return (
    <li className={cn('rounded-2xl bg-white px-5 py-4 ring-1 ring-black/5', done && 'ring-emerald-200')}>
      <div className="flex flex-wrap items-center gap-2">
        {done && <CheckCircle2 className="size-4 text-emerald-600" />}
        <Badge variant="outline" className={cn('gap-1', TYPE_CLASS[type])}>
          {type === 'BUG' ? <Bug className="size-3" /> : <Lightbulb className="size-3" />}
          {t(`requests.type.${type}`)}
        </Badge>
        <p className="font-medium text-[#0B1C2C]">{r.summary}</p>
        {r.channel === 'LIVE' && (
          <Badge variant="outline" className="border-brand/30 bg-brand/5 text-brand">
            {t('requests.fromLive')}
          </Badge>
        )}
        {r.channel === 'RECORD' && (
          <Badge variant="outline" className="gap-1 border-red-200 bg-red-50 text-red-700">
            <MonitorPlay className="size-3" /> {t('requests.screenRecording')}
          </Badge>
        )}
        <Badge variant="outline" className={cn('ml-auto', STATUS_CLASS[status])}>
          {statusLabel(status)}
        </Badge>
      </div>
      <p className="mt-1.5 text-sm whitespace-pre-line text-muted-foreground">“{r.request}”</p>
      {r.staffNote && (
        <p className="mt-2 rounded-lg bg-brand/5 px-3 py-2 text-sm text-[#0B1C2C]">
          <span className="font-medium">{t('requests.fromTeam')} </span>
          {r.staffNote}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="text-xs text-muted-foreground">
          {statusDates(r)}
          {r.book && ` · ${r.book}`}
        </p>
        {processing ? (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="size-3 animate-spin" /> {t('requests.videoProcessing')}
          </span>
        ) : video?.hasVideo ? (
          <WatchButton request={r} />
        ) : video?.status === 'FAILED' && r.channel === 'RECORD' ? (
          <span className="ml-auto text-xs text-muted-foreground">{t('requests.videoFailed')}</span>
        ) : null}
      </div>
    </li>
  )
}

/** Their own video (a screen recording or a live session), streamed with seeking. */
function WatchButton({ request: r }: { request: FeatureRequest }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const { token } = useAuth()
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const open = () => {
    if (!token) return
    setError(null)
    setLoading(true)
    fetchRequestVideoUrl(token, r.id)
      .then(setUrl)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false))
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={open} disabled={loading} className="ml-auto h-7 gap-1.5">
        {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Video className="size-3.5" />}
        {t('requests.watch')}
      </Button>
      {error && <span className="text-xs text-destructive">{error}</span>}
      <Dialog open={url !== null} onOpenChange={(o) => !o && setUrl(null)}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{r.summary}</DialogTitle>
            <DialogDescription>{statusDates(r)}</DialogDescription>
          </DialogHeader>
          {url && (
            <video controls autoPlay preload="metadata" src={url} className="max-h-[70vh] w-full rounded-lg bg-black" />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
