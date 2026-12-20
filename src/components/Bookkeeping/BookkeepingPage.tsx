import { useEffect, useState, type ReactNode } from 'react'
import { FileSpreadsheet, FileText, Loader2 } from 'lucide-react'
import { ACCRUAL_SOURCE } from '@/api/bookkeeping/accruals'
import { UNCLARIFIED_NAME, type ExportFormat } from '@/api/bookkeeping/ledger'
import type { Period, Reports } from '@/api/bookkeeping/reports'
import { hasProblem } from '@/api/bookkeeping/statements'
import { openFloatingChat } from '@/components/Assistant/FloatingChat'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAssistantEnabled } from '@/hooks/assistant/useAssistantEnabled'
import { useExportLedger } from '@/hooks/useExportLedger'
import { useStuck } from '@/hooks/useStuck'
import { useBookView } from '@/hooks/book-view/useBookView'
import { type BookView } from '@/hooks/book-view/keys'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { OPEN_TRANSACTION_EVENT, useFloatingChatBook } from '@/lib/floating-chat'
import { cn } from '@/lib/utils'
import { useReports } from '@/hooks/useReports'
import { useStatements } from '@/hooks/useStatements'
import type { SortState } from '@/lib/table-sort'
import { BankConnectionsCard } from './BankConnectionsCard'
import { BalanceSheet } from './BalanceSheet'
import { CommunicationPanel } from './Communication/CommunicationPanel'
import { ChartOfAccounts } from './ChartOfAccounts'
import { DebitCreditGuide } from './DebitCreditGuide'
import { GenerateBar } from './GenerateBar'
import { IncomeStatement } from './IncomeStatement'
import { LedgerDialog } from './LedgerDialog'
import { BY_DESCRIPTION, type LedgerScope } from './ledger-scope'
import { LedgerTable } from './Ledger/LedgerTable'
import { ReportPeriod } from './ReportPeriod'
import { ReportSkeleton } from './ReportParts/ReportSkeleton'
import { StatementsList } from './StatementsList/StatementsList'
import { Names } from './Names/Names'
import { Products } from './Products'
import { SchedulesPanel } from './Schedules/SchedulesPanel'
import { UploadDropzone } from './UploadDropzone'
import { ErrorText } from '@/components/common/ErrorText'

type Tab = BookView

/**
 * Bookkeeping: upload statements → the AI posts every transaction as a double entry →
 * view the ledger, the chart of accounts, income statement and balance sheet, and
 * download the whole ledger (all statements combined) as Excel or PDF.
 *
 * It works on whichever book `BookScopeProvider` names: one of the customer's companies at
 * `/dashboard/bookkeeping` (step12c, `BookkeepingRoute` + its switcher), or one business's
 * inside "My businesses" (`embedded`: that page has its own header, so this one shows only
 * its download buttons).
 */
