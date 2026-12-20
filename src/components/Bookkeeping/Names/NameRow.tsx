import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { ChevronDown, CircleHelp, CornerDownRight, ListFilter, Pencil } from 'lucide-react'
import { type LedgerName, type NameGroup, type UnrecognizedName, type SubName } from '@/api/bookkeeping/names'
import { type TaxAgency } from '@/api/bookkeeping/tax'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SubNameLine, type SubNameTools } from '../SubNameLine'
import { EMPTY_COUNTS, type BucketCounts, type BucketFilter } from '@/lib/name-files'
import { cn } from '@/lib/utils'
import { AgencyPicker } from '../AgencyPicker'
import { exceptionCount } from '@/lib/name-exceptions'
import { FIELD_KIND_ICON, fieldHref, fieldKindLabel } from '@/lib/name-fields'
import { DescriptionLink } from '../DescriptionLink'
import { DescriptionsLine } from '../DescriptionsLine'
import { SubDescriptionsLine } from '../SubDescriptionsLine'
import { descriptionDragProps, nameDragProps, draggedSubId, joinDragProps, useHoverOpen, useNameDrop, useRefuseSubName, type DraggedSubName } from '../name-drag'
import { ExceptionList } from '../ExceptionList'
import { ExceptionOfLines } from '../ExceptionOfLines'
import { FolderButton } from '../NameFiles/FolderButton'
import { GroupChip } from './GroupChip'
import { RenameName } from './RenameName'
import { ResetButton } from './ResetButton'
import { Total } from './Total'
import { TypeIcon } from './TypeIcon'
import { UnrecognizedRows } from './UnrecognizedRows'
import { rowId, rowsLabel } from './name-badges'

/**
 * step9 (2026-11-17): whether a name's sub-names are unfolded, as the customer last left it
 * (localStorage `names-subs-open`, name → open); none = the default (open with ≤ 5 sub-names).
 */
const SUBS_OPEN_KEY = 'names-subs-open'

const SUBS_OPEN_DEFAULT_MAX = 5

function readSubsOpen(name: string): boolean | null {
  try {
    const all = JSON.parse(localStorage.getItem(SUBS_OPEN_KEY) ?? '{}') as Record<string, boolean>
    const v = all[name.toLowerCase()]
    return typeof v === 'boolean' ? v : null
  } catch {
    return null
  }
}

function writeSubsOpen(name: string, open: boolean) {
  try {
    const all = JSON.parse(localStorage.getItem(SUBS_OPEN_KEY) ?? '{}') as Record<string, boolean>
    all[name.toLowerCase()] = open
    localStorage.setItem(SUBS_OPEN_KEY, JSON.stringify(all))
  } catch {
    // A blocked storage only loses the remembered fold.
  }
}

/**
 * A payee, with its split rules (step9 part 4: any name may have them — In / Out follow the money). The
 * Unclarified name entry (the rows with no name) lists its descriptions, each with Assign,
 * and cannot be renamed itself. step9: its descriptions say which rule ties them here and
 * how many of their rows are exceptions (renamed one time — click to see where they went);
 * a name holding exceptions says what they are an exception from. A description can be
 * dragged onto another name.
 */
