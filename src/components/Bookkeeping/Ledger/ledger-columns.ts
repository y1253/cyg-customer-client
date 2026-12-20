import { cn } from '@/lib/utils'
import { currentLocale } from '@/i18n'

/** Date-only ISO → "Sep 2, 2026", parsed as LOCAL midnight so it never slips a day. */
export const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso + 'T00:00:00').toLocaleDateString(currentLocale(), {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : ''

/**
 * step8 (2026-11-11): from md up every column is shown in the customer's own order and
 * widths (`useLedgerColumns`: drag a header to move it, its right edge to resize — kept in
 * this browser) and the table scrolls sideways INSIDE its card when they add up to more than
 * the screen (user's decision; it used to never scroll). A phone keeps Date · Name · Amount,
 * with the description, accounts and statement folded under the name.
 */
export const MD = 'hidden md:table-cell'

/** The columns a phone shows, and their widths there. */
export const PHONE: Record<string, string> = { date: 'w-[5.5rem]', name: '', amount: 'w-[7.5rem]' }

/** A custom column's id is `c<number>` — never a fixed one ("credit" starts with c too). */
export const isCustom = (id: string) => /^c\d+$/.test(id)

export const customIdOf = (id: string) => Number(id.slice(1))

/** The outer padding of whichever column comes first / last in the customer's order. */
export function edgeClass(order: readonly string[], id: string): string {
  return cn(order[0] === id && 'pl-3 sm:pl-5', order[order.length - 1] === id && 'md:pr-5')
}
