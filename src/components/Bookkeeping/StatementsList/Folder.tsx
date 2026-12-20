import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { currentLocale } from '@/i18n'
import { ChevronRight, CreditCard, FileClock, Folder as Folder2, FolderOpen, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { AccountCurrency } from '../AccountCurrency'
import { cn } from '@/lib/utils'
import { AccountErrors, type AccountErrorLine } from '../AccountErrors'
import { useFolderDrop } from '../statement-drag'
import { type StatementFolder } from '../statement-folders'
import { startingNote, startsWarning, type StartingDate } from '@/lib/starting-dates'
import { FolderRename } from './FolderRename'

const day = (iso: string) =>
  new Date(iso.slice(0, 10) + 'T00:00:00').toLocaleDateString(currentLocale(), { month: 'short', year: 'numeric' })

function folderRange(f: StatementFolder): string | null {
  if (!f.from && !f.to) return null
  const a = f.from ? day(f.from) : null
  const b = f.to ? day(f.to) : null
  return a && b && a !== b ? `${a} – ${b}` : (b ?? a)
}

/** One account's folder: a header that collapses it, and a drop target for statements. */
export function Folder({
  folder,
  starts,
  open,
  onToggle,
  onDrop,
  onRename,
  onAskStarts,
  children,
}: {
  folder: StatementFolder
  /** Where the account's books start (its Starting balance rows); two or more = a break. */
  starts?: StartingDate[]
  open: boolean
  onToggle: () => void
  /** Undefined for the "Not sorted yet" folder — nothing can be dropped there. */
  onDrop?: (statementId: number) => void
  /** step2: rename the account (pencil beside the header); throws to keep the field open. */
  onRename?: (to: string) => Promise<unknown>
  /** step2: open the AI chat about the starting dates (undefined = the assistant is off). */
  onAskStarts?: () => void
  children: ReactNode
}) {
  const { t } = useTranslation(['books', 'common'])
  const drop = useFolderDrop(onDrop)
  const range = folderRange(folder)
  // Always say where the account starts; red only when it starts more than once.
  const note = folder.account ? startingNote(starts ?? [], folder.from) : null
  // One currency for the account only when every read statement in it agrees.
  const currencies = new Set(folder.statements.filter((s) => s.status === 'DONE').map((s) => s.accountCurrency ?? null))
  const currency = currencies.size === 1 ? [...currencies][0] : undefined
  // step9 (2026-11-15): every open error of the folder's statements, shown on the folder
  // itself — folded or not.
  const errors: AccountErrorLine[] = folder.account
    ? folder.statements.flatMap((s) =>
        (s.errors?.length ? s.errors : s.problem ? [{ ...s.problem, source: 'SYSTEM' as const }] : []).map((e) => ({
          statementId: s.id,
          statement: s.label,
          kind: e.kind,
          title: e.title,
          text: e.text,
          source: e.source,
        })),
      )
    : []
  return (
    <section
      {...drop.props}
      className={cn(
        'rounded-2xl bg-muted/40 p-2 ring-1 ring-black/5 transition-colors',
        drop.over && 'bg-brand/5 ring-2 ring-brand/40',
      )}
    >
      <div className="flex items-center gap-1 rounded-lg pr-2 hover:bg-black/5">
        <FolderRename account={folder.account} onRename={onRename}>
          <button
            type="button"
            onClick={onToggle}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left"
          >
            <ChevronRight className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-90')} />
            {folder.account ? (
              open ? (
                <FolderOpen className="size-4 shrink-0 text-brand" />
              ) : (
                <Folder2 className="size-4 shrink-0 text-brand" />
              )
            ) : (
              <FileClock className="size-4 shrink-0 text-muted-foreground" />
            )}
            <span className="flex min-w-0 flex-col">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-[#0B1C2C]">{folder.account ?? t('statements.notSorted')}</span>
                {note?.warn && <span className="size-2 shrink-0 rounded-full bg-red-500" title={startsWarning()} />}
              </span>
              {note && (
                <span className={cn('text-xs', note.warn ? 'font-medium text-red-600' : 'truncate text-muted-foreground')}>
                  {note.text}
                </span>
              )}
              {/* Why each later start is there: a missing statement, or balances that don't carry over. */}
              {note?.reasons?.map((r) => (
                <span key={r} className="text-xs text-red-600/80">
                  {r}
                </span>
              ))}
            </span>
            {folder.card && (
              <Badge className="gap-1 bg-slate-100 text-slate-600 ring-1 ring-slate-500/15">
                <CreditCard className="size-3" /> {t('statements.card')}
              </Badge>
            )}
            <span className="ml-auto shrink-0 text-xs text-muted-foreground">
              {range && <span className="hidden sm:inline">{range} · </span>}
              {t('statements.count', { count: folder.statements.length })}
            </span>
          </button>
        </FolderRename>
        {folder.account && currencies.size > 0 && <AccountCurrency account={folder.account} currency={currency} />}
      </div>
      {note?.warn && (
        // step2: the whole warning, never cut off or hidden in a hover — and a way to fix it.
        <p className="px-8 pb-1 text-xs text-red-600/80">
          {startsWarning()}
          {onAskStarts && (
            <button
              type="button"
              className="ml-2 inline-flex items-center gap-1 font-medium text-brand hover:underline"
              onClick={onAskStarts}
            >
              <Sparkles className="size-3.5" /> {t('statements.askFix')}
            </button>
          )}
        </p>
      )}
      <AccountErrors errors={errors} className="px-8 pb-1" />
      {open && <ul className="mt-1 flex flex-col gap-2">{children}</ul>}
    </section>
  )
}
