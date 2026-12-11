import { useState } from 'react'
import { Bug, CheckCircle2, Lightbulb, ListOrdered, Loader2, Plus, Users, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { INCOMPLETE, type FeatureRequest, type FeatureStatus, type FeatureType } from '@/api/featureRequests'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useFeatureRequests } from '@/hooks/useFeatureRequests'
import i18n, { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'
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
 * step12e: "My requests" (2026-12-08: "Building together"). 2026-12-09: bug reports and
 * feature requests — typed, or written up by the AI from a screen recording or a live
 * session. Part 2: ONLY the requests — its type, its text, its status with the date of every
 * step (Submitted · Viewed · Planned · Complete) and the team's note; never a video or a
 * conversation (staff have those).
 */
export function RequestsPage() {
  const { t } = useTranslation(['dashboard', 'common'])
  const requests = useFeatureRequests()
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
  return (
    <li className={cn('rounded-2xl bg-white px-5 py-4 ring-1 ring-black/5', done && 'ring-emerald-200')}>
      <div className="flex flex-wrap items-center gap-2">
        {done && <CheckCircle2 className="size-4 text-emerald-600" />}
        {r.writing ? (
          <Badge variant="outline" className="gap-1 border-slate-200 bg-slate-50 text-slate-700">
            <Video className="size-3" />
            {t('requests.recording')}
          </Badge>
        ) : (
          <Badge variant="outline" className={cn('gap-1', TYPE_CLASS[type])}>
            {type === 'BUG' ? <Bug className="size-3" /> : <Lightbulb className="size-3" />}
            {t(`requests.type.${type}`)}
          </Badge>
        )}
        {!r.writing && <p className="font-medium text-[#0B1C2C]">{r.summary}</p>}
        <Badge variant="outline" className={cn('ml-auto', STATUS_CLASS[status])}>
          {statusLabel(status)}
        </Badge>
      </div>
      {r.writing ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" /> {t('requests.writing')}
        </p>
      ) : (
        <p className="mt-1.5 text-sm whitespace-pre-line text-muted-foreground">“{r.request}”</p>
      )}
      {!r.writing && (r.queuePosition !== null || r.people > 1) && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {r.queuePosition !== null && (
            <span
              title={t('requests.queueHint')}
              className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 font-medium text-brand"
            >
              <ListOrdered className="size-3" />
              {t('requests.queue', { position: r.queuePosition, total: r.queueTotal })}
            </span>
          )}
          {r.people > 1 && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Users className="size-3" />
              {t('requests.people', { count: r.people })}
            </span>
          )}
        </div>
      )}
      {r.staffNote && (
        <p className="mt-2 rounded-lg bg-brand/5 px-3 py-2 text-sm text-[#0B1C2C]">
          <span className="font-medium">{t('requests.fromTeam')} </span>
          {r.staffNote}
        </p>
      )}
      {!r.writing && (
        <p className="mt-2 text-xs text-muted-foreground">
          {statusDates(r)}
          {r.book && ` · ${r.book}`}
        </p>
      )}
    </li>
  )
}