export function NameRow({
  n,
  label,
  group,
  groups,
  groupPending,
  onGroup,
  onNewGroup,
  agencies,
  pending,
  onAgencies,
  onOpen,
  onOpenDescription,
  onOpenSubName,
  subNames,
  files = EMPTY_COUNTS,
  onFiles,
  subTools,
  onRename,
  onEdit,
  onReset,
  resetting,
  unrecognized,
  onAssign,
  mergeable = false,
  onMergeInto,
  onSubNameInto,
  onDescription,
  matches,
  query,
  highlighted,
  highlight,
  onGoTo,
}: {
  n: LedgerName
  /** Its group's label ("Suppliers", "Employees"). */
  label: string
  group: string
  /** step2 (2026-11-09): every group, for the clickable group tag. */
  groups: NameGroup[]
  groupPending: boolean
  onGroup: (key: string) => void
  onNewGroup: () => void
  agencies: TaxAgency[]
  pending: boolean
  onAgencies: (agencyIds: number[], alone: boolean) => void
  onOpen?: () => void
  /** step2 (2026-11-15): one of its descriptions clicked — its ledger rows of it. */
  onOpenDescription?: (description: string) => void
  /** step2 (2026-11-15): its sub-names ("Walmart - Maintenance"). */
  subNames?: SubName[]
  /** step9: one of its sub-names opened from its popup. */
  onOpenSubName?: (sub: SubName) => void
  /** step2 (2026-11-11): its folder's three counts, and opening the folder (or one list). */
  files?: BucketCounts
  onFiles?: (filter: BucketFilter) => void
  /** step9 part 3: what its sub-names need to show a name's settings. */
  subTools?: SubNameTools
  /** step2: rename it in place (a NAME rule, like the Edit dialog); throws to keep the field open. */
  onRename?: (to: string) => Promise<unknown>
  onEdit: () => void
  onReset: () => void
  resetting: boolean
  /** The Unclarified row: open, it lists the nameless descriptions (loaded then). */
  unrecognized?: boolean
  onAssign: (u: UnrecognizedName) => void
  /** step8: it can be dragged onto another name to merge into it. */
  mergeable?: boolean
  /** Another name was dropped on this one: merge it into this. */
  onMergeInto?: (from: string) => void
  /** step9 (2026-11-17, third request): a sub-name was dropped on this one: merge it into this. */
  onSubNameInto?: (sub: DraggedSubName) => void
  /** step9: a description was dropped on this name: nest it here. */
  onDescription?: (d: { key: string; description: string }) => void
  /** step9: the description keys the search found under it — shown open, marked. */
  matches?: ReadonlySet<string>
  query: string
  /** step9: an exception link just jumped here. */
  highlighted?: boolean
  /** step12 (2026-11-20): the name / sub-name an exception link went to — its wrapper unfolds. */
  highlight?: string | null
  onGoTo: (name: string) => void
}) {
  const { t } = useTranslation(['names', 'common'])
  const [toggled, setOpen] = useState(false)
  const [exceptionsOf, setExceptionsOf] = useState<string | null>(null)
  // step9: a name with sub-names unfolds them under it (click the name or "N sub-names"); a
  // search that finds one of them opens it unfolded.
  // step9 (2026-11-17): open by default with a few sub-names (so they and their descriptions show
  // and take drops at once); the customer's last choice is remembered.
  const [subsToggled, setSubsToggled] = useState<boolean | null>(() => readSubsOpen(n.name))
  const subs = subNames ?? []
  const subsOpen =
    (subsToggled ?? subs.length <= SUBS_OPEN_DEFAULT_MAX) ||
    (!!highlight && subs.some((sub) => sub.name.toLowerCase() === highlight)) ||
    (query.length >= 2 &&
      subs.some(
        (sub) =>
          sub.name.toLowerCase().includes(query) ||
          (subTools?.descriptionsOf?.(sub) ?? []).some((d) => d.description.toLowerCase().includes(query)),
      ))
  const toggleSubs = () => {
    setSubsToggled(!subsOpen)
    writeSubsOpen(n.name, !subsOpen)
  }
  // step9 (2026-11-17, second request): a name with sub-names is only a wrapper ("a rubber
  // band") — no settings, nothing dragged into it or out of it; its sub-names are the names.
  const wrapper = subs.length > 0 && !n.unclarified
  // step9 (2026-11-18): a wrapper takes a name — it lands on its sub-name of the same category. Not a
  // description (that goes onto one of its sub-names). step9 (2026-11-23): a sub-name again — merged into it or
  // moved under it (the dialog asks) — except one of its OWN sub-names, which is refused with a hint.
  const own = (id: number) => subs.some((s) => s.id === id)
  const drop = useNameDrop(
    n.name,
    onMergeInto,
    wrapper ? undefined : onDescription,
    onSubNameInto && ((sub) => !own(sub.id) && onSubNameInto(sub)),
  )
  const refuse = useRefuseSubName(wrapper, () => own(draggedSubId() ?? 0))
  // step9 (2026-11-17): anything held over a folded wrapper unfolds it.
  const hover = useHoverOpen(wrapper && !subsOpen, () => setSubsToggled(true))
  // 2026-11-27: a wrapper drags too — its sub-names go to the name it is dropped on.
  const draggable = mergeable
  const many = n.descriptions.length
  const matched = (d: { key?: string; description: string }) =>
    (!!d.key && !!matches?.has(d.key)) || (query.length >= 2 && d.description.toLowerCase().includes(query))
  // A search that found it by a description opens it on that description.
  const open = toggled || (!!query && n.descriptions.some(matched))
  // step12 (2026-11-20): a wrapper counts its sub-names' exceptions too, and lists its own.
  const subDescriptions = wrapper ? subs.flatMap((sub) => subTools?.descriptionsOf?.(sub) ?? []) : []
  const exceptionTotal = exceptionCount(n.descriptions) + exceptionCount(subDescriptions)
  const [wrapperExceptions, setWrapperExceptions] = useState(false)
  const ownExceptions = n.descriptions.filter((d) => d.exceptions?.length)
  // "Unclarified name" is the server's key for the nameless rows: only its display is translated.
  const shownName = n.unclarified ? t('unclarifiedName') : n.name
  return (
    <li
      id={rowId(n.name)}
      {...(draggable ? nameDragProps(n.name) : {})}
      {...joinDragProps(joinDragProps(drop.props, refuse.props), hover.props)}
      title={draggable ? t('row.dragTitle') : undefined}
      className={cn(
        'px-5 py-3 transition-colors',
        draggable && 'cursor-grab active:cursor-grabbing',
        drop.over && !refuse.over && 'bg-brand/10 ring-2 ring-brand/40 ring-inset',
        refuse.over && 'cursor-not-allowed bg-muted/50',
        highlighted && 'bg-amber-50',
      )}
    >
      <div className="flex items-center gap-4">
      {n.unclarified ? (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700">
          <CircleHelp className="size-4" />
        </span>
      ) : (
        <TypeIcon type={group} />
      )}
      <div className="min-w-0 flex-1">
        <RenameName name={n.name} onRename={onRename}>
          {onOpen ? (
            // step9 (2026-11-19): a name with sub-names opens ALL its rows too (its sub-names' included); the
            // sub-names unfold from the "N sub-names" link under it.
            <button
              type="button"
              onClick={onOpen}
              title={t(subs.length > 0 ? 'row.seeAllWithSubs' : 'row.seeAll', { name: shownName })}
              className={cn(
                'inline-flex max-w-full items-center gap-1 text-left font-medium text-[#0B1C2C] hover:text-brand hover:underline',
                n.unclarified && 'italic',
              )}
            >
              <span className="truncate">{shownName}</span>
            </button>
          ) : (
            <p className="truncate font-medium text-[#0B1C2C]">{shownName}</p>
          )}
        </RenameName>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          {n.unclarified ? (
            <Badge className="bg-orange-100 text-orange-800">{t('row.badgeUnrecognized')}</Badge>
          ) : wrapper ? (
            <span className="text-xs text-muted-foreground" title={t('row.settingsOnSubs')}>
              {t('row.groupOf', { count: subs.length })}
            </span>
          ) : (
            <GroupChip
              name={n.name}
              group={group}
              label={label}
              groups={groups}
              pending={groupPending}
              onGroup={onGroup}
              onNewGroup={onNewGroup}
              locked={n.groupLocked ? n.qboType : null}
            />
          )}
          {!wrapper && n.rule && <Badge className="bg-brand/10 text-brand">{t('edited')}</Badge>}
          {!wrapper && (
            <span className="truncate text-sm text-muted-foreground">
              {n.category}
              {n.otherCategories > 0 && t('plusMore', { count: n.otherCategories })}
            </span>
          )}
          <span className="text-xs text-muted-foreground/80 tabular-nums">· {rowsLabel(n.rows)}</span>
          <Total total={n.total} />
          {(wrapper ? [] : (n.fields ?? []))
            .filter((f) => f.kind === 'PHONE' || f.kind === 'EMAIL')
            .slice(0, 3)
            .map((f, i) => {
              const Icon = FIELD_KIND_ICON[f.kind]
              return (
                <a
                  key={`${i}:${f.value}`}
                  href={fieldHref(f) ?? undefined}
                  draggable={false}
                  title={t('fieldTitle', { label: f.label || fieldKindLabel(f.kind), value: f.value })}
                  className="inline-flex max-w-44 items-center gap-1 truncate text-xs text-muted-foreground hover:text-brand"
                >
                  <Icon className="size-3 shrink-0" />
                  <span className="truncate">{f.value}</span>
                </a>
              )
            })}
          {exceptionTotal > 0 && (
            <button
              type="button"
              onClick={() => {
                if (!wrapper) return setOpen(true)
                setWrapperExceptions(!wrapperExceptions)
                if (!subsOpen) toggleSubs()
              }}
              className="text-xs font-medium text-amber-700 hover:underline"
              title={t(wrapper ? 'row.exceptionsWrapperTitle' : 'row.exceptionsTitle')}
            >
              · {t('exceptionCount', { count: exceptionTotal })}
            </button>
          )}
        </div>
        <ExceptionOfLines items={n.exceptionOf ?? []} onGoTo={onGoTo} onOpenDescription={onOpenDescription} />
        {wrapper && wrapperExceptions && ownExceptions.length > 0 && (
          <ul className="mt-1 flex flex-col gap-0.5 rounded-lg bg-amber-50/60 p-1.5 text-xs">
            {ownExceptions.map((d) => (
              <li key={d.key ?? d.description}>
                <DescriptionLink description={d.description} onOpen={onOpenDescription} className="text-[#0B1C2C]">
                  “{d.description}”
                </DescriptionLink>
                <ExceptionList exceptions={d.exceptions ?? []} onGoTo={onGoTo} />
              </li>
            ))}
          </ul>
        )}
        {!wrapper && !open && (
          <DescriptionsLine descriptions={n.descriptions} onOpen={onOpenDescription} onMore={() => setOpen(true)} />
        )}
        {wrapper && !subsOpen && (
          <SubDescriptionsLine
            parent={n.name}
            entries={subs.flatMap((sub) => [
              ...(subTools?.containsOf?.(sub) ?? []).map((c) => ({ sub: sub.name, key: c.key, description: c.text, contains: true })),
              ...(subTools?.descriptionsOf?.(sub) ?? []).map((d) => ({ sub: sub.name, key: d.key, description: d.description })),
            ])}
            onOpen={onOpenDescription}
            onMore={toggleSubs}
          />
        )}
        {subs.length > 0 && (
          <button
            type="button"
            onClick={toggleSubs}
            aria-expanded={subsOpen}
            className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
          >
            <CornerDownRight className="size-3.5" />
            {subsOpen ? t('row.hideSubs') : t('row.subNames', { count: subs.length })}
            <ChevronDown className={cn('size-3.5 transition-transform', subsOpen && 'rotate-180')} />
          </button>
        )}
        {refuse.over && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t('row.alreadyUnder', { name: n.name })}
          </p>
        )}
        {subsOpen && (
          <div className="mt-1 ml-1 space-y-0.5 border-l-2 border-brand/20 pl-3">
            {subs.map((sub) => (
              <SubNameLine
                key={sub.id}
                id={rowId(sub.name)}
                highlighted={highlight === sub.name.toLowerCase()}
                sub={sub}
                onOpen={onOpenSubName && (() => onOpenSubName(sub))}
                tools={subTools}
                removable={subs.length === 1}
                matched={matched}
              />
            ))}
          </div>
        )}
      </div>
      {!wrapper && agencies.length > 0 && (
        <AgencyPicker
          name={n.name}
          agencies={agencies}
          picked={n.agencyIds}
          alone={n.agencyAlone}
          rows={n.rows}
          pending={pending}
          onChange={onAgencies}
        />
      )}
      {!wrapper && (
      <div className="flex shrink-0 gap-1">
        {onFiles && <FolderButton name={n.name} counts={files} onOpen={onFiles} />}
        {many > 0 && (
          <Button
            variant="ghost"
            size="icon-sm"
            title={open ? t('row.hideDescriptions') : t('row.showDescriptions')}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <ChevronDown className={cn('transition-transform', open && 'rotate-180')} />
          </Button>
        )}
        {!n.unclarified && (
          <Button variant="ghost" size="icon-sm" title={t('row.edit', { name: n.name })} onClick={onEdit}>
            <Pencil />
          </Button>
        )}
        {n.rule && <ResetButton onReset={onReset} resetting={resetting} />}
      </div>
      )}
      </div>
      {open && unrecognized && (
        <UnrecognizedRows query={query} matched={matched} onAssign={onAssign} onOpenDescription={onOpenDescription} />
      )}
      {open && !unrecognized && !wrapper && (
        <ul className="mt-2 ml-13 flex flex-col gap-1 rounded-lg bg-muted/40 p-2">
          {(n.followsContains ?? []).map((c) => (
            <li key={`c:${c.key}`} className="flex items-center gap-3 px-2 py-1 text-sm">
              <ListFilter className="size-3.5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1 truncate text-[#0B1C2C]">
                <Trans
                  t={t}
                  i18nKey="row.containing"
                  values={{ text: c.text }}
                  components={{ b: <span className="font-medium" /> }}
                />
              </span>
              <span className="w-14 shrink-0 text-right text-xs text-muted-foreground/80 tabular-nums">
                {rowsLabel(c.rows)}
              </span>
            </li>
          ))}
          {n.descriptions.map((d) => {
            const exceptions = d.exceptions ?? []
            const exRows = exceptions.reduce((x, e) => x + e.rows, 0)
            const id = d.key ?? d.description
            return (
              <li key={id}>
                <div
                  {...(d.key && onDescription ? descriptionDragProps(d.key, d.description) : {})}
                  title={d.key ? t('row.dragDescription') : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded px-2 py-1 text-sm',
                    d.key && 'cursor-grab active:cursor-grabbing',
                    matched(d) && 'bg-amber-100/70',
                  )}
                >
                  <span className="min-w-0 flex-1 truncate text-[#0B1C2C]" title={d.description}>
                    <DescriptionLink description={d.description} onOpen={onOpenDescription}>
                      {d.description}
                    </DescriptionLink>
                  </span>
                  {d.rule && (
                    <span
                      className="shrink-0 text-xs text-brand"
                      title={d.rule.subName ? t('row.ruleFromSplit', { sub: d.rule.subName }) : t('row.ruleTies')}
                    >
                      {d.rule.matchType === 'CONTAINS' ? t('contains', { text: d.rule.text }) : t('yourRule')}
                      {d.rule.subName && ` → ${d.rule.subName}`}
                    </span>
                  )}
                  {exRows > 0 && (
                    <button
                      type="button"
                      onClick={() => setExceptionsOf(exceptionsOf === id ? null : id)}
                      className="shrink-0 text-xs font-medium text-amber-700 hover:underline"
                      title={t('row.descriptionExceptionsTitle')}
                    >
                      {t('exceptionCount', { count: exRows })}
                    </button>
                  )}
                  <span className="shrink-0 text-xs text-muted-foreground">{d.category}</span>
                  <span className="w-14 shrink-0 text-right text-xs text-muted-foreground/80 tabular-nums">
                    {rowsLabel(d.rows)}
                  </span>
                </div>
                {exceptionsOf === id && <ExceptionList exceptions={exceptions} onGoTo={onGoTo} />}
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}
