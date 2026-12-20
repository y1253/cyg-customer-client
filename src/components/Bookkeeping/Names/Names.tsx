import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchState } from '@/hooks/book-view/useSearchState'
import { Landmark, CreditCard, Inbox } from 'lucide-react'
import { UNCLARIFIED_NAME } from '@/api/bookkeeping/ledger'
import { ruleConflictOf, type ContainsRule, type LedgerName, type NameGroup, type NameRuleRef, type NameType, type SubName, type MergeEnd, type NamesPage } from '@/api/bookkeeping/names'
import type { Statement } from '@/api/bookkeeping/statements'
import { type SplitGroup, type TaxAgency } from '@/api/bookkeeping/tax'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useDeleteAgency } from '@/hooks/useDeleteAgency'
import { useNameAgencies } from '@/hooks/useNameAgencies'
import { useNamesPages } from '@/hooks/names/useNamesPages'
import { useUnrecognized } from '@/hooks/names/useUnrecognized'
import { useDebounced } from '@/hooks/useDebounced'
import { useSetSubNameParent } from '@/hooks/splits/useSetSubNameParent'
import { useSetSubNameSettings } from '@/hooks/splits/useSetSubNameSettings'
import { useAttachments } from '@/hooks/attachments/useAttachments'
import { accountEntries, countsByName, EMPTY_COUNTS, nameKey, UNSORTED } from '@/lib/name-files'
import { useResetNameRule } from '@/hooks/names/useResetNameRule'
import { useSaveNameRule } from '@/hooks/names/useSaveNameRule'
import { localGroup } from '@/hooks/names/keys'
import { useDeleteNameGroup } from '@/hooks/names/useDeleteNameGroup'
import { useSaveNameGroup } from '@/hooks/names/useSaveNameGroup'
import { useSetNameGroup } from '@/hooks/names/useSetNameGroup'
import { useSaveAgency } from '@/hooks/useSaveAgency'
import { useDeleteSplitGroup } from '@/hooks/split-groups/useDeleteSplitGroup'
import { useSaveSplitGroup } from '@/hooks/split-groups/useSaveSplitGroup'
import { useTax } from '@/hooks/useTax'
import { useMergeNames } from '@/hooks/names/useMergeNames'
import { useRuleConflict } from '@/hooks/useRuleConflict'
import i18n, { currentLocale } from '@/i18n'
import { AgencyDialog } from '../AgencyDialog/AgencyDialog'
import { ContainsRuleDialog } from '../ContainsRuleDialog'
import { NameRuleDialog } from '../NameRuleDialog/NameRuleDialog'
import type { NameRuleTarget } from '../NameRuleDialog/types'
import { RuleConflictDialog } from '../RuleConflictDialog'
import { UnclarifiedTable } from '../UnclarifiedTable'
import { type DraggedSubName } from '../name-drag'
import { nameGroupOf } from '@/hooks/useSubNameTools'
import { FilesDialog } from '../NameFiles/FilesDialog/FilesDialog'
import type { FilesTarget } from '../NameFiles/FilesDialog/types'
import { ErrorText } from '@/components/common/ErrorText'
import { AddNameDialog } from './AddNameDialog'
import { CategoryOnlyRules } from './CategoryOnlyRules'
import { SplitGroupRow } from './SplitGroupRow'
import { NamesFilterBar } from './NamesFilterBar'
import { NamesHeader } from './NamesHeader'
import { AgencyRow } from './AgencyRow'
import { DeleteAgencyDialog } from './DeleteAgencyDialog'
import { DeleteSplitGroupDialog } from './DeleteSplitGroupDialog'
import { GroupEditDialog, type GroupEdit } from './GroupEditDialog'
import { MergeNamesDialog } from './MergeNamesDialog'
import { SubGroupMoveDialog } from './SubGroupMoveDialog'
import { GroupChip } from './GroupChip'
import { NameRow } from './NameRow'
import { ResetButton } from './ResetButton'
import { SpecialRow } from './SpecialRow'
import { isBuiltin, rowId } from './name-badges'

/** What the list shows: everything, the split rules, the nameless rows, or one group (its key). */
export type Filter = 'ALL' | 'AGENCY' | 'UNRECOGNIZED' | string

/** A type's label ("Supplier"), in the site's language. */
const typeLabel = (type: NameType | 'AGENCY') => i18n.t(`names:type.${type}`)

