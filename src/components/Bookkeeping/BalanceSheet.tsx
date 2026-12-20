import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AccountType, Reports } from '@/api/bookkeeping/reports'
import { useAssistantEnabled } from '@/hooks/assistant/useAssistantEnabled'
import { useRenameAccount } from '@/hooks/names/useRenameAccount'
import { useMoveAccount } from '@/hooks/useMoveAccount'
import { fmtDay } from '@/lib/period'
import { useAccountMerge } from './AccountMerge'
import { ReportCard } from './ReportParts/ReportCard'
import { ReportRow } from './ReportParts/ReportRow'
import { ReportSection } from './ReportParts/ReportSection'
import { UncategorizedNote } from './ReportParts/UncategorizedNote'
import { StartsChatDialog } from './StartsChatDialog'
import { ErrorText } from '@/components/common/ErrorText'
import { OffBy } from './OffBy'

/**
 * Assets = liabilities + equity, as of the end of the period (a balance sheet has no
 * start date). A bank account is its opening balance plus everything since; a credit card
 * is a liability — what is owed on it. Retained Earnings is the net income to date.
 * Click a row for its transactions; drag it to another section (or "Move to…") to move it.
 */
export function BalanceSheet({
  reports,
  onOpenAccount,
  unread = 0,
  onOpenStatements,
}: {
  reports: Reports
  onOpenAccount?: (account: string) => void
  /** Statements we could not read (failed / need review) — a likely cause when it is off. */
  unread?: number
  onOpenStatements?: () => void
}) {
  const { t } = useTranslation(['books', 'common'])
  const bs = reports.balanceSheet
  const move = useMoveAccount()
  const merge = useAccountMerge()
  const rename = useRenameAccount()
  const assistant = useAssistantEnabled()
  // step2: the account whose starting dates the AI chat is about.
  const [startsChat, setStartsChat] = useState<{ account: string; note: string } | null>(null)
  const section = {
    onAskStarts: assistant ? (account: string, note: string) => setStartsChat({ account, note }) : undefined,
    onMerge: merge.ask,
    onRename: (from: string, to: string) => rename.mutateAsync({ from, to }),
    onOpen: onOpenAccount && ((l: { name: string }) => onOpenAccount(l.name)),
    onMove: (account: string, type: AccountType | null) => move.mutate({ account, type }),
    moved: new Set(reports.moved ?? []),
  }
  return (
    <ReportCard
      title={t('tabs.balance')}
      subtitle={bs.asOf ? t('reports.asOf', { date: fmtDay(bs.asOf) }) : t('reports.asOfLatest')}
    >
      <UncategorizedNote reports={reports} />
      {/* step8 (request #35): one column, like the income statement — assets on top, then
          liabilities and equity, each row as wide as the card (was two columns side by side). */}
      <ReportSection
        title={t('reports.section.ASSET')}
        type="ASSET"
        lines={bs.assets}
        total={bs.totalAssets}
        totalLabel={t('reports.total.ASSET')}
        empty={t('common:status.none')}
        {...section}
      />
      <ReportSection
        title={t('reports.section.LIABILITY')}
        type="LIABILITY"
        lines={bs.liabilities}
        total={bs.totalLiabilities}
        totalLabel={t('reports.total.LIABILITY')}
        empty={t('common:status.none')}
        {...section}
      />
      <ReportSection
        title={t('reports.section.EQUITY')}
        type="EQUITY"
        lines={bs.equity}
        total={bs.totalEquity}
        totalLabel={t('reports.total.EQUITY')}
        empty={t('common:status.none')}
        {...section}
      />
      <ReportRow
        label={t('reports.totalLiabEquity')}
        amount={bs.totalLiabilitiesAndEquity}
        strong
        className="mt-2 rounded-lg border-0 bg-muted/50 px-3 py-2.5"
      />
      <ErrorText error={move.error} className="mt-4" />
      <ErrorText error={merge.error} className="mt-4" />
      {merge.dialog}
      <StartsChatDialog target={startsChat} onClose={() => setStartsChat(null)} />
      {!bs.balanced &&<OffBy reports={reports} unread={unread} onOpenStatements={onOpenStatements} />}
    </ReportCard>
  )
}
