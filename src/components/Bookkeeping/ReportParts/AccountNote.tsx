import type { AccountStatementError } from '@/api/bookkeeping/reports'
import { cn } from '@/lib/utils'
import { startsWarning } from '@/lib/starting-dates'
import { AccountErrors } from '../AccountErrors'
import type { AccountStartNote } from './types'

/**
 * Under a statement account's name: where its books start, then (step9, 2026-11-15) every
 * open error of its statements. Spans only — it sits inside a report row's button.
 */
export function AccountNote({ note, errors }: { note?: AccountStartNote | null; errors?: AccountStatementError[] }) {
  return (
    <>
      {note && (
        <span className={cn('text-xs font-normal', note.warn ? 'text-red-600' : 'truncate text-muted-foreground')}>
          {note.text}
          {/* step8: the whole list of dates, and why more than one is a problem — never cut off. */}
          {/* Why each later start is there; the general warning only when no reason is known. */}
          {note.warn &&
            (note.reasons?.length ? (
              note.reasons.map((r) => (
                <span key={r} className="block text-red-600/80">
                  {r}
                </span>
              ))
            ) : (
              <span className="block text-red-600/80">{startsWarning()}</span>
            ))}
        </span>
      )}
      <AccountErrors errors={errors} className="mt-0.5" />
    </>
  )
}
