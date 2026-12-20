import { useState } from 'react'
import { Bug, CheckCircle2, Lightbulb, Loader2, MessageSquare, Trash2, Users, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type FeatureRequest, type FeatureType } from '@/api/featureRequests'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'
import { RequestContactSelect } from './RequestContactSelect'
import { RequestCardFiles } from './RequestCardFiles'
import { RequestProgress } from './RequestProgress'
import { DeleteRequestDialog } from './DeleteRequestDialog'
import { QueuePlace } from './QueuePlace'
import { WatchButton } from './WatchButton'

const TYPE_CLASS: Record<FeatureType, string> = {
  BUG: 'border-rose-200 bg-rose-50 text-rose-700',
  FEATURE: 'border-violet-200 bg-violet-50 text-violet-700',
}

export function RequestCard({ request: r, focused }: { request: FeatureRequest; focused: boolean }) {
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
      <DeleteRequestDialog request={r} open={deleting} onOpenChange={setDeleting} />
    </li>
  )
}
