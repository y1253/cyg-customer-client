import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type CommChannel } from '@/api/communications'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCommThread } from '@/hooks/communications/useCommThread'
import { useIntake } from '@/hooks/useIntake'
import { ErrorText } from '@/components/common/ErrorText'
import { Bubble } from './Bubble'
import { channelInfo } from './channels'

export function Thread({
  channel,
  onBack,
  onOpenAssistant,
}: {
  channel: CommChannel
  onBack: () => void
  onOpenAssistant?: () => void
}) {
  const { t } = useTranslation(['books', 'common'])
  const info = channelInfo(channel)
  const { label, icon: Icon } = info
  const intake = useIntake()
  // step12c: only point at calling while calling the AI actually works.
  const empty = channel === 'VOICE' && intake.data?.voice ? t('comm.noCallsCall') : info.empty
  const q = useCommThread(channel)
  const scroller = useRef<HTMLDivElement>(null)
  // Oldest at the top, like a phone; the pages come newest first.
  const items = (q.data?.pages ?? []).flatMap((p) => p.items).reverse()
  const [openError, setOpenError] = useState<string | null>(null)

  // Land at the newest message; keep the view still when older ones are added above.
  const height = useRef(0)
  const pages = q.data?.pages.length ?? 0
  const first = useRef(true)
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el || !pages) return
    if (first.current) {
      el.scrollTop = el.scrollHeight
      first.current = false
    } else if (height.current) {
      el.scrollTop += el.scrollHeight - height.current
    }
    height.current = el.scrollHeight
  }, [pages])

  const loadOlder = () => {
    if (scroller.current) height.current = scroller.current.scrollHeight
    void q.fetchNextPage()
  }

  return (
    <div className="flex h-[70vh] min-h-96 flex-col">
      <header className="flex items-center gap-2 border-b px-3 py-2.5">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onBack} aria-label={t('comm.back')}>
          <ArrowLeft className="size-4" />
        </Button>
        <Icon className="size-4 text-[#1f8f86]" />
        <h3 className="text-sm font-semibold text-[#0B1C2C]">{label}</h3>
        {onOpenAssistant && (
          <Button variant="outline" size="sm" className="ml-auto" onClick={onOpenAssistant}>
            {t('comm.continue')}
          </Button>
        )}
      </header>
      <div
        ref={scroller}
        className="flex flex-1 flex-col gap-2 overflow-y-auto bg-muted/30 px-3 py-4"
        onScroll={(e) => {
          if (e.currentTarget.scrollTop < 80 && q.hasNextPage && !q.isFetchingNextPage) loadOlder()
        }}
      >
        {q.hasNextPage && (
          <Button variant="ghost" size="sm" className="self-center" disabled={q.isFetchingNextPage} onClick={loadOlder}>
            {q.isFetchingNextPage ? t('common:status.loading') : t('comm.loadEarlier')}
          </Button>
        )}
        {q.isLoading && <Skeleton className="h-16 w-2/3" />}
        {!q.isLoading && !items.length && (
          <p className="m-auto text-sm text-muted-foreground">{empty}</p>
        )}
        {items.map((m) => (
          <Bubble key={m.key} m={m} onError={setOpenError} />
        ))}
      </div>
      {(q.error || openError) && (
        <ErrorText className="border-t px-4 py-2">{q.error?.message ?? openError}</ErrorText>
      )}
    </div>
  )
}