export function BookkeepingPage({
  embedded = false,
  switcher,
}: {
  embedded?: boolean
  /** step12c: the company switcher (`BookkeepingRoute`). */
  switcher?: ReactNode
}) {
  const { t } = useTranslation(['books', 'common'])
  const statements = useStatements()
  const assistant = useAssistantEnabled()
  const exporter = useExportLedger()
  // step11 (2026-11-23): the open tab is in the URL (`/dashboard/bookkeeping/<tab>`).
  const { view: tab, setView } = useBookView(embedded)
  const [search] = useSearchParams()
  // step8: the floating chat talks to this book. step2 (2026-11-09): it is the only chat —
  // the Assistant tab is gone.
  useFloatingChatBook({})
  // step2 (2026-11-09): the tab bar stays at the top of the window while scrolling.
  const { sentinel: tabBarTop, stuck: tabBarStuck, scrollToStart } = useStuck()
  // 2026-11-11: where the sticky tab bar ENDS on screen, as `--bk-sticky-top` — the ledger's
  // top scrollbar (`StickyScrollbar`) sticks right under it. Measured: the tabs wrap to 2–3
  // rows on a phone, and the bar sits under the 64px mobile header below lg.
  const [tabBar, setTabBar] = useState<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!tabBar) return
    const root = document.documentElement
    const measure = () =>
      root.style.setProperty(
        '--bk-sticky-top',
        `${(parseFloat(getComputedStyle(tabBar).top) || 0) + tabBar.offsetHeight}px`,
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(tabBar)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      root.style.removeProperty('--bk-sticky-top')
    }
  }, [tabBar])
  const [period, setPeriod] = useState<Period>({ from: null, to: null })
  const [ledgerOpen, setLedgerOpen] = useState(false)
  const [ledgerAccount, setLedgerAccount] = useState<string | null>(null)
  const [ledgerName, setLedgerName] = useState<string | null>(null)
  // step2 (2026-11-15): a description clicked on the Names tab.
  const [ledgerDescription, setLedgerDescription] = useState<string | null>(null)
  const [ledgerSubName, setLedgerSubName] = useState<{ id: number; name: string } | null>(null)
  const [ledgerSort, setLedgerSort] = useState<SortState | null>(null)
  const [ledgerFocus, setLedgerFocus] = useState<number | null>(null)
  const [ledgerRange, setLedgerRange] = useState<Period>({ from: null, to: null })
  // step2 (2026-11-11): a statement clicked in a bank account's folder on the Names tab.
  const [ledgerStatement, setLedgerStatement] = useState<number | null>(null)
  // step8 (2026-11-11): a statement clicked on Bank feeds — the Ledger TAB opens on its rows.
  // step11 (2026-11-23): kept in the URL (`?statement=`), so a refresh stays on it.
  const ledgerTabStatement = Number(search.get('statement')) || null
  const openInLedgerTab = (id: number) => {
    setView('ledger', { statement: String(id) })
    scrollToStart()
  }

  // step8 (2026-12-17): accrual months are not uploaded statements — the ledger, its dialog and the Names
  // tab still get them (their account folders), the Statements tab does not.
  const all = statements.data ?? []
  const list = all.filter((s) => s.source !== ACCRUAL_SOURCE)
  const done = list.filter((s) => s.status === 'DONE')
  const rowCount = done.reduce((n, s) => n + s.transactionCount, 0)
  const busy = list.some((s) => s.status === 'PENDING' || s.status === 'PROCESSING')
  const unread = list.filter(hasProblem).length

  // The reports are fetched only once a report tab is opened.
  const periodValid = !period.from || !period.to || period.from <= period.to
  const reportsTab = tab === 'accounts' || tab === 'income' || tab === 'balance'
  const reports = useReports(period, { enabled: reportsTab && periodValid && done.length > 0 })

  /** The ledger popup, narrowed to an account and/or a payee, in its own order. */
  const openLedger = (scope: LedgerScope) => {
    setLedgerAccount(scope.account ?? null)
    setLedgerName(scope.name ?? null)
    setLedgerDescription(scope.description ?? null)
    setLedgerSubName(scope.subName ?? null)
    setLedgerSort(scope.sort ?? (scope.name === UNCLARIFIED_NAME ? BY_DESCRIPTION : null))
    setLedgerFocus(null)
    setLedgerRange({ from: scope.from ?? null, to: scope.to ?? null })
    setLedgerStatement(null)
    setLedgerOpen(true)
  }
  // A report row opens its account for the period the report shows.
  const openReportLedger = (scope: LedgerScope) => openLedger({ ...scope, from: period.from, to: period.to })
  const openAccount = (account: string) => openReportLedger({ account })
  const openTransaction = (id: number) => {
    setLedgerAccount(null)
    setLedgerName(null)
    setLedgerDescription(null)
    setLedgerSubName(null)
    setLedgerSort(null)
    setLedgerRange({ from: null, to: null })
    setLedgerStatement(null)
    setLedgerFocus(id)
    setLedgerOpen(true)
  }
  const openStatement = (id: number) => {
    setLedgerAccount(null)
    setLedgerName(null)
    setLedgerDescription(null)
    setLedgerSubName(null)
    setLedgerSort(null)
    setLedgerRange({ from: null, to: null })
    setLedgerFocus(null)
    setLedgerStatement(id)
    setLedgerOpen(true)
  }
  // step2 (2026-11-11): "View transaction" from the paperclip button's lists (outside this page).
  useEffect(() => {
    const onOpen = (e: Event) => openTransaction((e as CustomEvent<number>).detail)
    window.addEventListener(OPEN_TRANSACTION_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_TRANSACTION_EVENT, onOpen)
  })

  const exportButton = (format: ExportFormat, label: string, Icon: typeof FileText) => {
    const pending = exporter.isPending && exporter.variables === format
    return (
      <Button
        variant={format === 'xlsx' ? 'default' : 'outline'}
        disabled={!rowCount || exporter.isPending}
        onClick={() => exporter.mutate(format)}
        className={
          format === 'xlsx'
            ? 'h-10 gap-2 rounded-lg bg-brand px-4 text-white hover:bg-brand/85'
            : 'h-10 gap-2 rounded-lg px-4'
        }
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
        {label}
      </Button>
    )
  }

  const report = (render: (r: Reports) => ReactNode) => {
    if (!done.length) {
      return (
        <div className="rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-black/5">
          <p className="font-medium text-[#0B1C2C]">{t('page.noFigures')}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('page.noFiguresHint')}
          </p>
        </div>
      )
    }
    if (reports.error) return <ErrorText>{reports.error.message}</ErrorText>
    if (!reports.data) return <ReportSkeleton />
    return <div className={reports.isFetching ? 'opacity-60 transition-opacity' : undefined}>{render(reports.data)}</div>
  }

  return (
    <>
      {embedded ? (
        <div className="mb-6 flex flex-wrap items-center justify-end gap-2">
          {exportButton('xlsx', t('page.downloadExcel'), FileSpreadsheet)}
          {exportButton('pdf', t('page.downloadPdf'), FileText)}
        </div>
      ) : (
        <PageHeader
          above={switcher}
          title={t('page.title')}
          description={t('page.description')}
          actions={
            <>
              {exportButton('xlsx', t('page.downloadExcel'), FileSpreadsheet)}
              {exportButton('pdf', t('page.downloadPdf'), FileText)}
            </>
          }
        />
      )}
      {exporter.error && (
        <p role="alert" className="-mt-4 mb-6 text-sm text-destructive">
          {exporter.error.message}
        </p>
      )}

      <Tabs
        value={tab}
        onValueChange={(v) => {
          // The Ledger tab opened from its own tab shows every statement again.
          setView(v as Tab, { statement: null, filter: null })
          scrollToStart()
        }}
        className="gap-6"
      >
        <div ref={tabBarTop} aria-hidden className="-mb-6 h-0" />
        <div
          ref={setTabBar}
          className={cn(
            'sticky top-16 z-20 -mx-4 -my-2 px-4 py-2 transition-[background-color,box-shadow] sm:-mx-8 sm:px-8 lg:top-0',
            tabBarStuck && 'bg-[#F5F7F7]/85 shadow-[0_8px_16px_-12px_rgba(11,28,44,0.25)] backdrop-blur-md',
          )}
        >
        <TabsList className="h-auto! w-full flex-wrap justify-start gap-1 rounded-xl bg-white p-1.5 ring-1 ring-black/5 sm:w-fit">
          <TabsTrigger value="statements" className="h-9 flex-none gap-1.5 px-4">
            {t('tabs.statements')}
            {unread > 0 && (
              <span
                className="rounded-full bg-red-600 px-1.5 text-[11px] leading-[18px] font-semibold text-white"
                title={t('page.problemCount', { count: unread })}
              >
                {unread}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="ledger" className="h-9 flex-none px-4">
            {t('tabs.ledger')}
          </TabsTrigger>
          <TabsTrigger value="communications" className="h-9 flex-none px-4">
            {t('tabs.communications')}
          </TabsTrigger>
          <TabsTrigger value="accounts" className="h-9 flex-none px-4">
            {t('tabs.accounts')}
          </TabsTrigger>
          <TabsTrigger value="income" className="h-9 flex-none px-4">
            {t('tabs.income')}
          </TabsTrigger>
          <TabsTrigger value="balance" className="h-9 flex-none px-4">
            {t('tabs.balance')}
          </TabsTrigger>
          <TabsTrigger value="names" className="h-9 flex-none px-4">
            {t('tabs.names')}
          </TabsTrigger>
          <TabsTrigger value="products" className="h-9 flex-none px-4">
            {t('tabs.products')}
          </TabsTrigger>
          <TabsTrigger value="schedules" className="h-9 flex-none px-4">
            {t('tabs.schedules')}
          </TabsTrigger>
        </TabsList>
        </div>

        <TabsContent value="statements">
          <GenerateBar statements={list} />
          <div className="mb-8 grid gap-6 lg:grid-cols-5">
            <section className="lg:col-span-2">
              <h2 className="mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">{t('page.upload')}</h2>
              <UploadDropzone />
              <BankConnectionsCard className="mt-4" />
              {busy && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {t('page.readingTakes')}
                </p>
              )}
            </section>
            <section className="lg:col-span-3">
              <h2 className="mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                {t('tabs.statements')} {list.length > 0 && <span className="text-foreground">· {list.length}</span>}
              </h2>
              <StatementsList statements={list} loading={statements.isLoading} onOpenInLedger={openInLedgerTab} />
              <ErrorText error={statements.error} className="mt-2" />
            </section>
          </div>

          <DebitCreditGuide />
        </TabsContent>

        <TabsContent value="ledger">
          {/* Keyed: its statement filter is read when it mounts. */}
          <LedgerTable
            key={ledgerTabStatement ?? 'all'}
            statements={all}
            enabled={tab === 'ledger'}
            statementId={ledgerTabStatement}
          />
        </TabsContent>

        {/* step2 (2026-11-11): files live in the Names tab now — this tab is the conversations. */}
        <TabsContent value="communications">
          <CommunicationPanel onOpenAssistant={assistant ? () => openFloatingChat() : undefined} />
        </TabsContent>

        {reportsTab && <ReportPeriod value={period} onChange={setPeriod} />}

        <TabsContent value="accounts">
          {report((r) => <ChartOfAccounts reports={r} onOpenAccount={openAccount} />)}
        </TabsContent>
        <TabsContent value="income">
          {report((r) => <IncomeStatement reports={r} onOpen={openReportLedger} />)}
        </TabsContent>
        <TabsContent value="balance">
          {report((r) => (
            <BalanceSheet
              reports={r}
              onOpenAccount={openAccount}
              unread={unread}
              onOpenStatements={() => setView('statements', { statement: null, filter: null })}
            />
          ))}
        </TabsContent>
        <TabsContent value="names">
          <Names
            onOpenName={(name) => openLedger({ name })}
            onOpenDescription={(name, description, sub) =>
              openLedger({ name, description, subName: sub ? { id: sub.id, name: sub.name } : undefined })
            }
            onOpenSubName={(name, subName) => openLedger({ name, subName })}
            statements={all}
            onViewTransaction={openTransaction}
            onOpenStatement={openStatement}
          />
        </TabsContent>
        <TabsContent value="products">
          <Products />
        </TabsContent>
        <TabsContent value="schedules">
          <SchedulesPanel />
        </TabsContent>
      </Tabs>

      <LedgerDialog
        open={ledgerOpen}
        onOpenChange={setLedgerOpen}
        statements={all}
        account={ledgerAccount}
        onAccountChange={setLedgerAccount}
        focusId={ledgerFocus}
        onFocusChange={setLedgerFocus}
        name={ledgerName}
        onNameChange={setLedgerName}
        description={ledgerDescription}
        onDescriptionChange={setLedgerDescription}
        subName={ledgerSubName}
        onSubNameChange={setLedgerSubName}
        defaultSort={ledgerSort}
        range={ledgerRange}
        onRangeChange={setLedgerRange}
        statementId={ledgerStatement}
      />
    </>
  )
}
