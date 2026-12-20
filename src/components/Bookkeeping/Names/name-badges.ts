import { CircleDashed, Landmark, Split as SplitIcon, Store, UserRound } from 'lucide-react'
import { type NameType } from '@/api/bookkeeping/names'
import i18n, { currentLocale } from '@/i18n'

/** "12 rows", the count in the site's number format. */
export const rowsLabel = (n: number) => i18n.t('names:rows', { count: n, n: n.toLocaleString(currentLocale()) })

export const TYPE_ICON: Record<NameType | 'AGENCY', typeof Landmark> = {
  AGENCY: SplitIcon,
  SUPPLIER: Store,
  CUSTOMER: UserRound,
  OTHER: CircleDashed,
}

export const TYPE_BADGE: Record<NameType | 'AGENCY', string> = {
  AGENCY: 'bg-amber-100 text-amber-800',
  SUPPLIER: 'bg-sky-100 text-sky-800',
  CUSTOMER: 'bg-emerald-100 text-emerald-800',
  OTHER: 'bg-muted text-muted-foreground',
}

/** A group the customer made ("Employees"). */
export const OWN_GROUP_BADGE = 'bg-violet-100 text-violet-800'

export const isBuiltin = (group: string): group is NameType => group in TYPE_ICON && group !== 'AGENCY'

/** The id a name's row carries, so an exception link can scroll to it. */
export const rowId = (name: string) => `name-row-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
