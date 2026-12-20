import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Lightbulb, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { INCOMPLETE, type FeatureRequest, type FeatureType } from '@/api/featureRequests'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useFeatureRequests } from '@/hooks/feature-requests/useFeatureRequests'
import { cn } from '@/lib/utils'
import { ReportDialog } from './ReportDialog'
import { ErrorText } from '@/components/common/ErrorText'
import { RequestCard } from './RequestCard'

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
        <ErrorText>{requests.error.message}</ErrorText>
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
