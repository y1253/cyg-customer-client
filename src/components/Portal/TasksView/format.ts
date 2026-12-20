import { currentLocale } from '@/i18n'

/** A date-only value as a local calendar day (never shifted a day by UTC). */
export function fmtDay(iso: string): string {
  return new Date(iso.slice(0, 10) + 'T00:00:00').toLocaleDateString(currentLocale(), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
