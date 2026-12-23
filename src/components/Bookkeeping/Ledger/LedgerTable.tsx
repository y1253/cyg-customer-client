import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { ChevronsDownUp, ChevronsUpDown, Columns3, FilePlus2, RotateCcw, Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LedgerPageRow, LedgerQuery, LedgerTransaction } from '@/api/bookkeeping/ledger'
import type { Statement } from '@/api/bookkeeping/statements'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useOpenStatementFile } from '@/hooks/statements/useOpenStatementFile'
import { useCustomColumns } from '@/hooks/custom-columns/useCustomColumns'
import { useLedgerColumns } from '@/hooks/useLedgerColumns'
import { useDebounced } from '@/hooks/useDebounced'
import { useLedgerPages } from '@/hooks/ledger/useLedgerPages'
import { useLedgerSummary } from '@/hooks/ledger/useLedgerSummary'
import { useDuplicateSplit } from '@/hooks/splits/useDuplicateSplit'
import { useTableControls, type SortState } from '@/lib/table-sort'
import { cn } from '@/lib/utils'
import { currentLocale } from '@/i18n'
import { CustomColumnsDialog, type ColumnsDialogStart } from '../CustomColumnsDialog'
import { NameRuleDialog } from '../NameRuleDialog/NameRuleDialog'
import { AccrualDialog } from '../AccrualDialog/AccrualDialog'
import { StickyScrollbar } from '../StickyScrollbar'
import { TransactionAttachmentsDialog } from '../TransactionAttachmentsDialog'
import { folderOf, groupByAccount } from '../statement-folders'
import { ErrorText } from '@/components/common/ErrorText'
import { LedgerHeaders } from './LedgerHeaders'
import { SplitRow } from './SplitRow'
import { ExpandedFamilyRows } from './ExpandedFamilyRows'
import { OutsidePartRow } from './OutsidePartRow'
import { SplitPartBadge } from './SplitPartBadge'
import { TransactionRow } from './TransactionRow'
import { LedgerFooter } from './LedgerFooter'
import { LedgerFilterChips } from './LedgerFilterChips'
import { LedgerSourceChips } from './LedgerSourceChips'
import { PHONE } from './ledger-columns'

/**
 * The ledger in the firm's own columns: date (posting, with the pending date under it), name,
 * description, amount, debit, credit, statement — plus the customer's own columns (step8) —
 * in the customer's order and widths (see `MD`). The bank account sits on one side of every row and the AI-chosen
 * account on the other (the offset), shown as a chip.
 * A transaction's NAME and its CATEGORY (the offset chip) can be clicked to change them —
 * for that row only, or always for that payee (`NameRuleDialog`).
 * `account` limits it to the rows posted to one account (from the chart of accounts).
 * A statement's printed starting balance comes as its own shaded row (`kind: 'opening'`).
 * A transaction can be SPLIT by hand (hover → Split) or by a split rule (step9 part 4, "from <rule>"): each split
 * (`kind: 'split'`) sits under it with its own name and category, and the transaction shows what is left.
 * Each transaction's splits fold away on their own (the chip with their count) or all at once; folded, it shows
 * its full bank amount again (view only — downloads always include them). The net change is the same either way.
 * A split's name can be clicked to change it.
 * The paperclip on a transaction opens its receipts, cheques and voice notes; `focusId`
 * shows one transaction only (from "View transaction" on an attachment); `name` the rows of
 * one payee (from the Names tab or the income statement).
 * step11 (2026-11-23): fetched page by page from the server (`useLedgerPages`), which also
 * searches, filters, sorts and totals it — the next 100 transactions load as the end comes
 * into view, and the footer totals cover every row. Each column header sorts and filters its own column
 * (`ColumnHeader`); a transaction moves together with its tax lines and splits, judged by
 * the transaction itself.
 */
