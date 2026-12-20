import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bug, CheckCircle2, Lightbulb, ListOrdered, Loader2, MessageSquare, Plus, Trash2, Users, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  fetchRequestVideoUrl,
  INCOMPLETE,
  type FeatureRequest,
  type FeatureType,
  type RequestVideo,
} from '@/api/featureRequests'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/context/AuthContext'
import { currentLocale } from '@/i18n'
import { useDeleteFeatureRequest, useFeatureRequests } from '@/hooks/useFeatureRequests'
import { cn } from '@/lib/utils'
import { ReportDialog } from './ReportDialog'
import { RequestContactSelect } from './RequestContactSelect'
import { RequestCardFiles } from './RequestFiles'
import { RequestProgress } from './RequestProgress'

const TYPE_CLASS: Record<FeatureType, string> = {
  BUG: 'border-rose-200 bg-rose-50 text-rose-700',
  FEATURE: 'border-violet-200 bg-violet-50 text-violet-700',
}

type Filter = 'all' | 'bugs' | 'features' | 'open'

const FILTERS: Record<Filter, (r: FeatureRequest) => boolean> = {
  all: () => true,
  bugs: (r) => r.type === 'BUG',
  features: (r) => r.type === 'FEATURE',
  open: (r) => INCOMPLETE.includes(r.status),
}

/**
 * step12e: "My requests" (2026-12-08: "Building together"). 2026-12-09: bug reports and
 * feature requests — typed, or written up by the AI from a screen recording or a live
 * session. Part 2: ONLY the requests — its type, its text, its status and the team's note;
 * never a conversation (staff have those). 2026-12-12: a progress bar (Submitted → Viewed →
 * Complete), how many people asked, THEIR OWN videos of it, and Delete (the request when only
 * they asked, else only them from it). 2026-12-13: their files on each card (open, remove, add more);
 * their place in line, never how many are in it; how they hear about each request (call / text / email).
 */
