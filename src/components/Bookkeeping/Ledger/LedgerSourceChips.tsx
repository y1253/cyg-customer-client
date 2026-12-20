import { Folder } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Statement } from '@/api/bookkeeping/statements'
import { cn } from '@/lib/utils'
import type { StatementFolder } from '../statement-folders'

interface LedgerSourceChipsProps {
  /** The account folders (chips only when there are two or more). */
  folders: StatementFolder[]
  /** The folder picked, null = All accounts. */
  folder: StatementFolder | null
  /** The statements shown as chips (the picked folder's, or all with one account). */
  statementChips: Statement[]
  statementId: number | 'all'
  onPickFolder: (account: string) => void
  onPickStatement: (id: number | 'all') => void
}

/** Above the ledger: the account chips, then that account's statements. */
export function LedgerSourceChips({
  folders,
  folder,
  statementChips,
  statementId,
  onPickFolder,
  onPickStatement,
}: LedgerSourceChipsProps) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  if (folders.length <= 1 && statementChips.length <= 1) return null
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      {folders.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {[{ id: 'all', label: tr('table.allAccounts') }, ...folders.map((f) => ({ id: f.account!, label: f.account! }))].map(
            (opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPickFolder(opt.id)}
                className={cn(
                  'inline-flex max-w-full items-center gap-1 truncate rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                  // A folder emptied by a move falls back to All accounts.
                  (folder?.account ?? 'all') === opt.id
                    ? 'bg-[#0B1C2C] text-white'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                )}
              >
                {opt.id !== 'all' && <Folder className="size-3.5 shrink-0" />}
                {opt.label}
              </button>
            ),
          )}
        </div>
      )}
      {statementChips.length > 1 && (
    <div className="flex min-w-0 flex-wrap gap-1.5">
      {[{ id: 'all' as const, label: tr('table.allStatements') }, ...statementLabels(statementChips)].map(
        (opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onPickStatement(opt.id)}
            className={cn(
              'max-w-full truncate rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
              statementId === opt.id
                ? 'bg-[#0B1C2C] text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground',
            )}
          >
            {opt.label}
          </button>
        ),
      )}
    </div>
      )}
    </div>
  )
}

/**
 * Filter chips use the statement's own label ("Chase 4362 · Sep 2026"). Two statements of
 * the same account and month (a re-upload) would read identically, so those add the file name.
 */
function statementLabels(list: Statement[]): Array<{ id: number; label: string }> {
  const counts = new Map<string, number>()
  list.forEach((s) => counts.set(s.label, (counts.get(s.label) ?? 0) + 1))
  return list.map((s) => ({
    id: s.id,
    label: (counts.get(s.label) ?? 0) > 1 ? `${s.label} · ${s.filename}` : s.label,
  }))
}