export function LedgerTable({
  statements,
  enabled = true,
  account,
  onClearAccount,
  focusId,
  onClearFocus,
  name,
  onClearName,
  defaultSort = null,
  from = null,
  to = null,
  onClearRange,
  statementId: initialStatementId = null,
  description = null,
  onClearDescription,
  subName = null,
  onClearSubName,
}: {
  statements: Statement[]
  /** step11 (2026-11-23): fetch only while shown (the Ledger tab, the open popup). */
  enabled?: boolean
  account?: string | null
  onClearAccount?: () => void
  focusId?: number | null
  onClearFocus?: () => void
  /** Only this payee's transactions ("Unclarified name" = the rows with none). */
  name?: string | null
  onClearName?: () => void
  /** The order it opens in (e.g. by name, from the income statement); null = newest first. */
  defaultSort?: SortState | null
  /** Only rows dated in this period (date-only ISO, either end open) — a report drill-down. */
  from?: string | null
  to?: string | null
  onClearRange?: () => void
  /** step2 (2026-11-11): open on one statement's rows (a statement clicked on the Names tab). */
  statementId?: number | null
  /** step2 (2026-11-15): only the transactions with this description (clicked on the Names tab). */
  description?: string | null
  onClearDescription?: () => void
  /** step9: only the rows of this sub-name (and their tax lines), from the Names tab popup. */
  subName?: { id: number; name: string } | null
  onClearSubName?: () => void
}) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const [query, setQuery] = useState('')
  // step11 (2026-11-23): the search runs on the server — sent once typing pauses.
  const searched = useDebounced(query.trim(), 300)
  const [statementId, setStatementId] = useState<number | 'all'>(initialStatementId ?? 'all')
  // The account folder picked above the ledger; its statements' chips show under it.
  const [folderName, setFolderName] = useState<string | 'all'>(() => {
    const s = initialStatementId == null ? null : statements.find((x) => x.id === initialStatementId)
    return (s && folderOf(s)) ?? 'all'
  })
  const controls = useTableControls(defaultSort)
  // The transactions whose split rows are folded away.
  const [collapsed, setCollapsed] = useState<ReadonlySet<number>>(new Set())
  const [editing, setEditing] = useState<LedgerTransaction | null>(null)
  // step8 (2026-12-17): "Add accrual" (null = a new one) and the accrual being edited.
  const [accrualOpen, setAccrualOpen] = useState(false)
  const [accrual, setAccrual] = useState<LedgerPageRow | null>(null)
  const openAccrual = (row: LedgerPageRow | null) => {
    setAccrual(row)
    setAccrualOpen(true)
  }
  // step2 (2026-11-15): Split adds a $0.00 split in place; its amount field takes the focus.
  const duplicate = useDuplicateSplit()
  const [newSplitId, setNewSplitId] = useState<number | null>(null)
  const [splitError, setSplitError] = useState<string | null>(null)
  // step8 (2026-12-18, request #29): Split asks how many — that many identical $0.00 rows.
  const addSplit = (id: number, parentId: number, count = 1) => {
    setSplitError(null)
    setCollapsed((s) => {
      if (!s.has(parentId)) return s
      const next = new Set(s)
      next.delete(parentId)
      return next
    })
    duplicate.mutate(
      { id, count },
      {
        onSuccess: (made) => setNewSplitId(made.id),
        onError: (e) => setSplitError(e.message),
      },
    )
  }
  const [attaching, setAttaching] = useState<LedgerTransaction | null>(null)
  const openStatementFile = useOpenStatementFile()
  const [openError, setOpenError] = useState<string | null>(null)

  const done = statements.filter((s) => s.status === 'DONE')
  const folders = useMemo(() => groupByAccount(statements.filter((s) => s.status === 'DONE')), [statements])
  const folder = folderName === 'all' ? null : (folders.find((f) => f.account === folderName) ?? null)
  // One account: its statements are the chips, as before. Several: pick an account first.
  const statementChips = folders.length > 1 ? (folder?.statements ?? []) : done

  // step11 (2026-11-23, user's request): filtered, searched, sorted, totalled and paged on
  // the server (`GET transactions/page` + `/summary`) — the browser holds only the pages
  // scrolled through. Folding every family sorts / filters Amount on the full bank amount.
  // A fresh object each render is fine: React Query compares query keys by value.
  const allFolded = collapsed.size > 0 && !subName
  const ledgerQuery: LedgerQuery = {
    q: searched || undefined,
    statementIds: statementId !== 'all' ? [statementId] : folder ? folder.statements.map((s) => s.id) : null,
    account,
    focusId,
    name,
    description,
    subNameId: subName?.id ?? null,
    from,
    to,
    filters: controls.filters,
    sort: controls.sort,
    folded: allFolded,
  }
  // step8 (2026-12-22, request #43): an account's ledger keeps only its OWN parts of a split.
  // Each says "Part 2 of 3"; its badge opens that family's other parts (fetched on their own),
  // "Show all split parts" asks the server for every family's (`expand: 'all'`). Those other
  // parts are muted, read-only and never in the total. The fold below does not apply here.
  const partsView = !!account
  const [allParts, setAllParts] = useState(false)
  const [openParts, setOpenParts] = useState<ReadonlySet<number>>(new Set())
  const pages = useLedgerPages(partsView && allParts ? { ...ledgerQuery, expand: 'all' } : ledgerQuery, { enabled })
  const summary = useLedgerSummary(ledgerQuery, { enabled })
  const loading = pages.isPending || summary.isPending
  const transactions = useMemo(() => pages.data?.pages.flatMap((p) => p.rows) ?? [], [pages.data])
  // A split rule's own ledger is nothing but its splits: never fold them there.
  const isAgency = summary.data?.isAgency ?? false
  // Per transaction: its split rows on the pages loaded (a page never cuts a family).
  const family = useMemo(() => {
    const m = new Map<number, { rows: LedgerTransaction[] }>()
    for (const t of transactions) {
      if (t.kind !== 'split') continue
      const top = t.splitOfId ?? t.id
      const f = m.get(top) ?? { rows: [] }
      f.rows.push(t)
      m.set(top, f)
    }
    return m
  }, [transactions])
  const isOpen = (id: number) => isAgency || !collapsed.has(id)
  // Folded, a transaction shows its full bank amount again (`fullAmount`, from the server).
  const shownAmount = (t: LedgerPageRow) => (!t.kind && !isOpen(t.id) ? (t.fullAmount ?? t.amount) : t.amount)
  const toggle = (id: number) =>
    setCollapsed((s) => {
      const next = new Set(s)
      if (!next.delete(id)) next.add(id)
      return next
    })
  const anyOpen = [...family.keys()].some((id) => !collapsed.has(id))

  const custom = useCustomColumns()
  const customColumns = useMemo(() => custom.data?.columns ?? [], [custom.data])
  const customById = useMemo(() => new Map(customColumns.map((c) => [c.id, c])), [customColumns])
  const customIds = useMemo(() => customColumns.map((c) => c.id), [customColumns])
  const layout = useLedgerColumns(customIds)
  const [columnsOpen, setColumnsOpen] = useState(false)
  // step9 part 3: the "+" header opens the add form, a column's header its own form.
  const [columnsStart, setColumnsStart] = useState<ColumnsDialogStart>(null)
  // A new key per opening: the dialog starts on `columnsStart` afresh.
  const [columnsKey, setColumnsKey] = useState(0)
  const openColumns = (start: ColumnsDialogStart) => {
    setColumnsStart(start)
    setColumnsKey((k) => k + 1)
    setColumnsOpen(true)
  }
  /** A row as the column editor lists an answer to fix: "2026-03-04 · Walmart" (rows loaded so far). */
  const rowLabel = (id: number) => {
    const t = transactions.find((x) => x.id === id && !x.kind)
    return t ? [t.postingDate ?? t.pendingDate, t.name ?? t.description].filter(Boolean).join(' · ') : undefined
  }

  // Folded split rows are hidden here (view only); a sub-name's or a split rule's ledger never folds.
  const shown = transactions.filter(
    (t) => subName !== null || isAgency || partsView || t.kind !== 'split' || !collapsed.has(t.splitOfId ?? t.id),
  )
  const hasParts = partsView && transactions.some((t) => t.splitPart)
  const partOpen = (topId: number) => allParts || openParts.has(topId)
  const toggleParts = (topId: number) => {
    if (allParts) {
      // From "all": every family loaded stays open except this one.
      setAllParts(false)
      setOpenParts(new Set(transactions.flatMap((t) => (t.splitPart && t.splitPart.topId !== topId ? [t.splitPart.topId] : []))))
      return
    }
    setOpenParts((s) => {
      const next = new Set(s)
      if (!next.delete(topId)) next.add(topId)
      return next
    })
  }
  // One row of the table (`joined` = no divider under it).
  const renderRow = (t: LedgerPageRow, joined: boolean) => {
    const part = partsView ? t.splitPart : undefined
    const partBadge = part && (
      <SplitPartBadge part={part} open={partOpen(part.topId)} onToggle={() => toggleParts(part.topId)} />
    )
    const highlight = !!part && !t.outside && partOpen(part.topId)
    if (t.outside) return <OutsidePartRow key={t.key} t={t} joined={joined} order={layout.order} partBadge={partBadge} />
    if (t.kind === 'split') {
      return (
        <SplitRow
          key={t.key}
          t={t}
          focus={t.id === newSplitId}
          joined={joined}
          order={layout.order}
          customById={customById}
          answers={custom.data?.answers[t.id]}
          onSplit={(count) => addSplit(t.id, t.splitOfId!, count)}
          onAttach={() => setAttaching(t)}
          onEditName={() => setEditing(t)}
          partBadge={partBadge}
          highlight={highlight}
        />
      )
    }
    return (
      <TransactionRow
        key={t.key}
        t={t}
        joined={joined}
        kids={t.kind || partsView ? 0 : (family.get(t.id)?.rows.length ?? 0)}
        open={isOpen(t.id)}
        isAgency={isAgency}
        amount={shownAmount(t)}
        order={layout.order}
        customById={customById}
        answers={custom.data?.answers[t.id]}
        splitPending={duplicate.isPending}
        onToggle={() => toggle(t.id)}
        onOpenStatement={() => {
          setOpenError(null)
          openStatementFile(t.statementId).catch((e: Error) => setOpenError(e.message))
        }}
        onAttach={() => setAttaching(t)}
        onSplit={(count) => addSplit(t.id, t.id, count)}
        onEdit={() => setEditing(t)}
        onEditAccrual={() => openAccrual(t)}
        partBadge={partBadge}
        highlight={highlight}
      />
    )
  }
  // The rows in order; in an account's ledger a family opened by its badge is one block.
  const blocks: Array<{ key: string; topId: number | null; rows: LedgerPageRow[] }> = []
  for (const t of shown) {
    const top = partsView && !allParts && t.splitPart && openParts.has(t.splitPart.topId) ? t.splitPart.topId : null
    const last = blocks[blocks.length - 1]
    if (top !== null && last?.topId === top) last.rows.push(t)
    else blocks.push({ key: t.key, topId: top, rows: [t] })
  }
  // Joined to the next row: a split under its transaction, or (account view) the same family.
  const joinedTo = (t: LedgerPageRow, next: LedgerPageRow | undefined) =>
    !!next &&
    (partsView ? !!t.splitPart && next.splitPart?.topId === t.splitPart.topId : next.kind === 'split')
  // The footer covers every row the query keeps, loaded or not (the net change is the same
  // folded or not). With foreign statements, the home-currency net too.
  const net = summary.data?.net ?? 0
  const homeNet = summary.data?.homeNet ?? null
  const splitCount = summary.data?.splitCount ?? 0
  const txCount = summary.data?.txCount ?? 0
  const allTx = summary.data?.allTx ?? 0
  const hasMore = !!pages.hasNextPage
  // The next page loads as the last row nears the screen.
  const [sentinel, setSentinel] = useState<HTMLTableRowElement | null>(null)
  const { fetchNextPage, isFetchingNextPage } = pages
  useEffect(() => {
    if (!sentinel || !hasMore) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !isFetchingNextPage) void fetchNextPage()
      },
      { rootMargin: '600px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [sentinel, hasMore, isFetchingNextPage, fetchNextPage])

  // The table's own sideways scroller (shadcn's `table-container`), mirrored at the top of
  // the screen by `StickyScrollbar`. Looked up after each render: the table comes and goes
  // with loading / an empty ledger.
  const [card, setCard] = useState<HTMLDivElement | null>(null)
  const [scroller, setScroller] = useState<HTMLElement | null>(null)
  const hasTable = !loading && transactions.length > 0
  useEffect(() => {
    // It reads the DOM React has just committed — what an effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScroller(hasTable ? (card?.querySelector<HTMLElement>('[data-slot="table-container"]') ?? null) : null)
  }, [card, hasTable])

  return (
    // overflow-CLIP, not hidden: a hidden box is a scroll container, and the sticky top
    // scrollbar inside it would stick to it instead of the screen.
    <div ref={setCard} className="overflow-clip rounded-2xl bg-white ring-1 ring-black/5">
      <div className="flex flex-col gap-3 border-b px-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-5 sm:py-4">
        <div className="relative w-full shrink-0 sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('table.searchPlaceholder')}
            className="h-10 pl-9"
          />
        </div>
        <LedgerFilterChips
          account={account}
          onClearAccount={onClearAccount}
          name={name}
          onClearName={onClearName}
          subName={subName}
          onClearSubName={onClearSubName}
          description={description}
          onClearDescription={onClearDescription}
          from={from}
          to={to}
          onClearRange={onClearRange}
          focusId={focusId}
          onClearFocus={onClearFocus}
          controls={controls}
          defaultSort={defaultSort}
        />
        <LedgerSourceChips
          folders={folders}
          folder={folder}
          statementChips={statementChips}
          statementId={statementId}
          onPickFolder={(id) => {
            setFolderName(id)
            setStatementId('all')
          }}
          onPickStatement={setStatementId}
        />
        <div className="flex shrink-0 flex-wrap gap-2 sm:ml-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => openAccrual(null)}
            className="h-9 gap-1.5"
            title={tr('accrual.addTitle')}
          >
            <FilePlus2 className="size-4" /> {tr('accrual.add')}
          </Button>
          {layout.customized && (
            <Button
              variant="ghost"
              size="sm"
              onClick={layout.reset}
              className="hidden h-9 gap-1.5 text-muted-foreground md:inline-flex"
              title={tr('table.resetColumnsTitle')}
            >
              <RotateCcw className="size-4" /> {tr('table.resetColumns')}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => openColumns(null)}
            className="h-9 gap-1.5"
            title={tr('table.yourColumnsTitle')}
          >
            <Columns3 className="size-4" /> {tr('table.yourColumns')}
          </Button>
        {hasParts && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setAllParts((a) => !a)
              setOpenParts(new Set())
            }}
            className="h-9 shrink-0 gap-1.5"
            title={allParts ? tr('table.collapsePartsTitle') : tr('table.expandPartsTitle')}
          >
            {allParts ? <ChevronsDownUp className="size-4" /> : <ChevronsUpDown className="size-4" />}
            {allParts ? tr('table.collapseParts') : tr('table.expandParts')}
          </Button>
        )}
        {family.size > 0 && !isAgency && !partsView && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCollapsed(anyOpen ? new Set(family.keys()) : new Set())}
            className="h-9 shrink-0 gap-1.5"
            title={
              anyOpen ? tr('table.collapseAllTitle') : tr('table.expandAllTitle')
            }
          >
            {anyOpen ? <ChevronsDownUp className="size-4" /> : <ChevronsUpDown className="size-4" />}
            {anyOpen ? tr('table.collapseAll') : tr('table.expandAll')}
          </Button>
        )}
        </div>
      </div>
      {openError && <ErrorText className="border-b px-3 py-2 sm:px-5">{openError}</ErrorText>}
      {splitError && <ErrorText className="border-b px-3 py-2 sm:px-5">{splitError}</ErrorText>}
      {(pages.error ?? summary.error) && (
        <ErrorText className="border-b px-3 py-2 sm:px-5">{(pages.error ?? summary.error)!.message}</ErrorText>
      )}

      {loading ? (
        <div className="flex flex-col gap-2 p-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-9" />
          ))}
        </div>
      ) : !allTx ? (
        <div className="px-6 py-16 text-center">
          <p className="font-medium text-[#0B1C2C]">{tr('table.emptyTitle')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tr('table.emptyText')}</p>
        </div>
      ) : (
        <>
        <StickyScrollbar target={scroller} />
        {/* step9: fits the card until the customer resizes a column; only then may it scroll. */}
        <Table
          className={cn('table-fixed', layout.fit ? 'w-full' : 'md:w-(--tw) md:min-w-full')}
          style={layout.fit ? undefined : ({ '--tw': `calc(${layout.total}px + 2.5rem)` } as CSSProperties)}
        >
          <colgroup>
            {layout.order.map((id) => (
              <col
                key={id}
                className={cn(id in PHONE ? PHONE[id] : 'hidden md:table-column', 'md:w-(--w)')}
                style={{ '--w': layout.colWidth(id) } as CSSProperties}
              />
            ))}
            {/* step9 part 3: the "+" (add a column) — a narrow last column. */}
            <col className="hidden md:table-column md:w-10" />
          </colgroup>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              <LedgerHeaders
                layout={layout}
                controls={controls}
                customById={customById}
                onEditColumn={(id) => openColumns({ editId: id })}
              />
              <TableHead className="hidden px-1 text-center md:table-cell">
                <button
                  type="button"
                  onClick={() => openColumns({ add: true })}
                  title={tr('table.addColumnTitle')}
                  aria-label={tr('table.addColumn')}
                  className="inline-flex size-7 items-center justify-center rounded-full border border-dashed border-brand/60 text-brand transition-colors hover:border-solid hover:bg-brand hover:text-white focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
                >
                  <Plus className="size-4" />
                </button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {blocks.map((b, i) =>
              b.topId !== null ? (
                <ExpandedFamilyRows key={`fam-${b.key}`} topId={b.topId} kept={b.rows} render={renderRow} />
              ) : (
                renderRow(b.rows[0], joinedTo(b.rows[0], blocks[i + 1]?.rows[0]))
              ),
            )}
            {hasMore && (
              <TableRow key={`more-${transactions.length}`} ref={setSentinel} className="hover:bg-transparent">
                <TableCell colSpan={layout.order.length + 1} className="py-4 text-center text-xs text-muted-foreground">
                  {tr('table.loadingMore', {
                    shown: transactions.length.toLocaleString(currentLocale()),
                    total: (txCount + splitCount).toLocaleString(currentLocale()),
                  })}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          <LedgerFooter
            order={layout.order}
            net={net}
            homeNet={homeNet}
            txCount={txCount}
            allTx={allTx}
            splitCount={splitCount}
          />
        </Table>
        </>
      )}

      <NameRuleDialog
        target={editing && { kind: 'transaction', view: editing }}
        onOpenChange={(o) => !o && setEditing(null)}
      />
      <TransactionAttachmentsDialog transaction={attaching} onOpenChange={(o) => !o && setAttaching(null)} />
      <AccrualDialog open={accrualOpen} accrual={accrual} onOpenChange={setAccrualOpen} />
      <CustomColumnsDialog
        key={columnsKey}
        open={columnsOpen}
        onOpenChange={setColumnsOpen}
        start={columnsStart}
        rowLabel={rowLabel}
      />

    </div>
  )
}