export function RequestsPage() {
  const { t } = useTranslation(['dashboard', 'common'])
  const requests = useFeatureRequests()
  const all = requests.data ?? []
  const [filter, setFilter] = useState<Filter>('all')
  const list = all.filter(FILTERS[filter])
  const [asking, setAsking] = useState<FeatureType | null>(null)
  // step8 (2026-12-20, request #36): `?request=<id>` (the link in every update message) opens
  // that request — scrolled to and ringed.
  const [params] = useSearchParams()
  const focusId = Number(params.get('request')) || null
  const focusShown = focusId !== null && list.some((r) => r.id === focusId)
  useEffect(() => {
    if (!focusShown) return
    document.getElementById(`request-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [focusId, focusShown])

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
                <RequestCard key={r.id} request={r} focused={r.id === focusId} />
              ))}
            </ul>
          )}
        </>
      )}

      <ReportDialog open={asking !== null} onOpenChange={(o) => !o && setAsking(null)} type={asking ?? 'FEATURE'} />
    </>
  )
}

function RequestCard({ request: r, focused }: { request: FeatureRequest; focused: boolean }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const type: FeatureType = r.type === 'BUG' ? 'BUG' : 'FEATURE'
  const done = r.status === 'DONE'
  const [deleting, setDeleting] = useState(false)
  const videos = r.videos.filter((v) => v.status !== 'FAILED')
  return (
    <li
      id={`request-${r.id}`}
      className={cn(
        'scroll-mt-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-black/5',
        done && 'ring-emerald-200',
        focused && 'ring-2 ring-brand',
      )}
    >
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
        {!r.writing && (
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => setDeleting(true)}
            title={t('requests.delete.button')}
            aria-label={t('requests.delete.button')}
            className="ml-auto text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
      {r.writing ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" /> {t('requests.writing')}
        </p>
      ) : (
        <p className="mt-1.5 text-sm whitespace-pre-line text-muted-foreground">“{r.request}”</p>
      )}
      {!r.writing && <RequestProgress request={r} />}
      {!r.writing && r.queuePosition !== null && <QueuePlace position={r.queuePosition} />}
      {!r.writing && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Users className="size-3" />
            {t('requests.people', { count: r.people })}
          </span>
          {r.book && <span className="text-muted-foreground">· {r.book}</span>}
          {r.status !== 'DONE' && r.status !== 'DECLINED' && <RequestContactSelect request={r} />}
          {videos.length > 0 && (
            <span className="ml-auto flex flex-wrap gap-1.5">
              {videos.map((v, i) => (
                <WatchButton key={v.id} request={r} video={v} n={videos.length > 1 ? i + 1 : null} />
              ))}
            </span>
          )}
        </div>
      )}
      {!r.writing && <RequestCardFiles request={r} />}
      {r.staffNote && (
        <p className="mt-2 rounded-lg bg-brand/5 px-3 py-2 text-sm text-[#0B1C2C]">
          <span className="font-medium">{t('requests.fromTeam')} </span>
          {r.staffNote}
        </p>
      )}
      {r.comments.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1.5 rounded-lg bg-brand/5 px-3 py-2 text-sm text-[#0B1C2C]">
          <li className="flex items-center gap-1.5 text-xs font-medium">
            <MessageSquare className="size-3.5" />
            {t('requests.teamComments')}
          </li>
          {r.comments.map((c) => (
            <li key={c.id}>
              <span className="text-xs text-muted-foreground">
                {new Date(c.createdAt).toLocaleString(currentLocale(), { dateStyle: 'medium', timeStyle: 'short' })}
              </span>
              <p className="whitespace-pre-line">{c.text}</p>
            </li>
          ))}
        </ul>
      )}
      <DeleteDialog request={r} open={deleting} onOpenChange={setDeleting} />
    </li>
  )
}

/**
 * 2026-12-13: "You're #3 in line" — their own place only (never how many are in line), with
 * how the line moves said in words, not hidden in a tooltip.
 */
function QueuePlace({ position }: { position: number }) {
  const { t } = useTranslation('dashboard')
  return (
    <div className="mt-3 flex items-start gap-3 rounded-xl bg-brand/5 px-3.5 py-3 ring-1 ring-brand/15">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
        <ListOrdered className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#0B1C2C]">
          {position === 1 ? (
            t('requests.queue.next')
          ) : (
            <>
              {t('requests.queue.before')}
              <span className="text-brand tabular-nums">#{position}</span>
              {t('requests.queue.after')}
            </>
          )}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t('requests.queue.text')}</p>
      </div>
    </div>
  )
}

/** One of their own videos (a screen recording or a live session's piece), streamed with seeking. */
function WatchButton({ request: r, video, n }: { request: FeatureRequest; video: RequestVideo; n: number | null }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const { token } = useAuth()
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (video.status === 'PROCESSING')
    return (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Loader2 className="size-3 animate-spin" /> {t('requests.videoProcessing')}
      </span>
    )

  const open = () => {
    if (!token) return
    setError(null)
    setLoading(true)
    fetchRequestVideoUrl(token, video.id)
      .then(setUrl)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false))
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={open} disabled={loading} className="h-7 gap-1.5">
        {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Video className="size-3.5" />}
        {n === null ? t('requests.watch') : t('requests.watchNumbered', { n })}
      </Button>
      {error && <span className="text-destructive">{error}</span>}
      <Dialog open={url !== null} onOpenChange={(o) => !o && setUrl(null)}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{r.summary}</DialogTitle>
            <DialogDescription>{t('requests.watchHint')}</DialogDescription>
          </DialogHeader>
          {url && (
            <video controls autoPlay preload="metadata" src={url} className="max-h-[70vh] w-full rounded-lg bg-black" />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

/** "Delete this request?" — the whole request when only they asked, else only them from it. */
function DeleteDialog({
  request: r,
  open,
  onOpenChange,
}: {
  request: FeatureRequest
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation(['dashboard', 'common'])
  const remove = useDeleteFeatureRequest()
  const others = r.people - 1
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('requests.delete.title')}</DialogTitle>
          <DialogDescription>
            {others > 0 ? t('requests.delete.shared', { count: others }) : t('requests.delete.only')}
          </DialogDescription>
        </DialogHeader>
        {remove.isError && <p className="text-sm text-destructive">{remove.error.message}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => remove.mutate(r.id, { onSuccess: () => onOpenChange(false) })}
          >
            {remove.isPending && <Loader2 className="size-4 animate-spin" />}
            {others > 0 ? t('requests.delete.leave') : t('common:actions.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
