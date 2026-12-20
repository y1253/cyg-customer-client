import { useTranslation } from 'react-i18next'
import type { Reports } from '@/api/bookkeeping/reports'
import { money } from '@/lib/money'

/** The figures are only as complete as the AI's categories — say so when some are missing. */
export function UncategorizedNote({ reports }: { reports: Reports }) {
  const { t } = useTranslation(['books', 'common'])
  const { count, amount } = reports.uncategorized
  if (!count) return null
  return (
    <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
      {t('reports.uncategorized', { count, amount: money(amount) })}
    </p>
  )
}