/** step9: the built-in groups, until the server's list arrives (labels shown through `localGroup`). */
const BUILTIN_GROUPS: NameGroup[] = [
  { key: 'CUSTOMER', label: 'Customers' },
  { key: 'OTHER', label: 'Other' },
  { key: 'SUPPLIER', label: 'Suppliers' },
]

/**
 * The Names tab: every name on the ledger — the split rules (step9 part 4, were tax agencies: rates,
 * Active switch, edit, delete), then every payee the AI read, in its GROUP (step9: Suppliers, Customers, Other or
 * one of the customer's own, such as Employees — drag a name onto a group to move it), and
 * "Unclarified name": the rows the AI could NOT name. Each name lists the bank descriptions
 * it follows (drag one onto another name to move it there) and its exceptions. The search
 * finds a name by its name, category or bank description. Click a name for its ledger.
 * Edits are the customer's own rules: applied at once and to every statement from now on.
 */
export function Names({
  onOpenName,
  onOpenDescription,
  onOpenSubName,
  statements = [],
  onViewTransaction,
  onOpenStatement,
}: {
  onOpenName?: (name: string) => void
  /** step2 (2026-11-15): a description under a name clicked — that name's rows of it. */
  onOpenDescription?: (name: string, description: string, subName?: SubName) => void
  /** step9: a sub-name clicked in a name's popup — only its rows. */
  onOpenSubName?: (name: string, subName: { id: number; name: string }) => void
  /** step2 (2026-11-11): the book's statements — each bank account is an entry holding them. */
  statements?: Statement[]
  /** A file's "View transaction". */
  onViewTransaction?: (transactionId: number) => void
  /** A statement clicked in a bank account's folder: its transactions. */
  onOpenStatement?: (statementId: number) => void
}) {
  const { t } = useTranslation(['names', 'common'])
  const tax = useTax()
  // step2 (2026-11-11): every file lives in a name's folder — the counts per name.
  const attachments = useAttachments()
  const fileCounts = useMemo(() => countsByName(attachments.data ?? []), [attachments.data])
  const accounts = useMemo(() => accountEntries(statements), [statements])
  const [files, setFiles] = useState<FilesTarget | null>(null)
  const [adding, setAdding] = useState(false)
  const unsorted = fileCounts.get(UNSORTED) ?? EMPTY_COUNTS
  const save = useSaveAgency()
  const remove = useDeleteAgency()
  const setNameTax = useNameAgencies()
  const resetRule = useResetNameRule()
  const saveRule = useSaveNameRule()
  const conflict = useRuleConflict()
  const setGroup = useSetNameGroup()
  const saveGroup = useSaveNameGroup()
  const deleteGroup = useDeleteNameGroup()
  const [ruleTarget, setRuleTarget] = useState<NameRuleTarget | null>(null)
  const [editing, setEditing] = useState<TaxAgency | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirm, setConfirm] = useState<TaxAgency | null>(null)
  // step9 (2026-11-17): split groups — one open in the group window, one being deleted.
  const [splitGroupEdit, setSplitGroupEdit] = useState<SplitGroup | null>(null)
  const [splitGroupConfirm, setSplitGroupConfirm] = useState<SplitGroup | null>(null)
  const saveSplitGroup = useSaveSplitGroup()
  const deleteSplitGroup = useDeleteSplitGroup()
  // step11 (2026-11-23): in the URL (`?filter=`), so a refresh keeps it.
  const [filter, setFilter] = useSearchState<Filter>('filter', 'ALL')
  const [query, setQuery] = useState('')
  const [containsOpen, setContainsOpen] = useState(false)
  const [containsEditing, setContainsEditing] = useState<ContainsRule | null>(null)
  const [categoryOnlyOpen, setCategoryOnlyOpen] = useState(false)
  // step8: drag a name onto another → confirm → merge.
  const merge = useMergeNames()
  // step9 (2026-11-17, third request): either end may be a sub-name.
  const [merging, setMerging] = useState<{ from: MergeEnd; into: MergeEnd } | null>(null)
  const setSubSettings = useSetSubNameSettings()
  // step9 (2026-11-23): a sub-name dropped on a name may move under it instead of merging.
  const setSubParent = useSetSubNameParent()
  // step9: a group being created (id undefined) or renamed; the name an exception link went to.
  // step2 (2026-11-09): `assign` = the name whose group chip asked for the new group — it joins it.
  // step9 (2026-11-17): `assignSub` = the sub-name whose group chip asked for it.
    const [groupEdit, setGroupEdit] = useState<GroupEdit | null>(null)
  // step9 (2026-11-17): a sub-name dropped on a group section — confirmed first.
  const [subGroupMove, setSubGroupMove] = useState<{ sub: SubName; key: string } | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)
  // step11 (2026-11-23, user's request): the names come page by page from the server, filtered by
  // the chip and searched there (`GET names/page`); the search is sent once typing pauses.
  const q = useDebounced(query.trim().toLowerCase(), 300)
  const nameFilter = filter === 'AGENCY' || filter === 'UNRECOGNIZED' ? 'ALL' : filter
  const pages = useNamesPages({ filter: nameFilter, q })
  const head = pages.data?.pages[0]?.head
  const loaded = useMemo(() => {
    const all = pages.data?.pages ?? []
    const subs = all.flatMap((p) => p.subNames)
    // step2 (2026-11-15): each name's sub-names ("Walmart - Maintenance"), listed under it.
    const subNamesOf = new Map<string, SubName[]>()
    for (const sub of subs) {
      const k = sub.parent.toLowerCase()
      subNamesOf.set(k, [...(subNamesOf.get(k) ?? []), sub])
    }
    return {
      names: all.flatMap((p) => p.names),
      subs,
      subNamesOf,
      subDescriptions: Object.assign({}, ...all.map((p) => p.subDescriptions)) as NamesPage['subDescriptions'],
      subContains: Object.assign({}, ...all.map((p) => p.subContains)) as NamesPage['subContains'],
      subExceptionOf: Object.assign({}, ...all.map((p) => p.subExceptionOf)) as NamesPage['subExceptionOf'],
      // step9: the descriptions the bank search found, per name (lower-cased).
      matches: new Map(all.flatMap((p) => Object.entries(p.matches)).map(([k, v]) => [k, new Set(v)])),
    }
  }, [pages.data])
  const subNamesOf = loaded.subNamesOf
  // The nameless descriptions: only while the Unrecognized chip shows them.
  const unrecognizedList = useUnrecognized(q, { enabled: filter === 'UNRECOGNIZED' })

  const allAgencies = tax.data?.agencies ?? []
  const groups = (head?.groups ?? BUILTIN_GROUPS).map(localGroup)
  const groupLabel = (key: string) =>
    groups.find((g) => g.key === key)?.label ?? (isBuiltin(key) ? typeLabel(key) : key)
  const groupOf = nameGroupOf
  /** A name that is a tax agency (or the nameless rows) is not a payee: it never merges. */
  const mergeable = (n: LedgerName) =>
    !n.unclarified && !allAgencies.some((a) => a.name.toLowerCase() === n.name.toLowerCase())
  const splitGroups = useMemo(() => tax.data?.groups ?? [], [tax.data])
  const agencies = useMemo(
    () =>
      (tax.data?.agencies ?? []).filter(
        (a) =>
          !q ||
          a.name.toLowerCase().includes(q) ||
          !!splitGroups.find((g) => g.id === a.groupId)?.name.toLowerCase().includes(q),
      ),
    [tax.data, splitGroups, q],
  )
  const containsRules = head?.containsRules ?? []
  // Already filtered by the chip and the search on the server.
  const shownNames = loaded.names
  const unclarified = head?.unclarified ?? undefined
  const count = (f: Filter) =>
    f === 'ALL'
      ? agencies.length + (head?.counts.ALL ?? 0)
      : f === 'AGENCY'
        ? agencies.length
        : (head?.counts[f] ?? 0)
  const shownAgencies = filter === 'ALL' || filter === 'AGENCY' ? agencies : []
  // step9 (2026-11-18, part 4): every rule is its own row; a group is its own row after them, listing its rules
  // by name (shown when it or one of its rules matches the search).
  const shownSplitGroups =
    filter === 'ALL' || filter === 'AGENCY'
      ? splitGroups.filter((g) => !q || g.name.toLowerCase().includes(q) || agencies.some((a) => a.groupId === g.id))
      : []
  const splitGroupName = (id: number | null) => splitGroups.find((g) => g.id === id)?.name
  // The next page loads as the last row nears the screen (the ledger's pattern).
  const [sentinel, setSentinel] = useState<HTMLLIElement | null>(null)
  const { fetchNextPage, isFetchingNextPage, hasNextPage } = pages
  useEffect(() => {
    if (!sentinel || !hasNextPage) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !isFetchingNextPage) void fetchNextPage()
      },
      { rootMargin: '800px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [sentinel, hasNextPage, isFetchingNextPage, fetchNextPage])
  const ownGroup = groups.find((g) => g.id && g.key === filter)
  const shownUnrecognized = filter === 'UNRECOGNIZED' ? (unrecognizedList.data ?? []) : []
  const shownContains = filter === 'ALL' || filter === 'UNRECOGNIZED' ? containsRules : []
  const openContains = (rule: ContainsRule | null) => {
    setContainsEditing(rule)
    setContainsOpen(true)
  }
  const resetting = (rule: NameRuleRef | null) =>
    !!rule &&
    resetRule.isPending &&
    resetRule.variables?.matchType === rule.matchType &&
    resetRule.variables?.matchKey === rule.matchKey

  /** step9: jump to a name (an exception link) — show it, scroll to it, flash it. */
  const goTo = (name: string) => {
    setFilter('ALL')
    // step11 (2026-11-23): the list is paged on the server — search for it, so it is on the first page.
    setQuery(name)
    setHighlight(name.toLowerCase())
    // Scroll once its row is there (the search's page arrives first).
    const find = (tries: number) => {
      const row = document.getElementById(rowId(name))
      if (row) row.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (tries > 0) setTimeout(() => find(tries - 1), 150)
    }
    setTimeout(() => find(30), 350)
    setTimeout(() => setHighlight((h) => (h === name.toLowerCase() ? null : h)), 5000)
  }
  /**
   * step9: a description dropped on a name — every row of it gets that name, now and later.
   * step2: one already linked to another name asks first (RuleConflictDialog).
   */
  const moveDescription = (target: string, d: { key: string }, replace = false, sub?: SubName): void =>
    saveRule.mutate(
      {
        matchType: 'DESCRIPTION',
        matchKey: d.key,
        name: target,
        category: null,
        scope: 'ALWAYS',
        replace,
        ...(sub && { subNameId: sub.id }),
      },
      {
        onError: (e) => conflict.offer(e, sub?.name ?? target, () => moveDescription(target, d, true, sub)),
      },
    )

  const open = (agency: TaxAgency | null) => {
    setEditing(agency)
    setDialogOpen(true)
  }
  const loading = tax.isLoading || pages.isLoading
  const error =
    tax.error ??
    pages.error ??
    unrecognizedList.error ??
    save.error ??
    setNameTax.error ??
    resetRule.error ??
    merge.error ??
    saveRule.error ??
    setGroup.error ??
    saveGroup.error ??
    deleteGroup.error ??
    setSubSettings.error ??
    setSubParent.error

  /** step2 (2026-11-09): a name dropped on a group (its section or its filter chip) joins it. */
  const dropOnGroup = (key: string) => (name: string) => {
    const n = loaded.names.find((x) => x.name.toLowerCase() === name.toLowerCase())
    if (n && groupOf(n) !== key) setGroup.mutate({ name: n.name, group: key })
  }
  /**
   * step9 (2026-11-17, third request): a sub-name dropped on a group joins it. step9 (2026-11-17): only a
   * real move, and asked first — a drop that missed a name must never change its group silently.
   */
  const dropSubOnGroup = (key: string) => (dragged: DraggedSubName) => {
    const sub = loaded.subs.find((x) => x.id === dragged.id)
    if (!sub) return
    const parent = loaded.names.find((x) => x.name.toLowerCase() === sub.parent.toLowerCase())
    const current = sub.group ?? (parent ? groupOf(parent) : null)
    if (current !== key) setSubGroupMove({ sub, key })
  }
  const nameRow = (n: LedgerName) => (
    <NameRow
      key={`n:${n.name}`}
      n={n}
      label={n.unclarified ? t('row.badgeUnrecognized') : groupLabel(groupOf(n))}
      group={groupOf(n)}
      groups={groups}
      groupPending={setGroup.isPending && setGroup.variables?.name === n.name}
      onGroup={(key) => key !== groupOf(n) && setGroup.mutate({ name: n.name, group: key })}
      onNewGroup={() => setGroupEdit({ name: '', assign: n.name })}
      agencies={allAgencies}
      pending={setNameTax.isPending && setNameTax.variables?.name === n.name}
      onAgencies={(agencyIds, alone) => setNameTax.mutate({ name: n.name, agencyIds, alone })}
      onOpen={onOpenName && (() => onOpenName(n.name))}
      onOpenDescription={onOpenDescription && ((d: string) => onOpenDescription(n.name, d))}
      onOpenSubName={onOpenSubName && ((sub: SubName) => onOpenSubName(n.name, { id: sub.id, name: sub.name }))}
      subNames={n.unclarified ? undefined : subNamesOf.get(n.name.toLowerCase())}
      files={fileCounts.get(nameKey(n.name)) ?? EMPTY_COUNTS}
      onFiles={(filter) => setFiles({ kind: 'name', name: n.name, filter })}
      subTools={{
        groups,
        parentGroup: groupOf(n),
        agencies: allAgencies,
        parentAgencyIds: n.agencyIds,
        groupChip: (sub, group, pending, onGroup) => (
          <GroupChip
            name={sub.name}
            group={group}
            label={groupLabel(group)}
            groups={groups}
            pending={pending}
            onGroup={onGroup}
            onNewGroup={() => setGroupEdit({ name: '', assignSub: { id: sub.id, name: sub.name } })}
            locked={sub.groupLocked ? sub.qboType : null}
          />
        ),
        files: (name) => fileCounts.get(nameKey(name)) ?? EMPTY_COUNTS,
        onFiles: (name, filter) => setFiles({ kind: 'name', name, filter }),
        descriptionsOf: (sub) => loaded.subDescriptions[sub.id] ?? [],
        containsOf: (sub) => loaded.subContains[sub.id] ?? [],
        exceptionOf: (sub) => loaded.subExceptionOf[sub.id] ?? [],
        onGoTo: goTo,
        onDescription: (sub, d) => moveDescription(n.name, d, false, sub),
        onOpenDescription: onOpenDescription && ((d: string, sub: SubName) => onOpenDescription(n.name, d, sub)),
        onMergeInto: (sub, from) => {
          // A wrapper dropped on one of its own sub-names: nothing to merge.
          if (!from.subId && from.name.toLowerCase() === n.name.toLowerCase()) return
          setMerging({
            from: { ...from, wrapper: !from.subId && !!subNamesOf.get(from.name.toLowerCase())?.length },
            into: { name: sub.name, subId: sub.id, category: sub.category },
          })
        },
      }}
      onRename={
        mergeable(n)
          ? (to) =>
              saveRule.mutateAsync({ matchType: 'NAME', matchKey: n.ruleKey, name: to, category: null, scope: 'ALWAYS' })
          : undefined
      }
      onEdit={() => setRuleTarget({ kind: 'name', view: n })}
      onReset={() => n.rule && resetRule.mutate(n.rule)}
      resetting={resetting(n.rule)}
      unrecognized={!!n.unclarified}
      onAssign={(u) => setRuleTarget({ kind: 'unrecognized', view: u })}
      mergeable={mergeable(n)}
      onMergeInto={
        mergeable(n)
          ? (from) =>
              setMerging({
                from: { name: from, wrapper: !!subNamesOf.get(from.toLowerCase())?.length },
                into: { name: n.name, wrapper: !!subNamesOf.get(n.name.toLowerCase())?.length },
              })
          : undefined
      }
      onSubNameInto={
        mergeable(n)
          ? (sub) =>
              setMerging({
                from: { name: sub.name, subId: sub.id },
                into: { name: n.name, wrapper: !!subNamesOf.get(n.name.toLowerCase())?.length },
              })
          : undefined
      }
      onDescription={n.unclarified ? undefined : (d) => moveDescription(n.name, d)}
      matches={loaded.matches.get(n.name.toLowerCase())}
      query={q}
      highlighted={highlight === n.name.toLowerCase()}
      highlight={highlight}
      onGoTo={goTo}
    />
  )
  /**
   * step9 (2026-11-23): a sub-name dropped on a name — besides Merge, it can move under that name (only its
   * parent changes). Its new name as the server makes it: "<name> - <category>", or with its old parent after
   * when the name already has a sub-name in that category (it stays separate); a renamed one keeps its name.
   */
  const moving = (() => {
    if (!merging?.from.subId || merging.into.subId) return null
    const sub = loaded.subs.find((s) => s.id === merging.from.subId)
    if (!sub || sub.parent.toLowerCase() === merging.into.name.toLowerCase()) return null
    const into = merging.into.name
    const clash = (subNamesOf.get(into.toLowerCase()) ?? []).some((s) => s.category === sub.category)
    const name = sub.renamed
      ? sub.name
      : clash
        ? `${into} - ${sub.category} - ${sub.parent}`
        : `${into} - ${sub.category}`
    return { name, clash, category: sub.category }
  })()
  const hasUnsorted = unsorted.error + unsorted.document + unsorted.related + unsorted.reading > 0
  const nothing =
    !(filter === 'ALL' && !q && hasUnsorted) &&
    !(filter === 'ALL' && accounts.length) &&
    !shownAgencies.length &&
    !(head?.counts.ALL ?? 0) &&
    !shownUnrecognized.length &&
    !shownContains.length

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
      <NamesHeader
        onAddName={() => setAdding(true)}
        onAddGroup={() => setGroupEdit({ name: '' })}
        onAddSplitRule={() => open(null)}
      />

      <NamesFilterBar
        query={query}
        setQuery={setQuery}
        groups={groups}
        count={count}
        filter={filter}
        setFilter={setFilter}
        dropOnGroup={dropOnGroup}
        dropSubOnGroup={dropSubOnGroup}
        ownGroup={ownGroup}
        onRenameGroup={() => ownGroup && setGroupEdit({ id: ownGroup.id, name: ownGroup.label })}
        onRemoveGroup={() => ownGroup && deleteGroup.mutate(ownGroup.id!, { onSuccess: () => setFilter('ALL') })}
        removing={deleteGroup.isPending}
      />

      {loading ? (
        <div className="flex flex-col gap-2 p-5">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : nothing ? (
        <div className="px-6 py-14 text-center">
          <span className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Landmark className="size-5" />
          </span>
          <p className="font-medium text-[#0B1C2C]">{q || filter !== 'ALL' ? t('tab.nothingMatches') : t('tab.noNames')}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {q || filter !== 'ALL' ? t('tab.tryAnother') : t('tab.emptyHelp')}
          </p>
        </div>
      ) : (
        <div>
          {filter === 'ALL' && !q && hasUnsorted && (
            <ul className="border-b bg-red-50/30">
            <SpecialRow
              icon={<Inbox className="size-4" />}
              tone="red"
              title={t('tab.unsorted')}
              subtitle={t('tab.unsortedHelp')}
              counts={unsorted}
              onOpen={(filter) => setFiles({ kind: 'name', name: '', filter })}
            />
            </ul>
          )}
          {filter === 'ALL' && accounts.length > 0 && (
            <div className="border-b">
              <p className="bg-muted/40 px-5 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('tab.bankAccounts', { count: accounts.length })}
              </p>
              <ul className="divide-y">
                {accounts
                  .filter((acc) => !q || acc.name.toLowerCase().includes(q))
                  .map((acc) => (
                    <SpecialRow
                      key={`acc:${acc.name}`}
                      icon={acc.card ? <CreditCard className="size-4" /> : <Landmark className="size-4" />}
                      tone="green"
                      title={acc.name}
                      subtitle={t('tab.statements', { count: acc.statements.length })}
                      counts={{ ...EMPTY_COUNTS, related: acc.statements.length }}
                      onOpen={() => setFiles({ kind: 'account', account: acc })}
                    />
                  ))}
              </ul>
            </div>
          )}
          {(shownAgencies.length > 0 || shownSplitGroups.length > 0) && (
            <ul className="divide-y">
              {shownAgencies.map((a) => (
                <AgencyRow
                  key={`a:${a.id}`}
                  a={a}
                  inGroup={splitGroupName(a.groupId)}
                  saving={save.isPending}
                  onToggle={(active) => save.mutate({ id: a.id, active })}
                  onEdit={() => open(a)}
                  onDelete={() => setConfirm(a)}
                />
              ))}
              {shownSplitGroups.map((g) => (
                <SplitGroupRow
                  key={`g:${g.id}`}
                  g={g}
                  agencies={tax.data?.agencies ?? []}
                  saving={saveSplitGroup.isPending}
                  onToggle={(active) => saveSplitGroup.mutate({ id: g.id, active })}
                  onEdit={() => setSplitGroupEdit(g)}
                  onDelete={() => setSplitGroupConfirm(g)}
                />
              ))}
            </ul>
          )}
          {filter === 'ALL' && unclarified && <ul className="divide-y border-t">{nameRow(unclarified)}</ul>}
          {filter !== 'AGENCY' &&
            filter !== 'UNRECOGNIZED' &&
            (shownNames.length ? (
              <ul className="divide-y border-t">
                {shownNames.map(nameRow)}
                {hasNextPage && (
                  // Keyed by the count, so each new page observes a fresh sentinel.
                  <li key={`more-${shownNames.length}`} ref={setSentinel} className="px-5 py-3 text-sm text-muted-foreground">
                    {t('tab.loadingMore', {
                      shown: shownNames.length.toLocaleString(currentLocale()),
                      total: (pages.data?.pages[0]?.total ?? shownNames.length).toLocaleString(currentLocale()),
                    })}
                  </li>
                )}
              </ul>
            ) : (
              filter !== 'ALL' && (
                <p className="border-t px-5 py-4 text-sm text-muted-foreground">
                  {q
                    ? t('tab.nothingInGroup', { group: groupLabel(filter) })
                    : t('tab.emptyGroup', { group: groupLabel(filter) })}
                </p>
              )
            ))}
          {shownUnrecognized.length > 0 && (
            <div className="border-t px-3 py-2">
              <UnclarifiedTable
                rows={shownUnrecognized}
                onOpen={onOpenDescription && ((u) => onOpenDescription(UNCLARIFIED_NAME, u.sampleDescription))}
                actions={(u) => (
                  <>
                    <Button variant="outline" size="xs" onClick={() => setRuleTarget({ kind: 'unrecognized', view: u })}>
                      {t('assign')}
                    </Button>
                    {u.rule && <ResetButton onReset={() => resetRule.mutate(u.rule!)} resetting={resetting(u.rule)} />}
                  </>
                )}
              />
            </div>
          )}
          {shownContains.length > 0 && (
            <CategoryOnlyRules
              rules={shownContains}
              open={categoryOnlyOpen}
              onToggleOpen={() => setCategoryOnlyOpen((v) => !v)}
              onEdit={openContains}
              onDelete={(r) => resetRule.mutate({ matchType: 'CONTAINS', matchKey: r.key })}
              deleting={(r) => resetting({ matchType: 'CONTAINS', matchKey: r.key })}
            />
          )}
        </div>
      )}
      {error && !ruleConflictOf(error) && <ErrorText className="px-5 pb-4">{error.message}</ErrorText>}
      <RuleConflictDialog conflict={conflict} />

      <AgencyDialog open={dialogOpen} onOpenChange={setDialogOpen} agency={editing} />
      <AgencyDialog
        open={!!splitGroupEdit}
        onOpenChange={(o) => !o && setSplitGroupEdit(null)}
        agency={null}
        splitGroup={splitGroupEdit}
      />

      <DeleteSplitGroupDialog group={splitGroupConfirm} onClose={() => setSplitGroupConfirm(null)} remove={deleteSplitGroup} />
      <FilesDialog
        target={files}
        onOpenChange={(o) => !o && setFiles(null)}
        onViewTransaction={onViewTransaction}
        onOpenStatement={onOpenStatement}
      />
      <AddNameDialog
        open={adding}
        onOpenChange={setAdding}
        groups={groups}
        onAdded={(name) => setFiles({ kind: 'name', name })}
      />
      <NameRuleDialog target={ruleTarget} onOpenChange={(o) => !o && setRuleTarget(null)} />
      <ContainsRuleDialog open={containsOpen} rule={containsEditing} onOpenChange={setContainsOpen} />

      <GroupEditDialog
        groupEdit={groupEdit}
        setGroupEdit={setGroupEdit}
        saveGroup={saveGroup}
        setGroup={setGroup}
        setSubSettings={setSubSettings}
      />

      <SubGroupMoveDialog
        move={subGroupMove}
        onClose={() => setSubGroupMove(null)}
        groupLabel={groupLabel}
        setSubSettings={setSubSettings}
      />

      <MergeNamesDialog
        merging={merging}
        setMerging={setMerging}
        moving={moving}
        merge={merge}
        setSubParent={setSubParent}
      />

      <DeleteAgencyDialog agency={confirm} onClose={() => setConfirm(null)} remove={remove} />
    </div>
  )
}
