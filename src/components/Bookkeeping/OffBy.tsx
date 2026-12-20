import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Reports } from '@/api/bookkeeping/reports'
import { openFloatingChat } from '@/components/Assistant/FloatingChat'
import { Button } from '@/components/ui/button'
import { useAssistantEnabled } from '@/hooks/assistant/useAssistantEnabled'
import { money } from '@/lib/money'
import { fmtDay } from '@/lib/period'

/**
 * step8: the balance sheet is off — by how much, what that means, and what in THIS book
 * most likely caused it (each with a way to fix it), instead of one fixed sentence.
 */
export function OffBy({
  reports,
  unread,
  onOpenStatements,
}: {
  reports: Reports
  unread: number
  onOpenStatements?: () => void
}) {
  const { t } = useTranslation(['books', 'common'])
  const assistant = useAssistantEnabled()
  const bs = reports.balanceSheet
  const off = bs.totalAssets - bs.totalLiabilitiesAndEquity
  const lines = [...bs.assets, ...bs.liabilities, ...bs.equity]
  const broken = lines.filter((l) => (l.starts?.length ?? 0) > 1).map((l) => l.name)
  const causes: string[] = []
  if (unread) causes.push(t('offBy.unread', { count: unread }))
  if (broken.length) causes.push(t('offBy.broken', { count: broken.length, names: broken.join(', ') }))
  if (reports.uncategorized.count) causes.push(t('offBy.uncategorized', { count: reports.uncategorized.count }))
  return (
    <div className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
      <p className="font-semibold">
        {t(off > 0 ? 'offBy.titleAssets' : 'offBy.titleLiabilities', { amount: money(Math.abs(off)) })}
      </p>
      <p className="mt-1">
        {t('offBy.why')}
      </p>
      {causes.length ? (
        <>
          <p className="mt-2 font-medium">{t('offBy.likely')}</p>
          <ul className="mt-0.5 list-disc pl-5">
            {causes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-2">{t('offBy.noCause')}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {!!unread && onOpenStatements && (
          <Button size="sm" variant="outline" onClick={onOpenStatements}>
            {t('offBy.seeStatements')}
          </Button>
        )}
        {assistant && (
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              openFloatingChat(
                bs.asOf
                  ? t('offBy.askAsOf', { amount: money(Math.abs(off)), date: fmtDay(bs.asOf) })
                  : t('offBy.ask', { amount: money(Math.abs(off)) }),
              )
            }
          >
            <Sparkles className="size-4" /> {t('offBy.askAi')}
          </Button>
        )}
      </div>
    </div>
  )
}
