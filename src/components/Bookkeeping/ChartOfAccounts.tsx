import { useTranslation } from 'react-i18next'
import type { AccountType, Reports } from '@/api/bookkeeping/reports'
import { Table, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useRenameAccount } from '@/hooks/names/useRenameAccount'
import { useMoveAccount } from '@/hooks/useMoveAccount'
import { periodLabel } from '@/lib/period'
import { useAccountMerge } from './AccountMerge'
import { ReportCard } from './ReportParts/ReportCard'
import { UncategorizedNote } from './ReportParts/UncategorizedNote'
import { ErrorText } from '@/components/common/ErrorText'
import { ChartGroup } from './ChartGroup'

const GROUPS: AccountType[] = ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE']

/**
 * Every account with what was posted to it in the period — e.g. the total paid for
 * office supplies. Clicking an account with activity opens its ledger. An account can be
 * dragged to another section (or "Move to…"), e.g. from Assets to Liabilities; the
 * reports follow at once.
 */
export function ChartOfAccounts({ reports, onOpenAccount }: { reports: Reports; onOpenAccount: (name: string) => void }) {
  const { t } = useTranslation(['books', 'common'])
  const move = useMoveAccount()
  const moved = new Set(reports.moved ?? [])
  const onMove = (account: string, type: AccountType | null) => move.mutate({ account, type })
  const merge = useAccountMerge()
  const rename = useRenameAccount()
  const onRename = (from: string, to: string) => rename.mutateAsync({ from, to })
  return (
    <ReportCard title={t('tabs.accounts')} subtitle={periodLabel(reports.from, reports.to)}>
      <UncategorizedNote reports={reports} />
      <div className="-mx-5 -mb-4">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">{t('chart.account')}</TableHead>
              <TableHead className="w-32 text-right">{t('chart.transactions')}</TableHead>
              <TableHead className="w-40 pr-5 text-right">{t('chart.balance')}</TableHead>
            </TableRow>
          </TableHeader>
          {GROUPS.map((type) => (
            <ChartGroup
              key={type}
              type={type}
              accounts={reports.accounts.filter((a) => a.type === type)}
              moved={moved}
              onOpen={onOpenAccount}
              onMove={onMove}
              onMerge={merge.ask}
              onRename={onRename}
            />
          ))}
        </Table>
      </div>
      <ErrorText error={move.error} className="mt-4" />
      <ErrorText error={merge.error} className="mt-4" />
      {merge.dialog}
      <p className="mt-6 text-xs text-muted-foreground">
        {t('chart.help')}
      </p>
    </ReportCard>
  )
}
